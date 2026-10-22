import React,{useEffect,useState} from 'react';
import {failureText} from './live-panels.jsx';

/** Display only the selected authorized store's visible advertising page, without inferred totals or write controls. */
export function ZiniaoPanel({storeId,configured,rpc,t}){
 const [page,setPage]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{if(!configured||!storeId||storeId==='all')return;const c=new AbortController();rpc('query',{storeId},c.signal).then(value=>{if(!c.signal.aborted)setPage(value.page);},err=>{if(!c.signal.aborted)setError(t(failureText(err.message)));});return()=>c.abort();},[storeId,configured,rpc]);
 async function run(action){if(busy)return;setBusy(true);setError('');setNotice('');try{const value=await rpc(action,{storeId});if(action==='ziniaoRead')setPage(value);else setNotice(t('店铺窗口已打开，请切到广告管理页面后读取'));}catch(err){setError(t(failureText(err.message)));}finally{setBusy(false);}}
 if(!configured)return <div className="ads-empty">{t('请先在设置的店铺管理中连接紫鸟账号')}</div>;
 return <section>
  <div className="ads-info">{t('已复用紫鸟授权。仅读取当前广告页面，不修改预算、竞价或投放状态。')}</div>
  <div className="ads-row"><button disabled={busy||!storeId||storeId==='all'} onClick={()=>run('ziniaoOpen')}>{t('打开紫鸟店铺')}</button><button className="ads-primary" disabled={busy||!storeId||storeId==='all'} onClick={()=>run('ziniaoRead')}>{busy?t('正在读取'):t('读取广告页面')}</button></div>
  {error&&<p role="alert" className="ads-info ads-warning">{error}</p>}{notice&&<p role="status" className="ads-info">{notice}</p>}
  {storeId==='all'?<p>{t('请先选择一家已授权店铺')}</p>:!page?<div className="ads-empty">{t('尚未读取此店铺的广告页面')}<p>{t('在紫鸟中打开该店铺的广告管理页，再点击读取广告页面')}</p></div>:<>
   <h2>{page.page.title}</h2><p className="ads-small ads-muted">{page.store.name} · {page.fetchedAt}</p>
   <p className="ads-info">{t('以下仅为页面当前已加载内容，不代表全部广告或完整历史报表。日期和币种以原页面为准。')}</p>
   {page.page.truncated&&<p className="ads-info ads-warning">{t('页面内容超过读取上限，当前结果不完整')}</p>}
   {page.page.tables.map((table,index)=><div key={index} className="ads-table-wrap"><table><tbody>{table.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>)}
   <details><summary>{t('页面文字')}</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{page.page.text}</pre></details>
  </>}
 </section>;
}
