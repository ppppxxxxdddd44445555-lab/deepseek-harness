/** UI-owned credential entry and single-use confirmation; drafts never enter persistent browser storage. */
import React,{useEffect,useRef,useState} from 'react';
import style from './store-settings.css';
import {storeLocales} from '../store-locales.mjs';

export function StoreSettings({call,t}) {
  const [key,setKey]=useState(''),[configured,setConfigured]=useState(false),[stores,setStores]=useState([]),[storeId,setStoreId]=useState('');
  const [page,setPage]=useState(null),[fieldId,setFieldId]=useState(''),[value,setValue]=useState(''),[proposal,setProposal]=useState(null),[agreed,setAgreed]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[receipts,setReceipts]=useState([]),[remove,setRemove]=useState(false);
  const alive=useRef(false),controller=useRef(null),running=useRef(false),confirmButton=useRef(null);
  const clearPreview=()=>{setProposal(null);setAgreed(false);};
  const kind=k=>t(k==='title'?'titleField':k);
  async function request(payload) {
    if(running.current)return null;
    running.current=true;setBusy(true);setError('');setNotice('');
    try {const result=await call(payload,controller.current.signal);if(!alive.current)return null;return result;}
    catch(error){if(alive.current){setError(error.code||'STORE_FAILED');if(error.code==='WRITE_UNKNOWN')clearPreview();}return null;}
    finally {running.current=false;if(alive.current)setBusy(false);}
  }
  useEffect(()=>{
    const abort=new AbortController();controller.current=abort;alive.current=true;
    running.current=true;setBusy(true);
    call({action:'status'},abort.signal).then(async result=>{if(abort.signal.aborted)return;setConfigured(result.configured);setReceipts(result.receipts||[]);if(result.configured){const listing=await call({action:'list'},abort.signal);if(!abort.signal.aborted)setStores(listing.stores);}}).catch(error=>{if(!abort.signal.aborted)setError(error.code||'STORE_FAILED');}).finally(()=>{if(!abort.signal.aborted){running.current=false;setBusy(false);}});
    return()=>{alive.current=false;abort.abort();};
  },[call]);
  useEffect(()=>{if(proposal)confirmButton.current?.focus();},[proposal]);
  const field=page?.fields.find(f=>f.id===fieldId);
  async function refresh(){const result=await request({action:'list'});if(result){setStores(result.stores);setConfigured(true);setStoreId(result.stores.some(s=>s.id===storeId)?storeId:'');setPage(null);clearPreview();}}
  async function readPage(){clearPreview();setPage(null);const result=await request({action:'inspect',storeId});if(result){setPage(result.page);setFieldId('');setValue('');}}
  async function confirm(){const current=proposal;clearPreview();const result=await request({action:'confirm',proposalId:current.id,confirmed:agreed});if(result){setNotice('submitted');setPage(null);setReceipts(rows=>[...rows,result]);}}
  const amazon=stores.filter(s=>/亚马逊|amazon/i.test(s.platform));
  return <div className="olda-stores" aria-busy={busy}>
    <style>{style}</style>
    <h2>{t('title')}</h2><p>{t('intro')}</p>
    <section>
      <form onSubmit={async e=>{e.preventDefault();const secret=key;setKey('');setPage(null);clearPreview();const result=await request({action:'connect',apiKey:secret});if(result){setConfigured(true);setStores(result.stores);setStoreId('');setNotice('saved');}}}>
        <label htmlFor="olda-store-key">{t('key')}</label>
        <input id="olda-store-key" type="password" autoComplete="off" spellCheck={false} value={key} onChange={e=>setKey(e.target.value)} placeholder={t('keyPlaceholder')} disabled={busy}/>
        <p className="olda-stores-muted">{t('keyNote')}</p>
        <div className="olda-stores-actions"><button type="submit" disabled={busy||!key.trim()}>{t('connect')}</button><button type="button" disabled={busy||!configured} onClick={refresh}>{t('refresh')}</button><button type="button" disabled={busy||!configured} onClick={()=>setRemove(true)}>{t('disconnect')}</button></div>
      </form>
      <p role="status">{busy?t('busy'):t(configured?'connected':'unconfigured')}</p>
      {remove&&<div className="olda-stores-confirm"><p>{t('disconnectAsk')}</p><button disabled={busy} onClick={async()=>{const result=await request({action:'disconnect'});if(result){setConfigured(false);setStores([]);setStoreId('');setPage(null);clearPreview();setRemove(false);setNotice('disconnected');}}}>{t('disconnectConfirm')}</button><button disabled={busy} onClick={()=>setRemove(false)}>{t('cancel')}</button></div>}
    </section>
    {configured&&<section>
      <label htmlFor="olda-store-select">{t('select')}</label><select id="olda-store-select" value={storeId} disabled={busy} onChange={e=>{setStoreId(e.target.value);setPage(null);clearPreview();}}><option value="">{t('choose')}</option>{amazon.map(s=><option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</select>
      {!amazon.length&&<p>{t('empty')}</p>}
      <div className="olda-stores-actions"><button disabled={!storeId||busy} onClick={async()=>{clearPreview();setPage(null);const result=await request({action:'open',storeId});if(result)setNotice(result.status);}}>{t('open')}</button><button disabled={!storeId||busy} onClick={readPage}>{t('inspect')}</button></div><p className="olda-stores-muted">{t('pageNote')}</p>
    </section>}
    {error&&<p className="olda-stores-error" role="alert">{t(Object.hasOwn(storeLocales.en,error)?error:'STORE_FAILED')}</p>}
    {notice&&<p role="status">{t(notice)}</p>}
    {page&&<section><h3>{t('query')}</h3><p>{page.title}</p><p className="olda-stores-url">{page.url}</p><pre>{page.text}</pre><h3>{t('fields')}</h3>{!page.fields.length?<p>{t('noFields')}</p>:<>
      <label htmlFor="olda-store-field">{t('field')}</label><select id="olda-store-field" value={fieldId} disabled={busy} onChange={e=>{setFieldId(e.target.value);setValue('');clearPreview();}}><option value="">{t('choose')}</option>{page.fields.map(f=><option key={f.id} value={f.id}>{kind(f.kind)} · {f.label} · {f.context}</option>)}</select>
      {field&&<><p>{t('before')}: {field.value}</p><label htmlFor="olda-store-value">{t('value')}</label>{field.kind==='status'?<select id="olda-store-value" value={value} disabled={busy} onChange={e=>{setValue(e.target.value);clearPreview();}}><option value="">{t('choose')}</option>{field.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:<input id="olda-store-value" value={value} maxLength={200} disabled={busy} onChange={e=>{setValue(e.target.value);clearPreview();}}/>}<button disabled={busy||!value.trim()} onClick={async()=>{const result=await request({action:'prepare',storeId,fieldId,value});if(result){setProposal(result);setAgreed(false);}}}>{t('preview')}</button></>}
    </>}</section>}
    {proposal&&<section className="olda-stores-confirm" role="region" aria-label={t('confirmation')}><h3>{t('confirmation')}</h3><dl><dt>{t('select')}</dt><dd>{proposal.store.name} · {proposal.store.id}</dd><dt>{t('object')}</dt><dd>{proposal.context}</dd><dt>{t('fieldKind')}</dt><dd>{kind(proposal.kind)} · {proposal.label}</dd><dt>{t('before')}</dt><dd>{proposal.before}</dd><dt>{t('after')}</dt><dd>{proposal.after}</dd></dl><p className="olda-stores-url">{proposal.url}</p><p>{t('confirmExpiry')}: {new Date(proposal.expiresAt).toLocaleTimeString()}</p><label className="olda-stores-checkbox"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)}/>{t('confirmLabel')}</label><div className="olda-stores-actions"><button ref={confirmButton} disabled={busy||!agreed} onClick={confirm}>{t('confirm')}</button><button disabled={busy} onClick={async()=>{const id=proposal.id;clearPreview();await request({action:'cancel',proposalId:id});}}>{t('cancel')}</button></div></section>}
    <section><h3>{t('receipts')}</h3>{!receipts.length?<p>{t('noReceipts')}</p>:receipts.slice().reverse().map(r=><article key={r.id}><p>{r.store.name} · {kind(r.kind)} · {r.at}</p><p>{r.context}</p><p>{r.before} → {r.after}</p><p>{t(r.status==='unknown'?'unknown':r.status==='not-submitted'?'notSubmitted':'submitted')}</p></article>)}</section>
    <p className="olda-stores-muted">{t('accountNotice')}</p>
  </div>;
}
