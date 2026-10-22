'use strict';

/**
 * Durable market-result protocol for DSH 0.2.0-rc.2.
 * Only committed user/message, assistant/message and turn boundaries are folded.
 * The client never replays the session log and the plugin adds no event type.
 */
const Audit=require('./report-audit.cjs');
const { REGIONS } = require('./core.cjs');
const marketplaceIds = new Set(REGIONS.map(region => region.id));
const KEY = 'localMarketAnalysis';
const OPEN = '<dsh-market-analysis-request>';
const CLOSE = '</dsh-market-analysis-request>';
const MAX_JSON = 1_000_000;
const MAX_REPORTS = 50;
const MAX_CANDIDATES = 20;
const MAX_REPORT_BYTES = 2_097_152;
const MAX_VIEW_BYTES = 4_194_304;
const MAX_STATE_BYTES = 8_388_608;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const utf8Bytes = text => new TextEncoder().encode(text).byteLength;
const jsonBytes = value => utf8Bytes(JSON.stringify(value));

function nonempty(value, label, maximum) {
  if (typeof value !== 'string' || !value.trim() || value.length > maximum) {
    throw new TypeError(`${label} must be nonempty text up to ${maximum} characters`);
  }
  return value.trim();
}

function jsonCopy(value, maximum = MAX_JSON) {
  const seen = new Set();
  function visit(item, depth) {
    if (depth > 30) throw new TypeError('JSON nesting is too deep');
    if (item === null || typeof item === 'string' || typeof item === 'boolean') return;
    if (typeof item === 'number' && Number.isFinite(item)) return;
    if (typeof item !== 'object' || seen.has(item)) throw new TypeError('Scope must be lossless JSON');
    const prototype = Object.getPrototypeOf(item);
    if (!Array.isArray(item) && prototype !== Object.prototype && prototype !== null) throw new TypeError('Scope must be plain JSON');
    seen.add(item);
    for (const key of Object.keys(item)) visit(item[key], depth + 1);
    seen.delete(item);
  }
  visit(value, 0);
  const encoded = JSON.stringify(value);
  if (utf8Bytes(encoded) > maximum) throw new RangeError('JSON scope is too large');
  return JSON.parse(encoded);
}

function requestBrief(value) {
  if (!isRecord(value)) throw new TypeError('Research scope must be an object');
  const copy = jsonCopy(value);
  nonempty(copy.query, 'Research query', 500);
  if (!['market','competitor','reviews','compliance','keywords'].includes(copy.type)) throw new TypeError('Unsupported analysis type');
  if (!marketplaceIds.has(copy.region)) throw new TypeError('Unsupported marketplace');
  return copy;
}

