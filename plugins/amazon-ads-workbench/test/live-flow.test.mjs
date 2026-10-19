import test from 'node:test';
import assert from 'node:assert/strict';
import {AmazonApi} from '../lib/amazon-api.mjs';
import {LiveAdsService} from '../lib/live-service.mjs';
import {resources} from '../lib/api-resources.mjs';
import {resolveConfig} from '../lib/config.mjs';
const ok=data=>new Response(JSON.stringify(data));
function wire({failKeywords=false}={}){
 const rows=Object.fromEntries(Object.keys(resources).map(k=>[k,[]])),requests=[];let seq=0;
 const fetch=async(url,init={})=>{
  if(url.includes('/auth/o2/token'))return ok({access_token:'test-access',expires_in:3600});
  const path=new URL(url).pathname,body=init.body?JSON.parse(init.body):null;requests.push({path,method:init.method,body,headers:init.headers});
  if(path==='/v2/profiles')return ok([{profileId:'123',countryCode:'US',currencyCode:'USD',timezone:'UTC',accountInfo:{type:'seller',name:'Test account'}}]);
  const [type,r]=Object.entries(resources).find(([,r])=>path===r.path||path.startsWith(r.path+'/'))||[];if(!r)throw Error('unexpected path '+path);
  if(path.endsWith('/list'))return ok({[r.listKey]:rows[type]});
  if(path.endsWith('/delete')){for(const id of body[r.deleteKey].include)rows[type].find(row=>row[r.idField]===id).state='ARCHIVED';return ok({[r.key]:{success:body[r.deleteKey].include.map((id,index)=>({index,[r.idField]:id}))}});}
  if(failKeywords&&type==='keywords')return ok({keywords:{error:[{index:0,code:'INVALID_KEYWORD'}]}});
  const success=body[r.key].map((item,index)=>{if(init.method==='POST'){const row={...item,[r.idField]:String(++seq)};rows[type].push(row);return{index,[r.idField]:row[r.idField]};}Object.assign(rows[type].find(row=>row[r.idField]===item[r.idField]),item);return{index,[r.idField]:item[r.idField]};});return ok({[r.key]:{success}});
 };
 const config=resolveConfig({mode:'live',allowWrites:true,readRetries:0}),api=new AmazonApi(config,{env:{AMAZON_ADS_CLIENT_ID:'test-id',AMAZON_ADS_CLIENT_SECRET:'test-secret',AMAZON_ADS_REFRESH_TOKEN:'test-refresh'},fetch});
 const service=new LiveAdsService({api,config});return{service,requests,rows};
}
const creation={operation:'campaign',storeId:'123',name:'New SP',groupName:'Core group',budget:30,bid:.85,status:'enabled',targetingType:'manual',targetKind:'keyword',matchType:'exact',lines:['insulated bottle'],productIds:['sku:OWN-SKU'],biddingStrategy:'down',startDate:'2026-10-18',endDate:'',adjustments:[30,10,0]};
test('full real-mode transport creates SP hierarchy in order, then enables only after children succeed',async()=>{
 const f=wire();await f.service.dispatch('sync',{},'ui');const plan=await f.service.dispatch('prepare',creation,'agent');assert.equal(f.requests.filter(r=>!r.path.endsWith('/list')&&r.path!=='/v2/profiles').length,0);
 const result=await f.service.dispatch('execute',{planId:plan.id},'ui');assert.equal(result.status,'success');
 const writes=f.requests.filter(r=>!r.path.endsWith('/list')&&r.path!=='/v2/profiles');assert.deepEqual(writes.map(r=>r.path),['/sp/campaigns','/sp/adGroups','/sp/productAds','/sp/keywords','/sp/campaigns']);assert.equal(writes[0].body.campaigns[0].state,'PAUSED');assert.equal(writes.at(-1).body.campaigns[0].state,'ENABLED');assert.equal(f.rows.productAds[0].campaignId,f.rows.campaigns[0].campaignId);assert.equal(f.rows.keywords[0].adGroupId,f.rows.adGroups[0].adGroupId);
 const archive=await f.service.dispatch('prepare',{operation:'bulk',entityType:'campaigns',field:'status',value:'archived',rows:[{storeId:'123',id:f.rows.campaigns[0].campaignId,before:'enabled'}]},'agent');await f.service.dispatch('execute',{planId:archive.id},'ui');assert.equal(f.rows.campaigns[0].state,'ARCHIVED');assert.ok(f.requests.some(r=>r.path==='/sp/campaigns/delete'));
});
test('a rejected child preserves created identifiers and keeps the campaign paused',async()=>{
 const f=wire({failKeywords:true});await f.service.dispatch('sync',{},'ui');const plan=await f.service.dispatch('prepare',creation,'ui');const result=await f.service.dispatch('execute',{planId:plan.id},'ui');assert.equal(result.status,'partial');assert.ok(result.refs.campaignId);assert.ok(result.refs.groupId);assert.equal(f.rows.campaigns[0].state,'PAUSED');assert.equal(f.requests.filter(r=>r.path==='/sp/campaigns'&&r.method==='PUT').length,0);
});
