// Offline maintenance only. No plugin RPC or automatic reset on startup.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
import {emptyBusiness,validateBusiness} from '../src/host/business.mjs';
export function clearedDomain(original,name){
 if(original?.unit?.name!==name||original.unit.version!==1||!original.tables)throw Error('ERP存储域结构或版本不匹配，未执行清理');
 const next=structuredClone(original),empty=previous=>{validateBusiness(previous);return {...emptyBusiness(),revision:previous.revision+1,calendarEvents:[]};};
 if(name==='local_erp'){
  if(Object.keys(next.tables.business||{}).some(k=>k!=='main'))throw Error('发现未知业务记录键，需先核对范围');
  if(next.tables.business?.main)next.tables.business.main=empty(next.tables.business.main);
 }else if(name==='local_erp_images'){
  if(!next.tables.images||typeof next.tables.images!=='object'||Array.isArray(next.tables.images))throw Error('图片表结构无效');
  next.tables.images={};
 }else if(name==='local_erp_demo'){
  for(const snapshot of Object.values(next.tables.snapshot||{})){if(snapshot.business)snapshot.business=empty(snapshot.business);snapshot.images={};}
 }else throw Error('清理范围仅限ERP业务及图片域');
 return next;
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function main(){
 const args=process.argv.slice(2),rootIndex=args.indexOf('--storage-root');if(rootIndex<0||!args[rootIndex+1])throw Error('需要 --storage-root <已核对的ERP存储目录>；默认仅预览，写入另需 --apply');
 const apply=args.includes('--apply'),root=fs.realpathSync(path.resolve(args[rootIndex+1])),names=['local_erp','local_erp_images','local_erp_demo'];
 const running=execFileSync('powershell.exe',['-NoProfile','-Command',"@(Get-Process | Where-Object { $_.ProcessName -match 'DeepSeek|dsh' }).Count"],{encoding:'utf8'}).trim();if(running!=='0')throw Error('请先退出DSH，防止内存中的旧数据重新写回磁盘');
 const planned=[];for(const name of names){const target=path.join(root,name+'.json');if(!fs.existsSync(target))continue;if(fs.realpathSync(target)!==target||!fs.lstatSync(target).isFile())throw Error('目标路径不是预期的普通文件');const bytes=fs.readFileSync(target),value=JSON.parse(bytes.toString('utf8')),next=clearedDomain(value,name);planned.push({name,target,bytes,next});}
 const summary={applied:false,preserved:['cache','settings','unit','global','source code'],files:planned.map(p=>({name:p.name,path:p.target,beforeHash:hash(p.bytes)}))};
 if(!apply){console.log(JSON.stringify(summary,null,2));return;}
 const backup=path.resolve('.build/data-backup',new Date().toISOString().replace(/[:.]/g,'-'));fs.mkdirSync(backup,{recursive:true});
 for(const p of planned)fs.writeFileSync(path.join(backup,p.name+'.json'),p.bytes,{flag:'wx'});
 const committed=[];try{
  for(const p of planned){if(hash(fs.readFileSync(p.target))!==hash(p.bytes))throw Error('存储文件在清理前已变化，停止执行');const temp=p.target+'.erp-clean.tmp';let created=false;try{fs.writeFileSync(temp,JSON.stringify(p.next),{flag:'wx'});created=true;fs.renameSync(temp,p.target);created=false;committed.push(p);}finally{if(created&&fs.existsSync(temp))fs.unlinkSync(temp);}}
  for(const p of planned){const actual=JSON.parse(fs.readFileSync(p.target,'utf8'));if(JSON.stringify(actual)!==JSON.stringify(p.next))throw Error('清理后读取校验失败');}
 }catch(e){for(const p of committed)fs.writeFileSync(p.target,p.bytes);throw e;}
 summary.applied=true;summary.backup=backup;for(const p of summary.files)p.afterHash=hash(fs.readFileSync(p.path));fs.writeFileSync(path.join(backup,'receipt.json'),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary,null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{main();}catch(e){console.error(e.message);process.exitCode=1;}
