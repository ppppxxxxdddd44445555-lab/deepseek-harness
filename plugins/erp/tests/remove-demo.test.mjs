import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createService} from '../src/host/service.mjs';
import {createApi} from '../src/rpc-client.mjs';
import {registerRpc} from '../src/host/rpc.mjs';
test('removed mode requests cannot write to production through a stale client',async()=>{let writes=0;const tables=Object.fromEntries(['business','cache','settings'].map(k=>[k,{get:()=>undefined,put:async()=>writes++}])),service=createService({tables,collectorFactory:()=>({})});
 await assert.rejects(service.dispatch('mutate',{dataMode:'demo',expectedRevision:0,operation:{type:'upsert',collection:'brands',record:{id:'x',name:'Must not write'}}}),e=>e.code==='unsupported-mode');assert.equal(writes,0);await assert.rejects(service.dispatch('demo',{action:'load'}),e=>e.code==='unsupported');assert.equal((await service.dispatch('read')).business.products.length,0);service.dispose();});
test('removed endpoint is absent from both authenticated RPC and client methods',async()=>{const paths=[],ctx={effect:f=>f(),connection:{fetch:{register:spec=>{paths.push(spec.path);return()=>{};}}}};registerRpc(ctx,{dispatch(){}});assert.ok(!paths.some(p=>p.endsWith('/demo')));let called=false;await assert.rejects(createApi({rpc:{call(){called=true;}}}).call('demo'),/不支持/);assert.equal(called,false);});
test('production entry points have no generator, controls, extra storage or sync pause',async()=>{for(const path of ['src/client/App.jsx','src/host/index.mjs','src/host/service.mjs']){const source=await readFile(path,'utf8');assert.doesNotMatch(source,/createDemoPacket|DemoControls|demoStore|local_erp_demo|automaticSyncPaused|onDemoAction/);}});
