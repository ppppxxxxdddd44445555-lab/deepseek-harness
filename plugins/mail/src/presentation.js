const MailReact = require('react');
const MailPrimitives = require('@deepseek-ai/dsh-client-ui-primitives');
const h = MailReact.createElement;
const nativeMailIcons = {
  inbox: MailPrimitives.IconArchiveOutlineRegular, send: MailPrimitives.IconSendOutlineRegular,
  folder: MailPrimitives.IconFolderOpenOutlineRegular, trash: MailPrimitives.IconTrashOutlineRegular,
  edit: MailPrimitives.IconEditOutlineRegular, refresh: MailPrimitives.IconRefreshOutlineRegular,
  search: MailPrimitives.IconSearchOutlineRegular, plus: MailPrimitives.IconPlusOutlineRegular,
  close: MailPrimitives.IconCloseOutlineRegular, down: MailPrimitives.IconChevronDownOutlineRegular,
  more: MailPrimitives.IconEllipsisOutlineRegular, warning: MailPrimitives.IconWarningOutlineRegular,
  attachment: MailPrimitives.IconPaperclipOutlineRegular, file: MailPrimitives.IconDeliverDocRegular,
  shield: MailPrimitives.IconShieldOutlineRegular, star: MailPrimitives.IconSparkleRegular, reply: MailPrimitives.IconShareOutlineRegular,
  forward: MailPrimitives.IconShareOutlineRegular, back: MailPrimitives.IconChevronLeftOutlineRegular,
  accounts: MailPrimitives.IconPanelLeftOutlineRegular
};
/** Reuse the release envelope and host outline artwork at one consistent size. */
function mailIcon(name, size=16) {
  if (name === 'mail') return h('svg', {width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true},
    h('rect',{x:3,y:5,width:18,height:14,rx:2.5}),h('path',{d:'m3.5 7 8.5 6.5L20.5 7'}));
  return h(nativeMailIcons[name],{size,'aria-hidden':true});
}
/** Page actions remain available before the first account is connected. */
function MailHeader({t,syncing,lastSyncAt,hasAccounts,onAdd,onSync,onAccounts,accountsOpen,readerOpen,onBack}) {
  return h('header',{className:'om-topbar'},
    h('div',{className:'om-heading'},mailIcon('mail',26),h('div',null,h('h1',null,t('邮件')),h('p',null,t('店铺通知与客户往来，集中管理')))),
    h('div',{className:'om-header-actions'},
      h('button',{type:'button',className:'om-btn om-account-toggle','aria-expanded':accountsOpen,onClick:onAccounts},mailIcon('accounts'),t('切换邮箱')),
      readerOpen && h('button',{type:'button',className:'om-btn om-back',onClick:onBack},mailIcon('back'),t('返回邮件列表')),
      lastSyncAt && h('span',{className:'om-sync-state'},t('上次同步'),' ',fmtList(lastSyncAt)),
      h(MailPrimitives.Tooltip,{label:t('立即同步')},h('button',{type:'button',className:'om-btn om-refresh','aria-label':t('立即同步'),disabled:syncing||!hasAccounts,onClick:onSync},h('span',{className:syncing?'om-spinning':''},mailIcon('refresh',18)))),
      h('button',{type:'button',className:'om-btn om-primary om-add-mailbox',onClick:onAdd},mailIcon('plus'),t('添加邮箱'))));
}
/** Provider headings organize display only; all actions retain their owning account id. */
function MailAccountTree({accounts,stats,expanded,sel,t,onToggle,onSelect,onMenu,onFolderMenu}) {
  return h('div',{className:'om-account-tree'},
    h('div',{className:'om-account-count'},accounts.length,' ',t('个账号')),
    ...groupMailAccounts(accounts).map(group=>h('section',{key:group.provider,className:'om-provider-group','aria-label':group.provider},
      h('h3',null,group.provider),...group.accounts.map(account=>{
        const state = stats[account.id] || {folders:{}};
        const open = expanded[account.id] === true;
        const active = sel.acct === account.id;
        const status = t({ok:'正常',idle:'正常',syncing:'同步中',error:'同步失败',inactive:'未激活'}[account.status] || '正常');
        const children = [{id:'inbox',label:t('收件箱'),icon:'inbox',count:state.inboxUnread},
          {id:'sent',label:t('发件箱'),icon:'send',count:state.sentTotal}, {id:'trash',label:t('已删除'),icon:'trash'}];
        return h('div',{key:account.id,className:'om-account','data-provider':group.provider},
          h('div',{className:'om-account-row'+(active?' active':'')},
            h('button',{type:'button',className:'om-account-select',onClick:()=>onSelect({kind:'acct',acct:account.id,folder:'inbox'})},
              h('span',{className:'om-provider-mark','aria-hidden':true},group.provider === 'Outlook'?'O':group.provider === 'Gmail'?'G':mailIcon('mail')),
              h('span',{className:'om-account-meta'},h('span',{className:'om-name'},account.name||account.email),h('span',{className:'om-addr'},account.email)),
              state.inboxUnread>0 && h('span',{className:'om-badge'},state.inboxUnread)),
            h('button',{type:'button',className:'om-icon-btn om-disclosure','aria-expanded':open,'aria-label':t(open?'收起账号':'展开账号')+' '+account.email,onClick:()=>onToggle(account.id)},h('span',{className:open?'':'om-chevron-closed'},mailIcon('down',14))),
            h(MailPrimitives.Tooltip,{label:t('账号操作')},h('button',{type:'button',className:'om-icon-btn','aria-label':t('账号操作')+' '+account.email,onClick:event=>onMenu(event,account)},mailIcon('more')))),
          ['error','inactive','syncing'].includes(account.status) && h('p',{className:'om-account-status','data-status':account.status},status, account.error?' · '+account.error:''),
          open && h('div',{className:'om-account-folders'},...children.map(folder=>h('button',{key:folder.id,type:'button',className:'om-folder-row'+(active&&sel.folder===folder.id?' active':''),'aria-current':active&&sel.folder===folder.id?'page':undefined,onClick:()=>onSelect({kind:'acct',acct:account.id,folder:folder.id})},
            mailIcon(folder.icon),h('span',null,folder.label),folder.count>0&&h('span',{className:'om-cnt'},folder.count))),
            account.folders?.length>0 && h('div',{className:'om-smart-heading'},t('智能分类')),
            ...(account.folders||[]).map(folder=>h('div',{key:folder.id,className:'om-smart-row'},
              h('button',{type:'button',className:'om-folder-row'+(active&&sel.sf===folder.id?' active':''),onClick:()=>onSelect({kind:'smart',acct:account.id,sf:folder.id})},mailIcon('folder'),h('span',null,folder.name),state.folders?.[folder.id]?.unread>0&&h('span',{className:'om-cnt'},state.folders[folder.id].unread)),
              h('button',{type:'button',className:'om-icon-btn','aria-label':t('编辑规则')+' '+folder.name,onClick:event=>onFolderMenu(event,account,folder)},mailIcon('more',14))))));
      }))));
}
/** Name the current list without reading the current business platform. */
function selectionTitle(selection,accounts,t) {
  if(selection.kind==='all') return t(selection.folder==='sent'?'全部发件箱':'全部收件箱');
  if(selection.kind==='smart' && selection.sfName) return selection.sfName;
  const account=accounts.find(value=>value.id===selection.acct);
  if(selection.kind==='smart') return account?.folders?.find(folder=>folder.id===selection.sf)?.name||t('智能分类');
  return (account?.name||account?.email||'')+' · '+t({inbox:'收件箱',sent:'发件箱',trash:'已删除'}[selection.folder]||'收件箱');
}
/** Portal menus through the host so clipping, Escape and keyboard navigation share its behavior. */
function MailActionMenu({menu,onClose}) {
  return h(MailPrimitives.Menu,{open:true,portal:true,className:'om-menu-anchor',listClassName:'omail om-native-menu',side:'bottom',onClose,
    anchor:h('span',{'aria-hidden':true,style:{position:'fixed',left:menu.x,top:menu.y,width:1,height:1}}),
    items:menu.items.map((item,index)=>({id:String(index),label:h('span',{className:'om-menu-label'},item.icon,item.label),danger:item.danger})),
    onSelect:id=>{onClose();menu.items[Number(id)].fn();}});
}
