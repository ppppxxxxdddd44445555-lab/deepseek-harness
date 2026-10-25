import { modelPresets, normalizeComposer, selectableModels } from './catalog.mjs';
import { createVolcengineRegistry } from './providers.mjs';

function exact(source, from, to) {
  if(source.split(from).length!==2)throw new Error('Content model patch literal differs: '+from.slice(0,100));
  return source.replace(from,to);
}
function section(source, start, end, replacement) {
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  if(a<0||b<0||source.indexOf(start,a+1)>=0)throw new Error('Content model patch section differs: '+start);
  return source.slice(0,a)+replacement+source.slice(b);
}

/**
 * Add model-driven composer controls to the pinned client without changing its other modules.
 * @param source - Pinned client after the branding transformations.
 * @returns Patched browser source.
 */
export function patchContentModels(source) {
  let s=exact(source,"const React=require('react');","const React=require('react');\nconst normalizeComposer = "+normalizeComposer.toString()+";\nconst selectableModels = "+selectableModels.toString()+";");
  s=section(s,'  function parameters(', '  function config() {','');
  s=exact(s,"if(c.type==='图片生成')Object.assign(c,imageDimensions(c));else{delete c.width;delete c.height;}","delete c.width;delete c.height;");
  s=exact(s,"    if(c.type==='图片生成')Object.assign(c,imageDimensions(c));",'');
  s=exact(s,'  const bridge = {','  const bridge = {\n    contentModels: () => controller.capabilities.models || [],');
  s=section(s,'  function config() {\r\n    const old = S().state.composer','  const refs =',`  function config() {
    const value = {...defaults,...S().state.composer};
    if(!types.includes(value.type))value.type=defaults.type;
    normalizeComposer(value,bridge.contentModels());
    value.prompt=String(value.prompt||'');
    value.referenceIds=[...new Set(Array.isArray(value.referenceIds)?value.referenceIds:[])].filter(id=>S().state.assets.some(a=>a.id===id)).slice(0,12);
    S().state.composer=value;
    return value;
  }
  const selectedModel = () => bridge.contentModels().find(m=>m.id===config().modelId);
`);
  s=exact(s,`<button type="button" class="composer-tool composer-model" data-action="composer-model" aria-label="选择模型，待接入" title="模型接入后可选择" disabled>\${ico('lock')}<span>选择模型 · 待接入</span></button>`,`<button type="button" class="composer-tool composer-model" data-action="composer-model" aria-label="选择火山模型"><span>火山 · \${esc(selectedModel()?.name||'选择模型')}</span>\${ico('down')}</button>`);
  s=exact(s,`\${c.type==='音频生成'?'':control('parameters',\x60\${c.ratio==='智能'?'智能比例':c.ratio} · \${c.resolution} · \${c.count}\x60,c.type==='图片生成'?'imageRatio':'ratio')}`,`\${c.type==='音频生成'?control('parameters',\x60\${c.format.toUpperCase()} · \${c.sampleRate/1000}kHz\x60,'audio'):control('parameters',\x60\${c.ratio==='adaptive'?'自动比例':c.ratio} · \${c.resolution} · \${c.count}\x60,c.type==='图片生成'?'imageRatio':'ratio')}`);
  s=exact(s,`\${c.type==='图片生成'?'':control('duration',\x60\${c.duration}s\x60,'clock')}`,`\${c.type==='视频生成'?control('duration',\x60\${c.duration}s\x60,'clock'):''}`);
  s=section(s,'  function parameterMenu(c) {','  function menuContent(name)',`  function parameterMenu(c) {
    const model=selectedModel(),caps=model?.capabilities||{};
    if(c.type==='音频生成')return '<p class="composer-menu-title">输出格式</p><div class="composer-resolutions">'+(caps.formats||[]).map(v=>option('composer-format',v,v.toUpperCase(),c.format===v)).join('')+'</div><p class="composer-menu-title">采样率</p><div class="composer-resolutions">'+(caps.sampleRates||[]).map(v=>option('composer-sample-rate',v,v/1000+' kHz',c.sampleRate===v)).join('')+'</div><p class="small muted">音频长度由创作内容决定</p>';
    const image=c.type==='图片生成',resolutions=image?caps.sizes:caps.resolutions?.map(v=>v.toUpperCase());
    return '<p class="composer-menu-title">选择比例</p><div class="composer-ratios">'+(caps.ratios||[]).map(v=>option('composer-ratio',v,v==='adaptive'?'自动':v,c.ratio===v)).join('')+'</div><p class="composer-menu-title">选择分辨率</p><div class="composer-resolutions">'+(resolutions||[]).map(v=>option('composer-resolution',v,v,c.resolution===v)).join('')+'</div>'+(image?'<p class="composer-menu-title">生成数量</p><div class="composer-counts">'+Array.from({length:4},(_,i)=>option('composer-count',i+1,i+1,c.count===i+1)).join('')+'</div>':'');
  }
`);
  s=section(s,"    if(name==='duration') return", "    if(name==='mentions')",`    if(name==='duration') {
      const caps=selectedModel().capabilities;
      return '<p class="composer-menu-title">视频时长 · '+caps.minDuration+'–'+caps.maxDuration+' 秒</p><div class="composer-duration-row"><input type="range" min="'+caps.minDuration+'" max="'+caps.maxDuration+'" step="1" value="'+c.duration+'" data-input="composer-duration" aria-label="生成时长"><label class="composer-duration-number"><input type="number" min="'+caps.minDuration+'" max="'+caps.maxDuration+'" step="1" value="'+c.duration+'" data-input="composer-duration" aria-label="生成时长秒数"><span>s</span></label></div>';
    }
`);
  s=section(s,"  A['composer-ratio'] =", "  A['composer-upload']",`  A['composer-ratio'] = b => {if(selectedModel().capabilities.ratios.includes(b.dataset.value))setParameter('ratio',b.dataset.value);};
  A['composer-resolution'] = b => {const caps=selectedModel().capabilities;const options=config().type==='图片生成'?caps.sizes:caps.resolutions.map(v=>v.toUpperCase());if(options.includes(b.dataset.value))setParameter('resolution',b.dataset.value);};
  A['composer-count'] = b => setParameter('count',Number(b.dataset.value));
  A['composer-format'] = b => {config().format=b.dataset.value;S().save();redraw('parameters');};
  A['composer-sample-rate'] = b => {config().sampleRate=Number(b.dataset.value);S().save();redraw('parameters');};
`);
  s=section(s,"    if(name==='reference') return", "    if(name==='parameters')", `    if(name==='reference') return (selectedModel().capabilities.referenceImages?['全能参考','首尾帧']:['首尾帧']).map(t=>option('composer-reference',t,t,t===c.mode,t==='全能参考'?'reference':'frames')).join('');
`);
  s=exact(s,"c.duration=Math.max(1,Math.min(15,Math.round(Number(el.value)||1)))","c.duration=Math.max(selectedModel().capabilities.minDuration,Math.min(selectedModel().capabilities.maxDuration,Math.round(Number(el.value)||1)));c.videoParameters.duration=c.duration");
  s=section(s,"    if (name === 'composer-model') {", "    if (name === 'settings'",`    if (name === 'composer-model') {
      const c=state().composer||{},kind=c.type==='图片生成'?'image':c.type==='音频生成'?'audio':'video';
      const available=models().filter(m=>m.kind===kind&&['seedance','seedream','seed-audio'].includes(m.provider));
      studio().openModal('火山引擎 · 选择模型','<div class="is-history">'+available.map(model=>'<button type="button" data-action="select-provider-model" data-id="'+escapeHtml(model.id)+'"><span><strong>'+escapeHtml(model.name||model.id)+'</strong><small>'+escapeHtml(model.id)+' · '+(model.configured?'凭据已配置':'需配置 API Key')+'</small></span></button>').join('')+'</div><p class="small muted">视频与图片使用方舟 API Key；独立音频使用 MediaKit API Key。模型权限以火山账号开通情况为准。</p>');return;
    }
    if (name === 'select-provider-model') {state().composer.modelId=button.dataset.id;normalizeComposer(state().composer,models());controller.markDirty();studio().closeModal();studio().render();return;}
`);
  s=section(s,"      const available = models().filter(model => model.kind === kind && model.configured);\n      const selected",'    const video = state().video || {};',`      const selected = models().find(model=>model.kind===kind&&model.id===state().composer?.modelId);
      modelButton.disabled=false;modelButton.setAttribute('aria-label','选择火山模型');
      modelButton.title=selected?.configured?'切换火山模型':'可选择模型；生成前需配置对应的 API Key';
      const text=modelButton.querySelector('span');if(text)text.textContent='火山 · '+(selected?.name||selected?.id||'选择模型');
    }
`);
  s=exact(s,"    if (config.type === '音频生成') throw new Error('独立音频生成将在后续版本接入；视频流程包含配音。');",`    const selected=models().find(m=>m.id===config.modelId&&m.kind===(config.type==='图片生成'?'image':config.type==='音频生成'?'audio':'video'));
    if(!selected?.configured)throw new Error(config.type==='音频生成'?'请先配置火山 MediaKit 的 MEDIAKIT_API_KEY':'请先配置火山方舟的 ARK_API_KEY，并开通所选模型');
    if(config.type==='音频生成'){
      if(config.referenceIds?.length)throw new Error('当前音频模型入口支持文字创作，请移除引用素材后生成');
      return submit('audio.generate',{model:selected.id,provider:selected.provider,prompt:config.prompt,format:config.format,sampleRate:config.sampleRate});
    }`);
  s=exact(s,'独立音频生成后续接入。口播演员需配置已授权的人物资产映射。','独立音频使用火山 MediaKit。口播演员需配置已授权的人物资产映射。');
  return s;
}

