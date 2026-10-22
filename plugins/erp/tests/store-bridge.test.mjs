/** Local transport errors cannot disclose keys or forward credentials through redirects. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createStoreBridge} from '../src/host/store-bridge.mjs';
const config={baseUrl:'http://127.0.0.1:9481',timeoutMs:1000,maxResponseBytes:2000};
test('credentials only reach the configured loopback invoke route',async()=>{
 let request;
 const bridge=createStoreBridge(config,async(url,options)=>{request={url,options};return Response.json({ret:0,data:{ok:true,data:{items:[],total:0}}});});
 assert.deepEqual(await bridge('list_stores',{all:true},'fixture-key'),{items:[],total:0});
 assert.equal(request.url.href,'http://127.0.0.1:9481/zclaw/tools/invoke');assert.equal(request.options.redirect,'error');
 assert.equal(request.options.headers['X-ZClaw-Api-Key'],'fixture-key');
 for(const baseUrl of ['https://example.com','http://localhost:9481','http://127.0.0.1:9481/other','http://user:pass@127.0.0.1:9481'])assert.throws(()=>createStoreBridge({...config,baseUrl}),{code:'INVALID_BRIDGE'});
 await assert.rejects(bridge('input_text',{},'fixture-key'),{code:'INVALID_REQUEST'});
});
test('page inspection preserves the actual Bridge target ID across nested result wrappers',async()=>{
 const bridge=createStoreBridge(config,async()=>Response.json({ret:0,data:{ok:true,data:{ok:true,data:{targetId:'actual-tab',exceptionDetails:null,result:JSON.stringify({status:'ready',fields:[]})}}}}));
 assert.deepEqual(await bridge('execute_script',{},'fixture-key'),{status:'ready',fields:[],targetId:'actual-tab'});
});
test('auth, nested failures, redirects and oversized replies are sanitized',async()=>{
 for(const response of [new Response('fixture-key',{status:401}),Response.json({ret:0,data:{ok:false,error:'fixture-key'}}),Response.json({ret:-1,msg:'fixture-key'}),Response.json({ret:0,data:{text:'x'.repeat(3000)}})]){
  const bridge=createStoreBridge(config,async()=>response);
  await assert.rejects(bridge('list_stores',{},'fixture-key'),error=>!JSON.stringify(error).includes('fixture-key'));
 }
 const bridge=createStoreBridge(config,async()=>{throw Error('fixture-key');});
 await assert.rejects(bridge('list_stores',{},'fixture-key'),{code:'BRIDGE_UNAVAILABLE'});
});
