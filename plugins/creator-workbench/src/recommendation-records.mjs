/** Parse model-supplied research records before they replace one native task's results. */
import {z} from 'zod';

const nullableMetric=z.number().finite().nonnegative().nullable();
const https=z.url().max(2000).refine(value=>new URL(value).protocol==='https:','证据必须使用 HTTPS');
const record=z.strictObject({
 id:z.string().regex(/^[\w:.-]{1,160}$/),handle:z.string().min(1).max(100),name:z.string().min(1).max(200),
 country:z.string().min(1).max(100),category:z.string().max(200).default(''),
 followers:z.number().int().nonnegative().nullable(),gmv:nullableMetric,currency:z.string().regex(/^[A-Z]{3}$/).nullable(),
 engagement:z.number().min(0).max(100).nullable(),periodDays:z.number().int().min(1).max(366).nullable(),
 capturedAt:z.iso.datetime({offset:true}),source:z.string().min(1).max(200),sample:z.boolean(),
 reason:z.string().min(1).max(2000),evidenceIds:z.array(https).min(1).max(20),avatar:https.optional(),
}).refine(row=>row.gmv===null||row.currency!==null&&row.periodDays!==null,'GMV 必须有币种和统计周期');

/**
 * Validate a complete replacement; malformed, duplicate or cross-country records reject the entire save.
 * @param records - Research records, including explicit nulls for unavailable metrics.
 * @param country - Country fixed by the Host's native Session binding.
 * @returns Valid records using the existing task result fields; no directory or invitation is written.
 */
export function recommendationRecords(records,country){
 const parsed=z.array(record).max(100).safeParse(records);
 if(!parsed.success||parsed.data.some(row=>row.country!==country)||new Set(parsed.data.map(row=>row.id)).size!==parsed.data.length){
  throw Object.assign(Error('推荐结果格式无效：请核对店铺国家、唯一达人编号、来源、HTTPS 证据和统计周期；缺失指标填写 null 后重试。'),{code:'INVALID_REQUEST'});
 }
 return parsed.data.map(row=>({...row,gmv:row.periodDays===30?row.gmv:null,periodGmv:row.gmv,
  avatar:row.avatar||'',history:'暂无历史数据',historyEvidenceIds:[],gap:'外部研究结果；缺失指标暂无数据，尚未核对本店合作历史。'}));
}
