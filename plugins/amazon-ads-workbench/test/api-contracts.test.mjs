import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildLivePlan} from '../lib/live-plan.mjs';
import {liveData,normalizeEntities} from '../lib/live-model.mjs';
import {resources} from '../lib/api-resources.mjs';
// This local reference is downloaded from the URL linked by Amazon's official API index.
const sp=JSON.parse(await readFile(new URL('./fixtures/amazon-sp-openapi.json',import.meta.url)));
function validate(schema,value,path='body'){
 if(schema.$ref)return validate(sp.components.schemas[schema.$ref.split('/').at(-1)],value,path);
 if(schema.nullable&&value===null)return;
 if(schema.enum)assert.ok(schema.enum.includes(value),path+' enum');
 if(schema.type==='object'){assert.ok(value&&typeof value==='object'&&!Array.isArray(value),path);for(const key of schema.required||[])assert.ok(Object.hasOwn(value,key),path+'.'+key+' required');for(const[key,item]of Object.entries(value)){assert.ok(schema.properties?.[key],path+'.'+key+' is documented');validate(schema.properties[key],item,path+'.'+key);}}
 if(schema.type==='array'){assert.ok(Array.isArray(value),path);if(schema.minItems)assert.ok(value.length>=schema.minItems);if(schema.maxItems)assert.ok(value.length<=schema.maxItems);value.forEach((item,i)=>validate(schema.items,item,path+'['+i+']'));}
 if(schema.type==='string')assert.equal(typeof value,'string',path);if(schema.type==='number')assert.ok(typeof value==='number'&&Number.isFinite(value),path);if(schema.type==='integer')assert.ok(Number.isInteger(value),path);
}
test('SP creation payloads match the downloaded official request schemas',()=>{
 const data={...liveData(),stores:[{id:'p1',currency:'USD',accountType:'seller'}]};
 const plan=buildLivePlan(data,{operation:'campaign',storeId:'p1',name:'New campaign',groupName:'Group',budget:30,bid:.8,status:'enabled',targetingType:'manual',targetKind:'keyword',matchType:'exact',lines:['bottle'],productIds:['sku:OWN-SKU'],biddingStrategy:'down',startDate:'2026-10-18',adjustments:[30,10,0]});
 for(const step of plan.steps){const r=resources[step.resource],method=step.action==='update'?'put':'post',schema=Object.values(sp.paths[r.path][method].requestBody.content)[0].schema;validate(schema,{[r.key]:step.items});}
});
test('negative ASINs refuse manual-campaign level and use documented keyword identifiers',()=>{
 const store={id:'p1',currency:'USD'},collections=Object.fromEntries(Object.keys(resources).map(key=>[key,[]]));collections.campaigns=[{campaignId:'c',state:'ENABLED',targetingType:'MANUAL',name:'Test',budget:{budget:10},startDate:'2026-10-18'}];
 const data=normalizeEntities({...liveData(),stores:[store]},store,collections);
 assert.throws(()=>buildLivePlan(data,{operation:'negatives',storeId:'p1',campaignId:'c',targetKind:'product',lines:['B012345678']}),/CAMPAIGN_NEGATIVE_ASIN_AUTO_ONLY/);
 assert.equal(resources.campaignNegativeKeywords.idField,'keywordId');assert.equal(resources.campaignNegativeTargets.idField,'targetId');
});
