/** Real isolated Web composition, actual ERP/Selection/Listing pages, and an offline scripted model. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';

const url=process.env.DSH_DATA_TEST_URL;
test('shared mock facts flow from the ERP page to native plugin Agents with counted independent refreshes', {skip:!url,timeout:120000}, async()=>{
  const require=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  const {chromium}=require('playwright');
  const browser=await chromium.launch({channel:process.env.DSH_PLATFORM_BROWSER_CHANNEL??'chrome'});
  const evidence={testData:true,checks:[],queryResults:[]};
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1000}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(url);
    const welcome=page.getByRole('button',{name:'继续',exact:true});
    await welcome.or(page.getByRole('treeitem',{name:/TEST DATA workspace/})).first().waitFor();
    if(await welcome.isVisible())await welcome.click();
    const selectPanel=name=>page.getByRole('navigation',{name:'当前平台',exact:true}).getByRole('button',{name,exact:true}).click();
    const scopedChat=async()=>{
      const workspace=page.getByRole('treeitem',{name:/TEST DATA workspace/}).first();await workspace.hover();
      await page.getByRole('button',{name:'在“TEST DATA workspace”中新建会话',exact:true}).click();
    };
    const send=async query=>{
      await page.locator('[role="textbox"][contenteditable="true"]').fill('TEST_QUERY '+JSON.stringify(query));
      const count=await page.locator('p').filter({hasText:/^TEST DATA RESULT/}).count();
      await page.getByRole('button',{name:'发送消息',exact:true}).click();
      await page.waitForFunction(count=>[...document.querySelectorAll('p')].filter(p=>p.textContent.startsWith('TEST DATA RESULT')).length>count,count);
      const text=await page.locator('p').filter({hasText:/^TEST DATA RESULT/}).last().innerText();
      const result=JSON.parse(text.replace(/^TEST DATA RESULT\s*/,''));evidence.queryResults.push(result);return result;
    };
    await selectPanel('跨境 ERP');
    await page.getByText('开发测试数据 · 重启后恢复固定样例，不连接外部接口',{exact:true}).waitFor();
    await page.getByRole('button',{name:'产品列表',exact:true}).click();
    await page.getByRole('button',{name:'TEST ONLY 保温杯 TEST-001',exact:true}).waitFor();
    await page.screenshot({path:new URL('../../../.artifacts/data-interconnect/erp-products.png',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1')});
    evidence.checks.push('Real ERP page renders the shared fixed product seed with a test marker');

    await selectPanel('选品工作台');await scopedChat();
    const query={action:'get',dataset:'product',purpose:'TEST: read selected material for the current task',fields:['name','material'],target:{id:'test-flask'}};
    const before=await send(query);assert.equal(before.records[0].fields.material.value,'不锈钢');
    assert.deepEqual(Object.keys(before.records[0].fields),['name','material']);
    const sessionId=await page.locator('.dsa-session-id').innerText();
    evidence.checks.push('Real Selection Session calls data_query and receives only chosen fields');

    await selectPanel('跨境 ERP');await page.getByRole('button',{name:'产品列表',exact:true}).click();
    await page.getByRole('button',{name:'TEST ONLY 保温杯 TEST-001',exact:true}).click();
    await page.getByRole('button',{name:'编辑产品',exact:true}).click();
    await page.getByRole('textbox',{name:'材质',exact:true}).fill('铜（集成验证）');
    await page.getByRole('button',{name:'保存产品',exact:true}).first().click();
    await page.getByText('已保存到本地',{exact:true}).waitFor();
    await selectPanel('选品工作台');assert.equal(await page.locator('.derp').count(),0);
    const after=await send({...query,fields:['material']});assert.equal(after.records[0].fields.material.value,'铜（集成验证）');
    assert.notEqual(before.records[0].ref.revision,after.records[0].ref.revision);
    evidence.checks.push('ERP edit invalidates read cache; Agent reads the new revision after the product page unmounts');
    await page.screenshot({path:new URL('../../../.artifacts/data-interconnect/selection-updated.png',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1')});

    const rpc=(method,payload)=>page.evaluate(async({method,payload})=>{
      const response=await fetch('/api/'+method,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'client-request',method,rpcId:crypto.randomUUID(),payload})});
      if(!response.ok)throw new Error('RPC HTTP '+response.status);return (await response.json()).result.value;
    },{method,payload});
    const read=payload=>rpc('local-data',{action:'query',sessionId,query:payload});
    const scoped={action:'get',dataset:'platform_listing',purpose:'TEST: current task listing only',fields:['price','inventory'],target:{id:'test-amazon-flask'}};
    const listing=await read(scoped);assert.equal(listing.records[0].fields.price.value,12);assert.equal(listing.records[0].fields.price.unit,'USD');
    const cross=await read({...scoped,scope:{platform:'tiktok',site:'US',storeId:'test-tiktok'}});assert.equal(cross.error.code,'FORBIDDEN');
    const other=await read({...scoped,scope:{storeId:'test-other'}});assert.equal(other.error.code,'FORBIDDEN');
    const missing=await read({...query,target:{id:'test-manual'},fields:['productDimensions']});assert.equal(missing.records[0].fields.productDimensions.state,'missing');
    const denied=await read({...query,fields:['cost']});assert.equal(denied.error.code,'FORBIDDEN');assert.ok(!denied.records);
    const stats=await rpc('local-data-development',{action:'statistics'});
    await Promise.all(Array.from({length:20},()=>read(query)));
    const afterReads=await rpc('local-data-development',{action:'statistics'});assert.equal(afterReads.acquisitions,stats.acquisitions);assert.ok(afterReads.sourceReads-stats.sourceReads<=1);
    const freshRequest={scope:{},after:'2026-10-18T00:00:00Z'};
    const updates=await Promise.all(Array.from({length:20},()=>rpc('local-data-development',{action:'refresh',sessionId,request:freshRequest})));
    assert.ok(updates.every(value=>value.status==='updated'||value.status==='current'));
    const final=await rpc('local-data-development',{action:'statistics'});
    assert.equal(final.refreshRequests-afterReads.refreshRequests,20);assert.equal(final.acquisitions-afterReads.acquisitions,1);
    assert.equal(final.updates.filter(row=>row.phase==='started').length,final.acquisitions);
    evidence.statistics={before:stats,afterReads,afterRefresh:final};
    evidence.checks.push('Live authenticated queries isolate platform/store/fields; 20 reads cause no acquisition and 20 compatible refreshes cause one logged acquisition');

    await page.getByRole('button',{name:'我的产品库',exact:true}).click();await page.getByRole('heading',{name:'首页',exact:true}).waitFor();
    evidence.checks.push('Selection product-library button opens the existing ERP panel through the shared Client service');
    await selectPanel('Listing 创作');await scopedChat();
    await page.locator('.la-product').filter({hasText:'TEST ONLY 保温杯'}).waitFor();
    await page.locator('.la-product').filter({hasText:'TEST ONLY 保温杯'}).getByRole('button',{name:'引用商品',exact:true}).click();
    await page.locator('.la-product').filter({hasText:'TEST ONLY 保温杯'}).getByRole('button',{name:'已引用',exact:true}).waitFor();
    evidence.checks.push('Existing Listing materials UI selects the same stable shared product without the retired product-library endpoint');
    await page.screenshot({path:new URL('../../../.artifacts/data-interconnect/listing-products.png',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1')});
    assert.deepEqual(errors,[]);evidence.browserErrors=errors;
  }finally{
    await writeFile(new URL('../../../.artifacts/data-interconnect/browser-evidence.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n');
    await browser.close();
  }
});
