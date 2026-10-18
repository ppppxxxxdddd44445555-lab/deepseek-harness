/** Offline scripted provider for the real development Agent loop; never calls an external API. */
import { randomUUID } from 'node:crypto';
import { LlmAdapter, ToolCallId } from '../../../packages/llm/llm/lib/index.js';

export const inject = ['llm'];
export function apply(ctx) {
  if (process.env.DSH_DATA_DEVELOPMENT !== '1' || process.env.NODE_ENV === 'production') throw new Error('Development model requires an isolated environment');
  class DevelopmentModel extends LlmAdapter {
    async listModels(provider) { return [{provider,id:'test-data-model',name:'TEST DATA · offline scripted model'}]; }
    async *stream(options) {
      const last = options.messages.at(-1);
      if (last?.role === 'tool') {
        const text = 'TEST DATA RESULT\n' + last.content.filter(b=>b.type==='text').map(b=>b.text).join('\n');
        yield {type:'block-start',index:0,blockType:'text'};
        yield {type:'text-delta',index:0,text};
        yield {type:'block-end',index:0,block:{type:'text',text}};
        yield {type:'usage',usage:{inputTokens:1,outputTokens:1}};
        yield {type:'finish',reason:{kind:'stop'}};
        return;
      }
      const user = [...options.messages].reverse().find(m=>m.role==='user');
      const text = user?.content.filter(b=>b.type==='text').map(b=>b.text).join('\n') ?? '';
      const match = /TEST_QUERY\s+(\{[^]*\})/.exec(text);
      const args = match ? JSON.parse(match[1]) : {action:'get',dataset:'product',purpose:'Development check: read only the requested product basics.',fields:['name','material'],target:{id:'test-flask'}};
      const id = ToolCallId('test-query-'+randomUUID());
      const block = {type:'tool-call',id,name:'data_query',arguments:JSON.stringify(args)};
      yield {type:'block-start',index:0,blockType:'tool-call'};
      yield {type:'tool-call-delta',index:0,id,name:block.name,argumentsDelta:block.arguments};
      yield {type:'block-end',index:0,block};
      yield {type:'usage',usage:{inputTokens:1,outputTokens:1}};
      yield {type:'finish',reason:{kind:'tool-calls'}};
    }
  }
  ctx.effect(()=>ctx.llm.registerAdapter(['development-data'],new DevelopmentModel()),'development: offline model');
}
