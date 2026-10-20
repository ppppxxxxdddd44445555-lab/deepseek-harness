// Isolated browser regressions: real ERP components/service, no user profile or external APIs.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {importDependency,requireDependency,nodePaths} from './dependencies.mjs';
import {createService} from '../src/host/service.mjs';
import {emptyBusiness} from '../src/host/business.mjs';
const {build}=await importDependency('esbuild');
const {chromium}=requireDependency('playwright');
const root=fileURLToPath(new URL('../../../',import.meta.url));
const bundle=await build({entryPoints:[fileURLToPath(new URL('../tests/ui-fixture.jsx',import.meta.url))],bundle:true,write:false,format:'iife',platform:'browser',nodePaths,loader:{'.css':'text'}});
let service,rejectNext=false,delayNext=0,initialReadFailure=false;
function reset(revision=30){
 service?.dispose();const business=emptyBusiness();business.revision=revision;
 business.products=[{id:'p',sku:'TEST-001',name:'测试商品'}];
 business.warehouses=[{id:'w',name:'测试仓库',type:'local',status:'启用'}];
 business.suppliers=[{id:'su',name:'测试供应商'}];business.purchases=[{id:'po',number:'TEST-PO',supplierId:'su',warehouseId:'w',status:'待到货',items:[{sku:'TEST-001',quantity:10,price:1}],arrived:0,paid:0,receipts:[],payments:[]}];
 business.stocks=[{id:'stock',warehouseId:'w',sku:'TEST-001',quantity:20,locked:0}];
 business.calendarEvents=[{id:'calendar',title:'回归测试提醒',date:'2020-01-01',remindDate:'2020-01-01',completed:false}];
 const values={business,cache:{schemaVersion:1,revision:0,stores:{}}};
 const tables=Object.fromEntries(['business','cache','settings'].map(k=>[k,{get:()=>structuredClone(values[k]),put:async(_key,v)=>{values[k]=structuredClone(v);}}]));
 service=createService({tables,collectorFactory:()=>{throw Error('No external connectors');}});
}
reset();
const server=createServer(async(req,res)=>{try{
 if(req.url==='/fixture.js'){res.setHeader('content-type','text/javascript');res.end(bundle.outputFiles[0].text);return;}
 if(req.url==='/rpc'){let body='';for await(const chunk of req)body+=chunk;const {method,payload}=JSON.parse(body);let result;try{if(method==='read'&&initialReadFailure){initialReadFailure=false;await new Promise(r=>setTimeout(r,150));throw Error('测试首次读取失败');}if(method==='mutate'&&rejectNext){rejectNext=false;throw Error('测试保存失败');}const value=await service.dispatch(method,payload);const delay=delayNext;delayNext=0;if(delay)await new Promise(r=>setTimeout(r,delay));result={ok:true,value};}catch(e){result={ok:false,error:{code:e.code,message:e.message,details:e.details}};}res.setHeader('content-type','application/json');res.end(JSON.stringify(result));return;}
 res.setHeader('content-type','text/html;charset=utf-8');res.end('<!doctype html><body><script src="/fixture.js"></script></body>');
 }catch(e){res.statusCode=500;res.end(e.message);}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.DSH_CHROME_PATH||resolve(root,'.artifacts/playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe')});
