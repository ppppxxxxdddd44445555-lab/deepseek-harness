/** Browser-owned fixtures verify field identity and submit behavior without reaching Amazon. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {storeAdsPageScript} from '../src/host/store-ads-page.mjs';
import {storePageScript} from '../src/host/store-page.mjs';
import {requireDependency} from '../scripts/dependencies.mjs';

test('recognized Amazon forms recheck identity and submit only the confirmed field',{skip:process.env.DSH_ERP_BROWSER!=='1'},async()=>{
 const {chromium}=requireDependency('playwright');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage();
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Edit SKU A</title><h1>SKU A</h1><form><label for="price">Price</label><input id="price" value="20"><input type="hidden" value="csrf-fixture"><button type="button" onclick="window.saved=(window.saved||0)+1">Save</button></form>'}));
  await page.goto('https://sellercentral.amazon.com/edit?sku=A');
  const inspection=JSON.parse(await page.evaluate(storePageScript()));
  assert.equal(inspection.fields.length,1);assert.equal(inspection.fields[0].kind,'price');
  const change={url:inspection.url,title:inspection.title,field:inspection.fields[0],value:'25'};
  assert.equal(await page.evaluate('window.saved||0'),0);
  await page.locator('#price').fill('21');
  assert.equal(JSON.parse(await page.evaluate(storePageScript(change))).status,'changed');
  assert.equal(await page.evaluate('window.saved||0'),0);
  await page.locator('#price').fill('20');
  assert.equal(JSON.parse(await page.evaluate(storePageScript(change))).status,'submitted');
  assert.equal(await page.locator('#price').inputValue(),'25');assert.equal(await page.evaluate('window.saved'),1);
  await page.setContent('<h1>Ambiguous</h1><label for="price">Price</label><input id="price" value="20"><button>Save</button><button>Save</button>');
  assert.equal(JSON.parse(await page.evaluate(storePageScript())).fields.length,0);
  await page.setContent('<h1>No aria label</h1><input value="other"><button>Save</button>');
  assert.equal(JSON.parse(await page.evaluate(storePageScript())).fields.length,0);
  await page.setContent('<h1>SKU A</h1><form><label for="title">Product title</label><input id="title" value="Original title"><label><input type="checkbox" id="extra">Extra setting</label><button type="button" onclick="window.saved=(window.saved||0)+1">Save</button></form>');
  const titlePage=JSON.parse(await page.evaluate(storePageScript()));assert.equal(titlePage.fields[0].kind,'title');
  await page.locator('#extra').check();
  assert.equal(JSON.parse(await page.evaluate(storePageScript({url:titlePage.url,title:titlePage.title,field:titlePage.fields[0],value:'New title'}))).status,'dirty');
 } finally {await browser.close();}
});

test('advertising forms allow budgets, bids and reversible status options only',{skip:process.env.DSH_ERP_BROWSER!=='1'},async()=>{
 const {chromium}=requireDependency('playwright');const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage();await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<title>Campaign A</title><form><h1>Campaign A</h1><label for="budget">Daily budget</label><input id="budget" value="10"><label for="bid">Default bid</label><input id="bid" value="1"><label for="status">Status</label><select id="status"><option value="ENABLED" selected>Enabled</option><option value="PAUSED">Paused</option><option value="ARCHIVED">Archived</option></select><button type="button">Save</button></form>'}));
  await page.goto('https://advertising.amazon.com/campaigns/A');
  const result=JSON.parse(await page.evaluate(storePageScript()));
  assert.deepEqual(result.fields.map(f=>f.kind),['budget','bid','status']);
  assert.deepEqual(result.fields[2].options.map(o=>o.value),['ENABLED','PAUSED']);
 } finally {await browser.close();}
});


test('advertising reads include visible tables and never submit page controls',{skip:process.env.DSH_ERP_BROWSER!=='1'},async()=>{
 const {chromium}=requireDependency('playwright');const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<title>Campaigns</title><table><tr><th>Campaign</th><th>Spend</th></tr><tr><td>Live A</td><td>$12</td></tr><tr hidden><td>Hidden</td></tr></table><button onclick="window.saved=true">Save</button>'}));
  await page.goto('https://advertising.amazon.com/cm/campaigns');
  const value=JSON.parse(await page.evaluate(storeAdsPageScript(1000)));assert.equal(value.status,'ready');assert.deepEqual(value.tables[0],[['Campaign','Spend'],['Live A','$12']]);assert.equal(await page.evaluate('window.saved'),undefined);
  const limited=JSON.parse(await page.evaluate(storeAdsPageScript(10)));assert.equal(limited.truncated,true);
  await page.goto('https://sellercentral.amazon.com/home');assert.equal(JSON.parse(await page.evaluate(storeAdsPageScript(1000))).status,'unsupported');
  await page.goto('https://advertising.amazon.com/ap/signin');assert.equal(JSON.parse(await page.evaluate(storeAdsPageScript(1000))).status,'login');
 }finally{await browser.close();}
});
