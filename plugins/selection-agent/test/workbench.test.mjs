import {createViewMemory} from '../src/view-memory.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createClient} from '../src/client.js';
const locales=JSON.parse(readFileSync(new URL('../src/client-locales.json',import.meta.url),'utf8'));

function harness(session={blank:true,openState:'open'},locale='zh'){
  const registrations=[],effects=[],factoryCalls=[],states=[],contexts=new Map();
  let cursor=0,tree,inputReads=0;
  const React={createElement:(type,props,...children)=>({type,props:props||{},children}),
    createContext:defaultValue=>{const context={defaultValue};context.Provider={context};return context;},
    useContext:context=>contexts.has(context)?contexts.get(context):context.defaultValue,
    useState(initial){const key=cursor++;if(!(key in states))states[key]=typeof initial==='function'?initial():initial;return[states[key],value=>{states[key]=typeof value==='function'?value(states[key]):value;}];},
    useRef:value=>({current:value}),useEffect:()=>{}};
  const ctx={effect:fn=>effects.push(fn()),locale:{register:()=>()=>{},bind:()=>key=>locales[locale][key]??key,subscribe:()=>()=>{}},
    slots:{inject:(_name,fn)=>fn(),register:(options,component)=>{registrations.push({options,component});return()=>{};}},
    sidebarRightTabs:{register:()=>()=>{}},sidebarRight:{openTab(){}},layout:{selectPanel(){}},
    uiWorkspace:{registerConversationPanel:()=>()=>{}},connection:{rpc:{call:async()=>({ok:true,value:{}})}}};
  createClient(React,{createViewMemory,createCandidatesPanel:()=>()=>null,rootLocale:{},methodsLocale:{},candidatesLocale:{},css:''}).apply(ctx);
  const page=registrations.find(x=>x.options.name==='selection-agent.page').component;
  const props={sessionId:'ses-real',useSession:select=>select(session),useSessions:select=>select({byId:{'ses-real':{title:'真实调研',blank:session.blank}}}),
    useInput:select=>{inputReads++;return select({draft:'',draftRev:0,occurrences:[]});},inputActions:{},
    useConversation:select=>select({activeTargets:new Set()}),
    renderFactorySlot:(name,input,options)=>{factoryCalls.push({name,input,options});return{type:'native-conversation',props:{},children:[slot('conversation.input.dock'),slot('conversation.composer.dock')]};}};
  function slot(name){return registrations.filter(x=>x.options.name===name).map(x=>React.createElement(x.component,props));}
  function mount(node){
    if(Array.isArray(node))return node.flatMap(item=>mount(item)).filter(item=>item!==null&&item!==false);
    if(!node||typeof node!=='object')return node;
    if(node.type?.context){
      const context=node.type.context,previous=contexts.get(context),had=contexts.has(context);
      contexts.set(context,node.props.value);
      try{return mount(node.children);}finally{if(had)contexts.set(context,previous);else contexts.delete(context);}
    }
    if(typeof node.type==='function')return mount(node.type(node.props));
    return{...node,children:mount(node.children)};
  }
  const nodes=node=>!node||typeof node!=='object'?[]:[node,...node.children.flat(Infinity).flatMap(nodes)];
  function render(overrides={}){cursor=0;tree=page({...props,...overrides});return tree;}
  return{registrations,factoryCalls,render,slot,mount,get inputReads(){return inputReads;},nodes:()=>nodes(tree),get:(key,value)=>nodes(tree).find(n=>n.props[key]===value),text:(value=tree)=>(Array.isArray(value)?value.flatMap(nodes):nodes(value)).flatMap(n=>n.children.filter(c=>typeof c==='string')).join(' ')};
}

test('workbench embeds the current native conversation beside candidates, including an empty real session',()=>{
  const ui=harness();ui.render();
  assert.equal(ui.factoryCalls[0].name,'conversation.content');
  assert.deepEqual(ui.factoryCalls[0].input,{variant:'embedded',phase:'active',hero:false});
  assert.equal(typeof ui.factoryCalls[0].options?.slots?.views,'function');
  assert.ok(ui.get('data-region','research'));
  assert.ok(ui.get('data-region','candidates'));
  assert.match(ui.text(),/选品助手/);
});

test('recorded empty-session output exposes OLDA research entries in both locales',()=>{
  const output={};
  for(const locale of ['zh','en']){
    const ui=harness(undefined,locale);
    const page=ui.mount(ui.render());
    const Views=ui.factoryCalls[0].options.slots.views;
    const welcome=Views({useSession:select=>select({blank:true,openState:'open'}),useConversation:select=>select({activeTargets:new Set()}),renderSlot:()=>null});
    output[locale]={page:ui.text(page),welcome:ui.text(welcome),split:ui.get('role','separator').props['aria-valuenow'],view:ui.get('className','dsa-mobile-switch').children.find(n=>n.props['aria-pressed']).props.key};
  }
  const expected=new URL('expected/workbench.json',import.meta.url);
  if(process.env.UPDATE_EXPECTED==='1')writeFileSync(expected,JSON.stringify(output,null,2)+'\n');
  assert.deepEqual(output,JSON.parse(readFileSync(expected,'utf8')));
});

