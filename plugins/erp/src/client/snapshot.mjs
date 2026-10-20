const record=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const revision=value=>Number.isSafeInteger(value?.revision)&&value.revision>=0?value.revision:-1;
function activityRank(value){
 const times=['startedAt','finishedAt','updatedAt','time'].map(key=>Date.parse(value?.[key]||'')).filter(Number.isFinite);
 return [times.length?Math.max(...times):-Infinity,value?.finishedAt?1:0];
}
/** Responses can arrive out of order. Each durable domain owns its own version;
 * progress belongs to individual resources, never to the business revision. */
export function mergeSnapshot(current={},incoming={}){
 if(current.runtime?.instanceId&&incoming.runtime?.instanceId&&current.runtime.instanceId!==incoming.runtime.instanceId)current={};
 const next={...current,...(incoming.runtime?{runtime:incoming.runtime}:{})};
 for(const key of ['business','cache','settings'])if(record(incoming[key])&&(!record(current[key])||revision(incoming[key])>=revision(current[key])))next[key]=incoming[key];
 const progress=new Map(Object.entries(record(current.sync)?current.sync:{}));
 for(const [key,value] of Object.entries(record(incoming.sync)?incoming.sync:{})){
  if(!record(value))continue;
  const before=progress.get(key),[oldTime,oldFinished]=activityRank(before),[newTime,newFinished]=activityRank(value);
  if(!before||newTime>oldTime||(newTime===oldTime&&newFinished>=oldFinished))progress.set(key,value);
 }
 next.sync=Object.fromEntries(progress);return next;
}
