import test from 'node:test';
import assert from 'node:assert/strict';
import { DataQueryService } from '../src/service.ts';
import { QueryError } from '../src/errors.ts';
import { fixture,provider,row,evidence,context,request,barrier,config,timestamp } from './fixtures.mjs';

test('a stored read returns only requested fields and their evidence without changing owner data',async t=>{
  const f=fixture();t.after(()=>f.service.close());
  const result=await f.service.query(request(['name','material']),context());
  assert.equal(result.status,'complete');
  assert.deepEqual(Object.keys(result.records[0].fields),['name','material']);
  assert.deepEqual(result.evidence.map(e=>e.id),['name-source','material-source']);
  assert.deepEqual(result.records[0].ref,{dataset:'product',id:'product-a',revision:'revision-1'});
  const rendered=JSON.stringify(result);
  assert.ok(!rendered.includes('private unrelated business'));
  assert.ok(!rendered.includes('visibility'));
  assert.ok(!rendered.includes('cost-source'));
  result.records[0].fields.name.value='mutated consumer';
  assert.equal((await f.service.query(request(),context())).records[0].fields.name.value,'Steel flask');
});
test('different task selections receive different values and missing is partial rather than zero',async t=>{
  const f=fixture();t.after(()=>f.service.close());
  const result=await f.service.query(request(['material','dimensions']),context());
  assert.equal(result.status,'partial');
  assert.deepEqual(result.records[0].fields.dimensions,{state:'missing',reason:'not_provided',evidence:[]});
  assert.ok(!('name' in result.records[0].fields));
});
test('strict model JSON rejects forged authority, wildcard, action-only keys and unbounded search before owner reads',async t=>{
  let reads=0;
  const f=fixture({methods:{get:async()=>{reads++;return row();}}});t.after(()=>f.service.close());
  const cases=[
    {...request(),workspaceId:'forged'}, {...request(),sessionId:'forged'},
    {...request(),fields:[]}, {...request(),fields:['*']}, {...request(),fields:['undeclared']},
    {...request(),query:'only valid for search'}, {...request(),target:{id:'product-a',revision:''}},
    {action:'search',dataset:'product',purpose:'Read relevant products.',fields:['name']},
    {action:'discover',dataset:'product',fields:['name']},
  ];
  for(const args of cases)assert.equal((await f.service.query(args,context())).error.code,'INVALID_REQUEST');
  assert.equal(reads,0);
});
test('forbidden fields return no partial business data and hidden IDs match missing IDs',async t=>{
  const records=[row('hidden','workspace-b')];
  const f=fixture({records});t.after(()=>f.service.close());
  const denied=await f.service.query(request(['name','cost']),context('limited-workspace'));
  assert.equal(denied.error.code,'FORBIDDEN');
  assert.ok(!('records' in denied)&&!('evidence' in denied));
  const hidden=await f.service.query(request(['name'],{id:'hidden'}),context());
  const absent=await f.service.query(request(['name'],{id:'absent'}),context());
  assert.deepEqual(hidden,absent);
  assert.equal(hidden.error.code,'NOT_FOUND');
});
test('search filters visible rows before emitting records and never reports unrestricted totals',async t=>{
  const f=fixture();t.after(()=>f.service.close());
  const result=await f.service.query({action:'search',dataset:'product',purpose:'Locate a stored product.',query:'flask',fields:['name']},context());
  assert.equal(result.status,'complete');
  assert.deepEqual(result.records.map(r=>r.ref.id),['product-a']);
  assert.deepEqual(result.page,{nextCursor:null});
  assert.ok(!('total' in result));
  const empty=await f.service.query({action:'search',dataset:'product',purpose:'Locate a stored product.',filters:{id:'absent'},fields:['name']},context());
  assert.equal(empty.status,'complete');assert.deepEqual(empty.records,[]);
});
test('discovery lists only authorized definitions and exposes fields only for a selected dataset',async t=>{
  const f=fixture();t.after(()=>f.service.close());
  const catalog=await f.service.query({action:'discover'},context());
  assert.equal(catalog.datasets.length,1);assert.ok(!('fields' in catalog.datasets[0]));
  const detail=await f.service.query({action:'discover',dataset:'product'},context('limited-workspace'));
  assert.deepEqual(Object.keys(detail.datasets[0].fields),['name']);
  const forbidden=await f.service.query({action:'discover'},context('forbidden-workspace'));
  assert.deepEqual(forbidden.datasets,[]);
});
test('an unknown workspace and an unregistered provider cannot fall back to shared global records',async t=>{
  const f=fixture();t.after(()=>f.service.close());
  assert.equal((await f.service.query(request(),context(null))).error.code,'SCOPE_REQUIRED');
  f.dispose();
  assert.equal((await f.service.query(request(),context())).error.code,'UNAVAILABLE');
  assert.deepEqual((await f.service.query({action:'discover'},context())).datasets,[]);
});
test('provider declarations reject duplicate IDs and invalid scope requirements atomically',async t=>{
  const f=fixture();t.after(()=>f.service.close());
  assert.throws(()=>f.service.register(provider()),/already registered/i);
  assert.throws(()=>f.service.register(provider({descriptor:{id:'other',requiredScope:['site']}})));
  assert.equal((await f.service.query(request(),context())).status,'complete');
});
test('scope filters cannot grant cross-platform access and required dimensions remain explicit',async t=>{
  const record=row();record.evidence[0].scope={platform:'amazon',site:'US'};
  const f=fixture({records:[record],descriptor:{scopeDimensions:['platform','site'],requiredScope:['platform','site']},
    methods:{resolveAccess:async(c,scope)=>{
      if(scope.platform==='tiktok_shop')throw new QueryError('FORBIDDEN');
      return {scope,allowedFields:['name'],allowedFilters:[],authorizationKey:c.workspaceId,isVisible:()=>true};
    }}});t.after(()=>f.service.close());
  assert.equal((await f.service.query(request(),context())).error.code,'SCOPE_REQUIRED');
  const rejected=await f.service.query({...request(),scope:{platform:'tiktok_shop',site:'US'},purpose:'This purpose cannot grant access.'},context());
  assert.equal(rejected.error.code,'FORBIDDEN');assert.ok(!('records' in rejected));
  const success=await f.service.query({...request(),scope:{platform:'amazon',site:'US'}},context());
  assert.deepEqual(success.resolvedScope,{platform:'amazon',site:'US'});
});
test('freshness uses matching external verification rather than this database read time',async t=>{
  const record=row();
  record.fields.name={state:'present',value:'Old title',evidence:['external']};
  record.evidence=[evidence('external',{origin:'interface',retrievedAt:'2026-10-01T00:00:00Z'})];
  const f=fixture({records:[record]});t.after(()=>f.service.close());
  const args={...request(),freshness:{mode:'verified_since',after:'2026-10-17T00:00:00Z'}};
  const stale=await f.service.query(args,context());
  assert.equal(stale.status,'partial');
  assert.equal(stale.records[0].fields.name.state,'stale');
  assert.equal(stale.records[0].fields.name.reason,'verification_too_old');
  assert.equal(stale.evidence[0].retrievedAt,'2026-10-01T00:00:00Z');
  record.evidence[0].retrievedAt=null;
  assert.equal((await f.service.query(args,context())).records[0].fields.name.reason,'verification_time_unknown');
});
test('conflicts retain the accepted value and exact historical revisions never silently upgrade',async t=>{
  const record=row();
  record.fields.cost={state:'conflict',value:{amount:7.3,currency:'USD'},reason:'modification_time_uncomparable',conflictRef:'conflict-1',evidence:['cost-source']};
  const f=fixture({records:[record]});t.after(()=>f.service.close());
  const result=await f.service.query(request(['cost']),context());
  assert.equal(result.status,'partial');assert.equal(result.records[0].fields.cost.value.amount,7.3);
  assert.equal((await f.service.query(request(['name'],{id:'product-a',revision:'missing-revision'}),context())).error.code,'NOT_FOUND');
  const wrong=fixture({methods:{get:async()=>row()}});
  t.after(()=>wrong.service.close());
  assert.equal((await wrong.service.query(request(['name'],{id:'product-a',revision:'missing-revision'}),context())).error.code,'NOT_FOUND');
});
test('filters, periods, and resource limits fail without returning oversized or fabricated records',async t=>{
  const f=fixture({config:{maxResultBytes:350}});t.after(()=>f.service.close());
  assert.equal((await f.service.query(request(),context())).error.code,'LIMIT_EXCEEDED');
  const invalids=[
    {action:'search',dataset:'product',purpose:'Read selected products.',filters:{sql:'select *'},fields:['name']},
    {action:'search',dataset:'product',purpose:'Read selected products.',filters:{id:5},fields:['name']},
    {...request(),period:{start:'2026-10-08T00:00:00Z',end:'2026-10-01T00:00:00Z',granularity:'day'}},
    {...request(),purpose:'x'.repeat(5000)},
    {action:'search',dataset:'product',purpose:'Read selected products.',query:'flask',fields:['name'],page:{limit:5}},
  ];
  for(const args of invalids)assert.ok(['INVALID_REQUEST','LIMIT_EXCEEDED'].includes((await f.service.query(args,context())).error.code));
});
test('query cursors are opaque and bound to caller authorization, scope, fields and expiry',async t=>{
  const f=fixture({methods:{search:async spec=>({records:[row()],nextCursor:spec.cursor?null:'private-provider-position'})}});t.after(()=>f.service.close());
  const args={action:'search',dataset:'product',purpose:'Read the next selected products.',query:'flask',fields:['name']};
  const first=await f.service.query(args,context());
  const cursor=first.page.nextCursor;
  assert.ok(cursor&&!cursor.includes('private-provider-position'));
  const next=await f.service.query({...args,page:{cursor}},context());
  assert.equal(next.status,'complete');assert.equal(next.page.nextCursor,null);
  for(const changed of [{...args,fields:['material'],page:{cursor}}]){
    assert.equal((await f.service.query(changed,context())).error.code,'INVALID_CURSOR');
  }
  assert.equal((await f.service.query({...args,page:{cursor}},context('workspace-b'))).error.code,'INVALID_CURSOR');
  f.setTime(timestamp+1001);
  assert.equal((await f.service.query({...args,page:{cursor}},context())).error.code,'INVALID_CURSOR');
});
test('provider defects and inconsistent evidence are visible failures without raw exception leakage',async t=>{
  const f=fixture({methods:{get:async()=>{throw new Error('password=private-secret');}}});t.after(()=>f.service.close());
  const failed=await f.service.query(request(),context());
  assert.equal(failed.error.code,'UNAVAILABLE');assert.equal(f.errors.length,1);
  assert.ok(!JSON.stringify(failed).includes('private-secret'));
  const broken=row();broken.evidence=[];
  const other=fixture({records:[broken]});t.after(()=>other.service.close());
  assert.equal((await other.service.query(request(),context())).error.code,'UNAVAILABLE');
});
test('caller cancellation returns no late data and closing drains the actual provider operation',async t=>{
  const entered=barrier(),release=barrier();
  const f=fixture({methods:{get:async()=>{entered.resolve();await release.promise;return row();}}});
  t.after(async()=>{release.resolve();await f.service.close();});
  const controller=new AbortController();
  const pending=f.service.query(request(),context('workspace-a',controller.signal));
  await entered.promise;controller.abort();
  assert.equal((await pending).error.code,'CANCELLED');
  let closed=false;
  const closing=f.service.close().then(()=>{closed=true;});
  await Promise.resolve();assert.equal(closed,false);
  release.resolve();await closing;assert.equal(closed,true);
  assert.equal((await f.service.query(request(),context())).error.code,'UNAVAILABLE');
});
test('unregistering a provider cancels its outstanding read rather than exposing a late result',async t=>{
  const entered=barrier(),release=barrier();
  const f=fixture({methods:{get:async()=>{entered.resolve();await release.promise;return row();}}});
  t.after(async()=>{release.resolve();await f.service.close();});
  const pending=f.service.query(request(),context());
  await entered.promise;f.dispose();
  assert.equal((await pending).error.code,'UNAVAILABLE');
  release.resolve();
  assert.equal((await f.service.query(request(),context())).error.code,'UNAVAILABLE');
});
test('a deadline reports TIMEOUT while tracking the provider until it settles',async t=>{
  const entered=barrier(),release=barrier();
  const f=fixture({config:{timeoutMs:1},methods:{get:async()=>{entered.resolve();await release.promise;return row();}}});
  t.after(async()=>{release.resolve();await f.service.close();});
  const pending=f.service.query(request(),context());await entered.promise;
  assert.equal((await pending).error.code,'TIMEOUT');
  release.resolve();await f.service.close();
});
test('a registered alias filter cannot infer fields that the owner did not authorize for filtering',async t=>{
  const f=fixture({descriptor:{filters:{secretCost:{type:'number'}}},
    methods:{resolveAccess:async c=>({scope:{},allowedFields:['name'],allowedFilters:[],authorizationKey:c.workspaceId,isVisible:()=>true})}});
  t.after(()=>f.service.close());
  const args={action:'search',dataset:'product',purpose:'Find a visible product.',fields:['name'],filters:{secretCost:7.3}};
  const result=await f.service.query(args,context());
  assert.equal(result.status,'error');
  assert.equal(result.error.code,'FORBIDDEN');
  assert.ok(!('records' in result));
});
test('stored mode rejects evidence from a different platform or period instead of labeling it complete',async t=>{
  const record=row();
  record.evidence[0]=evidence('name-source',{origin:'interface',scope:{platform:'tiktok_shop',site:'US'},
    period:{start:'2026-09-01T00:00:00Z',end:'2026-09-08T00:00:00Z',granularity:'day'}});
  const f=fixture({records:[record],descriptor:{scopeDimensions:['platform','site'],requiredScope:['platform','site']},
    methods:{resolveAccess:async(c,scope)=>({scope,allowedFields:['name'],allowedFilters:[],authorizationKey:c.workspaceId,isVisible:()=>true})}});
  t.after(()=>f.service.close());
  const args={...request(),scope:{platform:'amazon',site:'US'},
    period:{start:'2026-10-01T00:00:00Z',end:'2026-10-08T00:00:00Z',granularity:'day'}};
  const wrongPlatform=await f.service.query(args,context());
  assert.equal(wrongPlatform.status,'error');
  assert.equal(wrongPlatform.error.code,'UNAVAILABLE');
  record.evidence[0].scope={platform:'amazon',site:'US'};
  const wrongPeriod=await f.service.query(args,context());
  assert.equal(wrongPeriod.status,'error');
  assert.equal(wrongPeriod.error.code,'UNAVAILABLE');
});
test('an oversized search releases its undisclosed cursor so a smaller retry can succeed',async t=>{
  const record=row();record.fields.material.value='x'.repeat(2000);
  const f=fixture({config:{maxResultBytes:1000,maxCursors:1},methods:{search:async()=>({records:[record],nextCursor:'provider-next'})}});
  t.after(()=>f.service.close());
  const args={action:'search',dataset:'product',purpose:'Read the required facts.',query:'flask',fields:['material']};
  assert.equal((await f.service.query(args,context())).error.code,'LIMIT_EXCEEDED');
  const result=await f.service.query({...args,fields:['name']},context());
  assert.equal(result.status,'complete');
  assert.ok(result.page.nextCursor);
});
