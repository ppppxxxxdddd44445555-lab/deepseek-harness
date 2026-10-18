// Copy the verified prototype's pure modules. Never ship its fake chat or seed data.
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
const here=new URL('./',import.meta.url);
const source=new URL('../prototype/',here);
await mkdir(new URL('vendor/',here),{recursive:true});
for(const [from,to] of [['methods-core.js','methods-core.cjs'],['amazon-categories.js','amazon-categories.cjs'],['category-snapshot.json','category-snapshot.json']]) {
  await copyFile(new URL(from,source),new URL('vendor/'+to,here));
}
let domain=await readFile(new URL('domain.js',source),'utf8');
domain=domain.slice(0,domain.indexOf('  function checkDuplicate('))+
  '  return {COLUMNS, normalizeList, validateFilter, filterCandidates};\n});\n';
await writeFile(new URL('vendor/domain.cjs',here),domain);
let css=(await readFile(new URL('methods-ui.js',source),'utf8')).split('var CSS = `')[1].split('`;')[0];
// CSS from the local prototype only; host theme tokens supply all UI colours.
css=css.replace(/#[0-9a-f]{3,8}\b/gi,hex=>{
  let v=hex.slice(1);if(v.length===3)v=v.split('').map(x=>x+x).join('');
  const nums=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16));
  const lum=nums.reduce((a,b)=>a+b,0)/3;
  if(v.length===8)return 'color-mix(in srgb, var(--dsw-alias-label-primary) '+Math.round(parseInt(v.slice(6),16)/255*100)+'%, transparent)';
  if(Math.max(...nums)-Math.min(...nums)>32){
    if(lum>220)return 'var(--dsw-alias-interactive-bg-hover)';
    return 'var(--dsw-alias-state-business-primary)';
  }
  if(lum>252)return 'var(--dsw-alias-bg-layer-1)';
  if(lum>238)return 'var(--dsw-alias-bg-layer-2)';
  if(lum>210)return 'var(--dsw-alias-border-l2)';
  if(lum>145)return 'var(--dsw-alias-label-tertiary)';
  if(lum>85)return 'var(--dsw-alias-label-secondary)';
  return 'var(--dsw-alias-label-primary)';
});
function scopeStyles(text){
  let result='',cursor=0;
  while(cursor<text.length){
    const start=text.indexOf('{',cursor);if(start<0){result+=text.slice(cursor);break;}
    const header=text.slice(cursor,start).trim();let end=start+1,depth=1;
    while(end<text.length&&depth){if(text[end]==='{')depth++;if(text[end]==='}')depth--;end++;}
    const body=text.slice(start+1,end-1);
    result+=(header.startsWith('@')?header+'{'+scopeStyles(body)+'}':header.split(',').map(s=>'.dsa-root '+s.trim()).join(',')+'{'+body+'}')+'\n';
    cursor=end;
  }
  return result;
}
await writeFile(new URL('src/methods.css',here),scopeStyles(css).replace('z-index:300','z-index:500'));
console.log('Copied pure modules and verified category snapshot; removed prototype fixtures.');
