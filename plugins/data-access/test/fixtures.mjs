import { DataQueryService } from '../src/service.ts';

export const config = {
  defaultPageSize: 2, maxPageSize: 4, maxFields: 8,
  maxRequestBytes: 4096, maxResultBytes: 16384,
  timeoutMs: 5000, cursorTtlMs: 1000, maxCursors: 8,
};
export const timestamp = Date.parse('2026-10-18T02:00:00Z');
export const context = (workspaceId='workspace-a', signal=new AbortController().signal) => ({
  sessionId:'session-a', workspaceId, signal,
});
export const request = (fields=['name'], target={id:'product-a'}) => ({
  action:'get', dataset:'product', purpose:'Read the facts needed by this task.', target, fields,
});
export const evidence = (id, extras={}) => ({
  id, origin:'manual', source:{provider:'product-owner',recordId:'source-product-a'},
  scope:{}, contentModifiedAt:'2026-10-17T01:00:00Z', retrievedAt:null, ...extras,
});
export const row = (id='product-a', workspaceId='workspace-a') => ({
  ref:{dataset:'product',id,revision:'revision-1'}, visibility:{workspaceId},
  fields:{
    name:{state:'present',value:'Steel flask',evidence:['name-source']},
    material:{state:'present',value:'Stainless steel',evidence:['material-source']},
    dimensions:{state:'missing',reason:'not_provided',evidence:[]},
    cost:{state:'present',value:{amount:7.3,currency:'USD'},evidence:['cost-source']},
    internalNotes:{state:'present',value:'private unrelated business',evidence:['private-source']},
  },
  evidence:[evidence('name-source'),evidence('material-source'),evidence('cost-source'),evidence('private-source')],
});
export function provider(options={}) {
  const records=options.records??[row(),row('other-product','workspace-b')];
  return {
    descriptor:{
      id:'product',description:'Shared product basics',storageCategory:'shared_facts',
      scopeDimensions:[],requiredScope:[],requiresPeriod:false,
      fields:{name:{type:'string',description:'Product name'},material:{type:'string',description:'Verified material'},
        dimensions:{type:'json',description:'Product dimensions with units'},cost:{type:'json',description:'Cost with currency'}},
      filters:{id:{type:'string'}},freshnessModes:['stored','verified_since'],
      ...options.descriptor,
    },
    async resolveAccess(c,scope,signal){
      signal.throwIfAborted();
      if(c.workspaceId==='forbidden-workspace')return null;
      return {scope:{},allowedFields:c.workspaceId==='limited-workspace'?['name']:['name','material','dimensions','cost'],
        allowedFilters:['id'],authorizationKey:c.workspaceId,
        isVisible:r=>r.visibility.workspaceId===c.workspaceId};
    },
    async search(spec,access,signal){
      signal.throwIfAborted();
      const matches=records.filter(r=>!spec.filters.id||r.ref.id===spec.filters.id);
      return {records:matches.slice(0,spec.limit),nextCursor:null};
    },
    async get(spec,access,signal){
      signal.throwIfAborted();
      return records.find(r=>r.ref.id===spec.target.id&&(!spec.target.revision||r.ref.revision===spec.target.revision))??null;
    },
    ...options.methods,
  };
}
export function fixture(options={}) {
  const errors=[];
  let now=timestamp;
  const service=new DataQueryService({...config,...options.config},{now:()=>now,reportError:error=>errors.push(error)});
  const source=provider(options);
  const dispose=service.register(source);
  return {service,source,dispose,errors,setTime:value=>{now=value;}};
}
export function barrier() {
  let resolve;
  const promise=new Promise(r=>{resolve=r;});
  return {promise,resolve};
}