test('empty research view allocates chat space and retains the native session renderer',()=>{
  const ui=harness();ui.render();
  const Views=ui.factoryCalls[0].options.slots.views,calls=[];
  const tree=Views({useSession:select=>select({blank:true,openState:'open'}),useConversation:select=>select({activeTargets:new Set()}),renderSlot:(name)=>{calls.push(name);return null;}});
  assert.equal(tree.props.className,'dsa-research-views');
  assert.deepEqual(calls,['conversation.session']);
});

test('no session keeps the native workspace picker available without inventing a chat session',()=>{
  const ui=harness();ui.render({sessionId:undefined,useSession:select=>select(undefined)});
  assert.deepEqual(ui.factoryCalls.at(-1).input,{variant:'embedded',phase:'hero',hero:true});
});

test('continuable children keep native settling until their parent availability is known',()=>{
  const ui=harness({blank:false,openState:'open',subagent:{address:{mode:'continuable'},parentAvailable:undefined}});ui.render();
  assert.equal(ui.factoryCalls[0].input.phase,'settling');
  ui.render({useSession:select=>select({blank:false,openState:'open',subagent:{address:{mode:'continuable'},parentAvailable:true}})});
  assert.equal(ui.factoryCalls.at(-1).input.phase,'active');
});

test('expanding candidates preserves the embedded conversation and can restore both columns',()=>{
  const ui=harness();ui.render();
  const candidateNode=ui.nodes().find(n=>typeof n.props.onToggleExpanded==='function');
  assert.ok(candidateNode,'candidates receive the expand action');
  candidateNode.props.onToggleExpanded();ui.render();
  assert.equal(ui.get('data-region','research').props.hidden,true);
  assert.ok(ui.nodes().some(n=>n.type==='native-conversation'));
  ui.nodes().find(n=>typeof n.props.onToggleExpanded==='function').props.onToggleExpanded();ui.render();
  assert.equal(ui.get('data-region','research').props.hidden,false);
});

test('split width is keyboard adjustable within usable limits',()=>{
  const ui=harness();ui.render();
  const event=key=>({key,preventDefault(){}});
  ui.get('role','separator').props.onKeyDown(event('End'));ui.render();
  assert.equal(ui.get('role','separator').props['aria-valuenow'],60);
  ui.get('role','separator').props.onKeyDown(event('ArrowRight'));ui.render();
  assert.equal(ui.get('role','separator').props['aria-valuenow'],60);
  ui.get('role','separator').props.onKeyDown(event('Home'));ui.render();
  assert.equal(ui.get('role','separator').props['aria-valuenow'],35);
});

test('old chats restore their page and split width while a new chat opens candidates',()=>{
  const ui=harness({blank:false,openState:'open'});ui.render();
  const tab=key=>ui.get('className','dsa-mobile-switch').children.find(n=>n.props.key===key);
  tab('candidates').props.onClick();ui.get('role','separator').props.onKeyDown({key:'End',preventDefault(){}});ui.render();
  assert.equal(tab('candidates').props['aria-pressed'],true);
  ui.render({sessionId:'new-chat',useSession:select=>select({blank:true,openState:'open'})});
  assert.equal(tab('candidates').props['aria-pressed'],true);assert.equal(ui.get('role','separator').props['aria-valuenow'],44);
  tab('chat').props.onClick();
  ui.render();assert.equal(tab('candidates').props['aria-pressed'],true);assert.equal(ui.get('role','separator').props['aria-valuenow'],60);
  ui.render({sessionId:'new-chat',useSession:select=>select({blank:false,openState:'open'})});
  assert.equal(tab('chat').props['aria-pressed'],true);
});

test('method shortcuts remain above the composer without a resource row below it',()=>{
  const ui=harness();
  assert.ok(ui.registrations.find(x=>x.options.name==='conversation.input.dock'));
  assert.ok(!ui.registrations.find(x=>x.options.name==='conversation.composer.dock'));
});

test('ordinary conversation docks render no selection UI or input subscriptions',()=>{
  const ui=harness();
  assert.deepEqual(ui.mount(ui.slot('conversation.input.dock')),[]);
  assert.deepEqual(ui.mount(ui.slot('conversation.composer.dock')),[]);
  assert.equal(ui.inputReads,0);
});

test('workbench keeps method shortcuts and omits resource links without leaking controls to another occurrence',()=>{
  const ui=harness(),workbench=ui.mount(ui.render()),text=ui.text(workbench);
  for(const label of ['选品工具','对标选品','选品方法'])assert.ok(text.includes(label),label+' remains available in the workbench');
  for(const label of ['词库','我的产品库','技能'])assert.ok(!text.includes(label),label+' is absent from the workbench');
  assert.equal(ui.inputReads,1);
  assert.deepEqual(ui.mount(ui.slot('conversation.input.dock')),[]);
  assert.deepEqual(ui.mount(ui.slot('conversation.composer.dock')),[]);
  assert.equal(ui.inputReads,1,'main conversation never mounts the workbench controls');
});
