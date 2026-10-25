import { videoControlCopy, normalizeVideoParameters, updateVideoDuration, renderVideoControls } from './video-controls.mjs';
import { readFile } from 'node:fs/promises';
import { packageCopy, createPackageClient, createPackagePanel } from './package-panel.mjs';

function replace(source,from,to) {
  if(source.split(from).length!==2)throw new Error('Package integration anchor differs: '+from.slice(0,100));
  return source.replace(from,to);
}

/**
 * Connect the settings slot and native media selectors to the shared package directory.
 * @param source - Browser bundle after existing content transformations.
 * @returns Browser source with the additive settings extension.
 */
export async function patchPackageClient(source) {
  const videoCss=await readFile(new URL('./video-controls.css',import.meta.url),'utf8');
  const css=await readFile(new URL('./package-panel.css',import.meta.url),'utf8');
  let s=replace(source,'function createClientPlugin(React) {',`const normalizeVideoParameters=${normalizeVideoParameters.toString()};
const updateVideoDuration=${updateVideoDuration.toString()};
const renderVideoControls=${renderVideoControls.toString()};
const createPackageClient=${createPackageClient.toString()};
const createPackagePanel=${createPackagePanel.toString()};
function createClientPlugin(React) {`);
  s=replace(s,"      const panelId = 'oldaai-content-studio';",`      const panelId = 'oldaai-content-studio';
      const PackagePanel=createPackagePanel(React,${JSON.stringify(css)});
      const packageClient=createPackageClient(async(operation,payload)=>{
        const response=await fetch('/api/oldaai/model-packages',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({operation,payload})});
        const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error?.message||ctx.locale.bind('oldaai.packages')('apiError'));return result.value;
      });
      ctx.effect(()=>ctx.locale.register('oldaai.packages',${JSON.stringify(packageCopy)}),'oldaai.packages.locale');
      ctx.effect(()=>()=>packageClient.dispose(),'oldaai.packages.client');
      const packageLoad=()=>packageClient.load();
      const packageMutate=(operation,payload)=>packageClient.mutate(operation,payload);
      ctx.slots.inject('settings.models.packages',()=>ctx.slots.register({name:'settings.models.packages',locale:'oldaai.packages',inject:()=>({hooks:{packages:packageClient.observable},t:ctx.locale.bind('oldaai.packages'),load:packageLoad,mutate:packageMutate})},PackagePanel));`);
  s=s.replaceAll("['seedance','seedream','seed-audio'].includes(m.provider)","['seedance','seedream','seed-audio','aliyun'].includes(m.provider)");
  s=replace(s,`<button type="button" class="composer-tool composer-model" data-action="composer-model" aria-label="选择火山模型"><span>火山 · \${esc(selectedModel()?.name||'选择模型')}</span>\${ico('down')}</button>`,`\${control('models',selectedModel()?(selectedModel().name+(selectedModel().connectionName?' · '+selectedModel().connectionName:'')):'选择模型','', 'composer-model')}`);
  s=replace(s,"    if(name==='parameters') return parameterMenu(c);",`    if(name==='models'){
      const kind=c.type==='图片生成'?'image':c.type==='音频生成'?'audio':'video';
      return '<p class="composer-menu-title">选择模型</p>'+selectableModels(bridge.contentModels(),kind).map(m=>'<button type="button" class="composer-option '+(m.id===c.modelId?'selected':'')+'" data-action="select-provider-model" data-id="'+esc(m.id)+'"><span>'+esc(m.name||m.id)+'<small style="display:block">'+esc(m.connectionName||m.provider)+' · '+(m.configured?'已配置':'需配置密钥')+'</small></span></button>').join('');
    }
    if(name==='parameters') return parameterMenu(c);`);
  s=replace(s,"      modelButton.disabled=false;modelButton.setAttribute('aria-label','选择火山模型');","      modelButton.disabled=false;modelButton.setAttribute('aria-label','选择模型');");
  s=replace(s,"      const text=modelButton.querySelector('span');if(text)text.textContent='火山 · '+(selected?.name||selected?.id||'选择模型');","      const text=modelButton.querySelector('.composer-label');if(text)text.textContent=(selected?.name||selected?.id||'选择模型')+(selected?.connectionName?' · '+selected.connectionName:'');");
  s=replace(s,"    scope.ViewActions['composer-model'] = () => action('composer-model');",`    scope.ViewActions['composer-model'] = () => action('composer-model');
    scope.ViewInputHandlers['package-image-model']=el=>{state().imageStudio.modelId=el.value;const m=models().find(m=>m.id===el.value);if(m&&!m.capabilities.sizes.includes(state().imageStudio.resolution))state().imageStudio.resolution=m.capabilities.sizes[0];controller.markDirty();studio().render();};
    const updateVideo=(key,el,render=true)=>{state().video[key]=el.value;normalizeVideoParameters(state().video,models());controller.markDirty();if(render)studio().render();};
    scope.ViewInputHandlers['package-video-model']=el=>updateVideo('modelId',el);
    scope.ViewInputHandlers['package-video-resolution']=el=>updateVideo('resolution',el);
    scope.ViewInputHandlers['package-video-ratio']=el=>updateVideo('ratio',el,false);
    scope.ViewInputHandlers['package-video-platform']=el=>updateVideo('platform',el,false);
    scope.ViewInputHandlers['package-video-language']=el=>updateVideo('language',el,false);
    const durationInput=(el,event)=>{updateVideoDuration(root,state().video,models(),el,event.type==='change');controller.markDirty();};
    scope.ViewInputHandlers['package-video-duration']=durationInput;
    scope.ViewInputHandlers['package-video-duration-slider']=durationInput;`);
  s=replace(s,"    const video = state().video || {};",`    const selector=(kind,value,input,label)=>'<select data-input="'+input+'" aria-label="'+label+'" style="max-width:100%;min-width:0;padding:6px;border:1px solid var(--line);border-radius:6px;background:var(--paper);color:var(--ink)"><option value="">'+label+'</option>'+selectableModels(models(),kind).map(m=>'<option value="'+escapeHtml(m.id)+'" '+(m.id===value?'selected':'')+'>'+escapeHtml(m.name||m.id)+(m.connectionName?' · '+escapeHtml(m.connectionName):'')+(m.configured?'':' · 未配置')+'</option>').join('')+'</select>';
    const imageModel=root.querySelector('.is-model');
    const imageChoices=selectableModels(models(),'image');
    const chosenImage=imageModel?(imageChoices.find(m=>m.id===state().imageStudio?.modelId)||imageChoices[0]):undefined;
    if(chosenImage){state().imageStudio ||= {};state().imageStudio.modelId=chosenImage.id;if(!chosenImage.capabilities.sizes.includes(state().imageStudio.resolution))state().imageStudio.resolution=chosenImage.capabilities.sizes[0];}
    if(imageModel&&!imageModel.querySelector('[data-input="package-image-model"]'))imageModel.lastElementChild.outerHTML=selector('image',state().imageStudio?.modelId,'package-image-model','选择图片模型');
    if(chosenImage){const resolution=root.querySelector('select[data-image-option="resolution"]');if(resolution)resolution.innerHTML=chosenImage.capabilities.sizes.map(v=>'<option '+(v===state().imageStudio.resolution?'selected':'')+'>'+v+'</option>').join('');}
    const video = state().video ||= {};
    const videoModel=normalizeVideoParameters(video,models());
    renderVideoControls(root,video,videoModel,videoCopy,selector);`);
  const sceneArgument=s.includes(', scenes, scriptOnly')?'scenes':'scenes: structuredClone(state().script || [])';
  const revisionArgument=s.includes('...(storyboardRevision ? { storyboardRevision } : {})')?', ...(storyboardRevision ? { storyboardRevision } : {})':'';
  s=replace(s,"{ video: structuredClone(video), mode: video.mode || 'amazon', "+sceneArgument+", scriptOnly"+revisionArgument+" }", "{ video: structuredClone(video), mode: video.mode || 'amazon', "+sceneArgument+", scriptOnly"+revisionArgument+", ...(!planning&&video.modelId?{model:video.modelId,provider:models().find(m=>m.id===video.modelId)?.provider}:{}) }");
  s=replace(s,"      needModel('image', 'editing');","      const selectedEdit=state().imageStudio?.modelId?models().find(m=>m.id===state().imageStudio.modelId&&m.kind==='image'&&m.configured&&m.capabilities.editing):needModel('image','editing');if(!selectedEdit)throw new Error('所选图片模型不可编辑，请重新选择已配置的编辑模型。');");
  s=replace(s,"submit('image.edit', { assetId: asset.id, prompt },","submit('image.edit', { assetId: asset.id, prompt, model:selectedEdit.id, provider:selectedEdit.provider, imageConfig:{resolution:state().imageStudio?.resolution||selectedEdit.capabilities.sizes[0]} },");
  if(s.includes("fetcher = globalThis.fetch })"))s=replace(s,"fetcher = globalThis.fetch })", "fetcher = globalThis.fetch, videoCopy })");
  s=replace(s,"fetcher: requestFetch });", "fetcher: requestFetch, videoCopy });");
  s=replace(s,"fetcher = globalThis.fetch.bind(globalThis),", "fetcher = globalThis.fetch.bind(globalThis), videoCopy = "+JSON.stringify(videoControlCopy.zh)+",");
  s=replace(s,"      const panelId = 'oldaai-content-studio';", "      const panelId = 'oldaai-content-studio';\n      ctx.effect(()=>ctx.locale.register('oldaai.video',"+JSON.stringify(videoControlCopy)+"),'oldaai.video.locale');");
  s=replace(s,"mountStudio(ref.current, { call, signal: abort.signal })", "mountStudio(ref.current, { call, signal: abort.signal, videoCopy:{"+Object.keys(videoControlCopy.zh).map(key=>key+":ctx.locale.bind('oldaai.video')('"+key+"')").join(',')+"} })");
  s=replace(s,"el.tagName==='SELECT'||el.type==='checkbox'||el.type==='radio'", "el.tagName==='SELECT'||el.type==='checkbox'||el.type==='radio'||el.dataset.input==='package-video-duration'||el.dataset.input==='package-video-duration-slider'");
  s=replace(s,"    return video;\n  }", "    if(models().some(model=>model.id===video.modelId&&model.configured))normalizeVideoParameters(video,models());\n    return video;\n  }");
  if(s.includes("    needModel(planning ? 'text' : 'video');")) {
    s=replace(s,"    needModel(planning ? 'text' : 'video');", "    if(planning)needModel('text');else if(!models().some(model=>model.id===video.modelId&&model.kind==='video'&&model.configured))throw new Error(videoCopy.unconfigured);");
  } else {
  s=replace(s,"    needModel(planning ? video.mode === 'remix' && !scriptOnly ? 'vision' : 'text' : 'video');", "    if(planning)needModel(video.mode==='remix'&&!scriptOnly?'vision':'text');else if(!models().some(model=>model.id===video.modelId&&model.kind==='video'&&model.configured))throw new Error(videoCopy.unconfigured);");
  }
  s=replace(s,'    contentModels: () => controller.capabilities.models || [],','    contentModels: () => controller.capabilities.models || [],\n    videoCopy,');
  const cssLiteral=[...s.matchAll(/^const prototypeCss = ("[^\r\n]+");\r?$/gm)];
  if(cssLiteral.length!==1)throw new Error('Video control stylesheet anchor differs');
  s=s.replace(cssLiteral[0][0],'const prototypeCss = '+JSON.stringify(JSON.parse(cssLiteral[0][1])+'\n'+videoCss)+';');
  return s;
}

