'use strict';

/** In-memory, immutable form drafts; no composer, permission or durable data writes. */
function createFormDrafts(config={}) {
 const sessions=new Map();
 function blank(type){return {type,query:'',asins:[],region:config.defaultRegion||'US',period:config.defaultPeriod||'30d',subtype:'overview',brand:'',seller:'',notes:'',categories:[],manualCategoryText:'',newProductAge:'180d',listingSample:100,headListings:10,filters:{},checkTypes:['product','listing','ip'],startDate:'',endDate:''};}
 function bucket(id){if(!sessions.has(id))sessions.set(id,{type:'market',forms:new Map()});return sessions.get(id);}
 return {
  save(id,form){const state=bucket(id);state.type=form.type;state.forms.set(form.type,form);},
  open(id,type){const state=bucket(id);type=type||state.type;return state.forms.get(type)||blank(type);},
  reset(id,type){const form=blank(type);this.save(id,form);return form;},
 };
}

module.exports={createFormDrafts};
