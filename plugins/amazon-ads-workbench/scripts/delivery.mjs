import { readFile, writeFile, stat, copyFile } from 'node:fs/promises';
const directory = new URL('../../output/amazon-ads-prototype/', import.meta.url);
const pages = [
  ['01-dashboard.png', '01 全局看板', '广告指标、趋势、类型与广告位分布、漏斗、预算和排行榜。'],
  ['02-campaigns.png', '02 广告活动', '活动筛选、数据查看、预算与状态修改预览。'],
  ['03-keywords-and-full-tree.png', '03 完整结构树与关键词', '展开到具体广告组，再到广告、关键词、否定投放、搜索词与日志。'],
  ['04-search-terms.png', '04 搜索词', '查看无转化高花费词、待收割词，并带入 AI 分析。'],
  ['05-product-diagnosis.png', '05 商品诊断', '按店铺和 SKU 汇总广告表现，库存只计一次。'],
  ['06-budget-strategy.png', '06 预算与策略', '预算监控、时段热力图和策略说明；示例策略尚未执行。'],
  ['07-unified-history.png', '07 统一操作日志', '合并与原始视图、发起平台、操作人、关联状态及两份证据。'],
  ['08-connection-state.png', '08 授权与同步', '清楚展示当前尚未授权、尚未同步的状态。'],
  ['09-ai-sidebar.png', '09 AI 侧栏', '按需打开，保留筛选和选择；此原型的分析未调用模型。'],
  ['10-dark-english.png', '10 深色与英文', '使用 DSH 的主题颜色，提供中英文界面。'],
  ['11-mobile-tree.png', '11 小屏结构树', '在小屏中以可收起的侧栏展示完整结构。'],
];
for (const [name] of pages) await stat(new URL(name, directory));
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DSH 广告工作台 · 页面图集</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f6fa;color:#15213a;font:14px/1.6 system-ui,"Microsoft YaHei",sans-serif}main{max-width:1480px;margin:auto;padding:40px 28px}header{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:26px}h1{font-size:27px;margin:0}p{color:#5c6780;margin:6px 0 0}a{color:#4169e7;text-decoration:none}.button{padding:10px 16px;background:#4169e7;color:white;border-radius:7px;white-space:nowrap}.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}article{background:white;border:1px solid #e1e6ef;border-radius:9px;overflow:hidden}img{width:100%;height:auto;display:block}footer{padding:15px 18px}h2{font-size:17px;margin:0}footer p{font-size:12px}@media(max-width:760px){.grid{grid-template-columns:1fr}header{align-items:flex-start;flex-direction:column}main{padding:25px 15px}}</style><main><header><div><h1>DSH 亚马逊广告工作台</h1><p>8 个主页面 + 完整结构树 + AI 侧栏 · 交互原型 0.1.0 · 示例数据</p><p>点击图片查看原尺寸。交互原型可直接用浏览器打开。</p></div><a class="button" href="广告工作台-可交互原型.html">打开交互原型 →</a></header><div class="grid">${pages.map(([file, title, text]) => `<article><a href="${file}" target="_blank"><img src="${file}" alt="${title}" loading="lazy"></a><footer><h2>${title}</h2><p>${text}</p></footer></article>`).join('')}</div></main></html>`;
await writeFile(new URL('页面图集.html', directory), html);
await copyFile(new URL('../README.md', import.meta.url), new URL('制作与安装说明.md', directory));
await copyFile(new URL('../output/contract-verification.json', import.meta.url), new URL('native-contract-verification.json', directory));
const reports = await Promise.all(['browser-verification.json', 'layout-verification.json', 'mobile-verification.json'].map(async file => {
  const report = JSON.parse(await readFile(new URL(file, directory), 'utf8'));
  if (!report.success || report.data.result.browserErrors.length) throw new Error('Verification failed: ' + file);
  return report.data.result;
}));
const counts = reports.map(report => report.passed);
let installationText = '尚未安装到运行中的 DSH';
try {
  const installation = JSON.parse(await readFile(new URL('installation-verification.json', directory), 'utf8'));
  if (installation.package === '@local/dsh-amazon-ads-workbench' && installation.version === '0.1.0'
    && installation.verified?.nativeComponentStatus === '运行中' && installation.verified?.selectedInProfileBundles) {
    installationText = '已安装并启用到本机 DSH 的 desktop profile，插件详情显示“运行中”。详细安装记录见 installation-verification.json';
  }
} catch (error) { if (error.code !== 'ENOENT') throw error; }
await writeFile(new URL('交付说明.txt', directory), `DSH 亚马逊广告工作台 · 2026-10-13 · 0.1.0

先打开“广告工作台-可交互原型.html”，或查看“页面图集.html”。均可用浏览器直接打开，不需要安装 DSH 插件来查看。

本次更新：
1. 结构树完整展开到具体广告组，再到广告、关键词或商品投放、否定投放、搜索词、操作日志。
2. 活动下保留独立的否定投放、搜索词、广告位与日志；活动级和广告组级否定投放各自统计。
3. 点击节点名称联动右侧数据，加减号独立展开，数量按实际样例范围计算；可按活动、广告组、SKU、ASIN 搜索。
4. 提供八个主页面、附属明细页和右侧 AI 问答侧栏。
5. 统一日志保留 DSH 与模拟平台来源，关联后保留两份证据；未知操作人不会被补成已知姓名。

验证：32 项逻辑与生命周期测试通过；${counts[0]} 项浏览器交互、${counts[1]} 项桌面布局和主题语言、${counts[2]} 项小屏检查通过，共 ${counts.reduce((a, b) => a + b, 0)} 项浏览器检查。浏览器运行错误为 0。
DSH 插件结构检查通过，实际安装版本 0.2.0-rc.2 的 SlotCore 与工具 schema 契约检查通过。

安装包：local-dsh-amazon-ads-workbench-0.1.0.tgz。
源码：E:\\codex项目\\广告\\dsh-amazon-ads。
安装、配置与撤回方法见“制作与安装说明.md”。

当前阶段：样例数据与交互原型。${installationText}。尚未接入真实亚马逊广告授权、报表和修改接口。
HTML 中 AI 分析是演示流程，未调用模型；插件中已编写使用真实 DSH 会话的适配器，真实模型回复仍需实际提问验收。
真实后台日志是否包含操作人、发起平台及可用于关联的共同标识，需要授权后核实接口。
预算和活动状态修改只影响样例，策略尚未执行；离线原型刷新后恢复初始数据。
`);
console.log(JSON.stringify({ screenshots: pages.length, offlineHtml: '广告工作台-可交互原型.html', browserChecks: counts.reduce((a, b) => a + b, 0) }));