const failures=[];
const cases={
 async initialRead(page){await page.waitForFunction(()=>window.erpTest);await nav(page,{module:'products',route:'brands'});await page.waitForFunction(()=>document.querySelector('.derp')?.getAttribute('aria-busy')==='false');assert.equal(await page.locator('.derp-global-error').count(),0);},
 async menu(page){await nav(page,{module:'products',route:'products'});const menu=page.locator('details.derp-product-more');await menu.locator('summary').click();await page.getByRole('heading',{name:'产品列表',exact:true}).click();assert.equal(await menu.evaluate(e=>e.open),false);},
 async brand(page){await nav(page,{module:'products',route:'brand-new'});await page.getByLabel('品牌名称',{exact:true}).fill('保存后返回列表');await page.getByRole('button',{name:'保存品牌',exact:true}).click();await idle(page);assert.equal(await page.evaluate(()=>window.erpTest.ui().target.route),'brands');assert.ok(await page.getByText('保存后返回列表',{exact:true}).count());},
 async reminder(page){await page.reload();await idle(page);assert.equal(await page.getByRole('dialog',{name:'业务日历提醒'}).count(),0);},
 async location(page){await nav(page,{module:'warehouse',route:'locations',scope:'local'});await page.getByRole('button',{name:'新增仓位',exact:true}).click();assert.match(await page.getByLabel('仓位编码',{exact:true}).getAttribute('placeholder'),/自定义/);await page.getByLabel('所属仓库',{exact:true}).selectOption('w');await page.getByLabel('仓位名称',{exact:true}).fill('一号位');await page.getByLabel('仓位编码',{exact:true}).fill('A-01-01');await page.getByRole('button',{name:'保存仓位',exact:true}).click();await idle(page);assert.ok(await page.getByText('A-01-01',{exact:true}).count());},
 async versions(page){
  for(const [kind,title] of Object.entries({outbound:'出库单',inbound:'入库单',stocktake:'盘点单',receipts:'收货单'})){
   await nav(page,{module:'warehouse',route:kind,scope:'local'});await page.getByRole('button',{name:'新增'+title,exact:true}).click();
   await page.getByLabel('作业单号',{exact:true}).fill('KEEP-'+kind);await page.getByLabel('作业仓库',{exact:true}).selectOption('w');await page.getByLabel('作业 SKU',{exact:true}).selectOption('TEST-001');
   if(kind==='receipts')await page.getByLabel('关联采购单',{exact:true}).selectOption('po');if(kind==='stocktake')await page.getByLabel('实盘数量',{exact:true}).fill('1');
   reset(0);await page.getByRole('button',{name:'保存待提交单据',exact:true}).click();await idle(page);assert.ok(await page.locator('.derp-global-error').count());
   await page.getByRole('button',{name:'读取最新版本后重试',exact:true}).click();await idle(page);assert.equal(await page.evaluate(()=>window.erpTest.snapshot().business.revision),0);assert.equal(await page.getByLabel('作业单号',{exact:true}).inputValue(),'KEEP-'+kind);
   await page.getByRole('button',{name:'保存待提交单据',exact:true}).click();await idle(page);assert.equal(await page.locator('.derp-global-error').count(),0);assert.equal(await page.evaluate(()=>window.erpTest.ui().target.route),kind+'-detail');
   for(const name of [kind==='stocktake'?'开始盘点':kind==='receipts'?'提交审批':'提交单据',kind==='stocktake'?'确认盘点差异':kind==='receipts'?'审批通过并确认收货':kind==='outbound'?'确认出库':'确认入库']){
    await page.getByRole('button',{name,exact:true}).click();await page.getByRole('button',{name:'确认作业操作',exact:true}).click();await idle(page);assert.equal(await page.getByRole('dialog',{name:'确认作业操作'}).count(),0);assert.equal(await page.locator('.derp-global-error').count(),0);
   }
  }
 },
 async localNotices(page){await nav(page,{module:'products',route:'product-new'});await page.getByLabel('上传产品图片',{exact:true}).setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('bad')});await page.getByRole('alert').waitFor();await nav(page,{module:'products',route:'product-variants'});assert.equal(await page.getByRole('alert').count(),0);},
 async notices(page){await nav(page,{module:'products',route:'brand-new'});await page.getByLabel('品牌名称',{exact:true}).fill('错误测试');rejectNext=true;await page.getByRole('button',{name:'保存品牌',exact:true}).click();await idle(page);assert.ok(await page.locator('.derp-global-error').count());await nav(page,{module:'home',route:'home'});assert.equal(await page.locator('.derp-global-error').count(),0);await nav(page,{module:'products',route:'brand-new'});delayNext=150;await page.getByRole('button',{name:'保存品牌',exact:true}).click();await nav(page,{module:'home',route:'home'});await idle(page);assert.equal(await page.locator('.derp-notice').count(),0);assert.equal(await page.evaluate(()=>window.erpTest.ui().target.route),'home');},
};
async function idle(page){await page.waitForFunction(()=>window.erpTest?.snapshot().business.products&&document.querySelector('.derp')?.getAttribute('aria-busy')==='false');}
async function nav(page,target){await page.evaluate(t=>window.erpTest.navigate(t),target);await page.waitForFunction(t=>window.erpTest.ui().target.route===t.route,target);}
try{for(const [name,run]of Object.entries(cases)){if(process.argv[2]&&process.argv[2]!==name)continue;reset();rejectNext=false;delayNext=0;const context=await browser.newContext();const page=await context.newPage();page.setDefaultTimeout(5000);try{initialReadFailure=name==='initialRead';await page.goto(`http://127.0.0.1:${server.address().port}`);if(name==='initialRead'){await run(page);console.log('PASS '+name);continue;}await idle(page);await page.getByRole('button',{name:'知道了',exact:true}).click();await run(page);console.log('PASS '+name);}catch(e){failures.push(name);console.error('FAIL '+name+': '+e.message);}finally{await context.close();}}}finally{await browser.close();await new Promise(r=>server.close(r));service.dispose();}
if(failures.length)process.exitCode=1;
