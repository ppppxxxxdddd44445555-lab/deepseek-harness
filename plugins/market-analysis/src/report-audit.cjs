'use strict';

const STATES=['verified','partial','unverified'];
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const scalar=value=>value===null||typeof value==='string'&&value.length<=12000||typeof value==='number'&&Number.isFinite(value)||typeof value==='boolean';
const compact=value=>typeof value==='string'?value:JSON.stringify(value);

/** Recompute submitted inputs; these arithmetic checks do not verify product facts. */
function normalizeCalculations(raw) {
  if(!Array.isArray(raw)||raw.length>10)throw new Error('Invalid calculation list');
  const ids=new Set();
  const text=value=>{if(typeof value!=='string'||value.length>4000)throw new Error('Invalid calculation text');return value;};
  const count=value=>{if(!Number.isSafeInteger(value)||value<0)throw new Error('Invalid count');return value;};
  const words=value=>text(value).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
  return raw.map(row=>{
    if(!isRecord(row)||typeof row.id!=='string'||!row.id.trim()||row.id.length>80||ids.has(row.id)||!isRecord(row.input))throw new Error('Invalid calculation');
    ids.add(row.id);
    const {operation}=row,input={};let calculated;
    switch(operation){
      case 'characters':case 'utf8Bytes':case 'wordFrequency':case 'duplicates':case 'overlap': {
        input.text=text(row.input.text);
        const tokens=words(input.text);
        if(operation==='characters')calculated=Array.from(input.text).length;
        else if(operation==='utf8Bytes')calculated=new TextEncoder().encode(input.text).byteLength;
        else if(operation==='wordFrequency'){
          input.word=text(row.input.word);
          const target=words(input.word);if(target.length!==1)throw new Error('Expected one word');
          calculated=tokens.filter(word=>word===target[0]).length;
        }else if(operation==='duplicates')calculated=[...new Set(tokens.filter((word,index)=>tokens.indexOf(word)!==index))].sort();
        else {input.otherText=text(row.input.otherText);const other=new Set(words(input.otherText));calculated=[...new Set(tokens.filter(word=>other.has(word)))].sort();}
        break;
      }
      case 'percentage':
        input.numerator=count(row.input.numerator);input.denominator=count(row.input.denominator);
        if(!input.denominator||input.numerator>input.denominator)throw new Error('Invalid sample ratio');
        calculated=Math.round(input.numerator/input.denominator*10000)/100;break;
      case 'unitPrice':
        input.price=row.input.price;input.quantity=count(row.input.quantity);
        if(typeof input.price!=='number'||!Number.isFinite(input.price)||input.price<0||input.price>Number.MAX_SAFE_INTEGER||!input.quantity)throw new Error('Price and confirmed package quantity are required');
        calculated=Math.round(input.price/input.quantity*100)/100;
        if(!Number.isFinite(calculated)||calculated>Number.MAX_SAFE_INTEGER)throw new Error('Calculated price is out of range');
        break;
      case 'uniqueCount':
        if(!Array.isArray(row.input.values)||row.input.values.length>100)throw new Error('Invalid item list');
        input.values=row.input.values.map(text);if(input.values.some(value=>!value.trim()))throw new Error('Empty items cannot count as samples');calculated=new Set(input.values.map(value=>value.trim().toLowerCase())).size;break;
      default:throw new Error('Unsupported calculation');
    }
    const result={id:row.id,operation,input};
    if(row.label!==undefined){if(typeof row.label!=='string'||row.label.length>200)throw new Error('Invalid calculation label');result.label=row.label;}
    let matches=null;
    if(row.reported!==undefined){
      if(Array.isArray(calculated)){
        if(!Array.isArray(row.reported)||row.reported.length>100||row.reported.some(value=>typeof value!=='string'||value.length>100))throw new Error('Invalid reported words');
        matches=JSON.stringify([...row.reported].map(word=>word.toLowerCase()).sort())===JSON.stringify(calculated);
      }else{if(typeof row.reported!=='number'||!Number.isFinite(row.reported))throw new Error('Invalid reported value');matches=row.reported===calculated;}
      result.reported=row.reported;
    }
    return {...result,calculated,matches};
  });
}

/** Request values are retained independently of the model's claims about coverage. */
function requestedValues(brief={}) {
  const result={};
  if(!isRecord(brief))return result;
  for(const key of ['query','brand','seller','region','period','subtype','startDate','endDate','listingSample','headListings','newProductAge','manualCategoryText']) {
    if(brief[key]!==undefined&&brief[key]!=='')result[key]=brief[key];
  }
  for(const key of ['asins','checkTypes','categories','filters']) {
    const value=brief[key];
    if(value!==undefined&&value!==null&&(typeof value==='string'||Object.keys(value).length))result[key]=compact(value);
  }
  return result;
}

