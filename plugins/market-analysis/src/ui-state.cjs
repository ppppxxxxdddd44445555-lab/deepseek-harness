'use strict';

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Resolve display metadata only from the trusted marketplace taxonomy. */
function canonicalCategory(Categories, value, region) {
  if (!isRecord(value) || typeof value.region !== 'string' || value.region.toUpperCase() !== region) return null;
  if (typeof value.id !== 'string' && typeof value.id !== 'number') return null;
  if (typeof Categories.findPath !== 'function') return null;
  const path = Categories.findPath(value.id, region);
  if (!Array.isArray(path) || path.length === 0) return null;
  const selected = path[path.length - 1];
  return {
    id: selected.id,
    // Some department keys have no verified numeric browse node.
    browseNodeId: selected.browseNodeId ?? null,
    region,
    name: selected.name,
    zh: selected.zh || '',
    url: selected.url,
    path: path.map(node => node.name),
    ids: path.map(node => node.id),
  };
}

/** Strict normalization for a user-edited frontend research form. */
function legacySelections(Categories, value, region) {
  if(!isRecord(value)||value.region!==region||region!=='US')return [];
  const names=Array.isArray(value.path)?value.path.map(part=>typeof part==='string'?part:part?.name):[];
  if(!names.length||names.some(name=>typeof name!=='string'))return [];
  const identifier=String(value.browseNodeId || value.id || '');
  const query=names.length===1?names[0]:identifier;
  const matches=[];
  const first=Categories.searchPage('US',query,0,500);
  for(let offset=0;offset<first.total;offset+=500){
    const page=offset===0?first:Categories.searchPage('US',query,offset,500);
    for(const node of page.items){
      const path=node.path;
      if(path.length!==names.length||path[0].name!==names[0])continue;
      const ids=Array.isArray(value.ids)?value.ids.map(String):null;
      const samePath=ids?.length===path.length?path.slice(1).every((part,index)=>part.categoryId===ids[index+1]):path.every((part,index)=>part.name===names[index]);
      if(samePath&&(path.length===1||node.categoryId===identifier))matches.push(Categories.selection('US',node.id));
    }
  }
  // Legacy single selection has no placement ID. Never choose an ambiguous route.
  return matches.length===1?matches:[];
}

function selectedCategories(Categories, Selection, input, region, strict=false){
  const values=input.categories===undefined?legacySelections(Categories,input.category,region):input.categories;
  if(strict){const errors=Selection.validate(values,region);if(errors.length)throw new Error(errors[0].message);}
  return Selection.normalize(values,region);
}

function categorySubject(categories, Core){
  return (categories.length===1?categories[0].path.map(part=>part.name).join(' > '):'Amazon '+Core.REGIONS.find(region=>region.id===categories[0].site).label+' · '+categories.length+' 个类目：'+categories.map(item=>item.name).join('、')).slice(0,500);
}

function normalizeMarketBrief(Core, Fields, Categories, input = {}, Selection) {
  if (!isRecord(input)) return Core.createBrief(input);
  const type = input.type || input.analysis || 'market';
  const region = String(input.region || 'US').toUpperCase();
  if(Selection && type==='market'){
    const categories=selectedCategories(Categories,Selection,input,region,true);
    const options=Fields.normalizeMarketOptions(input);
    const subject=categories.length?categorySubject(categories,Core):options.manualCategoryText?.split(/\r?\n/).find(line=>line.trim())?.slice(0,500);
    const query=(input.query==null||typeof input.query==='string'&&!input.query.trim())&&subject?subject:input.query;
    return {...Core.createBrief({...input,query}),...options,categories};
  }
  const category = type === 'market' ? canonicalCategory(Categories, input.category, region) : null;
  const query = type === 'market' && (input.query === undefined || input.query === null ||
    (typeof input.query === 'string' && !input.query.trim())) && category
    ? category.path.join(' > ') : input.query;
  const base = Core.createBrief({ ...input, query });
  return base.type === 'market'
    ? { ...base, ...Fields.normalizeMarketOptions(input), category }
    : base;
}

/** Recover independent valid UI settings without discarding a valid saved task. */
function recoverMarketOptions(Fields, input) {
  const options = Fields.normalizeMarketOptions({});
  for (const key of ['newProductAge', 'listingSample', 'headListings']) {
    try { options[key] = Fields.normalizeMarketOptions({ [key]: input[key] })[key]; } catch {}
  }
  if (input.manualCategoryText !== undefined) {
    try { options.manualCategoryText = Fields.normalizeMarketOptions({ manualCategoryText: input.manualCategoryText }).manualCategoryText; } catch {}
  }
  if (isRecord(input.filters)) {
    const names = [...Fields.FILTER_GROUPS.flatMap(group => group.fields.map(field => field.id)), 'sellerLocation'];
    for (const name of names) {
      try {
        Object.assign(options.filters, Fields.normalizeMarketFilters({ [name]: input.filters[name] }));
      } catch {}
    }
  }
  return options;
}

function readSource(raw) {
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch { return null; }
  }
  return isRecord(raw) ? raw : null;
}

/**
 * Keep Core as the authority for base records and append only frontend fields.
 * Original IDs plus validated base identity prevent duplicate IDs or skipped
 * records from attaching another target's category and filters.
 */
function createUiStateNormalizer(Core, Fields, Categories, Selection) {
  return function normalize(raw) {
    const base = Core.normalizeSavedState(raw);
    const source = readSource(raw);
    for (const bucket of ['bookmarks', 'history']) {
      const candidates = [];
      for (const record of Array.isArray(source?.[bucket]) ? source[bucket] : []) {
        if (!isRecord(record)) continue;
        const input = bucket === 'history' ? record.brief ?? record : record;
        try {
          candidates.push({
            input,
            record,
            id: typeof record.id === 'string' ? record.id.trim() : undefined,
            identity: JSON.stringify(Core.createBrief(input)),
            used: false,
          });
        } catch {}
      }
      base[bucket] = base[bucket].map(record => {
        const brief = bucket === 'history' ? record.brief : Core.createBrief(record);
        if (brief.type !== 'market') return record;
        const identity = JSON.stringify(brief);
        const matches = candidates.filter(candidate => !candidate.used && candidate.identity === identity);
        const matched = matches.find(candidate => candidate.id === record.id) || matches[0];
        if (matched) matched.used = true;
        const input = isRecord(matched?.input) ? matched.input : {};
        const enriched = {
          ...brief,
          ...recoverMarketOptions(Fields, input),
          ...(Selection?{categories:selectedCategories(Categories,Selection,input,brief.region)}:{category:canonicalCategory(Categories,input.category,brief.region)}),
        };
        if(bucket==='history'){
          const prompt=matched?.record?.prompt;
          // Large multi-category ranges must keep the actual submitted text for retries.
          const fullPrompt=Selection&&enriched.categories.length&&typeof prompt==='string'&&prompt.length<=1000000?{prompt}:{};
          return {...record,brief:enriched,...fullPrompt};
        }
        return {...record,...enriched};
      });
    }
    return base;
  };
}

module.exports = { createUiStateNormalizer, normalizeMarketBrief };