/**
 * Extend the pinned Host service and task engine while preserving every other archive entry.
 * @param files - Map of pinned archive entries.
 * @returns Explicit changed Host entries.
 */
export function patchContentHost(files) {
  let service=files.get('package/src/service.mjs').toString('utf8');
  service=exact(service,"import { createProviderRegistry } from './providers/index.js';","import { createProviderRegistry as createBaseRegistry } from './providers/index.js';\nconst modelPresets="+JSON.stringify(modelPresets)+";\n"+createVolcengineRegistry.toString()+"\nconst createProviderRegistry=(config,deps)=>createVolcengineRegistry(createBaseRegistry,config,deps||{});");
  service=exact(service,'independentAudio: false','independentAudio: models.some(model=>model.kind===\'audio\'&&model.configured)');
  let tasks=files.get('package/src/tasks.mjs').toString('utf8');
  tasks=exact(tasks,"new Set(['image.batch'","new Set(['audio.generate', 'image.batch'");
  tasks=exact(tasks,"type: request.kind.startsWith('image') ? '图片'", "type: request.kind === 'audio.generate' ? '音频' : request.kind.startsWith('image') ? '图片'");
  tasks=exact(tasks,"    const talking = request.kind === 'video.avatar'",`    if(request.kind==='audio.generate'){
      const selected=this.providers.listModels().find(m=>m.kind==='audio'&&m.id===params.model&&m.provider===params.provider&&m.configured);
      if(!selected)throw new StudioError('audio-not-configured','请先配置已开通的火山音频模型和 MediaKit 凭据');
      if(referenceFiles.length)throw new StudioError('unsupported-audio-reference','当前音频入口仅支持文字创作');
      if(typeof params.prompt!=='string'||!params.prompt.trim()||params.prompt.length>3000||!selected.capabilities.formats.includes(params.format)||!selected.capabilities.sampleRates.includes(params.sampleRate))throw new StudioError('invalid-audio-parameters','音频创作需求或输出参数无效');
    }
    const talking = request.kind === 'video.avatar'`);
  tasks=exact(tasks,"    const selected = this.#model('video', params);\n    item.provider",`    if(task.kind==='audio.generate'){
      item.provider='seed-audio';
      if(!item.providerJobId){const submitted=await abortable(this.providers.submitAudio({...params,signal}),signal);signal.throwIfAborted();item.providerJobId=submitted.taskId;this.#save(task);}
      for(;;){signal.throwIfAborted();const result=await abortable(this.providers.pollAudio({taskId:item.providerJobId,signal}),signal);if(result.status==='succeeded')return result;if(result.status==='failed')throw new StudioError('upstream-failed','火山音频任务失败，请核对原任务');await sleep(this.pollIntervalMs,signal);}
    }
    const selected = this.#model('video', params);
    item.provider`);
  tasks=exact(tasks,"      const imageCount = referenceFiles.filter(ref => ref.mime.startsWith('image/')).length;", "      const imageCount = referenceFiles.filter(ref => ref.mime.startsWith('image/')).length;\n      if(params.video.mode==='首尾帧'&&imageCount>2)throw new StudioError('too-many-frame-references','首尾帧模式最多使用两张图片');");
  tasks=exact(tasks,"selected.capabilities.referenceImages || task.snapshot.actor ? 'reference_image'", "(selected.capabilities.referenceImages && video.mode!=='首尾帧') || task.snapshot.actor ? 'reference_image'");
  tasks=exact(tasks,"snapshot.state.generated[task.kind.startsWith('image') ? 'images' : 'video']", "snapshot.state.generated[task.kind==='audio.generate'?'audio':task.kind.startsWith('image') ? 'images' : 'video']");
  return new Map([['package/src/service.mjs',Buffer.from(service)],['package/src/tasks.mjs',Buffer.from(tasks)]]);
}
