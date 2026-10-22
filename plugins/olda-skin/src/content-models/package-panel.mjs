/** Localized copy for the model-package settings extension. */
export const packageCopy={
  zh:{title:'已添加的套餐',add:'添加套餐连接',empty:'尚未添加套餐连接',intro:'一个连接可启用多个图片、视频和视觉分析模型，保存后在内容工作室中选择。',vendor:'厂商',ark:'火山方舟',aliyun:'阿里云百炼',name:'连接名称',service:'服务类型',standard:'普通 API 服务',plan:'Agent Plan 套餐',token:'Token Plan 套餐',region:'服务地域',cn:'中国内地',singapore:'新加坡',key:'API 密钥',savedKey:'留空使用已保存的密钥',newKey:'填写此连接的 API 密钥',models:'模型目录',enabled:'已启用',unconfigured:'未配置密钥',configured:'已配置',edit:'编辑',save:'保存',cancel:'取消',remove:'删除连接',confirmRemove:'确认删除',removeHint:'删除此连接？已有作品保留，凭据由本机凭据服务继续管理。',verify:'验证连接／获取模型',verified:'连接验证通过；生成权限与额度以实际调用为准。',saving:'正在保存…',loading:'正在加载…',refresh:'重新加载',kindImage:'图片',kindVideo:'视频',kindVision:'视觉分析',modelId:'模型 ID',modelName:'模型显示名称',profile:'接口能力模板',addModel:'手动添加模型',addRow:'添加模型',choose:'选择要启用的模型',planNote:'套餐与普通 API 的密钥和地址不同，请选择对应服务。验证连接不会提交付费生成。',saved:'连接已保存，内容工作室可读取已启用模型。',count:'个模型',apiError:'请求未完成，请稍后重试',noMatches:'已取得模型列表。未匹配到内置媒体型号时，可按能力模板手动添加。'},
  en:{title:'Added packages',add:'Add package connection',empty:'No package connections',intro:'Enable multiple image, video and visual analysis models per connection and select them in Content Studio.',vendor:'Provider',ark:'Volcengine Ark',aliyun:'Alibaba Cloud Model Studio',name:'Connection name',service:'Service type',standard:'Standard API',plan:'Agent Plan',token:'Token Plan',region:'Service region',cn:'China mainland',singapore:'Singapore',key:'API key',savedKey:'Leave blank to keep the saved key',newKey:'Enter this connection’s API key',models:'Model catalog',enabled:'Enabled',unconfigured:'Key not configured',configured:'Configured',edit:'Edit',save:'Save',cancel:'Cancel',remove:'Delete connection',confirmRemove:'Confirm deletion',removeHint:'Delete this connection? Existing works remain. Credentials stay managed by the local credential service.',verify:'Verify / fetch models',verified:'Connection verified; model access and quota depend on actual requests.',saving:'Saving…',loading:'Loading…',refresh:'Reload',kindImage:'Image',kindVideo:'Video',kindVision:'Visual analysis',modelId:'Model ID',modelName:'Model display name',profile:'API capability template',addModel:'Add model manually',addRow:'Add model',choose:'Choose models to enable',planNote:'Package and standard API keys use different endpoints. Verification does not generate paid content.',saved:'Connection saved. Enabled models are available in Content Studio.',count:'models',apiError:'The request did not finish. Try again later.',noMatches:'Model list fetched. Use a capability template to add media IDs not matched to the built-in catalog.'},
};

/**
 * Maintain a registration-owned public snapshot; credentials never enter the snapshot.
 * @param call - Authenticated same-origin package API callback.
 * @returns Observable snapshot and owner operations for the settings slot.
 */
