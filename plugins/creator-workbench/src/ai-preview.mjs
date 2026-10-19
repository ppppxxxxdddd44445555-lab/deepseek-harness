import {exampleCreators,samplePrompt,sampleAnswer} from './ai-samples.mjs';

/** Builds an unsaved example with only the supplied table controls applied.
 * @param {object} state Preview shop and table controls.
 * @returns {object} Temporary example task for display.
 */
export function previewTask(state){
 const rows=exampleCreators();
 return {id:'ai-preview',shopId:state.shopId,country:'英国',name:'示例预览',revision:0,status:'completed',example:true,
  messages:[{role:'user',text:samplePrompt,at:'10:30'},{role:'assistant',text:sampleAnswer,at:'10:30',sample:true}],results:rows,
  selectedIds:state.selectedIds??rows.slice(0,2).map(r=>r.id),tags:['宠物饮水机推广','英国创作者','粉丝 1万–20万','近30天表现'],
  productIds:[],draft:'',page:state.page??1,tab:state.tab??'all',sort:state.sort??'recommended',evidenceId:state.evidenceId??rows[0].id,scroll:{},model:null};
}
