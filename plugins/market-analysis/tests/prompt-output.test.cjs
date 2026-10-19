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
