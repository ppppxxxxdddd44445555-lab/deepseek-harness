'use strict';

function createCategoryCatalog(seed, transport={}, storage) {
  const catalog=JSON.parse(JSON.stringify(seed.REGIONAL_CATEGORIES));
  const metadata=JSON.parse(JSON.stringify(seed.CATEGORY_METADATA));
  const requests=new Map(), hydrated=new Set();
  const cacheKey='dsh.amazon-category-catalog.v1';
  const domains={US:'www.amazon.com',UK:'www.amazon.co.uk',DE:'www.amazon.de',JP:'www.amazon.co.jp'};
  function regionKey(value){const region=String(value || 'US').toUpperCase();if(!domains[region])throw new Error('Unsupported marketplace');return region;}
  function validUrl(value,region){try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&[domains[region],domains[region].slice(4)].includes(url.hostname)&&(/\/zgbs(?:\/|$)/.test(url.pathname)||/^\/gp\/bestsellers(?:\/|$)/.test(url.pathname));}catch{return false;}}
  function safeNode(value,region){
    if(!value || typeof value!=='object'||typeof value.id!=='string'||!value.id||value.id.length>160||typeof value.name!=='string'||!value.name.trim()||value.name.length>300||!validUrl(value.url,region))return null;
    const node={id:value.id,name:value.name.trim(),zh:typeof value.zh==='string'?value.zh.slice(0,300):'',url:value.url,browseNodeId:typeof value.browseNodeId==='string'&&/^\d+$/.test(value.browseNodeId)?value.browseNodeId:null};
    if(Array.isArray(value.children)){node.children=value.children.map(child=>safeNode(child,region)).filter(Boolean);node.childrenLoaded=value.childrenLoaded!==false;}
    else if(value.childrenLoaded===true){node.children=[];node.childrenLoaded=true;}
    for(const key of ['sourceUrl','verifiedAt'])if(typeof value[key]==='string')node[key]=value[key].slice(0,1000);
    return node;
  }
  function merge(existing,incoming,region){
    for(const value of incoming){const safe=safeNode(value,region);if(!safe)continue;const node=existing.find(item=>item.id===safe.id);if(!node){existing.push(safe);continue;}
      const children=safe.children;delete safe.children;const loaded=safe.childrenLoaded;delete safe.childrenLoaded;
      Object.assign(node,safe);
      if(children){node.children=node.children || [];merge(node.children,children,region);if(loaded)node.childrenLoaded=true;}
    }
    return existing;
  }
  function persist(){try{storage?.setItem(cacheKey,JSON.stringify(catalog));}catch{}}
  try{const cached=JSON.parse(storage?.getItem(cacheKey) || 'null');if(cached&&typeof cached==='object')for(const region of Object.keys(domains))if(Array.isArray(cached[region]))merge(catalog[region],cached[region],region);}catch{}
  function getCategories(region='US'){return catalog[String(region).toUpperCase()] || [];}
  function findPath(id,region='US'){
    const target=String(id);
    function walk(nodes,path){for(const node of nodes){const next=[...path,node];if(node.id===target)return next;const result=walk(node.children || [],next);if(result.length)return result;}return [];}
    return walk(getCategories(region),[]);
  }
  function findCategory(value,region='US'){
    const query=String(value??'').trim().toLocaleLowerCase();if(!query)return [];
    const exact=[],found=[];function walk(nodes){for(const node of nodes){if(node.id===query)exact.push(node);else if((node.name+' '+node.zh).toLocaleLowerCase().includes(query))found.push(node);walk(node.children || []);}}walk(getCategories(region));return [...exact,...found];
  }
  async function http(path){const response=await fetch(path);const value=await response.json();if(!response.ok)throw new Error(value.error || 'Could not load Amazon categories');return value;}
  function once(key,operation){if(requests.has(key))return requests.get(key);const promise=Promise.resolve().then(operation).finally(()=>requests.delete(key));requests.set(key,promise);return promise;}
  async function ensureRoots(value='US'){
    const region=regionKey(value);if(hydrated.has(region))return getCategories(region);
    if(!transport.loadRoots && typeof window==='undefined')return getCategories(region);
    return once('roots:'+region,async()=>{
      const response=await (transport.loadRoots?transport.loadRoots(region):http('/api/category-roots?region='+region));
      if(response.region && response.region!==region || !Array.isArray(response.roots))throw new Error('Invalid marketplace category response');
      merge(catalog[region],response.roots,region);hydrated.add(region);metadata[region].available=!!catalog[region].length;persist();return catalog[region];
    });
  }
  async function ensureChildren(value,marketplace='US'){
    const region=regionKey(marketplace),id=typeof value==='object'?value.id:String(value);
    const node=findPath(id,region).at(-1);if(!node)throw new Error('Unknown category');
    if(Array.isArray(node.children)&&node.childrenLoaded!==false)return node.children;
    return once(region+':'+id,async()=>{
      const response=await (transport.loadChildren?transport.loadChildren(region,id):http('/api/category-children?region='+region+'&id='+encodeURIComponent(id)));
      if(response.region && response.region!==region || response.parentId && response.parentId!==id || !Array.isArray(response.children))throw new Error('Invalid category child response');
      const children=response.children.map(child=>safeNode(child,region));if(children.some(child=>!child))throw new Error('Invalid official category node');
      node.children=node.children || [];merge(node.children,children,region);node.childrenLoaded=true;
      if(validUrl(response.sourceUrl,region))node.url=response.sourceUrl;
      persist();return node.children;
    });
  }
  return {REGIONAL_CATEGORIES:catalog,CATEGORY_METADATA:metadata,getCategories,findPath,findCategory,ensureRoots,ensureChildren};
}
module.exports={createCategoryCatalog};
