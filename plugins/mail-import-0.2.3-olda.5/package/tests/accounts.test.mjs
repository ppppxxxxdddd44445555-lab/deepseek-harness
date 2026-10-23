import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {accountProvider,groupMailAccounts,preferredComposeAccount} from '../src/accounts.mjs';
import {accounts,stats} from './fixtures.mjs';
const req=createRequire(new URL('../../../../apps/web/package.json',import.meta.url));
const React=req('react');
const {renderToStaticMarkup}=req('react-dom/server');
test('provider grouping retains multiple accounts and custom domains without rewriting identities',()=>{
 const input=[accounts[2],accounts[0],accounts[3],accounts[1],{id:'enterprise',email:'shop@company.example',oauthProvider:'microsoft'},{id:'other',email:'owner@custom.example'}];
 const before=structuredClone(input);
 const groups=groupMailAccounts(input);
 assert.deepEqual(groups.map(group=>group.provider),['Outlook','Gmail','custom.example']);
 assert.deepEqual(groups[0].accounts.map(account=>account.id),['outlook-us','outlook-eu','enterprise']);
 assert.equal(accountProvider({email:'USER@HOTMAIL.COM'}),'Outlook');
 assert.deepEqual(input,before);
});
test('new mail uses the selected available account and falls back only when unavailable',()=>{
 assert.equal(preferredComposeAccount(accounts,'gmail-customer'),'gmail-customer');
 assert.equal(preferredComposeAccount(accounts,'removed'),'outlook-us');
});
test('account navigation output keeps folder ownership, zero-hit rules and accessible account actions',()=>{
 let plugin;
 const iconSource=readFileSync(new URL('../../../../packages/client/ui-primitives/src/icons/index.tsx',import.meta.url),'utf8');
 const primitives=new Proxy({Tooltip:({children})=>children},{get(target,key){
  if(key in target)return target[key];
  if(String(key).startsWith('Icon'))assert.ok(iconSource.includes('export const '+key+' '),'Missing host icon '+key);
  return ()=>null;
 }});
 const js=readFileSync(new URL('../lib/client.js',import.meta.url),'utf8').replace('return module.exports;','return {...module.exports, MailAccountTree, MailHeader};');
 vm.runInNewContext(js,{window:{__ModuleLoader__:{load:definition=>{plugin=definition.factory(name=>name==='react'?React:primitives);}}}});
 const html=renderToStaticMarkup(React.createElement(plugin.MailAccountTree,{accounts,stats,expanded:{'outlook-us':true},sel:{kind:'smart',acct:'outlook-us',sf:'orders'},t:key=>key,onToggle(){},onSelect(){},onMenu(){},onFolderMenu(){}}));
 const readable=html.replace(/<[^>]+>/g,'|').replace(/\|+/g,'|').replace(/&#x27;/g,"'");
 const expected=new URL('expected/accounts.txt',import.meta.url);
 if(process.env.UPDATE_MAIL_SNAPSHOTS==='1')writeFileSync(expected,readable+'\n');
 assert.equal(readable+'\n',readFileSync(expected,'utf8'));
 assert.match(html,/展开账号 customers@gmail.com/);
 assert.match(html,/账号操作 store-us@outlook.com/);
 assert.match(html,/订单通知/);
});
