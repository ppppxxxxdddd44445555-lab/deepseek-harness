export function httpLink(value){try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&!!url.hostname;}catch{return false;}}
/** Validate a transition against this cooperation's effective, edited values. */
export function transitionIssue(record,fields={}){
 const d={...record,...fields};
 if(record.stage==='寄样')for(const [field,label] of [['address','收货地址'],['carrier','物流公司'],['tracking','物流单号']])if(!d[field]?.trim())return {field,message:'请填写'+label+'后再进入待发布'};
 if(record.stage==='待发布'&&!httpLink(d.videoUrl))return {field:'videoUrl',message:'请填写有效的作品链接后再进入已发布'};
 return null;
}
export function detailIssue(record,fields){
 if(['待发布','已发布','已授权'].includes(record.stage)&&['address','carrier','tracking'].some(key=>key in fields)){const issue=transitionIssue({...record,stage:'寄样'},fields);if(issue)return issue;}
 if(['已发布','已授权'].includes(record.stage)&&'videoUrl' in fields)return transitionIssue({...record,stage:'待发布'},fields);
 return null;
}
/** Render one local validation message without closing or rebuilding the form. */
export function showCooperationIssue(root,issue){
 const input=root.querySelector('.modal [name="'+issue.field+'"]');if(!input)return;
 input.setAttribute('aria-invalid','true');const holder=input.closest('.field');holder.querySelector('.field-error')?.remove();const message=root.ownerDocument.createElement('p');message.className='field-error';message.setAttribute('role','alert');message.textContent=issue.message;holder.append(message);input.focus({preventScroll:true});input.scrollIntoView({block:'nearest'});
}
