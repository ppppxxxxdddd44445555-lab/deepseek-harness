/** Ecommerce project plans embedded in the pinned project plugin. */
const ecommerceCatalog = {
  zh: [
    {
      id: 'product-research', name: '选品调研与验证', description: '找机会、拆竞品、算利润，确定值得做的产品', icon: 'search',
      brief: '商品／类目：待填写\n目标平台与站点：待填写\n目标人群与需求：待填写\n价格带与预算：待填写\n调研周期：待填写\n项目目标：判断产品机会，形成可执行的选品结论',
      instructions: '围绕目标站点验证需求、竞争、差异化和利润。事实附来源、日期和计算口径，区分已验证信息、推断与待确认项；缺失数据列为待补充，不编造销量或利润。',
      tasks: [
        ['明确选品范围与判断标准', '补齐类目、站点、人群、价格带、预算和周期。验收：记录需求假设、筛选标准及待补资料，确认本次调研范围。'],
        ['验证市场需求与趋势', '整理关键词、用户场景与需求证据，记录来源和日期。验收：区分稳定需求、季节因素及尚未证实的判断。'],
        ['拆解竞品与用户反馈', '比较竞品定位、价格、卖点、评价和差评，引用具体资料。验收：形成竞品对照表及有证据支持的需求缺口。'],
        ['测算成本、利润与风险', '依据采购、物流、平台费用、退货和广告假设测算利润。验收：保留计算口径、盈亏条件、敏感项和数据缺口。'],
        ['评审选品结论与下一步', '汇总市场、差异化、利润与合规证据。验收：给出推进、补充验证或放弃的结论，明确依据和后续负责人。'],
      ],
      folders: ['01-市场与需求', '02-竞品与评价', '03-成本与风险', '04-结论与交付'],
      deliverables: ['市场需求与趋势报告', '竞品与差评对照表', '成本利润测算表', '风险及待验证事项清单', '选品结论与行动计划'],
    },
    {
      id: 'product-launch', name: '新品上架全流程', description: '从产品资料到 Listing、图片与视频，推进新品上线', icon: 'layers',
      brief: '商品名称／SKU：待填写\n目标平台与站点：待填写\n目标人群与场景：待填写\n上架时间：待填写\n内容语言与预算：待填写\n项目目标：备齐上架资料、文案及素材，完成上线检查',
      instructions: '以真实产品资料为依据，组织关键词、Listing、商品图和视频制作。未经证实的认证、功效、材质及对比结论不得写成事实。发布、价格修改及上架操作按用户授权执行。',
      tasks: [
        ['整理商品资料与上架要求', '核对 SKU、规格、材质、包装、使用场景和站点要求。验收：资料表与待补清单齐备，明确上架范围及日期。'],
        ['梳理关键词与卖点定位', '结合用户需求、竞品与真实商品特征整理关键词和卖点。验收：输出关键词分组、核心卖点及对应资料依据。'],
        ['完成 Listing 文案与审核', '编写目标语言的标题、卖点、描述及适用的 A+ 内容。验收：参数一致、表达清楚，标明仍需确认的声明。'],
        ['制作商品图与视频素材', '制定图片清单、画面要求和视频脚本，整理可用产品素材。验收：按交付清单核对比例、语言、产品外观与成品版本。'],
        ['完成上架检查与上线计划', '检查文案、素材、类目、规格、库存和价格信息。验收：记录审核结果、待解决问题、上线步骤与上线后观察指标。'],
      ],
      folders: ['01-商品资料', '02-关键词与文案', '03-图片与视频', '04-上架与验收'],
      deliverables: ['商品资料与待补清单', '关键词与卖点表', 'Listing 文案包', '商品图与视频素材包', '上架检查表与上线计划'],
    },
    {
      id: 'ads-optimization', name: '广告投放与优化', description: '制定投放计划，持续优化预算与转化', icon: 'grid',
      brief: '推广商品／SKU：待填写\n目标平台与站点：待填写\n投放周期与预算：待填写\n销售、ACOS／ROAS 目标：待填写\n已有广告资料：待填写\n项目目标：形成可审核的投放与优化计划，并跟踪实际效果',
      instructions: '仅依据已授权账户数据或用户提供的报表分析。明确归因窗口、币种、时间范围及预算口径，不将缺失指标当作零。预算、出价、否词及广告状态变更按用户授权执行。',
      tasks: [
        ['明确投放目标与数据口径', '补齐商品、站点、预算、周期和目标，核对账户报表可用性。验收：记录基线指标、归因窗口及缺失数据。'],
        ['规划广告结构与投放对象', '依据商品定位、关键词和竞品制定广告结构及测试分组。验收：明确各组目标、投放对象、命名和观察周期。'],
        ['制定关键词、否词与预算方案', '整理关键词分组、否词候选、预算和出价建议及理由。验收：预算汇总一致，修改项附证据并可单独审核。'],
        ['跟踪效果并整理优化记录', '按同一口径分析花费、销售、点击和转化，记录建议及执行状态。验收：每项调整保留日期、依据和真实结果。'],
        ['复盘投放效果与后续计划', '比较目标、基线和实际表现，区分数据不足与确定结论。验收：输出效果报告、保留或暂停建议及下一轮测试清单。'],
      ],
      folders: ['01-账户与报表', '02-投放结构与词表', '03-优化记录', '04-复盘与交付'],
      deliverables: ['投放目标与指标基线', '广告结构及预算方案', '关键词与否词候选表', '优化记录与变更清单', '效果复盘与后续测试计划'],
    },
    {
      id: 'tiktok-content', name: 'TikTok 内容与带货', description: '围绕商品规划内容、达人合作与带货测试', icon: 'message',
      brief: '商品／类目：待填写\n目标国家与受众：待填写\n内容语言与风格：待填写\n内容数量与周期：待填写\n达人合作与制作预算：待填写\n项目目标：验证卖点和内容方向，形成可复用的带货内容计划',
      instructions: '围绕真实产品卖点与目标受众规划内容。脚本区分产品事实、演示和创作表达；素材与达人资料记录来源和使用授权。联系达人、付费合作和发布内容按用户授权执行。',
      tasks: [
        ['提炼商品卖点与目标受众', '整理产品事实、使用场景、人群痛点和可演示卖点。验收：形成卖点证据表及内容目标，列明不可使用的表述。'],
        ['制定选题与内容测试计划', '分析参考内容的开头、节奏和商品表达，设计不同测试角度。验收：每个选题写明受众、假设、形式和观察指标。'],
        ['编写脚本并制作素材', '完成口播、分镜、字幕与素材需求，组织拍摄或生成内容。验收：核对产品外观、语言、素材授权和交付规格。'],
        ['筛选达人与规划合作', '根据受众匹配、内容风格和可核实表现筛选达人。验收：整理候选名单、合作需求、预算和待确认事项。'],
        ['复盘带货数据与迭代方向', '依据真实内容和带货数据比较不同选题及素材版本。验收：记录指标口径、有效卖点、未验证假设与下一轮选题。'],
      ],
      folders: ['01-商品与受众', '02-选题与脚本', '03-素材与达人', '04-测试与复盘'],
      deliverables: ['商品卖点与受众画像', '选题及内容排期', '视频脚本与素材包', '达人候选与合作方案', '内容带货测试复盘'],
    },
    {
      id: 'store-operations', name: '店铺经营与补货', description: '跟踪销售、利润和库存，安排日常经营', icon: 'box',
      brief: '店铺／站点：待填写\n商品／SKU 范围：待填写\n经营周期：待填写\n销售与利润目标：待填写\n库存、在途与供应周期：待填写\n项目目标：明确经营重点，跟进库存风险和补货计划',
      instructions: '基于真实订单、费用、库存和在途资料开展经营分析。明确币种、时间范围、成本与利润口径；补货建议记录销量假设、供应周期和安全库存。采购、价格及库存变更按用户授权执行。',
      tasks: [
        ['确定经营目标与数据范围', '补齐店铺、站点、SKU、周期和目标，收集销售、费用与库存数据。验收：记录数据来源、更新时间及缺失项。'],
        ['分析销售、利润与经营问题', '对比目标与实际销售、费用和利润，定位商品及经营环节问题。验收：统一计算口径，区分事实、假设与待核实原因。'],
        ['检查库存与缺货风险', '核对可售、在途、近期销量、供应周期和季节因素。验收：列出缺货、积压及需关注商品，并给出判断依据。'],
        ['制定补货与经营行动计划', '按销量假设、交付周期和预算制定补货建议及经营待办。验收：明确建议数量、到货时间、负责人及待批准事项。'],
        ['完成周月复盘并跟进执行', '回顾目标、问题、行动和实际结果，更新下期经营重点。验收：形成周月复盘、问题闭环清单与后续检查时间。'],
      ],
      folders: ['01-经营与财务', '02-库存与在途', '03-补货与行动', '04-周月复盘'],
      deliverables: ['经营目标与数据说明', '销售利润分析表', '库存风险清单', '补货与经营行动计划', '周月经营复盘'],
    },
  ],
  en: [
    {
      id: 'product-research', name: 'Product Research and Validation', description: 'Find opportunities, compare competitors and evaluate profit', icon: 'search',
      brief: 'Product/category: to fill in\nPlatform and marketplace: to fill in\nAudience and needs: to fill in\nPrice range and budget: to fill in\nResearch period: to fill in\nGoal: assess the opportunity and reach an actionable product decision',
      instructions: 'Validate demand, competition, differentiation and profit for the target marketplace. Cite sources, dates and calculation assumptions. Separate verified facts, estimates and open questions; never invent sales or profit figures.',
      tasks: [
        ['Define scope and decision criteria', 'Confirm category, marketplace, audience, price range, budget and timing. Acceptance: document demand hypotheses, selection criteria and missing inputs.'],
        ['Validate demand and trends', 'Collect keyword, use-case and demand evidence with sources and dates. Acceptance: distinguish recurring demand, seasonal effects and unverified hypotheses.'],
        ['Compare competitors and customer feedback', 'Compare positioning, pricing, claims, reviews and complaints using cited material. Acceptance: produce a competitor comparison and evidence for unmet needs.'],
        ['Evaluate costs, profit and risks', 'Calculate profit using sourcing, freight, fees, returns and advertising assumptions. Acceptance: record calculations, break-even conditions, sensitivities and missing data.'],
        ['Review the decision and next steps', 'Review demand, differentiation, profit and compliance evidence. Acceptance: recommend proceeding, further validation or rejection with reasons and assigned next steps.'],
      ],
      folders: ['01-Demand and market', '02-Competitors and reviews', '03-Costs and risks', '04-Decisions and delivery'],
      deliverables: ['Demand and trends report', 'Competitor and review comparison', 'Cost and profit model', 'Risks and validation checklist', 'Product decision and action plan'],
    },
    {
      id: 'product-launch', name: 'New Product Launch', description: 'Prepare product facts, Listing copy, images and video for launch', icon: 'layers',
      brief: 'Product/SKU: to fill in\nPlatform and marketplace: to fill in\nAudience and use cases: to fill in\nLaunch date: to fill in\nContent language and budget: to fill in\nGoal: prepare launch materials and complete the launch checklist',
      instructions: 'Use verified product facts to prepare keywords, Listing copy, images and video. Do not present unverified certifications, benefits, materials or comparisons as facts. Publishing, price changes and listing operations follow user authorization.',
      tasks: [
        ['Collect product facts and launch requirements', 'Verify SKU, specifications, materials, packaging, use cases and marketplace requirements. Acceptance: record product facts, missing inputs, scope and launch date.'],
        ['Plan keywords and selling points', 'Use customer needs, competitor evidence and product facts to group keywords and selling points. Acceptance: each main claim links to supporting product information.'],
        ['Write and review Listing copy', 'Prepare titles, bullet points, descriptions and applicable A+ content in the target language. Acceptance: specifications match and unsupported claims are flagged.'],
        ['Produce product images and video', 'Plan images, visual requirements, scripts and required source material. Acceptance: check aspect ratios, language, product appearance and final asset versions.'],
        ['Complete the launch review and plan', 'Check copy, assets, categories, variants, inventory and price information. Acceptance: document review results, open issues, launch steps and observation metrics.'],
      ],
      folders: ['01-Product facts', '02-Keywords and copy', '03-Images and video', '04-Launch review'],
      deliverables: ['Product facts and missing inputs', 'Keyword and selling-point table', 'Listing copy package', 'Product image and video package', 'Launch checklist and plan'],
    },
    {
      id: 'ads-optimization', name: 'Advertising and Optimization', description: 'Plan campaigns and improve budget use and conversion', icon: 'grid',
      brief: 'Product/SKU: to fill in\nPlatform and marketplace: to fill in\nCampaign period and budget: to fill in\nSales and ACOS/ROAS targets: to fill in\nAvailable advertising reports: to fill in\nGoal: prepare an auditable campaign and optimization plan, then track results',
      instructions: 'Use authorized account data or supplied reports. Record attribution windows, currency, time range and budget definitions; missing metrics are not zero. Budget, bid, negative-keyword and campaign-state changes follow user authorization.',
      tasks: [
        ['Define advertising goals and reporting rules', 'Confirm products, marketplace, budget, period and goals; review available account reports. Acceptance: record baseline metrics, attribution windows and missing data.'],
        ['Plan campaign structure and targeting', 'Use product positioning, keyword research and competitors to design campaigns and test groups. Acceptance: define each group’s goal, targets, naming and observation period.'],
        ['Propose keywords, negatives and budgets', 'Prepare keyword groups, negative candidates, budgets and bid recommendations with reasons. Acceptance: reconcile totals and make each proposed change independently reviewable.'],
        ['Track performance and optimization history', 'Analyze spend, sales, clicks and conversion using consistent definitions. Acceptance: record recommendation dates, supporting evidence, execution status and actual outcomes.'],
        ['Review results and plan further tests', 'Compare goals, baseline and actual results while marking insufficient data. Acceptance: deliver a performance review and next-round test list with retain or pause recommendations.'],
      ],
      folders: ['01-Accounts and reports', '02-Campaigns and keywords', '03-Optimization history', '04-Reviews and delivery'],
      deliverables: ['Advertising goals and baseline', 'Campaign structure and budget plan', 'Keyword and negative candidates', 'Optimization and change history', 'Performance review and next tests'],
    },
    {
      id: 'tiktok-content', name: 'TikTok Content and Commerce', description: 'Plan product content, creator partnerships and commerce tests', icon: 'message',
      brief: 'Product/category: to fill in\nTarget country and audience: to fill in\nContent language and style: to fill in\nContent count and schedule: to fill in\nCreator and production budget: to fill in\nGoal: validate selling points and build a reusable commerce content plan',
      instructions: 'Plan content around product facts and the target audience. Distinguish factual claims, demonstrations and creative expression; record sources and usage rights for assets and creator information. Creator outreach, paid cooperation and publishing follow user authorization.',
      tasks: [
        ['Define selling points and audience', 'Collect product facts, use cases, customer needs and demonstrable benefits. Acceptance: produce an evidence-backed selling-point table and flag claims that cannot be used.'],
        ['Plan topics and content tests', 'Analyze reference openings, pacing and product presentation to propose distinct test angles. Acceptance: define the audience, hypothesis, format and metrics for every topic.'],
        ['Write scripts and produce assets', 'Prepare narration, storyboards, subtitles and source-asset requirements. Acceptance: verify product appearance, language, usage rights and delivery specifications.'],
        ['Shortlist creators and plan cooperation', 'Assess audience fit, style and verifiable performance. Acceptance: prepare creator candidates, partnership requirements, budget and questions requiring confirmation.'],
        ['Review commerce results and iterate', 'Compare topics and asset versions using actual content and commerce data. Acceptance: record metric definitions, supported selling points, open hypotheses and next topics.'],
      ],
      folders: ['01-Product and audience', '02-Topics and scripts', '03-Assets and creators', '04-Tests and reviews'],
      deliverables: ['Selling points and audience profile', 'Topics and content calendar', 'Video scripts and asset package', 'Creator shortlist and partnership plan', 'Commerce content test review'],
    },
    {
      id: 'store-operations', name: 'Store Operations and Replenishment', description: 'Track sales, profit and inventory, then plan operating actions', icon: 'box',
      brief: 'Store/marketplace: to fill in\nProduct/SKU scope: to fill in\nOperating period: to fill in\nSales and profit targets: to fill in\nStock, inbound supply and lead times: to fill in\nGoal: prioritize operating actions and manage stock risks and replenishment',
      instructions: 'Use actual orders, expenses, inventory and inbound-supply information. Define currency, time range, costs and profit calculations. Replenishment recommendations record demand assumptions, lead times and safety stock. Purchase, price and inventory changes follow user authorization.',
      tasks: [
        ['Define operating goals and data scope', 'Confirm stores, marketplaces, SKUs, periods and targets; collect sales, expense and stock data. Acceptance: record sources, update dates and missing information.'],
        ['Analyze sales, profit and operating issues', 'Compare targets with actual sales, costs and profit to identify issues. Acceptance: use consistent calculations and distinguish facts, assumptions and unverified causes.'],
        ['Assess inventory and stockout risks', 'Review available stock, inbound supply, recent demand, lead times and seasonality. Acceptance: list stockout, overstock and watch-list products with supporting evidence.'],
        ['Plan replenishment and operating actions', 'Use demand assumptions, lead times and budget to propose replenishment and actions. Acceptance: specify quantities, arrival dates, owners and pending approvals.'],
        ['Review weekly or monthly execution', 'Review goals, issues, actions and actual outcomes to set the next priorities. Acceptance: provide the operating review, issue follow-up list and next check dates.'],
      ],
      folders: ['01-Operations and finance', '02-Inventory and inbound', '03-Replenishment and actions', '04-Periodic reviews'],
      deliverables: ['Operating goals and data definitions', 'Sales and profit analysis', 'Inventory risk checklist', 'Replenishment and operating plan', 'Weekly or monthly operating review'],
    },
  ],
};

