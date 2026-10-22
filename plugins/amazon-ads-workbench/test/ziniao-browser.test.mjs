import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const root=new URL('../',import.meta.url),repo=new URL('../../',root);
const require=createRequire(new URL('node_modules/.pnpm/node_modules/package.json',repo));
const {chromium}=require('playwright');

test('Ziniao authorization keeps all workbench sections and places page reading inside connection settings',async t=>{
 const script=await build({stdin:{contents:`import React from 'react';import {createRoot} from 'react-dom/client';import {App} from './ui/entry.jsx';import {emptyData,createDemoData} from './core/demo.mjs';
 const data={...emptyData(),stores:[{id:'us',name:'Authorized US',site:'US'}]};let samples=false;const snapshot=()=>({mode:samples?'demo':'ziniao',connected:!samples,connection:{configured:true,testDataSwitch:true,testData:samples},data:samples?createDemoData():data});
 const info={activePanelId:'amazon-ads-workbench'};const panelInfo={subscribe:()=>()=>{},getSnapshot:()=>info};const assistant={close(){}};
 const rpc=async(action,args)=>{if(action==='testData'){samples=args.enabled;return {enabled:samples};}return action==='snapshot'?snapshot():{page:null};};
 createRoot(document.getElementById('app')).render(<App t={k=>k} rpc={rpc} assistant={assistant} panelInfo={panelInfo}/>);`,resolveDir:fileURLToPath(root),loader:'jsx'},bundle:true,write:false,platform:'browser',format:'iife',loader:{'.css':'text','.png':'dataurl'},nodePaths:[fileURLToPath(new URL('node_modules/.pnpm/node_modules',repo))]});
 const server=createServer((_req,res)=>{res.setHeader('content-type','text/html;charset=utf-8');res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#app{margin:0;height:100%}</style><div id="app"></div><script>'+script.outputFiles[0].text+'</script>');});
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise((resolve,reject)=>{server.closeAllConnections();server.close(e=>e?reject(e):resolve());}));
 const browser=await chromium.launch({headless:true,...(process.env.DSH_TEST_CHROME==='1'?{channel:'chrome'}:{})});t.after(()=>browser.close());
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
 await page.locator('[data-ads-root]').waitFor();await page.getByText('紫鸟店铺连接',{exact:true}).waitFor();
 const sections=JSON.parse(await readFile(new URL('./fixtures/ziniao-sections.expected.json',import.meta.url),'utf8'));
 assert.deepEqual(await page.locator('.ads-nav button').allTextContents(),sections);
 await page.getByRole('heading',{name:'广告结构',exact:true}).waitFor();
 for(const label of sections.filter(s=>s!=='授权与同步')){await page.locator('.ads-nav').getByRole('button',{name:label,exact:true}).click();await page.locator('.ads-main h1').filter({hasText:label}).waitFor();assert.equal(await page.locator('.ads-main').getByText('读取广告页面',{exact:true}).count(),0);}
 await page.locator('.ads-nav').getByRole('button',{name:'授权与同步',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'读取广告页面',exact:true}).waitFor();
 await page.getByRole('dialog').getByRole('button',{name:'载入测试数据',exact:true}).click();await page.getByText('示例数据',{exact:true}).first().waitFor();assert.equal(await page.locator('select[aria-label=店铺] option').count(),3);assert.deepEqual(await page.locator('.ads-nav button').allTextContents(),sections);await page.getByRole('button',{name:'返回紫鸟连接',exact:true}).click();await page.getByText('紫鸟店铺连接',{exact:true}).waitFor();
 await page.setViewportSize({width:390,height:844});assert.equal(await page.locator('.ads-nav button').count(),9);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
});
