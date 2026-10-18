import { normalizeProducts, parseAssistantResult } from './core.js';

export const PROJECTION_KEY = 'localListingAgent';
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const textOf = message => Array.isArray(message?.content)
  ? message.content.filter(block => block?.type === 'text' && typeof block.text === 'string').map(block => block.text).join('\n')
  : '';

export function initialListingState(header) {
  return { sessionId: header.id, turn: null, turnInvalid: false, active: null, view: { tasks: [], revision: 0 } };
}

function requestOf(message) {
  // Only an admitted native user request may start a Listing task. Tool
  // contexts, attachments and model text cannot grant this source attribution.
  if (message?.source?.kind !== 'user' || typeof message.source.rpcId !== 'string' || !message.source.rpcId) return null;
  const source = textOf(message);
  if (source.length > 2 * 1024 * 1024) return null;
  const matches = [...source.matchAll(/(?:^|\n)[ \t]*```listing-task[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```(?=\s|$)/g)];
  if (!matches.length) return null;
  try {
    const requests = matches.map(match => {
      const value = JSON.parse(match[1]);
      if (!record(value) || value.kind !== 'listing-task' || typeof value.taskId !== 'string' || !value.taskId || value.taskId.length > 200) throw new Error('Invalid task marker');
      return { taskId: value.taskId, products: normalizeProducts(value.products, { maxItems: 50 }), requestId: message.source.rpcId };
    });
    return requests;
  } catch { return null; }
}

function publish(state, row) {
  const rows = state.view.tasks.filter(value => value.taskId !== row.taskId);
  // The durable session remains authoritative. Cap the wire view, not history.
  return { ...state, view: { tasks: [...rows, row].slice(-100), revision: state.view.revision + 1 } };
}

function statusRow(active, status, extra = {}) {
  return { taskId: active.taskId, products: active.products, turn: active.turn, userSeq: active.userSeq, requestId: active.requestId, status, ...extra };
}

/** Pure, synchronous fold over committed standard DSH session events. */
export function reduceListingEvent(state, event) {
  if (event.type === 'turn/start') return { ...state, turn: event.data.turn, turnInvalid: false, active: null };
  if (event.type === 'user/message') {
    const requests = requestOf(event.data);
    if (!requests || state.turn === null) return state;
    if (requests.length > 1) {
      const error = '同一原生请求包含多个 Listing 任务，请为每个任务单独发送。';
      let next = state;
      if (state.active) next = publish(next, statusRow(state.active, 'invalid', { error, completedSeq: event.seq }));
      for (const request of requests) next = publish(next, statusRow({ ...request, turn: state.turn, userSeq: event.seq }, 'invalid', { error, completedSeq: event.seq }));
      return { ...next, active: null, turnInvalid: true };
    }
    const request = requests[0];
    const active = { ...request, turn: state.turn, userSeq: event.seq, candidate: null, parseError: null, assistantSeq: null };
    if (state.active || state.turnInvalid) {
      const error = '同一原生回合包含多个 Listing 请求，请为每个任务单独发送。';
      let next = state.active ? publish(state, statusRow(state.active, 'invalid', { error, completedSeq: event.seq })) : state;
      next = publish(next, statusRow(active, 'invalid', { error, completedSeq: event.seq }));
      return { ...next, active: null, turnInvalid: true };
    }
    return publish({ ...state, active }, statusRow(active, 'running'));
  }
  if (event.type === 'assistant/message') {
    const active = state.active;
    if (!active || event.data.turn !== active.turn || event.data.interrupted === true) return state;
    let candidate = null, parseError = null;
    try { candidate = parseAssistantResult(textOf(event.data.message), { taskId: active.taskId, products: active.products }); }
    catch (error) { parseError = error.message; }
    // Candidate data is host-only until turn/end confirms success; the stable
    // wire view does not change during intermediate model/tool steps.
    return { ...state, active: { ...active, candidate, parseError, assistantSeq: event.seq } };
  }
  if (event.type === 'turn/end') {
    const active = state.active;
    if (!active || event.data.turn !== active.turn) return state.turn === event.data.turn ? { ...state, turn: null } : state;
    const kind = event.data.reason?.kind;
    let row;
    if (kind === 'completed' && active.candidate && !active.parseError) {
      row = statusRow(active, 'completed', { result: active.candidate, assistantSeq: active.assistantSeq, completedSeq: event.seq });
    } else {
      const cancelled = ['aborted', 'interrupted', 'forked', 'user', 'parent', 'disposed'].includes(kind);
      const status = kind === 'completed' ? 'invalid' : cancelled ? 'cancelled' : 'failed';
      const error = active.parseError || (kind === 'completed' ? '本回合没有完整、匹配的 Listing 结构化结果；原始回复保留在聊天中。' : `原生回合未完成（${kind || 'unknown'}）；原始回复保留在聊天中。`);
      row = statusRow(active, status, { error, completedSeq: event.seq });
    }
    return publish({ ...state, turn: null, active: null }, row);
  }
  return state;
}

export function createListingProjection(jsonSchema) {
  return {
    key: PROJECTION_KEY,
    stateVersion: 1,
    stateSchema: jsonSchema,
    init: initialListingState,
    apply: reduceListingEvent,
    wire: { viewSchema: jsonSchema, view: state => state.view },
  };
}
