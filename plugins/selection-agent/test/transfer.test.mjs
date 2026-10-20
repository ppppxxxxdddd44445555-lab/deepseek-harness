import test from 'node:test';
import assert from 'node:assert/strict';
import {SelectionService} from '../src/service.js';
import {createService} from '../../erp/src/host/service.mjs';
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function fixture(){
  const tables=Object.fromEntries(['business','settings','cache'].map(name=>{let value;return[name,{get:()=>structuredClone(value),put:async(_key,next)=>{value=structuredClone(next);}}];}));
  const erp=createService({tables});let stored,failWrite=false;
  const selection=new SelectionService({read:()=>stored,write:async next=>{if(failWrite)throw Error('disk full');stored=structuredClone(next);},
    library:()=>({transfer:(args,signal)=>erp.dispatch('predevelopment',args,signal)}),id:()=> 'c1'});
  return{selection,erp,fail(value){failWrite=value;},get stored(){return stored;}};
}
const scope={workspaceId:'workspace-a',sessionId:'session-a'};
const candidate={title:'Brush',platform:'TikTok Shop',site:'美国',itemId:'1729430665202930195'};

test('confirmed transfer creates one ERP development product and persists its candidate link',async()=>{
  const f=fixture();await f.selection.dispatch('saveCandidate',{candidate,scope});
  const args={id:'c1',scope,sku:'DEV-BRUSH',name:'Development brush'};
  const first=await f.selection.dispatch('transferCandidate',args,{kind:'ui'});
  await f.selection.dispatch('transferCandidate',args,{kind:'ui'});
  assert.equal(first.candidate.transferStatus,'已入库');
  assert.equal((await f.erp.dispatch('read')).business.products.length,1);
  assert.equal(f.stored.candidates[0].libraryId,first.product.id);
  await f.selection.dispatch('saveCandidate',{id:'c1',candidate:{...candidate,notes:'Updated research'},scope});
  assert.equal(f.stored.candidates[0].libraryId,first.product.id);
  await assert.rejects(f.selection.dispatch('transferCandidate',args,{kind:'agent',scope}),{code:'UI_CONFIRMATION_REQUIRED'});
});

test('retry recovers an ERP commit when the candidate association write failed',async()=>{
  const f=fixture();await f.selection.dispatch('saveCandidate',{candidate,scope});
  const args={id:'c1',scope,sku:'DEV-BRUSH',name:'Development brush'};
  f.fail(true);await assert.rejects(f.selection.dispatch('transferCandidate',args,{kind:'ui'}),{code:'LINK_PENDING'});
  assert.equal(f.stored.candidates[0].libraryId,null);
  assert.equal((await f.erp.dispatch('read')).business.products.length,1);
  f.fail(false);await f.selection.dispatch('transferCandidate',args,{kind:'ui'});
  assert.equal((await f.erp.dispatch('read')).business.products.length,1);
  assert.ok(f.stored.candidates[0].libraryId);
});

test('restarting both services retains the durable product, candidate image and association',async()=>{
  const directory=mkdtempSync(join(tmpdir(),'selection-transfer-'));
  const load=name=>{const path=join(directory,name+'.json');return existsSync(path)?JSON.parse(readFileSync(path,'utf8')):undefined;};
  const save=(name,value)=>writeFileSync(join(directory,name+'.json'),JSON.stringify(value));
  const open=()=>{
    const tables=Object.fromEntries(['business','settings','cache'].map(name=>[name,{get:()=>load(name),put:async(_key,value)=>save(name,value)}]));
    const erp=createService({tables});
    const selection=new SelectionService({read:()=>load('selection'),write:async value=>save('selection',value),id:()=> 'c1',
      library:()=>({transfer:(args,signal)=>erp.dispatch('predevelopment',args,signal)})});
    return{erp,selection};
  };
  let current=open();
  try{
    await current.selection.dispatch('saveCandidate',{candidate:{...candidate,image:'https://example.com/brush.png'},scope});
    const args={id:'c1',scope,sku:'DEV-BRUSH',name:'Development brush'};
    const first=await current.selection.dispatch('transferCandidate',args,{kind:'ui'});
    await current.selection.close();await current.erp.dispose();current=open();
    const rows=current.selection.snapshot({scope}).candidates;
    assert.equal(rows[0].libraryId,first.product.id);
    assert.equal(rows[0].image,'https://example.com/brush.png');
    await current.selection.dispatch('transferCandidate',args,{kind:'ui'});
    const products=(await current.erp.dispatch('read')).business.products;
    assert.equal(products.length,1);
    assert.equal(products[0].images[0],rows[0].image);
    assert.equal(products[0].status,'开发中');
  }finally{await current.selection.close();await current.erp.dispose();rmSync(directory,{recursive:true,force:true});}
});
