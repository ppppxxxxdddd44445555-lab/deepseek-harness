const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const Core = require('../src/core.cjs');

test('generated market research drafts identify OLDA AI and retain the research instructions', () => {
  const prompt = Core.buildPrompt({query:'insulated coffee cups',type:'market',region:'US'});
  assert.match(prompt,/^你是 OLDA AI 的 Amazon /);
  assert.doesNotMatch(prompt,/\bDSH\b|DeepSeek Harness/);
  assert.equal(prompt+'\n',fs.readFileSync(path.join(__dirname,'fixtures/market-prompt.expected.txt'),'utf8'));
});

test('compliance drafts distinguish applicability, evidence gaps and current official search entry points',()=>{
  const prompt=Core.buildPrompt({query:'折叠宠物旅行碗',type:'compliance',subtype:'ip',region:'US',checkTypes:['ip']});
  assert.match(prompt,/LFGB.*不把法律本身称作自愿检测框架/);
  assert.match(prompt,/未设置安全港/);
  assert.match(prompt,/TESS 和 PAIR 是已退休入口/);
  assert.match(prompt,/缺少技术特征图不得/);
  assert.equal(prompt+'\n',fs.readFileSync(path.join(__dirname,'fixtures/compliance-prompt.expected.txt'),'utf8'));
});
