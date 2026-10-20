import {recommendationPeriod} from './recommendation-period.mjs';
import {activeTask} from './workspace-ui.mjs';
import {mountAISplitter} from './ai-splitter.mjs';
import {mountCreatorTools} from './creator-tools-runtime.mjs';
import {escapeHtml as e} from './collaboration-ui.mjs';
const btn=(label,action,attrs='',kind='')=>`<button class="btn ${kind}" data-ai="${action}" ${attrs}>${label}</button>`;
export function mountWorkspace(root,{api,getDb,setDb,getRoute,ui,views,render,go,modal,closeModal,toast,flushDrafts,openInvite,assets,native}){
 const splitter=mountAISplitter(root);
 const controller=new AbortController(),locals=new Map(),timers=new Set();let pendingSave,chain=Promise.resolve(),disposed=false,storeSyncing=false;
 const db=()=>getDb(),query=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],task=()=>activeTask(db(),ui);
 const local=id=>{if(!locals.has(id))locals.set(id,{draft:null,chat:0,table:0,page:0,focus:false,start:null});return locals.get(id);};
 const selectedCreators=()=>{const t=task();if(!t)return [];const rows=new Map([...t.results,...db().aiRetained.filter(r=>r.shopId===t.shopId).map(r=>r.creator)].map(r=>[r.id,r]));return t.selectedIds.map(id=>rows.get(id)).filter(Boolean);};
 const later=(fn,delay)=>{const id=setTimeout(()=>{timers.delete(id);if(!disposed)void fn();},delay);timers.add(id);return id;};
 async function call(op,p={}){const response=await api('workspace',{op,requestId:crypto.randomUUID(),...p});if(response.snapshot)setDb(response.snapshot);return response;}
 function remember(){const t=task();if(!t||getRoute()!=='ai-creators'||query('[data-task-id]')?.dataset.taskId!==t.id)return;const l=local(t.id),input=query('[data-ai-prompt]');if(input){l.draft=input.value;l.focus=root.ownerDocument.activeElement===input;l.start=input.selectionStart;}l.chat=query('[data-ai-conversation]')?.scrollTop||0;l.table=query('[data-ai-table]')?.scrollTop||0;l.page=root.scrollTop;}
 async function save(patch={}){if(ui.aiPreview){Object.assign(ui.aiPreview,patch);return task();}const t=task();if(!t)return;remember();const id=t.id,l=local(id);if(t.status==='running'&&Object.keys(patch).length===0)return;
  const captured={draft:l.draft??t.draft,...patch};chain=chain.catch(()=>{}).then(async()=>{const current=db().aiTasks.find(x=>x.id===id);const result=await call('task-save',{id,expectedRevision:current.revision,patch:captured});return result.task;});return chain;
 }
 async function savePosition(){if(ui.aiPreview)return;const t=task();if(t&&t.status!=='running'){remember();const l=local(t.id);await save({scroll:{page:l.page,chat:l.chat,table:l.table}});}}
 function warn(err){toast(err.message,'error');}
 async function selectTask(t){ui.aiTaskId=t.id;ui.shopId=t.shopId;ui.country=t.country;const l=local(t.id);l.draft=t.draft;l.page=t.scroll?.page||0;l.chat=t.scroll?.chat||0;l.table=t.scroll?.table||0;closeModal();await call('preferences',{patch:{shopId:ui.shopId,country:ui.country,aiTaskId:t.id}});await go('ai-creators',{preserveScroll:true});if(t.status==='running')poll(t.id);}
 async function ensureTask(){let t=task();if(!t){const input=query('[data-ai-prompt]')?.value||'',result=await call('task-new',{shopId:ui.shopId||'',country:ui.country||''});ui.aiTaskId=result.task.id;t=result.task;local(t.id).draft=input;}return t;}
 function append(text){if(native){const stage=native.captureStage();if(!stage)throw Error("请先打开原生对话");void stage(text).then(ok=>{if(ok)closeModal();else toast("草稿或会话已变化，请重新操作","error");}).catch(warn);return;}const input=query('[data-ai-prompt]');const existing=input?.value??task()?.draft??'';const value=existing.trim()?existing.trim()+'\n'+text:text;if(input){input.value=value;input.focus({preventScroll:true});}const t=task();if(t)local(t.id).draft=value;closeModal();void save().catch(warn);}
 async function start(refresh=false,retry=false){await ensureTask();remember();const t=task(),prompt=refresh||retry?[...t.messages].reverse().find(m=>m.role==='user')?.text:query('[data-ai-prompt]')?.value;
  if(!prompt?.trim())throw Error('请先描述需求');await save();const result=await call('task-start',{id:t.id,prompt,refresh});local(t.id).draft='';local(t.id).chat=Number.MAX_SAFE_INTEGER;await render();poll(result.task.id);
 }
 async function poll(id){if(disposed)return;if(getRoute()==='ai-creators'&&task()?.id===id)remember();try{const response=await call('task',{id});if(getRoute()==='ai-creators'&&task()?.id===id){if(response.task.status!=='running'){await render();if(local(id).draft)void save().catch(warn);return;}const progress=query('[data-ai-progress]');if(progress)progress.textContent=response.task.partialText||response.task.progress;}
   if(response.task.status==='running')later(()=>poll(id),400);
  }catch(err){warn(err);}}
 let stageNative;
 async function deliverToolPrompt(text,context={}){
  if(native){if(!stageNative||!await stageNative(text))throw Error("会话或草稿已变化，请重新打开工具后生成");closeModal();return;}
  clearTimeout(pendingSave);remember();const existing=query('[data-ai-prompt]')?.value??task()?.draft??'';
  const value=existing.trim()?existing+'\n\n'+text:text;
  if(value.length>12000)throw Error('合并后的草稿超过12000字，请先缩短输入框内容');
  if(task()?.status==='running')throw Error('请先停止当前分析，再生成提示词');
  if(context.shopId&&context.shopId!==ui.shopId){
   await savePosition();const country=db().shops.find(s=>s.id===context.shopId)?.market||'';
   const result=await call('task-new',{shopId:context.shopId,country});
   await call('preferences',{patch:{shopId:context.shopId,country,aiTaskId:result.task.id}});
   ui.shopId=context.shopId;ui.country=country;ui.aiTaskId=result.task.id;local(result.task.id).draft=existing;
   await render();
  }
  const t=await ensureTask();await save({draft:value,...(context.productIds?{productIds:context.productIds}:{})});
  local(t.id).draft=value;local(t.id).focus=true;local(t.id).start=value.length;
  await render();closeModal();await Promise.resolve();const input=query('[data-ai-prompt]');
  if(input){input.value=value;input.focus({preventScroll:true});input.setSelectionRange(value.length,value.length);}
 }
 const tools=mountCreatorTools(root,{getDb:()=>native?{...db(),shopCatalog:native.products||[]}:db(),getScope:()=>({shopId:ui.shopId,country:ui.country}),modal,closeModal,assets,readOnlyCatalog:!!native,syncCatalog:(shopId,query)=>native?native.loadProducts(shopId,query):call('catalog-sync',{shopId}),deliver:deliverToolPrompt});
 async function openTool(index){stageNative=native?.captureStage();return tools.open(index);}
 async function action(el){const a=el.dataset.ai;remember();
  if(a==='native-new')return native?.newSession();
  if(a==='new'){await savePosition();const r=await call('task-new',{shopId:ui.shopId||'',country:ui.country||''});return selectTask(r.task);}
  if(a==='example'){
   clearTimeout(pendingSave);
   if(ui.aiPreview){delete ui.aiPreview;locals.delete('ai-preview');closeModal();return render();}
   if(!task()&&query('[data-ai-prompt]')?.value)await ensureTask();
   await savePosition();const shop=db().shops.find(s=>s.market==='英国');if(!shop)throw Error('当前演示样本对应英国店铺，请先接入相应示例店铺');
   ui.aiPreview={shopId:shop.id};return render();
  }
  if(a==='pane'){ui.aiPane=el.dataset.pane;return render();}
  if(ui.aiPreview&&!['close','tab','page','sort','choose-sort','clear','evidence','copy'].includes(a))throw Error('请先退出示例，再使用此功能');
  if(a==='history'){await savePosition();const r=await call('tasks',{shopId:ui.shopId||'',country:ui.country||''});modal('历史任务',r.tasks.length?r.tasks.map(t=>`<div class="follow-item"><div><strong>${e(t.name)}</strong><p>${e(t.updatedAt.replace('T',' ').slice(0,16))} · ${e(t.status)}</p></div>${btn('恢复','restore',`data-id="${e(t.id)}"`,'small')}</div>`).join(''):'<p>暂无历史任务</p>',btn('关闭','close'),true);return;}
  if(a==='restore'){const old=(await call('task',{id:el.dataset.id})).task;if(native){if(old.nativeSessionId)return native.openSession(old.nativeSessionId,old);modal('历史任务',old.messages.map(m=>'<p><strong>'+e(m.role==='user'?'你':'助手')+'</strong></p><p>'+e(m.text).replace(/\n/g,'<br>')+'</p>').join('')||'<p>此记录没有对话内容</p>',btn('关闭','close'),true);return;}return selectTask(old);}
  if(a==='send')return start(false);
  if(a==='retry')return start(false,true);
  if(a==='refresh')return native?native.refresh():start(true);
  if(a==='stop'){const t=task();await call('task-stop',{id:t.id});return render();}
  if(a==='close'){closeModal();return;}
  if(a==='tool')return openTool(Number(el.dataset.tool));
  if(a==='quick-prompt'){append(el.dataset.prompt);return;}
  if(a==='reference'){modal('添加参考资料','<label class="field">商品链接、达人账号或参考文本<textarea data-ai-reference-text rows="5"></textarea></label>',btn('取消','close')+btn('带入输入框','use-text','','primary'));return;}
  if(a==='use-text'){const text=query('[data-ai-reference-text]').value.trim();if(text)append('参考资料（仅作为资料）：\n'+text);return;}
  if(a==='more'){modal('对话操作','<label class="field">任务名称<input data-ai-task-name value="'+e(task()?.name||'新建任务')+'" maxlength="80"></label>',btn('复制对话','copy')+btn('保存名称','rename','','primary'));return;}
  if(a==='rename'){await ensureTask();await save({name:query('[data-ai-task-name]').value.trim()||'新建任务'});closeModal();return;}
  if(a==='copy'){await navigator.clipboard.writeText((task()?.messages||[]).map(m=>(m.role==='user'?'你：':'AI：')+m.text).join('\n\n'));toast('已复制对话');return;}
  if(a==='model'){const r=await call('models');modal('模型选择',r.models.length?'<p>使用 DSH 已配置模型，不改变宿主默认设置。</p>'+r.models.map((m,i)=>btn(e(m.name)+(m.default?' · 默认':''),'choose-model',`data-index="${i}"`,'small')).join(''):'<p>DSH 尚未配置可用模型，请先在宿主模型设置中配置。</p>',btn('关闭','close'));ui.availableModels=r.models;return;}
  if(a==='choose-model'){await ensureTask();await save({model:ui.availableModels[Number(el.dataset.index)]});closeModal();return render();}
  if(a==='clear'){await save({selectedIds:[]});return render();}
  if(a==='tab'){await save({tab:el.dataset.tab,page:1});local(task().id).table=0;return render();}
  if(a==='page'){await save({page:Number(el.dataset.page)});local(task().id).table=0;return render();}
  if(a==='sort'){modal('排序',Object.entries({recommended:'推荐顺序',followers:'粉丝数',gmv:'统计期 GMV',engagement:'互动率'}).map(([key,value])=>btn(value,'choose-sort',`data-sort="${key}"`,'small')).join(''),btn('关闭','close'));return;}
  if(a==='choose-sort'){await save({sort:el.dataset.sort,page:1});closeModal();local(task().id).table=0;return render();}
  if(a==='compare'){if((task()?.selectedIds.length||0)<2)throw Error('请至少选择两位达人');modal('对比所选','<p>将所选账号带入对话，可以继续补充比较维度。</p>',btn('取消','close')+btn('带入对话','use-compare','','primary'));return;}
  if(a==='use-compare'){const t=task();append('比较这些达人：'+selectedCreators().map(r=>r.handle).join('、')+'。结合内容、近30天表现和本店合作历史说明差异。');return;}
  if(a==='evidence'){const t=task(),r=t.results.find(r=>r.id===el.dataset.id)||db().aiRetained.find(r=>r.creator.id===el.dataset.id&&r.shopId===t.shopId)?.creator;if(!r)throw Error('推荐依据不存在');modal('推荐依据',`<h3>${e(r.handle)}</h3><p>${e(r.evidence||r.reason)}</p><p>${e(r.gap||'暂无补充资料')}</p><p>来源：${e(r.source)} · 统计周期：${e(recommendationPeriod(r))}</p><p>采集时间：${e(r.capturedAt||'暂无数据')}</p><p>证据：${e(r.evidenceIds?.join('、')||'未提供')}</p>`,btn('关闭','close')+btn(db().aiRetained.some(x=>x.shopId===t.shopId&&x.creator.id===r.id)?'取消保留':'保留候选','retain',`data-id="${e(r.id)}" ${ui.aiPreview?'disabled':''}`,'primary'));return;}
  if(a==='retain'){const t=task();await call('retain',{id:t.id,creatorId:el.dataset.id,keep:!db().aiRetained.some(r=>r.shopId===t.shopId&&r.creator.id===el.dataset.id)});closeModal();return render();}
  if(a==='invite'){const t=task();if(selectedCreators().some(r=>!db().creators.some(c=>c.id===r.id)))throw Error('外部研究名单仅保存为任务候选；请先在达人资料中核对并录入，再加入邀请。');if(!t?.selectedIds.length)throw Error('请先选择达人');if(t.selectedIds.length>5)throw Error('本次邀请最多选择5位达人，请分批处理');if(!ui.shopId)throw Error('请先在顶部选择所属店铺');await savePosition();return openInvite({shopId:ui.shopId,creatorIds:t.selectedIds,productIds:t.productIds});}
 }
 root.addEventListener('click',ev=>{const match=ev.target.closest('[data-action="match"],[data-action="new-deal"][data-product]');if(match){ev.preventDefault();ev.stopImmediatePropagation();void (async()=>{try{if(!ui.shopId){const input=query('[data-global-shop]');input?.setAttribute('aria-invalid','true');input?.parentElement.classList.add('invalid-scope');throw Error('请选择所属店铺');}const productIds=match.dataset.product?[match.dataset.product]:[];const r=await call('task-new',{shopId:ui.shopId,country:ui.country||db().shops.find(s=>s.id===ui.shopId).market,productIds});await selectTask(r.task);}catch(err){warn(err);}})();return;}const el=ev.target.closest('[data-ai],[data-work]');if(el){ev.preventDefault();ev.stopImmediatePropagation();void (async()=>{try{if(el.dataset.ai)await action(el);else await work(el);}catch(err){warn(err);}})();return;}if(ev.target.closest('[data-ai-focus]')&&!ev.target.closest('button,input,[data-action]')){const id=ev.target.closest('[data-ai-focus]').dataset.aiFocus;void save({evidenceId:id}).then(()=>render()).catch(warn);}}, {capture:true,signal:controller.signal});
 root.addEventListener('change',ev=>{const input=ev.target;if(input.matches('[data-global-country],[data-global-shop],[data-ai-select],[data-ai-select-all]')){ev.stopImmediatePropagation();void (async()=>{try{
   if(input.matches('[data-global-country],[data-global-shop]')){await savePosition();await flushDrafts();delete ui.aiPreview;const country=query('[data-global-country]').value,shopId=query('[data-global-shop]').value;
    ui.country=country;ui.shopId=input.matches('[data-global-country]')?(db().shops.find(s=>s.id===shopId)?.market===country||!country?shopId:''):shopId;if(ui.shopId)ui.country=db().shops.find(s=>s.id===ui.shopId).market;ui.aiTaskId='';ui.nativeTaskId='';ui.selected=null;await call('preferences',{patch:{shopId:ui.shopId,country:ui.country,aiTaskId:''}});for(const key of Object.keys(views))views[key].page=1;await render();if(!native&&getRoute()==='store-products')void autoSync();return;
   }
   const ids=new Set(task().selectedIds);if(input.dataset.aiSelect)input.checked?ids.add(input.dataset.aiSelect):ids.delete(input.dataset.aiSelect);else for(const checkbox of all('[data-ai-select]'))input.checked?ids.add(checkbox.dataset.aiSelect):ids.delete(checkbox.dataset.aiSelect);await save({selectedIds:[...ids]});await render();
  }catch(err){warn(err);}})();}},{capture:true,signal:controller.signal});
 root.addEventListener('input',ev=>{if(ev.target.matches('[data-ai-prompt]')){const t=task();if(t)local(t.id).draft=ev.target.value;clearTimeout(pendingSave);pendingSave=later(()=>void (async()=>{await ensureTask();await save();})().catch(warn),800);}},{signal:controller.signal});
 root.addEventListener('keydown',ev=>{if(ev.target.matches('[data-ai-prompt]')&&ev.key==='Enter'&&!ev.shiftKey&&!ev.isComposing){ev.preventDefault();if(task()?.status!=='running')void start().catch(warn);}if(ev.target.matches('.ai-view [role="button"][data-action]')&&['Enter',' '].includes(ev.key)){ev.preventDefault();ev.target.click();}},{signal:controller.signal});
 root.addEventListener('scroll',()=>{if(getRoute()==='ai-creators')remember();},{signal:controller.signal});
 async function autoSync(){if(storeSyncing)return;const targets=db().shops.filter(s=>(!ui.shopId||s.id===ui.shopId)&&(!ui.country||s.market===ui.country)&&!db().catalogSync.some(r=>r.shopId===s.id));if(!targets.length)return;storeSyncing=true;try{for(const shop of targets)await call('catalog-sync',{shopId:shop.id});if(getRoute()==='store-products')await render();}catch(e){warn(e);}finally{storeSyncing=false;}}
 async function work(el){const a=el.dataset.work;if(a==='sync'){const shops=db().shops.filter(s=>(!ui.shopId||s.id===ui.shopId)&&(!ui.country||s.market===ui.country));el.disabled=true;try{for(const shop of shops)await call('catalog-sync',{shopId:shop.id});toast(db().mode==='demo'?'示例商品目录已同步':'商品目录已同步');}finally{await render();}return;}
  if(a==='search'){views['store-products']??={filters:{},page:1};Object.assign(views['store-products'],{filters:{q:query('[data-store-query]').value,status:query('[data-store-status]').value},page:1});return render();}
  if(a==='page'){views['store-products']??={filters:{}};views['store-products'].page=Number(el.dataset.page);return render();}
  if(a==='find'){const shopId=el.dataset.shop||ui.shopId;if(!shopId)throw Error('请先选择所属店铺');const r=await call('task-new',{shopId,country:db().shops.find(s=>s.id===shopId).market,productIds:[el.dataset.id]});await selectTask(r.task);append('为本店商品「'+db().products.find(p=>p.id===el.dataset.id).name+'」寻找合适的达人。');}
 }
 function afterRender(){splitter.refresh();if(!native&&getRoute()==='store-products')void autoSync();if(getRoute()!=='ai-creators')return;const t=task();if(!t)return;if(!ui.aiPreview)ui.aiTaskId=t.id;const l=local(t.id),input=query('[data-ai-prompt]');if(input&&l.draft!==null)input.value=l.draft;
  const chat=query('[data-ai-conversation]'),table=query('[data-ai-table]');if(chat)chat.scrollTop=l.chat||t.scroll?.chat||0;if(table)table.scrollTop=l.table||t.scroll?.table||0;root.scrollTop=l.page||t.scroll?.page||0;if(l.focus&&input){input.focus({preventScroll:true});if(l.start!=null)input.setSelectionRange(l.start,l.start);}
  const check=query('[data-ai-select-all]'),checks=all('[data-ai-select]');if(check)check.indeterminate=checks.some(c=>c.checked)&&!checks.every(c=>c.checked);
 }
 return {openTool,remember,afterRender,async leave(){tools.reset();splitter.reset();delete ui.aiPreview;locals.delete('ai-preview');await savePosition();},dispose(){disposed=true;tools.dispose();splitter.dispose();controller.abort();clearTimeout(pendingSave);for(const timer of timers)clearTimeout(timer);void savePosition().catch(()=>{});}};
}
