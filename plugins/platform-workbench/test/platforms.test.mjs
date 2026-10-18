import assert from 'node:assert/strict';
import test from 'node:test';
import { partitionPanels, createPlatformSelection } from '../lib/platforms.mjs';
import * as model from '../lib/platforms.mjs';

const panels = ['listing-agent', 'market-analysis', 'oldaai-content-studio', 'plugins', 'new-plugin'].map(id => ({ id, label: id }));
const rules = { amazonPanels: ['listing-agent', 'market-analysis'], tiktokPanels: ['oldaai-content-studio'], sharedPanels: ['oldaai-content-studio'] };

test('platform switching filters navigation without removing registrations or unknown plugins', () => {
  const before = structuredClone(panels);
  const amz = partitionPanels(panels, 'amazon', rules);
  const tk = partitionPanels(panels, 'tiktok', rules);
  assert.deepEqual(amz.platform.map(p => p.id), ['listing-agent', 'market-analysis']);
  assert.deepEqual(tk.platform.map(p => p.id), []);
  assert.deepEqual(tk.common.map(p => p.id), ['oldaai-content-studio', 'plugins', 'new-plugin']);
  assert.deepEqual(panels, before);
});

test('shared selection survives only in this window storage and rejects an invalid saved platform', () => {
  const values = new Map([['ecw.platform', 'invalid']]);
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const first = createPlatformSelection(storage);
  assert.equal(first.current(), 'amazon');
  first.select('tiktok');
  assert.equal(first.current(), 'tiktok');
  assert.equal(createPlatformSelection(storage).current(), 'tiktok');
  const otherWindow = createPlatformSelection({ getItem: () => null, setItem() {} });
  assert.equal(otherWindow.current(), 'amazon');
  assert.throws(() => first.select('unknown'), /platform/);
});

test('blocked browser storage leaves platform switching usable', () => {
  const state = createPlatformSelection({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
  state.select('tiktok');
  assert.equal(state.current(), 'tiktok');
});

test('business navigation groups installed pages and keeps configuration reachable through settings', () => {
  assert.equal(typeof model.organizePanels, 'function');
  const entries = ['market-analysis', 'listing-agent', 'amazon-ads-workbench', 'orld-agent-team', 'orld-mcp-manager', 'dsh-skill-manager', 'plugins', 'new-plugin'].map(id => ({ id, label: id }));
  const result = model.organizePanels(entries);
  assert.deepEqual(result.groups.map(group => group.id), ['research', 'content', 'advertising', 'team', 'other']);
  assert.deepEqual(result.settings.map(panel => panel.id), ['orld-mcp-manager', 'dsh-skill-manager', 'plugins']);
  assert.deepEqual(result.groups.flatMap(group => group.panels).map(panel => panel.id), ['market-analysis', 'listing-agent', 'amazon-ads-workbench', 'orld-agent-team', 'new-plugin']);
  assert.equal(entries.length, 8);
});
