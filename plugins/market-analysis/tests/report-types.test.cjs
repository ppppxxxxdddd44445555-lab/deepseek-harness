const {test}=require('node:test');
const assert=require('node:assert/strict');
const Core=require('../src/core.cjs');
const Protocol=require('../src/report-projection.cjs');

test('report protocol requests coverage appropriate to each research type',()=>{
 for(const type of ['reviews','compliance','keywords']){
  const prompt=Protocol.buildNativeReportPrompt({prompt:Core.buildPrompt({type,query:'cup'}),brief:Core.createBrief({type,query:'cup'}),analysisId:'a'});
  assert.ok(!prompt.includes('分别记录卡位数、去重商品数、父变体分组数'),type);
  assert.ok(!prompt.includes('可选 sales 只在取得原始观测后填写'),type);
 }
});
