'use strict';
const Audit=require('./report-audit.cjs');

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function text(value, label, limit, required = false) {
  if (value === undefined || value === null) {
    if (required) throw new TypeError(`${label} must be nonempty text`);
    return '';
  }
  if (typeof value !== 'string') throw new TypeError(`${label} must be text`);
  const normalized = value.trim();
  if (normalized.length > limit) throw new RangeError(`${label} exceeds ${limit} characters`);
  if (required && !normalized) throw new TypeError(`${label} must be nonempty text`);
  return normalized;
}

function timestamp(input) {
  if (typeof input !== 'string') throw new TypeError('Completion timestamp must be ISO text');
  const value = input.trim();
  const parts = value.match(/^(\d{4}-\d{2}-\d{2})T([0-2]\d):([0-5]\d):([0-5]\d)(?:\.\d{1,3})?(?:Z|[+-][0-2]\d:[0-5]\d)$/);
  const milliseconds = Date.parse(value);
  if (!parts || Number(parts[2]) > 23 || !Number.isFinite(milliseconds)) throw new Error('Invalid completion timestamp');
  const calendar = new Date(`${parts[1]}T00:00:00.000Z`);
  if (!Number.isFinite(calendar.getTime()) || calendar.toISOString().slice(0, 10) !== parts[1]) {
    throw new Error('Invalid completion timestamp');
  }
  return new Date(milliseconds).toISOString();
}

/** Admission/running events are never a source of followable analysis candidates. */
function normalizeCompletedReport(Core, input, normalizeBrief) {
  if (!Core || typeof Core.createBrief !== 'function') throw new TypeError('Core brief validator is required');
  if (!isRecord(input) || input.status !== 'completed') throw new Error('An explicitly completed analysis report is required');
  const sessionId = text(input.sessionId, 'Session ID', 160, true);
  const completedAt = timestamp(input.completedAt);
  if (!Array.isArray(input.items) || input.items.length > 100) {
    throw new Error('A completed report needs an array of up to 100 analysis candidates');
  }
  const ids = new Set();
  const items = input.items.map(candidate => {
    if (!isRecord(candidate)) throw new TypeError('Invalid analysis candidate');
    const id = text(candidate.id, 'Candidate ID', 120, true);
    if (ids.has(id)) throw new Error('Duplicate analysis candidate ID');
    ids.add(id);
    const brief = normalizeBrief ? normalizeBrief(candidate.brief) : Core.createBrief(candidate.brief);
    const reason = text(candidate.reason, 'Candidate reason', 2000, true);
    return { id, brief, reason };
  });
  const report = { status: 'completed', sessionId, completedAt,
    title: text(input.title, 'Report title', 200), summary: text(input.summary, 'Report summary', 4000, items.length===0), items };
  if(input.brief!==undefined || items.length===0) {
    if(!isRecord(input.brief))throw new TypeError('An empty report needs its original research scope');
    report.brief=normalizeBrief?normalizeBrief(input.brief):{...input.brief,...Core.createBrief(input.brief)};
  }
  if(input.audit!==undefined)report.audit=Audit.normalizeAudit(input.audit,input.audit?.requested);
  if (input.id !== undefined && input.id !== null) report.id = text(input.id, 'Report ID', 120, true);
  if (input.requestId !== undefined && input.requestId !== null) report.requestId = text(input.requestId, 'Request ID', 160, true);
  if (input.preview !== undefined && typeof input.preview !== 'boolean') throw new TypeError('Preview flag must be boolean');
  if (input.preview === true) report.preview = true;
  return report;
}

// Explicit IDs and completion time keep bookmark creation deterministic for this pure boundary.
function bookmarkId(report, candidateId) {
  const identity = JSON.stringify([report.sessionId, report.completedAt, report.id || '', candidateId]);
  let hash = 14695981039346656037n;
  for (let index = 0; index < identity.length; index += 1) {
    hash = ((hash ^ BigInt(identity.charCodeAt(index))) * 1099511628211n) & 0xffffffffffffffffn;
  }
  return `analysis-${hash.toString(16).padStart(16, '0')}`;
}

/** Only explicit selected report candidates can become saved follows. */
function createSelectedBookmarks(Core, normalizedReport, selectedIds, normalizeBrief) {
  if (!Core || typeof Core.createBookmark !== 'function') throw new TypeError('Core bookmark factory is required');
  const report = normalizeCompletedReport(Core, normalizedReport, normalizeBrief);
  const selection = Array.isArray(selectedIds) || selectedIds instanceof Set ? [...selectedIds] : [];
  const selected = new Set(selection.filter(id => typeof id === 'string'));
  const identities = new Set(), bookmarks = [];
  for (const candidate of report.items) {
    if (!selected.has(candidate.id)) continue;
    const brief = candidate.brief;
    const identity = JSON.stringify([brief.query.toLowerCase(), brief.region, brief.type]);
    if (identities.has(identity)) continue;
    identities.add(identity);
    const bookmark=Core.createBookmark(brief, { id: bookmarkId(report, candidate.id), createdAt: report.completedAt });
    bookmarks.push(normalizeBrief?{...normalizeBrief(brief),id:bookmark.id,createdAt:bookmark.createdAt}:bookmark);
  }
  return bookmarks;
}

module.exports = { normalizeCompletedReport, createSelectedBookmarks };
