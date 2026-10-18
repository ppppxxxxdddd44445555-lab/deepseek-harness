import { SCENARIOS } from './core.js';

/** Explicit, text-only migration. Never imports prototype products into the live library. */
export function convertLegacy(input) {
  const maxBytes = 2 * 1024 * 1024;
  const raw = typeof input === 'string' ? input : JSON.stringify(input);
  if (typeof raw !== 'string' || new TextEncoder().encode(raw).length > maxBytes) throw new Error('原型快照必须小于 2 MiB。');
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error('原型快照不是有效 JSON。'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('原型快照应为 JSON 对象。');
  const lines = ['HTML 原型草稿迁移资料', '以下是用户显式导入的旧草稿，产品事实与演示数据均未经核实，不能作为已验证来源或真实模型运行记录。'];
  const add = (label, field) => {
    if (typeof field === 'string' && field.trim()) lines.push(`${label}：${field}`);
    else if (Array.isArray(field)) {
      const text = field.filter(item => typeof item === 'string').join('\n');
      if (text) lines.push(`${label}：\n${text}`);
    }
  };
  const scenario = SCENARIOS.some(row => row.id === value.scenario) ? value.scenario : 'create';
  lines.push(`迁移场景：${scenario}`);
  add('创作需求', value.prompt);
  if (value.fields && typeof value.fields === 'object') {
    for (const [key, field] of Object.entries(value.fields)) if (typeof field === 'string') add(`原表单 ${key}`, field);
  }
  for (const product of Array.isArray(value.customProducts) ? value.customProducts : []) {
    if (!product || typeof product !== 'object') continue;
    add('手动商品', product.name); add('品牌', product.brand); add('提供的卖点', product.features);
  }
  for (const attachment of Array.isArray(value.attachments) ? value.attachments : []) {
    if (attachment && typeof attachment === 'object') {
      add('文本附件名称', attachment.name);
      add('文本附件', attachment.text ?? attachment.content);
    }
  }
  const appendResult = (result, label) => {
    if (!result || !Array.isArray(result.items)) return;
    lines.push(label);
    for (const item of result.items) {
      if (!item || typeof item !== 'object') continue;
      add('旧稿商品', item.name); add('编辑后的标题', item.title);
      add('编辑后的描述', item.bullets); add('关键词', item.keywords); add('旧稿原始资料', item.source);
    }
  };
  appendResult(value.result, '当前草稿（未经核实）：');
  for (const entry of Array.isArray(value.history) ? value.history : []) if (entry && typeof entry === 'object') appendResult(entry.result, '历史草稿（未经核实）：');
  const output = lines.join('\n\n');
  if (new TextEncoder().encode(output).length > maxBytes) throw new Error('迁移文本超过 2 MiB，请拆分快照后重试。');
  return output;
}
