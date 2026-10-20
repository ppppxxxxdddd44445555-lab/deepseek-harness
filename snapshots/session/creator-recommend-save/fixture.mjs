/** Exercise the production creator tools with private in-memory business storage. */
import {createService} from '../../../plugins/creator-workbench/src/service.mjs';
import {nativeContext} from '../../../plugins/creator-workbench/src/native-session.mjs';
import {registerCreatorTools} from '../../../plugins/creator-workbench/src/native-tools.mjs';

export const name='snapshot-creator-recommend-save';
export const inject=['tools','sessions'];
/** @param ctx - Shipped headless tool and Session owners. @returns Readiness after business storage opens. */
export async function apply(ctx){
 let disk;
 const service=await createService({read:async()=>disk,write:async value=>{disk=structuredClone(value);}},{clock:()=>new Date('2026-10-21T00:00:00Z')});
 ctx.effect(()=>()=>service.close());
 const registry={list:()=>[{id:'snapshot-creator-workspace',sessionIds:ctx.sessions.list().map(s=>s.id)}]};
 const context=(id,signal)=>nativeContext(id,registry,signal);
 ctx.on('agent/created',async({agent})=>{await service.native({op:'bind',shopId:'shop-uk',country:'英国'},context(agent.session.id));});
 registerCreatorTools(ctx,service,context,()=>{throw Object.assign(Error('Snapshot has no external data owner'),{code:'UNAVAILABLE'});});
}