/** Shared by the real Client only; the HTML demo source remains separate. */
function buildProtocolPrompt(prompt, request) {
  nonempty(prompt, 'Analysis prompt', 1_000_000);
  const identity=request.version===2?'analysisId':'requestId';
  const productResearch=['market','competitor'].includes(request.brief.type);
  const coverage=productResearch
    ? '报告必须列出“请求条件 / 实际覆盖 / 未完成原因”表，分别记录卡位数、去重商品数、父变体分组数；listingSample 是去重商品目标数，headListings 是头部统计数量，未达到时写明偏差。缺少上架日期时，newProductAge 及新品筛选标记未验证，不能假定已执行。'
    : '报告必须列出“请求条件 / 实际覆盖 / 未完成原因”表；'+({reviews:'记录评论原文条数、涉及商品数、主题提及次数及样本偏差；不把主题提及数当评论数。',keywords:'分别记录工具观察词与模型生成候选词数量，注明语言、来源与周期；没有搜索量数据时写未取得。',compliance:'记录实际检查的产品属性、声明和权利类型；缺少证据不等于违规或不存在。'})[request.brief.type]+'本次不要求无关的市场卡位、父变体、销量汇总或新品指标。';
  const encoded = JSON.stringify(jsonCopy(request)).replace(/</g,'\\u003c').replace(/>/g,'\\u003e');
  if(utf8Bytes(encoded)>MAX_JSON)throw new RangeError('Encoded JSON scope is too large');
  return `${prompt}\n\n` +
    '完成上述分析后，请先正常呈现报告，并在最后追加一个且仅一个 dsh-market-analysis JSON 代码块。' +
    '该代码块供市场工作台读取，必须是最终消息的最后一部分。仅在研究结束后输出；等待授权或还需调用工具时不要输出。' +
    '保持原请求的站点、类目路径、过滤条件和分析类型。最多返回20个候选；没有可确认匹配项时返回 items: []，在 summary 说明原因，不得为满足数量而凑候选。仅填写具体研究对象 query、唯一 id 和基于报告的 reason；' +
    '请勿捏造销量、金额、排名或数据来源。缺少证据时在 summary 和 reason 中明确说明待验证。' +
    coverage +
    '同一父变体、重复卡位或无法确认互不重叠的销量区间不得求和，不能称为销量下限；只能逐条展示观测值及来源、周期、变体限制。摘要和候选理由也必须遵守。' +
    '在 JSON 中追加 audit：verification 为 verified/partial/unverified（仅为模型声明，非外部认证）；coverage 每项为 key、actual、status、reason。key 对应原请求的 query、非空 brand/seller/checkTypes、region、period、subtype、日期、listingSample、headListings、newProductAge 及非空 asins/categories/filters/manualCategoryText；actual 保留原值类型，复杂数组或对象用 JSON 字符串，无数据用 null。status 使用上述三值。' +
    'audit.evidence 最多20条关键证据，每条为唯一 id、kind（user/tool/history/inference）、claim、excerpt（原文短摘录，推断可为空），可选 url、sourceDate、period；tool 只用于本次请求的成功工具返回，history 用于历史复用。url 与 excerpt 必须同时原样出现在对应工具返回中，否则标为未核对；系统只核对摘录对应，不证明推断正确或外部事实真实。user 摘录须来自本次确认资料，缺少包装、图片或规格不能补造；不要自行输出 sourceMatch 或 loggedAt。没有证据时 evidence=[]，正文、摘要和候选均保留限制。' +
    '正文涉及字符数、字节、词频、去重、比例或单位价格时，在 audit.calculations 提供对应原始输入，最多10项；每项为唯一 id、operation、input、可选 label 和 reported（正文申报值）。operation/input：characters 或 utf8Bytes 用 {text}；wordFrequency 用 {text,word}；duplicates 用 {text}；overlap 用 {text,otherText}；percentage 用 {numerator,denominator}（样本整数，非增长率）；unitPrice 用 {price,quantity}（包装数量必须已确认）；uniqueCount 用 {values:[文本]}。duplicates/overlap 的 reported 为词数组，其余为数字。字符按 Unicode 代码点含空格计数；词按字母数字分词、小写比较；比例与单价保留两位小数。不要自行填 calculated 或 matches；程序会复算并标出不一致。输入仍需对应来源；没有数据时 calculations=[]，不声称已完成程序核对，不推算未知包装数量。' +
    (productResearch?'可选 sales 只在取得原始观测后填写：nonOverlapping 是否已确认互不重叠、source 为可核对URL、period 同原请求、unit 固定 units、observations 为 groupId（去重销售分组ID）和非负整数 lowerBound；自定义周期还需 startDate/endDate。不能确认去重时 nonOverlapping=false，缺销量来源则不填 sales。':'本次省略无关的 sales 字段。')+'所有证据限制须在正文保留。' +
    `${identity} 必须逐字复制以下请求数据。结构如下（示例内容需替换）：\n` +
    '```dsh-market-analysis\n' +
    JSON.stringify({[identity]:request[identity],summary:'报告结论与证据限制',audit:{verification:'unverified',coverage:[]},items:[{id:'candidate-1',query:'具体市场或产品关键词',reason:'选择依据、来源或待验证事项'}]}) +
    '\n```\n' +
    '以下是用户已确认的研究范围数据：\n' + OPEN + encoded + CLOSE;
}

function buildReportPrompt({ prompt, brief, requestId }) {
  return buildProtocolPrompt(prompt,{version:1,requestId:nonempty(requestId,'Request ID',160),brief:requestBrief(brief)});
}

