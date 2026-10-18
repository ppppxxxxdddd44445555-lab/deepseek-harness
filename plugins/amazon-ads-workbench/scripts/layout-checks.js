(async () => {
  await capturePage('dashboard');
  const q = selector => document.querySelector(selector), all = selector => [...document.querySelectorAll(selector)];
  const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const results = [], check = (name, ok) => { if (!ok) throw new Error(name); results.push(name); };
  q('button[aria-label="模块设置"]').click(); await settle();
  q('dialog input[type="checkbox"]').click(); await settle();
  check('dashboard module visibility affects the rendered modules', all('.ads-main .ads-grid>.ads-panel').length === 7);
  q('dialog input[type="checkbox"]').click(); await settle();
  const firstRow = q('dialog>.ads-row'), down = [...firstRow.querySelectorAll('button')].find(el => el.textContent === '下移');
  down.click(); await settle();
  check('module order can be changed', q('.ads-main .ads-panel h2').textContent === '曝光与点击');
  [...q('dialog').querySelectorAll('div.ads-row')].find(row => row.querySelector('label')?.textContent.includes('花费与销售表现')).querySelector('button').click(); await settle();
  q('dialog .ads-modal-head button').click(); await settle();
  const theme = q('#preview-theme'); theme.value = 'dark'; theme.dispatchEvent(new Event('change', { bubbles: true })); await settle();
  const background = getComputedStyle(q('.ads-wb')).backgroundColor;
  check('dark mode follows the installed DSH theme', document.body.hasAttribute('data-ds-dark-theme') && background !== 'rgb(255, 255, 255)');
  const language = q('#preview-language'); language.value = 'en'; language.dispatchEvent(new Event('change', { bubbles: true })); await settle();
  check('English labels are available', q('.ads-main h1').textContent === 'Dashboard' && q('.ads-tools select[aria-label="Store"]'));
  check('desktop does not overflow the viewport', document.documentElement.scrollWidth <= innerWidth);
  return { passed: results.length, checks: results, darkBackground: background, browserErrors: window.__previewErrors };
})()
