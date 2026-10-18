import React,{createContext,useContext,useEffect,useState,useRef} from './react-localized.jsx';
export const MediaContext=createContext(null);
export function StoredImage({src,...props}){
 const call=useContext(MediaContext),[data,setData]=useState(''),[failed,setFailed]=useState(false),ref=useRef(null);
 useEffect(()=>{setData('');setFailed(false);if(!src?.startsWith('erp-image:')||!call)return;let alive=true,started=false;const read=()=>{if(started)return;started=true;call('media',{action:'read',id:src.slice(10)}).then(result=>{if(alive)setData(result.data);}).catch(()=>{if(alive)setFailed(true);});};const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){read();observer.disconnect();}},{rootMargin:'100px'}):null;if(observer&&ref.current)observer.observe(ref.current);else read();return()=>{alive=false;observer?.disconnect();};},[src,call]);
 const local=src?.startsWith('erp-image:');return <img ref={ref} {...props} src={local?data||undefined:src} alt={failed?'图片读取失败':props.alt} loading="lazy"/>;
}