/** Optional metadata is bounded and validated separately from the original report text. */
function normalizeAudit(raw,brief,observations) {
  if(raw===undefined)return undefined;
  const requested=requestedValues(brief);
  try {
    if(!isRecord(raw)||JSON.stringify({...raw,requested:undefined}).length>32000||!STATES.includes(raw.verification)||!Array.isArray(raw.coverage)||raw.coverage.length>20)throw new Error('Invalid audit');
    const keys=new Set();
    const coverage=raw.coverage.map(row=>{
      if(!isRecord(row)||!Object.hasOwn(requested,row.key)||keys.has(row.key)||!scalar(row.actual)||!STATES.includes(row.status)||typeof row.reason!=='string'||row.reason.length>2000)throw new Error('Invalid coverage');
      keys.add(row.key);return {key:row.key,actual:row.actual,status:row.status,reason:row.reason};
    });
    const audit={requested,verification:raw.verification,coverage};
    if(raw.invalid===true)audit.invalid=true;
    if(raw.calculations!==undefined)audit.calculations=normalizeCalculations(raw.calculations);
    if(raw.evidence!==undefined){
      if(!Array.isArray(raw.evidence)||raw.evidence.length>20)throw new Error('Invalid evidence');
      const ids=new Set();
      audit.evidence=raw.evidence.map(item=>{
        if(!isRecord(item)||typeof item.id!=='string'||!item.id.trim()||item.id.length>80||ids.has(item.id)||!['user','tool','history','inference'].includes(item.kind)||typeof item.claim!=='string'||!item.claim.trim()||item.claim.length>1000||typeof item.excerpt!=='string'||item.excerpt.length>2000)throw new Error('Invalid evidence');
        ids.add(item.id);
        const row={id:item.id,kind:item.kind,claim:item.claim,excerpt:item.excerpt};
        if(item.url){const url=new URL(item.url);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||item.url.length>2000)throw new Error('Invalid source URL');row.url=item.url;}
        for(const key of ['sourceDate','period'])if(item[key]!==undefined){if(typeof item[key]!=='string'||item[key].length>80)throw new Error('Invalid source date or period');row[key]=item[key];}
        if(observations!==undefined){
          const found=item.kind==='tool'&&row.url&&item.excerpt.trim()?observations.find(source=>source.text.includes(row.url)&&source.text.includes(item.excerpt)):null;
          row.sourceMatch=item.kind==='inference'?'inference':item.kind==='history'?'history':item.kind==='user'&&item.excerpt.trim()&&[brief?.notes,brief?.query,brief?.brand,brief?.seller].some(text=>typeof text==='string'&&text.includes(item.excerpt))?'user-input':found?'current-tool':'unmatched';
          if(found)row.loggedAt=found.loggedAt;
        }else{
          if(!['inference','history','user-input','current-tool','unmatched'].includes(item.sourceMatch))throw new Error('Invalid source match');
          row.sourceMatch=item.sourceMatch;
          if(item.loggedAt!==undefined){if(typeof item.loggedAt!=='string'||!Number.isFinite(Date.parse(item.loggedAt)))throw new Error('Invalid tool result time');row.loggedAt=item.loggedAt;}
        }
        return row;
      });
    }
    if(raw.sales!==undefined) {
      const sales=raw.sales;
      if(!isRecord(sales)||typeof sales.nonOverlapping!=='boolean'||typeof sales.source!=='string'||sales.source.length>2000||typeof sales.period!=='string'||sales.period.length>40||sales.unit!=='units'||!Array.isArray(sales.observations)||sales.observations.length>200)throw new Error('Invalid sales');
      const observations=sales.observations.map(item=>{
        if(!isRecord(item)||typeof item.groupId!=='string'||!item.groupId.trim()||item.groupId.length>160||!Number.isSafeInteger(item.lowerBound)||item.lowerBound<0)throw new Error('Invalid observation');
        return {groupId:item.groupId.trim(),lowerBound:item.lowerBound};
      });
      audit.sales={nonOverlapping:sales.nonOverlapping,source:sales.source,period:sales.period,unit:'units',observations};
      for(const key of ['startDate','endDate'])if(typeof sales[key]==='string'&&sales[key].length<=40)audit.sales[key]=sales[key];
    }
    if(JSON.stringify({...audit,requested:undefined}).length>32000)throw new Error('Expanded audit exceeds the metadata limit');
    return audit;
  } catch { return {requested,verification:'unverified',coverage:[],invalid:true}; }
}

/** A declared grouping can be summed only with nonoverlap, source and matching period. */
function assessAudit(audit) {
  const coverage=Object.entries(audit?.requested??{}).map(([key,requested])=>{
    const row=audit.coverage?.find(item=>item.key===key);
    const equal=row&&row.actual===requested;
    return {key,requested,actual:row?.actual??null,status:!row||row.status==='unverified'||row.actual===null?'unverified':equal&&row.status==='verified'?'verified':'partial',reason:row?.reason??''};
  });
  const raw=audit?.sales;
  let total=null,reason='missing';
  if(raw) {
    let source=false;try{source=['https:','http:'].includes(new URL(raw.source).protocol);}catch{}
    const unique=new Set(raw.observations.map(row=>row.groupId)).size===raw.observations.length;
    const dates=raw.period!=='custom'||raw.startDate===audit.requested.startDate&&raw.endDate===audit.requested.endDate;
    if(!raw.nonOverlapping||!unique)reason='overlap';
    else if(!source)reason='source';
    else if(raw.period!==audit.requested.period||!dates)reason='period';
    else if(!raw.observations.length)reason='missing';
    else {
      const sum=raw.observations.reduce((sum,row)=>sum+row.lowerBound,0);
      if(Number.isSafeInteger(sum)){total=sum;reason='declared';}else reason='invalid';
    }
  }
  const verification=!audit||audit.invalid||audit.evidence?.some(row=>row.sourceMatch==='unmatched')||audit.calculations?.some(row=>row.matches===false)?'unverified':audit.verification==='verified'&&coverage.length&&coverage.every(row=>row.status==='verified')&&(!raw||total!==null)?'verified':audit.verification==='unverified'?'unverified':'partial';
  return {verification,coverage,sales:{total,reason,source:raw?.source??'',period:raw?.period??'',observations:raw?.observations??[]}};
}

module.exports={normalizeAudit,assessAudit};
