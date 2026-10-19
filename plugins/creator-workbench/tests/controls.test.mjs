/** Form values and modal ownership survive the themed control adapters. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {mountControls} from '../src/controls.mjs';

function setup(markup){
 const dom=new JSDOM(`<div id="root">${markup}</div>`),{window}=dom;
 window.HTMLElement.prototype.showPopover=function(){this.dispatchEvent(new window.Event('beforetoggle'));this.dataset.open='true';};
 window.HTMLElement.prototype.hidePopover=function(){delete this.dataset.open;this.dispatchEvent(new window.Event('toggle'));};
 const root=window.document.querySelector('#root'),controls=mountControls(root);
 return {dom,root,controls,settle:()=>new Promise(resolve=>window.queueMicrotask(resolve)),close(){controls.dispose();window.close();}};
}

test('select options retain form values and dispatch the existing change event',()=>{
 const s=setup('<form><label><span>状态</span><select name="stage"><option value="all">全部</option><option value="invite">邀约</option><option value="blocked" disabled>不可用</option></select></label></form>');
 try{
  let changed=0;s.root.querySelector('select').addEventListener('change',()=>changed++);
  const trigger=s.root.querySelector('[role=combobox]');trigger.click();
  assert.equal(trigger.getAttribute('aria-label'),'状态');
  s.root.querySelector('select').focus();assert.equal(s.dom.window.document.activeElement,trigger);
  const option=[...s.root.querySelectorAll('[role=option]')].find(n=>n.textContent.includes('邀约'));option.click();
  assert.equal(new s.dom.window.FormData(s.root.querySelector('form')).get('stage'),'invite');
  assert.equal(trigger.querySelector('.cw-control-value').textContent,'邀约');assert.equal(changed,1);
  assert.equal(trigger.getAttribute('aria-expanded'),'false');
  assert.ok([...s.root.querySelectorAll('[role=option]')].find(n=>n.textContent.includes('不可用')).disabled);
 }finally{s.close();}
});

test('Escape dismisses a dropdown without reaching the enclosing modal',()=>{
 const s=setup('<div class="modal"><select aria-label="语言"><option>中文</option><option>英文</option></select></div>');
 try{
  let escaped=0;s.root.addEventListener('keydown',event=>{if(event.key==='Escape')escaped++;},{capture:true});
  const trigger=s.root.querySelector('[role=combobox]');trigger.click();
  const menu=s.root.querySelector('[popover]');menu.dispatchEvent(new s.dom.window.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  assert.equal(escaped,0);assert.equal(trigger.getAttribute('aria-expanded'),'false');
  assert.equal(s.dom.window.document.activeElement,trigger);
 }finally{s.close();}
});

test('calendar renders October accurately and commits only on confirmation',()=>{
 const s=setup('<label>日期<input name="date" type="date" value="2026-10-01"></label>');
 try{
  let changed=0;const input=s.root.querySelector('input');input.addEventListener('change',()=>changed++);
  s.root.querySelector('[aria-haspopup=dialog]').click();
  const first=s.root.querySelector('[data-date="2026-10-01"]');
  assert.equal([...first.parentElement.children].indexOf(first),4);
  s.root.querySelector('[data-date="2026-10-19"]').click();assert.equal(input.value,'2026-10-01');
  [...s.root.querySelectorAll('[popover] button')].find(n=>n.textContent==='确定').click();
  assert.equal(input.value,'2026-10-19');assert.equal(changed,1);
 }finally{s.close();}
});

test('rerendered forms are enhanced and disposal restores original controls',async()=>{
 const s=setup('<select disabled><option>不可用</option></select>');
 try{
  assert.ok(s.root.querySelector('[role=combobox]').disabled);
  s.root.innerHTML='<select name="next"><option>下一项</option></select>';await s.settle();
  assert.equal(s.root.querySelectorAll('[role=combobox]').length,1);
  s.controls.dispose();assert.equal(s.root.querySelectorAll('[popover]').length,0);
  assert.equal(s.root.querySelectorAll('[role=combobox]').length,0);
  assert.ok(!s.root.querySelector('select').classList.contains('cw-native-control'));
 }finally{s.close();}
});
