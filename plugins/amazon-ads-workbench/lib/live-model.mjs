import { createHash } from 'node:crypto';
import { emptyData } from '../core/demo.mjs';
import { resources } from './api-resources.mjs';
export const stateNames={enabled:'ENABLED',paused:'PAUSED'};
export const strategyNames={fixed:'MANUAL',down:'LEGACY_FOR_SALES',upDown:'AUTO_FOR_SALES'};
export const placementNames=['PLACEMENT_TOP','PLACEMENT_REST_OF_SEARCH','PLACEMENT_PRODUCT_PAGE'];
export const placementLabels=['搜索结果顶部','搜索结果其余位置','商品页面'];
/** Hash the current remote entity, including fields outside the requested edit. */
export function versionOf(value){return createHash('sha256').update(JSON.stringify(value)).digest('hex');}
export function liveData(){return {...emptyData(),live:true,portfolios:[],catalog:[],strategies:[],performance:[],reportJobs:[],categories:[],rates:{USD:1},sync:{status:'never'}};}
/** Convert SP entities without assigning fabricated historical metrics, stock, images or operators. */
export function normalizeEntities(data,store,collections){
 const base=(raw,resource)=>{if(typeof raw[resources[resource].idField]!=='string'||!raw[resources[resource].idField]||typeof raw.state!=='string')throw Error('INVALID_API_RESPONSE');return({live:true,id:String(raw[resources[resource].idField]),storeId:store.id,adType:'SP',currency:store.currency,status:String(raw.state||'UNKNOWN').toLowerCase(),version:versionOf(raw),raw,
  ...(raw.campaignId?{campaignId:String(raw.campaignId)}:{}),...(raw.adGroupId?{adGroupId:String(raw.adGroupId)}:{})});};
 const normalized={};
 normalized.campaigns=collections.campaigns.map(raw=>({...base(raw,'campaigns'),name:raw.name,budget:raw.budget?.budget,targetingType:raw.targetingType?.toLowerCase(),biddingStrategy:Object.keys(strategyNames).find(key=>strategyNames[key]===raw.dynamicBidding?.strategy)||'unknown',portfolioId:raw.portfolioId,startDate:raw.startDate,endDate:raw.endDate||''}));
 normalized.adGroups=collections.adGroups.map(raw=>({...base(raw,'adGroups'),name:raw.name,defaultBid:raw.defaultBid,targetingType:collections.keywords.some(k=>k.adGroupId===raw.adGroupId)?'keyword':'product'}));
 normalized.keywords=collections.keywords.map(raw=>({...base(raw,'keywords'),name:raw.keywordText,text:raw.keywordText,matchType:raw.matchType?.toLowerCase(),bid:raw.bid??collections.adGroups.find(g=>g.adGroupId===raw.adGroupId)?.defaultBid,inheritedBid:raw.bid==null}));
 normalized.targets=collections.targets.map(raw=>({...base(raw,'targets'),text:raw.expression?.map(e=>e.type==='ASIN_SAME_AS'?'ASIN · '+e.value:e.type==='ASIN_CATEGORY_SAME_AS'?'类目 · '+e.value:({QUERY_HIGH_REL_MATCHES:'紧密匹配',QUERY_BROAD_REL_MATCHES:'宽泛匹配',ASIN_SUBSTITUTE_RELATED:'同类商品',ASIN_ACCESSORY_RELATED:'关联商品'}[e.type]||e.type)).join(' / '),bid:raw.bid??collections.adGroups.find(g=>g.adGroupId===raw.adGroupId)?.defaultBid,category:raw.expression?.find(e=>e.type==='ASIN_CATEGORY_SAME_AS')?.value}));
 normalized.ads=collections.productAds.map(raw=>({...base(raw,'productAds'),name:raw.sku||raw.asin||'商品资料待接入',sku:raw.sku,asin:raw.asin}));
 normalized.negatives=['negativeKeywords','campaignNegativeKeywords','negativeTargets','campaignNegativeTargets'].flatMap(resource=>collections[resource].map(raw=>({...base(raw,resource),resource,text:raw.keywordText||raw.expression?.map(e=>'ASIN · '+e.value).join(' / '),matchType:raw.matchType==='NEGATIVE_EXACT'?'negativeExact':raw.matchType==='NEGATIVE_PHRASE'?'negativePhrase':undefined})));
 normalized.portfolios=collections.portfolios.map(raw=>({...base(raw,'portfolios'),name:raw.name,budget:raw.budget?.amount,budgetPolicy:raw.budget?.policy}));
 normalized.placements=normalized.campaigns.flatMap(c=>placementNames.map((placement,index)=>({id:c.id+'/'+placement,storeId:store.id,adType:'SP',campaignId:c.id,currency:store.currency,version:c.version,status:c.status,name:placementLabels[index],placement,adjustment:c.raw.dynamicBidding?.placementBidding?.find(p=>p.placement===placement)?.percentage??0})));
 const next=structuredClone(data);for(const[key,rows]of Object.entries(normalized))next[key]=[...next[key].filter(row=>row.storeId!==store.id),...rows];
 next.catalog=[...next.catalog.filter(p=>p.storeId!==store.id),...normalized.ads.map(ad=>({...ad,owner:'advertiser'}))];return next;
}
/** Entity type used by the UI maps to one SP API resource, with explicit negative level/type. */
export function resourceOf(type,row){return type==='ads'?'productAds':type==='negatives'?row.resource:type;}
