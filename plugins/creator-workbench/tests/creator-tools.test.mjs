import test from 'node:test';
import assert from 'node:assert/strict';
import {createToolState,buildToolPrompt,CATEGORIES} from '../src/creator-tools.mjs';

test('product prompts require current shop products and include both requirement fields',()=>{
 const s=createToolState(0,{shopId:'shop',country:'英国'});
 assert.throws(()=>buildToolPrompt(s,[]),/选择/);
 s.productIds=['p1'];s.content='宠物测评';s.preference='自然口播';
 const text=buildToolPrompt(s,[{productId:'p1',shopId:'shop',name:'水杯',status:'active'}]);
 assert.match(text,/水杯/);assert.match(text,/宠物测评/);assert.match(text,/自然口播/);assert.match(text,/TikTok/);
 assert.throws(()=>buildToolPrompt(s,[{productId:'p1',shopId:'other',status:'active'}]),/重新选择/);
});
test('reference prompts validate identity and retain traits as editable instructions',()=>{
 const s=createToolState(1,{});assert.throws(()=>buildToolPrompt(s,[]),/参考达人/);
 s.reference='@creator';s.traits='受众与互动';assert.match(buildToolPrompt(s,[]),/@creator.*受众与互动/s);
});
test('both search modes include country, selected category paths and evidence requirements',()=>{
 const s=createToolState(2,{country:'英国'});s.categories=['pets-care'];s.keywords='宠物测评\n家居';
 let text=buildToolPrompt(s,[]);assert.match(text,/宠物.*护理/);assert.match(text,/宠物测评/);assert.match(text,/来源.*统计周期/s);assert.match(text,/缺失/);
 s.tab='conditions';s.direction='中小达人';s.followerMin='10000';s.followerMax='200000';
 text=buildToolPrompt(s,[]);assert.match(text,/10000.*200000/);assert.match(text,/中小达人/);assert.doesNotMatch(text,/关键词：宠物测评/);
 s.followerMax='100';assert.throws(()=>buildToolPrompt(s,[]),/最小值/);
 s.followerMax='200000';s.engagement='101';assert.throws(()=>buildToolPrompt(s,[]),/100/);
});
test('unlimited categories and empty output selection keep identity and missing-data instructions',()=>{
 const s=createToolState(2,{country:'美国'});s.outputs=[];
 const text=buildToolPrompt(s,[]);assert.match(text,/不限/);assert.match(text,/账号.*主页/);assert.match(text,/缺失/);
 assert.ok(CATEGORIES.some(n=>n.children?.length));
 s.country='';assert.throws(()=>buildToolPrompt(s,[]),/国家/);
});
