const randomUUID = () => globalThis.crypto.randomUUID();
import { createDemoData, emptyData } from '../core/demo.mjs';
import { aggregateMetrics, rowsForRange, mergeLogs, buildAiContext } from '../core/index.mjs';

export class AdsService {
  constructor({ dataset, mode = 'demo', operator = '本机操作者', persist = async () => {} } = {}) {
    this.mode = mode; this.operator = operator; this.persist = persist;
    this.data = structuredClone(dataset || (mode === 'demo' ? createDemoData() : emptyData()));
    this.drafts = new Map(); this.results = new Map(); this.queue = Promise.resolve();
  }
  async dispatch(action, args = {}, caller = 'ui') {
    if (action === 'snapshot') return { data: structuredClone(this.data), mode: this.mode, operator: this.operator, connected: false };
    if (action === 'query') {
      const scope = args.scope || {}, view = args.view || 'campaigns';
      const rows = rowsForRange(this.data, scope, view, args.range);
      const normalizedRows = view === 'logs' ? mergeLogs(rows) : rows;
      const metricRows = ['logs', 'negatives'].includes(view) ? rowsForRange(this.data, scope, scope.adGroupId ? 'adGroups' : 'campaigns', args.range) : rows;
      return { mode: this.mode, source: this.mode === 'demo' ? 'fictional_sample_data' : 'not_connected',
        rows: structuredClone(normalizedRows), total: normalizedRows.length, sourceRecordCount: rows.length, range: args.range || this.data.range,
        metrics: aggregateMetrics(metricRows, { currency: 'USD', rates: this.data.rates || { USD: 1 } }) };
    }
    if (action === 'context') return buildAiContext({ data: this.data, ...args, mode: this.mode });
    if (action === 'draft') {
      if (this.mode !== 'demo') throw new Error('NOT_CONNECTED');
      const row = this.data.campaigns.find(c => c.storeId === args.storeId && c.id === args.campaignId);
      if (!row || !['budget', 'status'].includes(args.field)) throw new Error('INVALID_TARGET_OR_FIELD');
      if (args.field === 'budget' && (typeof args.value !== 'number' || !Number.isFinite(args.value) || args.value <= 0 || args.value > 1000000))
        throw new Error('INVALID_BUDGET');
      if (args.field === 'status' && !['enabled', 'paused'].includes(args.value)) throw new Error('INVALID_STATUS');
      const draft = { id: randomUUID(), storeId: row.storeId, campaignId: row.id, name: row.name, adType: row.adType,
        currency: row.currency, field: args.field, before: row[args.field], after: args.value, version: row.version,
        createdBy: caller, createdAt: new Date().toISOString(), mode: 'demo' };
      this.drafts.set(draft.id, draft); return structuredClone(draft);
    }
    if (action === 'simulate') {
      if (caller !== 'ui') throw new Error('USER_ONLY');
      if (this.mode !== 'demo') throw new Error('NOT_CONNECTED');
      const job = this.queue.then(async () => {
        if (this.results.has(args.draftId)) return this.results.get(args.draftId);
        const draft = this.drafts.get(args.draftId);
        if (!draft) throw new Error('INVALID_DRAFT');
        const row = this.data.campaigns.find(c => c.storeId === draft.storeId && c.id === draft.campaignId);
        if (!row || row.version !== draft.version || row[draft.field] !== draft.before) throw new Error('STALE_DRAFT');
        const next = structuredClone(this.data), updated = next.campaigns.find(c => c.storeId === draft.storeId && c.id === draft.campaignId);
        updated[draft.field] = draft.after; updated.version++;
        const time = new Date().toISOString(), id = randomUUID();
        const operation = { id, source: 'dsh', storeId: row.storeId, campaignId: row.id, adType: row.adType, entityId: row.id,
          field: draft.field, before: draft.before, after: draft.after, currency: row.currency,
          occurredAt: time, actor: this.operator, origin: 'DSH', method: draft.createdBy === 'agent' ? 'ai_assisted' : 'manual',
          status: 'success', correlationId: id, simulated: true };
        next.logs.push(operation, { ...operation, id: 'platform-' + id, sourceEventId: 'platform-' + id,
          source: 'amazon', actor: null, origin: null, simulated: true });
        await this.persist(next);
        this.data = next;
        const result = { mode: 'demo', simulated: true, operationId: id, field: draft.field, value: draft.after };
        this.results.set(draft.id, result); return result;
      });
      this.queue = job.catch(() => {});
      return job;
    }
    throw new Error('UNKNOWN_ACTION');
  }
}
