import {LogisticsEditor} from './LogisticsEditor.jsx';
import {FirstMile} from './FirstMile.jsx';
import {ErrorBox} from './components.jsx';
import React, {useState,useRef,useEffect} from './react-localized.jsx';
import logisticsStyles from './logistics.css';

const carrierKeys=['id','code','name','status','type','settlement','contact','phone','remarks'];
const channelKeys=['id','code','name','carrierId','method','country','divisor','weightStep','minimumWeight','baseFee','perKgRate','perCbmRate','billingMode','currency','status','remarks'];
const numericChannel=['divisor','weightStep','minimumWeight','baseFee','perKgRate','perCbmRate'];
const valueText=value=>value===null||value===undefined||value===''?'—':String(value);
const makeId=prefix=>`${prefix}-${globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2,8)}`;
const money=(value,currency='USD')=>value==null?'—':`${currency} ${Number(value).toFixed(2)}`;
const percent=value=>value==null?'—':`${Number(value).toFixed(2)}%`;

/** Only local logistics fields are accepted. CSV or TSV; quoted newlines supported. */
export function parseLogisticsCsv(source,collection) {
  const allowed=collection==='carriers'?carrierKeys:collection==='channels'?channelKeys:null;
  if (!allowed) throw new Error('不支持的物流导入类型');
  const text=String(source??'').replace(/^\uFEFF/,'');
  if (text.length>2_000_000) throw new Error('导入文件超过 2 MB');
  if (!text.trim()) throw new Error('请选择 CSV / TSV 文件或粘贴内容');
  const delimiter=text.split(/\r?\n/,1)[0].includes('\t')?'\t':',';
  let rows=[],row=[],cell='',quoted=false;
  for(let index=0;index<text.length;index++) {
    const character=text[index];
    if(character==='"') {
      if(quoted&&text[index+1]==='"'){cell+='"';index++;}
      else if(!quoted&&cell.trim()) throw new Error('CSV 引号必须从字段开头开始');
      else quoted=!quoted;
    } else if(character===delimiter&&!quoted) {row.push(cell);cell='';}
    else if((character==='\n'||character==='\r')&&!quoted) {
      if(character==='\r'&&text[index+1]==='\n') index++;
      row.push(cell); if(row.some(value=>value.trim())) rows.push(row);row=[];cell='';
    } else cell+=character;
  }
  if(quoted) throw new Error('CSV 引号未闭合');
  row.push(cell);if(row.some(value=>value.trim())) rows.push(row);
  const headers=(rows.shift()||[]).map(value=>value.trim());
  if(!headers.includes('name')||!headers.includes('code')) throw new Error('导入列必须包含 code 和 name');
  if(new Set(headers).size!==headers.length||headers.some(key=>!allowed.includes(key))) throw new Error('存在重复列或未知列，请使用下载的 CSV 模板');
  if(!rows.length) throw new Error('文件没有待导入记录');
  if(rows.length>1000) throw new Error('单次导入最多 1000 条');
  const codes=new Set(),ids=new Set();
  return rows.map((cells,index)=>{
    if(cells.length!==headers.length) throw new Error(`第 ${index+2} 行列数与表头不一致`);
    const record=Object.fromEntries(headers.map((key,i)=>[key,cells[i].trim()]));
    if(!record.code||!record.name) throw new Error(`第 ${index+2} 行名称和代码不能为空`);
    if(codes.has(record.code)||record.id&&ids.has(record.id)) throw new Error(`第 ${index+2} 行代码或 ID 重复`);
    codes.add(record.code);if(record.id)ids.add(record.id);
    return record;
  });
}

