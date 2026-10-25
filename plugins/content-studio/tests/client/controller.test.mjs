import test from 'node:test';
import assert from 'node:assert/strict';
import { createController } from '../../src/client/controller.mjs';

const initial = () => ({ revision: 1, state: { assets: [], tasks: [], assetProducts: [], drafts: {} }, capabilities: {}, settings: {} });
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };

// A regression that closes the form or reports success before disk persistence must fail here.
test('explicit edits reveal success and close the form only after persistence succeeds', async () => {
  const disk = deferred();
  const ui = { modal: 'new product', toast: '', rendered: 0 };
  const controller = createController({ snapshot: initial(), call: async operation => operation === 'save' ? disk.promise : initial(), reportError: message => { ui.toast = message; } });
  const action = controller.transaction(async () => {
    controller.state.assetProducts.push({ id: 'product-1', name: '水杯' });
    controller.markDirty();
    controller.effect(() => { ui.modal = ''; });
    controller.effect(() => { ui.toast = '产品已保存'; });
    controller.effect(() => { ui.rendered++; });
  });
  await Promise.resolve();
  assert.deepEqual(ui, { modal: 'new product', toast: '', rendered: 0 });
  disk.resolve({ revision: 2, state: { ...initial().state, assetProducts: [{ id: 'product-1', name: '水杯' }] } });
  await action;
  assert.equal(ui.modal, '');
  assert.equal(ui.toast, '产品已保存');
  assert.equal(ui.rendered, 1);
  assert.equal(controller.state.assetProducts[0].name, '水杯');
});

test('a rejected explicit save keeps the form open and restores the last committed data', async () => {
  const ui = { modal: 'new product', toast: '', rendered: 0 };
  const controller = createController({ snapshot: initial(), call: async () => { throw new Error('磁盘写入失败'); }, reportError: message => { ui.toast = message; } });
  await controller.transaction(async () => {
    controller.state.assetProducts.push({ id: 'product-1', name: '水杯' });
    controller.markDirty();
    controller.effect(() => { ui.modal = ''; });
    controller.effect(() => { ui.toast = '产品已保存'; });
    controller.effect(() => { ui.rendered++; });
  });
  assert.deepEqual(controller.state.assetProducts, []);
  assert.equal(ui.modal, 'new product');
  assert.equal(ui.toast, '磁盘写入失败');
  assert.equal(ui.rendered, 0);
});

test('refresh preserves unsaved input while adding a task result completed in the host', async () => {
  const controller = createController({ snapshot: initial(), call: async () => ({ revision: 2, state: { ...initial().state, assets: [{ id: 'result-1', name: '成片.mp4' }] }, capabilities: {}, settings: {} }) });
  controller.state.drafts.video = { script: '尚在输入的脚本' };
  controller.markDirty({ debounce: false });
  await controller.refresh();
  assert.equal(controller.state.drafts.video.script, '尚在输入的脚本');
  assert.equal(controller.state.assets[0].id, 'result-1');
  controller.dispose();
});

test('a submission flushes edited product data before the host freezes the task input', async () => {
  let persisted = initial().state;
  const controller = createController({ snapshot: initial(), call: async (operation, payload) => {
    if (operation === 'save') { persisted = structuredClone(payload.next); return { revision: 2, state: persisted }; }
    if (operation === 'submit') return { revision: 3, state: { ...persisted, tasks: [{ id: 't1', title: persisted.assetProducts[0].name }] }, task: { id: 't1', title: persisted.assetProducts[0].name } };
    throw new Error(operation);
  } });
  controller.state.assetProducts.push({ id: 'p1', name: '新产品名称' });
  controller.markDirty({ debounce: false });
  const result = await controller.request('submit', { requestId: 'request-1', kind: 'video.render', params: {} });
  assert.equal(result.task.title, '新产品名称');
  assert.equal(controller.state.tasks[0].id, 't1');
  controller.dispose();
});

test('model capability changes refresh the UI even when studio records are unchanged',async()=>{
 let notifications=0;
 const snapshot={...initial(),capabilities:{models:[{id:'model',configured:false}]}};
 let incoming={...snapshot,capabilities:{models:[{id:'model',configured:true}]}};
 const controller=createController({snapshot,call:async()=>structuredClone(incoming),onChange:()=>{notifications++;}});
 try{
  await controller.refresh();assert.equal(notifications,1);assert.equal(controller.capabilities.models[0].configured,true);
  await controller.refresh();assert.equal(notifications,1);
  incoming={...incoming,settings:{seedanceConfigured:true}};
  await controller.refresh();assert.equal(notifications,2);
 }finally{controller.dispose();}
});
