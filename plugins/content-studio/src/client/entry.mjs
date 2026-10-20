import { mountStudio } from './mount.mjs';

export function createClientPlugin(React) {
  const h = React.createElement;
  return {
    inject: ['slots', 'locale', 'connection'],
    apply(ctx) {
      const panelId = 'oldaai-content-studio';
      ctx.effect(() => ctx.locale.register('oldaai.studio', { zh: { panel: 'OLDAAI 内容工作室' }, en: { panel: 'OLDAAI Content Studio' } }), 'oldaai.studio.locale');
      function StudioIcon({ size = 20 } = {}) {
        return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, 'aria-hidden': true }, h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3 }), h('path', { d: 'm10 8 6 4-6 4z' }));
      }
      function StudioPanel() {
        const ref = React.useRef(null);
        React.useEffect(() => {
          const abort = new AbortController();
          let mounted, ended = false;
          const call = async (operation, payload, signal) => {
            const response = await fetch('/api/oldaai/rpc', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ operation, payload }), signal });
            if (!response.ok) throw new Error(`工作室连接失败 (${response.status})`);
            const result = await response.json();
            if (result?.ok === false) throw new Error(result.error?.message || result.error || '工作室服务调用失败。');
            return result?.ok === true ? result.value : result;
          };
          mountStudio(ref.current, { call, signal: abort.signal }).then(instance => {
            if (ended) instance.dispose(); else mounted = instance;
          }).catch(error => {
            if (!ended && ref.current) {
              const area = ref.current.shadowRoot || ref.current;
              area.replaceChildren();
              const message = ref.current.ownerDocument.createElement('p'); message.setAttribute('role', 'alert'); message.style.cssText = 'padding:24px'; message.textContent = '内容工作室无法载入：' + error.message; area.append(message);
            }
          });
          return () => { ended = true; if (mounted) mounted.dispose(); else abort.abort(); };
        }, []);
        return h('div', { ref, 'data-oldaai-studio': '', style: { display: 'block', width: '100%', height: '100%', minWidth: 0, overflow: 'hidden' } });
      }
      ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: panelId, locale: 'oldaai.studio', inject: () => ({}) }, StudioPanel));
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: panelId, order: 20, locale: 'oldaai.studio', label: () => 'OLDAAI 内容工作室' }, StudioIcon));
    },
  };
}
