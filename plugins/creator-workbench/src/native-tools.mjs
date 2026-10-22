/** Register the native recommendation and shared-data tools through the plugin lifecycle. */
import {defineTool} from '@deepseek-ai/dsh-tools';

/**
 * @param ctx - Plugin tool registry and reversible effects.
 * @param service - Existing creator task owner.
 * @param context - Resolve the actual Agent Session to its Host-verified workspace.
 * @param shared - Existing read-only public-data query.
 * @returns Nothing; plugin disposal removes both registrations.
 */
export function registerCreatorTools(ctx,service,context,shared){
 for(const [toolName,description,parameters,execute] of [
  ['creator_recommend','管理当前原生会话的达人推荐区。默认 filter 筛选本地已保存资料。外部 MCP 搜索完成后必须先 state 读取 task.revision，再 save 保存实际取得的完整名单；只有保存成功才能说右侧已更新。save 不采集、不邀请、不修改全局目录；缺失指标填 null，保留真实统计周期与 sample 标记。必须先在达人合作页面选择店铺并打开会话。',{
   action:{type:'string',enum:['state','filter','save']},conditions:{type:'json',description:'filter 可选 query/category/minFollowers/maxFollowers/excludeCooperated'},limit:{type:'integer'},
   expectedRevision:{type:'integer',description:'save 必填：state 返回的 task.revision'},requestId:{type:'string',description:'save 必填：同一保存重试复用，不同保存使用不同编号'},
   records:{type:'json',description:'save 必填数组，0至100条，完整替换本次名单。每条 id(如 fastmoss:uid)/handle/name/country/category/followers/gmv/currency(ISO币种)/engagement(百分比)/periodDays/capturedAt(ISO时间)/source/sample/reason/evidenceIds(HTTPS来源链接数组)，avatar 可选HTTPS。国家与 task.country 一致。未知数值为 null；GMV 必须有币种和周期。禁止将28天数据称为30天。'},
  },(args,who)=>service.native({...args,op:args.action==='state'?'state':args.action==='save'?'save-recommendations':'recommend'},who)],
  ['creator_data_read','通过公共数据 owner 查询任务所需的明确字段。request 使用 data_query 的 discover/search/get 格式；保留 ref、revision、缺失/过期/冲突、单位及证据。旧插件商品编号不能当公共内部ID；服务未启用时返回 UNAVAILABLE，禁止编造。',{request:{type:'json',required:true}},(args,who)=>shared(args.request,who)],
 ])ctx.effect(()=>ctx.tools.register(defineTool({name:toolName,description,parameters,
  output:{schema:{type:'json'},render:(_args,value)=>[{type:'text',text:JSON.stringify(value)}]},isConcurrencySafe:()=>toolName==='creator_data_read',
  async execute(args,execution){try{return await execute(args,context(execution.agent?.session.id,execution.signal));}catch(e){return {status:'error',error:{code:e.code||'UNAVAILABLE',message:e.message}};}},
  presentCall:()=>({card:'generic',kind:'search',title:toolName==='creator_recommend'?'筛选已保存达人':'读取公共商品资料'}),
 })),'OLDA native tool '+toolName);
}
