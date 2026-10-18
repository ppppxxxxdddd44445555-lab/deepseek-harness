import {localDate} from './dates.mjs';
export function validCalendarDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
export function dueCalendarEvents(business,today=localDate()){return (business.calendarEvents||[]).filter(e=>!e.completed&&e.remindDate&&e.remindDate<=today).sort((a,b)=>a.remindDate.localeCompare(b.remindDate)||a.title.localeCompare(b.title));}
export function applyCalendarEvent(s,op,{now,fail}){
 const events=s.calendarEvents||[];s.calendarEvents=events;
 const id=op.record?.id||op.id,old=events.find(e=>e.id===id);
 if(typeof id!=='string'||!id.trim()||id.length>256)fail('日历事项标识无效');
 const stamp=op.record?.updated??op.expectedUpdated;
 if(old&&stamp!=null&&stamp!==old.updated)fail('日历事项已变化，请刷新后重试','revision-conflict');
 if(op.action==='save'){
  const r=op.record;if(typeof r.title!=='string'||!r.title.trim()||r.title.length>120)fail('事项名称不能为空且不能超过120字');
  if(!validCalendarDate(r.date)||r.remindDate&&!validCalendarDate(r.remindDate))fail('请填写有效的事项日期和提醒日期');
  if(r.content!=null&&(typeof r.content!=='string'||r.content.length>4000))fail('事项内容不能超过4000字');
  const saved={id,title:r.title.trim(),content:r.content||'',date:r.date,remindDate:r.remindDate||'',completed:!!r.completed,created:old?.created||now,updated:now};
  if(old)events[events.indexOf(old)]=saved;else events.push(saved);
 }else if(op.action==='delete'){if(!old)fail('日历事项不存在');s.calendarEvents=events.filter(e=>e.id!==id);}
 else if(op.action==='complete'){if(!old)fail('日历事项不存在');if(typeof op.completed!=='boolean')fail('完成标记无效');old.completed=op.completed;old.updated=now;}
 else fail('日历操作无效');
}
