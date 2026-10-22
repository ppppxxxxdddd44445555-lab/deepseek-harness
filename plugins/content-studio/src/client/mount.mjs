import { createController } from './controller.mjs';
import { prototypeCss, runPrototype } from './prototype.generated.mjs';
import { createActions } from './actions.mjs';

const integrationCss = `
:host{display:block;min-width:0;width:100%;height:100%;min-height:420px;contain:layout style;isolation:isolate;container:oldaai / inline-size}
.oldaai-root{position:relative;transform:translateZ(0);height:100%;min-height:420px;overflow:auto;background:var(--back);color:var(--ink)}
.plugin-shell{min-height:100%;padding-bottom:44px}.plugin-header{position:sticky;top:0;z-index:20}.main{min-width:0}
.prototype-bar{position:sticky;bottom:0;margin-top:20px;left:auto;right:auto}.modal-backdrop{position:absolute;min-height:100%;align-items:flex-start;padding-top:40px}#toast{position:sticky;left:50%;bottom:22px;width:max-content;max-width:90%;margin:auto;z-index:110}
.oldaai-root[data-busy="true"] .main,.oldaai-root[data-busy="true"] .modal{pointer-events:none}
.lib-detail-image:empty{display:none}video{max-width:100%}
.oldaai-root .product-asset-card,.oldaai-root .lib-asset,.oldaai-root .lib-product-list button,.oldaai-root .lib-version button,.oldaai-root .lib-version-card{background:var(--paper);color:var(--ink);border-color:var(--line)}
.oldaai-root .lib-product-list button.active,.oldaai-root .lib-version button.active,.oldaai-root .lib-version-card.active,.oldaai-root .lib-inline-tabs button.active{background:var(--back);color:var(--orange);border-color:var(--orange)}
.oldaai-root .product-asset-copy h3,.oldaai-root .lib-asset h3{color:var(--ink);font-size:13px;font-weight:500}
.oldaai-root .product-assets-list-head>label,.oldaai-root .product-asset-copy>div,.oldaai-root .lib-asset-meta,.oldaai-root .lib-product-list small,.oldaai-root .lib-detail-meta dt,.oldaai-root .lib-version-card small{color:var(--muted)}
.oldaai-root .product-assets-search>label,.oldaai-root .product-assets-search-field,.oldaai-root .product-assets-filters select,.oldaai-root .lib-picker input{background:var(--back);color:var(--ink);border-color:var(--line)}
.oldaai-root .product-assets-filters{display:flex;flex-wrap:wrap;gap:10px}
.oldaai-root .product-assets-search-field{flex:1 1 240px;min-width:min(240px,100%)}
.oldaai-root .product-assets-search-field>.icon{flex:none}
.oldaai-root .product-assets-filters select{flex:1 1 140px;width:auto;min-width:0}
.oldaai-root .product-assets-filters>.studio-select-trigger{flex:1 1 140px;width:auto;min-width:0}
.oldaai-root .product-asset-grid{grid-template-columns:repeat(auto-fill,minmax(min(180px,100%),1fr))}
.oldaai-root .product-asset-thumb{aspect-ratio:1;height:auto;background:var(--back)}
.oldaai-root .product-asset-thumb>img{object-fit:contain}
.oldaai-root .lib-picker{display:grid;grid-template-columns:minmax(180px,.65fr) minmax(240px,1fr) minmax(200px,.75fr);gap:20px;align-items:start}
.oldaai-root .lib-picker>*{min-width:0}
.oldaai-root .lib-picker>aside:first-child{grid-column:auto}
.oldaai-root .lib-picker .lib-detail-meta{grid-template-columns:65px minmax(0,1fr)}
.oldaai-root .lib-picker .lib-detail-meta dd{min-width:0;overflow-wrap:anywhere}
.oldaai-root .lib-product-list button{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;margin-bottom:8px}
.oldaai-root .lib-product-list button>img{width:48px;height:48px;flex:none;object-fit:contain}
.oldaai-root .lib-product-list button>span{min-width:0;overflow-wrap:anywhere}
.oldaai-root .lib-pick-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(140px,100%),1fr));gap:12px}
.oldaai-root .lib-pick-grid .lib-asset{width:100%;min-width:0}
.oldaai-root .lib-pick-grid .lib-asset-media{height:auto;aspect-ratio:1}
.oldaai-root .lib-pick-grid .lib-image,.oldaai-root .lib-detail-image .lib-image,.oldaai-root .lib-main-preview .lib-image{object-fit:contain}
.oldaai-root .lib-detail-image,.oldaai-root .lib-main-preview{height:300px;max-height:45dvh;aspect-ratio:auto}
.oldaai-root .lib-version{display:flex;flex-wrap:wrap;gap:10px}
.oldaai-root .lib-version button{flex:0 1 120px;min-width:90px;max-width:140px;padding:8px}
.oldaai-root .lib-version img{display:block;width:100%;height:96px;object-fit:contain}
.oldaai-root .lib-version-card{min-width:0;flex-wrap:wrap}
.oldaai-root .lib-version-card img{width:72px;height:72px;flex:none;object-fit:contain}
.oldaai-root .studio-version-history img{width:100%;height:180px;object-fit:contain}
.oldaai-root .studio-catalog-list{max-height:50dvh;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:2px}
.oldaai-root .studio-catalog-list>.btn{justify-content:flex-start;align-items:flex-start;flex-direction:column;white-space:normal;text-align:left;overflow-wrap:anywhere}
.oldaai-root .studio-catalog-list>.btn[hidden]{display:none}
@container oldaai (max-width:1100px){
  .oldaai-root .lib-picker{grid-template-columns:minmax(160px,.7fr) minmax(240px,1.3fr)}
  .oldaai-root .lib-picker>aside:first-child{grid-column:1/-1}
  .oldaai-root .lib-picker>aside:first-child .lib-product-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:8px}
  .oldaai-root .lib-picker>aside:first-child .lib-product-list button{margin-bottom:0}
  .oldaai-root .lib-picker>aside:last-child{grid-column:2;display:grid;grid-template-columns:minmax(100px,.7fr) minmax(0,1fr);gap:12px}
  .oldaai-root .lib-picker>aside:last-child .lib-detail-image{height:180px}
  .oldaai-root .lib-picker>aside:last-child .lib-detail-meta{margin:0}
  .oldaai-root .lib-picker>aside:last-child>p,.oldaai-root .lib-picker>aside:last-child>.lib-version{grid-column:1/-1}
  .oldaai-root .product-assets-gallery{grid-template-columns:minmax(0,1fr)}
}
@container oldaai (max-width:650px){.oldaai-root .lib-picker{grid-template-columns:minmax(0,1fr)}.oldaai-root .lib-picker>aside:last-child{grid-column:1}.oldaai-root .product-assets-search>label{flex-basis:100%;max-width:none}.oldaai-root .product-assets-search{flex-wrap:wrap}}
.oldaai-root .video-work{grid-template-columns:minmax(280px,.55fr) minmax(0,1.45fr);gap:20px}
.oldaai-root .v-output{min-width:0;padding:24px}
.oldaai-root .v-editor-toolbar{display:flex;justify-content:flex-end;margin-bottom:16px}
.oldaai-root .v-shot{grid-template-columns:28px minmax(0,1fr);gap:12px 16px;padding:20px;margin:16px 0;border:1px solid var(--line);border-radius:12px}
.oldaai-root .v-shot-index{font-weight:500}
.oldaai-root .v-shot-media{display:flex;align-items:center;gap:12px;min-width:0}
.oldaai-root .v-shot-media small{font-size:14px;margin:0}
.oldaai-root .v-shot>.field{grid-column:1/-1;min-width:0}
.oldaai-root .v-shot .field>span{font-size:14px;color:var(--ink);margin-bottom:8px}
.oldaai-root .v-shot textarea,.oldaai-root .v-script-editor>textarea{width:100%;box-sizing:border-box;font-size:15px;line-height:1.75;padding:14px;min-height:120px;resize:vertical;field-sizing:content}
.oldaai-root .v-shot [data-input=script-desc]{min-height:210px}
.oldaai-root .v-script-editor>textarea{min-height:320px}
.oldaai-root .v-planning-model{display:flex;align-items:center;gap:8px;flex:1 1 240px;min-width:0;color:var(--ink);font-size:14px}
.oldaai-root .v-planning-model>span{flex-shrink:0}
.oldaai-root .v-planning-model select{min-width:0;width:100%;max-width:360px;font:inherit;background:var(--back);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px}
.oldaai-root .v-output .bottom-actions{flex-wrap:wrap;gap:10px}
.oldaai-root .v-script-controls{margin-top:16px;padding-top:14px;border-top:1px solid var(--line);min-width:0}
.oldaai-root .v-script-controls .v-planning-model{font-size:12px;flex-wrap:wrap;gap:6px}
.oldaai-root .v-script-controls .v-planning-model select{max-width:none;padding:8px;min-height:34px}
.oldaai-root .v-script-controls .bottom-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px;padding-top:0;border-top:0;justify-content:stretch}
.oldaai-root .v-script-controls .btn{font-size:12px;padding:8px 4px;min-height:36px;white-space:nowrap;min-width:0;justify-content:center}
.oldaai-root .v-settings .upload-thumbs{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
.oldaai-root .v-settings .upload-thumbs>div{aspect-ratio:1;min-width:0;border:1px solid var(--line);border-radius:8px;background:var(--back);overflow:hidden}
.oldaai-root .v-settings .upload-thumbs img{width:100%;height:100%!important;object-fit:contain!important;border-radius:0}
.oldaai-root .v-actor-source{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:12px 0}
.oldaai-root .v-actor-source button{min-width:0;white-space:normal}
.oldaai-root .v-auto-actor{padding:14px;border:1px solid var(--line);border-radius:8px;background:var(--back)}
.oldaai-root .v-auto-actor strong{display:flex;align-items:center;gap:8px}
.oldaai-root .v-auto-actor p{margin:8px 0 0;line-height:1.6}
.oldaai-root .v-reference-preview{min-width:0}
.oldaai-root .v-reference-preview video{display:block;width:100%;max-height:200px;object-fit:contain;background:var(--back);border-radius:8px}
.oldaai-root .v-reference-preview p{overflow-wrap:anywhere;margin:8px 0;color:var(--ink)}
.oldaai-root .v-settings .upload-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.oldaai-root .v-settings .upload-tools .btn{min-width:0;font-size:12px;justify-content:center}
.oldaai-root .v-project-history{margin-bottom:14px}
.oldaai-root .v-project-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.oldaai-root .v-project-toolbar>.btn:last-child{margin-left:auto}
.oldaai-root .v-history-count{color:var(--muted)}
.oldaai-root .modal:has(.v-history-dialog){width:min(760px,100%);max-height:calc(100dvh - 160px);display:flex;flex-direction:column;overflow:hidden}
.oldaai-root .v-history-dialog{display:flex;flex-direction:column;min-height:0;gap:12px}
.oldaai-root .v-history-dialog .vf-filter{flex-wrap:wrap;flex-shrink:0}
.oldaai-root .v-history-list{min-height:0;overflow:auto;padding:2px;max-height:60dvh}
.oldaai-root .v-history-list .v-task-row{width:100%}
.oldaai-root .v-history-list strong{white-space:normal;overflow-wrap:anywhere}
.oldaai-root .v-output{position:sticky;top:110px;align-self:start}
.oldaai-root .v-output .ar-tabs{padding-right:110px}
.oldaai-root .v-editor-toolbar{position:absolute;right:24px;top:18px;margin:0}
.oldaai-root .v-script-editor .section-head{margin:16px 0 10px}

.oldaai-root .video-work.is-expanded{grid-template-columns:minmax(0,1fr)}
.oldaai-root .video-work.is-expanded>.v-settings{display:none}
@container oldaai (max-width:800px){.oldaai-root .video-work{grid-template-columns:minmax(0,1fr)}.oldaai-root .v-output{position:relative;top:auto}.oldaai-root .v-task-row{grid-template-columns:minmax(0,1fr) auto}.oldaai-root .v-task-row small{grid-column:1}.oldaai-root .v-task-go{grid-column:2}}
@container oldaai (max-width:600px){.oldaai-root .v-output{padding:14px}.oldaai-root .v-output .ar-tabs{padding-right:0}.oldaai-root .v-editor-toolbar{position:static;margin:0 0 12px}.oldaai-root .v-shot{padding:14px}.oldaai-root .v-planning-model{flex-basis:100%;flex-wrap:wrap}}
@container oldaai (max-width:700px){.modal-backdrop{padding:12px;padding-top:28px}.prototype-controls{gap:6px}.prototype-page strong{display:none}}
`;