/**
 * Add credential-backed connection storage and generation routing to the native Host.
 * @param before - Original archive entries.
 * @param changed - Explicit modifications from prior adapters.
 * @returns Additional and replaced entries, including owned runtime modules.
 */
export async function patchPackageHost(before,changed) {
  let service=changed.get('package/src/service.mjs').toString('utf8');
  service="import { createModelPackages } from './content-models/packages.mjs';\n"+service;
  service=replace(service,'taskOptions = {}, ffmpegPath } = {})','taskOptions = {}, ffmpegPath, credentials } = {})');
  service=replace(service,'  const registry = providers || createProviderRegistry(providerConfig);',`  let engine,modelPackages;
  try{modelPackages=await createModelPackages({store,credentials,registry:providers||createProviderRegistry(providerConfig),createBase:createBaseRegistry,isActive:id=>engine?.list().some(task=>!['已完成','失败','已取消','部分失败'].includes(task.status)&&String(task.snapshot.params.model||'').startsWith('pkg:'+id+':'))});}
  catch(error){store.close();throw error;}
  const registry=modelPackages.registry;`);
  service=replace(service,'  const engine = new TaskEngine(', '  engine = new TaskEngine(');
  service=replace(service,"      case 'bootstrap': case 'refresh': return bootstrap();", "      case 'bootstrap': case 'refresh': await modelPackages.call('list',{});return bootstrap();");
  service=replace(service,'const task = engine.submit(payload);','const task = engine.submit(modelPackages.prepareSubmission(payload));');
  service=replace(service,'  return { call, upload, readFile, importFile,','  return { modelPackages, call, upload, readFile, importFile,');
  let tasks=changed.get('package/src/tasks.mjs').toString('utf8');
  tasks=replace(tasks,"['minimax', 'seedance', 'seedream'].includes(item.resultDescriptor.provider)","['minimax', 'seedance', 'seedream', 'aliyun'].includes(item.resultDescriptor.provider)");
  tasks=replace(tasks,'capabilities: model?.capabilities || {} };','capabilities: model?.capabilities || {}, ...(params.mediaConnectionRevision===undefined?{}:{mediaConnectionRevision:params.mediaConnectionRevision}) };');
  tasks=replace(tasks,"selected.provider === 'seedream' ? { size: resolution, mode:","['seedream','aliyun'].includes(selected.provider) ? { size: resolution, mode:");
  tasks=replace(tasks,'pollVideo({ provider: item.provider, taskId: item.providerJobId, signal })','pollVideo({ provider: item.provider, model: selected.model, mediaConnectionRevision: params.mediaConnectionRevision, taskId: item.providerJobId, signal })');
  let index=before.get('package/index.js').toString('utf8');
  index=replace(index,"export const inject = ['connection', 'tools'];","export const inject = ['connection', 'tools', 'credentials'];");
  index=replace(index,'await createStudioService(options);','await createStudioService({...options,credentials:ctx.credentials});');
  index=replace(index,"    disposers.push(ctx.connection.fetch.register({\n      path: UPLOAD_ROUTE",`    disposers.push(ctx.connection.fetch.register({path:'/api/oldaai/model-packages',methods:['POST'],requestBody:'buffered',fetch:async request=>{
      try{const body=await request.json();if(!body||!['list','save','remove','verify'].includes(body.operation)||!body.payload||typeof body.payload!=='object'||Array.isArray(body.payload))throw new HostInputError('oldaai/input-invalid','套餐操作参数无效');const result=await service.modelPackages.call(body.operation,body.payload,requestSignal(request,lifetime.signal));return Response.json({ok:true,value:result});}
      catch(error){return errorResponse(error);}
    }}));
    disposers.push(ctx.connection.fetch.register({
      path: UPLOAD_ROUTE`);
  changed.set('package/src/service.mjs',Buffer.from(service));changed.set('package/src/tasks.mjs',Buffer.from(tasks));changed.set('package/index.js',Buffer.from(index));
  for(const name of ['catalog.mjs','aliyun.mjs','packages.mjs'])changed.set('package/src/content-models/'+name,await readFile(new URL('./'+name,import.meta.url)));
}
