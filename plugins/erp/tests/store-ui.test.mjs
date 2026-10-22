/** The settings form clears secrets and gates real service confirmation with a user checkbox. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createStoreManager} from '../src/host/store-manager.mjs';
import {importDependency,requireDependency,nodePaths} from '../scripts/dependencies.mjs';

test('settings connect, query and require a separate explicit confirmation at narrow widths',{skip:process.env.DSH_ERP_BROWSER!=='1'},async()=>{
 const {build}=await importDependency('esbuild');
 const expected=JSON.parse(await readFile(new URL('./fixtures/store-management.expected.json',import.meta.url),'utf8'));
 const built=await build({entryPoints:[fileURLToPath(new URL('./store-ui-fixture.jsx',import.meta.url))],bundle:true,write:false,format:'iife',platform:'browser',loader:{'.css':'text'},nodePaths,logLevel:'silent'});
 let record,submissions=0,connected,approved=false;const journal=[];
 const identity={profile:'fixture',companyId:'company',userId:'user'};let cliInvoke;
 const cli={account:async()=>identity,invoke:(tool,args)=>cliInvoke(tool,args,'fixture-key'),start:async()=>({id:'auth-1',state:'pending',url:'https://open.ziniao.com/memberAuth?cliRequestId=12345678-1234-1234-1234-123456789abc&from=cli',pollMs:50}),poll:async()=>({id:'auth-1',state:approved?'authorized':'pending',pollMs:50}),authorized:async()=>identity,cancel:async()=>({id:'auth-1',state:'cancelled'}),dispose:async()=>{}};
 const manager=createStoreManager({cli,credentialKey:'local-dsh-erp/ziniao',credentials:{readRecord:async()=>record,modifyRecord:async(_,fn)=>record=await fn(record),deleteRecord:async()=>{record=undefined;}},journal:{read:async()=>journal,write:async receipt=>{const i=journal.findIndex(r=>r.id===receipt.id);if(i>=0)journal[i]=receipt;else journal.push(receipt);}},config:{baseUrl:'http://127.0.0.1:9481',timeoutMs:1000,maxStores:100,maxPageChars:20000,proposalTtlMs:60000},transport:cliInvoke=async(tool,args,key)=>{
  assert.equal(key,'fixture-key');
  if(tool==='list_stores')return {items:[{storeId:'shop-1',storeName:'Example US',platformName:'亚马逊-美国'}],total:1};
  if(tool==='execute_script'&&args.script.includes('OLDA_APPLY_CONFIRMED')){submissions++;return {status:'submitted'};}
  if(tool==='execute_script')return {status:'ready',targetId:'target-1',url:'https://sellercentral.amazon.com/edit?sku=A',title:'Edit A',text:'SKU A',fields:[{id:'price:0',kind:'price',label:'Price',value:'20',context:'SKU A',signature:'fixture'}]};
  return {storeId:'shop-1'};
 }});
 const server=createServer(async(req,res)=>{
  if(req.url==='/app.js'){res.setHeader('content-type','text/javascript; charset=utf-8');res.end(built.outputFiles[0].text);return;}
  if(req.url==='/store'){
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   try{const request=JSON.parse(Buffer.concat(chunks).toString());const value=await manager.dispatch(request);if(request.action==='connect'||request.action==='connect-cli')connected=value;res.end(JSON.stringify({ok:true,value}));}catch(error){res.end(JSON.stringify({ok:false,code:error.code}));}return;
  }
  res.setHeader('content-type','text/html');res.end('<!doctype html><style>:root{--dsw-alias-label-primary:#182028;--dsw-alias-label-secondary:#52606e;--dsw-alias-bg-layer-1:#fff;--dsw-alias-border-l1:#ddd;--dsw-alias-border-l2:#bbb;--dsw-alias-brand-primary:#1765ff;--dsw-font-family:Arial;--dsw-radius-sm:6px}body{margin:0}</style><div id="root"></div><script src="/app.js"></script>');
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const {chromium}=requireDependency('playwright');let browser;
 try {
  browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.getByText(expected.initialState,{exact:true}).waitFor();
  assert.deepEqual(await page.getByRole('heading').allTextContents(),expected.headings);
  assert.deepEqual(await page.getByRole('button').allTextContents(),expected.buttons);
  await page.getByRole('button',{name:'首次授权 / 更换账号'}).click();
  const link=page.getByRole('link',{name:'打开紫鸟官方授权页'});await link.waitFor();assert.ok((await link.getAttribute('href')).startsWith('https://open.ziniao.com/memberAuth?'));
  await page.getByRole('button',{name:'取消授权'}).click();await link.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'连接已授权账号'}).click();
  await page.getByText('连接已验证并保存。',{exact:true}).waitFor();assert.equal(record.kind,'grant');assert.equal(record.payload.profile,'fixture');
  assert.equal(connected.stores[0].platform,'亚马逊-美国');
  assert.deepEqual(await page.locator('#olda-store-select option').evaluateAll(options=>options.map(o=>({value:o.value,text:o.textContent}))),[{value:'',text:'请选择店铺'},{value:'shop-1',text:'Example US · shop-1'}]);
  await page.getByLabel('选择亚马逊店铺',{exact:true}).selectOption('shop-1');await page.getByRole('button',{name:'读取当前页面'}).click();
  await page.getByLabel('选择字段',{exact:true}).selectOption('price:0');await page.getByLabel('新值',{exact:true}).fill('25');await page.getByRole('button',{name:'预览修改'}).click();
  const confirmation=page.getByRole('region',{name:'确认这项修改'});await confirmation.waitFor();
  assert.equal(await page.getByRole('button',{name:'确认提交到亚马逊'}).isDisabled(),true);assert.equal(submissions,0);
  await page.getByLabel('我已核对店铺、对象、字段和新值，同意提交修改',{exact:true}).check();await page.getByRole('button',{name:'确认提交到亚马逊'}).click();
  await page.getByText(expected.submittedNotice,{exact:true}).first().waitFor();assert.equal(submissions,1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.reload();await page.getByRole('heading',{name:'最近修改回执'}).waitFor();await page.getByText('20 → 25',{exact:true}).waitFor();assert.equal(submissions,1);
  await page.getByRole('button',{name:'移除连接',exact:true}).click();await page.getByRole('button',{name:'确认移除连接',exact:true}).click();await page.getByText('尚未连接',{exact:true}).waitFor();
  approved=true;await page.getByRole('button',{name:'首次授权 / 更换账号'}).click();await page.getByText('连接已验证并保存。',{exact:true}).waitFor();assert.equal(record.kind,'grant');
  await page.getByText('高级连接：手动输入 API Key',{exact:true}).click();await page.getByLabel('紫鸟 API Key',{exact:true}).fill('fixture-key');await page.getByRole('button',{name:'连接并保存',exact:true}).click();
  await page.getByText('已保存连接 · API Key 连接',{exact:true}).waitFor();assert.equal(await page.getByLabel('紫鸟 API Key',{exact:true}).inputValue(),'');assert.equal(record.kind,'api-key');assert.equal(submissions,1);

 } finally {if(browser)await browser.close();await manager.dispose();await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}
});
