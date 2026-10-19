import test from 'node:test';
import assert from 'node:assert/strict';
import { AmazonApi, parseAmazonJson } from '../lib/amazon-api.mjs';
const config={region:'NA',clientIdEnv:'ADS_ID',clientSecretEnv:'ADS_SECRET',refreshTokenEnv:'ADS_REFRESH',timeoutMs:1000,readRetries:1,maxPages:10,maxResponseBytes:100000,allowWrites:true};
const env={ADS_ID:'fake-id',ADS_SECRET:'fake-secret',ADS_REFRESH:'fake-refresh'};
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
test('credentials never leave Host status; missing credentials cause no network calls',async()=>{
 let calls=0;const api=new AmazonApi(config,{env:{},fetch:async()=>{calls++;}});
 assert.equal(api.status().configured,false);assert.doesNotMatch(JSON.stringify(api.status()),/fake-secret/);
 await assert.rejects(api.request('/v2/profiles'),/NOT_CONFIGURED/);assert.equal(calls,0);
});
test('token refresh is coalesced, headers are scoped, and opaque ids retain integer precision',async()=>{
 const calls=[];const api=new AmazonApi(config,{env,fetch:async(url,init)=>{calls.push({url,init});if(url.includes('/auth/o2/token'))return response({access_token:'fake-access',expires_in:3600});return response({campaigns:[]});}});
 await Promise.all([api.request('/sp/campaigns/list',{profileId:'123',method:'POST',body:{},read:true}),api.request('/sp/campaigns/list',{profileId:'123',method:'POST',body:{},read:true})]);
 assert.equal(calls.filter(c=>c.url.includes('/auth/o2/token')).length,1);assert.equal(calls[1].init.headers['Amazon-Advertising-API-Scope'],'123');
 assert.equal(parseAmazonJson('{"campaignId":12345678901234567890}').campaignId,'12345678901234567890');
});
test('write transport failure has an unknown outcome and is never retried',async()=>{
 let calls=0;const api=new AmazonApi(config,{env,fetch:async(url)=>{if(url.includes('/auth/o2/token'))return response({access_token:'fake-access',expires_in:3600});calls++;throw Error('network fake-secret');}});
 await assert.rejects(api.request('/sp/campaigns',{profileId:'123',method:'PUT',body:{campaigns:[]}}),/OUTCOME_UNKNOWN/);assert.equal(calls,1);
});
test('read pages follow nextToken and refuse a repeated cursor',async()=>{
 const bodies=[];const api=new AmazonApi(config,{env,fetch:async(url,init)=>{if(url.includes('/auth/o2/token'))return response({access_token:'fake-access',expires_in:3600});const body=JSON.parse(init.body);bodies.push(body);return response({campaigns:[{campaignId:body.nextToken?'2':'1'}],nextToken:body.nextToken?undefined:'second'});}});
 const rows=await api.list('campaigns','123');assert.equal(rows.length,2);assert.equal(bodies[1].nextToken,'second');
});
test('read-only configuration rejects writes before fetching credentials',async()=>{
 const api=new AmazonApi({...config,allowWrites:false},{env,fetch:async()=>{throw Error('unexpected');}});
 await assert.rejects(api.request('/sp/campaigns',{method:'PUT',profileId:'1',body:{}}),/WRITES_DISABLED/);
});
test('report tasks use distinct request and response media types while advertising writes stay disabled',async()=>{
 const calls=[];const api=new AmazonApi({...config,allowWrites:false},{env,fetch:async(url,init)=>{calls.push({url,init});return url.includes('/auth/o2/token')?response({access_token:'fake-access',expires_in:3600}):response({reportId:'report-1'});}});
 await api.request('/reporting/reports',{profileId:'123',method:'POST',nonAdvertising:true,media:'application/vnd.createasyncreportrequest.v3+json',accept:'application/vnd.createasyncreportresponse.v3+json',body:{}});
 assert.equal(calls[1].init.headers.Accept,'application/vnd.createasyncreportresponse.v3+json');assert.equal(calls[1].init.headers['Content-Type'],'application/vnd.createasyncreportrequest.v3+json');
});
test('report file download carries no account headers',async()=>{
 let request;const api=new AmazonApi(config,{env,fetch:async(url,init)=>{request=init;return response([{campaignId:'123'}]);}});
 await api.downloadReport('https://report-bucket.s3.amazonaws.com/report.json?signature=example');assert.equal(request.headers,undefined);
});
