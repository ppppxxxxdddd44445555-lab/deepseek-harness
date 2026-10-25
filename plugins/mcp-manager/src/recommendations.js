import { recommendationCatalog } from './recommendation-catalog.js';
import { recommendationAdapters, recommendationTemplates } from './recommendation-adapters.js';
import { parseImport } from './import-config.js';
import { UserError, object } from './protocol.js';

export function listRecommendations() {
  return recommendationCatalog.map(({ connection, ...entry }) => ({
    ...entry, connectionKind: connection.kind,
    links: entry.links.filter(link => {
      try { return ['http:', 'https:'].includes(new URL(link.url).protocol); } catch { return false; }
    }),
  }));
}

export async function prepareRecommendation(id, values, developerMode) {
  const entry = recommendationCatalog.find(x => x.id === id);
  if (!entry) throw new UserError('推荐服务不存在。');
  if (entry.status !== 'ready') throw new UserError('此服务待接入，接口补齐后开放连接。');
  object(values);
  if (Object.keys(values).some(k => !entry.fields.some(f => f.key === k))) throw new UserError('配置含有未知字段。');
  for (const field of entry.fields) {
    if (field.required && (typeof values[field.key] !== 'string' || !values[field.key].trim())) throw new UserError(`请填写${field.label}。`);
    if (values[field.key] !== undefined && typeof values[field.key] !== 'string') throw new UserError('配置字段格式不正确。');
  }
  const builder = entry.connection.kind === 'adapter' ? recommendationAdapters.get(entry.connection.adapterId) : recommendationTemplates.get(entry.connection.templateId);
  if (!builder) throw new UserError('接入模块尚未准备好。');
  const config = await builder(values);
  const [row] = parseImport(JSON.stringify({ mcpServers: { [entry.serverId]: { ...config, id: entry.serverId, name: entry.name } } }), developerMode);
  if (row.error) throw new UserError(row.error);
  return { create: true, server: row.server, secrets: row.secrets };
}
