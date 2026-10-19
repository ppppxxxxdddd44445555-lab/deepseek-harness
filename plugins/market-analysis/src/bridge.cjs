'use strict';

/**
 * Browser-side adapter for the OLDA AI 0.2.0-rc.2 Session Controller.
 * Native OLDA AI owns model selection, tools, permissions, persistence and results.
 */
function createDshBridge(ctx, config = {}) {
  // A receipt is staged for one exact Session. Keep successful partial uploads
  // in memory until prompt acceptance, so retries never silently drop a file.
  const stagedUploads = new Map();

  function nonempty(value, field) {
    if (typeof value !== 'string' || !value.trim()) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return value;
  }

  function timeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai';
    } catch {
      return 'Asia/Shanghai';
    }
  }

  function currentDirectory() {
    try {
      const byId = ctx.sessions.list?.getSnapshot?.()?.byId;
      if (!byId || typeof byId !== 'object') return undefined;
      const current = Object.values(byId).find(row =>
        typeof row?.retainedBy?.mainView === 'number' && row.retainedBy.mainView > 0);
      return typeof current?.cwd === 'string' && current.cwd.trim() ? current.cwd : undefined;
    } catch {
      // A reconnecting or absent catalog must not change Host admission rules.
      return undefined;
    }
  }

  function filesFor(input) {
    if (input === undefined) return [];
    if (!Array.isArray(input)) throw new TypeError('attachments must be an array of Files');
    for (const file of input) {
      if (typeof Blob !== 'function' || !(file instanceof Blob) || typeof file.name !== 'string' || !file.name.trim()) {
        throw new TypeError('Every attachment must be a browser File with a name');
      }
    }
    if (input.length && typeof ctx.fileUpload?.upload !== 'function') throw new Error('OLDA AI file upload service is unavailable');
    return input.slice();
  }

  function fileMetadata(file, uploaded) {
    return { name: file.name, size: file.size, type: file.type,
      ...(Number.isFinite(file.lastModified) ? { lastModified: file.lastModified } : {}),
      ...(uploaded ? { attachmentId: uploaded.file.attachmentId } : {}) };
  }

  async function uploadFile(sessionId, file) {
    let staged = stagedUploads.get(sessionId);
    if (!staged) { staged = new WeakMap(); stagedUploads.set(sessionId, staged); }
    let pending = staged.get(file);
    if (!pending) {
      pending = Promise.resolve().then(async () => {
        const result = await ctx.fileUpload.upload(sessionId, file, file.name);
        if (result?.ok !== true) throw result?.error ?? new Error('OLDA AI returned an invalid file upload response');
        const receipt = result.value;
        const ref = receipt?.file;
        if (typeof receipt?.receiptId !== 'string' || !receipt.receiptId.trim() ||
          typeof ref?.attachmentId !== 'string' || !ref.attachmentId.trim() || typeof ref.name !== 'string' ||
          !Number.isSafeInteger(ref.bytes) || ref.bytes !== file.size) {
          throw new Error('OLDA AI returned an invalid or incomplete upload receipt');
        }
        return { receiptId: receipt.receiptId, file: { attachmentId: ref.attachmentId, name: ref.name, bytes: ref.bytes } };
      });
      staged.set(file, pending);
      pending.catch(() => { if (staged.get(file) === pending) staged.delete(file); });
    }
    return pending;
  }

  return {
    get supportsAttachments() { return typeof ctx.fileUpload?.upload === 'function'; },

    async startAnalysis(input) {
      if (!input || typeof input !== 'object' || Array.isArray(input)) {
        throw new TypeError('Analysis parameters must include prompt');
      }
      const prompt = nonempty(input.prompt, 'prompt');
      if (input.brief !== undefined && (!input.brief || typeof input.brief !== 'object' || Array.isArray(input.brief))) {
        throw new TypeError('brief must be an object');
      }
      if (input.sessionId !== undefined) nonempty(input.sessionId, 'sessionId');
      if (input.requestId !== undefined) nonempty(input.requestId, 'requestId');
      const files = filesFor(input.attachments);
      const requestId = input.requestId ?? globalThis.crypto.randomUUID();
      let sessionId = input.sessionId;
      if (sessionId === undefined) {
        const options = {};
        for (const key of ['agentPreset', 'cwd', 'workspaceId']) {
          const value = input[key] ?? config[key];
          if (value !== undefined && value !== '') options[key] = nonempty(value, key);
        }
        if (options.cwd !== undefined && options.workspaceId !== undefined) {
          throw new TypeError('Specify cwd or workspaceId for session creation');
        }
        if (options.cwd === undefined && options.workspaceId === undefined) {
          const inherited = currentDirectory();
          if (inherited !== undefined) options.cwd = inherited;
        }
        sessionId = await ctx.sessions.create(options);
      }
      nonempty(sessionId, 'sessionId');
      const attachments = files.map(file => fileMetadata(file));
      const content = [{ type: 'text', text: prompt }];
      let stage = 'upload';
      try {
        for (let index = 0; index < files.length; index += 1) {
          const uploaded = await uploadFile(sessionId, files[index]);
          attachments[index] = fileMetadata(files[index], uploaded);
          content.push({ type: 'file', receiptId: uploaded.receiptId });
        }
        stage = 'prompt';
        const result = await ctx.remote.session.prompt({
          requestId,
          sessionId,
          mode: 'queue',
          content,
          clientTimeZone: timeZone(),
        });
        if (result?.ok !== true) {
          throw result?.error ?? new Error('OLDA AI returned an invalid prompt admission response');
        }
        if (result.value?.accepted !== true) {
          throw new Error('OLDA AI did not accept the analysis prompt');
        }
      } catch (cause) {
        const error = new Error(cause?.message || String(cause), { cause });
        error.name = 'AnalysisSubmissionError';
        error.sessionId = sessionId;
        error.requestId = requestId;
        error.stage = stage;
        if (attachments.length) error.attachments = attachments;
        if (cause?.code !== undefined) error.code = cause.code;
        if (cause?.details !== undefined) error.details = cause.details;
        if (cause?.details?.reason === 'FILE_NOT_STAGED') stagedUploads.delete(sessionId);
        throw error;
      }
      const staged = stagedUploads.get(sessionId);
      for (const file of files) staged?.delete(file);
      return { sessionId, requestId, submittedAt: new Date().toISOString(), status: 'submitted',
        ...(attachments.length ? { attachments } : {}) };
    },

    openSession(sessionId) {
      ctx.uiWorkspace.openSession(nonempty(sessionId, 'sessionId'));
    },

    openConversation() {
      ctx.layout.selectPanel(null);
    },
  };
}

module.exports = { createDshBridge };
