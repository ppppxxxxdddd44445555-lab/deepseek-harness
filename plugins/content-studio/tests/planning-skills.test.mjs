import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { loadPlanningSkill } from '../src/planning-skills.mjs';

test('supplied mode-specific Skill documents are loaded, including remake prompt references', () => {
  const amazon = loadPlanningSkill('amazon'), talking = loadPlanningSkill('talking'), remix = loadPlanningSkill('remix');
  assert.notEqual(amazon.sha256, talking.sha256);
  assert.match(amazon.content, /火山方舟 API 直接出片/);
  assert.match(talking.content, /输出 10 条 Hook/);
  assert.match(remix.content, /Step 2 v7/);
  assert.match(remix.content, /运动归因/);
  assert.throws(() => loadPlanningSkill('missing'), { code: 'planning-skill-missing' });
});

test('bundled planning resources exclude credentials, binaries and executable helpers', async () => {
  const root = new URL('../skills/', import.meta.url);
  async function walk(url) {
    for (const entry of await readdir(url, { withFileTypes: true })) {
      const child = new URL(entry.name + (entry.isDirectory() ? '/' : ''), url);
      if (entry.isDirectory()) await walk(child);
      else {
        assert.match(entry.name, /\.md$/);
        const text = await readFile(child, 'utf8');
        assert.doesNotMatch(text, /sk-[A-Za-z0-9]{20,}/);
      }
    }
  }
  await walk(root);
});
