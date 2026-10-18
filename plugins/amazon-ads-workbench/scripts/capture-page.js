async function capturePage(name) {
  const q = selector => document.querySelector(selector), all = selector => [...document.querySelectorAll(selector)];
  const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  if (q('.ads-ai')) { q('.ads-ai-head button[aria-label="关闭"]').click(); await settle(); }
  const reset = all('.ads-main button').find(el => el.textContent === '返回全局');
  if (reset) { reset.click(); await settle(); }
  const names = { dashboard: '全局看板', campaigns: '广告活动', keywords: '关键词', searchTerms: '搜索词', products: '商品诊断', strategy: '预算与策略', logs: '操作日志', connection: '授权与同步' };
  all('.ads-nav button').find(el => el.textContent === names[name]).click(); await settle();
  if (name === 'keywords') { q('[data-node-key="us/SP/c1/g1/keywords"]').click(); await settle(); }
  q('.ads-main').scrollTop = 0; q('.ads-tree-scroll').scrollTop = 0;
  return { page: q('.ads-main h1').textContent, rows: all('.ads-main tbody tr').length };
}