/** Native DSH owns admission and chooses its RPC identity only when the user sends. */
function buildNativeReportPrompt({ prompt, brief, analysisId }) {
  return buildProtocolPrompt(prompt,{version:2,analysisId:nonempty(analysisId,'Analysis ID',160),brief:requestBrief(brief)});
}

function textContent(message) {
  return Array.isArray(message?.content)
    ? message.content.filter(block => block?.type === 'text' && typeof block.text === 'string').map(block => block.text).join('\n')
    : '';
}

function readRequest(message) {
  if (message?.source?.kind !== 'user' || typeof message.source.rpcId !== 'string') return null;
  const text = textContent(message).trimEnd();
  const begin=text.indexOf(OPEN),end=text.indexOf(CLOSE,begin+OPEN.length);
  if(begin<0 || end<begin || text.indexOf(OPEN,begin+OPEN.length)!==-1 || text.indexOf(CLOSE)!==end || text.indexOf(CLOSE,end+CLOSE.length)!==-1)return null;
  const raw=text.slice(begin+OPEN.length,end);
  if (utf8Bytes(raw) > MAX_JSON) return null;
  try {
    const request = JSON.parse(raw);
    if(!isRecord(request))return null;
    const requestId=nonempty(message.source.rpcId,'Request ID',160),brief=requestBrief(request.brief);
    if(request.version===1 && request.requestId===message.source.rpcId && text.endsWith(CLOSE))return {requestId,brief};
    if(request.version===2)return {requestId,analysisId:nonempty(request.analysisId,'Analysis ID',160),brief};
    return null;
  } catch { return null; }
}

function readAnswer(event, active) {
  if (event.data?.interrupted === true || event.data?.turn !== active.turn) return null;
  const message = event.data?.message;
  if (!Array.isArray(message?.content) || message.content.some(block => block?.type === 'tool-call')) return null;
  const text = textContent(message).trimEnd();
  const matches = [...text.matchAll(/```dsh-market-analysis[ \t]*\r?\n([\s\S]*?)\r?\n```/g)];
  if (matches.length !== 1 || matches[0].index + matches[0][0].length !== text.length) return null;
  if (matches[0][1].length > MAX_JSON) return null;
  try {
    const answer = JSON.parse(matches[0][1]);
    const identityMatches=active.analysisId?answer?.analysisId===active.analysisId:answer?.requestId===active.requestId;
    if (!isRecord(answer) || !identityMatches || !Array.isArray(answer.items) || answer.items.length > MAX_CANDIDATES) return null;
    // Bound repeated wire scope before materializing any candidate objects. Scope
    // references remain shared in memory; JSON transport will repeat them.
    if (jsonBytes(active.brief) * (answer.items.length+1) + utf8Bytes(matches[0][1]) > MAX_REPORT_BYTES - 1024) {
      return {error:'The structured report exceeds the size limit. Use fewer categories or candidates and retry.'};
    }
    const seen = new Set();
    const items = answer.items.map(item => {
      if (!isRecord(item)) throw new TypeError('Invalid report candidate');
      const id = nonempty(item.id,'Candidate ID',120);
      if (seen.has(id)) throw new TypeError('Duplicate report candidate');
      seen.add(id);
      return {id,brief:{...active.brief,query:nonempty(item.query,'Candidate query',500),asins:[]},reason:nonempty(item.reason,'Candidate reason',2000)};
    });
    const title = answer.title === undefined ? '' : nonempty(answer.title,'Report title',200);
    const summary = nonempty(answer.summary,'Report summary',4000);
    const audit=Audit.normalizeAudit(answer.audit,active.brief,active.observations||[]);
    return {title,summary,items,brief:active.brief,...audit?{audit}:{}};
  } catch { return null; }
}

function outcome(view, request, status, error) {
  const {requestId,analysisId,brief,submittedAt}=request;
  const entry = {requestId,...analysisId?{analysisId}:{},...brief?{brief}:{},...submittedAt?{submittedAt}:{},status,...error ? {error} : {}};
  return boundedView({...view,outcomes:[...view.outcomes.filter(item => item.requestId !== requestId),entry].slice(-MAX_REPORTS)});
}

