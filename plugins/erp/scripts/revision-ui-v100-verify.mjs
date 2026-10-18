import {createRevisionFixture} from '../tests/fixtures/revision-ui.mjs';
// Offline native React QA. Uses the real ERP service, no Amazon account or DSH profile.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {importDependency,requireDependency,nodePaths} from './dependencies.mjs';
const {build}=await importDependency('esbuild');
const {chromium}=requireDependency('playwright');
import {createService} from '../src/host/service.mjs';
import {parseImport} from '../src/host/import.mjs';
import {calculateEstimate} from '../src/shared/calculate.mjs';
import {routes} from '../src/client/routes.mjs';
const result=await build({entryPoints:['tests/ui-fixture.jsx'],bundle:true,write:false,format:'iife',platform:'browser',nodePaths,loader:{'.css':'text'},charset:'utf8'});
const dir=await mkdtemp(join(tmpdir(),'dsh-erp-ui-'));
function table(name){let data={};const path=join(dir,name+'.json');return {get:k=>data[k],async load(){try{data=JSON.parse(await readFile(path,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}},async put(k,v){const next={...data,[k]:structuredClone(v)};await writeFile(path,JSON.stringify(next));data=next;}};}
let tables={business:table('business'),cache:table('cache'),settings:table('settings'),images:table('images')};
const unavailable=()=>({doctor:async()=>({ready:false,code:'NOT_READY',message:'离线测试：未连接真实店铺',checks:[]}),stores:async()=>[],collect:async()=>{const e=Error('离线测试拒绝真实采集');e.code='NOT_READY';throw e;}});
const makeService=()=>createService({tables,collectorFactory:unavailable,parseImport,calculator:calculateEstimate});
let service=makeService();const rpcLog=[],checks=[],errors=[],external=[];
const server=createServer(async(req,res)=>{try{
 if(req.url==='/fixture.js'){res.setHeader('content-type','application/javascript; charset=utf-8');res.end(result.outputFiles[0].text);return;}
 if(req.method==='POST'&&req.url==='/rpc'){let source='';for await(const chunk of req)source+=chunk;const {method,payload}=JSON.parse(source);rpcLog.push({method,payload});try{const value=await service.dispatch(method,payload);res.setHeader('content-type','application/json');res.end(JSON.stringify({ok:true,value}));}catch(e){res.setHeader('content-type','application/json');res.end(JSON.stringify({ok:false,error:{code:e.code,message:e.message,details:e.details||{}}}));}return;}
 res.setHeader('content-type','text/html; charset=utf-8');res.end('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>ERP 原生组件离线验收</title></head><body><script src="/fixture.js"></script></body></html>');
 }catch(e){res.statusCode=500;res.end(e.message);}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.DSH_CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1586,height:992},colorScheme:'light'});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(!r.url().startsWith(origin))external.push(r.url());});
const snap=()=>page.evaluate(()=>window.erpTest.snapshot());
async function idle(){await page.waitForFunction(()=>document.querySelector('.derp')?.getAttribute('aria-busy')==='false');}
async function navigate(target){await page.evaluate(t=>window.erpTest.navigate(t),target);await page.waitForFunction(t=>window.erpTest.ui().target.route===t.route&&window.erpTest.ui().target.module===t.module,target);await idle();}
async function mutate(operation){const {business,settings}=await service.dispatch('read');return service.dispatch('mutate',{operation,expectedRevision:business.revision,expectedSettingsRevision:settings.revision,requestId:crypto.randomUUID()});}
const input=(label)=>page.getByLabel(label,{exact:true});
const button=(name)=>page.getByRole('button',{name,exact:true}).first();
async function checkpoint(name,fn){await fn();checks.push(name);console.log(`PASS ${name}`);}
await mkdir('verification/screenshots',{recursive:true});

