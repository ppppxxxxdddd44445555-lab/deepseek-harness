/** Isolated UI fixture; only its test server provides store actions. */
import React from 'react';
import {createRoot} from 'react-dom/client';
import {StoreSettings} from '../src/client/StoreSettings.jsx';
import {storeLocales} from '../src/store-locales.mjs';
const call=async(payload,signal)=>{
 const response=await fetch('/store',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),signal});
 const result=await response.json();if(!result.ok)throw Object.assign(Error('Store operation failed'),{code:result.code});return result.value;
};
createRoot(document.getElementById('root')).render(<StoreSettings call={call} t={key=>storeLocales.zh[key]||key}/>);
