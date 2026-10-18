/** Shared browser read service; importing it loads no business data or conversation history. */
window.__ModuleLoader__.load({id:'@local/dsh-data-access',factory(){
  return {
    inject:['connection','layout'],
    apply(ctx){
      const pending=new Set();let closed=false;
      ctx.effect(()=>()=>{closed=true;for(const controller of pending)controller.abort();pending.clear();});
      const call=async(payload,signal)=>{
        if(closed)throw new Error('DATA_SERVICE_UNAVAILABLE');
        const controller=new AbortController();pending.add(controller);
        const cancel=()=>controller.abort(signal?.reason);
        if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
        try{
          const envelope=await ctx.connection.rpc.call('/api','local-data',payload,controller.signal);
          controller.signal.throwIfAborted();
          if(envelope?.ok!==true)throw new Error('DATA_SERVICE_UNAVAILABLE');
          const value=envelope.value;
          if(value?.status==='error')throw Object.assign(new Error(value.error.message),{code:value.error.code});
          return value;
        }finally{pending.delete(controller);signal?.removeEventListener('abort',cancel);}
      };
      ctx.provide('localData',{
        query:(sessionId,query,signal)=>call({action:'query',sessionId,query},signal),
        capabilities:signal=>call({action:'capabilities'},signal),
        async openProducts(signal){const config=await call({action:'capabilities'},signal);if(!closed&&!signal?.aborted)ctx.layout.selectPanel(config.productPanelId);},
      });
    },
  };
}});