try{
 const fixture=createRevisionFixture();for(const key of ['business','cache','settings'])await tables[key].put('main',fixture[key]);
 await page.goto(origin);await idle();const reminder=page.getByRole('dialog',{name:'业务日历提醒',exact:true});await reminder.waitFor();await button('知道了').click();
 await checkpoint('商品搜索多选跨页添加',async()=>{await navigate({module:'procurement',route:'purchase-new'});await input('采购单号').fill('TEST-UI-PO');await input('供应商').selectOption('TEST-SUP-1');await input('采购仓库').selectOption('TEST-LOCAL');await input('采购员').fill('模拟界面采购');await input('预计到货日期').fill(new Date().toISOString().slice(0,10));await button('批量选择采购商品').click();await button('勾选当前页').click();await page.getByRole('dialog',{name:'批量选择采购商品',exact:true}).getByRole('button',{name:'下一页',exact:true}).click();assert.ok(await input('选择商品 TEST-SKU-021').count());await input('选择商品 TEST-SKU-021').check();await input('搜索商品名称 / SKU / 条码').fill('TEST-SKU-022');await input('选择商品 TEST-SKU-022').check();await input('所选商品采购数量').fill('3');await page.getByRole('button',{name:/^添加所选商品/}).click();assert.equal(await page.getByRole('table',{name:'采购商品编辑',exact:true}).count(),1);await button('生成采购单').click();await idle();const p=(await snap()).business.purchases.find(p=>p.number==='TEST-UI-PO');assert.equal(p.items.length,22);assert.ok(p.items.every(i=>i.quantity===3));});
 await checkpoint('已完成采购批量作废保留付款和库存',async()=>{await navigate({module:'procurement',route:'purchases'});await page.getByRole('button',{name:/^已完成 \d+$/}).click();const before=await snap();for(const id of ['TEST-PO-5','TEST-PO-6'])await page.getByRole('table',{name:'采购单列表',exact:true}).getByRole('row').filter({hasText:id}).getByRole('checkbox').check();await button('批量作废').click();await button('确认采购操作').click();await idle();const after=await snap();for(const id of ['TEST-PO-5','TEST-PO-6']){const p=after.business.purchases.find(p=>p.id===id),old=before.business.purchases.find(p=>p.id===id);assert.equal(p.status,'已作废');assert.deepEqual(p.payments,old.payments);assert.equal(p.arrived,old.arrived);}assert.deepEqual(after.business.stocks,before.business.stocks);});
 for(const kind of ['outbound','inbound','stocktake','receipts'])await checkpoint(kind+'单笔作废直接确认',async()=>{await navigate({module:'warehouse',route:kind,scope:'local'});const before=await snap(),id='TEST-'+kind.toUpperCase()+'-3',row=page.getByRole('table',{name:{outbound:'出库单列表',inbound:'入库单列表',stocktake:'盘点单列表',receipts:'收货单列表'}[kind],exact:true}).getByRole('row').filter({hasText:id});await row.getByRole('button',{name:'作废单据',exact:true}).click();assert.equal(await input('作业操作').count(),0);await button('确认作业操作').click();await idle();const after=await snap();assert.equal(after.business.movements.find(m=>m.id===id).status,'已作废');assert.deepEqual(after.business.stocks,before.business.stocks);assert.deepEqual(after.business.ledger,before.business.ledger);});
 await checkpoint('日历事项日期编辑与完成',async()=>{await navigate({module:'home',route:'home'});await button('新增日历事项').click();await input('事项名称').fill('模拟界面日历事项');await input('事项内容').fill('日期提醒测试');await button('保存事项').click();await idle();assert.ok((await snap()).business.calendarEvents.some(e=>e.title==='模拟界面日历事项'));await page.getByRole('button',{name:/模拟界面日历事项/}).click();await page.getByRole('checkbox',{name:'已完成',exact:true}).check();await button('保存事项').click();await idle();assert.ok((await snap()).business.calendarEvents.find(e=>e.title==='模拟界面日历事项').completed);});
 await checkpoint('物流分组表单及方数模式',async()=>{await navigate({module:'logistics',route:'channels'});await button('添加物流渠道').click();await input('代码').fill('TEST-UI-CH');await input('渠道名称').fill('模拟界面方数渠道');await input('物流商').selectOption('TEST-CAR');await input('派送方式').fill('卡派');await input('目的国').fill('美国');await input('计费方式').selectOption('volume');assert.equal(await input('材积系数').count(),0);await input('每 m³ 费率').fill('950');await button('保存资料').click();await idle();assert.ok((await snap()).business.channels.some(c=>c.code==='TEST-UI-CH'&&c.perCbmRate===950));await button('添加物流渠道').click();await input('渠道名称').fill('未保存内容');await button('关闭物流资料').click();await page.getByRole('alertdialog',{name:'放弃未保存的物流资料'}).waitFor();await button('放弃修改并关闭').click();await page.screenshot({path:'verification/screenshots/logistics-v100.png'});});
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await writeFile('verification/revision-ui-v100-results.json',JSON.stringify({version:'1.0.0',checks,errors,externalRequests:external,surface:'Isolated browser fixture, not installed DSH'},null,2));console.log('PASS revision browser flows:',checks.length);
}finally{service.dispose();await browser.close();await new Promise(r=>server.close(r));}