function boundedView(view) {
  if (jsonBytes(view) <= MAX_VIEW_BYTES) return view;
  let reports = [...view.reports];
  const outcomes=[...view.outcomes];
  while(jsonBytes({...view,reports,outcomes})>MAX_VIEW_BYTES) {
    const oldest=outcomes.shift();
    if(oldest)reports=reports.filter(report=>report.requestId!==oldest.requestId);
    else if(reports.length)reports.shift();
    else break;
  }
  return {...view,reports,outcomes};
}

function validTimestamp(value) { return typeof value==='string' && Number.isFinite(Date.parse(value)); }

function validateView(value) {
  if (!isRecord(value) || !Array.isArray(value.reports) || !Array.isArray(value.outcomes) || value.reports.length > MAX_REPORTS || value.outcomes.length > MAX_REPORTS) throw new TypeError('Invalid market projection view');
  for (const item of value.outcomes) {
    if (!isRecord(item) || !['running','completed','failed','stopped'].includes(item.status)) throw new TypeError('Invalid market outcome');
    nonempty(item.requestId,'Outcome request ID',160);
    if(item.analysisId!==undefined)nonempty(item.analysisId,'Outcome analysis ID',160);
    if(item.brief!==undefined)requestBrief(item.brief);
    if(item.submittedAt!==undefined && !validTimestamp(item.submittedAt))throw new TypeError('Invalid submission time');
    if(item.analysisId!==undefined && (!item.brief || !validTimestamp(item.submittedAt)))throw new TypeError('Native outcome needs its original request scope');
    if (item.error !== undefined) nonempty(item.error,'Outcome error',2000);
  }
  for (const report of value.reports) {
    if (!isRecord(report) || report.status !== 'completed' || !Array.isArray(report.items) || report.items.length > MAX_CANDIDATES) throw new TypeError('Invalid completed market report');
    if(report.brief!==undefined || report.items.length===0)requestBrief(report.brief);
    nonempty(report.sessionId,'Report session ID',160);
    nonempty(report.requestId,'Report request ID',160);
    if(report.analysisId!==undefined)nonempty(report.analysisId,'Report analysis ID',160);
    if (typeof report.completedAt !== 'string' || !Number.isFinite(Date.parse(report.completedAt))) throw new TypeError('Invalid completion time');
    nonempty(report.summary,'Report summary',4000);
    if(report.audit!==undefined) {
      const normalized=Audit.normalizeAudit(report.audit,report.audit?.requested);
      if(JSON.stringify(normalized)!==JSON.stringify(report.audit))throw new TypeError('Invalid report audit');
    }
    for (const candidate of report.items) {
      nonempty(candidate.id,'Candidate ID',120);
      nonempty(candidate.reason,'Candidate reason',2000);
      if (!isRecord(candidate.brief) || !marketplaceIds.has(candidate.brief.region)) throw new TypeError('Invalid candidate scope');
      nonempty(candidate.brief.query,'Candidate query',500);
    }
  }
  if (jsonBytes(value) > MAX_VIEW_BYTES) throw new RangeError('Market projection exceeds the view size limit');
  return value;
}

/** A Zod-compatible parse face avoids any third-party Host runtime dependency. */
const viewSchema = {parse:validateView};
const stateSchema = {parse(value) {
  if (!isRecord(value) || !Number.isSafeInteger(value.inheritedEventCount) || value.inheritedEventCount < 0 ||
      !(value.currentTurn === null || Number.isSafeInteger(value.currentTurn))) throw new TypeError('Invalid market projection state');
  nonempty(value.sessionId,'Session ID',160);
  validateView(value.view);
  if (value.active !== null) {
    if (!isRecord(value.active) || !Number.isSafeInteger(value.active.turn)) throw new TypeError('Invalid active market request');
    nonempty(value.active.requestId,'Request ID',160);
    if(value.active.analysisId!==undefined)nonempty(value.active.analysisId,'Analysis ID',160);
    if(value.active.submittedAt!==undefined && !validTimestamp(value.active.submittedAt))throw new TypeError('Invalid submission time');
    requestBrief(value.active.brief);
    if(value.active.observations!==undefined){
      if(!Array.isArray(value.active.observations)||value.active.observations.length>10||value.active.observations.some(item=>!isRecord(item)||typeof item.text!=='string'||item.text.length>50000||!validTimestamp(item.loggedAt)))throw new TypeError('Invalid current tool observations');
    }
  }
  return jsonCopy(value,MAX_STATE_BYTES);
}};

