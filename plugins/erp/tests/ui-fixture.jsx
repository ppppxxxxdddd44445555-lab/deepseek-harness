// Browser verification only. This file is excluded from the production package.
import React,{createRef} from 'react';
import {createRoot} from 'react-dom/client';
import {ERPPage} from '../src/client/App.jsx';
import {routes} from '../src/client/routes.mjs';
const controllerRef=createRef();
const api={async call(method,payload,signal){
 const response=await fetch('/rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({method,payload}),signal});
 const result=await response.json();if(!response.ok||result.ok===false){const error=new Error(result.error?.message||'RPC failed');error.code=result.error?.code;error.details=result.error?.details;throw error;}
 return result.ok===true?result.value:result;
}};
document.documentElement.style.height='100%';document.body.style.cssText='height:100%;margin:0';
const mount=document.createElement('div');mount.style.height='100%';document.body.appendChild(mount);
createRoot(mount).render(<ERPPage api={api} controllerRef={controllerRef}/>);
window.erpTest={routes,navigate(target){controllerRef.current.navigate(target);},snapshot(){return controllerRef.current.snapshot();},ui(){const {target,drafts,tabs}=controllerRef.current;return {target,drafts,tabs};}};
