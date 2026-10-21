'use strict';

/** Execution belongs to one request; session activity may concern a later turn. */
function taskState(task,outcome,sessionRunning) {
  if(task?.status==='failed')return 'submissionFailed';
  if(['completed','stopped','failed'].includes(outcome?.status))return outcome.status;
  if(['invalid','error'].includes(outcome?.status))return 'failed';
  if(outcome?.status==='running')return sessionRunning===false?'interrupted':'running';
  return 'submitted';
}

/** Consume Host-computed projections through the Session Controller's shared store. */
function createDshReportSource(ctx, {Core, Results, buildReportPrompt, normalizeBrief} = {}) {
  const tasks=new Map(), watches=new Map(), listeners=new Set();
  let snapshot=[], taskSnapshot=[], outcomes=new Map(), signature='[[],[],[]]', taskSignature='[]', disposed=false;
  const keyOf=task=>JSON.stringify([task.sessionId,task.requestId]);
  const identifier=value=>typeof value==='string' && value.trim() && value.length<=160;
  const viewFor=(catalog,sessionId)=>catalog.projectionsBySession?.[sessionId]?.values?.localMarketAnalysis ?? catalog.byId?.[sessionId]?.projectionValues?.localMarketAnalysis;

  function observedTask(sessionId,raw) {
    if(!identifier(raw?.requestId) || !['running','completed','failed','stopped'].includes(raw?.status) ||
      !identifier(raw?.analysisId) || typeof raw.submittedAt!=='string' || raw.submittedAt.length>80 || !Number.isFinite(Date.parse(raw.submittedAt)))return null;
    try {
      const encoded=JSON.stringify(raw.brief);
      if(!encoded || new TextEncoder().encode(encoded).byteLength>1_000_000)return null;
      const original=JSON.parse(encoded);
      const brief=normalizeBrief?normalizeBrief(original):{...original,...Core.createBrief(original)};
      return {sessionId,requestId:raw.requestId,analysisId:raw.analysisId,brief,submittedAt:new Date(raw.submittedAt).toISOString(),status:'submitted'};
    } catch { return null; }
  }

  function refresh() {
    if(disposed)return;
    const catalog=ctx.sessions.list.getSnapshot();
    const effectiveTasks=new Map(tasks),nativeTasks=new Map();
    for(const [sessionId] of watches) {
      const view=viewFor(catalog,sessionId);
      // Host outcomes are chronological; reverse them before the stable sort so
      // submissions committed in the same millisecond keep newest-first order.
      for(const raw of (Array.isArray(view?.outcomes)?view.outcomes:[]).slice().reverse()) {
        const task=observedTask(sessionId,raw);
        if(task){effectiveTasks.set(keyOf(task),task);nativeTasks.set(keyOf(task),task);}
      }
    }
    const orderedTasks=[...effectiveTasks.values()].sort((a,b)=>(Date.parse(b.submittedAt)||0)-(Date.parse(a.submittedAt)||0));
    const observedTasks=[...nativeTasks.values()].sort((a,b)=>Date.parse(b.submittedAt)-Date.parse(a.submittedAt));
    const reports=[], nextOutcomes=new Map();
    for(const task of orderedTasks) {
      const key=keyOf(task),entry=catalog.projectionsBySession?.[task.sessionId],view=viewFor(catalog,task.sessionId);
      const watchError=watches.get(task.sessionId)?.error;
      if(watchError)nextOutcomes.set(key,{status:'error',error:watchError});
      else if(entry?.state==='error')nextOutcomes.set(key,{status:'error',error:entry.error?.message || 'Unable to read analysis results'});
      else if(entry?.state==='ready'&&!view)nextOutcomes.set(key,{status:'error',error:'The market-analysis Host projection is unavailable. Reload the plugin in OLDA AI.'});
      if(!view)continue;
      for(const outcome of Array.isArray(view.outcomes)?view.outcomes:[]) {
        if(outcome?.requestId===task.requestId&&typeof outcome.status==='string'&&nextOutcomes.get(key)?.status!=='error')nextOutcomes.set(key,{status:outcome.status,error:typeof outcome.error==='string'?outcome.error:''});
      }
      for(const raw of Array.isArray(view.reports)?view.reports:[]) {
        if(raw?.sessionId!==task.sessionId||raw?.requestId!==task.requestId)continue;
        try {
          if(task.analysisId && raw.analysisId!==task.analysisId)throw new Error('The structured report does not match the native analysis draft.');
          const normalized=Results.normalizeCompletedReport(Core,raw,normalizeBrief);
          reports.push({...normalized,...task.analysisId?{analysisId:task.analysisId}:{}});
        } catch(error) { nextOutcomes.set(key,{status:'invalid',error:error.message}); }
      }
    }
    const nextTaskSignature=JSON.stringify(observedTasks);
    const nextSignature=JSON.stringify([reports,[...nextOutcomes],observedTasks]);
    if(nextSignature===signature)return;
    signature=nextSignature;snapshot=reports;outcomes=nextOutcomes;
    if(nextTaskSignature!==taskSignature){taskSignature=nextTaskSignature;taskSnapshot=observedTasks;}
    for(const listener of listeners)listener();
  }
  // Subscribe before loading any baseline so the first completed report cannot be missed.
  const unsubscribe=ctx.sessions.list.subscribe(refresh);
  return {
    getSnapshot:()=>snapshot,
    getTasks:()=>taskSnapshot,
    subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},
    getOutcome:task=>task?outcomes.get(keyOf(task)):undefined,
    prepare(input) {
      const requestId=input.requestId || globalThis.crypto.randomUUID();
      return {requestId,prompt:buildReportPrompt({...input,requestId})};
    },
    async track(task) {
      if(disposed||task?.status!=='submitted'||!task.sessionId||!task.requestId)return;
      const key=keyOf(task);
      if(tasks.has(key))return;
      tasks.set(key,task);refresh();
      try { await ctx.sessions.refreshProjections(task.sessionId); }
      catch(error) { tasks.delete(key);refresh();throw error; }
      refresh();
    },
    watchSession(sessionId) {
      if(disposed || !identifier(sessionId))return()=>{};
      let watch=watches.get(sessionId);
      if(!watch) {
        watch={count:0,error:null};watches.set(sessionId,watch);
        refresh();
        const active=watch;
        try {
          Promise.resolve(ctx.sessions.refreshProjections(sessionId)).then(()=>{
            if(!disposed && watches.get(sessionId)===active)refresh();
          },error=>{
            if(disposed || watches.get(sessionId)!==active)return;
            active.error=error?.message || 'Unable to read analysis results';refresh();
          });
        } catch(error) { active.error=error?.message || 'Unable to read analysis results';refresh(); }
      }
      watch.count++;
      let released=false;
      return()=>{
        if(released)return;released=true;
        if(disposed || watches.get(sessionId)!==watch)return;
        if(--watch.count===0){watches.delete(sessionId);refresh();}
      };
    },
    dispose(){if(disposed)return;disposed=true;unsubscribe();listeners.clear();tasks.clear();watches.clear();},
  };
}

module.exports={createDshReportSource,taskState};
