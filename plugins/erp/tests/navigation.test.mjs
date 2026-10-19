import test from 'node:test';
import assert from 'node:assert/strict';
import * as routing from '../src/client/routes.mjs';

test('business navigation retains local movements and separates overseas warehouse scope', () => {
  assert.equal(typeof routing.businessNavigation, 'function');
  const groups = routing.businessNavigation();
  assert.deepEqual(groups.map(group => group.id), ['products','procurement','orders','local','overseas','logistics']);
  const local = groups.find(group => group.id === 'local').items;
  for (const route of ['inventory-overview','inventory','warehouses','locations','movement-home',...routing.movements]) {
    assert.ok(local.some(item => item.target.route === route && item.target.scope === 'local'), route);
  }
  const overseas = groups.find(group => group.id === 'overseas').items;
  assert.ok(overseas.some(item => item.target.module === 'fba'));
  assert.ok(overseas.every(item => item.target.scope === 'overseas'));
  assert.ok(!overseas.some(item => routing.movements.includes(item.target.route) || item.target.route === 'locations'));
  for (const group of groups) for (const item of group.items) {
    assert.deepEqual(routing.normalizeRoute(item.target), item.target);
  }
});
