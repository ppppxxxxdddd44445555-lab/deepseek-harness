import {STAGES} from './model.mjs';

/** Consolidate active store/creator/product records, synchronize their primary work, and retain complete originals. */
export function migrateCooperations(state){
 const next=structuredClone(state),db=next.db;
 if(db.cooperationVersion===1)return next;
 db.cooperationArchives??=[];db.cooperationAliases??={};const groups=new Map();
 for(const d of db.deals){if(!d.productId||d.stage==='已作废')continue;const key=JSON.stringify([d.shopId,d.creatorId,d.productId]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(d);}
 for(const rows of groups.values()){
  if(rows.length<2)continue;
  rows.sort((a,b)=>STAGES.indexOf(b.stage)-STAGES.indexOf(a.stage)||b.updated.localeCompare(a.updated)||a.created.localeCompare(b.created)||a.id.localeCompare(b.id));
  const keep=rows[0];keep.mergedIds=[...new Set([...(keep.mergedIds||[]),...rows.slice(1).map(d=>d.id)])];
  for(const row of rows){if(!db.cooperationArchives.some(d=>d.id===row.id))db.cooperationArchives.push(structuredClone(row));
   if(row===keep)continue;db.cooperationAliases[row.id]=keep.id;
   for(const key of ['address','carrier','tracking','publishDate','videoUrl','code','authorization','note','draft','terms','invitationTerms'])if(!keep[key]&&row[key])keep[key]=structuredClone(row[key]);
  }
  Object.assign(keep.videos[0],{url:keep.videoUrl||'',code:keep.code||''});
  keep.revision++;
 }
 const resolve=id=>db.cooperationAliases[id]||id;
 db.deals=db.deals.filter(d=>!db.cooperationAliases[d.id]);
 for(const m of db.messages){if(resolve(m.dealId)!==m.dealId){m.originalDealId=m.dealId;m.dealId=resolve(m.dealId);m.conversationId=db.deals.find(d=>d.id===m.dealId)?.conversationId||m.conversationId;}}
 for(const b of db.invitations||[]){for(const r of b.recipients)r.dealIds=[...new Set(r.dealIds.map(resolve))];for(const key of Object.keys(b.reuse||{}))b.reuse[key]=resolve(b.reuse[key]);}
 for(const a of next.audit)if(a.dealId&&resolve(a.dealId)!==a.dealId){a.originalDealId=a.dealId;a.dealId=resolve(a.dealId);}
 db.cooperationVersion=1;return next;
}
