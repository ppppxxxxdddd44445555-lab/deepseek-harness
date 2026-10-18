import test from 'node:test';
import assert from 'node:assert/strict';
import { convertLegacy } from '../lib/legacy.js';

test('legacy migration preserves edited drafts while marking prototype facts unverified', () => {
  const output = convertLegacy({ scenario: 'publish', prompt: 'Write for travel', fields: { product: 'Lamp', extra: 'Only use confirmed facts' }, result: { items: [{ name: 'Lamp', title: 'My edited title', bullets: ['5 W'], keywords: 'desk, portable' }] } });
  assert.match(output, /My edited title/);
  assert.match(output, /5 W/);
  assert.match(output, /Write for travel/);
  assert.match(output, /create/);
  assert.match(output, /未经核实/);
});
test('legacy migration omits embedded images and retains supplied text attachments', () => {
  const output = convertLegacy({ prompt: 'draft', attachments: [{ name: 'notes.txt', text: 'Supplier confirms 5 W' }, { name: 'photo.png', data: 'data:image/png;base64,PRIVATE_IMAGE_BYTES' }] });
  assert.match(output, /Supplier confirms 5 W/);
  assert.doesNotMatch(output, /PRIVATE_IMAGE_BYTES/);
});
test('legacy migration rejects broken JSON and oversized snapshots without writing a partial result', () => {
  assert.throws(() => convertLegacy('{broken'), /JSON/);
  assert.throws(() => convertLegacy({ prompt: 'x'.repeat(2 * 1024 * 1024) }), /2 MiB/);
});