function exportCsv(collection,rows,template=false) {
  const keys=collection==='carriers'?carrierKeys:channelKeys;
  const quote=value=>{
    let text=String(value??'');
    if(/^[=+@\-]/.test(text))text=`'${text}`;
    return `"${text.replaceAll('"','""')}"`;
  };
  const csv='\uFEFF'+[keys.join(','),...rows.map(row=>keys.map(key=>quote(row[key])).join(','))].join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=`${collection==='carriers'?'物流商':'物流渠道'}${template?'导入模板':'导出'}.csv`;anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function normalizedRecord(collection,record,business) {
  const result={...(collection==='channels'?{divisor:5000,weightStep:0.5,minimumWeight:0,baseFee:0,perKgRate:0,perCbmRate:0,billingMode:'weight'}:{}),...record,id:record.id||makeId(collection==='carriers'?'CAR':'CH'),status:record.status||'启用'};
  result.code=String(result.code??'').trim();result.name=String(result.name??'').trim();
  if(!result.code||!result.name)throw new Error('名称和代码不能为空');
  if(!['启用','停用'].includes(result.status))throw new Error('状态仅支持启用或停用');
  if((business[collection]||[]).some(row=>row.id!==result.id&&row.code===result.code))throw new Error('代码已存在');
  if(collection==='channels') {
    if(!(business.carriers||[]).some(row=>row.id===result.carrierId))throw new Error('请选择已存在的物流商');
    if(!result.method||!result.country)throw new Error('派送方式和目的国不能为空');
    for(const key of (result.billingMode==='volume'?['baseFee','perCbmRate']:['divisor','weightStep','minimumWeight','baseFee','perKgRate'])) {
      if(result[key]===''||result[key]===undefined||result[key]===null)throw new Error('请填写完整计费规则和费率');
      result[key]=Number(result[key]);
      if(!Number.isFinite(result[key])||result[key]<0||['divisor','weightStep'].includes(key)&&result[key]===0)throw new Error('材积系数和重量进位必须大于零，其余费率不能为负数');
    }
    const hidden=result.billingMode==='volume'?['divisor','weightStep','minimumWeight','perKgRate']:['perCbmRate'];
    const previous=(business.channels||[]).find(c=>c.id===result.id),fallback={divisor:5000,weightStep:0.5,minimumWeight:0,perKgRate:0,perCbmRate:0};
    for(const key of hidden){const v=result[key];if(v==null||v===''||!Number.isFinite(Number(v))||Number(v)<0||['divisor','weightStep'].includes(key)&&Number(v)===0)result[key]=previous?.[key]??fallback[key];}
    if(!['CNY','USD'].includes(result.currency))throw new Error('渠道币种仅支持 CNY / USD');
  }
  return result;
}

function Field({label,name,value,onChange,type='text',options,required=false,step='any',min}) {
  return <label className="derp-field"><span>{label}{required?' *':''}</span>{options?
    <select aria-label={label} value={value??''} onChange={event=>onChange(name,event.target.value)} required={required}>{options.map(option=>{const [key,title]=Array.isArray(option)?option:[option,option];return <option key={key} value={key} data-erp-source={['carrierId','channelId'].includes(name)&&!!key?true:undefined}>{title}</option>;})}</select>:
    type==='textarea'?<textarea aria-label={label} rows={3} value={value??''} onChange={event=>onChange(name,event.target.value)}/>:
    <input aria-label={label} type={type} step={type==='number'?step:undefined} min={min} value={value??''} required={required} onChange={event=>onChange(name,event.target.value)}/>}</label>;
}
function Empty({children}) {return <div className="derp-empty">{children}</div>;}
const carrierFields=[['代码','code'],['物流商名称','name'],['运输类型','type'],['结算方式','settlement'],['联系人','contact'],['联系电话','phone']];
const channelFields=[['代码','code'],['渠道名称','name'],['派送方式','method'],['目的国','country']];
const channelNumbers=[['材积系数','divisor'],['重量进位 kg','weightStep'],['最低计费重量 kg','minimumWeight'],['固定费用','baseFee'],['每 kg 费率','perKgRate'],['每 m³ 费率','perCbmRate']];

export function LogisticsPage({route='carriers',entity,business={},mutate,go,draft={},setDraft,calculate}) {
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  const mounted=useRef(true),identity=useRef({key:'',generation:0});
  const targetKey=`${route}|${typeof entity==='object'?JSON.stringify(entity):entity??''}`;
  if(identity.current.key!==targetKey)identity.current={key:targetKey,generation:identity.current.generation+1};
  const generation=identity.current.generation;
  const isCurrent=()=>mounted.current&&identity.current.generation===generation;
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  useEffect(()=>{setBusy(false);setError('');setNotice('');},[targetKey]);
  const carriers=business.carriers||[],channels=business.channels||[],quotes=business.quotes||[];
  const patch=changes=>{if(isCurrent())setDraft?.(previous=>({...previous,...changes}));};
  const notify=message=>{if(isCurrent())setNotice(message);};
  const perform=async(action)=>{if(!isCurrent())return;setBusy(true);setError('');setNotice('');try{await action();}catch(cause){if(isCurrent())setError(cause?.message||'操作失败，请重试');}finally{if(isCurrent())setBusy(false);}};
  const navigate=(target,id)=>{if(isCurrent())go?.(target,id);};
  const collection=route.startsWith('carrier')?'carriers':'channels';
  const rows=collection==='carriers'?carriers:channels;
  const isDetail=route.endsWith('-detail');
  const entityId=typeof entity==='object'?entity?.id:entity;
  const current=rows.find(row=>row.id===entityId);
  const search=String(draft.search||'').trim().toLowerCase();
  const filtered=rows.filter(row=>(!draft.status||row.status===draft.status)&&(!search||[row.code,row.name,row.contact,row.country,row.method,carriers.find(carrier=>carrier.id===row.carrierId)?.name].join(' ').toLowerCase().includes(search)));
  const updateRecord=(key,value)=>patch({editor:{...draft.editor,record:{...draft.editor?.record,[key]:value}}});
  const edit=(record)=>{setError('');patch({editor:{collection,record:record?{...(collection==='channels'?{perCbmRate:0,billingMode:'weight'}:{}),...record}:collection==='carriers'?{id:makeId('CAR'),status:'启用',code:'',name:'',type:'',settlement:'',contact:'',phone:'',remarks:''}:{id:makeId('CH'),status:'启用',code:'',name:'',carrierId:'',method:'',country:'',divisor:5000,weightStep:0.5,minimumWeight:0,baseFee:0,perKgRate:0,perCbmRate:0,billingMode:'weight',currency:'CNY',remarks:''}}});};
  const saveEditor=event=>{event.preventDefault();perform(async()=>{
    const record=normalizedRecord(draft.editor.collection,draft.editor.record,business);
    await mutate({type:'upsert',collection:draft.editor.collection,record});patch({editor:null});notify('已保存');
  });};
  const toggle=row=>perform(async()=>{await mutate({type:'upsert',collection,record:{...row,status:row.status==='停用'?'启用':'停用'}});notify('状态已更新');});
  const previewImport=()=>{try{
    const parsed=parseLogisticsCsv(draft.importText,collection);
    const records=parsed.map(record=>{
      const existing=rows.find(row=>record.id?row.id===record.id:row.code===record.code);
      return normalizedRecord(collection,{...(existing||{}),...record,id:existing?.id||record.id||makeId(collection==='carriers'?'CAR':'CH')},business);
    });patch({importRecords:records});setError('');
  }catch(cause){setError(cause.message);patch({importRecords:null});}};
  const commitImport=()=>perform(async()=>{
    await mutate({type:'batch',operations:draft.importRecords.map(record=>({type:'upsert',collection,record}))});
    patch({importOpen:false,importRecords:null,importText:''});notify('已完整导入，所有记录一次保存');
  });
  const deleteRecord=()=>perform(async()=>{await mutate({type:'delete',collection,id:draft.deleteId});patch({deleteId:null});if(isDetail)navigate(collection==='carriers'?'carriers':'channels');notify('已删除');});
  const editor=draft.editor;
  if(route==='estimate')return <FirstMile {...{business,draft,setDraft,mutate,calculate,entity}}/>;
  return <div className="derp-logistics"><style>{logisticsStyles}</style><fieldset className="derp-logistics-controls" disabled={busy}>
    <div className="derp-toolbar derp-logistics-heading"><div><h2>{route==='estimate'?'费用测算':collection==='carriers'?'物流商管理':'物流渠道'}</h2><p>本地维护物流资料与费率</p></div>{isDetail&&<button className="derp-button" onClick={()=>navigate(collection==='carriers'?'carriers':'channels')}>返回列表</button>}</div>
    {error&&<ErrorBox error={{message:error}} onClose={()=>setError('')}/>}{notice&&<div className="derp-logistics-notice" role="status"><span>{notice}</span><button type="button" onClick={()=>setNotice('')} aria-label="关闭提示">×</button></div>}

      {!isDetail?<><div className="derp-kpis derp-logistics-kpis"><section><span>{collection==='carriers'?'物流商总数':'物流渠道总数'}</span><strong>{rows.length}</strong></section><section><span>启用</span><strong>{rows.filter(row=>row.status!=='停用').length}</strong></section><section><span>停用</span><strong>{rows.filter(row=>row.status==='停用').length}</strong></section></div>
        <div className="derp-toolbar"><button className="derp-button primary" disabled={busy} onClick={()=>edit()}>{collection==='carriers'?'添加物流商':'添加物流渠道'}</button><button className="derp-button" onClick={()=>{setError('');patch({importOpen:true,importRecords:null});}}>导入 CSV / TSV</button><button className="derp-button" onClick={()=>exportCsv(collection,filtered)}>导出当前结果</button><button className="derp-button" onClick={()=>exportCsv(collection,[],true)}>下载导入模板</button><input aria-label="搜索物流名称或代码" placeholder="搜索名称 / 代码 / 目的国" value={draft.search||''} onChange={event=>patch({search:event.target.value})}/><select aria-label="筛选物流状态" value={draft.status||''} onChange={event=>patch({status:event.target.value})}><option value="">全部状态</option><option>启用</option><option>停用</option></select></div>
        <section className="derp-card"><div className="derp-logistics-scroll"><table className="derp-table" aria-label={collection==='carriers'?'物流商列表':'物流渠道列表'}><thead><tr><th>代码</th><th>名称</th>{collection==='carriers'?<><th>类型</th><th>联系人</th><th>联系电话</th><th>接口状态</th></>:<><th>物流商</th><th>派送方式</th><th>目的国</th><th>费率</th></>}<th>状态</th><th>操作</th></tr></thead><tbody>{filtered.map(row=><tr key={row.id}><td data-erp-source>{row.code}</td><td data-erp-source><button className="derp-logistics-link" onClick={()=>navigate(collection==='carriers'?'carrier-detail':'channel-detail',row.id)}>{row.name}</button></td>{collection==='carriers'?<><td data-erp-source>{valueText(row.type)}</td><td data-erp-source>{valueText(row.contact)}</td><td data-erp-source>{valueText(row.phone)}</td><td><span className="derp-badge">未配置</span></td></>:<><td data-erp-source>{carriers.find(carrier=>carrier.id===row.carrierId)?.name||'—'}</td><td data-erp-source>{valueText(row.method)}</td><td data-erp-source>{valueText(row.country)}</td><td>{money(row.baseFee,row.currency)} ＋ {money(row.billingMode==='volume'?row.perCbmRate:row.perKgRate,row.currency)}/{row.billingMode==='volume'?'m³':'kg'}</td></>}<td><span className="derp-badge">{row.status||'启用'}</span></td><td className="derp-logistics-actions"><button className="derp-button" disabled={busy} onClick={()=>edit(row)}>编辑</button><button className="derp-button" disabled={busy} onClick={()=>toggle(row)}>{row.status==='停用'?'启用':'停用'}</button><button className="derp-button" disabled={busy} onClick={()=>patch({deleteId:row.id})}>删除</button></td></tr>)}</tbody></table></div>{!filtered.length&&<Empty>{rows.length?'没有符合筛选条件的记录':collection==='carriers'?'暂无物流商，请添加或导入':'暂无物流渠道，请添加或导入'}</Empty>}</section>
      </>:!current?<Empty>记录不存在或已删除</Empty>:<section className="derp-card"><div className="derp-toolbar"><h3 data-erp-source>{current.name}</h3><span className="derp-badge">{current.status||'启用'}</span><button className="derp-button primary" disabled={busy} onClick={()=>edit(current)}>编辑资料</button><button className="derp-button" disabled={busy} onClick={()=>toggle(current)}>{current.status==='停用'?'启用':'停用'}</button></div><dl className="derp-logistics-facts">{(collection==='carriers'?carrierFields:[...channelFields,...channelNumbers,['币种','currency']]).map(([label,key])=><div key={key}><dt>{label}</dt><dd>{valueText(current[key])}</dd></div>)}{collection==='carriers'?<div><dt>接口状态</dt><dd>未配置</dd></div>:<div><dt>物流商</dt><dd><button className="derp-logistics-link" onClick={()=>navigate('carrier-detail',current.carrierId)}>{carriers.find(carrier=>carrier.id===current.carrierId)?.name||'—'}</button></dd></div>}<div><dt>备注</dt><dd>{valueText(current.remarks)}</dd></div></dl>{collection==='carriers'&&<><h3>关联物流渠道</h3>{!channels.some(channel=>channel.carrierId===current.id)?<Empty>暂无关联渠道</Empty>:<div className="derp-logistics-related">{channels.filter(channel=>channel.carrierId===current.id).map(channel=><button className="derp-button" key={channel.id} data-erp-source onClick={()=>navigate('channel-detail',channel.id)}>{channel.name} · {channel.country}</button>)}</div>}</>}{collection==='channels'&&<button className="derp-button primary" onClick={()=>{navigate('estimate',current.id);}}>进入头程运费测算</button>}</section>}

    {editor&&<LogisticsEditor key={editor.record.id} {...{editor,carriers,busy,error,updateRecord}} onSubmit={saveEditor} onClose={()=>patch({editor:null})}/>}
    {draft.importOpen&&<div className="derp-logistics-overlay"><section className="derp-card derp-logistics-dialog" role="dialog" aria-modal="true" aria-label="物流导入"><div className="derp-toolbar"><h3>导入{collection==='carriers'?'物流商':'物流渠道'}</h3><button className="derp-button" disabled={busy} onClick={()=>patch({importOpen:false})}>关闭</button></div><p className="derp-logistics-hint">使用模板的英文列名。按 ID 或代码更新已有资料；全部记录通过校验后一次保存，最多 1000 条。渠道 carrierId 填写已存在物流商的 ID（可在物流商导出中查看）。</p><input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" aria-label="选择物流导入文件" onChange={async event=>{const file=event.target.files?.[0];if(file){if(file.size>2_000_000){setError('导入文件超过 2 MB');return;}patch({importText:await file.text(),importRecords:null});}}}/><label className="derp-field"><span>CSV / TSV 内容</span><textarea aria-label="CSV / TSV 内容" rows="10" value={draft.importText||''} onChange={event=>patch({importText:event.target.value,importRecords:null})}/></label>{error&&<ErrorBox error={{message:error}} onClose={()=>setError('')}/>}<div className="derp-toolbar"><button className="derp-button" disabled={busy} onClick={previewImport}>校验并预览</button><button className="derp-button primary" disabled={busy||!draft.importRecords?.length} onClick={commitImport}>确认导入</button></div>{draft.importRecords&&<><p>{draft.importRecords.length} 条记录通过校验</p><div className="derp-logistics-scroll"><table className="derp-table"><thead><tr><th>代码</th><th>名称</th><th>状态</th></tr></thead><tbody>{draft.importRecords.slice(0,20).map(row=><tr key={row.id}><td data-erp-source>{row.code}</td><td data-erp-source>{row.name}</td><td>{row.status}</td></tr>)}</tbody></table></div></>}</section></div>}
    {draft.deleteId&&<div className="derp-logistics-overlay"><section className="derp-card derp-logistics-confirm" role="dialog" aria-modal="true" aria-label="确认删除物流资料"><h3>确认删除此记录？</h3><p>关联中的物流商或渠道需要先解除关联，才能删除。</p><div className="derp-toolbar"><button className="derp-button" disabled={busy} onClick={()=>patch({deleteId:null})}>取消</button><button className="derp-button primary" disabled={busy} onClick={deleteRecord}>确认删除</button></div>{error&&<ErrorBox error={{message:error}} onClose={()=>setError('')}/>}</section></div>}
  </fieldset></div>;
}
