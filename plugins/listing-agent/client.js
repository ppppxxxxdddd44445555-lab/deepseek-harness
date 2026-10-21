/* Listing Agent: the page and composer use the DSH-owned Session editor. */
window.__ModuleLoader__.load({
  id: '@local/dsh-listing-agent',
  factory(require) {
    const React = require('react');
    const { Tooltip } = require('@deepseek-ai/dsh-client-ui-primitives');
    const h = React.createElement;
    const NS = 'localListingAgent';
    const PANEL = 'listing-agent';
    const NODE = 'listing-agent-result';
    // LISTING_CSS_BEGIN
    const CSS = "/* All colors come from the installed DSH theme; selectors belong to this plugin. */\r\n.la-workspace,.la-hub,.la-resource-bar,.la-result{--la-bg:var(--dsw-alias-bg-base);--la-panel:var(--dsw-alias-bg-layer-1);--la-raised:var(--dsw-alias-bg-layer-2);--la-line:var(--dsw-alias-border-l1);--la-ink:var(--dsw-alias-label-primary);--la-muted:var(--dsw-alias-label-tertiary);--la-subtle:var(--dsw-alias-label-tertiary);color:var(--la-ink);font-family:var(--dsh-font-family-text-default);font-size:13px;line-height:1.6;box-sizing:border-box}\r\n.la-workspace *,.la-hub *,.la-resource-bar *,.la-result *{box-sizing:border-box}\r\n.la-workspace{height:100%;min-height:0;min-width:0;display:flex;flex-direction:column;background:var(--la-bg);padding-top:var(--dsh-frame-top-clearance,0px);container:listing-workbench / inline-size}\r\n.la-topbar{height:66px;min-height:66px;padding:0 36px;display:flex;align-items:center;justify-content:space-between;gap:20px}\r\n.la-heading{display:flex;align-items:center;gap:12px;font-size:13px}.la-heading strong{font-weight:500}\r\n.la-row{display:flex;align-items:center;gap:8px;min-width:0}.la-between{justify-content:space-between}\r\n.la-columns{flex:1;min-height:0;min-width:0;display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:20px;padding:24px 28px}\r\n.la-native{min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;position:relative}.la-native>*{min-height:0;flex:1}\r\n.la-materials{min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--la-line);border-radius:16px;background:var(--la-panel)}\r\n.la-material-head{min-height:54px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;gap:12px;border-bottom:1px solid var(--la-line)}.la-material-head strong{font-size:14px;font-weight:500}\r\n.la-button{appearance:none;border:1px solid var(--la-line);color:var(--la-ink);background:transparent;font:inherit;font-size:12px;line-height:1.4;min-height:32px;padding:7px 11px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;white-space:nowrap;transition:background-color .12s}\r\n.la-button:hover:not(:disabled){background:var(--la-raised)}.la-button:disabled{cursor:default;opacity:.45}.la-button.la-primary{background:var(--la-ink);color:var(--la-bg);border-color:transparent}.la-button.la-primary:hover:not(:disabled){background:var(--la-muted)}\r\n.la-workspace :is(button,input,textarea,select,a):focus-visible,.la-hub :is(button,input,textarea,select,a):focus-visible,.la-resource-bar :is(button,input,textarea,select,a):focus-visible,.la-result :is(button,input,textarea,select,a):focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:3px}\r\n.la-muted{color:var(--la-muted);font-size:12px}.la-workspace small,.la-hub small,.la-resource-bar small,.la-result small{font-size:11px}.la-workspace p,.la-hub p,.la-resource-bar p,.la-result p{margin:8px 0}\r\n.la-tabs{display:flex;gap:24px;min-height:48px;align-items:stretch;border-bottom:1px solid var(--la-line);padding:0 20px;flex-shrink:0;overflow-x:auto}\r\n.la-tabs>button{appearance:none;background:none;color:var(--la-muted);border:0;border-bottom:2px solid transparent;padding:10px 0;font:inherit;font-size:12px;white-space:nowrap;cursor:pointer}\r\n.la-tabs>button[aria-selected=true]{color:var(--la-ink);border-bottom-color:var(--la-ink)}\r\n.la-material-body{flex:1;overflow:auto;min-height:0;padding:18px 20px 24px;scrollbar-width:thin}\r\n.la-search{display:flex;gap:8px;margin:0 0 10px}.la-search input{min-width:0;flex:1}.la-search+.la-muted{font-size:11px;margin-bottom:18px}\r\n.la-field{display:flex;flex-direction:column;gap:7px;margin:0 0 16px;min-width:0}.la-field>span{font-size:12px;color:var(--la-muted)}\r\n.la-workspace :is(input,select,textarea),.la-hub :is(input,select,textarea),.la-resource-bar :is(input,select,textarea),.la-result :is(input,select,textarea){border:1px solid var(--la-line);border-radius:8px;background:transparent;color:var(--la-ink);font:inherit;padding:9px 11px;min-width:0;max-width:100%;line-height:1.8}\r\n.la-workspace :is(input,textarea)::placeholder,.la-hub :is(input,textarea)::placeholder,.la-resource-bar :is(input,textarea)::placeholder,.la-result :is(input,textarea)::placeholder{color:var(--la-subtle);opacity:1}\r\n.la-workspace select,.la-hub select,.la-resource-bar select,.la-result select{background-color:var(--la-panel)}.la-hub textarea,.la-result textarea{resize:vertical;width:100%}.la-workspace textarea{width:100%;resize:vertical}\r\n.la-product-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:12px;align-content:start}\r\n.la-product{border:1px solid var(--la-line);border-radius:12px;overflow:hidden;min-width:0;align-self:start;max-width:264px;background:var(--la-panel)}.la-product.la-chosen{border-color:var(--la-muted)}\r\n.la-product-image{height:auto;aspect-ratio:1.6;display:flex;align-items:center;justify-content:center;padding:0;background:var(--la-raised);color:var(--la-subtle)}.la-product-image>img{height:100%;width:100%;object-fit:contain;border-radius:5px}\r\n.la-product-info{padding:12px}.la-product-info h3{font-size:12px;font-weight:500;line-height:1.8;margin:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}\r\n.la-product-info .la-muted{font-size:10px;overflow-wrap:anywhere}.la-product-info>.la-button{width:100%;margin-top:12px}.la-product-info>small{display:block}\r\n.la-empty{min-height:210px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:var(--la-muted);gap:10px;padding:30px 10px}\r\n.la-pagination{margin-top:18px;flex-wrap:wrap}.la-pagination small{color:var(--la-subtle)}\r\n.la-selected{border-top:1px solid var(--la-line);padding:15px 20px;max-height:30%;overflow:auto;flex-shrink:0}.la-selected>strong{font-size:12px;font-weight:500}.la-selected>p{font-size:11px;color:var(--la-subtle)}\r\n.la-selected ul{list-style:none;padding:0;margin:10px 0 0}.la-selected li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 0;border-top:1px solid var(--la-line);font-size:12px}.la-selected li>div{min-width:0}.la-selected small{display:block;color:var(--la-subtle);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:300px}.la-selected .la-button{padding:5px;min-height:26px}\r\n.la-import{text-align:center;padding:28px 8px;color:var(--la-muted);font-size:12px}.la-import>svg{margin-bottom:8px}.la-file-button{display:inline-block;position:relative;overflow:hidden;margin:18px 0;padding:8px 18px;border:1px solid var(--la-line);border-radius:8px;color:var(--la-ink);cursor:pointer}.la-file-button>input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}\r\n.la-task-row{padding:16px 0;border-bottom:1px solid var(--la-line);display:flex;gap:12px;align-items:center;flex-wrap:wrap}.la-task-row>div{flex:1}.la-task-row strong{font-size:12px;font-weight:500}.la-task-row p{font-size:10px;margin:5px 0 0}.la-status{font-size:10px;padding:3px 8px;border:1px solid var(--la-line);border-radius:6px;white-space:nowrap;color:var(--la-muted)}\r\n.la-hub{width:100%;display:flex;flex-direction:column;gap:12px;padding:0;min-width:0}\r\n.la-intro{padding:4px 0 18px;flex:0 0 auto}.la-intro h1{margin:0;font-size:26px;font-weight:500;line-height:1.35}.la-intro p{margin:6px 0 0;color:var(--la-muted);font-size:12px}\r\n.la-cat-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;background:var(--la-panel);border:1px solid var(--la-line);border-radius:11px;padding:4px;flex-shrink:0}\r\n.la-cat-tabs>button{appearance:none;border:0;background:transparent;color:var(--la-muted);font:inherit;font-size:12px;line-height:1.5;padding:10px 6px;border-radius:7px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\r\n.la-cat-tabs>button[aria-selected=true]{background:var(--la-raised);color:var(--la-ink)}\r\n.la-pills{display:flex;gap:8px;flex-wrap:wrap}\r\n.la-pills>button{appearance:none;border:1px solid var(--la-line);background:transparent;color:var(--la-muted);font:inherit;font-size:11px;line-height:1.5;padding:6px 12px;border-radius:999px;cursor:pointer;white-space:nowrap}\r\n.la-pills>button[aria-pressed=true]{border-color:var(--la-muted);color:var(--la-ink);background:var(--la-panel)}\r\n.la-composer-card{border:1px solid var(--la-line);border-radius:16px 16px 0 0;border-bottom:0;background:var(--la-panel);padding:16px 16px 0;display:flex;flex-direction:column;gap:10px;min-width:0}\r\n.la-scenario-pill{border:1px solid var(--la-line);border-radius:6px;padding:3px 8px;font-size:11px;white-space:nowrap}\r\n.la-composer-status{font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\r\n.la-composer-header{border-bottom:1px solid var(--la-line);padding-bottom:10px}\r\n.la-task-entry{border-bottom:1px solid var(--la-line);min-width:0}\r\n.la-task-entry>.la-task-row{border-bottom:0}\r\n.la-task-result>.la-result{margin-top:0}\r\n.la-brief-form>.la-row:first-child{flex-wrap:wrap;gap:10px}\r\n.la-brief-form>.la-row:first-child>.la-row{flex-wrap:wrap}\r\n.la-callout{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px dashed var(--la-line);border-radius:10px;padding:18px 12px}\r\n.la-callout>div{min-width:0}.la-callout strong{font-size:12px;font-weight:500;display:block}.la-callout p{margin:3px 0 0;font-size:11px;color:var(--la-muted)}\r\n.la-resource-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 4px 2px;width:100%}\r\n.la-resource-bar>.la-button{font-size:11px;min-height:29px;padding:6px 10px;border-color:transparent;color:var(--la-muted)}\r\n.la-resource-bar>.la-button:hover:not(:disabled){background:var(--la-raised);color:var(--la-ink)}\r\n.la-resource-key{margin-left:auto;font-size:11px;color:var(--la-subtle)}\r\n.la-prefs-row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;width:100%}.la-prefs-row>.la-field{margin:0;min-width:120px;flex:1}.la-prefs-row select{padding:5px 8px;font-size:11px}\r\n.la-list-title{display:flex;align-items:center;gap:8px;margin:2px 0 12px;flex-wrap:wrap}.la-list-title strong{font-size:12px;font-weight:500}.la-list-help{margin-left:auto;font-size:11px;color:var(--la-subtle)}\r\n.la-asin-row{margin-top:8px}.la-asin-row>small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.la-asin-row>.la-button{padding:4px;min-height:24px;border:0;color:var(--la-muted);flex-shrink:0}\r\n.la-footnote{border-top:1px solid var(--la-line);margin:0 20px 14px;padding:12px 2px 0;font-size:11px;color:var(--la-subtle)}\r\n.la-draft-tag{font-size:10px;margin-left:auto}\r\n.la-brief-form{margin:12px 0 8px;padding:18px 20px;border:1px solid var(--la-line);background:var(--la-panel);border-radius:14px;max-height:min(56vh,620px);overflow:auto;scrollbar-width:thin}.la-brief-form>.la-row:first-child{margin-bottom:17px}.la-brief-form>.la-row:first-child>.la-button{padding:4px;min-height:26px;border:0}.la-brief-form strong{font-size:13px;font-weight:500}.la-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 12px}.la-brief-form>.la-row:last-child{flex-wrap:wrap;gap:12px}.la-brief-form>.la-row:last-child>.la-row{margin-left:auto}\r\n.la-notice{font-size:11px;color:var(--la-muted);overflow-wrap:anywhere;padding:4px 0}.la-notice.la-error{color:var(--dsw-alias-state-error-primary)}\r\n.la-result{border:1px solid var(--la-line);border-radius:15px;background:var(--la-panel);overflow:hidden;margin:18px 0 22px;min-width:0}\r\n.la-result-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:20px;border-bottom:1px solid var(--la-line)}.la-result-head h3{margin:0 0 3px;font-size:14px;font-weight:500}.la-result-head>.la-row{gap:12px}.la-result-head>.la-row>svg{box-sizing:content-box;padding:10px;border:1px solid var(--la-line);border-radius:10px;flex-shrink:0}.la-result>.la-notice,.la-result>p{padding:10px 20px}.la-result>.la-status{margin:0 20px}\r\n.la-result-picker{padding:16px 20px 0;margin:0}.la-result-body{padding:20px}.la-result-body>.la-row{margin:3px 0 10px;font-size:12px;color:var(--la-muted)}.la-result-body>.la-row>.la-button{padding:4px;min-height:25px;border:0;color:var(--la-muted);font-size:10px}.la-result-body>.la-field>span{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.la-result-body>.la-field textarea{font-size:13px;line-height:1.9;padding:14px}\r\n.la-result-footer{padding:15px 20px;border-top:1px solid var(--la-line);display:flex;align-items:center;gap:10px;flex-wrap:wrap}.la-result-footer>.la-row{flex-wrap:wrap}.la-result-footer>.la-notice{margin:0;flex-basis:100%}.la-download{color:var(--la-ink);font-size:11px;text-decoration:underline;text-underline-offset:3px}\r\n.la-version-select{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--la-muted)}.la-version-select select{padding:5px 8px;font-size:11px}\r\n.la-checks+.la-checks{margin-top:22px}.la-checks h4{font-size:12px;font-weight:500;margin:0 0 10px;color:var(--la-muted)}.la-checks ul{margin:0;padding-left:20px}.la-checks li{margin:8px 0;line-height:1.8;overflow-wrap:anywhere;font-size:12px}\r\n.la-mobile-tabs{display:none}\r\n.la-field-error{color:var(--dsw-alias-state-error-primary);font-size:11px}.la-field.la-invalid textarea,.la-field.la-invalid input{border-color:var(--dsw-alias-state-error-primary)}\r\n.la-mode-toggle{display:inline-flex;gap:4px}.la-mode-toggle>.la-button{min-height:24px;padding:3px 8px;font-size:10px;border-radius:6px}.la-mode-toggle>.la-button[aria-pressed=true]{background:var(--la-raised);border-color:var(--la-muted);color:var(--la-ink)}\r\n.la-batch-tools{flex-wrap:wrap;gap:8px;margin-bottom:4px}.la-file-button.la-inline{display:inline-flex;align-items:center;margin:0;padding:7px 12px;font-size:11px}\r\n.la-advanced{border:1px solid var(--la-line);border-radius:10px;margin:4px 0 16px;overflow:hidden}.la-advanced summary{cursor:pointer;padding:10px 12px;color:var(--la-muted);font-size:11px;list-style:none;background:transparent}.la-advanced summary::-webkit-details-marker{display:none}.la-advanced[open] summary{border-bottom:1px solid var(--la-line)}.la-advanced .la-form-grid{padding:12px 12px 2px}\r\n.la-chips{display:flex;flex-wrap:wrap;gap:6px}.la-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--la-line);border-radius:999px;padding:3px 10px;font-size:11px;max-width:100%}.la-chip>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.la-chip>button{border:0;background:none;color:var(--la-muted);cursor:pointer;padding:0;line-height:1;font-size:13px}\r\n.la-role-toggle{min-height:22px;padding:2px 8px;font-size:10px;border-radius:999px}.la-selected .la-row{gap:6px;flex-shrink:0}\r\n/* Adapt the embedded conversation through its public data attributes. */\r\n.la-native [data-conversation-content]{--dsh-composer-side-clearance:0px;--dsh-composer-card-max-width:100%;--dsh-composer-dock-inset:0px;--dsh-chat-content-width:100%}\r\n.la-native [data-composer-seat]{margin-top:auto;background:var(--la-bg);padding-top:18px}\r\n.la-native .ecw-home-shortcuts{display:none}\r\n.la-native[data-listing-empty=true] [data-composer-seat]{margin-top:auto;padding-top:0}\r\n.la-native[data-listing-empty=true] [data-composer-card]{min-height:clamp(220px,30dvh,340px)}\r\n.la-native[data-listing-empty=true] [data-conversation-scroll]{justify-content:flex-start}\r\n.la-native [data-composer-seat] :has(>[data-slot=\"conversation.input.dock\"]){--dsh-composer-stack-gap:0px;gap:0}\r\n.la-native [data-slot=\"conversation.input.dock\"]+div{padding-left:0;padding-right:0}\r\n.la-native [data-composer-card]{background:var(--la-panel);border:1px solid var(--la-line);border-top:0;border-radius:0 0 16px 16px;box-shadow:none;min-height:152px}\r\n.la-native [data-input-scroll]{flex:1;min-height:94px}\r\n.la-native [data-composer-dock]{width:100%;justify-content:flex-start;padding-top:8px}\r\n.la-native [data-composer-dock]>[data-slot=\"conversation.composer.dock\"]{flex:1;min-width:0}\r\n.la-native [data-composer-card] [contenteditable]{font-size:13px;line-height:1.8}\r\n.la-native [data-composer-card] [contenteditable]:empty:before{color:var(--la-subtle)}\r\n.la-workspace-link.la-button{padding:0;border:0;color:var(--la-muted);font-size:12px}\r\n.la-topbar{border-bottom:1px solid var(--la-line)}\r\n.la-topbar>.la-row>.la-button{border-color:transparent;color:var(--la-muted)}\r\n.la-material-head>.la-tabs{padding:0;gap:24px;min-height:54px;border:0;flex:1}\r\n.la-material-head>.la-button{min-height:28px;padding:5px;border-color:transparent;color:var(--la-muted)}\r\n.la-library-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;flex-wrap:wrap}\r\n.la-library-toolbar strong{font-size:12px;font-weight:500}\r\n.la-library-toolbar .la-button{font-size:11px;min-height:30px;background:var(--la-raised)}\r\n.la-search-tools{margin-bottom:14px;color:var(--la-muted);font-size:11px}\r\n.la-search-tools summary{display:flex;align-items:center;gap:6px;cursor:pointer;width:fit-content;list-style:none}\r\n.la-search-tools summary::-webkit-details-marker{display:none}\r\n.la-search-tools .la-search{margin-top:10px}\r\n.la-library-warning{padding:10px 12px;border:1px solid var(--la-line);border-radius:8px;background:var(--la-raised);color:var(--la-ink);margin-bottom:16px}\r\n.la-library-warning strong{font-size:12px;font-weight:500}\r\n.la-library-warning details{font-size:11px;color:var(--la-muted);overflow-wrap:anywhere}\r\n.la-library-warning summary{cursor:pointer;width:fit-content}\r\n.la-library-warning p{margin-bottom:0}\r\n.la-list-title{margin-bottom:20px}\r\n.la-list-title strong{font-size:11px}\r\n.la-cat-tabs>button{display:flex;align-items:center;justify-content:center;gap:6px}\r\n.la-pills>button{font-size:11px;padding:6px 10px}\r\n.la-hub .la-composer-card>.la-row:first-child{flex-wrap:wrap;row-gap:10px}\r\n.la-composer-card>.la-row:first-child>.la-row:last-child{margin-left:auto}\r\n.la-upload-button{display:inline-flex;align-items:center;justify-content:center;min-height:28px;width:28px;margin:0;padding:5px;border-color:transparent}\r\n.la-sr-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\r\n.la-resource-bar{padding:4px 0;gap:6px}\r\n.la-resource-key{font-size:10px}\r\n.la-brief-form{margin:0;padding:12px;max-height:min(38vh,420px);background:var(--la-bg);border-radius:10px}\r\n.la-materials>.la-footnote{flex-shrink:0;font-size:10px;margin:0 20px 14px;padding-top:12px}\r\n.la-materials>.la-selected{max-height:24%;font-size:11px}\r\n@media(hover:none){.la-button:hover:not(:disabled),.la-resource-bar>.la-button:hover:not(:disabled){background:transparent}}\r\n@container listing-workbench (max-width:1100px){.la-columns{gap:14px;padding:0 16px 14px 6px;grid-template-columns:minmax(320px,1fr) minmax(300px,.9fr)}.la-topbar{padding:0 18px}.la-material-head,.la-material-body,.la-selected{padding-left:15px;padding-right:15px}.la-product-grid{gap:9px}.la-product-image{height:auto;padding:0}.la-product-info{padding:10px}.la-tabs{gap:18px;padding:0 15px}.la-draft-tag{display:none}}\r\n@container listing-workbench (max-width:800px){.la-topbar{height:54px;min-height:54px;padding:0 16px}.la-topbar>.la-row>.la-button:first-child{display:none}.la-heading{font-size:14px}.la-columns{display:flex;padding:0 12px 12px;gap:0}.la-native,.la-materials{flex:1}.la-workspace[data-mobile-tab=conversation] .la-materials{display:none}.la-workspace[data-mobile-tab=materials] .la-native{display:none}.la-mobile-tabs{display:flex;gap:6px;padding:0 16px 12px}.la-mobile-tabs>.la-button{flex:1;border-color:transparent;color:var(--la-muted)}.la-mobile-tabs>.la-button[aria-pressed=true]{background:var(--la-panel);border-color:var(--la-line);color:var(--la-ink)}.la-materials{border-radius:14px}.la-material-body{padding-top:16px}.la-selected{max-height:32%}.la-product-image{height:auto}.la-result-body{padding:15px}.la-result-head{padding:15px}.la-result-footer{padding:13px 15px}.la-brief-form{padding:15px;max-height:50vh}.la-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 10px}.la-brief-form>.la-row:last-child>.la-row{width:100%;margin-left:0;justify-content:flex-end}.la-resource-bar{gap:6px}.la-cat-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}.la-intro{padding:14px 4px 2px}.la-intro h1{font-size:19px}}\r\n@container listing-workbench (max-width:430px){.la-heading{gap:6px}.la-workspace-link.la-button{font-size:10px}.la-product-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.la-callout{align-items:flex-start;flex-direction:column}.la-composer-status{white-space:normal}.la-resource-key{flex-basis:100%}.la-material-head>.la-tabs{gap:14px}.la-library-toolbar{gap:8px}.la-list-help{margin-left:0;flex-basis:100%}.la-product-image{height:auto}.la-product-info .la-button{font-size:11px}.la-product-info h3{font-size:11px}.la-result-head>.la-status{display:none}.la-result-head small{font-size:10px}.la-result-body>.la-field textarea{font-size:12px;padding:11px}.la-result-footer .la-button{padding:7px 8px;font-size:11px}.la-result>.la-tabs{gap:17px}.la-topbar .la-button{font-size:11px;padding:6px 9px}.la-resource-bar>.la-button{font-size:10px;padding:6px 8px}.la-composer-card{padding:10px 11px}}\r\n@media(prefers-reduced-motion:reduce){.la-button{transition:none}}\r\n";
    // LISTING_CSS_END

    function hasTaskMarker(draft) { return /```listing-task\b/.test(String(draft ?? '')); }
    function insertPreparedDraft({ actions, span, sessionId, currentSessionId, text, draft = '' }) {
      if (!sessionId || sessionId !== currentSessionId) return { ok: false, reason: 'session-changed' };
      if (hasTaskMarker(draft)) return { ok: false, reason: 'task-present' };
      if (!actions?.insertText || !span || !String(text).trim()) return { ok: false, reason: 'unavailable' };
      const insertion = { ...span, start: span.end, end: span.end };
      return actions.insertText(`\n\n${text}\n`, insertion) === true
        ? { ok: true } : { ok: false, reason: 'draft-changed' };
    }

    function createRpcClient(fetcher) {
      return async (action, args = {}, signal, method = 'listing-agent') => {
        signal?.throwIfAborted();
        const rpcId = crypto.randomUUID();
        const response = await fetcher(`api/${method}`, {
          method: 'POST', headers: { 'content-type': 'application/json' }, signal,
          body: JSON.stringify({ type: 'client-request', method, rpcId, payload: { action, args } }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const envelope = await response.json();
        signal?.throwIfAborted();
        if (envelope?.type !== 'server-response' || envelope.rpcId !== rpcId) throw new Error('RPC_RESPONSE_MISMATCH');
        if (envelope.result?.ok !== true) {
          const error = envelope.result?.error;
          throw new Error(typeof error === 'string' ? error : error?.message ?? error?.code ?? 'RPC_FAILED');
        }
        return envelope.result.value;
      };
    }

    function messageText(event) {
      const content = event.type === 'user/message' ? event.data?.content : event?.data?.message?.content;
      return typeof content === 'string' ? content : Array.isArray(content)
        ? content.filter(part => part.type === 'text').map(part => part.text ?? '').join('\n') : '';
    }

    function resultTaskId(event) {
      if (event.type !== 'assistant/message' || event.surfaceOp !== 'append') return null;
      const blocks = [...messageText(event).matchAll(/```(?:listing-result|json)\s*\n([\s\S]*?)```/g)];
      const candidates = blocks.flatMap(block => { try { const value = JSON.parse(block[1]); return value?.kind === 'listing-result' ? [value] : []; } catch { return []; } });
      if (candidates.length !== 1) return null;
      const value = candidates[0];
      return typeof value.taskId === 'string' && value.taskId && value.taskId.length <= 128 ? value.taskId : null;
    }

    function confirmedResult(record, assistantSeq) {
      return record?.task?.status === 'completed' && (assistantSeq === undefined || assistantSeq === record.task.assistantSeq)
        && Array.isArray(record.task.result?.items) && record.task.result.items.length
        ? record.task.result : null;
    }

    function addImportedProducts(existing, incoming, batchId = crypto.randomUUID()) {
      const fingerprint = product => JSON.stringify([product.name, product.brand ?? '', product.asin ?? '',
        product.features ?? [], product.keywords ?? [], product.source ?? '']);
      const seen = new Set(existing.filter(product => product.id.startsWith('import-')).map(fingerprint));
      const used = new Set(existing.map(product => product.id));
      const added = [];
      incoming.forEach((product, index) => {
        const facts = fingerprint(product);
        if (seen.has(facts)) return;
        seen.add(facts);
        let id = `import-${batchId}-${index + 1}`;
        while (used.has(id)) id += '-new';
        used.add(id);
        added.push({ ...product, id });
      });
      return [...existing, ...added];
    }

    // 竞品角色：只有 own 商品进入待写列表；reference 商品仅作为竞品参考传给任务。
    function ownProducts(state) { return (state.products ?? []).filter(product => (product.role ?? 'own') === 'own'); }

    function productsForTask(state, sessionId) {
      const own = ownProducts(state);
      if (own.length) return own;
      const source = String(state.fields?.product ?? '').trim();
      if (!source) return [];
      const lines = source.split('\n').map(line => line.trim()).filter(Boolean);
      const named = lines.find(line => /^(?:商品名称|产品名称|商品|产品|product(?: name)?)\s*[:：]/i.test(line));
      const brand = lines.find(line => /^(?:品牌|brand)\s*[:：]/i.test(line));
      const name = named ? named.replace(/^[^:：]+[:：]\s*/, '') : lines[0];
      return [{ id: `manual-${sessionId}`, name: name.slice(0, 500), brand: state.fields.brand || (brand ? brand.replace(/^[^:：]+[:：]\s*/, '') : ''),
        features: lines.filter(line => line !== (named ?? lines[0])), keywords: keywordsOf(state.fields.keywords), source: 'user-provided' }];
    }

    function referencesForTask(state) {
      return (state.products ?? []).filter(product => product.role === 'reference')
        .map(product => ({ name: product.name, brand: product.brand ?? '', ...(product.asin ? { asin: product.asin } : {}),
          features: product.features ?? [], keywords: product.keywords ?? [], source: product.source ?? '' }));
    }

    function keywordsOf(value) {
      return String(value ?? '').split(/[,，;；\n]/).map(item => item.trim()).filter(Boolean);
    }

    function mergeAttachments(list, incoming) {
      const rest = (list ?? []).filter(item => item.name !== incoming.name);
      return [...rest, incoming].slice(-10);
    }

    function asinListOf(raw) {
      const found = String(raw ?? '').toUpperCase().match(/\b[A-Z0-9]{10}\b/g) ?? [];
      return [...new Set(found.filter(code => /[A-Z]/.test(code) && /\d/.test(code)))];
    }

    // HTML 对齐的场景表单校验：产品资料必填、竞品 1–20 个、迁移原文必填、批量上限。
    function validateFormState(state, t) {
      const fields = state.fields ?? {};
      const own = ownProducts(state);
      const errors = {};
      const rows = String(fields.product ?? '').split('\n').filter(line => line.trim()).length;
      if (state.scenario === 'batch') {
        if (!rows && !own.length) errors.product = t('errProduct');
        else if (rows > (state.bootstrap?.config?.maxBatchItems ?? 50)) errors.product = t('errBatchMany');
      } else if (!String(fields.product ?? '').trim() && !own.length) errors.product = t('errProduct');
      if (state.scenario === 'reference') {
        const competitors = String(fields.competitors ?? '').trim();
        if (!competitors) errors.competitors = t('errCompetitors');
        else if ((fields.sourceMode ?? 'asin') !== 'text') {
          const asins = asinListOf(competitors);
          if (!asins.length) errors.competitors = t('errCompetitorsAsin');
          else if (asins.length > 20) errors.competitors = t('errCompetitorsMany');
        }
      }
      if (state.scenario === 'migrate' && !String(fields.original ?? '').trim()) errors.original = t('errOriginal');
      if (referencesForTask(state).length > 20) errors.competitors = t('errCompetitorsMany');
      return Object.keys(errors).length ? errors : null;
    }

    // 演示示例：按场景填入可修改的表单内容，明确标注为演示资料。
    const EXAMPLE_FIELDS = {
      product: '便携储能电源，带电量显示和多种输出接口，面向露营用户。容量与功率尚未确认，请勿补写。',
      batch: '便携储能电源 | 电量显示；多种接口\n折叠露营椅 | 折叠收纳；适合户外',
      competitorsAsin: 'B0GKJZ864R\nB0HJB69GJL',
      competitorsText: '参考商品强调功能参数，我的产品更希望突出使用场景。',
      original: 'Portable Power Station with LCD Display and Multiple Output Ports',
      questions: '是否方便携带？有哪些输出接口？如何查看剩余电量？',
      goal: '突出实际使用场景，减少重复表达。',
      brand: 'BLUETTI', keywords: 'portable power station, camping power',
      requirements: '表达清晰，突出便携性。不补写未经确认的容量、功率与兼容参数。',
    };
    function fillExampleFields(scenario, sourceMode) {
      const fields = { product: scenario === 'batch' ? EXAMPLE_FIELDS.batch : EXAMPLE_FIELDS.product,
        brand: EXAMPLE_FIELDS.brand, keywords: EXAMPLE_FIELDS.keywords, requirements: EXAMPLE_FIELDS.requirements };
      if (scenario === 'reference') {
        fields.sourceMode = sourceMode === 'text' ? 'text' : 'asin';
        fields.competitors = sourceMode === 'text' ? EXAMPLE_FIELDS.competitorsText : EXAMPLE_FIELDS.competitorsAsin;
      }
      if (scenario === 'migrate') fields.original = EXAMPLE_FIELDS.original;
      if (scenario === 'guide' || scenario === 'alexa') fields.questions = EXAMPLE_FIELDS.questions;
      if (scenario === 'diagnose') fields.goal = EXAMPLE_FIELDS.goal;
      return fields;
    }

    // 未发送工作稿的保存载荷：仅包含需要跨重启恢复的引导数据。
    function workbenchOf(state) {
      return { scenario: state.scenario ?? '', site: state.site ?? 'US', language: state.language ?? 'en-US',
        fields: { ...(state.fields ?? {}) },
        products: (state.products ?? []).map(product => ({ ...product, role: product.role === 'reference' ? 'reference' : 'own' })),
        attachments: (state.attachments ?? []).map(attachment => ({ name: String(attachment?.name ?? ''), text: String(attachment?.text ?? '') })) };
    }

    function restoreTaskMaterials(task, productId) {
      return { scenario: typeof task.scenario === 'object' ? task.scenario.id : task.scenario,
        site: task.site, language: task.language, formOpen: true, mobileTab: 'conversation', prepared: null,
        products: [...JSON.parse(JSON.stringify((task.products ?? []).filter(product => !productId || product.id === productId))),
          ...JSON.parse(JSON.stringify((task.references ?? []).map(reference => ({ ...reference, role: 'reference' }))))],
        attachments: JSON.parse(JSON.stringify(task.attachments ?? [])),
        fields: { ...(task.fields ?? {}) }, formErrors: {} };
    }

    function restoreDraftVersion(draft, version) {
      const found = draft?.versions?.find(value => value.version === version);
      return found ? JSON.parse(JSON.stringify(found.content)) : null;
    }

    // A completed result is revealed once; refreshes retain the user's selected view.
    function completedResultSelection(current, tasks) {
      if (current.resultDirty) return null;
      const previous = new Map((current.bootstrap?.tasks ?? []).map(task => [task.id, task]));
      const completed = (tasks ?? []).filter(task => task.status === 'completed'
        && (previous.get(task.id)?.status !== 'completed' || previous.get(task.id)?.completedSeq !== task.completedSeq));
      const latest = completed.reduce((selected, task) => !selected || task.completedSeq > selected.completedSeq ? task : selected, null);
      return latest ? { activeTaskId: latest.id, resultCollapsed: false, materialsTab: 'history', mobileTab: 'materials' } : null;
    }

    function createResultDefinition() {
      return {
        kind: NODE, target: 'chat',
        match(event) {
          return resultTaskId(event) ? { id: String(event.data.message.id), role: 'start' } : null;
        },
        start(_context, match) { return { taskId: resultTaskId(match.event), seq: match.event.seq }; },
        update(context) { return context.state; },
        buildViewNode(context) {
          if (!context.state?.taskId) return null;
          return {
            key: context.key, id: context.id, kind: NODE, target: 'chat', anchorSeq: context.state.seq,
            location: context.start.location, visibility: 'visible', data: { taskId: context.state.taskId, assistantSeq: context.state.seq },
          };
        },
      };
    }

    function productFromDetail(detail) {
      const source = detail.source && typeof detail.source === 'object' ? detail.source : {};
      const features = [detail.spec, detail.description, ...(detail.properties ?? []).map(p => `${p.key}: ${p.value}`)]
        .filter(value => typeof value === 'string' && value.trim()).map(value => value.trim());
      const sourceLabel = [source.provider, source.url, source.fetchedAt != null ? `fetchedAt=${source.fetchedAt}` : '',
        detail.updatedAt != null ? `updatedAt=${detail.updatedAt}` : ''].filter(Boolean).join('; ');
      return { id: detail.id, name: detail.name, brand: detail.brand ?? '', ...(detail.asin ? { asin: detail.asin } : {}),
        features, keywords: [], source: sourceLabel || 'product-library' };
    }

    function productFromQuery(record) {
      const value = key => record.fields[key]?.state === 'present' ? record.fields[key].value : undefined;
      if (typeof value('name') !== 'string') throw new Error('PRODUCT_NAME_UNAVAILABLE');
      const features = [value('material'), value('description')].filter(item => typeof item === 'string' && item);
      const dimensions = value('productDimensions'), unit = value('dimensionUnit');
      if (dimensions && typeof unit === 'string') features.push(`${dimensions.length} × ${dimensions.width} × ${dimensions.height} ${unit}`);
      return { id: record.ref.id, name: value('name'), brand: value('brand') ?? '', features, keywords: [],
        source: JSON.stringify({ ref: record.ref, unavailableFields: Object.entries(record.fields).filter(([,field]) => field.state !== 'present').map(([key]) => key) }) };
    }

    function sharedSourceLabel(source, t) {
      let value;
      try { value = JSON.parse(source); }
      catch (error) { return source; /* Legacy source descriptions are plain text. */ }
      return value?.ref?.dataset === 'product'
        ? `${t('sharedSource')} · ${value.ref.id} · ${String(value.ref.revision).slice(0, 8)}` : source;
    }

    function sharedData() {
      const service = runtime.ctx.get?.('localData');
      if (!service) throw new Error('DATA_SERVICE_UNAVAILABLE');
      return service;
    }

    const zh = {
      sharedSource: '共用商品资料', pageCount: '本页商品', title: 'Listing 创作', back: '返回对话', materials: '商品资料', conversation: '创作对话',
      workspace: '我的工作空间', libraryTab: '商品库', manageLibrary: '管理商品', guideTitle: '使用场景引导补充信息', guideHelp: '描述产品和购买问题，检查问答内容的完整性', hubTitle: 'Listing 智能创作中枢', hubSub: '从产品灵感到优质文案，让每一次上新更从容。',
      modeFree: '自由输入', modeGuide: '场景引导', statusEmpty: '补全产品信息，开始你的创作', statusReady: '资料已就绪',
      guideFill: '填写场景信息', freeHint: '自由输入：直接在下方输入框描述需求并发送；场景与站点设置仍会用于后续任务。',
      resourceLibrary: '商品库', prefs: '偏好', toolbox: '你的创作工具箱',
      listHelp: '选择商品，带入创作', count: '数量', asinCopy: '复制 ASIN',
      footnote: '商品读取自产品库，选中时加载完整详情；自有商品进入待写列表，竞品参考仅参与参考。',
      intro: '从商品事实出发，写出清楚、可信的 Listing。', form: '填写创作资料', nativeHint: '资料写入下方草稿后，由你确认发送。',
      category: '创作分类', scenario: '创作场景', site: '目标站点', language: '输出语言',
      brand: '品牌', keywords: '核心关键词', requirements: '补充要求',
      requirementsPlaceholder: '目标人群、使用场景、语气或需要解决的问题',
      competitorsAsin: '竞品 ASIN', competitorsText: '竞品参考内容',
      competitorsAsinHint: '粘贴 1–20 个 ASIN 或 Amazon 商品链接，仅作为参考。',
      competitorsTextHint: '粘贴竞品标题与卖点，帮助整理差异化方向。',
      competitorsAsinPlaceholder: '支持逗号、空格、换行分隔…', competitorsTextPlaceholder: '输入竞品的标题、描述或你观察到的特点…',
      asinMode: 'ASIN 引导', textMode: '文本输入',
      original: '原站点文案', originalPlaceholder: '粘贴需要迁移的标题与五点描述…',
      questions: '想验证的买家问题', questionsPlaceholder: '例如：是否方便携带？支持哪些设备？包装里有什么？',
      goal: '优化目标', goalPlaceholder: '例如：表达更清晰、突出使用场景、补全关键词。',
      advanced: '生成偏好与输出设置',
      prepare: '生成创作草稿', preparing: '正在整理资料…', insert: '插入原生草稿', inserted: '已写入草稿，请确认后发送。',
      changed: '原生草稿已变化，资料已保留；请确认后重新插入。', switched: '会话已切换，未写入其他会话。',
      noSession: '先选择工作区并打开会话，再填写创作资料。',
      errProduct: '请先填写产品资料，或引用自己的商品。', errCompetitors: '请填写竞品 ASIN 或竞品参考内容。',
      errCompetitorsAsin: '未识别到有效的 10 位 ASIN（需同时含字母与数字）。', errCompetitorsMany: '最多选择 20 个竞品。',
      errOriginal: '请粘贴原站点文案。', errBatchMany: '商品数量超过上限，请拆分后分批生成。',
      formInvalid: '请先补全必填的场景资料。',
      fillExample: '填入示例', clearForm: '一键清空', exampleFilled: '示例已填入（演示资料），可修改后使用。',
      fromLibrary: '从商品库填入', filledFrom: '已填入',
      attachUpload: '上传资料', template: '下载 CSV 模板', rowsRead: '已识别',
      attachments: '文本资料', roleOwn: '自有', roleReference: '竞品', roleToggle: '切换商品角色（自有 / 竞品参考）',
      cancel: '取消', close: '关闭', library: '我的产品库', imported: '批量导入', history: '任务记录', search: '搜索',
      searchPlaceholder: '商品名、ASIN 或 SKU', refresh: '刷新', choose: '引用商品', chosen: '已引用', remove: '移除',
      selected: '已引用商品', noSelected: '选择产品库商品，或填写新品资料。', emptyLibrary: '没有找到商品',
      libraryHelp: '从产品库读取真实资料；选中时加载完整详情。', unavailable: '产品库暂不可用', importHelp: '支持 CSV 和 TXT。CSV 每行一个商品；TXT 作为补充资料。',
      file: '选择文件', importOk: '资料已导入', importedCount: '新增', skippedCount: '跳过重复', discardEdits: '放弃修改，返回最新版本', latestRestored: '已返回最新保存版本', source: '来源', missingSource: '未提供来源', more: '下一页', previous: '上一页',
      errorDetails: '错误详情',
      loading: '正在读取…', retry: '重试', emptyHistory: '当前会话还没有创作任务', prepared: '待发送', running: '生成中', completed: '已完成',
      cancelled: '已中断', failed: '失败', invalid: '结果格式需补充', unknown: '待确认', result: 'Listing 创作结果',
      resultHelp: '基于本次真实会话结果，可编辑并保存为草稿。', resultMissing: '本回合没有可确认的结构化结果，请查看上方原生报告。',
      content: 'Listing 文案', keywordTab: '关键词', evidenceTab: '检查与依据', buyerQa: '买家问答', productTitle: '商品标题', productDescription: '商品描述', bullets: '五点描述',
      findings: '检查发现', evidence: '生成依据', missingFacts: '待补充事实', save: '保存草稿', saved: '草稿已保存', saving: '正在保存…',
      copy: '复制', copied: '已复制', exportTxt: '导出 TXT', exportCsv: '导出 CSV', download: '下载文件', conflict: '保存失败，当前编辑已保留',
      error: '操作未完成', batch: '批量商品', english: '英语', chinese: '中文', german: '德语', japanese: '日语',
      currentTask: '准备好的任务', update: '更新时间', notSubmitted: '尚未发送给模型', showDetails: '查看结果', hideDetails: '收起结果',
      taskPresent: '草稿中已有一个 Listing 任务，请先发送或移除该任务，再创建下一项。', restore: '恢复创作资料',
      restored: '已恢复创作资料。再次生成会创建新任务，已有结果仍保留。', retryProduct: '重新生成此商品',
      versions: '版本记录', version: '版本', restoredVersion: '旧版本已放入编辑区；保存后会新增一个版本。',
    };
    const en = {
      sharedSource: 'Shared product facts', pageCount: 'Products on this page',
      title: 'Listing studio', back: 'Back to conversation', materials: 'Product facts', conversation: 'Conversation',
      workspace: 'My workspace', libraryTab: 'Products', manageLibrary: 'Manage products', guideTitle: 'Complete your scenario brief', guideHelp: 'Describe the product and buyer questions to check the information you need.', hubTitle: 'Listing creation hub', hubSub: 'From product ideas to confident copy for every launch.',
      modeFree: 'Free input', modeGuide: 'Scenario guide', statusEmpty: 'Add product facts to start creating', statusReady: 'Brief ready',
      guideFill: 'Fill scenario brief', freeHint: 'Free input: describe the request in the box below and send; scenario and marketplace settings still apply to later tasks.',
      resourceLibrary: 'Product library', prefs: 'Preferences', toolbox: 'Your creation toolbox',
      listHelp: 'Select products to bring into creation', count: 'Count', asinCopy: 'Copy ASIN',
      footnote: 'Products come from the product library; selecting loads full details. Own products enter the write list; references only inform the brief.',
      intro: 'Write clear, credible listings from verified product facts.', form: 'Prepare product brief', nativeHint: 'Review the native draft before sending.',
      category: 'Category', scenario: 'Task type', site: 'Marketplace', language: 'Output language',
      brand: 'Brand', keywords: 'Core keywords', requirements: 'Additional requirements',
      requirementsPlaceholder: 'Audience, use cases, tone, or the problem to solve',
      competitorsAsin: 'Competitor ASINs', competitorsText: 'Competitor reference copy',
      competitorsAsinHint: 'Paste 1–20 ASINs or Amazon links; reference only.',
      competitorsTextHint: 'Paste competitor titles and bullets to shape differentiation.',
      competitorsAsinPlaceholder: 'Separate with commas, spaces, or new lines…', competitorsTextPlaceholder: 'Competitor titles, descriptions, or observed traits…',
      asinMode: 'ASIN mode', textMode: 'Text mode',
      original: 'Source-market listing', originalPlaceholder: 'Paste the title and bullets to migrate…',
      questions: 'Buyer questions to verify', questionsPlaceholder: 'E.g. Is it easy to carry? Which devices work? What is in the box?',
      goal: 'Optimization goal', goalPlaceholder: 'E.g. clearer copy, stronger use cases, fuller keywords.',
      advanced: 'Preferences and output settings',
      prepare: 'Prepare native draft', preparing: 'Preparing brief…', insert: 'Insert into native draft', inserted: 'Added to draft. Review and send when ready.',
      changed: 'The native draft changed. Your brief is retained; review and insert again.', switched: 'The Session changed. No other draft was edited.',
      noSession: 'Choose a workspace and open a Session before preparing a brief.',
      errProduct: 'Provide product facts or select your own product first.', errCompetitors: 'Enter competitor ASINs or reference copy.',
      errCompetitorsAsin: 'No valid 10-character ASIN found (letters and digits required).', errCompetitorsMany: 'Select at most 20 competitors.',
      errOriginal: 'Paste the source-market listing.', errBatchMany: 'Too many products; split the batch and retry.',
      formInvalid: 'Complete the required scenario fields first.',
      fillExample: 'Fill example', clearForm: 'Clear form', exampleFilled: 'Example filled (demo data); edit before use.',
      fromLibrary: 'Fill from library', filledFrom: 'Filled',
      attachUpload: 'Upload file', template: 'Download CSV template', rowsRead: 'Detected',
      attachments: 'Text materials', roleOwn: 'Own', roleReference: 'Ref', roleToggle: 'Toggle product role (own / reference)',
      cancel: 'Cancel', close: 'Close', library: 'My product library', imported: 'Import products', history: 'Task history', search: 'Search',
      searchPlaceholder: 'Product name, ASIN, or SKU', refresh: 'Refresh', choose: 'Use product', chosen: 'Selected', remove: 'Remove', selected: 'Referenced products',
      noSelected: 'Select a library product or enter a new product.', emptyLibrary: 'No products found', libraryHelp: 'Reads real library facts; selection loads full details.',
      unavailable: 'Product library unavailable', importHelp: 'CSV and TXT supported. Each CSV row is a product; TXT supplies additional facts.',
      file: 'Choose a file', importOk: 'Imported', importedCount: 'Added', skippedCount: 'Duplicates skipped', discardEdits: 'Discard edits and return to latest', latestRestored: 'Latest saved version restored', source: 'Source', missingSource: 'No source supplied', more: 'Next page', previous: 'Previous page',
      errorDetails: 'Error details',
      loading: 'Loading…', retry: 'Retry', emptyHistory: 'No listing tasks in this Session', prepared: 'Ready to send', running: 'Generating', completed: 'Completed',
      cancelled: 'Interrupted', failed: 'Failed', invalid: 'Result needs attention', unknown: 'Unconfirmed', result: 'Listing result',
      resultHelp: 'Based on this native Session. Edit and save as a draft.', resultMissing: 'This turn has no confirmed structured result. Read the native report above.',
      content: 'Listing copy', keywordTab: 'Keywords', evidenceTab: 'Checks and evidence', buyerQa: 'Buyer Q&A', productTitle: 'Product title', productDescription: 'Product description', bullets: 'Bullet points',
      findings: 'Findings', evidence: 'Evidence', missingFacts: 'Missing facts', save: 'Save draft', saved: 'Draft saved', saving: 'Saving…',
      copy: 'Copy', copied: 'Copied', exportTxt: 'Export TXT', exportCsv: 'Export CSV', download: 'Download file', conflict: 'Save failed. Your edits are retained.',
      error: 'Action failed', batch: 'Batch products', english: 'English', chinese: 'Chinese', german: 'German', japanese: 'Japanese',
      currentTask: 'Prepared task', update: 'Updated', notSubmitted: 'Not yet sent to the model', showDetails: 'View result', hideDetails: 'Collapse result',
      taskPresent: 'The draft already contains a Listing task. Send or remove it before preparing another.', restore: 'Restore product brief',
      restored: 'Brief restored. Generating again creates a new task and retains existing results.', retryProduct: 'Regenerate this product',
      versions: 'Version history', version: 'Version', restoredVersion: 'Previous version loaded for editing. Save to create a new version.',
    };

    let runtime;
    const stores = new Map();
    const workbenchTimers = new Map();
    // 未发送工作稿：状态更新后防抖保存，仅在载荷变化时写回 Host。
    function scheduleWorkbenchSave(key) {
      if (key === 'no-session') return;
      clearTimeout(workbenchTimers.get(key));
      workbenchTimers.set(key, setTimeout(() => {
        const store = stores.get(key);
        if (!store || !runtime) return;
        const snapshot = store.getSnapshot();
        if (!snapshot.workbenchApplied) return;
        const payload = workbenchOf(snapshot);
        const serialized = JSON.stringify(payload);
        if (serialized === store.lastSaved) return;
        store.lastSaved = serialized;
        runtime.call('workbench.save', { sessionId: key, workbench: payload }).catch(error => {
          store.lastSaved = undefined;
          if (runtime) store.update({ notice: `工作稿保存失败：${error.message}` }, { local: true });
        });
      }, 250));
    }
    function storeFor(sessionId) {
      const key = sessionId ?? 'no-session';
      if (!stores.has(key)) {
        let state = { loading: false, error: '', bootstrap: null, scenario: '', site: 'US', language: 'en-US', fields: {},
          products: [], attachments: [], formErrors: {}, workbenchApplied: false, formOpen: false, inputMode: 'guide', materialsTab: 'library', query: '', library: [], libraryTotal: 0, offset: 0,
          libraryLoading: false, libraryError: '', notice: '', prepared: null, mobileTab: 'conversation', activeTaskId: '', resultCollapsed: false, resultDirty: false };
        const listeners = new Set();
        stores.set(key, { getSnapshot: () => state, lastSaved: undefined, editingResults: new Set(),
          subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
          update(patch, options = {}) { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; for (const listener of listeners) listener(); if (!options.local) scheduleWorkbenchSave(key); },
          dispose() { listeners.clear(); clearTimeout(workbenchTimers.get(key)); workbenchTimers.delete(key); } });
      }
      return stores.get(key);
    }
    function useStore(sessionId) {
      const store = storeFor(sessionId);
      return [React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot), store];
    }
    function useTranslation(props) { return props.t ?? runtime.ctx.locale.bind(NS); }
    function useLifetime(key) {
      const controller = React.useMemo(() => new AbortController(), [key]);
      React.useEffect(() => () => controller.abort(), [controller]);
      return controller.signal;
    }
    function Icon({ name = 'box', size = 18 }) {
      const paths = { box: 'm12 3 9 5v8l-9 5-9-5V8l9-5Zm-9 5 9 5 9-5M12 13v8M7.5 5.5l9 5',
        edit: 'm4 17-1 4 4-1L20 7l-3-3L4 17ZM15 6l3 3', arrow: 'm15 5-7 7 7 7', plus: 'M12 5v14M5 12h14',
        check: 'm5 12 4 4L19 6', copy: 'M9 9h11v12H9V9ZM5 16H3V3h12v2', close: 'm6 6 12 12M18 6 6 18',
        search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5', file: 'M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6M9 16h6',
        refresh: 'M20 8a8 8 0 1 0 0 8M20 3v5h-5', history: 'M12 8v5l3 2M4 6a9 9 0 1 1-1 10M3 3v5h5',
        settings: 'M4 7h9M17 7h3M13 5v4M4 17h3M11 17h9M7 15v4M15 12a2 2 0 1 0 0-.01M7 9a2 2 0 1 0 0-.01' };
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: paths[name] ?? paths.box }));
    }
    function Button({ children, icon, primary, className = '', ...props }) {
      return h('button', { type: 'button', className: `la-button ${primary ? 'la-primary' : ''} ${className}`, ...props }, icon ? h(Icon, { name: icon, size: 15 }) : null, children);
    }
    function Notice({ children, error = false }) { return children ? h('p', { className: `la-notice ${error ? 'la-error' : ''}`, role: error ? 'alert' : 'status' }, children) : null; }
    function Field({ label, value, onChange, multiline = false, placeholder = '', rows = 3, hint = '', error = '' }) {
      return h('label', { className: `la-field ${error ? 'la-invalid' : ''}` }, h('span', null, label),
        h(multiline ? 'textarea' : 'input', {
          value: value ?? '', onChange: event => onChange(event.target.value), placeholder, ...(multiline ? { rows } : {}),
        }),
        hint ? h('small', { className: 'la-muted' }, hint) : null,
        error ? h('small', { className: 'la-field-error', role: 'alert' }, error) : null);
    }
    function ScopeRoot(props) { return props.renderSlot('listing.agent.workspace', {}); }

    function useBootstrap(props, store) {
      const projection = props.useProjection?.('localListingAgent');
      const openState = props.useSession(snapshot => snapshot?.openState);
      React.useEffect(() => {
        if (!props.sessionId) return;
        const controller = new AbortController();
        store.update({ loading: true, error: '' }, { local: true });
        runtime.call('bootstrap', { sessionId: props.sessionId }, controller.signal).then(value => {
          if (controller.signal.aborted) return;
          store.update(current => {
            const refreshed = value.tasks?.find(task => task.id === (current.prepared?.task?.id ?? current.prepared?.task?.taskId));
            const base = { ...completedResultSelection(current, value.tasks), bootstrap: value, loading: false,
              scenario: current.scenario || value.scenarios?.[0]?.id || '',
              site: current.bootstrap ? current.site : value.preferences?.site ?? 'US', language: current.bootstrap ? current.language : value.preferences?.language ?? 'en-US',
              prepared: refreshed && refreshed.status !== 'prepared' ? null : current.prepared };
            // 首次加载应用已保存的未发送工作稿；之后的刷新保留用户当前输入。
            if (current.workbenchApplied) return base;
            const workbench = value.workbench;
            return { ...base, workbenchApplied: true,
              scenario: workbench?.scenario || base.scenario, site: workbench?.site || base.site, language: workbench?.language || base.language,
              fields: workbench?.fields ?? {}, products: workbench?.products ?? [], attachments: workbench?.attachments ?? [] };
          });
        }).catch(error => { if (!controller.signal.aborted) store.update({ loading: false, error: error.message }, { local: true }); });
        return () => controller.abort();
      }, [props.sessionId, openState, projection?.revision]);
    }

    function Workspace(props) {
      const t = useTranslation(props), [state, store] = useStore(props.sessionId);
      const session = props.useSession(snapshot => snapshot);
      const conversation = props.useConversation(snapshot => snapshot);
      useBootstrap(props, store);
      const blank = !session || !(conversation?.activeTargets?.size > 0 || !session.blank && !session.awaitingFirstTurn || session.running || session.promptAttempted);
      const summaryBlank = props.useSessions(snapshot => props.sessionId ? snapshot.byId[props.sessionId]?.blank : undefined);
      const settling = Boolean(props.sessionId && blank && session?.openState === 'loading' && summaryBlank !== true);
      // The native hero only owns workspace picking before any Session exists; the hub intro replaces it afterwards.
      const hero = !props.sessionId;
      const intro = Boolean(props.sessionId) && blank && !settling;
      return h('section', { className: 'la-workspace', 'data-listing-agent': 'workspace', 'data-mobile-tab': state.mobileTab },
        h('header', { className: 'la-topbar' }, h('div', { className: 'la-heading' }, h(Button, { className: 'la-workspace-link', onClick: () => runtime.ctx.layout.selectPanel(null) }, t('workspace')), h('span', { className: 'la-muted', 'aria-hidden': true }, '›'), h('strong', null, t('title')))),
        h('nav', { className: 'la-mobile-tabs', 'aria-label': t('title') }, ...['conversation', 'materials'].map(tab =>
          h(Button, { key: tab, 'aria-pressed': state.mobileTab === tab, onClick: () => store.update({ mobileTab: tab }) }, t(tab)))),
        h('div', { className: 'la-columns' },
          h('div', { className: 'la-native', 'data-listing-native': true, 'data-listing-empty': blank && !settling },
            intro ? h('div', { className: 'la-intro' }, h('h1', null, t('hubTitle')), h('p', null, t('hubSub'))) : null,
            props.renderFactorySlot('conversation.content', {
              variant: 'embedded', phase: settling ? 'settling' : hero ? 'hero' : 'active', hero,
            })),
          h(Materials, { ...props })),
        h(Notice, { error: true }, state.error));
    }

    function PanelDraftTools(props) {
      const active = props.usePanelInfo(info => info.activePanelId === PANEL);
      return active ? h(DraftTools, props) : null;
    }

    function DraftTools(props) {
      const t = useTranslation(props), [state, store] = useStore(props.sessionId);
      const lifetime = useLifetime(props.sessionId);
      const nativeDraft = props.useInput(snapshot => snapshot?.draft ?? '');
      const nativeRef = React.useRef(nativeDraft); nativeRef.current = nativeDraft;
      const current = React.useRef(props.sessionId);
      current.current = props.sessionId;
      React.useEffect(() => { current.current = props.sessionId; return () => { current.current = undefined; }; }, [props.sessionId]);
      useBootstrap(props, store);
      const [busy, setBusy] = React.useState(false);
      const scenarios = state.bootstrap?.scenarios ?? [];
      const categories = state.bootstrap?.categories ?? [];
      const scenario = scenarios.find(item => item.id === state.scenario);
      const form = scenario?.form ?? {};
      const sourceMode = (state.fields.sourceMode ?? 'asin') === 'text' ? 'text' : 'asin';
      const batchRows = String(state.fields.product ?? '').split('\n').filter(line => line.trim()).length;
      const own = ownProducts(state);
      const insert = prepared => {
        const outcome = insertPreparedDraft({ actions: props.inputActions, span: props.inputActions.captureInsertion(),
          sessionId: props.sessionId, currentSessionId: current.current, text: prepared.brief, draft: nativeRef.current });
        store.update({ prepared: outcome.ok ? null : prepared, notice: t(outcome.ok ? 'inserted' : outcome.reason === 'session-changed' ? 'switched' : outcome.reason === 'task-present' ? 'taskPresent' : 'changed'), formOpen: !outcome.ok });
      };
      const prepare = async () => {
        if (!props.sessionId) { store.update({ notice: t('noSession') }); return; }
        if (hasTaskMarker(nativeRef.current)) { store.update({ notice: t('taskPresent') }); return; }
        const formErrors = validateFormState(state, t);
        if (formErrors) { store.update({ formErrors, notice: t('formInvalid') }); return; }
        const products = productsForTask(state, props.sessionId);
        if (!products.length) { store.update({ formErrors: { product: t('errProduct') }, notice: t('formInvalid') }); return; }
        const span = props.inputActions.captureInsertion(), origin = props.sessionId;
        setBusy(true);
        try {
          const result = await runtime.call('task.create', { sessionId: origin, scenario: state.scenario, site: state.site, language: state.language,
            fields: state.fields, prompt: state.fields.requirements ?? '', products,
            references: referencesForTask(state), attachments: state.attachments ?? [] }, lifetime);
          store.update({ formErrors: {} });
          const outcome = insertPreparedDraft({ actions: props.inputActions, span, sessionId: origin, currentSessionId: current.current, text: result.brief, draft: nativeRef.current });
          store.update(s => ({ prepared: outcome.ok ? null : result, notice: t(outcome.ok ? 'inserted' : outcome.reason === 'session-changed' ? 'switched' : outcome.reason === 'task-present' ? 'taskPresent' : 'changed'), formOpen: !outcome.ok,
            bootstrap: s.bootstrap ? { ...s.bootstrap, tasks: [result.task, ...s.bootstrap.tasks.filter(task => task.id !== result.task.id)] } : s.bootstrap }));
        } catch (error) { store.update({ notice: `${t('error')}: ${error.message}` }); }
        finally { if (current.current === origin) setBusy(false); }
      };
      const setField = (name, value) => store.update(s => ({ fields: { ...s.fields, [name]: value }, formErrors: { ...s.formErrors, [name]: undefined } }));
      const selectCategory = id => {
        const modes = categories.find(item => item.id === id)?.modes ?? [];
        store.update(modes.length && !modes.includes(state.scenario) ? { scenario: modes[0], fields: {}, formErrors: {} } : { formErrors: {} });
      };
      const fillExample = () => store.update(s => ({ fields: fillExampleFields(s.scenario, s.fields.sourceMode), formErrors: {}, notice: t('exampleFilled') }));
      const clearForm = () => store.update({ fields: {}, formErrors: {}, prepared: null, notice: '' });
      const fillFromProduct = () => {
        const product = own[0];
        if (!product) { store.update({ notice: t('noSelected') }); return; }
        const summary = [product.name, `品牌：${product.brand || '待补充'}`, `卖点：${(product.features ?? []).join('；')}`].join('\n');
        store.update(s => ({ fields: { ...s.fields, product: summary, brand: product.brand || s.fields.brand, keywords: (product.keywords ?? []).join(', ') },
          notice: `${t('filledFrom')}: ${product.name}` }));
      };
      const formUpload = async event => {
        const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
        const limit = state.bootstrap?.config?.maxImportBytes ?? 2097152;
        if (file.size > limit) { store.update({ notice: `${t('error')}: FILE_TOO_LARGE` }); return; }
        try {
          const value = await runtime.call('import', { filename: file.name, text: await file.text() }, lifetime);
          if (value.type === 'csv' && value.products?.length) {
            const rows = value.products.map(product => `${product.name} | ${(product.features ?? []).join('；')}`).join('\n');
            store.update(s => ({ fields: { ...s.fields, product: rows }, formErrors: {}, notice: `${t('importOk')}: ${file.name}（${value.products.length}）` }));
          } else {
            store.update(s => ({ fields: { ...s.fields, product: (value.text ?? '').slice(0, 30000) }, formErrors: {}, notice: `${t('importOk')}: ${file.name}` }));
          }
        } catch (error) { store.update({ notice: `${t('error')}: ${error.message}` }); }
      };
      const downloadTemplate = () => {
        const csv = '﻿name,brand,features,keywords\r\n便携储能电源,示例品牌,电量显示；多种接口,"portable power station,camping"\r\n折叠露营椅,示例品牌,折叠收纳；适合户外,"camping chair,folding chair"';
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a'); link.href = url; link.download = 'listing-products-template.csv'; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
      const savePreference = preferenceSaver(props, store, lifetime, t);
      const currentCategory = scenario?.category ?? categories[0]?.id ?? '';
      const scenarioOptions = categories.find(item => item.id === currentCategory)?.modes ?? scenarios.map(item => item.id);
      const guideMode = state.inputMode !== 'free';
      const ready = Boolean(own.length || String(state.fields.product ?? '').trim() || state.attachments.length);
      const status = state.prepared ? t('notSubmitted') : ready ? t('statusReady') : t('statusEmpty');
      return h('div', { className: 'la-hub', 'data-listing-agent': 'dock' },
        categories.length ? h('div', { className: 'la-cat-tabs', role: 'tablist', 'aria-label': t('category') }, ...categories.map((item, index) =>
          h('button', { type: 'button', key: item.id, role: 'tab', 'aria-selected': item.id === currentCategory, onClick: () => selectCategory(item.id) }, h(Icon, { name: ['edit', 'settings', 'check', 'box'][index], size: 14 }), item.name))) : null,
        scenarioOptions.length ? h('div', { className: 'la-pills', 'aria-label': t('scenario') }, ...scenarioOptions.map(id =>
          h('button', { type: 'button', key: id, 'aria-pressed': state.scenario === id, onClick: () => store.update({ scenario: id, fields: {}, formErrors: {} }) },
            scenarios.find(item => item.id === id)?.name ?? id))) : null,
        h('section', { className: 'la-composer-card', 'aria-label': t('form') },
          h('div', { className: 'la-row la-between la-composer-header' },
            h('div', { className: 'la-row' }, h('span', { className: 'la-scenario-pill' }, scenario?.name ?? t('scenario')),
              h('span', { className: 'la-muted la-composer-status' }, status)),
            h('div', { className: 'la-row' },
              h('label', { className: 'la-file-button la-upload-button', title: t('attachUpload') }, h(Icon, { name: 'file', size: 15 }), h('span', { className: 'la-sr-only' }, t('attachUpload')),
                h('input', { type: 'file', accept: '.csv,.txt,text/csv,text/plain', onChange: formUpload, disabled: !props.sessionId })),
              h('div', { className: 'la-mode-toggle', 'aria-label': t('modeGuide') },
                h(Tooltip, { label: t('freeHint'), side: 'top', portal: true },
                  h('button', { type: 'button', className: 'la-button', 'aria-pressed': !guideMode, onClick: () => store.update({ inputMode: 'free' }) }, t('modeFree'))),
                h(Button, { 'aria-pressed': guideMode, onClick: () => store.update({ inputMode: 'guide' }) }, t('modeGuide'))))),
          state.products.length || state.attachments.length ? h('div', { className: 'la-chips' },
            ...state.products.map((product, index) => h('span', { key: `product-${product.id ?? index}`, className: 'la-chip' },
              h('span', null, `${product.name}${product.role === 'reference' ? ` · ${t('roleReference')}` : ''}`),
              h('button', { type: 'button', 'aria-label': `${t('remove')} ${product.name}`,
                onClick: () => store.update(s => ({ products: s.products.filter((_, i) => i !== index) })) }, '×'))),
            ...state.attachments.map((attachment, index) => h('span', { key: `attachment-${attachment.name}-${index}`, className: 'la-chip' },
              h('span', null, attachment.name),
              h('button', { type: 'button', 'aria-label': `${t('remove')} ${attachment.name}`,
                onClick: () => store.update(s => ({ attachments: s.attachments.filter((_, i) => i !== index) })) }, '×')))) : null,
          guideMode ? (state.formOpen ? h('div', { className: 'la-brief-form' },
            h('div', { className: 'la-row la-between' }, h('strong', null, t('form')),
              h('div', { className: 'la-row' },
                h(Button, { disabled: busy, onClick: fillExample }, t('fillExample')),
                h(Button, { disabled: busy, onClick: clearForm }, t('clearForm')),
                own.length ? h(Button, { onClick: fillFromProduct }, t('fromLibrary')) : null,
                h(Button, { 'aria-label': t('close'), icon: 'close', onClick: () => store.update({ formOpen: false }) }))),
            form.product ? Field({ label: form.product.label, multiline: true, rows: form.product.rows ?? 3,
              hint: form.product.description, placeholder: form.product.placeholder,
              value: state.fields.product, onChange: value => setField('product', value), error: state.formErrors?.product }) : null,
          form.competitors ? h('div', { className: `la-field ${state.formErrors?.competitors ? 'la-invalid' : ''}` },
            h('div', { className: 'la-row la-between' }, h('span', null, sourceMode === 'text' ? t('competitorsText') : t('competitorsAsin')),
              h('div', { className: 'la-mode-toggle' },
                h(Button, { 'aria-pressed': sourceMode === 'asin', onClick: () => store.update(s => ({ fields: { ...s.fields, sourceMode: 'asin' } })) }, t('asinMode')),
                h(Button, { 'aria-pressed': sourceMode === 'text', onClick: () => store.update(s => ({ fields: { ...s.fields, sourceMode: 'text' } })) }, t('textMode')))),
            h('textarea', { rows: 3, value: state.fields.competitors ?? '', onChange: event => setField('competitors', event.target.value),
              placeholder: sourceMode === 'text' ? t('competitorsTextPlaceholder') : t('competitorsAsinPlaceholder') }),
            h('small', { className: 'la-muted' }, sourceMode === 'text' ? t('competitorsTextHint') : t('competitorsAsinHint')),
            state.formErrors?.competitors ? h('small', { className: 'la-field-error', role: 'alert' }, state.formErrors.competitors) : null) : null,
          form.original ? Field({ label: t('original'), multiline: true, rows: 3, placeholder: t('originalPlaceholder'),
            value: state.fields.original, onChange: value => setField('original', value), error: state.formErrors?.original }) : null,
          form.questions ? Field({ label: t('questions'), multiline: true, rows: 2, placeholder: t('questionsPlaceholder'),
            value: state.fields.questions, onChange: value => setField('questions', value) }) : null,
          form.goal ? Field({ label: t('goal'), multiline: true, rows: 2, placeholder: t('goalPlaceholder'),
            value: state.fields.goal, onChange: value => setField('goal', value) }) : null,
          form.batch ? h('div', { className: 'la-row la-batch-tools' },
            h('label', { className: 'la-file-button la-inline' }, t('attachUpload'), h('input', { type: 'file', accept: '.csv,.txt,text/csv,text/plain', onChange: formUpload, disabled: !props.sessionId })),
            h(Button, { onClick: downloadTemplate }, t('template')),
            batchRows ? h('small', { className: 'la-muted' }, `${t('rowsRead')}: ${batchRows}`) : null) : null,
          h('details', { className: 'la-advanced' }, h('summary', null, t('advanced')),
            h('div', { className: 'la-form-grid' },
              h(Field, { label: t('brand'), value: state.fields.brand, onChange: value => setField('brand', value) }),
              h(Field, { label: t('keywords'), value: state.fields.keywords, onChange: value => setField('keywords', value) }),
              h('label', { className: 'la-field' }, h('span', null, t('site')), h('select', { value: state.site, onChange: e => savePreference({ site: e.target.value }) },
                ...['US', 'CA', 'UK', 'DE', 'FR', 'IT', 'ES', 'JP', 'AU'].map(site => h('option', { key: site }, site)))),
              h('label', { className: 'la-field' }, h('span', null, t('language')), h('select', { value: state.language, onChange: e => savePreference({ language: e.target.value }) },
                ...[['en-US', 'english'], ['zh-CN', 'chinese'], ['de-DE', 'german'], ['ja-JP', 'japanese']].map(([value, key]) => h('option', { key: value, value }, t(key))))))),
          h(Field, { multiline: true, label: t('requirements'), placeholder: t('requirementsPlaceholder'), value: state.fields.requirements, onChange: value => setField('requirements', value) }),
          h('div', { className: 'la-row la-between' }, h('small', { className: 'la-muted' }, t('nativeHint')),
            h('div', { className: 'la-row' }, state.prepared ? h(Button, { onClick: () => insert(state.prepared), disabled: busy }, t('insert')) : null,
              h(Button, { primary: true, disabled: busy || state.loading || !state.scenario, onClick: prepare }, t(busy ? 'preparing' : 'prepare')))))
            : h('div', { className: 'la-callout' },
                h('div', null, h('strong', null, t('guideTitle')), h('p', null, scenario?.description ?? t('guideHelp'))),
                h(Button, { primary: true, icon: 'plus', onClick: () => store.update({ formOpen: true }) }, t('guideFill'))))
            : null,
          state.prepared && !state.formOpen ? h('div', { className: 'la-row la-between' },
            h('small', { className: 'la-muted' }, t('notSubmitted')),
            h(Button, { onClick: () => insert(state.prepared), disabled: busy }, t('insert'))) : null,
          h(Notice, null, state.notice)));
    }

    function preferenceSaver(props, store, lifetime, t) {
      return patch => {
        store.update(patch);
        const value = store.getSnapshot();
        const preferences = { site: value.site, language: value.language };
        store.preferenceFlight = (store.preferenceFlight ?? Promise.resolve()).catch(() => {}).then(() =>
          runtime.call('preferences.save', { sessionId: props.sessionId, preferences }, lifetime)
        ).catch(error => { if (!lifetime.aborted) store.update({ notice: `${t('error')}: ${error.message}` }); });
      };
    }

    async function copyText(text, store, t) {
      try { await navigator.clipboard.writeText(text); store.update({ notice: t('copied') }, { local: true }); }
      catch (error) { store.update({ notice: `${t('error')}: ${error.message}` }, { local: true }); }
    }

    function PanelResourceBar(props) {
      const active = props.usePanelInfo(info => info.activePanelId === PANEL);
      return active ? h(ResourceBar, props) : null;
    }

    // Toolbox row below the native composer: only entries with real behavior ship.
    function ResourceBar(props) {
      const t = useTranslation(props), [state, store] = useStore(props.sessionId);
      const lifetime = useLifetime(props.sessionId);
      const [open, setOpen] = React.useState(false);
      const savePreference = preferenceSaver(props, store, lifetime, t);
      return h('div', { className: 'la-resource-bar', 'data-listing-agent': 'resources' },
        h(Button, { icon: 'box', onClick: () => runtime.ctx.layout.selectPanel(PANEL) }, t('resourceLibrary')),
        h(Button, { icon: 'settings', 'aria-expanded': open, onClick: () => setOpen(value => !value) }, t('prefs')),
        h(Button, { 'aria-expanded': open, 'aria-label': `${t('site')}: ${state.site}; ${t('language')}: ${state.language}`, onClick: () => setOpen(value => !value) }, `${state.site} · ${t({ 'en-US': 'english', 'zh-CN': 'chinese', 'de-DE': 'german', 'ja-JP': 'japanese' }[state.language] ?? state.language)}`),
        h('span', { className: 'la-muted la-resource-key' }, t('toolbox')),
        open ? h('div', { className: 'la-prefs-row' },
          h('label', { className: 'la-field' }, h('span', null, t('site')), h('select', { value: state.site, onChange: event => savePreference({ site: event.target.value }) },
            ...['US', 'CA', 'UK', 'DE', 'FR', 'IT', 'ES', 'JP', 'AU'].map(site => h('option', { key: site }, site)))),
          h('label', { className: 'la-field' }, h('span', null, t('language')), h('select', { value: state.language, onChange: event => savePreference({ language: event.target.value }) },
            ...[['en-US', 'english'], ['zh-CN', 'chinese'], ['de-DE', 'german'], ['ja-JP', 'japanese']].map(([value, key]) => h('option', { key: value, value }, t(key)))))) : null);
    }

    function Materials(props) {
      const t = useTranslation(props), [state, store] = useStore(props.sessionId);
      const lifetime = useLifetime(props.sessionId);
      const [selecting, setSelecting] = React.useState('');
      const scope = React.useRef(props.sessionId); scope.current = props.sessionId;
      React.useEffect(() => { scope.current = props.sessionId; return () => { scope.current = undefined; }; }, [props.sessionId]);
      const load = React.useCallback(async (offset = 0, signal) => {
        store.update({ libraryLoading: true, libraryError: '', offset });
        try {
          const query = store.getSnapshot().query;
          if (offset === 0) store.libraryCursors = { 0: undefined };
          const value = await sharedData().query(props.sessionId, { action: 'search', dataset: 'product', purpose: 'Browse selected product names for a Listing task.',
            fields: ['name', 'sku', 'brand'], filters: { available: true }, ...(query ? { query } : {}),
            page: { limit: 20, ...(store.libraryCursors?.[offset] ? { cursor: store.libraryCursors[offset] } : {}) } }, signal);
          if (!signal?.aborted && scope.current === props.sessionId) {
            store.libraryCursors = { ...store.libraryCursors, [offset + 20]: value.page?.nextCursor };
            store.update({ library: value.records.map(record => ({ id: record.ref.id,
              ...Object.fromEntries(Object.entries(record.fields).filter(([,cell]) => cell.state === 'present').map(([key,cell]) => [key,cell.value])) })),
              libraryTotal: value.records.length, libraryNextCursor: value.page?.nextCursor ?? null, libraryLoading: false });
          }
        } catch (error) { if (!signal?.aborted) store.update({ libraryLoading: false, libraryError: `${t('unavailable')}: ${error.message}` }); }
      }, [props.sessionId]);
      React.useEffect(() => { const controller = new AbortController(); if (props.sessionId) load(0, controller.signal); return () => controller.abort(); }, [props.sessionId]);
      const choose = async product => {
        if (state.products.some(p => p.id === product.id)) { store.update({ products: state.products.filter(p => p.id !== product.id) }); return; }
        const origin = props.sessionId; setSelecting(product.id);
        try {
          const detail = await sharedData().query(origin, { action: 'get', dataset: 'product', purpose: 'Use this selected product in the Listing task.',
            fields: ['name', 'brand', 'material', 'description', 'productDimensions', 'dimensionUnit'], target: { id: product.id } }, lifetime);
          if (scope.current === origin) store.update(s => ({ products: [...s.products.filter(p => p.id !== product.id), productFromQuery(detail.records[0])] }));
        } catch (error) { if (scope.current === origin) store.update({ libraryError: error.message }); }
        finally { if (scope.current === origin) setSelecting(''); }
      };
      const importFile = async event => {
        const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
        const origin = props.sessionId;
        try {
          if (file.size > (state.bootstrap?.config?.maxImportBytes ?? 2097152)) throw new Error('FILE_TOO_LARGE');
          const value = await runtime.call('import', { filename: file.name, text: await file.text(), sessionId: origin }, lifetime);
          if (scope.current !== origin) return;
          store.update(s => {
            const products = value.products?.length ? addImportedProducts(s.products, value.products) : s.products;
            const added = products.length - s.products.length;
            const counts = value.type === 'csv' ? ` · ${t('importedCount')}: ${added} · ${t('skippedCount')}: ${value.products.length - added}` : '';
            return { products,
              attachments: value.type === 'txt' ? mergeAttachments(s.attachments, { name: value.name, text: value.text }) : s.attachments,
              notice: `${t('importOk')}: ${file.name}${counts}` };
          });
        } catch (error) { if (scope.current === origin) store.update({ libraryError: error.message }); }
      };
      return h('aside', { className: 'la-materials', 'aria-label': t('materials') },
        h('div', { className: 'la-material-head' },
          h('div', { className: 'la-tabs', role: 'tablist', 'aria-label': t('materials') }, ...['library', 'imported', 'history'].map(tab =>
            h('button', { type: 'button', key: tab, role: 'tab', 'aria-selected': state.materialsTab === tab, onClick: () => store.update({ materialsTab: tab }) }, t(tab === 'library' ? 'libraryTab' : tab)))),
          h(Button, { icon: 'refresh', title: t('refresh'), 'aria-label': t('refresh'), disabled: state.libraryLoading, onClick: () => load(state.offset) })),
        h('div', { className: 'la-material-body' },
          !props.sessionId ? h(Notice, null, t('noSession')) : null,
          state.materialsTab === 'library' ? h(React.Fragment, null,
            h('div', { className: 'la-library-toolbar' }, h('div', { className: 'la-row' }, h('strong', null, t('library')),
              h('span', { className: 'la-muted' }, `${state.libraryTotal}`)),
              h(Button, { icon: 'plus', onClick: async () => { try { await sharedData().openProducts(lifetime); } catch (error) { store.update({ libraryError: `${t('unavailable')}: ${error.message}` }); } } }, t('manageLibrary'))),
            h('div', { className: 'la-search-tools' },
              h('form', { className: 'la-search', onSubmit: event => { event.preventDefault(); load(0); } }, h('input', { value: state.query, placeholder: t('searchPlaceholder'), 'aria-label': t('search'), onChange: e => store.update({ query: e.target.value }) }), h(Button, { type: 'submit', disabled: state.libraryLoading }, t('search')))),
            h('div', { className: 'la-list-title' }, h('strong', null, t('libraryTab')),
              h('span', { className: 'la-muted' }, `${t('pageCount')}: ${state.libraryTotal}`),
              h('span', { className: 'la-list-help' }, t('listHelp'))),
            state.libraryError ? h('div', { className: 'la-library-warning', role: 'alert' },
              h('div', { className: 'la-row la-between' }, h('strong', null, t('unavailable')),
                h(Button, { icon: 'refresh', disabled: state.libraryLoading, onClick: () => load(state.offset) }, t('retry'))),
              h('details', null, h('summary', null, t('errorDetails')), h('p', null, state.libraryError))) : null,
            state.libraryLoading ? h('p', { className: 'la-empty', role: 'status' }, t('loading')) : state.library.length ? h('div', { className: 'la-product-grid' },
              ...state.library.map(product => h('article', { className: `la-product ${state.products.some(p => p.id === product.id) ? 'la-chosen' : ''}`, key: product.id },
                h('div', { className: 'la-product-image' }, /^https:\/\//i.test(product.image ?? '') ? h('img', { src: product.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }) : h(Icon, { size: 34 })),
                h('div', { className: 'la-product-info' }, h('h3', null, product.name), h('p', { className: 'la-muted' }, [product.brand, product.asin ?? product.sku, product.market].filter(Boolean).join(' · ')),
                  h('small', { className: 'la-muted' }, `${t('update')}: ${product.updatedAt ? new Date(product.updatedAt).toLocaleDateString() : '—'}`),
                  product.asin ? h('div', { className: 'la-row la-between la-asin-row' }, h('small', { className: 'la-muted' }, `ASIN: ${product.asin}`),
                    h(Button, { icon: 'copy', 'aria-label': t('asinCopy'), onClick: () => copyText(product.asin, store, t) })) : null,
                  h(Button, { icon: state.products.some(p => p.id === product.id) ? 'check' : 'plus', disabled: Boolean(selecting), onClick: () => choose(product) }, t(state.products.some(p => p.id === product.id) ? 'chosen' : 'choose'))))))
              : h('div', { className: 'la-empty' }, h(Icon, { size: 32 }), h('p', null, t(state.libraryError ? 'libraryHelp' : 'emptyLibrary'))),
            (state.offset > 0 || state.libraryNextCursor) ? h('div', { className: 'la-row la-between la-pagination' }, h(Button, { disabled: state.offset === 0 || state.libraryLoading, onClick: () => load(Math.max(0, state.offset - 20)) }, t('previous')),
              h('small', null, `${state.offset + 1}–${state.offset + state.library.length}`), h(Button, { disabled: !state.libraryNextCursor || state.libraryLoading, onClick: () => load(state.offset + 20) }, t('more'))) : null) : null,
          state.materialsTab === 'imported' ? h('div', { className: 'la-import' }, h(Icon, { name: 'file', size: 32 }), h('p', null, t('importHelp')),
            h('label', { className: 'la-file-button' }, t('file'), h('input', { type: 'file', accept: '.csv,.txt,text/csv,text/plain', onChange: importFile, disabled: !props.sessionId })),
            h(Notice, { error: true }, state.libraryError), h(Notice, null, state.notice)) : null,
          state.materialsTab === 'history' ? h(React.Fragment, null,
            ...(state.bootstrap?.tasks ?? []).map(task => h('article', { key: task.id, className: 'la-task-entry', 'data-task-id': task.id },
              h('div', { className: 'la-task-row' }, h('div', null, h('strong', null, task.scenarioName ?? (typeof task.scenario === 'object' ? task.scenario.name : task.scenario)), h('p', { className: 'la-muted' }, new Date(task.createdAt).toLocaleString())),
              h('span', { className: 'la-status' }, t(task.status in zh ? task.status : 'unknown')),
              h(Button, { onClick: () => store.update({ ...restoreTaskMaterials(task), notice: t('restored') }) }, t('restore')),
               task.status === 'completed' ? h(Button, { disabled: state.resultDirty && state.activeTaskId !== task.id,
                 'aria-expanded': state.activeTaskId === task.id && !state.resultCollapsed,
                 onClick: () => store.update(s => ({ activeTaskId: task.id, resultCollapsed: s.activeTaskId === task.id ? !s.resultCollapsed : false }))
               }, t(state.activeTaskId === task.id && !state.resultCollapsed ? 'hideDetails' : 'showDetails')) : null),
              state.activeTaskId === task.id ? h('div', { className: 'la-task-result', hidden: state.resultCollapsed },
                h(ResultCard, { ...props, taskId: task.id })) : null)),
            !state.bootstrap?.tasks?.length ? h('p', { className: 'la-empty' }, t('emptyHistory')) : null) : null),
        state.products.length ? h('div', { className: 'la-selected' }, h('strong', null, `${t('selected')} (${state.products.length})`),
          state.products.length ? h('ul', null, ...state.products.map((product, index) => h('li', { key: `${product.id ?? index}-${index}` }, h('div', null, h('span', null, `${product.name}${product.role === 'reference' ? ` · ${t('roleReference')}` : ''}`), h('small', null, `${t('source')}: ${sharedSourceLabel(product.source || t('missingSource'), t)}`)),
            h('div', { className: 'la-row' },
              h(Button, { className: 'la-role-toggle', title: t('roleToggle'), 'aria-label': `${t('roleToggle')}: ${product.name}`,
                onClick: () => store.update(s => ({ products: s.products.map((item, i) => i === index ? { ...item, role: item.role === 'reference' ? 'own' : 'reference' } : item) })) },
                product.role === 'reference' ? t('roleReference') : t('roleOwn')),
              h(Button, { icon: 'close', 'aria-label': `${t('remove')} ${product.name}`, onClick: () => store.update(s => ({ products: s.products.filter((_, i) => i !== index) })) }))))) : h('p', { className: 'la-muted' }, t('noSelected'))) : null,
        h('p', { className: 'la-footnote' }, t('footnote')));
    }

    function ResultCard(props) {
      const t = useTranslation(props), taskId = props.taskId ?? props.node?.data?.taskId;
      const lifetime = useLifetime(`${props.sessionId}:${taskId}`);
      const projection = props.useProjection?.('localListingAgent');
      const [record, setRecord] = React.useState(null), [error, setError] = React.useState('');
      const [tab, setTab] = React.useState('content'), [index, setIndex] = React.useState(0), [edited, setEdited] = React.useState(null);
      const [dirty, setDirty] = React.useState(false), [busy, setBusy] = React.useState(false), [notice, setNotice] = React.useState('');
      const [download, setDownload] = React.useState(null);
      const dirtyRef = React.useRef(false), taskRef = React.useRef(taskId); taskRef.current = taskId;
      const editOwner = React.useRef(Symbol('listing-result-editor'));
      const markEditing = dirty => {
        const store = dirty ? storeFor(props.sessionId) : stores.get(props.sessionId ?? 'no-session');
        if (!store) return;
        if (dirty) store.editingResults.add(editOwner.current);
        else store.editingResults.delete(editOwner.current);
        const resultDirty = store.editingResults.size > 0;
        if (store.getSnapshot().resultDirty !== resultDirty) store.update({ resultDirty }, { local: true });
      };
      React.useEffect(() => () => markEditing(false), [props.sessionId, taskId]);
      const tabDefaultedRef = React.useRef(false);
      // 按场景确定默认页签：合规与导购看检查页，关键词专项看关键词页，其余看文案页。
      const defaultTabOf = scenario => ['compliance', 'guide', 'alexa'].includes(scenario) ? 'checks' : scenario === 'keywords' ? 'keywords' : 'content';
      React.useEffect(() => { taskRef.current = taskId; return () => { taskRef.current = undefined; }; }, [taskId]);
      React.useEffect(() => {
        if (!taskId || !props.sessionId) return;
        const controller = new AbortController();
        runtime.call('task.get', { taskId, sessionId: props.sessionId }, controller.signal).then(value => {
          if (!controller.signal.aborted) { setRecord(value); setError('');
            if (!tabDefaultedRef.current) { tabDefaultedRef.current = true; setTab(defaultTabOf(value.task?.scenario)); } }
        }).catch(reason => { if (!controller.signal.aborted) setError(reason.message); });
        return () => controller.abort();
      }, [taskId, props.sessionId, projection?.revision]);
      const verified = confirmedResult(record, props.node?.data?.assistantSeq);
      const items = verified?.items ?? [];
      const original = items[index];
      const draft = record?.drafts?.find(value => value.productId === original?.productId);
      const scenarioId = record?.task?.scenario ?? '';
      const titleOnly = scenarioId === 'title';
      React.useEffect(() => {
        if (!dirtyRef.current) setEdited(draft?.content ?? original ?? null);
      }, [original, draft]);
      React.useEffect(() => { dirtyRef.current = false; tabDefaultedRef.current = false; setDirty(false); setEdited(null); setRecord(null); setIndex(0); setTab('content'); }, [taskId]);
      React.useEffect(() => () => { if (download?.url) URL.revokeObjectURL(download.url); }, [download]);
      const edit = (key, value) => { dirtyRef.current = true; markEditing(true); setDirty(true); setEdited(current => ({ ...current, [key]: value })); };
      const save = async () => {
        const origin = taskId; setBusy(true); setNotice('');
        try {
          const saved = await runtime.call('draft.save', { taskId, sessionId: props.sessionId, productId: original.productId, expectedVersion: draft?.version ?? 0, content: edited }, lifetime);
          if (taskRef.current !== origin) return;
          setRecord(current => ({ ...current, drafts: [...current.drafts.filter(item => item.productId !== saved.productId), saved] }));
          dirtyRef.current = false; markEditing(false); setDirty(false); setNotice(t('saved'));
        } catch (reason) { if (taskRef.current === origin) setNotice(`${t('conflict')}: ${reason.message}`); }
        finally { if (taskRef.current === origin) setBusy(false); }
      };
      const exportFile = async format => {
        try {
          const value = await runtime.call('export', { taskId, sessionId: props.sessionId, format }, lifetime);
          if (taskRef.current !== taskId) return;
          setDownload({ url: URL.createObjectURL(new Blob([value.content], { type: value.mime })), name: value.fileName });
        } catch (reason) { setNotice(`${t('error')}: ${reason.message}`); }
      };
      const copy = async text => { try { await navigator.clipboard.writeText(text); setNotice(t('copied')); } catch (reason) { setNotice(`${t('error')}: ${reason.message}`); } };
      if (error) return props.taskId ? h('div', { className: 'la-result', 'data-listing-agent': 'result' }, h(Notice, { error: true }, error)) : null;
      if (!record) return props.taskId ? h('div', { className: 'la-result', 'data-listing-agent': 'result' }, h('p', { role: 'status' }, t('loading'))) : null;
      if (!items.length) return props.taskId ? h('div', { className: 'la-result', 'data-listing-agent': 'result' }, h('strong', null, t('result')), h(Notice, null, record.task.error ?? t('resultMissing'))) : null;
      return h('article', { className: 'la-result', 'data-listing-agent': 'result' },
        h('header', { className: 'la-result-head' }, h('div', { className: 'la-row' }, h(Icon, { name: 'box' }), h('div', null, h('h3', null, record.task.scenarioName ?? t('result')), h('small', { className: 'la-muted' }, t('resultHelp')))), h('span', { className: 'la-status' }, t('completed'))),
        items.length > 1 ? h('label', { className: 'la-result-picker la-field' }, h('span', null, t('batch')), h('select', { value: index, disabled: dirty, onChange: event => { dirtyRef.current = false; setDirty(false); setIndex(Number(event.target.value)); } }, ...items.map((item, n) => h('option', { value: n, key: item.productId }, record.task.products.find(p => p.id === item.productId)?.name ?? item.productId)))) : null,
        h('div', { className: 'la-tabs', role: 'tablist', 'aria-label': t('result') }, ...[['content', 'content'], ['keywords', 'keywordTab'], ['checks', ['guide', 'alexa'].includes(scenarioId) ? 'buyerQa' : 'evidenceTab']].map(([id, label]) => h('button', { key: id, type: 'button', role: 'tab', 'aria-selected': tab === id, onClick: () => setTab(id) }, t(label)))),
        edited ? h('div', { className: 'la-result-body' },
          tab === 'content' ? h(React.Fragment, null,
            h('div', { className: 'la-row la-between' }, h('span', null, t('productTitle')), h(Button, { icon: 'copy', onClick: () => copy(edited.title) }, t('copy'))),
            h(Field, { multiline: true, label: t('productTitle'), value: edited.title, rows: 2, onChange: value => edit('title', value) }),
            titleOnly ? null : h(React.Fragment, null,
            h('div', { className: 'la-row la-between' }, h('span', null, t('bullets')), h(Button, { icon: 'copy', onClick: () => copy(edited.bullets.join('\n\n')) }, t('copy'))),
            ...edited.bullets.map((bullet, n) => h(Field, { key: n, multiline: true, rows: 3, label: `${t('bullets')} ${n + 1}`, value: bullet, onChange: value => edit('bullets', edited.bullets.map((old, i) => i === n ? value : old)) })),
            edited.description !== undefined ? h(React.Fragment, null,
              h('div', { className: 'la-row la-between' }, h('span', null, t('productDescription')), h(Button, { icon: 'copy', onClick: () => copy(edited.description) }, t('copy'))),
              h(Field, { multiline: true, rows: 6, label: t('productDescription'), value: edited.description, onChange: value => edit('description', value) })) : null)) : null,
          tab === 'keywords' ? h(Field, { label: t('keywordTab'), multiline: true, rows: 7, value: edited.keywords.join('\n'), onChange: value => edit('keywords', value.split('\n').filter(Boolean)) }) : null,
          tab === 'checks' ? h(React.Fragment, null, ...['findings', 'evidence', 'missingFacts'].map(key => h('section', { key, className: 'la-checks' }, h('h4', null, t(key)), edited[key]?.length ? h('ul', null, ...edited[key].map((value, n) => h('li', { key: n }, value))) : h('p', { className: 'la-muted' }, '—')))) : null) : null,
        h('footer', { className: 'la-result-footer' }, h('div', { className: 'la-row' }, h(Button, { primary: true, disabled: busy || !dirty, onClick: save }, t(busy ? 'saving' : 'save')),
           dirty ? h(Button, { disabled: busy, onClick: () => { dirtyRef.current = false; markEditing(false); setDirty(false); setEdited(JSON.parse(JSON.stringify(draft?.content ?? original))); setNotice(t('latestRestored')); } }, t('discardEdits')) : null,
          h(Button, { disabled: busy || dirty, onClick: () => exportFile('txt') }, t('exportTxt')), h(Button, { disabled: busy || dirty, onClick: () => exportFile('csv') }, t('exportCsv')),
          h(Button, { disabled: busy || dirty, onClick: () => { storeFor(props.sessionId).update({ ...restoreTaskMaterials(record.task, original.productId), notice: t('restored') }); runtime.ctx.layout.selectPanel(PANEL); } }, t('retryProduct'))),
          draft?.versions?.length > 1 ? h('label', { className: 'la-version-select' }, h('span', null, t('versions')), h('select', { value: '', disabled: busy || dirty, onChange: event => {
            const content = restoreDraftVersion(draft, Number(event.target.value));
             if (content) { dirtyRef.current = true; markEditing(true); setDirty(true); setEdited(content); setNotice(t('restoredVersion')); }
          } }, h('option', { value: '' }, `${t('version')} ${draft.version}`), ...draft.versions.filter(version => version.version !== draft.version).map(version => h('option', { key: version.version, value: version.version }, `${t('version')} ${version.version}`)))) : null,
          download ? h('a', { href: download.url, download: download.name, className: 'la-download' }, `${t('download')}: ${download.name}`) : null, h(Notice, null, notice)));
    }

    function PanelIcon() { return h(Icon, { name: 'edit', size: 20 }); }
    function apply(ctx) {
      const transport = window.__DSH_TRANSPORT__;
      const fetcher = typeof transport?.fetch === 'function' ? transport.fetch.bind(transport) : globalThis.fetch.bind(globalThis);
      runtime = { ctx, call: createRpcClient(fetcher) };
      return ctx.effect(() => {
        const disposers = [];
        const own = value => { if (typeof value === 'function') disposers.push(value); return value; };
        own(ctx.locale.register(NS, { zh, en }));
        own(ctx.uiWorkspace.registerConversationPanel(PANEL));
        const style = document.createElement('style'); style.dataset.listingAgent = 'styles'; style.textContent = CSS; document.head.appendChild(style);
        disposers.push(() => style.remove());
        own(ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL, locale: NS,
          children: { 'listing.agent.workspace': { kind: 'single', scope: 'session-maybe' } } }, ScopeRoot)));
        own(ctx.slots.inject('listing.agent.workspace', () => ctx.slots.register({ name: 'listing.agent.workspace', locale: NS }, Workspace)));
        own(ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 55, locale: NS, label: () => ctx.locale.bind(NS)('title') }, PanelIcon)));
        own(ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({ name: 'conversation.input.dock', id: PANEL, order: 35, locale: NS }, PanelDraftTools)));
        own(ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({ name: 'conversation.composer.dock', id: PANEL, order: 40, locale: NS }, PanelResourceBar)));
        own(ctx.uiConversation.events.register(createResultDefinition()));
        own(ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({ name: 'conversation.chat.node', key: NODE, locale: NS }, ResultCard)));
        return () => { for (let n = disposers.length - 1; n >= 0; n--) disposers[n](); for (const store of stores.values()) store.dispose(); stores.clear(); runtime = undefined; };
      }, PANEL);
    }
    return { inject: ['slots', 'layout', 'locale', 'connection', 'uiConversation', 'uiWorkspace'], apply,
      insertPreparedDraft, createRpcClient, createResultDefinition, productFromDetail, productFromQuery, confirmedResult, addImportedProducts,
      productsForTask, referencesForTask, ownProducts, validateFormState, fillExampleFields, workbenchOf, mergeAttachments,
      asinListOf, restoreTaskMaterials, restoreDraftVersion, completedResultSelection };
  },
});
