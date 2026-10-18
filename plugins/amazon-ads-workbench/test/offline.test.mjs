import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { makeOfflinePreview } from '../scripts/offline.mjs';
test('offline export preserves literal replacement tokens in JavaScript and safely embeds closing tags', () => {
  const html = '<html><head><link rel="stylesheet" href="/host-theme.css"></head><body><script src="/runtime.js"></script><script src="/client.js"></script></body></html>';
  const result = makeOfflinePreview(html, 'body{color:blue}', 'window.fixture = "$&";', 'window.other = "</script>";');
  assert.ok(!result.includes('src="/runtime.js"'));
  const context = { window: {} };
  for (const [, script] of result.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInNewContext(script, context);
  assert.equal(context.window.fixture, '$&'); assert.equal(context.window.other, '</script>');
});
