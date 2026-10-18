/** Keep one sidebar conversation in memory and cancel its request handle on close. */
export function createTemporaryAssistant(rpc, t) {
  let snapshot = { messages: [], busy: false, cleanupError: '' }, current = null, generation = 0, history = [], disposed = false;
  const listeners = new Set(), cleanups = new Set(), inflight = new Set();
  const publish = patch => { if (disposed) return; snapshot = { ...snapshot, ...patch }; listeners.forEach(fn => fn()); };
  const append = message => publish({ messages: [...snapshot.messages, message] });
  const release = id => {
    const task = rpc('assistantClose', { chatId: id }).catch(() => publish({ cleanupError: t('临时记录已清空，取消请求未送达，后台将在超时后停止') }));
    cleanups.add(task); task.finally(() => cleanups.delete(task)); return task;
  };
  const reset = () => {
    generation++; const previous = current; current = null; history = [];
    previous?.controller.abort();
    if (previous?.id) void release(previous.id);
    publish({ messages: [], busy: false, cleanupError: '' });
  };
  const runSend = async (question, contextArgs, modelSelection) => {
      if (disposed || snapshot.busy || !question.trim()) return;
      const ownGeneration = generation;
      const token = current || { id: null, controller: new AbortController() }; current = token;
      const valid = () => !disposed && generation === ownGeneration && current === token;
      const previousHistory = history.map(row => ({ ...row }));
      const requestedModel = modelSelection ? { ...modelSelection } : undefined;
      append({ role: 'user', text: question }); publish({ busy: true });
      try {
        if (!token.id) {
          const opened = await rpc('assistantOpen', {});
          if (!valid()) { await release(opened.chatId); return; }
          token.id = opened.chatId;
        }
        const result = await rpc('assistantAsk', { chatId: token.id, question, history: previousHistory, contextArgs, modelSelection: requestedModel }, token.controller.signal);
        if (!valid()) return;
        history.push({ role: 'user', text: question }, { role: 'assistant', text: result.text });
        append({ role: 'assistant', text: result.text });
        if (result.limited) append({ role: 'error', text: t('回答已达到长度限制，可继续追问') });
      } catch (error) {
        if (valid()) append({ role: 'error', text: t(error.message === 'AI_MODEL_UNAVAILABLE' ? '所选模型或推理等级不可用，请重新选择' : error.message === 'AI_CONTEXT_TOO_LONG' ? '临时对话内容较长，请重新开始' : error.message === 'AI_CHAT_EXPIRED' ? '临时对话已超时，请重新开始' : 'AI响应失败，请重试或检查默认模型设置') });
      } finally { if (valid()) publish({ busy: false }); }
    };
  return {
    getSnapshot: () => snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    send(question, contextArgs, modelSelection) {
      const task = runSend(question, contextArgs, modelSelection); inflight.add(task);
      task.then(() => inflight.delete(task), () => inflight.delete(task)); return task;
    },
    reset,
    close: reset,
    async dispose() { reset(); disposed = true; listeners.clear(); await Promise.allSettled([...inflight, ...cleanups]); },
  };
}
