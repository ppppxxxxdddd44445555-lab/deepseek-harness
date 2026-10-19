const randomUUID = () => globalThis.crypto.randomUUID();
import { createDemoData, emptyData } from '../core/demo.mjs';
import { aggregateMetrics, rowsForRange, mergeLogs, buildAiContext } from '../core/index.mjs';
import { applyManagement } from './prototype-management.mjs';

export class AdsService {
  constructor({ dataset, mode = 'demo', operator = '本机操作者', persist = async () => {}, catalogSource } = {}) {
    this.mode = mode; this.operator = operator; this.persist = persist;
    this.data = structuredClone(dataset || (mode === 'demo' ? createDemoData() : emptyData()));
    this.catalogSource=catalogSource;
    this.drafts = new Map(); this.results = new Map(); this.queue = Promise.resolve();
  }
  async dispatch(action, args = {}, caller = 'ui') {
    if(this.catalogSource)this.data=this.catalogSource();
    if(action==='connection')return{mode:this.mode,configured:false,source:this.mode==='demo'?'fictional_sample_data':'not_connected'};
    if(action==='prepare'){
      if(this.mode!=='demo')throw Error('NOT_CONNECTED');
      const proposed=applyManagement(this.data,args,this.operator);return{mode:'demo',previewOnly:true,count:proposed.result.count,message:'仅检查示例操作参数，尚未执行。示例模式请在对应窗口确认；真实模式的计划可在连接与数据中查看。'};
    }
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
    if (action === 'manage') {
      if (caller !== 'ui') throw Error('USER_ONLY');
      if (this.mode !== 'demo') throw Error('NOT_CONNECTED');
      if (typeof args.requestId !== 'string' || !args.requestId) throw Error('INVALID_REQUEST');
      const key = 'manage/' + args.requestId, fingerprint = JSON.stringify(args);
      const job = this.queue.then(async () => {
        const previous = this.results.get(key);
        if (previous) { if (previous.fingerprint !== fingerprint) throw Error('REQUEST_CONFLICT'); return previous.result; }
        const next = applyManagement(this.data, args, this.operator);
        await this.persist(next.data); this.data = next.data;
        this.results.set(key, { fingerprint, result: next.result }); return next.result;
      });
      this.queue = job.catch(() => {}); return job;
    }
    if (action === 'draft') {
      if (this.mode !== 'demo') throw new Error('NOT_CONNECTED');
      const entityType = args.entityType || 'campaigns', entityId = args.entityId || args.campaignId;
      const fields = { campaigns: ['budget', 'status', 'biddingStrategy'], adGroups: ['defaultBid', 'status'],
        keywords: ['bid', 'status'], targets: ['bid', 'status'], placements: ['adjustment'], ads: ['status'] };
      if (!Object.hasOwn(fields, entityType) || !fields[entityType].includes(args.field)) throw new Error('INVALID_TARGET_OR_FIELD');
      const row = this.data[entityType].find(c => c.storeId === args.storeId && c.id === entityId);
      if (!row || row.status === 'archived') throw new Error('INVALID_TARGET_OR_FIELD');
      if (Object.hasOwn(args, 'expectedValue') && args.expectedValue !== row[args.field]) throw new Error('STALE_DRAFT');
      if (args.field === 'budget' && (typeof args.value !== 'number' || !Number.isFinite(args.value) || args.value <= 0 || args.value > 1000000))
        throw new Error('INVALID_BUDGET');
      if (args.field === 'status' && !['enabled', 'paused'].includes(args.value)) throw new Error('INVALID_STATUS');
      if (['bid', 'defaultBid'].includes(args.field) && (typeof args.value !== 'number' || !Number.isFinite(args.value) || args.value <= 0 || args.value > 1000000)) throw new Error('INVALID_BID');
      if (args.field === 'adjustment' && (typeof args.value !== 'number' || !Number.isFinite(args.value) || !Number.isInteger(args.value) || args.value < 0 || args.value > 900)) throw new Error('INVALID_ADJUSTMENT');
      if (args.field === 'biddingStrategy' && !['fixed', 'down', 'upDown'].includes(args.value)) throw new Error('INVALID_STRATEGY');
      if (args.field === 'biddingStrategy' && row.adType !== 'SP') throw new Error('INVALID_TARGET_OR_FIELD');
      const draft = { id: randomUUID(), storeId: row.storeId, campaignId: entityType === 'campaigns' ? row.id : row.campaignId,
        adGroupId: entityType === 'adGroups' ? row.id : row.adGroupId, entityType, entityId, name: row.name || row.text, adType: row.adType,
        currency: row.currency, field: args.field, before: row[args.field], after: args.value, version: row.version || 0,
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
        const row = this.data[draft.entityType].find(c => c.storeId === draft.storeId && c.id === draft.entityId);
        if (!row || (row.version || 0) !== draft.version || row[draft.field] !== draft.before) throw new Error('STALE_DRAFT');
        const next = structuredClone(this.data), updated = next[draft.entityType].find(c => c.storeId === draft.storeId && c.id === draft.entityId);
        updated[draft.field] = draft.after; updated.version = (updated.version || 0) + 1;
        const time = new Date().toISOString(), id = randomUUID();
        const operation = { id, source: 'dsh', storeId: row.storeId, campaignId: draft.campaignId, adGroupId: draft.adGroupId,
          adType: row.adType, entityId: row.id, entityType: draft.entityType, entityName: draft.name,
          field: draft.field, before: draft.before, after: draft.after, currency: row.currency, versionAfter: updated.version,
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
