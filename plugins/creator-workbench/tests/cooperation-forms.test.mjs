import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import * as forms from '../src/cooperation-forms.mjs';

const db={shops:[{id:'us',name:'美国店'},{id:'uk',name:'英国店'}],creators:[{id:'c1',handle:'@one'},{id:'c2',handle:'@two'}],products:[{id:'p1',name:'水杯',managedShopIds:['us']},{id:'p2',name:'宠物碗',managedShopIds:['uk']}]};
test('detail cooperation binds the current creator and store and only offers store products',()=>{
 const d=new JSDOM(forms.renderNewCooperation(db,{shopId:'us',creatorId:'c2'})).window.document;
 assert.equal(d.querySelector('[name="creator"]').type,'hidden');assert.equal(d.querySelector('[name="creator"]').value,'c2');
 assert.equal(d.querySelector('[name="managedShop"]').type,'hidden');assert.match(d.body.textContent,/@two/);
 assert.deepEqual([...d.querySelector('[name="product"]').options].map(x=>x.value),['p1']);
});
test('generic cooperation still offers a creator selector',()=>{
 const d=new JSDOM(forms.renderNewCooperation(db,{shopId:'us'})).window.document;
 assert.equal(d.querySelector('[name="creator"]').tagName,'SELECT');
});
