import React from './react-localized.jsx';
import {businessNavigation} from './routes.mjs';

const groups = businessNavigation();

/**
 * Business routes retain their module and warehouse scope when selected from the top navigation.
 * @param props Current route, navigation action and localized labels.
 * @returns The business navigation with native selection controls.
 */
export function BusinessNavigation({target,go,t}) {
  return <nav className="derp-business-nav" aria-label={t('ERP 主导航')}>
    <button type="button" data-nav="home" className={target.module==='home'?'active':''} aria-current={target.module==='home'?'page':undefined} onClick={()=>go({module:'home',route:'home'})}>{t('经营总览')}</button>
    {groups.map(group=>{
      const active=group.items.some(item=>item.target.module===target.module&&(!item.target.scope||item.target.scope===target.scope));
      if(group.items.length===1) return <button key={group.id} type="button" className={active?'active':''} aria-current={active?'page':undefined} onClick={()=>go(group.items[0].target)}>{t(group.title)}</button>;
      return <select key={group.id} aria-label={t(group.title)} aria-current={active?'page':undefined} className={active?'active':''} data-nav-group={group.id} value="" onChange={event=>{
        const item=group.items.find(entry=>entry.id===event.target.value);
        if(item)go(item.target);
      }}>
        <option value="" disabled>{t(group.title)}</option>
        {group.items.map(item=><option key={item.id} value={item.id}>{t(item.title)}</option>)}
      </select>;
    })}
  </nav>;
}
