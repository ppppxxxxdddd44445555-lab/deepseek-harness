/**
 * Classify navigation without changing existing registrations.
 * @param panels - Registered panel metadata in display order.
 * @param selected - Amazon or TikTok Shop selection.
 * @param rules - Configured platform-specific and shared panel ids.
 * @returns Platform-specific rows and common rows in their original order.
 */
export function partitionPanels(panels, selected, rules) {
  const own = new Set(selected === 'amazon' ? rules.amazonPanels : rules.tiktokPanels);
  const other = new Set(selected === 'amazon' ? rules.tiktokPanels : rules.amazonPanels);
  const shared = new Set(rules.sharedPanels);
  const result = { platform: [], common: [] };
  for (const panel of panels) {
    if (panel.id === 'ecommerce-home') continue;
    if (shared.has(panel.id) || !own.has(panel.id) && !other.has(panel.id)) result.common.push(panel);
    else if (own.has(panel.id)) result.platform.push(panel);
  }
  return result;
}

/**
 * Group registered pages by business task, retaining unclassified extensions.
 * @param panels - Installed and enabled page metadata in registration order.
 * @returns Business navigation groups and configuration pages for Settings.
 */
export function organizePanels(panels) {
  const categories = [
    ['research', ['market-analysis', '@local/dsh-selection-agent', 'product-library', 'local-dsh-erp', 'erp']],
    ['content', ['listing-agent', 'oldaai-content-studio']],
    ['advertising', ['amazon-ads-workbench']],
    ['team', ['orld-agent-team', 'agent-teams', 'schedules', 'olda-creator-workbench', 'case-center', 'project-center']],
  ];
  const configuration = new Set(['plugins', 'orld-mcp-manager', 'dsh-skill-manager', 'global-instructions', 'dsh-global-instructions', 'prompt-optimizer']);
  const groups = categories.map(([id, ids]) => ({ id, panels: panels.filter(panel => ids.includes(panel.id)) }));
  const assigned = new Set(categories.flatMap(([, ids]) => ids));
  groups.push({ id: 'other', panels: panels.filter(panel => !assigned.has(panel.id) && !configuration.has(panel.id)) });
  return { groups: groups.filter(group => group.panels.length > 0), settings: panels.filter(panel => configuration.has(panel.id)) };
}

/**
 * Maintain this window's selection when browser storage is unavailable.
 * @param storage - Window-local string storage.
 * @returns Selection reader and validated selection action.
 */
export function createPlatformSelection(storage) {
  let selected = 'amazon';
  let saved;
  try {
    saved = storage.getItem('ecw.platform');
  } catch (error) { /* Storage restrictions leave the window-local default in memory. */ }
  if (saved === 'tiktok') selected = 'tiktok';
  return {
    current: () => selected,
    select(next) {
      if (next !== 'amazon' && next !== 'tiktok') throw new Error('Unknown platform');
      selected = next;
      try { storage.setItem('ecw.platform', next); }
      catch (error) { /* This window can still navigate without persistence. */ }
    },
  };
}
