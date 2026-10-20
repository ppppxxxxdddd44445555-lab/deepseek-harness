/** Fixed candidate records exercised through the production tool adapter and headless profile. */
import {defineTool} from '@deepseek-ai/dsh-tools';
import {SelectionService} from '../../../plugins/selection-agent/src/service.js';
import {registerTools} from '../../../plugins/selection-agent/src/rpc.js';

export const name='snapshot-selection-candidate-query';
export const inject=['sessions','tools'];
export const candidates=[{id:'candidate-brush',title:'Research brush',platform:'TikTok Shop',site:'美国',siteCode:'US',itemId:'1729430665202930195',
  workspaceId:'snapshot-selection-workspace',targetPlatform:'Amazon',targetSite:null,targetSiteCode:null,image:'https://example.com/brush.png',category:'Pet supplies',keywords:[],contexts:[{workspaceId:'snapshot-selection-workspace',sessionId:''}],transferStatus:'未入库',libraryId:null},
  {workspaceId:'snapshot-selection-workspace',targetPlatform:'Amazon',targetSite:null,targetSiteCode:null,id:'candidate-bowl',title:'Research bowl',platform:'Amazon',site:'美国',siteCode:'US',keywords:[],contexts:[{workspaceId:'snapshot-selection-workspace',sessionId:''}]}];

/** @param ctx - Headless tool and Session owners. @returns Nothing; reads never write fixture state. */
export function apply(ctx){
  const workspaces={list:()=>[{id:'snapshot-selection-workspace',sessionIds:ctx.sessions.list().map(s=>s.id)}]};
  const service=new SelectionService({workspaceRegistry:workspaces,read:()=>({version:2,revision:0,candidates,preferences:[]})});
  ctx.effect(()=>()=>service.close());
  ctx.effect(()=>registerTools(ctx.tools,defineTool,service,workspaces));
}
