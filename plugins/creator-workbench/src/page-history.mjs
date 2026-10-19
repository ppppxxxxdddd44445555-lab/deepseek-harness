const detail=route=>/^(product|creator)-detail\//.test(route);
const fallback=route=>({route:route.startsWith('creator-detail/')?'creators/0':'store-products',scroll:0});
/** Owns this panel's transient detail navigation; snapshots retain each visit's UI state. */
export function createPageHistory(){
 const entries=[];
 return {
  visit(current,target){if(!detail(target)){entries.length=0;return;}if(target!==current.route)entries.push(structuredClone(current));},
  previous(route){return entries.pop()||fallback(route);},
  list(route){const origin=entries[0];entries.length=0;return origin||fallback(route);},
  canBack(){return entries.length>0;}
 };
}