/**
 * Return independent localized drafts without creating projects or starting agents.
 * @param locale - Project language, Chinese by default.
 * @returns Five ecommerce templates with task requirements and seed-file names.
 */
export function getProjectTemplates(locale = 'zh') {
  if (locale !== 'zh' && locale !== 'en') throw new Error('Unsupported project template language');
  const labels = locale === 'en'
    ? { goalsFile: 'Project goals.md', checklistFile: 'Delivery checklist.md', goalsHeading: 'Project goals', checklistHeading: 'Delivery checklist' }
    : { goalsFile: '项目目标.md', checklistFile: '交付清单.md', goalsHeading: '项目目标', checklistHeading: '交付清单' };
  return structuredClone(ecommerceCatalog[locale]).map(template => ({
    ...template, ...labels, experts: ['researcher', 'writer', 'reviewer'],
    tasks: template.tasks.map(([title, description]) => ({ title, description })),
  }));
}

const copy = {
  zh: { '项目模板语言': 'zh', '项目目标': '项目目标', '查看模板内容': '查看模板内容', '阶段任务': '阶段任务', '资料目录': '资料目录', '交付清单': '交付清单' },
  en: { '项目模板语言': 'en', '项目目标': 'Project goals', '查看模板内容': 'Preview template contents', '阶段任务': 'Project stages', '资料目录': 'Asset folders', '交付清单': 'Delivery checklist' },
};

