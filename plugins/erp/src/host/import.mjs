import { dataError, hasSupportedHeaders, headerKey, normalizeRows, validateContext } from './normalize.mjs';

/** RFC 4180-style CSV and Amazon TSV; no filesystem reads and no partial commits. */
export function parseDelimited(text) {
  if (typeof text !== 'string' || text.length > 32 * 1024 * 1024) throw dataError('IMPORT_INVALID', '导入文件必须是小于 32 MB 的 CSV/TSV 文本');
  const source = text.replace(/^\uFEFF/, '');
  let inQuote = false; let tabs = 0; let commas = 0;
  for (const ch of source) { if (ch === '"') inQuote = !inQuote; if (!inQuote && (ch === '\n' || ch === '\r')) break; if (!inQuote && ch === '\t') tabs++; if (!inQuote && ch === ',') commas++; }
  const separator = tabs > commas ? '\t' : ',';
  const rows = []; let row = []; let cell = ''; let quoted = false; let quoteEnded = false;
  function finishCell() { row.push(cell); cell = ''; quoteEnded = false; }
  function finishRow() { finishCell(); if (row.some(value => value !== '')) rows.push(row); row = []; }
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') { if (source[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; quoteEnded = true; } } else cell += ch;
    } else if (ch === '"') {
      if (cell || quoteEnded) throw dataError('IMPORT_INVALID', '引号必须从字段开头开始');
      quoted = true;
    } else if (ch === separator) finishCell();
    else if (ch === '\r' || ch === '\n') { if (ch === '\r' && source[i + 1] === '\n') i++; finishRow(); }
    else { if (quoteEnded) throw dataError('IMPORT_INVALID', '结束引号后存在多余字符'); cell += ch; }
  }
  if (quoted) throw dataError('IMPORT_INVALID', 'CSV/TSV 引号未闭合');
  if (cell || row.length || quoteEnded) finishRow();
  return rows;
}
export function parseImport(text, context = {}) {
  validateContext(context);
  const matrix = parseDelimited(text);
  if (matrix.length < 2) throw dataError('IMPORT_INVALID', '导入文件没有数据记录，不替换现有缓存');
  const headers = matrix[0].map(value => value.trim());
  if (headers.some(header => !header) || new Set(headers.map(headerKey)).size !== headers.length) throw dataError('IMPORT_INVALID', '字段名为空或重复');
  if (!hasSupportedHeaders(context.resource, headers)) throw dataError('IMPORT_INVALID', '不支持此报表字段；请使用所选资源的 Amazon 商品、订单或 FBA 报表');
  const records = matrix.slice(1).map((cells, index) => {
    if (cells.length !== headers.length) throw dataError('IMPORT_INVALID', `第 ${index + 2} 行字段数量不匹配`);
    return Object.fromEntries(headers.map((header, i) => [header, cells[i]]));
  });
  const rows = normalizeRows(context.resource, records, context);
  return { resource: context.resource, storeId: context.storeId, marketplace: 'US', rows, complete: true, coverage: context.range ? { start: context.range.start, end: context.range.end } : null, source: 'import', fetchedAt: new Date().toISOString() };
}