// Native events are retargeted to the shadow host after dispatch. Persistence
// awaits must not turn a click on an inner action into a click on the host.
export function captureEvent(native) {
  const target = native.target, currentTarget = native.currentTarget, path = native.composedPath?.();
  return new Proxy(native, { get(event, key) {
    if (key === 'target') return target;
    if (key === 'currentTarget') return currentTarget;
    if (key === 'composedPath') return () => path || [];
    const value = Reflect.get(event, key, event);
    return typeof value === 'function' ? value.bind(event) : value;
  } });
}

export async function mountStudio(host, { call, fetcher = globalThis.fetch.bind(globalThis), signal: parentSignal } = {}) {
  if (!host || typeof call !== 'function') throw new Error('内容工作室缺少宿主连接。');
  const realDocument = host.ownerDocument;
  const realWindow = realDocument.defaultView;
  const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });
  const abort = new AbortController();
  const cancel = () => abort.abort();
  parentSignal?.addEventListener('abort', cancel, { once: true });
  shadow.innerHTML = '<style>:host{display:block;padding:24px;box-sizing:border-box;font-family:Segoe UI,Microsoft YaHei,sans-serif}</style><p role="status">正在载入内容工作室…</p>';
  const snapshot = await call('bootstrap', {}, abort.signal);
  if (abort.signal.aborted) return { dispose() {} };
  const events = new Map(), boot = [], cleanups = [], timers = new Set(), intervals = new Set();
  let disposed = false, busy = false, route = 'overview', renderQueued = false, refreshPending = false, focusedSnapshot;
  shadow.innerHTML = `<style>${prototypeCss}\n${integrationCss}</style><div class="oldaai-root"><a class="skip-link" href="#page-content">跳转到主要内容</a><div id="app"></div><div id="modal-root"></div><div id="toast" role="status" aria-live="polite"></div><input id="file-upload" type="file" accept="image/*,video/*,audio/*,.pdf,.txt,.json,.zip" multiple hidden></div>`;
  const viewport = shadow.querySelector('.oldaai-root');
  const scope = {};
  const schedule = (callback, milliseconds, repeating = false) => {
    const bucket = repeating ? intervals : timers;
    const id = (repeating ? realWindow.setInterval : realWindow.setTimeout)(() => {
      if (!repeating) bucket.delete(id);
      if (!disposed) callback();
    }, milliseconds);
    bucket.add(id); return id;
  };
  const stopTimer = (id, repeating = false) => { (repeating ? realWindow.clearInterval : realWindow.clearTimeout)(id); (repeating ? intervals : timers).delete(id); };
  const rawToast = message => {
    const element = shadow.getElementById('toast'); if (!element || disposed) return;
    element.textContent = message; element.classList.add('show');
    schedule(() => element.classList.remove('show'), 4200);
  };
  const refreshUi = () => {
    if (disposed || !scope.Studio) return;
    if (shadow.activeElement?.matches('input,textarea,select,[contenteditable="true"]')) { refreshPending = true; actions.updateTaskBanner(); return; }
    const scroll = viewport.scrollTop;
    scope.Studio.render(); viewport.scrollTop = scroll; refreshPending = false;
  };
  const controller = createController({ snapshot, call: (operation, payload) => call(operation, payload, abort.signal), reportError: rawToast, onChange: refreshUi });
  const requestFetch = (url, options = {}) => fetcher(url, { credentials: 'same-origin', ...options, signal: abort.signal });
  async function uploadFile(file, { productId, folderId } = {}) {
    await controller.flush();
    const query = new URLSearchParams({ name: file.name || 'upload.bin' });
    if (productId) query.set('productId', productId);
    if (folderId) query.set('folderId', folderId);
    const response = await requestFetch('/api/oldaai/upload?' + query, { method: 'POST', headers: { 'Content-Type': file.type || 'application/octet-stream' }, body: file });
    const payload = await response.json();
    if (!response.ok || payload.ok === false) throw new Error(payload.error?.message || payload.error || `文件上传失败 (${response.status})`);
    return payload.value || payload;
  }
  const download = (url, name) => {
    const anchor = realDocument.createElement('a');
    anchor.href = url; anchor.download = name || 'OLDAAI-文件'; anchor.rel = 'noopener';
    shadow.append(anchor); anchor.click(); anchor.remove();
  };
  const actions = createActions({ controller, scope, root: shadow, realDocument, uploadFile, download, fetcher: requestFetch });
  const bridge = {
    ...actions,
    initialState(seed) {
      const empty = { assets: [], tasks: [], videoProjects: [], assetProducts: [], assetFolders: {}, productSchemaVersion: 2 };
      for (const [key, fallback] of Object.entries(seed)) {
        if (['assets', 'tasks'].includes(key)) continue;
        if (controller.state[key] === undefined) controller.state[key] = structuredClone(fallback);
        else if (['brand', 'editor'].includes(key)) controller.state[key] = { ...structuredClone(fallback), ...controller.state[key] };
      }
      for (const [key, fallback] of Object.entries(empty)) if (controller.state[key] === undefined) controller.state[key] = structuredClone(fallback);
      controller.state.context ||= { region: '全部', platform: '全部', brand: '全部' };
      controller.state.script ||= [];
      return controller.state;
    },
    markDirty: () => controller.markDirty(),
    effect: callback => controller.effect(callback),
    setRoute(id) { route = id; controller.state.uiRoute = id; },
    deferRender() {
      if (!controller.inTransaction) return false;
      if (!renderQueued) { renderQueued = true; controller.effect(() => { renderQueued = false; scope.Studio.render(); }); }
      return true;
    },
    get viewport() { const bounds = viewport.getBoundingClientRect(); return { width: bounds.width, height: bounds.height }; },
  };
  const documentFacade = {
    getElementById: id => shadow.getElementById(id),
    querySelector: selector => shadow.querySelector(selector),
    querySelectorAll: selector => shadow.querySelectorAll(selector),
    createElement: (...args) => realDocument.createElement(...args),
    get activeElement() { return shadow.activeElement; },
    addEventListener(type, listener) {
      if (type === 'DOMContentLoaded') { boot.push(listener); return; }
      if (!events.has(type)) events.set(type, []);
      events.get(type).push(listener);
    },
    removeEventListener(type, listener) { const list = events.get(type); if (list) events.set(type, list.filter(item => item !== listener)); },
  };
  scope.addEventListener = (type, listener) => {
    if (type === 'resize') {
      const observer = new ResizeObserver(() => { if (!disposed) listener(); }); observer.observe(host); cleanups.push(() => observer.disconnect());
    }
  };
  scope.removeEventListener = () => {};
  scope.scrollTo = options => viewport.scrollTo(options);
  scope.speechSynthesis = { cancel() {} };
  const locationFacade = { get hash() { return '#' + route; } };
  const environment = { window: scope, document: documentFacade, bridge, location: locationFacade, history: { replaceState() {} }, setTimeout: (fn, ms) => schedule(fn, ms), setInterval: (fn, ms) => schedule(fn, ms, true), clearTimeout: id => stopTimer(id), clearInterval: id => stopTimer(id, true) };
  runPrototype(environment);
  route = controller.state.uiRoute && scope.Studio.routes.some(item => item.id === controller.state.uiRoute) ? controller.state.uiRoute : 'overview';
  actions.attachViews();

  const uploadIds = new Set(['file-upload', 'composer-file-upload', 'product-assets-file', 'image-studio-upload']);
  const filePickerActions = new Set(['upload', 'composer-upload', 'image-studio-upload', 'product-assets-upload', 'product-assets-pick-files', 'import-data']);
  const invoke = async event => {
    if (event.type === 'change' && uploadIds.has(event.target.id)) return actions.upload(event.target);
    for (const handler of events.get(event.type) || []) await handler(event);
  };
  const dispatch = event => {
    if (disposed || !(event.target instanceof realWindow.Element)) return;
    event = captureEvent(event);
    const target = event.target;
    const actionElement = target.closest('[data-action]');
    const routeElement = target.closest('[data-route]');
    if (event.type === 'submit' || (event.type === 'click' && (actionElement || routeElement))) event.preventDefault();
    if (event.type === 'click' || event.type === 'submit' || event.type === 'keydown') event.stopPropagation();
    if (event.type === 'click' && target.closest('.plugin-identity')) { event.preventDefault(); scope.Studio.navigate('overview'); return; }
    if (event.type === 'click' && target.closest('.skip-link')) { event.preventDefault(); shadow.getElementById('page-content')?.scrollIntoView(); return; }
    if (event.type === 'input' || (event.type === 'keydown' && !['Enter', 'Escape'].includes(event.key))) {
      for (const listener of events.get(event.type) || []) { try { Promise.resolve(listener(event)).catch(error => rawToast(error.message)); } catch (error) { rawToast(error.message); } }
      return;
    }
    if (event.type === 'click' && filePickerActions.has(actionElement?.dataset.action)) {
      for (const listener of events.get(event.type) || []) { try { Promise.resolve(listener(event)).catch(error => rawToast(error.message)); } catch (error) { rawToast(error.message); } }
      const file = shadow.getElementById('file-upload'); if (file?.dataset.kind === 'import-data') file.accept = '.json,.zip';
      return;
    }
    if (busy) { rawToast('正在保存，请稍候。'); return; }
    busy = true; viewport.dataset.busy = 'true'; viewport.setAttribute('aria-busy', 'true');
    const previousRoute = route;
    const focused = shadow.activeElement;
    focusedSnapshot = focused?.isConnected ? focused : undefined;
    controller.transaction(async () => {
      if (event.type === 'change' && studioVideoSelect(target)) actions.captureVideo();
      await invoke(event);
    }).then(result => { if (!result.ok) { route = previousRoute; focusedSnapshot?.focus?.(); } }).catch(error => rawToast(error.message)).finally(() => {
      busy = false; viewport.dataset.busy = 'false'; viewport.removeAttribute('aria-busy'); renderQueued = false;
    });
  };
  const studioVideoSelect = target => scope.Studio.route === 'video' && target.tagName === 'SELECT';
  for (const type of ['click', 'input', 'change', 'keydown', 'submit']) {
    shadow.addEventListener(type, dispatch); cleanups.push(() => shadow.removeEventListener(type, dispatch));
  }
  const blur = () => { if (refreshPending) schedule(refreshUi, 0); };
  shadow.addEventListener('focusout', blur); cleanups.push(() => shadow.removeEventListener('focusout', blur));
  for (const initialize of boot) initialize();
  controller.markDirty();
  const poll = schedule(() => { if (!busy) controller.refresh().catch(error => rawToast(error.message)); }, 3000, true);
  const beforeUnload = () => { if (controller.dirty) controller.flush().catch(() => {}); };
  realWindow.addEventListener('pagehide', beforeUnload); cleanups.push(() => realWindow.removeEventListener('pagehide', beforeUnload));
  return {
    controller, shadow,
    dispose() {
      if (disposed) return;
      disposed = true;
      stopTimer(poll, true);
      for (const cleanup of cleanups.reverse()) cleanup();
      for (const timer of timers) realWindow.clearTimeout(timer);
      for (const interval of intervals) realWindow.clearInterval(interval);
      timers.clear(); intervals.clear();
      shadow.querySelectorAll('video,audio').forEach(media => { media.pause(); media.removeAttribute('src'); media.load(); });
      parentSignal?.removeEventListener('abort', cancel);
      // Persist the last text draft before aborting this mounted instance's network work.
      controller.flush().catch(() => {}).finally(() => { controller.dispose(); abort.abort(); });
      shadow.innerHTML = '';
    },
  };
}
