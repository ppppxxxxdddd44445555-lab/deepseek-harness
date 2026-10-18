import React, { useEffect, useRef, useState } from 'react';

/** Use DSH's native model menu with this temporary sidebar's own selection. */
export function AssistantModelPicker({ rpc, t, value, onChange, onBusyChange, disabled, renderFactorySlot, preview = false }) {
  const [catalog, setCatalog] = useState(null), [groups, setGroups] = useState([]);
  const [status, setStatus] = useState('loading'), [error, setError] = useState(null);
  const [failures, setFailures] = useState([]), [pending, setPending] = useState(null), [reload, setReload] = useState(0);
  const active = useRef(null), mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; active.current?.abort(); onBusyChange(false); };
  }, []);
  useEffect(() => {
    if (preview) { setStatus('ready'); return; }
    const controller = new AbortController();
    setStatus('loading'); setError(null);
    rpc('assistantModels', {}, controller.signal).then(async result => {
      const entries = await Promise.all(result.providers.map(async provider => {
        const models = await Promise.all(provider.models.map(async model => ({
          ...model, ...await rpc('assistantModelInfo', { provider: provider.id, model: model.id }, controller.signal),
        })));
        return { id: provider.id, name: provider.name, models };
      }).map(task => task.then(group => ({ group }), () => ({ failed: true }))));
      if (controller.signal.aborted) return;
      setCatalog(result); setGroups(entries.flatMap(entry => entry.group ? [entry.group] : []));
      setFailures([
        ...result.unavailable.map(id => ({ id, name: id, message: t('模型列表加载失败，请重试') })),
        ...entries.flatMap((entry, index) => entry.failed ? [{ id: result.providers[index].id, name: result.providers[index].name, message: t('推理等级加载失败，请重试') }] : []),
      ]);
      setStatus('ready');
    }).catch(() => {
      if (!controller.signal.aborted) { setStatus('error'); setError(t('模型列表加载失败，请重试')); }
    });
    return () => controller.abort();
  }, [rpc, t, preview, reload]);
  async function select(requested) {
    if (disabled || !mounted.current) return undefined;
    const controller = new AbortController(); active.current?.abort(); active.current = controller;
    setPending(requested); setStatus('selecting'); setError(null); onBusyChange(true);
    try {
      const info = await rpc('assistantModelInfo', requested, controller.signal);
      if (controller.signal.aborted || !mounted.current) return undefined;
      const effort = requested.reasoningEffort ?? info.reasoning?.defaultEffort;
      const next = { provider: requested.provider, model: requested.model, ...(effort === undefined ? {} : { reasoningEffort: effort }) };
      onChange(next); setStatus('ready');
      return { ok: true, value: undefined };
    } catch {
      if (controller.signal.aborted || !mounted.current) return undefined;
      setStatus('error');
      return { ok: false, error: { code: 'AI_MODEL_UNAVAILABLE', message: t('推理等级加载失败，请重试') } };
    } finally {
      if (!controller.signal.aborted && mounted.current) { setPending(null); onBusyChange(false); }
    }
  }
  const current = value || catalog?.current || null;
  const state = { current, groups, failures, status, pending, error,
    routable: current ? groups.some(group => group.id === current.provider && group.models.some(model => model.id === current.model)) : null };
  return <div className="ads-ai-native-model">{preview ? <small>{t('预览未接入模型')}</small> : renderFactorySlot('model.selection', {
    state, available: true, locked: disabled, load: () => setReload(previous => previous + 1), select,
  }, { fallback: <small role="alert">{t('需要更新DSH源码版以使用原装模型菜单')}</small> })}</div>;
}
