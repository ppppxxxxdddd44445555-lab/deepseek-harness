import {createViewMemory} from '../src/view-memory.js';
import test from 'node:test';
import assert from 'node:assert/strict';
const {createClient}=await import('../src/client.js').catch(()=>({}));
function harness(){
  const registrations=[],types=[],dicts=[],cleanups=[];
  const ctx={
    locale:{register:(name,d)=>{dicts.push(name);return()=>dicts.splice(dicts.indexOf(name),1);},bind:()=>s=>s},
    slots:{register:(options,component)=>{registrations.push({options,component});return()=>registrations.splice(registrations.findIndex(x=>x.options===options),1);},inject:(_name,fn)=>fn()},
    sidebarRightTabs:{register:type=>{types.push(type);return()=>types.pop();}},
    effect:fn=>{const dispose=fn();if(typeof dispose==='function')cleanups.push(dispose);return dispose;},
    uiWorkspace:{registerConversationPanel:()=>()=>{}},connection:{rpc:{call:async()=>({ok:true,value:{}})}},sidebarRight:{openTab(){}},layout:{selectPanel(){}},
  };
  const React={createElement:()=>({}),createContext:defaultValue=>({defaultValue,Provider:{}})};
  const plugin=createClient(React,{createViewMemory,createCandidatesPanel:()=>()=>null,createMethodsUI(){},createDraftGate(){},rootLocale:{zh:{},en:{}},methodsLocale:{zh:{},en:{}},candidatesLocale:{zh:{},en:{}},css:''});
  plugin.apply(ctx);
  return{ctx,plugin,registrations,types,dicts,dispose(){cleanups.reverse().forEach(fn=>fn());}};
}
test('registers native candidate tab and session-scoped composer entry',()=>{
  assert.equal(typeof createClient,'function');
  const s=harness();
  assert.ok(s.registrations.some(x=>x.options.name==='conversation.input.dock'));
  assert.ok(!s.registrations.some(x=>x.options.name==='conversation.composer.dock'));
  assert.ok(s.registrations.some(x=>x.options.name==='sidebar.right.pane.tab'&&x.options.key==='@local/dsh-selection-agent'));
  assert.equal(s.types[0].kind,'selection-agent');
  assert.ok(s.plugin.inject.includes('sidebarRightTabs'));
});
test('panel entry main key agrees with sidebar id and declares session child',()=>{
  const s=harness(),main=s.registrations.find(x=>x.options.name==='main');
  assert.equal(main.options.key,'@local/dsh-selection-agent');
  assert.equal(main.options.children['selection-agent.page'].scope,'session-maybe');
  assert.equal(s.registrations.find(x=>x.options.name==='sidebar.panellist').options.id,main.options.key);
});
test('plugin effect cleanup removes all registrations and dictionaries',()=>{
  const s=harness();s.dispose();
  assert.equal(s.registrations.length,0);assert.equal(s.types.length,0);assert.equal(s.dicts.length,0);
});
