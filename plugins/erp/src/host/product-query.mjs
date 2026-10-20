/** Read confirmed ERP product fields for Sessions in their associated workspaces. */
import {createHash} from 'node:crypto';

const fields={name:'string',sku:'string',brand:'string',category:'string',status:'string',material:'string',description:'string',
  imageUrl:'string',images:'json',productDimensions:'json',dimensionUnit:'string'};

/**
 * Create the passive product dataset over the durable ERP owner.
 * @param service - ERP service; reads perform no reconciliation or writes.
 * @param workspaces - Registry verifying the calling Session's workspace membership.
 * @returns Product search/get provider; candidate research is excluded from confirmed fields.
 */
export function createErpProductProvider(service,workspaces){
  const permitted=new WeakMap();
  const rows=async(access,signal)=>{
    const workspaceId=permitted.get(access);
    const state=await service.dispatch('read',{},signal);
    return state.business.products.filter(p=>p.selectionOrigins?.some(o=>o.workspaceId===workspaceId)).map(p=>{
      const values={...p,imageUrl:p.images?.[0]||p.imageUrl};
      const revision=createHash('sha256').update(JSON.stringify(p)).digest('hex');
      const evidenceId='erp-product:'+p.id+':'+revision;
      return {ref:{dataset:'product',id:p.id,revision},visibility:{workspaceId,available:!p.archivedAt&&p.status!=='停用'},
        fields:Object.fromEntries(Object.keys(fields).map(k=>[k,values[k]===undefined||values[k]===null||values[k]===''
          ?{state:'missing',reason:'not_provided',evidence:[]}
          :{state:'present',value:values[k],evidence:[evidenceId],...(k==='productDimensions'&&p.dimensionUnit?{unit:p.dimensionUnit}:{})}])),
        evidence:[{id:evidenceId,origin:'manual',source:{provider:'erp',recordId:p.id},scope:{},contentModifiedAt:p.updated,retrievedAt:null}]};
    }).sort((a,b)=>a.ref.id<b.ref.id?-1:a.ref.id>b.ref.id?1:0);
  };
  return {
    descriptor:{id:'product',description:'ERP development products confirmed from candidates in this workspace',storageCategory:'shared_facts',
      scopeDimensions:[],requiredScope:[],requiresPeriod:false,fields:Object.fromEntries(Object.entries(fields).map(([name,type])=>[name,{type,description:name}])),
      filters:{available:{type:'boolean'},id:{type:'string'},sku:{type:'string'}},freshnessModes:['stored']},
    async resolveAccess(context,_requested,signal){
      signal.throwIfAborted();
      const workspace=workspaces.list().find(w=>w.id===context.workspaceId&&w.sessionIds.includes(context.sessionId));
      if(!workspace)return null;
      const access={scope:{},allowedFields:Object.keys(fields),allowedFilters:['available','id','sku'],authorizationKey:'erp-products:'+workspace.id,
        isVisible:row=>row.visibility.workspaceId===workspace.id};
      permitted.set(access,workspace.id);return access;
    },
    async search(spec,access,signal){
      const selected=(await rows(access,signal)).filter(row=>Object.entries(spec.filters).every(([k,v])=>k==='available'?row.visibility.available===v:k==='id'?row.ref.id===v:row.fields[k]?.value===v))
        .filter(row=>!spec.query||['name','sku','brand'].some(k=>String(row.fields[k]?.value||'').toLowerCase().includes(spec.query.toLowerCase())))
        .filter(row=>!spec.cursor||row.ref.id>spec.cursor);
      const page=selected.slice(0,spec.limit);
      return{records:page,nextCursor:selected.length>page.length?page.at(-1).ref.id:null};
    },
    async get(spec,access,signal){return(await rows(access,signal)).find(row=>row.ref.id===spec.target.id&&(!spec.target.revision||row.ref.revision===spec.target.revision))||null;},
  };
}
