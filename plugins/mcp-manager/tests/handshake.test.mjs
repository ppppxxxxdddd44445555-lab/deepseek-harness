import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Manager } from '../src/manager.js';
import { Config } from '../src/index.js';

test('SellerSprite uses legacy initialization without changing saved server records', async () => {
 const config = Config({ servers: [] });
 const manager = new Manager({}, config);
 try {
  const row = { id: 'sellersprite', name: '卖家精灵', transport: 'streamable-http', url: 'https://mcp.sellersprite.com/mcp' };
  assert.equal((await manager.connectionConfig(row)).protocolMode, 'legacy');
  assert.equal((await manager.connectionConfig({ ...row, url: 'https://other.example/mcp' })).protocolMode, 'auto');
  assert.equal(row.protocolMode, undefined);
 } finally { await manager.close(); }
});

test('deployment configuration can retain automatic negotiation for SellerSprite', async () => {
 const manager = new Manager({}, Config({ servers: [], legacyHttpUrls: [] }));
 try {
  assert.equal((await manager.connectionConfig({ id: 'sellersprite', transport: 'streamable-http', url: 'https://mcp.sellersprite.com/mcp' })).protocolMode, 'auto');
 } finally { await manager.close(); }
});
