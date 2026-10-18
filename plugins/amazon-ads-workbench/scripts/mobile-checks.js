(async () => {
  const q = selector => document.querySelector(selector), all = selector => [...document.querySelectorAll(selector)];
  const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const results = [], check = (name, ok) => { if (!ok) throw new Error(name); results.push(name); };
  const language = q('#preview-language'); language.value = 'zh'; language.dispatchEvent(new Event('change', { bubbles: true }));
  const theme = q('#preview-theme'); theme.value = 'light'; theme.dispatchEvent(new Event('change', { bubbles: true })); await settle();
  if (q('.ads-tree')) q('.ads-tree-header button').click(); await settle();
  check('mobile does not overflow the document', document.documentElement.scrollWidth <= innerWidth);
  q('.ads-tools button[aria-label="广告助理"]').click(); await settle();
  const ai = q('.ads-ai').getBoundingClientRect();
  check('AI sidebar fits the mobile viewport', ai.left >= 0 && ai.right <= innerWidth && ai.height > 200);
  q('.ads-ai-head button[aria-label="关闭"]').click(); await settle();
  q('.ads-tools button[aria-label="展开结构树"]').click(); await settle();
  const tree = q('.ads-tree').getBoundingClientRect();
  check('hierarchy can reopen on mobile within the viewport', tree.width <= innerWidth && tree.left >= 0);
  check('no browser runtime errors', window.__previewErrors.length === 0);
  return { passed: results.length, checks: results, browserErrors: window.__previewErrors };
})()
