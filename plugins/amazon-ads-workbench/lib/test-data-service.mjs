/** User-selected in-memory advertising samples over an authorized source; sample edits never reach its dispatcher. */
import {AdsService} from './service.mjs';

/** Add a UI-only fixed sample switch without persisting sample records or changing authorization.
 * @param primary Authorized source with its own read and disposal lifecycle.
 * @param options Local operator label for simulated edits.
 * @returns Dispatcher with explicit sample identity and source-change detection.
 */
export function withTestData(primary,{operator}){
 let sample,revision=0,closed=false;const active=new Set();
 async function run(action,args,caller){
  if(closed)throw Error('DISPOSED');
  if(action==='testData'){
   if(caller!=='ui')throw Error('UI_ONLY');
   if(typeof args.enabled!=='boolean')throw Error('INVALID_REQUEST');
   if(args.enabled!==!!sample){sample=args.enabled?new AdsService({mode:'demo',operator}):undefined;revision++;}
   return {enabled:!!sample};
  }
  const current=revision;
  const result=await (sample||primary).dispatch(action,args,caller);
  if(closed)throw Error('DISPOSED');
  if(revision!==current)throw Error('DATA_SOURCE_CHANGED');
  if(action==='snapshot')return {...result,connection:{...result.connection,testDataSwitch:true,testData:!!sample}};
  if(action==='connection')return {...result,testDataSwitch:true,testData:!!sample};
  return result;
 }
 return {
  dispatch(action,args={},caller='ui'){const work=run(action,args,caller);active.add(work);work.then(()=>active.delete(work),()=>active.delete(work));return work;},
  async close(){closed=true;revision++;await primary.close();await Promise.allSettled([...active]);sample=undefined;},
 };
}