function createReportProjection() {
  return {
    key:KEY,
    stateVersion:6,
    stateSchema,
    init(header, inheritedEventCount = 0) {
      return {sessionId:nonempty(header.id,'Session ID',160),inheritedEventCount,currentTurn:null,active:null,answer:null,view:{reports:[],outcomes:[]}};
    },
    apply(state,event) {
      if (!event || event.seq < state.inheritedEventCount) return state;
      if (event.type === 'turn/start') {
        if (!Number.isSafeInteger(event.data?.turn)) return state;
        const view = state.active ? outcome(state.view,state.active,'failed','The previous analysis turn ended without a completed report.') : state.view;
        return {...state,currentTurn:event.data.turn,active:null,answer:null,view};
      }
      if (event.type === 'user/message' && event.data?.source?.kind === 'user') {
        let request = readRequest(event.data);
        if(request) {
          let submittedAt;
          try { if(Number.isFinite(event.time))submittedAt=new Date(event.time).toISOString(); } catch {}
          request=submittedAt?{...request,submittedAt}:null;
        }
        if ((!request && !state.active) || state.currentTurn === null) return state;
        let view = state.active ? outcome(state.view,state.active,'failed','A later user request changed the active analysis.') : state.view;
        if (!request) return {...state,active:null,answer:null,view};
        view = outcome(view,request,'running');
        return {...state,active:{...request,turn:state.currentTurn},answer:null,view};
      }
      if (!state.active) return state;
      if(event.type==='tool/result'&&event.data?.turn===state.active.turn&&!event.data.message?.isError){
        const text=textContent(event.data.message);
        if(text&&text.length<=50000&&Number.isFinite(event.time)){
          const observation={text,loggedAt:new Date(event.time).toISOString()};
          return {...state,active:{...state.active,observations:[...(state.active.observations||[]),observation].slice(-10)}};
        }
      }
      if (event.type === 'assistant/message') {
        if (event.data?.turn !== state.active.turn) return state;
        return {...state,answer:readAnswer(event,state.active)};
      }
      if (event.type !== 'turn/end' || event.data?.turn !== state.active.turn) return state;
      const {requestId} = state.active;
      let view;
      if (event.data.reason?.kind === 'completed' && state.answer && !state.answer.error && Number.isFinite(event.time)) {
        let completedAt;
        try { completedAt = new Date(event.time).toISOString(); } catch {}
        if (completedAt) {
          const report = {status:'completed',sessionId:state.sessionId,requestId,...state.active.analysisId?{analysisId:state.active.analysisId}:{},completedAt,...state.answer};
          view = outcome({...state.view,reports:[...state.view.reports.filter(item => item.requestId !== requestId),report].slice(-MAX_REPORTS)},state.active,'completed');
        }
      }
      if (!view) {
        const kind = event.data.reason?.kind;
        const reason = kind === 'completed' ? state.answer?.error || 'The conversation finished without a valid structured market result. Open its report to review or retry.'
          : `The analysis turn did not complete (${typeof kind === 'string' ? kind.slice(0,80) : 'unknown'}). Open the conversation for details.`;
        view = kind==='aborted'&&event.data.reason.reason?.kind==='user'
          ? outcome(state.view,state.active,'stopped') : outcome(state.view,state.active,'failed',reason);
      }
      return {...state,currentTurn:null,active:null,answer:null,view};
    },
    wire:{viewSchema,view:state => state.view},
  };
}

module.exports = {KEY,buildReportPrompt,buildNativeReportPrompt,createReportProjection};