function replaceOnce(source, from, to) {
  if (source.split(from).length !== 2) throw new Error('Project template adapter source differs: ' + from.slice(0, 80));
  return source.replace(from, () => to);
}

/**
 * Replace the pinned catalog and seed templates using existing project/task/asset fields.
 * @param files - Verified package entries, including the existing client and service.
 * @returns Package entries with localized UI defaults and project creation seeds.
 */
export function patchProjectTemplates(files) {
  const result = new Map(files);
  let service = files.get('package/lib/service.js').toString('utf8');
  const catalog = service.match(/export const TEMPLATES = \[[\s\S]*?\n\];/g);
  if (catalog?.length !== 1) throw new Error('Project template catalog declaration differs');
  service = replaceOnce(service, catalog[0], 'const ecommerceCatalog = ' + JSON.stringify(ecommerceCatalog) + ';\n' + getProjectTemplates.toString() + '\nexport const TEMPLATES = getProjectTemplates();');
  service = replaceOnce(service, 'templates: TEMPLATES, experts: EXPERTS', 'templates: getProjectTemplates(args.templateLocale), experts: EXPERTS');
  service = replaceOnce(service, 'const template = TEMPLATES.find(t => t.id === args.template);', 'const template = getProjectTemplates(args.templateLocale).find(t => t.id === args.template);');
  service = replaceOnce(service, "description: text(args.description, '描述', 1000, true)", "description: text(args.description ?? template?.brief, '描述', 1000, true)");
  service = replaceOnce(service, '(template?.tasks ?? []).map(title => this.newTask({ title }))', '(template?.tasks ?? []).map(task => this.newTask(task))');
  service = replaceOnce(service, "    this.activity(p, 'project.created'", `    if (template) {
      const seeds = [
        { name: template.goalsFile, kind: 'file', content: '# ' + template.goalsHeading + '\\n\\n' + p.description + '\\n' },
        { name: template.checklistFile, kind: 'file', content: '# ' + template.checklistHeading + '\\n\\n' + template.deliverables.map(item => '- [ ] ' + item).join('\\n') + '\\n' },
        ...template.folders.map(name => ({ name, kind: 'folder' })),
      ];
      for (const seed of seeds) {
        seed.target = await this.assetPath(p, seed.name);
        try {
          await stat(seed.target);
          fail('FILE_EXISTS', seed.name + ' / ' + (args.templateLocale === 'en' ? 'already exists; choose another project directory' : '已存在，请选择其他项目目录'));
        } catch (error) { if (error.code !== 'ENOENT') throw error; }
      }
      for (const seed of seeds) {
        if (seed.kind === 'folder') await mkdir(seed.target);
        else await writeFile(seed.target, seed.content, { flag: 'wx' });
        p.assets.push({ id: id(), parentId: null, name: seed.name, relativePath: seed.name, kind: seed.kind, bytes: seed.content ? Buffer.byteLength(seed.content) : 0, createdAt: now() });
      }
    }
    this.activity(p, 'project.created'`);
  result.set('package/lib/service.js', Buffer.from(service));

  let client = files.get('package/client.js').toString('utf8');
  client = replaceOnce(client, 'function createProjectClient(React, css, dictionaries) {', 'function createProjectClient(React, css, dictionaries) {\n  const templateCopy = ' + JSON.stringify(copy) + ';\n  for (const language of ["zh", "en"]) Object.assign(dictionaries[language], templateCopy[language]);');
  client = replaceOnce(client, '{ archived }, lifetime.current?.signal)', "{ archived, templateLocale: t('项目模板语言') }, lifetime.current?.signal)");
  client = replaceOnce(client, 'template: dialog.template?.id }', "template: dialog.template?.id, templateLocale: t('项目模板语言') }");
  client = replaceOnce(client, "initial: dialog.project?.name ?? ''", "initial: dialog.project?.name ?? dialog.template?.name ?? ''");
  client = replaceOnce(client, "label: t('项目描述'), name: 'description', initial: dialog.project?.description", "label: t(dialog.template ? '项目目标' : '项目描述'), name: 'description', initial: dialog.project?.description ?? dialog.template?.brief");
  client = replaceOnce(client, "t(dialog.template.name)), h(Field", `t(dialog.template.name)), dialog.template && h('details', { className: 'dshpc-template-preview' }, h('summary', null, t('查看模板内容')), ...[['阶段任务', dialog.template.tasks.map(task => task.title)], ['资料目录', dialog.template.folders], ['交付清单', dialog.template.deliverables]].map(([label, items]) => h('div', { key: label }, h('strong', null, t(label)), h('ul', null, items.map(item => h('li', { key: item }, item)))))), h(Field`);
  result.set('package/client.js', Buffer.from(client));
  for (const language of ['zh', 'en']) {
    const key = 'package/locale/' + language + '.json';
    result.set(key, Buffer.from(JSON.stringify({ ...JSON.parse(files.get(key)), ...copy[language] }, null, 2) + '\n'));
  }
  return result;
}
