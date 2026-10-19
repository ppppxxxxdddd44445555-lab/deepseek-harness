/** Examples seed isolated drafts; browser overlays cannot change task persistence. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { automationExamples, automationExampleDraft, AutomationExamples } from '../src/automation-layout.mjs';

test('examples offer localized drafts without task identity, workspace or capability assignments', () => {
  const expected = [
    ['ads', '广告日报', 'Advertising report', 'daily', '09:00:00'],
    ['stock', '库存提醒', 'Inventory alerts', 'daily', '10:00:00'],
    ['listing', 'Listing 巡检', 'Listing review', 'weekly', '09:00:00'],
  ];
  for (const [locale, dictionary] of Object.entries(automationExamples)) {
    for (const [id, zh, en, kind, clock] of expected) {
      const draft = automationExampleDraft(id, key => dictionary[key]);
      assert.equal(draft.title, locale === 'zh' ? zh : en);
      assert.equal(draft.rule.kind, kind);
      assert.equal(draft.rule.clock, clock);
      assert.deepEqual(draft.rule.weekdays, [1]);
      assert.ok(draft.prompt.length > 60);
      assert.deepEqual(Object.keys(draft).sort(), ['prompt', 'rule', 'title']);
      assert.ok(!Object.values(draft).includes(undefined));
    }
  }
  assert.throws(() => automationExampleDraft('unknown', key => key), /Unknown automation example/);
});

test('example actions only open the chosen draft and remain native keyboard buttons', () => {
  const chosen = [];
  const React = { createElement: (type, props, ...children) => ({ type, props, children }) };
  const tree = AutomationExamples({ React, Icon: () => null, t: key => automationExamples.zh[key], onChoose: id => chosen.push(id) });
  assert.equal(tree.props['aria-label'], '从常见电商任务开始');
  assert.equal(chosen.length, 0);
  const buttons = tree.children.filter(child => child.type === 'button');
  assert.equal(buttons.length, 3);
  for (const button of buttons) {
    assert.equal(button.props.type, 'button');
    button.props.onClick();
  }
  assert.deepEqual(chosen, ['ads', 'stock', 'listing']);
});

test('layout retains both panels, fills the available height and stacks at narrow content widths', async () => {
  const css = await readFile(new URL('../../../packages/client/ui-theme/src/styles/product/coordination.css', import.meta.url), 'utf8');
  assert.match(css, /\.oa-page\s*\{[^}]*display: flex;[^}]*flex-direction: column;/);
  assert.match(css, /\.oa-columns\s*\{[^}]*flex: 1 0 auto;[^}]*minmax\(0, 3fr\) minmax\(0, 2fr\)/);
  assert.match(css, /@container olda-automation \(max-width: 820px\)/);
  assert.match(css, /\.oa-detail > \.oa-empty\s*\{[^}]*flex: 1;/);
});
