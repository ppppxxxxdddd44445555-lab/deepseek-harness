// Uses DSH's single React instance. All translation happens during React render,
// never by modifying the host document or storing translated business values.
import React,{createContext,useContext} from 'react';
export * from 'react';
export const TranslationContext=createContext(label=>label);
const identity=label=>label;
function NativeElement({tag,domProps={},children=[]}){
 const translator=useContext(TranslationContext),translate=label=>translator(label)??label,props={...domProps};
 for(const key of ['title','placeholder','aria-label','alt'])if(typeof props[key]==='string')props[key]=translate(props[key]);
 // HTML options without an explicit value otherwise derive their stored value
 // from translated text, which would corrupt persisted Chinese status codes.
 if(tag==='option'&&props.value==null&&children.every(v=>typeof v==='string'||typeof v==='number'))props.value=children.join('');
 const text=child=>typeof child==='string'&&tag!=='style'&&tag!=='script'?translate(child):Array.isArray(child)?child.map(text):child;
 // Data cells/detail values are not locale keys. Nested source values remain
 // untouched even when a user's product name happens to equal a system label.
 if(props['data-erp-source']||tag==='dd')return React.createElement(TranslationContext.Provider,{value:identity},React.createElement(tag,props,...children));
 return React.createElement(tag,props,...children.map(text));
}
export default {...React,createElement(type,props,...children){return typeof type==='string'?React.createElement(NativeElement,{tag:type,domProps:props,children,key:props?.key}):React.createElement(type,props,...children);}};
