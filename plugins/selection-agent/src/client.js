export function createClient(React, modules) {
  const h=React.createElement;
  // Scope controls to this conversation occurrence, even when the same session is also open on the main page.
  const WorkbenchContext=React.createContext(false);
  const {methodsCore,categories,domain,createMethodsUI,createCandidatesPanel,createDraftGate,createViewMemory,
    rootLocale,methodsLocale,candidatesLocale,css}=modules;
  const ID='@local/dsh-selection-agent';
  return {
    inject:['slots','locale','connection','sidebarRight','sidebarRightTabs','layout','uiWorkspace'],
    apply(ctx) {
      const viewMemory=createViewMemory();
      ctx.effect(()=>ctx.uiWorkspace.registerConversationPanel(ID));
      let active=true;
      const requests=new Set();
      ctx.effect(()=>()=>{active=false;for(const c of requests)c.abort();requests.clear();});
      for(const [name,dict] of [['selection-agent',rootLocale],['selection-agent-methods',methodsLocale],['selection-agent-candidates',candidatesLocale]])
        ctx.effect(()=>ctx.locale.register(name,dict));
      const t=ctx.locale.bind('selection-agent');
      async function rpc(action,args={},signal) {
        if(!active)throw new Error(t('插件已卸载'));
        const controller=new AbortController();requests.add(controller);
        const abort=()=>controller.abort(signal?.reason);
        if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
        try{
          const result=await ctx.connection.rpc.call('/api','selection-agent',{action,args},controller.signal);
          if(!result.ok)throw new Error(result.error?.message||t('请求失败'));
          return result.value;
        }finally{requests.delete(controller);signal?.removeEventListener('abort',abort);}
      }
      function useLocale(){
        const [,update]=React.useState(0);
        React.useEffect(()=>ctx.locale.subscribe(()=>update(x=>x+1)),[]);
      }
      function Icon(){return h('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,'aria-hidden':true},h('path',{d:'M5 7h14l-1.5 14h-11zM8 8V6a4 4 0 0 1 8 0v2M8 14l3 3 5-6'}));}
      const iconPaths={box:'m12 3 9 5v10l-9 5-9-5V8l9-5Zm-9 5 9 5 9-5M12 13v10',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z',target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',chart:'M5 20V10M12 20V4M19 20v-7',book:'M12 5C8 3 5 3 2 4v16c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-6-1-10 1Zm0 0v16',bolt:'m13 2-9 12h7l-1 8 10-13h-7l1-7Z',back:'m10 6-6 6 6 6M4 12h16'};
      const glyph=name=>h('svg',{viewBox:'0 0 24 24',width:17,height:17,fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:iconPaths[name]||iconPaths.box}));
      function Dialog({title,children,footer,onClose}){
        const ref=React.useRef(null);
        React.useEffect(()=>{
          const previous=document.activeElement;
          ref.current?.querySelector('button,input,textarea,select')?.focus();
          return()=>{if(previous?.isConnected)previous.focus();};
        },[]);
        return h('div',{className:'dsa-confirm-layer',onPointerDown:e=>{if(e.target===e.currentTarget)onClose();}},
          h('section',{ref,className:'dsa-confirm',role:'dialog','aria-modal':true,'aria-label':title,onKeyDown:e=>{
            if(e.key==='Escape'){e.stopPropagation();e.preventDefault();onClose();}
            if(e.key==='Tab'){
              const list=[...ref.current.querySelectorAll('button:not(:disabled),input,textarea,select,a[href]')];
              const first=list[0],last=list.at(-1);
              if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
              else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
            }
          }},h('h3',null,title),children,h('div',{className:'dsa-actions'},footer)));
      }
      const button=(label,fn,extra={})=>h('button',{type:'button',className:'dsa-button',onClick:fn,...extra},t(label));
      const Candidates=createCandidatesPanel(React,{
        rpc,translate:ctx.locale.bind('selection-agent-candidates'),domain,methodsCore,viewMemory
      });
      function ScopeCandidates(props){
        useLocale();
        const session=props.useSession?.(s=>s);
        const workspaces=props.useWorkspaces?.(s=>s);
        const [chosenWorkspace,setChosenWorkspace]=React.useState('');
        const [targetPlatform,setTargetPlatform]=React.useState(()=>ctx.get?.('businessPlatform')?.getSnapshot());
        React.useEffect(()=>{const platform=ctx.get?.('businessPlatform');if(!platform)return;const update=()=>setTargetPlatform(platform.getSnapshot());update();return platform.subscribe(update);},[]);
        const workspaceId=workspaces?.items?.find(w=>w.sessionIds.includes(props.sessionId))?.workspaceId||chosenWorkspace;
        const info=props.useTabInfo?.();
        return h('div',{className:'dsa-root',style:{height:'100%',width:'100%',flex:'1 1 auto',minWidth:0,minHeight:0,overflow:'hidden'}},
          h('style',null,css),!workspaceId&&h('select',{'aria-label':t('选择候选所属工作区'),value:chosenWorkspace,onChange:e=>setChosenWorkspace(e.target.value)},h('option',{value:''},t('选择候选所属工作区')),...(workspaces?.items||[]).map(w=>h('option',{key:w.workspaceId,value:w.workspaceId},w.name||w.workspaceId))),h(Candidates,{...props,workspaceId,sessionBlank:session?.blank===true,sessionReady:session?.openState==='open',targetPlatform:targetPlatform==='amazon'?'Amazon':targetPlatform==='tiktok'?'TikTok Shop':undefined,visible:info?.tab.visible??true}));
      }
      function Dock(props){
        useLocale();
        const input=props.useInput(s=>s);
        const workspaces=props.useWorkspaces?.(s=>s);
        const workspaceId=workspaces?.items?.find(w=>w.sessionIds.includes(props.sessionId))?.workspaceId;
        const current=React.useRef(null),container=React.useRef(null),ui=React.useRef(null),gate=React.useRef(null);
        const [notice,setNotice]=React.useState(''),[choice,setChoice]=React.useState(null);
        const pending=React.useRef(null);
        current.current={active:true,sessionId:props.sessionId,workspaceId,actions:props.inputActions,input};
        const finishChoice=value=>{const resolve=pending.current;pending.current=null;setChoice(null);resolve?.(value);};
        function capture(){
          const target=current.current;
          const isCurrent=()=>active&&current.current?.active&&current.current.sessionId===target.sessionId&&current.current.workspaceId===target.workspaceId&&current.current.actions===target.actions;
          return createDraftGate({actions:target.actions,getInput:()=>current.current.input,isCurrent,
            choose:info=>new Promise(resolve=>{pending.current?.('cancel');pending.current=resolve;setChoice(info);})});
        }
        React.useEffect(()=>{
          current.current.active=true;
          const target={sessionId:props.sessionId,workspaceId};
          ui.current=createMethodsUI({root:container.current,methods:methodsCore,categories,
            getPlatform:()=>ctx.get?.('businessPlatform')?.getSnapshot()==='tiktok'?'TikTok':'Amazon',
            translate:ctx.locale.bind('selection-agent-methods'),toast:setNotice,
            stagePrompt:async text=>{
              const accepted=await gate.current?.(text);
              if(!accepted)setNotice(t('草稿未写入，请确认当前会话和草稿后重试。'));
              else setNotice('');
              return accepted===true;
            },
            loadPreferences:async()=>{
              const result=await rpc('getPreferences',{workspaceId:target.workspaceId,sessionId:target.sessionId});
              return result.preferences?.methods||null;
            },
            savePreferences:value=>rpc('savePreferences',{key:'methods',value,workspaceId:target.workspaceId})
          });
          return()=>{
            current.current.active=false;
            pending.current?.('cancel');pending.current=null;
            ui.current?.destroy();ui.current=null;
          };
        },[props.sessionId,workspaceId,props.inputActions]);
        React.useEffect(()=>ctx.locale.subscribe(()=>ui.current?.refreshLocale()),[]);
        async function open(kind){
          gate.current=capture();
          try{await ui.current?.[kind]();}catch(error){if(current.current.active)setNotice(error.message);}
        }
        const entry=(label,icon,onClick,featured=false)=>h('button',{type:'button',onClick,className:'dsa-button'+(featured?' dsa-featured':'')},glyph(icon),t(label));
        return h('div',{className:'dsa-root dsa-dock-root'},h('style',null,css),
          h('nav',{className:'dsa-shortcuts','aria-label':t('选品快捷入口')},
            entry('选品工具','spark',()=>open('openTools')),
            entry('对标选品','target',()=>open('openBenchmark')),entry('选品方法','chart',()=>open('open'),true)),
          notice&&h('div',{role:'status',className:'dsa-toast'},notice),
          h('div',{ref:container}),
          choice&&h(Dialog,{title:t('已有草稿，请选择写入方式'),onClose:()=>finishChoice('cancel'),
            footer:[button('取消',()=>finishChoice('cancel'),{key:'cancel'}),button('插入',()=>finishChoice('insert'),{key:'insert'}),button('替换',()=>finishChoice('replace'),{key:'replace',disabled:!choice.canReplace})]},
            h('p',{className:'dsa-muted'},t(choice.changed?'打开表单后草稿发生了变化，请确认后写入。':'原草稿会保留到你确认写入。')),
            !choice.canReplace&&h('p',{className:'dsa-muted'},t('草稿含引用，请使用插入以保留引用。')),
            h('textarea',{readOnly:true,value:choice.text,'aria-label':t('生成的提示词')}))

        );
      }
      function WorkbenchDock(props){return React.useContext(WorkbenchContext)?h(Dock,props):null;}
      function Shortcuts(props){return h(WorkbenchDock,props);}
      function ResearchViews(props){
        const session=props.useSession(s=>s),conversation=props.useConversation(s=>s);
        const hasContent=!!(conversation?.activeTargets?.size||session&&(!session.blank&&!session.awaitingFirstTurn||session.running||session.promptAttempted));
        return h('div',{className:'dsa-research-views'},
          session?.openState==='open'&&!hasContent&&h('div',{className:'dsa-research-welcome'},h('span',{className:'dsa-welcome-icon'},glyph('target')),h('h2',null,t('开始一次选品调研')),h('p',null,t('描述你的需求，或从选品方法生成提示词')),h('span',null,t('调研发现可保存到右侧候选库'))),
          props.renderSlot('conversation.session',{}));
      }
      const contentSlots={views:ResearchViews};
      function PageRoot({renderSlot}){return renderSlot('selection-agent.page');}
      function Page(props){
        useLocale();
        const session=props.useSession(s=>s);
        const identity=props.sessionId&&session?.openState==='open'?[props.sessionId]:null;
        const identityKey=JSON.stringify(identity),defaults={width:44,expanded:false,view:session?.blank?'candidates':'chat'};
        const [available,setAvailable]=React.useState(0),[,refreshLayout]=React.useState(0);
        const {width,expanded,view}=viewMemory.read('page',identity,defaults);
        React.useEffect(()=>viewMemory.initialize('page',identity,defaults),[identityKey]);
        function updateLayout(patch){viewMemory.update('page',identity,patch,defaults);refreshLayout(n=>n+1);}
        const setWidth=value=>updateLayout({width:value});
        const workspace=React.useRef(null),drag=React.useRef(null);
        React.useEffect(()=>{
          const element=workspace.current;
          if(!element)return;
          const observer=new ResizeObserver(entries=>setAvailable(entries[0].contentRect.width));
          observer.observe(element);
          return()=>observer.disconnect();
        },[]);
        const summary=props.useSessions(s=>props.sessionId?s.byId[props.sessionId]:undefined);
        const sessionTitle=session?.blank?t('新会话'):summary?.displayTitle||summary?.title||t('请选择工作区');
        const hero=props.sessionId===undefined;
        const parentPending=session?.subagent?.address.mode==='continuable'&&session.subagent.parentAvailable===undefined;
        const phase=!hero&&(!session||session.openState==='loading'||parentPending)?'settling':hero?'hero':'active';
        const minimum=available>1040?Math.max(35,520/available*100):35;
        const maximum=available>1040?Math.min(60,(available-485)/available*100):60;
        const clamp=value=>Math.max(minimum,Math.min(maximum,value));
        const visibleWidth=clamp(width);
        function move(event){if(drag.current!==event.pointerId)return;const rect=workspace.current?.getBoundingClientRect();if(rect?.width)setWidth(clamp((event.clientX-rect.left)/rect.width*100));}
        const split=h('div',{className:'dsa-split',role:'separator',tabIndex:0,'aria-label':t('调整左右分栏宽度'),'aria-orientation':'vertical','aria-valuemin':minimum,'aria-valuemax':maximum,'aria-valuenow':visibleWidth,hidden:expanded,
          onPointerDown:event=>{drag.current=event.pointerId;event.currentTarget.setPointerCapture(event.pointerId);event.preventDefault();},onPointerMove:move,
          onPointerUp:event=>{if(drag.current===event.pointerId){drag.current=null;if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);}},onPointerCancel:()=>{drag.current=null;},
          onKeyDown:event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();setWidth(event.key==='Home'?minimum:event.key==='End'?maximum:clamp(visibleWidth+(event.key==='ArrowRight'?2:-2)));}}});
        return h('div',{className:'dsa-root dsa-workbench',style:{height:'100%'}},h('style',null,css),
          h('header',{className:'dsa-app-header'},h('div',{className:'dsa-brand'},h('h1',null,t('选品工作台')),h('span',{className:'dsa-header-context'},t('商品调研与候选整理')))),
          h('nav',{className:'dsa-mobile-switch','aria-label':t('工作台视图')},...['chat','candidates'].map(key=>h('button',{key,type:'button',className:view===key?'active':'','aria-pressed':view===key,onClick:()=>updateLayout({view:key,expanded:false})},t(key==='chat'?'调研对话':'候选产品')))),
          h('main',{ref:workspace,className:'dsa-workspace'+(expanded?' dsa-expanded':'')+' dsa-mobile-'+view,style:{'--dsa-agent-width':visibleWidth+'%'}},
            h('aside',{className:'dsa-agent-panel','data-region':'research',hidden:expanded},
              h('div',{className:'dsa-agent-header'},h('h2',null,t('选品助手')),h('p',null,t('从调研线索，找到值得进一步评估的产品'))),
              h('div',{className:'dsa-session-label'},glyph('box'),h('span',null,t('当前调研会话')),h('span',{className:'dsa-session-title',title:sessionTitle},sessionTitle)),
              h('div',{className:'dsa-native-conversation'},
                h(WorkbenchContext.Provider,{value:true},
                  props.renderFactorySlot('conversation.content',{variant:'embedded',phase,hero},{slots:contentSlots})))),
            split,h('section',{className:'dsa-candidate-pane','data-region':'candidates'},h(ScopeCandidates,{...props,expanded,onToggleExpanded:()=>updateLayout({expanded:!expanded,view:'candidates'})}))));
      }
      ctx.effect(()=>ctx.sidebarRightTabs.register({id:ID,kind:'selection-agent',title:()=>t('候选库'),guide:[{id:'candidates',title:()=>t('候选库'),description:()=>t('查看并管理调研候选产品'),order:30}]}));
      for(const [name,options,component] of [
        ['sidebar.right.pane.tab',{key:ID},ScopeCandidates],
        ['conversation.input.dock',{id:ID,order:30},Shortcuts],
        ['main',{key:ID,children:{'selection-agent.page':{kind:'single',scope:'session-maybe'}}},PageRoot],
        ['selection-agent.page',{},Page],
        ['sidebar.panellist',{id:ID,label:()=>t('选品工作台'),order:30},Icon]
      ])ctx.effect(()=>ctx.slots.inject(name,()=>ctx.slots.register({name,...options},component)));
    }
  };
}
