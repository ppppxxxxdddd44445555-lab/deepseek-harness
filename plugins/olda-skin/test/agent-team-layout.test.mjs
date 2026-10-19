/** Agent team layout actions retain the pinned client's creation and filtering flows. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { AgentTeamEmpty, AgentTeamToolbar, agentTeamLayoutLocales } from '../src/agent-team-layout.mjs';

const React = { createElement: (type, props, ...children) => ({ type, props, children }) };
const Button = 'button';
const Icon = 'svg';
const t = key => agentTeamLayoutLocales.zh[key] ?? key;

test('empty state opens the existing AI and manual creation flows only on click', () => {
  const actions = [];
  const tree = AgentTeamEmpty({ React, Button, Icon, t, onAI: () => actions.push('ai'), onManual: () => actions.push('manual') });
  assert.deepEqual(actions, []);
  const buttons = tree.children.find(node => node?.props?.className === 'at-empty-actions').children;
  buttons[0].props.onClick();
  buttons[1].props.onClick();
  assert.deepEqual(actions, ['ai', 'manual']);
  assert.equal(tree.children.at(-1).children.length, 3);
});

test('status counts use the same workspace roles and availability criteria as filtering', () => {
  const changes = [];
  const tree = AgentTeamToolbar({ React, Button, Icon, t, roles: [
    { enabled: true }, { enabled: false }, { enabled: true, healthError: 'missing' },
    { enabled: true, current: { status: 'running' } },
  ], filter: 'all', query: '', onFilter: value => changes.push(value), onQuery() {}, onRefresh() {} });
  const tabs = tree.children[0].children;
  assert.deepEqual(tabs.map(tab => tab.children[1].children[0]), [4, 1, 1]);
  tabs[1].props.onClick();
  assert.deepEqual(changes, ['available']);
  assert.equal(tabs[0].props['aria-pressed'], true);
});
