export function createClient(React, modules) {
  const h=React.createElement;
  // Scope controls to this conversation occurrence, even when the same session is also open on the main page.
  const WorkbenchContext=React.createContext(false);
  const {methodsCore,categories,domain,createMethodsUI,createCandidatesPanel,createDraftGate,
    rootLocale,methodsLocale,candidatesLocale,css}=modules;
  const ID='@local/dsh-selection-agent';
  return {
    inject:['slots','locale','connection','sidebarRight','sidebarRightTabs','layout','sessions','remote','remote.skills','uiWorkspace'],
    apply(ctx) {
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
        rpc,translate:ctx.locale.bind('selection-agent-candidates'),domain,methodsCore
      });
      function ScopeCandidates(props){
        useLocale();
        const workspaces=props.useWorkspaces?.(s=>s);
        const workspaceId=workspaces?.items?.find(w=>w.sessionIds.includes(props.sessionId))?.workspaceId;
        const info=props.useTabInfo?.();
        return h('div',{className:'dsa-root',style:{height:'100%',width:'100%',flex:'1 1 auto',minWidth:0,minHeight:0,overflow:'hidden'}},
          h('style',null,css),h(Candidates,{...props,workspaceId,visible:info?.tab.visible??true}));
      }
      function Dock(props){
        useLocale();
        const input=props.useInput(s=>s);
        const workspaces=props.useWorkspaces?.(s=>s);
        const workspaceId=workspaces?.items?.find(w=>w.sessionIds.includes(props.sessionId))?.workspaceId;
        const current=React.useRef(null),container=React.useRef(null),ui=React.useRef(null),gate=React.useRef(null);
        const [notice,setNotice]=React.useState(''),[choice,setChoice]=React.useState(null),[extra,setExtra]=React.useState(null);
        const pending=React.useRef(null),extraAbort=React.useRef(null);
        const keywordText=React.useRef('');
        current.current={active:true,sessionId:props.sessionId,workspaceId,actions:props.inputActions,input};
        const finishChoice=value=>{const resolve=pending.current;pending.current=null;setChoice(null);resolve?.(value);};
        const closeExtra=()=>{extraAbort.current?.abort();extraAbort.current=null;setExtra(null);};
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
            translate:ctx.locale.bind('selection-agent-methods'),toast:setNotice,
            stagePrompt:async text=>{
              const accepted=await gate.current?.(text);
              if(!accepted)setNotice(t('草稿未写入，请确认当前会话和草稿后重试。'));
              else setNotice(t('提示词已填入输入框'));
              return accepted===true;
            },
            loadPreferences:async()=>{
              const result=await rpc('snapshot',{workspaceId:target.workspaceId});
              return result.preferences?.methods||null;
            },
            savePreferences:value=>rpc('savePreferences',{key:'methods',value,workspaceId:target.workspaceId})
          });
          return()=>{
            current.current.active=false;
            pending.current?.('cancel');pending.current=null;
            extraAbort.current?.abort();ui.current?.destroy();ui.current=null;
          };
        },[props.sessionId,workspaceId,props.inputActions]);
        React.useEffect(()=>ctx.locale.subscribe(()=>ui.current?.refreshLocale()),[]);
        async function open(kind){
          gate.current=capture();closeExtra();
          try{await ui.current?.[kind]();}catch(error){if(current.current.active)setNotice(error.message);}
        }
        function openCandidates(){try{ctx.sidebarRight.openTab('selection-agent');}catch(error){setNotice(error.message);}}
        async function openKeywords(){
          gate.current=capture();ui.current?.close();closeExtra();
          const target=current.current,controller=new AbortController();extraAbort.current=controller;
          setExtra({kind:'keywords',loading:true,text:''});
          try{
            const data=await rpc('snapshot',{workspaceId:target.workspaceId},controller.signal);
            if(controller.signal.aborted||current.current.sessionId!==target.sessionId)return;
            const saved=data.preferences?.keywords;
            keywordText.current=Array.isArray(saved)?saved.join('\n'):String(saved||'');
            setExtra({kind:'keywords',loading:false,text:keywordText.current});
          }catch(error){if(!controller.signal.aborted)setExtra({kind:'keywords',error:error.message});}
        }
        async function saveKeywords(){
          const target=current.current;
          try{
            await rpc('savePreferences',{key:'keywords',value:methodsCore.parseSeeds(keywordText.current),workspaceId:target.workspaceId});
            if(current.current.sessionId===target.sessionId){setNotice(t('词库已保存'));closeExtra();}
          }catch(error){setNotice(error.message);}
        }
        async function openSkills(){
          gate.current=capture();ui.current?.close();closeExtra();
          const target=current.current,controller=new AbortController();extraAbort.current=controller;
          setExtra({kind:'skills',loading:true});
          try{
            const skills=await ctx.sessions.using(target.sessionId,{source:'selectionAgentSkillCatalog',signal:controller.signal},async reference=>{
              const state=reference.binding.session.getSnapshot();
              if(state.openState!=='open')throw state.openError||new Error(t('会话尚未就绪'));
              const result=await ctx.remote.skills.list({sessionId:target.sessionId},controller.signal);
              if(!result.ok)throw new Error(result.error.message);
              return result.value.skills;
            });
            if(controller.signal.aborted||current.current.sessionId!==target.sessionId)return;
            setExtra({kind:'skills',skills});
          }catch(error){if(!controller.signal.aborted)setExtra({kind:'skills',error:error.message});}
        }
        async function chooseSkill(skill){
          if(await gate.current?.('/'+skill.name+' ')){closeExtra();setNotice(t('技能已填入，请补充需求后发送'));}
          else setNotice(t('草稿未写入，请确认当前会话和草稿后重试。'));
        }
        const entry=(label,icon,onClick,featured=false)=>h('button',{type:'button',onClick,className:'dsa-button'+(featured?' dsa-featured':'')},glyph(icon),t(label));
        return h('div',{className:'dsa-root dsa-dock-root'},h('style',null,css),
          props.area==='shortcuts'?h('nav',{className:'dsa-shortcuts','aria-label':t('选品快捷入口')},
            entry('选品工具','spark',()=>open('openTools')),
            entry('对标选品','target',()=>open('openBenchmark')),entry('选品方法','chart',()=>open('open'),true)):
          h('nav',{className:'dsa-dock','aria-label':t('资料入口')},
            entry('词库','book',openKeywords),entry('我的产品库','box',async()=>{ui.current?.close();closeExtra();try{const data=ctx.get('localData');if(!data)throw new Error(t('共享数据服务未启用'));await data.openProducts();}catch(error){setNotice(error.message);}}),entry('技能','bolt',openSkills),
            h('span',{className:'dsa-candidate-shortcut'},entry('候选库','box',openCandidates))),
          notice&&h('div',{role:'status',className:'dsa-toast'},notice),
          h('div',{ref:container}),
          choice&&h(Dialog,{title:t('已有草稿，请选择写入方式'),onClose:()=>finishChoice('cancel'),
            footer:[button('取消',()=>finishChoice('cancel'),{key:'cancel'}),button('插入',()=>finishChoice('insert'),{key:'insert'}),button('替换',()=>finishChoice('replace'),{key:'replace',disabled:!choice.canReplace})]},
            h('p',{className:'dsa-muted'},t(choice.changed?'打开表单后草稿发生了变化，请确认后写入。':'原草稿会保留到你确认写入。')),
            !choice.canReplace&&h('p',{className:'dsa-muted'},t('草稿含引用，请使用插入以保留引用。')),
            h('textarea',{readOnly:true,value:choice.text,'aria-label':t('生成的提示词')})),
          extra&&h(Dialog,{title:t(extra.kind==='keywords'?'词库':'技能'),onClose:closeExtra,
            footer:[button('关闭',closeExtra,{key:'close'}),extra.kind==='keywords'&&!extra.loading&&!extra.error&&button('保存',saveKeywords,{key:'save',className:'dsa-button dsa-primary'})]},
            extra.loading?h('p',null,t('加载中…')):extra.error?h('p',{role:'alert'},extra.error):
            extra.kind==='keywords'?h('div',null,h('p',{className:'dsa-muted'},t('每行一个关键词，也可用逗号分隔。')),
              h('textarea',{defaultValue:extra.text,onChange:e=>{keywordText.current=e.target.value;},'aria-label':t('词库')})):
            h('div',{className:'dsa-skill-list'},(extra.skills||[]).length?(extra.skills||[]).map(skill=>h('button',{key:skill.name,className:'dsa-button',onClick:()=>chooseSkill(skill)},h('strong',null,'/'+skill.name),h('span',{className:'dsa-muted'},skill.description))):h('p',null,t('当前会话没有可调用的技能'))))
        );
      }
      function WorkbenchDock(props){return React.useContext(WorkbenchContext)?h(Dock,props):null;}
      function Shortcuts(props){return h(WorkbenchDock,{...props,area:'shortcuts'});}
      function ResearchViews(props){
        const session=props.useSession(s=>s),conversation=props.useConversation(s=>s);
        const hasContent=!!(conversation?.activeTargets?.size||session&&(!session.blank&&!session.awaitingFirstTurn||session.running||session.promptAttempted));
        return h('div',{className:'dsa-research-views'},
          session?.openState==='open'&&!hasContent&&h('div',{className:'dsa-research-welcome'},h('span',{className:'dsa-welcome-icon'},glyph('spark')),h('h2',null,t('开始一次选品调研')),h('p',null,t('描述你的需求，或从选品方法生成提示词')),h('span',null,t('调研发现可保存到右侧候选库'))),
          props.renderSlot('conversation.session',{}));
      }
      const contentSlots={views:ResearchViews};
      function PageRoot({renderSlot}){return renderSlot('selection-agent.page');}
      function Page(props){
        useLocale();
        const [width,setWidth]=React.useState(34),[expanded,setExpanded]=React.useState(false),[view,setView]=React.useState('chat');
        const workspace=React.useRef(null),drag=React.useRef(null);
        const session=props.useSession(s=>s);
        const summary=props.useSessions(s=>props.sessionId?s.byId[props.sessionId]:undefined);
        const hero=props.sessionId===undefined;
        const parentPending=session?.subagent?.address.mode==='continuable'&&session.subagent.parentAvailable===undefined;
        const phase=!hero&&(!session||session.openState==='loading'||parentPending)?'settling':hero?'hero':'active';
        const clamp=value=>Math.max(30,Math.min(60,value));
        function move(event){if(drag.current!==event.pointerId)return;const rect=workspace.current?.getBoundingClientRect();if(rect?.width)setWidth(clamp((event.clientX-rect.left)/rect.width*100));}
        const split=h('div',{className:'dsa-split',role:'separator',tabIndex:0,'aria-label':t('调整左右分栏宽度'),'aria-orientation':'vertical','aria-valuemin':30,'aria-valuemax':60,'aria-valuenow':width,hidden:expanded,
          onPointerDown:event=>{drag.current=event.pointerId;event.currentTarget.setPointerCapture(event.pointerId);event.preventDefault();},onPointerMove:move,
          onPointerUp:event=>{if(drag.current===event.pointerId){drag.current=null;if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);}},onPointerCancel:()=>{drag.current=null;},
          onKeyDown:event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();setWidth(previous=>event.key==='Home'?30:event.key==='End'?60:clamp(previous+(event.key==='ArrowRight'?2:-2)));}}});
        return h('div',{className:'dsa-root dsa-workbench',style:{height:'100%'}},h('style',null,css),
          h('header',{className:'dsa-app-header'},h('div',{className:'dsa-brand'},h('span',{className:'dsa-brand-mark'},glyph('box')),h('strong',null,t('选品 Agent')),h('span',{className:'dsa-header-divider'}),h('span',{className:'dsa-header-context'},t('选品工作台'))),
            h('div',{className:'dsa-header-actions'},h('span',{className:'dsa-app-badge'},h('i',null),t('DSH 工作台')),button('返回对话',()=>ctx.layout.selectPanel(null),{className:'dsa-button dsa-back'}))),
          h('nav',{className:'dsa-mobile-switch','aria-label':t('工作台视图')},...['chat','candidates'].map(key=>h('button',{key,type:'button',className:view===key?'active':'','aria-pressed':view===key,onClick:()=>{setView(key);setExpanded(false);}},t(key==='chat'?'调研对话':'候选产品')))),
          h('main',{ref:workspace,className:'dsa-workspace'+(expanded?' dsa-expanded':'')+' dsa-mobile-'+view,style:{'--dsa-agent-width':width+'%'}},
            h('aside',{className:'dsa-agent-panel','data-region':'research',hidden:expanded},
              h('div',{className:'dsa-agent-header'},h('h1',null,t('选品助手')),h('p',null,t('调用现有技能，把调研线索留在这里'))),
              h('div',{className:'dsa-session-label'},h('span',{className:'dsa-session-dot'}),h('span',null,summary?.displayTitle||summary?.title||t('当前调研会话')),h('span',{className:'dsa-session-id',title:props.sessionId},props.sessionId||t('请选择工作区'))),
              h('div',{className:'dsa-native-conversation'},
                h(WorkbenchContext.Provider,{value:true},
                  props.renderFactorySlot('conversation.content',{variant:'embedded',phase,hero},{slots:contentSlots})))),
            split,h('section',{className:'dsa-candidate-pane','data-region':'candidates'},h(ScopeCandidates,{...props,expanded,onToggleExpanded:()=>{setExpanded(value=>!value);setView('candidates');}}))));
      }
      ctx.effect(()=>ctx.sidebarRightTabs.register({id:ID,kind:'selection-agent',title:()=>t('候选库'),guide:[{id:'candidates',title:()=>t('候选库'),description:()=>t('查看并管理调研候选产品'),order:30}]}));
      for(const [name,options,component] of [
        ['sidebar.right.pane.tab',{key:ID},ScopeCandidates],
        ['conversation.composer.dock',{id:ID,order:30},WorkbenchDock],
        ['conversation.input.dock',{id:ID,order:30},Shortcuts],
        ['main',{key:ID,children:{'selection-agent.page':{kind:'single',scope:'session-maybe'}}},PageRoot],
        ['selection-agent.page',{},Page],
        ['sidebar.panellist',{id:ID,label:()=>t('选品工作台'),order:30},Icon]
      ])ctx.effect(()=>ctx.slots.inject(name,()=>ctx.slots.register({name,...options},component)));
    }
  };
}
