/**
 * Remember device-local viewing preferences without changing candidate or chat records.
 * @param resolveStorage - Browser preference storage; failures retain window-local choices.
 * @returns Validated page and candidate-range readers and explicit updates keyed by conversation.
 */
export function createViewMemory(resolveStorage=()=>globalThis.localStorage){
  const cache=new Map();
  const keyFor=(kind,identity)=>'olda.selection.ui.v1:'+JSON.stringify([kind,identity]);
  function normalize(kind,value,defaults){
    const input=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
    if(kind==='page')return{
      view:['chat','candidates'].includes(input.view)?input.view:defaults.view,
      expanded:typeof input.expanded==='boolean'?input.expanded:defaults.expanded,
      width:typeof input.width==='number'&&Number.isFinite(input.width)&&input.width>=35&&input.width<=60?input.width:defaults.width,
    };
    return{view:['active','transferred','unassigned'].includes(input.view)?input.view:defaults.view,
      onlySession:typeof input.onlySession==='boolean'?input.onlySession:defaults.onlySession};
  }
  function stored(key){
    let raw;
    try{raw=resolveStorage()?.getItem(key);}catch(error){return null;/* Restricted browser storage leaves navigation usable. */}
    if(!raw)return null;
    try{return JSON.parse(raw);}catch(error){return null;/* Invalid UI preferences use the current conversation's defaults. */}
  }
  function persist(key,value,identity){
    if(!identity)return;
    try{resolveStorage()?.setItem(key,JSON.stringify(value));}catch(error){/* Quota or browser restrictions preserve the window-local choice. */}
  }
  function read(kind,identity,defaults){
    const key=keyFor(kind,identity);
    if(!cache.has(key))cache.set(key,normalize(kind,identity?stored(key):null,defaults));
    return{...cache.get(key)};
  }
  return{
    read,
    initialize(kind,identity,defaults){if(identity)persist(keyFor(kind,identity),read(kind,identity,defaults),identity);},
    update(kind,identity,patch,defaults){
      const key=keyFor(kind,identity),next=normalize(kind,{...read(kind,identity,defaults),...patch},defaults);
      cache.set(key,next);persist(key,next,identity);return{...next};
    },
  };
}
