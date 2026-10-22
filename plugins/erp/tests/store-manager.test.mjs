/** Store authorization, confirmation and uncertain-write handling without live accounts. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createStoreManager} from '../src/host/store-manager.mjs';

function fixture() {
  let record;
  const calls=[];
  const stores=[{storeId:'shop-1',storeName:'Example US',platformName:'亚马逊-美国'}];
  let page={targetId:'target-1',url:'https://sellercentral.amazon.com/edit?sku=A',title:'Edit A',text:'Example listing',fields:[{id:'price:0',kind:'price',label:'Price',value:'20',context:'SKU A',signature:'stable'}]};
  let failWrite=false,journalFailure=false;const receipts=[];
  const credentials={readRecord:async()=>record,modifyRecord:async(_key,update)=>{record=await update(record);return record;},deleteRecord:async()=>{record=undefined;}};
  const transport=async(tool,args,key)=>{
    calls.push({tool,args,key});
    if(key!=='test-key')throw Object.assign(Error('secret must not escape'),{code:'AUTH_REQUIRED'});
    if(tool==='list_stores')return {items:stores,total:stores.length};
    if(tool==='execute_script') {
      if(args.script.includes('OLDA_APPLY_CONFIRMED')) {if(failWrite)throw Error('lost response');return {status:'submitted'};}
      return structuredClone(page);
    }
    return {storeId:'shop-1'};
  };
  const journal={read:async()=>structuredClone(receipts),write:async receipt=>{if(journalFailure)throw Error('journal unavailable');const i=receipts.findIndex(r=>r.id===receipt.id);if(i>=0)receipts[i]=receipt;else receipts.push(receipt);}};
  const manager=createStoreManager({credentials,credentialKey:'local-dsh-erp/ziniao',transport,journal,config:{baseUrl:'http://127.0.0.1:9481',timeoutMs:1000,proposalTtlMs:60000,maxStores:100,maxPageChars:20000}});
  return {manager,calls,receipts,get record(){return record;},set page(value){page=value;},set failWrite(value){failWrite=value;},set journalFailure(value){journalFailure=value;}};
}

test('a key is saved only after authorized listing and is never returned',async()=>{
  const f=fixture();
  await assert.rejects(f.manager.dispatch({action:'connect',apiKey:'bad-key'}),{code:'AUTH_REQUIRED'});
  assert.equal(f.record,undefined);
  const connected=await f.manager.dispatch({action:'connect',apiKey:'test-key'});
  assert.equal(connected.stores[0].id,'shop-1');
  assert.equal(JSON.stringify(connected).includes('test-key'),false);
  assert.equal((await f.manager.dispatch({action:'status'})).configured,true);
  await assert.rejects(f.manager.dispatch({action:'connect',apiKey:'bad-key'}));
  assert.equal(f.record.key,'test-key');
});

test('unknown stores and arbitrary operations cannot reach the browser',async()=>{
  const f=fixture();await f.manager.dispatch({action:'connect',apiKey:'test-key'});
  await assert.rejects(f.manager.dispatch({action:'open',storeId:'other'}),{code:'UNKNOWN_STORE'});
  await assert.rejects(f.manager.dispatch({action:'invoke',tool:'input_text'}),{code:'INVALID_REQUEST'});
  assert.equal(f.calls.some(x=>x.tool==='open_store'),false);
});

test('preparing edits is read only and executing requires explicit confirmation of that preview',async()=>{
  const f=fixture();await f.manager.dispatch({action:'connect',apiKey:'test-key'});
  const draft=await f.manager.dispatch({action:'prepare',storeId:'shop-1',fieldId:'price:0',value:'25'});
  assert.equal(draft.before,'20');assert.equal(draft.after,'25');
  assert.equal(f.calls.some(x=>x.args.script?.includes('OLDA_APPLY_CONFIRMED')),false);
  await assert.rejects(f.manager.dispatch({action:'confirm',proposalId:draft.id}),{code:'CONFIRM_REQUIRED'});
  const result=await f.manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true});
  assert.equal(result.status,'submitted');
  assert.equal(f.calls.filter(x=>x.args.script?.includes('OLDA_APPLY_CONFIRMED'))[0].args.targetId,'target-1');
  await assert.rejects(f.manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true}),{code:'PROPOSAL_EXPIRED'});
});

test('changed pages invalidate confirmation and uncertain writes are consumed without retry',async()=>{
  const f=fixture();await f.manager.dispatch({action:'connect',apiKey:'test-key'});
  let draft=await f.manager.dispatch({action:'prepare',storeId:'shop-1',fieldId:'price:0',value:'25'});
  f.page={targetId:'target-1',url:'https://sellercentral.amazon.com/edit?sku=B',title:'Edit B',text:'B',fields:[]};
  await assert.rejects(f.manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true}),{code:'PAGE_CHANGED'});
  const g=fixture();await g.manager.dispatch({action:'connect',apiKey:'test-key'});
  draft=await g.manager.dispatch({action:'prepare',storeId:'shop-1',fieldId:'price:0',value:'25'});g.failWrite=true;
  await assert.rejects(g.manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true}),{code:'WRITE_UNKNOWN'});
  assert.equal((await g.manager.dispatch({action:'status'})).receipts[0].status,'unknown');
  await assert.rejects(g.manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true}),{code:'PROPOSAL_EXPIRED'});
});

test('journal failure stops a confirmed edit before browser submission',async()=>{
 const f=fixture();await f.manager.dispatch({action:'connect',apiKey:'test-key'});
 const draft=await f.manager.dispatch({action:'prepare',storeId:'shop-1',fieldId:'price:0',value:'25'});f.journalFailure=true;
 await assert.rejects(f.manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true}),/journal unavailable/);
 assert.equal(f.calls.some(x=>x.args.script?.includes('OLDA_APPLY_CONFIRMED')),false);
});

test('each supported field rejects invalid values before a modification can be proposed',async()=>{
 for(const [kind,value] of [['title',''],['price','-1'],['budget','abc'],['bid','0'],['status','ARCHIVED']]){
  const f=fixture();await f.manager.dispatch({action:'connect',apiKey:'test-key'});
  f.page={targetId:'target-1',url:kind==='title'||kind==='price'?'https://sellercentral.amazon.com/edit?sku=A':'https://advertising.amazon.com/campaigns/A',title:'Object A',text:'Object A',fields:[{id:'field',kind,label:kind,value:kind==='status'?'ENABLED':'20',context:'Object A',signature:'stable',...(kind==='status'?{options:[{value:'ENABLED',label:'Enabled'},{value:'PAUSED',label:'Paused'}]}:{})}]};
  await assert.rejects(f.manager.dispatch({action:'prepare',storeId:'shop-1',fieldId:'field',value}),{code:'INVALID_VALUE'});
  assert.equal(f.calls.some(x=>x.args.script?.includes('OLDA_APPLY_CONFIRMED')),false);
 }
});

test('disconnect removes this integration key without closing stores or changing CLI profiles',async()=>{
  const f=fixture();await f.manager.dispatch({action:'connect',apiKey:'test-key'});
  await f.manager.dispatch({action:'disconnect'});assert.equal(f.record,undefined);
  await assert.rejects(f.manager.dispatch({action:'list'}),{code:'KEY_REQUIRED'});
  assert.ok(f.calls.every(x=>['list_stores','execute_script'].includes(x.tool)));
  await f.manager.dispose();await assert.rejects(f.manager.dispatch({action:'status'}),{code:'CLOSED'});
});

test('CLI authorization saves only identity, reuses confirmation gates and survives manager recreation',async()=>{
 let record,changed=false,writes=0;
 const identity={profile:'boss',companyId:'company',userId:'user'};
 const credentials={readRecord:async()=>record,modifyRecord:async(_,fn)=>record=await fn(record),deleteRecord:async()=>{record=undefined;}};
 const cli={account:async()=>identity,invoke:async(tool,args,pinned)=>{
  assert.deepEqual(pinned,identity);if(changed)throw Object.assign(Error('changed'),{code:'CLI_ACCOUNT_CHANGED'});
  if(tool==='list_stores')return {items:[{storeId:'shop',storeName:'Store',platformName:'Amazon'}],total:1};
  if(args.script.includes('OLDA_APPLY_CONFIRMED')){writes++;return {status:'submitted'};}
  return {targetId:'tab',url:'https://sellercentral.amazon.com/edit',title:'Title',text:'SKU',fields:[{id:'price',kind:'price',value:'10',label:'Price',context:'SKU',signature:'price'}]};
 },dispose:async()=>{}};
 const options={credentials,credentialKey:'key',cli,config:{baseUrl:'http://127.0.0.1:9481',maxStores:10,maxPageChars:20000,timeoutMs:1000,proposalTtlMs:60000}};
 let manager=createStoreManager(options);
 const result=await manager.dispatch({action:'connect-cli'});assert.equal(result.mode,'cli');assert.equal(result.profile,'boss');
 assert.deepEqual(record,{kind:'grant',payload:{mode:'cli',...identity}});
 await manager.dispose();manager=createStoreManager(options);
 assert.equal((await manager.dispatch({action:'status'})).mode,'cli');
 const draft=await manager.dispatch({action:'prepare',storeId:'shop',fieldId:'price',value:'12'});
 await assert.rejects(manager.dispatch({action:'confirm',proposalId:draft.id}),{code:'CONFIRM_REQUIRED'});assert.equal(writes,0);
 changed=true;await assert.rejects(manager.dispatch({action:'confirm',proposalId:draft.id,confirmed:true}),{code:'CLI_ACCOUNT_CHANGED'});assert.equal(writes,0);
 await manager.dispatch({action:'disconnect'});assert.equal(record,undefined);await manager.dispose();
});
