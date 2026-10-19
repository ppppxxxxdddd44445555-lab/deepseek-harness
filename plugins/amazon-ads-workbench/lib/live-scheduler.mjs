import {randomUUID} from 'node:crypto';
/** Local wall-clock window; overnight weekdays refer to the day the interval starts. */
export function strategyWindow(strategy,now){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:strategy.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 const day=parts.year+'-'+parts.month+'-'+parts.day,time=parts.hour+':'+parts.minute;
 let owner=day,inside=strategy.start<strategy.end?time>=strategy.start&&time<strategy.end:time>=strategy.start||time<strategy.end;
 if(strategy.start>strategy.end&&time<strategy.end)owner=new Date(Date.parse(day)-86400000).toISOString().slice(0,10);
 const weekday=(new Date(owner).getUTCDay()+6)%7;
 return{active:inside&&strategy.weekdays.includes(weekday),key:owner+'/'+strategy.start+'/'+strategy.end};
}
/** No interval is owned here. The plugin Host owns the timer and stops it before storage teardown. */
export class LiveScheduler{
 constructor(service){this.service=service;this.running=false;}
 async tick(){
  const s=this.service;if(this.running||!s.config.scheduleEnabled||!s.config.allowWrites||s.closed)return;
  this.running=true;
  try{return await s.enqueue(async()=>{
   for(const id of s.data.strategies.filter(r=>r.enabled||r.activeBaseline?.length).map(r=>r.id)){
    let strategy=s.data.strategies.find(r=>r.id===id);const window=strategyWindow(strategy,new Date(s.now()));
    if(strategy.activeBaseline?.length&&(!window.active||!strategy.enabled)){
     await s.sync([strategy.storeId]);strategy=s.data.strategies.find(r=>r.id===id);
     const conflict=strategy.activeBaseline.some(b=>{const row=s.data[b.type]?.find(r=>r.id===b.id&&r.storeId===b.storeId);return!row||row.version!==b.versionAfter||row[b.field]!==b.after;});
     if(conflict){await this.stopWithError(id,'SCHEDULE_RESTORE_CONFLICT');continue;}
     const receipts=[];for(const b of strategy.activeBaseline){const plan=await s.prepare({operation:'inline',entityType:b.type,entityId:b.id,storeId:b.storeId,field:b.field,value:b.before,expectedValue:b.after},'rule');receipts.push(await s.execute(plan.id));if(receipts.at(-1).status!=='success')break;}
     if(receipts.some(r=>r.status!=='success')){await this.stopWithError(id,'SCHEDULE_RESTORE_INCOMPLETE');continue;}
     const next=structuredClone(s.record),saved=next.data.strategies.find(r=>r.id===id);saved.completedWindow=saved.activeWindow;delete saved.activeBaseline;delete saved.activeWindow;saved.lastRun=new Date(s.now()).toISOString();await s.save(next);continue;
    }
    if(!strategy.enabled||!window.active||strategy.activeBaseline?.length||strategy.completedWindow===window.key)continue;
    await s.sync([strategy.storeId]);strategy=s.data.strategies.find(r=>r.id===id);
    const type=strategy.field==='budget'?'campaigns':null,field=type?'budget':'bid';
    const selected=type?s.data.campaigns.filter(r=>r.storeId===strategy.storeId&&strategy.campaignIds.includes(r.id)&&r.status==='enabled').map(r=>({type:'campaigns',row:r})):
     ['keywords','targets'].flatMap(type=>s.data[type].filter(r=>r.storeId===strategy.storeId&&strategy.campaignIds.includes(r.campaignId)&&r.status==='enabled').map(row=>({type,row})));
    if(!selected.length||selected.length>s.config.maxScheduledEntities){await this.stopWithError(id,'SCHEDULE_TARGET_LIMIT');continue;}
    const activeIds=new Set(s.data.strategies.filter(r=>r.id!==id).flatMap(r=>(r.activeBaseline||[]).map(b=>b.type+'/'+b.storeId+'/'+b.id)));
    if(selected.some(({type,row})=>activeIds.has(type+'/'+row.storeId+'/'+row.id))){await this.stopWithError(id,'SCHEDULE_OVERLAP');continue;}
    const baseline=selected.map(({type,row})=>({type,id:row.id,storeId:row.storeId,field,before:row[field],after:Math.round(row[field]*(1+strategy.percent/100)*100)/100}));
    // Record the baseline before making the first request; interruption is visible and never silently compounded.
    let next=structuredClone(s.record),saved=next.data.strategies.find(r=>r.id===id);saved.activeBaseline=baseline;saved.activeWindow=window.key;saved.lastError='SCHEDULE_APPLYING';await s.save(next);
    let failed=false;
    for(const b of baseline){try{const plan=await s.prepare({operation:'inline',entityType:b.type,entityId:b.id,storeId:b.storeId,field:b.field,value:b.after,expectedValue:b.before},'rule');const result=await s.execute(plan.id);if(result.status!=='success'){failed=true;break;}b.versionAfter=s.data[b.type].find(r=>r.id===b.id&&r.storeId===b.storeId)?.version;}
     catch(err){failed=true;break;}}
    if(failed){await this.stopWithError(id,'SCHEDULE_APPLY_INCOMPLETE');continue;}
    next=structuredClone(s.record);saved=next.data.strategies.find(r=>r.id===id);saved.activeBaseline=baseline;delete saved.lastError;saved.lastRun=new Date(s.now()).toISOString();await s.save(next);
   }
  });}finally{this.running=false;}
 }
 async stopWithError(id,code){const s=this.service,next=structuredClone(s.record),strategy=next.data.strategies.find(r=>r.id===id);strategy.enabled=false;strategy.lastError=code;strategy.lastBaseline=strategy.activeBaseline;delete strategy.activeBaseline;delete strategy.activeWindow;
  next.data.logs.push({id:randomUUID(),source:'dsh',origin:'DSH',simulated:false,storeId:strategy.storeId,entityType:'strategies',entityId:id,entityName:strategy.name,field:'strategy',before:'执行中',after:'已停止，请核对现有设置',code,status:'failed',actor:s.operator,method:'rule',occurredAt:new Date(s.now()).toISOString()});await s.save(next);}
}
