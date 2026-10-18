import {readFile,writeFile} from 'node:fs/promises';
const tests=await readFile('verification/test-results.txt','utf8'),ui=JSON.parse(await readFile('verification/ui-results.json','utf8')),bundle=JSON.parse(await readFile('verification/bundle-results.json','utf8'));
const manifest=JSON.parse(await readFile('package.json','utf8')),products=JSON.parse(await readFile('verification/product-ui-results.json','utf8'));
const purchases=JSON.parse(await readFile('verification/purchase-ui-results.json','utf8')),preserved=JSON.parse(await readFile('verification/preserved-v102.json','utf8'));
const reference=JSON.parse(await readFile('verification/reference-ui-results.json','utf8'));
const count=key=>Number(tests.match(new RegExp(`(?:ℹ|#) ${key} (\\d+)`))?.[1]);
if(!count('tests')||count('fail')!==0||count('skipped')!==0||count('pass')!==count('tests')||ui.errors.length||ui.externalRequests.length||products.errors.length||products.checks.length<9||purchases.errors.length||purchases.externalRequests.length||purchases.checks.length<9||purchases.version!==manifest.version||preserved.baseline!=='1.0.2'||Object.keys(preserved.checks).length<19||Object.values(preserved.checks).some(v=>v!==true)||reference.version!==manifest.version||reference.errors.length||reference.externalRequests.length||reference.checks.length<16||products.version!==manifest.version||bundle.version!==manifest.version||bundle.moduleFactory!=='PASS')throw Error('验收结果未全部通过，不能生成通过记录');
const report=`# DSH 跨境 ERP ${manifest.version} 验收记录

生成时间：${new Date().toISOString()}（UTC）。目标为本机 DSH **0.2.0-rc.2**、Cordis **4.0.4**、Loader **1.0.5**；已从安装包核对版本及实际 API 文档。DSH 随附 Node 为 **24.21.0**，开发检查使用本机 Node 24；构建目标 Node 22 / Chromium 120。

本交付包含原生插件源码、构建产物、安装包和安装 / 卸载说明。**没有安装到个人 DSH profile，没有替换旧插件、修改账户配置或覆盖原 HTML 原型。正式数据初始化为空。**

## 本机已验证

| 检查 | 结果及边界 |
| --- | --- |
| 模型、接口、导入、采集器、费用与界面回归 | **${count('pass')}/${count('tests')} 通过，0 失败，0 跳过**。完整日志在源码 verification/test-results.txt |
| 原生页面巡检 | **${ui.routes} 条逻辑路由、${ui.checks.length} 组业务流程通过**；0 React 错误、0 外部网络请求 |
| DOCX 产品修改专项 | **${products.checks.length} 组浏览器流程通过**；图片上传、可编辑字段、组合筛选 / 当前结果勾选、启停 / 图片删除 / 1688链接、CSV导入、规格生成、SPU批量编辑、CODE128下载、缓存补齐与磁盘重建；0 React 错误 |
| 采购 DOCX 回归 | **${purchases.checks.length} 组浏览器流程通过**；分组新建 / 报价带入 / 生成待提交、筛选与选择、批量提交 / 下单 / 已收货、作废及付款保护、详情编辑保留历史、导入 / 打印 / 导出、磁盘重建及窄屏；0 React 错误、0 外部请求 |
| 本版订单与仓库原型专项 | **${reference.checks.length} 组浏览器流程通过**；订单筛选 / 标记 / 费用 / 本地物流、库存导入 / 汇总 / 质检 / 预警、仓位规则 / 条码、四类分阶段作业 / 批量 / 打印、海外在途 / 快照与 FBA 数量 / 成本 / 详情；0 React 错误、0 外部请求 |
| 保留 1.0.2 内容 | ${Object.keys(preserved.checks).length} 项保留校验通过；产品和采购主要源文件逐字节保持，Host 采购校验 / 阶段 / 到货逻辑不变，1.0.2 原样式保持为完整前缀；详情见 preserved-v102.json。新样式追加且限定插件作用域 |
| 页面实现 | 产品、品牌、配对、采购 / 供应商、销售订单、本地 / 海外库存和仓库保留原有 49 页；新增物流 5 页与连接 1 页 |
| 草稿与并发 | 标签切换保留草稿；请求期间禁用业务控件；延迟返回不会降级独立业务、缓存和设置版本；保存冲突保留草稿 |
| 本地持久化 | 真正业务 service 使用 JSON 磁盘测试表，销毁并重新建立 service / 浏览器后资料、单据、库存、物流和测算方案保留；这不是已安装 DSH storageDomain 的重启测试 |
| 单据与库存 | 收货登记不加在库；入库、出库及盘点原子更新单据 / 库存 / 流水；库存不足、锁定 / 次品 / 待检、重复确认、盘点账面变化、容量 / 混放及关联采购限额均检查。海外快照产生差异流水，在途不增加库存 |
| 订单与 FBA | Amazon 源字段只读，本地注记按店铺隔离；FBA / 未付款 / 已取消订单禁止本地发货修改；费用不完整时不造利润，FBA 待发货与补货在途分开、成本按维护币种显示 |
| 产品和品牌 | 独立净重 / 毛重、单品 / 包装 / 外箱尺寸、kg / cm；净重大于毛重拒绝；品牌所有者、字段可编辑、批量操作、空白成本留空及重复补齐幂等检查；独立批量负责人输入栏已移除 |
| 物流 | 物流商 / 渠道维护、详情、CSV / TSV 原子导入；FBA / FBM、材积与重量进位、汇率、费用 / 净利润 / 净利率 / ROI 与方案保存检查 |
| 同步缓存 | CSV / TSV 与采集共用正规化流程；店铺隔离、分页去重、未知金额保留 null、不完整或失败采集保留快照；本地编辑不被同步覆盖 |
| 官方 CLI 契约 | 官方 1.1.3 发布包校验、help 和 doctor 格式已核对；不使用不存在的全局 --profile、JSON doctor 或创建页面命令 |
| 采集 DOM | 真 Chrome 上的离线语义表格、分页、开放 shadow DOM、空状态和未知布局检查；没有真实 Amazon 店铺参与 |
| Bundle 和插槽 | manifest、patch、导出、语法、实际构建的 ModuleLoader factory 检查通过；main / sidebar.panellist 注册及撤销在契约夹具通过 |
| 主题与语言 | 对照官方 body[data-ds-dark-theme] 标记测试蓝白 / 深色；390px 窄屏没有整页横向溢出；使用宿主 zh/en 词条，英文为核心翻译加中文回退，不改变业务名称及保存值 |

浏览器验收使用**真实原生 React 组件 + 真实业务 service + 测试磁盘表**，DSH 连接及页面采集由夹具替代。测试页面不随生产包发布。截图中的资料为验收数据；生产没有示例记录。截图和完整 JSON / 文本日志在源码的 verification/，不随 .tgz 全部分发。

## 尚未真实联调

| 项目 | 状态 / 原因 |
| --- | --- |
| 个人 DSH 插件管理器安装、启用和真实面板挂载 | **未执行**。按交付范围仅准备安装包，需在管理器安装后确认加载行正常 |
| 已安装 DSH 的实际 storageDomain 重启恢复 | **未执行**。已核对 SDK 合同并通过磁盘替代测试，实际宿主验证需安装后做 |
| 美国站商品、订单、FBA 真采集及实际页面分页 | **未联调**。检查当时官方 CLI 配置 / API Key 缺失，Bridge 连通；尚未收到已授权美国站店铺 ID。离线 DOM 通过不代表真实 Seller Central 布局已验证 |
| 自动同步 | **默认关闭**。定时器代码已实现，真实调度、页面状态和店铺窗口需联调。当前采集复用用户打开的相应报表，不自动导航；不同资源不能假定共用当前页 |
| 真机停用 / 卸载清理 | **未执行**。RPC、插槽与语言撤销经夹具验证，实际定时器取消、域关闭及界面消失需宿主验收 |
| 宿主弹窗打印及实体打印机扫描 | **未执行**。CODE128编码、SVG预览及HTML打印文件下载已验证；实际 DSH 打印窗口 / 打印机需现场确认 |
| 物流商实时接口或官方费率 | **未配置**。资料、费率、税费和汇率由本地维护；没有伪造授权、同步或实时报价成功 |

## 完成联调所需操作

在 DSH 管理器安装并启用 .tgz，确认“跨境 ERP”面板；新增本地资料、确认一份测试单据并重启核查。完成官方紫鸟授权与 ZClaw 登录，在所选美国站打开对应报表，核对日期范围后只读同步；验证完整分页、失败保留和两店铺隔离。最后停用本包，确认入口、RPC 与定时器撤销；重新启用检查持久资料。具体操作见 INSTALL.md。

第一版无法确认当前页面身份、范围或完整性时停止采集并保留缓存；可用真实平台导出 CSV / TSV 导入。插件不提供 Amazon 写回接口。
`;
await writeFile('verification/REPORT.md',report);console.log(`Wrote acceptance record: ${count('pass')} passing tests, ${ui.routes} routes. Live DSH/Amazon explicitly unverified.`);