export function createPackageClient(call) {
  let snapshot={status:'idle',connections:[],catalog:[],error:null},listeners=new Set(),disposed=false,generation=0;
  const publish=next=>{if(disposed)return;snapshot=next;for(const listener of listeners)listener();};
  const observable={getSnapshot:()=>snapshot,subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn);}};
  async function load(){const current=++generation;try{const result=await call('list',{});if(current===generation)publish({status:'ready',...result,error:null});}catch(error){if(current===generation)publish({...snapshot,status:'error',error:error.message});}}
  return {observable,load,async mutate(operation,payload){const result=await call(operation,payload);if(operation==='save'||operation==='remove'){generation++;publish({status:'ready',...result,error:null});}return result;},dispose(){disposed=true;generation++;listeners.clear();}};
}

/**
 * Create the pure settings component; live connection facts arrive through the injected hook.
 * @param React - Harness React runtime.
 * @param css - Scoped settings stylesheet.
 * @returns Package configuration component.
 */
export function createPackagePanel(React,css) {
  const h=React.createElement;
  return function PackagePanel(props) {
    const view=props.usePackages(v=>v),t=props.t;
    const [draft,setDraft]=React.useState(null),[apiKey,setApiKey]=React.useState(''),[busy,setBusy]=React.useState(false),[failure,setFailure]=React.useState(''),[note,setNote]=React.useState(''),[removing,setRemoving]=React.useState(false),[manual,setManual]=React.useState(false),[manualId,setManualId]=React.useState(''),[manualName,setManualName]=React.useState(''),[profile,setProfile]=React.useState('');
    React.useEffect(()=>{props.load();},[props.load]);
    const edit=c=>{setDraft(c?structuredClone(c):{name:'',vendor:'ark',service:'standard',region:'cn',models:[]});setApiKey('');setFailure('');setNote('');setRemoving(false);setManual(false);};
    const change=(key,value)=>setDraft(d=>({...d,[key]:value}));
    const mutate=async(operation,payload)=>{
      setBusy(true);props.onBusyChange(true);setFailure('');setNote('');
      try{const result=await props.mutate(operation,payload);if(operation==='verify'){setNote(t('verified'));if(draft){const matched=view.catalog.filter(m=>m.vendor===draft.vendor&&result.modelIds.includes(m.id));setDraft(d=>({...d,models:[...d.models,...matched.filter(m=>!d.models.some(old=>old.id===m.id)).map(m=>({id:m.id,enabled:true}))]}));if(!matched.length)setNote(t('noMatches'));}}else{setDraft(null);setApiKey('');setNote(t('saved'));}return result;}
      catch(error){setFailure(error.message);}
      finally{setBusy(false);props.onBusyChange(false);}
    };
    const select=(label,value,onChange,options)=>h('label',null,h('span',null,label),h('select',{'aria-label':label,value,disabled:busy||props.readOnly,onChange:e=>onChange(e.target.value)},options.map(([value,name])=>h('option',{key:value,value},name))));
    const field=(label,value,onChange,extra={})=>h('label',null,h('span',null,label),h('input',{'aria-label':label,value,disabled:busy||props.readOnly,onChange:e=>onChange(e.target.value),...extra}));
    const vendorModels=view.catalog.filter(m=>m.vendor===draft?.vendor);
    const modelRows=draft?[
      ...vendorModels.map(m=>({...m,checked:draft.models.some(s=>s.id===m.id&&s.enabled)})),
      ...draft.models.filter(m=>!vendorModels.some(p=>p.id===m.id)).map(m=>({...m,checked:m.enabled,kind:vendorModels.find(p=>p.id===m.profileId)?.kind})),
    ]:[];
    const toggle=(id,enabled)=>{setDraft(d=>({...d,models:d.models.some(m=>m.id===id)?d.models.map(m=>m.id===id?{...m,enabled}:m):[...d.models,{id,enabled}]}));};
    return h('section',{className:'olda-package-panel','aria-label':t('title'),'aria-busy':busy},h('style',null,css),
      h('p',{className:'op-muted'},t('intro')),
      view.status==='idle'?h('p',{role:'status'},t('loading')):null,
      view.error?h('p',{role:'alert',className:'op-error'},view.error,h('button',{type:'button',onClick:props.load},t('refresh'))):null,
      view.connections.map(c=>h('article',{key:c.id,className:'op-card'},h('div',{className:'op-head'},h('div',null,h('strong',null,c.name),h('small',null,t(c.vendor==='ark'?'ark':'aliyun')+' · '+c.models.filter(m=>m.enabled).length+' '+t('count')+' · '+t(c.configured?'configured':'unconfigured'))),h('button',{type:'button',disabled:busy||props.readOnly,onClick:()=>edit(c)},t('edit'))))),
      !draft?h('button',{type:'button',className:'op-add',disabled:busy||props.readOnly||view.status!=='ready',onClick:()=>edit(null)},'+ '+t('add')):h('form',{className:'op-editor',onSubmit:e=>{e.preventDefault();void mutate('save',{connection:draft,apiKey});}},
        h('div',{className:'op-grid'},
          select(t('vendor'),draft.vendor,value=>{setDraft(d=>({...d,vendor:value,service:'standard',region:'cn',models:[]}));},[['ark',t('ark')],['aliyun',t('aliyun')]]),
          field(t('name'),draft.name,value=>change('name',value),{required:true,maxLength:80}),
          select(t('service'),draft.service,value=>change('service',value),[['standard',t('standard')],[draft.vendor==='ark'?'agent-plan':'token-plan',t(draft.vendor==='ark'?'plan':'token')]]),
          select(t('region'),draft.region,value=>change('region',value),draft.vendor==='ark'?[['cn',t('cn')]]:[['cn',t('cn')],['singapore',t('singapore')]])),
        field(t('key'),apiKey,setApiKey,{type:'password',autoComplete:'new-password',placeholder:t(draft.id?'savedKey':'newKey'),required:!draft.id,maxLength:4096}),
        h('p',{className:'op-muted'},t('planNote')),
        h('div',{className:'op-head'},h('strong',null,t('models')),h('button',{type:'button',disabled:busy||props.readOnly,onClick:()=>setManual(!manual)},'+ '+t('addModel'))),
        h('div',{className:'op-models'},modelRows.map(m=>h('label',{key:m.id,className:'op-model'},h('input',{type:'checkbox',checked:m.checked,disabled:busy||props.readOnly,'aria-label':m.name||m.id,onChange:e=>toggle(m.id,e.target.checked)}),h('span',null,m.name||m.id),h('small',null,t(m.kind==='image'?'kindImage':m.kind==='vision'?'kindVision':'kindVideo'))))),
        manual?h('div',{className:'op-manual'},select(t('profile'),profile,value=>setProfile(value),[['',t('choose')],...vendorModels.map(m=>[m.id,m.name])]),field(t('modelId'),manualId,setManualId),field(t('modelName'),manualName,setManualName),h('button',{type:'button',disabled:!profile||!manualId||busy,onClick:()=>{setDraft(d=>({...d,models:[...d.models.filter(m=>m.id!==manualId),{id:manualId,name:manualName||manualId,profileId:profile,enabled:true}]}));setManualId('');setManualName('');setManual(false);}},t('addRow'))):null,
        h('div',{className:'op-footer'},draft.id?h('button',{type:'button',disabled:busy,onClick:()=>mutate('verify',{id:draft.id})},t('verify')):null,h('span',{className:'op-spacer'}),h('button',{type:'button',disabled:busy,onClick:()=>{setDraft(null);setApiKey('');setFailure('');setRemoving(false);}},t('cancel')),h('button',{type:'submit',className:'op-primary',disabled:busy||props.readOnly||!draft.models.some(m=>m.enabled)},t(busy?'saving':'save'))),
        draft.id?h('div',{className:'op-delete'},h('button',{type:'button',disabled:busy||props.readOnly,onClick:()=>setRemoving(!removing)},t('remove')),removing?h('div',null,h('p',null,t('removeHint')),h('button',{type:'button',disabled:busy,onClick:()=>mutate('remove',{id:draft.id,revision:draft.revision})},t('confirmRemove'))):null):null),
      failure?h('p',{className:'op-error',role:'alert'},failure):null,
      note?h('p',{role:'status',className:'op-muted'},note):null);
  };
}
