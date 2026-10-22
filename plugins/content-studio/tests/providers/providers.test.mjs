import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

const providerModule = await import('../../src/providers/index.js').catch(() => ({}));
function registry(config = configured(), options = {}) {
  assert.equal(typeof providerModule.createProviderRegistry, 'function', 'Provider registry implementation is missing');
  return providerModule.createProviderRegistry(config, { env: { MINIMAX_API_KEY: 'test-minimax-secret', ARK_API_KEY: 'test-ark-secret' }, ...options });
}
function configured() {
  return {
    minimax: { enabled: true, imageModel: 'image-01', textModel: 'MiniMax-M2.7', videoModel: 'MiniMax-Hailuo-2.3', speechModel: 'speech-2.8-hd', voiceId: 'English_expressive_narrator' },
    seedance: { enabled: true, videoModel: 'doubao-seedance-2-0-260128' },
  };
}
const ok = { status_code: 0, status_msg: 'success' };
const imageURL = 'https://filecdn.minimax.chat/test/image.png';
const videoURL = 'https://ark-content-generation-cn-beijing.tos-cn-beijing.volces.com/test.mp4?signature=sample';
const imageBytes = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
const videoBytes = Buffer.from('000000186674797069736f6d0000020069736f6d69736f32', 'hex');

test('Ark 404 errors distinguish model access, activation and endpoint failures without exposing response messages', async () => {
  for (const [code, explanation] of [
    ['ModelNotOpen', /尚未开通/],
    ['InvalidEndpointOrModel.NotFound', /不存在或当前密钥无权访问/],
    ['InvalidEndpointOrModel.ModelIDAccessDisabled', /Endpoint ID/],
    ['PathNotFound', /接口路径/],
  ]) {
    let calls = 0;
    const api = registry({ seedream: { enabled: true, imageModel: 'doubao-seedream-4-5-251128' } }, { fetchImpl: async () => {
      calls++;
      return Response.json({ error: { code, message: 'private upstream message test-ark-secret' } }, { status: 404 });
    } });
    await assert.rejects(api.submitImage({ provider: 'seedream', prompt: 'Cup', size: '2K' }), error => {
      assert.equal(error.code, 'PROVIDER_HTTP_ERROR');
      assert.equal(error.httpStatus, 404);
      assert.match(error.message, explanation);
      assert.ok(error.message.includes(code));
      assert.doesNotMatch(JSON.stringify(error), /test-ark-secret|private upstream/);
      return true;
    });
    assert.equal(calls, 1);
  }
});

test('unrecognized and oversized provider error bodies keep the bounded HTTP fallback', async () => {
  for (const body of ['<html>secret</html>', JSON.stringify({ error: { code: 'test-ark-secret', message: 'secret' } }), 'x'.repeat(20000)]) {
    const api = registry(configured(), { fetchImpl: async () => new Response(body, { status: 404 }) });
    await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'Cup' }), error => {
      assert.equal(error.message, '供应商接口返回 HTTP 404。');
      assert.doesNotMatch(JSON.stringify(error), /secret/);
      return true;
    });
  }
});

async function server(t, handler) {
  const seen = [];
  const instance = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const text = Buffer.concat(chunks).toString();
    const entry = { method: req.method, path: req.url, headers: req.headers, body: text ? JSON.parse(text) : undefined };
    seen.push(entry);
    try { await handler(entry, res); } catch { res.writeHead(500); res.end('{}'); }
  });
  await new Promise(resolve => instance.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { instance.closeAllConnections(); instance.close(resolve); }));
  const base = `http://127.0.0.1:${instance.address().port}`;
  const fetchImpl = (input, init) => {
    const actual = new URL(input);
    return fetch(base + actual.pathname + actual.search, { ...init, headers: { ...init?.headers, 'x-original-host': actual.hostname } });
  };
  return { seen, fetchImpl };
}
function json(res, value, status = 200) { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(value)); }

// Catches exposing an unconfigured model as callable, or leaking credentials into UI state.
test('model availability depends on enabled configuration, key and model without exposing credentials', () => {
  const models = registry().listModels();
  assert.equal(models.filter(item => item.configured).length, 5);
  assert.equal(models.find(item => item.kind === 'image').capabilities.productReference, false);
  assert.equal(JSON.stringify(models).includes('test-minimax-secret'), false);
  const missing = registry(configured(), { env: {} }).listModels();
  assert.ok(missing.every(item => !item.configured));
});

// Catches credential-free requests or accidental use of an unconfigured model.
test('missing keys, disabled providers and mismatched models fail before HTTP', async t => {
  const local = await server(t, (_, res) => json(res, {}));
  await assert.rejects(registry(configured(), { ...local, env: {} }).submitImage({ provider: 'minimax', prompt: 'A cup' }), { code: 'PROVIDER_NOT_CONFIGURED' });
  await assert.rejects(registry({ minimax: { enabled: false } }, local).submitImage({ provider: 'minimax', prompt: 'A cup' }), { code: 'PROVIDER_NOT_CONFIGURED' });
  await assert.rejects(registry(configured(), local).submitVideo({ provider: 'seedance', model: 'unconfigured-model', prompt: 'A cup' }), { code: 'MODEL_NOT_CONFIGURED' });
  assert.equal(local.seen.length, 0);
});

// Catches an incorrect MiniMax image payload or accepting an empty successful response.
test('MiniMax text image generation sends the official payload and preserves partial results', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'trace-img', data: { image_urls: [imageURL] }, metadata: { failed_count: '1', success_count: '1' }, base_resp: ok }));
  const result = await registry(configured(), local).submitImage({ provider: 'minimax', prompt: 'A ceramic cup', ratio: '4:3', count: 2 });
  assert.equal(result.status, 'partial');
  assert.equal(result.outputs[0].url, imageURL);
  assert.equal(result.failedCount, 1);
  assert.equal(local.seen[0].method, 'POST');
  assert.equal(local.seen[0].path, '/v1/image_generation');
  assert.equal(local.seen[0].headers['x-original-host'], 'api.minimax.cn');
  assert.equal(local.seen[0].headers.authorization, 'Bearer test-minimax-secret');
  assert.deepEqual(local.seen[0].body, { model: 'image-01', prompt: 'A ceramic cup', aspect_ratio: '4:3', response_format: 'url', n: 2, prompt_optimizer: false });
});

// Catches silently discarding product reference photos or claiming controlled avatars.
test('unsupported product edits and unconfigured digital humans never call a paid endpoint', async t => {
  const local = await server(t, (_, res) => json(res, {}));
  const api = registry(configured(), local);
  await assert.rejects(api.submitImage({ provider: 'minimax', prompt: 'Same product', referenceImages: ['data:image/png;base64,aGVsbG8='] }), { code: 'UNSUPPORTED' });
  await assert.rejects(api.submitVideo({ provider: 'seedance', mode: 'digital-human', prompt: 'Presenter speaks' }), { code: 'PROVIDER_NOT_CONFIGURED' });
  assert.equal(local.seen.length, 0);
});

// Catches omitting data URL references, wrong roles, wrong endpoint or duration coercion.
test('Seedance submits image references as documented content and records the task ID', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'cgt-one' }));
  const reference = 'data:image/png;base64,aGVsbG8=';
  const result = await registry(configured(), local).submitVideo({ provider: 'seedance', prompt: 'Rotate the cup', duration: 5, ratio: '9:16', resolution: '720p', images: [{ url: reference, role: 'first_frame' }], generateAudio: false });
  assert.deepEqual(result, { provider: 'seedance', taskId: 'cgt-one', status: 'submitted' });
  assert.equal(local.seen[0].path, '/api/v3/contents/generations/tasks');
  assert.equal(local.seen[0].headers.authorization, 'Bearer test-ark-secret');
  assert.deepEqual(local.seen[0].body, { model: 'doubao-seedance-2-0-260128', content: [{ type: 'text', text: 'Rotate the cup' }, { type: 'image_url', image_url: { url: reference }, role: 'first_frame' }], duration: 5, ratio: '9:16', resolution: '720p', generate_audio: false });
});

// Catches resubmitting on restart, downloading with a bearer key, or incomplete downloads.
test('a fresh registry resumes Seedance by GET and downloads bytes without API authorization', async t => {
  const local = await server(t, (req, res) => {
    if (req.path.startsWith('/api/v3/')) return json(res, { id: 'cgt-restored', status: 'succeeded', content: { video_url: videoURL }, error: null });
    res.writeHead(200, { 'content-type': 'video/mp4' }); res.end(videoBytes);
  });
  const api = registry(configured(), local);
  const result = await api.pollVideo({ provider: 'seedance', taskId: 'cgt-restored' });
  assert.equal(result.status, 'succeeded');
  const output = await api.downloadOutput({ provider: 'seedance', url: result.outputs[0].url });
  assert.deepEqual(output.bytes, videoBytes);
  assert.equal(local.seen[0].method, 'GET');
  assert.equal(local.seen[0].path, '/api/v3/contents/generations/tasks/cgt-restored');
  assert.equal(local.seen[1].headers.authorization, undefined);
  assert.ok(local.seen.every(entry => entry.method === 'GET'));
});

// Catches losing failure/cancel/expiry statuses or presenting unknown provider status as success.
test('Seedance terminal and queued states are preserved and unknown states are rejected', async t => {
  const local = await server(t, (req, res) => json(res, { id: 'cgt-test', status: req.path.split('/').at(-1), error: { code: 'TaskError', message: 'failure' } }));
  const api = registry(configured(), local);
  for (const status of ['queued', 'running', 'failed', 'cancelled', 'expired']) {
    assert.equal((await api.pollVideo({ provider: 'seedance', taskId: status })).status, status);
  }
  await assert.rejects(api.pollVideo({ provider: 'seedance', taskId: 'invented-status' }), { code: 'INVALID_RESPONSE' });
});

// Catches confusing MiniMax task IDs and file IDs or using the wrong file download API.
test('MiniMax video generation normalizes resolution then exchanges successful file IDs', async t => {
  const local = await server(t, (req, res) => {
    if (req.method === 'POST') return json(res, { task_id: 'mm-one', base_resp: ok });
    if (req.path.startsWith('/v1/query/')) return json(res, { task_id: 'mm-one', status: 'Success', file_id: 'file-one', base_resp: ok });
    json(res, { file: { file_id: 'file-one', download_url: 'https://filecdn.minimax.chat/one.mp4' }, base_resp: ok });
  });
  const api = registry(configured(), local);
  const submitted = await api.submitVideo({ provider: 'minimax', prompt: 'Cup on table', duration: 6, resolution: '1080p', firstFrameImage: 'data:image/png;base64,aGVsbG8=' });
  assert.equal(submitted.taskId, 'mm-one');
  assert.equal(local.seen[0].body.resolution, '1080P');
  assert.equal(local.seen[0].body.first_frame_image, 'data:image/png;base64,aGVsbG8=');
  const result = await api.pollVideo({ provider: 'minimax', taskId: submitted.taskId });
  assert.equal(result.outputs[0].url, 'https://filecdn.minimax.chat/one.mp4');
  assert.equal(local.seen[1].path, '/v1/query/video_generation?task_id=mm-one');
  assert.equal(local.seen[2].path, '/v1/files/retrieve?file_id=file-one');
});

// Catches malformed durations/roles/references or unsupported parameters being silently dropped.
test('invalid video inputs and unavailable Hailuo options fail before payment', async t => {
  const local = await server(t, (_, res) => json(res, {}));
  const api = registry(configured(), local);
  for (const request of [
    { provider: 'seedance', duration: 100 },
    { provider: 'seedance', images: [{ url: 'E:/private/image.png', role: 'first_frame' }] },
    { provider: 'seedance', images: [{ url: 'data:image/png;base64,aA==', role: 'last_frame' }] },
    { provider: 'seedance', images: [{ url: 'data:image/png;base64,aA==', role: 'first_frame' }, { url: 'data:image/png;base64,aA==', role: 'reference_image' }] },
    { provider: 'minimax', duration: 10, resolution: '1080p' },
    { provider: 'minimax', ratio: '9:16' },
    { provider: 'minimax', generateAudio: true },
  ]) await assert.rejects(api.submitVideo({ prompt: 'A cup', ...request }), error => ['INVALID_INPUT', 'UNSUPPORTED'].includes(error.code));
  assert.equal(local.seen.length, 0);
});

// Catches returning hex strings as audio bytes or substituting a voice the user did not configure.
test('video narration uses MiniMax TTS and decodes complete hexadecimal audio', async t => {
  const bytes = Buffer.from('49443304000000000000', 'hex');
  const local = await server(t, (_, res) => json(res, { data: { audio: bytes.toString('hex'), status: 2 }, extra_info: { audio_format: 'mp3', audio_length: 1250 }, base_resp: ok }));
  const result = await registry(configured(), local).synthesizeSpeech({ provider: 'minimax', text: 'Meet your new cup.' });
  assert.deepEqual(result.outputs[0].bytes, bytes);
  assert.equal(result.outputs[0].durationMs, 1250);
  assert.equal(local.seen[0].path, '/v1/t2a_v2');
  assert.equal(local.seen[0].body.voice_setting.voice_id, 'English_expressive_narrator');
  assert.equal(local.seen[0].body.stream, false);
  assert.equal(local.seen[0].body.output_format, 'hex');
});

// Catches accepting truncated or malformed TTS as a completed usable output.
test('malformed audio and missing final TTS status are rejected', async t => {
  let variant = 'audio';
  const local = await server(t, (_, res) => json(res, { data: { audio: variant === 'audio' ? 'not-hex' : '49443300', status: variant === 'audio' ? 2 : 1 }, base_resp: ok }));
  const api = registry(configured(), local);
  await assert.rejects(api.synthesizeSpeech({ provider: 'minimax', text: 'Hello' }), { code: 'INVALID_RESPONSE' });
  variant = 'status';
  await assert.rejects(api.synthesizeSpeech({ provider: 'minimax', text: 'Hello' }), { code: 'INVALID_RESPONSE' });
});

// Catches zero/negative/typed metadata bypassing real local audio measurement before video payment.
test('missing or invalid TTS duration metadata is omitted so the host measures the actual file', async t => {
  let duration;
  const local = await server(t, (_, res) => json(res, { data: { audio: '49443304000000000000', status: 2 }, extra_info: { audio_length: duration }, base_resp: ok }));
  const api = registry(configured(), local);
  for (duration of [undefined, 0, -100, '1250']) {
    const result = await api.synthesizeSpeech({ provider: 'minimax', text: 'Hello' });
    assert.equal(Object.hasOwn(result.outputs[0], 'durationMs'), false);
    assert.ok(Buffer.isBuffer(result.outputs[0].bytes));
  }
});

// Catches fabricated local scripts, invalid model JSON, or leaking internal model reasoning.
test('video planning calls the text model and validates editable shot JSON', async t => {
  let valid = true;
  const local = await server(t, (_, res) => json(res, { id: 'chat-one', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: valid ? '<think>private reasoning</think>\n```json\n{"title":"Cup demo","shots":[{"prompt":"Cup closeup","narration":"Meet this cup","duration":5}]}\n```' : '{"title":"Cup demo","shots":[{"duration":-1}]}' } }] }));
  const api = registry(configured(), local);
  const result = await api.planVideo({ provider: 'minimax', prompt: 'Show the blue cup' });
  assert.equal(result.shots[0].duration, 5);
  assert.equal(JSON.stringify(result).includes('private reasoning'), false);
  assert.equal(local.seen[0].path, '/v1/chat/completions');
  assert.equal(local.seen[0].body.model, 'MiniMax-M2.7');
  valid = false;
  await assert.rejects(api.planVideo({ provider: 'minimax', prompt: 'Show cup' }), { code: 'INVALID_RESPONSE' });
});

// Catches a paid plan ignoring the user's selected runtime or being silently regenerated to meet it.
test('explicit planning duration is sent to the model and the returned shot total must match exactly', async t => {
  const local = await server(t, (_, res) => json(res, { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ title: 'Ten seconds', shots: [
    { prompt: 'Cup closeup', narration: 'Look', duration: 4 }, { prompt: 'Cup rotation', narration: 'Turn', duration: 6 },
  ] }) } }] }));
  const api = registry(configured(), local);
  const result = await api.planVideo({ prompt: 'Show the cup', duration: 10 });
  assert.equal(result.shots.reduce((sum, shot) => sum + shot.duration, 0), 10);
  for (const message of local.seen[0].body.messages) assert.match(message.content, /目标总时长[：:] ?10 秒/);
  await assert.rejects(api.planVideo({ prompt: 'Show the cup', duration: 25 }), error => error.code === 'INVALID_RESPONSE' && error.message.includes('25') && error.message.includes('10'));
  assert.equal(local.seen.length, 2, 'a wrong-duration response must not cause another paid request');
  for (const duration of [0, -1, 301, 1.5, '25']) await assert.rejects(api.planVideo({ prompt: 'Show the cup', duration }), { code: 'INVALID_INPUT' });
  assert.equal(local.seen.length, 2);
});

// Catches replaying a submission after transport failure or leaking provider response secrets.
test('HTTP failures do not retry paid requests and returned diagnostics redact secrets', async t => {
  const local = await server(t, (_, res) => json(res, { error: { code: 'InvalidApiKey', message: 'test-ark-secret' } }, 401));
  const api = registry(configured(), local);
  await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'A cup' }), error => error.code === 'PROVIDER_HTTP_ERROR' && error.httpStatus === 401 && !JSON.stringify(error).includes('test-ark-secret') && !error.message.includes('test-ark-secret'));
  assert.equal(local.seen.length, 1);
  const broken = registry(configured(), { fetchImpl: async () => { throw new TypeError('test-ark-secret'); } });
  await assert.rejects(broken.submitVideo({ provider: 'seedance', prompt: 'A cup' }), error => error.code === 'AMBIGUOUS_SUBMISSION' && error.ambiguous === true && error.retryable === false && !error.message.includes('test-ark-secret'));
});

// Catches MiniMax errors with HTTP 200 being treated as successful generation.
test('MiniMax business errors and missing task IDs are not successes', async t => {
  let value = { base_resp: { status_code: 1004, status_msg: 'Authentication failed test-minimax-secret' } };
  const local = await server(t, (_, res) => json(res, value));
  const api = registry(configured(), local);
  await assert.rejects(api.submitImage({ provider: 'minimax', prompt: 'A cup' }), { code: 'PROVIDER_API_ERROR' });
  value = { base_resp: ok };
  await assert.rejects(api.submitVideo({ provider: 'minimax', prompt: 'A cup' }), { code: 'AMBIGUOUS_SUBMISSION' });
});

// Catches SSRF, accepting an unrelated vendor CDN URL, or following a redirect with a secret.
test('downloads require returned supplier URLs and reject redirects', async t => {
  const local = await server(t, (req, res) => {
    if (req.path.startsWith('/v1/image_')) return json(res, { id: 'image-one', data: { image_urls: [imageURL] }, base_resp: ok });
    res.writeHead(302, { location: 'http://127.0.0.1/private' }); res.end();
  });
  const api = registry(configured(), local);
  for (const url of ['http://127.0.0.1/secrets', 'https://filecdn.minimax.chat/unrelated.png', 'https://filecdn.minimax.chat.attacker.example/leak']) {
    await assert.rejects(api.downloadOutput({ provider: 'minimax', url }), { code: 'UNSAFE_OUTPUT_URL' });
  }
  assert.equal(local.seen.length, 0);
  await api.submitImage({ provider: 'minimax', prompt: 'A cup' });
  await assert.rejects(api.downloadOutput({ provider: 'minimax', url: imageURL }), { code: 'UNSAFE_OUTPUT_URL' });
  assert.equal(local.seen.length, 2);
});

// Catches HTML error pages, empty bodies or oversized files being saved as works.
test('downloads verify media signatures and enforce limits while reading', async t => {
  let bytes = imageBytes;
  const local = await server(t, (req, res) => {
    if (req.path.startsWith('/v1/image_')) return json(res, { id: 'image-two', data: { image_urls: [imageURL] }, base_resp: ok });
    res.writeHead(200, { 'content-type': 'image/png' }); res.end(bytes);
  });
  const api = registry(configured(), local);
  await api.submitImage({ provider: 'minimax', prompt: 'A cup' });
  assert.deepEqual((await api.downloadOutput({ provider: 'minimax', url: imageURL })).bytes, imageBytes);
  bytes = Buffer.from('<html>not an image</html>');
  await assert.rejects(api.downloadOutput({ provider: 'minimax', url: imageURL }), { code: 'INVALID_MEDIA' });
  bytes = imageBytes;
  await assert.rejects(api.downloadOutput({ provider: 'minimax', url: imageURL, maxBytes: 8 }), { code: 'OUTPUT_TOO_LARGE' });
});

// Catches losing shared Ark credentials, product reference images or the edit source.
test('Seedream uses shared Ark configuration and submits product image edits through images/generations', async t => {
  const seedreamURL = 'https://ark-content-generation-cn-beijing.tos-cn-beijing.volces.com/product.png';
  const local = await server(t, (_, res) => json(res, { model: 'doubao-seedream-4-5-251128', created: 1784696685, data: [{ url: seedreamURL, size: '2304x1728' }], usage: { generated_images: 1 } }));
  const api = registry({ ark: { enabled: true, imageModel: 'doubao-seedream-4-5-251128', videoModel: 'doubao-seedance-2-0-260128' } }, local);
  const images = ['data:image/png;base64,aGVsbG8=', 'https://arkdocs.tos-cn-beijing.volces.com/product.png'];
  const models = api.listModels();
  assert.equal(models.find(item => item.provider === 'seedream')?.capabilities.productReference, true, 'Seedream product reference generation is missing');
  assert.equal(models.find(item => item.provider === 'seedance')?.configured, true);
  const result = await api.submitImage({ provider: 'seedream', mode: 'edit', prompt: 'Keep the cup and replace the background', referenceImages: images, ratio: '4:3', count: 1 });
  assert.equal(result.status, 'succeeded');
  assert.equal(result.outputs[0].url, seedreamURL);
  assert.equal(local.seen[0].headers.authorization, 'Bearer test-ark-secret');
  assert.equal(local.seen[0].path, '/api/v3/images/generations');
  assert.deepEqual(local.seen[0].body, { model: 'doubao-seedream-4-5-251128', prompt: 'Keep the cup and replace the background', image: images, size: '2304x1728', response_format: 'url', sequential_image_generation: 'disabled', stream: false });
});

// Catches replacing failed batch outputs with placeholders or silently requesting the wrong count.
test('Seedream group images preserve partial failures without making extra paid requests', async t => {
  const local = await server(t, (_, res) => json(res, { model: 'doubao-seedream-4-5-251128', data: [{ url: 'https://ark-content-generation-cn-beijing.tos-cn-beijing.volces.com/one.png', size: '2048x2048' }, { error: { code: 'ContentFilter', message: 'blocked' } }], usage: { generated_images: 1 } }));
  const api = registry({ ark: { enabled: true, imageModel: 'doubao-seedream-4-5-251128' } }, local);
  const result = await api.submitImage({ provider: 'seedream', prompt: 'Three product shots', count: 3, size: '2K' });
  assert.equal(result.status, 'partial');
  assert.equal(result.failedCount, 2);
  assert.equal(result.outputs.length, 1);
  assert.equal(local.seen[0].body.sequential_image_generation, 'auto');
  assert.deepEqual(local.seen[0].body.sequential_image_generation_options, { max_images: 3 });
  assert.equal(local.seen.length, 1);
});

// Catches invalid source paths, incompatible model capabilities or small output resolution causing a paid call.
test('Seedream validates reference counts, sizes and explicit model profiles before HTTP', async t => {
  const local = await server(t, (_, res) => json(res, {}));
  const api = registry({ ark: { enabled: true, imageModel: 'doubao-seedream-4-5-251128' } }, local);
  for (const request of [
    { referenceImages: ['E:/private/photo.png'] },
    { referenceImages: Array(15).fill('data:image/png;base64,aA==') },
    { size: '512x512' },
    { size: '2048x2048', ratio: '4:3' },
    { mode: 'edit' },
  ]) await assert.rejects(api.submitImage({ provider: 'seedream', prompt: 'A cup', ...request }), { code: 'INVALID_INPUT' });
  const pro = registry({ ark: { enabled: true, imageModel: 'doubao-seedream-5-0-pro-260628' } }, local);
  await assert.rejects(pro.submitImage({ provider: 'seedream', prompt: 'A cup', count: 2 }), { code: 'UNSUPPORTED' });
  const unknown = registry({ ark: { enabled: true, imageModel: 'ep-user-endpoint' } }, local);
  await assert.rejects(unknown.submitImage({ provider: 'seedream', prompt: 'A cup' }), { code: 'UNSUPPORTED' });
  assert.equal(local.seen.length, 0);
});

// Catches shutdown continuing to send new billable requests or ignoring polling cancellation.
test('caller cancellation blocks new submissions and interrupts in-flight task polling', async t => {
  const local = await server(t, (_, res) => { setTimeout(() => json(res, { id: 'cgt-one', status: 'running' }), 250).unref(); });
  const api = registry(configured(), local);
  const cancelled = new AbortController();
  cancelled.abort();
  await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'A cup', signal: cancelled.signal }), { code: 'ABORTED' });
  assert.equal(local.seen.length, 0);
  const active = new AbortController();
  const polling = api.pollVideo({ provider: 'seedance', taskId: 'cgt-one', signal: active.signal });
  setTimeout(() => active.abort(), 30).unref();
  await assert.rejects(polling, { code: 'ABORTED' });
});

// Catches preflight cutting shots to durations or reference counts that the paid adapter cannot accept.
test('published video capabilities match enforced model-specific request boundaries', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'cgt-capabilities' }));
  const api = registry(configured(), local);
  const seedance = api.listModels().find(item => item.provider === 'seedance').capabilities;
  assert.equal(seedance.minDuration, 4);
  assert.equal(seedance.maxDuration, 15);
  assert.deepEqual(seedance.resolutions, ['480p', '720p', '1080p', '4k']);
  assert.equal(seedance.referenceImages, true);
  assert.equal(seedance.maxImages, 9);
  assert.equal(seedance.nativeAudio, true);
  await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'Cup', duration: seedance.minDuration - 1 }), { code: 'INVALID_INPUT' });
  await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'Cup', duration: seedance.maxDuration + 1 }), { code: 'INVALID_INPUT' });
  const hailuo = api.listModels().find(item => item.provider === 'minimax' && item.kind === 'video').capabilities;
  assert.equal(hailuo.minDuration, 6);
  assert.equal(hailuo.maxDuration, 10);
  assert.deepEqual(hailuo.durations, [6, 10]);
  assert.deepEqual(hailuo.resolutions, ['768P', '1080P']);
  assert.deepEqual(hailuo.resolutionDurations['1080P'], [6]);
  assert.equal(hailuo.nativeAudio, false);
  assert.equal(hailuo.maxImages, 1);
  assert.equal(hailuo.referenceImages, false);
  const capped = registry({ ark: { enabled: true, videoModel: 'ep-opened', videoCapabilities: { minDuration: 5, maxDuration: 8, resolutions: ['720p'], referenceImages: false, maxImages: 2, nativeAudio: false } } }, local);
  assert.equal(capped.listModels()[0].capabilities.maxDuration, 8);
  await assert.rejects(capped.submitVideo({ provider: 'seedance', prompt: 'Cup', duration: 9 }), { code: 'INVALID_INPUT' });
  assert.equal(local.seen.length, 0);
});

// Catches offering a size or product reference count that a selected image model rejects after payment.
test('published image capabilities distinguish MiniMax and Seedream model limits', () => {
  const api = registry({ minimax: { enabled: true, imageModel: 'image-01' }, ark: { enabled: true, imageModel: 'doubao-seedream-4-5-251128' } });
  const models = api.listModels();
  const mini = models.find(item => item.provider === 'minimax').capabilities;
  assert.equal(mini.maxReferenceImages, 0);
  assert.ok(mini.ratios.includes('4:3'));
  const dream = models.find(item => item.provider === 'seedream').capabilities;
  assert.equal(dream.maxReferenceImages, 14);
  assert.deepEqual(dream.sizes, ['2K', '4K']);
  assert.equal(dream.maxImages, 15);
  const pro = registry({ ark: { enabled: true, imageModel: 'doubao-seedream-5-0-pro-260628' } }).listModels()[0].capabilities;
  assert.equal(pro.maxReferenceImages, 10);
  assert.equal(pro.maxImages, 1);
  assert.deepEqual(pro.sizes, ['1K', '1.5K', '2K']);
});

// Catches an accepted image being regenerated for payment after a restart when only its download failed.
test('trusted stored supplier outputs can be restored for download without generation or API credentials', async t => {
  const local = await server(t, (_, res) => { res.writeHead(200, { 'content-type': 'image/png' }); res.end(imageBytes); });
  const api = registry({}, { ...local, env: {} });
  assert.equal(typeof api.restoreOutput, 'function', 'Stored supplier output restoration is missing');
  api.restoreOutput({ provider: 'minimax', url: imageURL, kind: 'image' });
  const restored = await api.downloadOutput({ provider: 'minimax', url: imageURL });
  assert.deepEqual(restored.bytes, imageBytes);
  assert.equal(local.seen.length, 1);
  assert.equal(local.seen[0].method, 'GET');
  assert.equal(local.seen[0].headers.authorization, undefined);
  for (const url of ['http://127.0.0.1/private', 'https://attacker.example/image.png', 'https://filecdn.minimax.chat.attacker.example/image.png']) {
    assert.throws(() => api.restoreOutput({ provider: 'minimax', url, kind: 'image' }), { code: 'UNSAFE_OUTPUT_URL' });
  }
  assert.equal(local.seen.length, 1);
});

const actorConfig = { index: 0, id: 'host-actor', name: '已批准演员', assetId: 'asset-approved-actor' };
function configuredWithActor() {
  return { ...configured(), ark: { enabled: true, avatars: [actorConfig] }, minimax: { ...configured().minimax, visionModel: 'MiniMax-M3' } };
}

// Catches treating unconfigured demonstration portraits as actual vendor actor identities.
test('actor listing exposes only explicit unique approved asset mappings', () => {
  const api = registry(configuredWithActor());
  assert.equal(typeof api.listActors, 'function', 'Approved actor mapping support is missing');
  assert.deepEqual(api.listActors(), [{ index: 0, id: 'host-actor', name: '已批准演员', assetUrl: 'asset://asset-approved-actor' }]);
  assert.deepEqual(registry().listActors(), []);
  const duplicate = registry({ ark: { avatars: [actorConfig, { ...actorConfig, id: 'other' }] } });
  assert.throws(() => duplicate.listActors(), { code: 'INVALID_INPUT' });
  assert.throws(() => registry({ ark: { avatars: [{ ...actorConfig, assetId: 'https://example.com/actor.jpg' }] } }).listActors(), { code: 'INVALID_INPUT' });
});

// Catches sending ordinary images as fixed actors or dropping reference narration during actor generation.
test('approved actor generation sends its asset and reference narration without claiming precise lip sync', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'cgt-actor' }));
  const api = registry(configuredWithActor(), local);
  const audio = 'data:audio/wav;base64,UklGRmFrZQ==';
  assert.equal(typeof api.listActors, 'function', 'Approved actor mapping support is missing');
  const actor = api.listActors()[0];
  const result = await api.submitVideo({ provider: 'seedance', mode: 'digital-human', actorAssetUrl: actor.assetUrl, prompt: '图片1的人物介绍图片2中的杯子，台词“这是一只好杯子”，参考音频1。', duration: 6, images: [{ url: actor.assetUrl, role: 'reference_image' }, { url: 'data:image/png;base64,aGVsbG8=', role: 'reference_image' }], audios: [{ url: audio, role: 'reference_audio', duration: 5 }], generateAudio: true });
  assert.equal(result.taskId, 'cgt-actor');
  assert.deepEqual(local.seen[0].body.content.at(-1), { type: 'audio_url', audio_url: { url: audio }, role: 'reference_audio' });
  assert.equal(local.seen[0].body.content[1].image_url.url, actor.assetUrl);
  const capabilities = api.listModels().find(item => item.provider === 'seedance').capabilities;
  assert.equal(capabilities.fixedDigitalHuman, true);
  assert.equal(capabilities.preciseLipSync, false);
});

// Catches the canonical MP3 MIME returned by TTS being rejected or sent under an undocumented audio format.
test('MiniMax MP3 narration can be passed to the approved actor workflow without rewriting its audio bytes', async t => {
  const bytes = Buffer.from('49443304000000000000', 'hex');
  const local = await server(t, (req, res) => req.path === '/v1/t2a_v2'
    ? json(res, { data: { audio: bytes.toString('hex'), status: 2 }, extra_info: { audio_length: 5000 }, base_resp: ok })
    : json(res, { id: 'cgt-narrated-actor' }));
  const api = registry(configuredWithActor(), local);
  const speech = (await api.synthesizeSpeech({ text: 'Here is the cup.' })).outputs[0];
  assert.equal(speech.mimeType, 'audio/mpeg');
  const actor = api.listActors()[0];
  await api.submitVideo({ mode: 'digital-human', actorAssetUrl: actor.assetUrl, images: [{ url: actor.assetUrl, role: 'reference_image' }],
    prompt: 'The actor introduces the cup using reference audio 1.', duration: 6, generateAudio: true,
    audios: [{ url: `data:${speech.mimeType};base64,${speech.bytes.toString('base64')}`, role: 'reference_audio', duration: speech.durationMs / 1000 }] });
  const audioUrl = local.seen[1].body.content.at(-1).audio_url.url;
  assert.equal(audioUrl, `data:audio/mp3;base64,${bytes.toString('base64')}`);
  assert.equal(local.seen.length, 2);
});

// Catches reference video/audio payloads being discarded or incorrectly sent as local paths.
test('Seedance full multimodal references use official video_url and audio_url parts', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'cgt-reference' }));
  const api = registry(configured(), local);
  await api.submitVideo({ provider: 'seedance', prompt: 'Use video1 camera movement and audio1 voice', duration: 8, videos: [{ url: 'https://arkdocs.tos-cn-beijing.volces.com/reference.mp4', role: 'reference_video', duration: 7 }], audios: [{ url: 'data:audio/mp3;base64,SUQzAA==', role: 'reference_audio', duration: 5 }], generateAudio: true });
  assert.deepEqual(local.seen[0].body.content.slice(1), [
    { type: 'video_url', video_url: { url: 'https://arkdocs.tos-cn-beijing.volces.com/reference.mp4' }, role: 'reference_video' },
    { type: 'audio_url', audio_url: { url: 'data:audio/mp3;base64,SUQzAA==' }, role: 'reference_audio' },
  ]);
});

// Catches paid requests with unsupported counts, duration metadata, unauthorized actor assets or mixed frame/reference modes.
test('multimodal reference and actor boundaries reject invalid requests before HTTP', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'wrong' }));
  const api = registry(configuredWithActor(), local);
  const url = 'https://arkdocs.tos-cn-beijing.volces.com/reference.mp4';
  const audio = 'data:audio/wav;base64,UklGRg==';
  const requests = [
    { videos: [{ url: 'data:video/mp4;base64,YQ==', duration: 5 }] },
    { videos: [{ url, duration: 16 }] },
    { videos: Array(4).fill({ url, duration: 2 }) },
    { videos: [{ url }] },
    { videos: [{ url, duration: 5 }], audios: [{ url: audio, duration: 9 }, { url: audio, duration: 9 }] },
    { audios: [{ url: audio, duration: 5 }] },
    { images: [{ url: 'data:image/png;base64,YQ==', role: 'first_frame' }], audios: [{ url: audio, duration: 5 }] },
    { images: [{ url: 'asset://asset-not-configured', role: 'reference_image' }] },
    { mode: 'digital-human', actorAssetUrl: 'asset://asset-approved-actor', images: [{ url: 'data:image/png;base64,YQ==', role: 'reference_image' }] },
    { mode: 'digital-human', actorAssetUrl: 'asset://asset-not-configured', images: [{ url: 'asset://asset-not-configured', role: 'reference_image' }] },
    { mode: 'digital-human', actorAssetUrl: 'asset://asset-approved-actor', images: [{ url: 'asset://asset-approved-actor', role: 'reference_image' }], lipSync: true },
  ];
  for (const request of requests) await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'A cup', duration: 5, ...request }), error => ['INVALID_INPUT', 'UNSUPPORTED', 'PROVIDER_NOT_CONFIGURED', 'UNAPPROVED_ASSET'].includes(error.code));
  assert.equal(local.seen.length, 0);
});

// Catches advertising standard-model resolution limits for Fast/Mini or allowing invalid 2.5 first-frame ratios.
test('Seedance 2.x variants enforce official resolution, ratio and first-frame constraints', async t => {
  const local = await server(t, (_, res) => json(res, { id: 'cgt-variant' }));
  for (const model of ['doubao-seedance-2-0-fast-260128', 'doubao-seedance-2-0-mini-260615']) {
    const api = registry({ ark: { enabled: true, videoModel: model } }, local);
    assert.deepEqual(api.listModels()[0].capabilities.resolutions, ['480p', '720p']);
    await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'A cup', resolution: '1080p' }), { code: 'INVALID_INPUT' });
    await assert.rejects(api.submitVideo({ provider: 'seedance', prompt: 'A cup', ratio: '3:2' }), { code: 'INVALID_INPUT' });
  }
  const newer = registry({ ark: { enabled: true, videoModel: 'doubao-seedance-2-5-260628' } }, local);
  const images = [{ url: 'data:image/png;base64,YQ==', role: 'first_frame' }];
  await assert.rejects(newer.submitVideo({ provider: 'seedance', prompt: 'A cup', images, ratio: '9:16' }), { code: 'INVALID_INPUT' });
  await newer.submitVideo({ provider: 'seedance', prompt: 'A cup', images, ratio: 'adaptive' });
  await newer.submitVideo({ provider: 'seedance', prompt: 'Audio visualization', audios: [{ url: 'data:audio/wav;base64,UklGRg==', duration: 20 }], duration: 20 });
  assert.equal(local.seen.length, 2);
});

// Catches claiming to inspect a reference video while submitting only text to a non-visual model.
test('visual shot planning submits timestamped frames through the configured M3 vision model', async t => {
  const local = await server(t, (_, res) => json(res, { choices: [{ finish_reason: 'stop', message: { content: '{"title":"Visual plan","shots":[{"prompt":"Red cup closeup","narration":"Cup","duration":5}]}' } }] }));
  const api = registry(configuredWithActor(), local);
  const vision = api.listModels().find(item => item.kind === 'vision');
  assert.equal(vision?.id, 'MiniMax-M3');
  assert.equal(vision.capabilities.referenceVideoAnalysis, true);
  const frame = 'data:image/jpeg;base64,/9j/2Q==';
  const result = await api.planVideo({ provider: 'minimax', prompt: 'Analyze the product demonstration', frames: [{ url: frame, time: 0.5 }, { url: frame, time: 1.5 }] });
  assert.equal(result.shots[0].prompt, 'Red cup closeup');
  assert.equal(local.seen[0].body.model, 'MiniMax-M3');
  const content = local.seen[0].body.messages.at(-1).content;
  assert.equal(content.filter(part => part.type === 'image_url').length, 2);
  assert.equal(content.find(part => part.type === 'image_url').image_url.url, frame);
  assert.ok(content.some(part => part.type === 'text' && part.text.includes('0.5')));
});

// Catches direct video inputs being silently discarded or downloaded by the plugin from arbitrary links.
test('M3 planning accepts an explicit HTTPS or small video data URL without plugin-side downloading', async t => {
  const local = await server(t, (_, res) => json(res, { choices: [{ finish_reason: 'stop', message: { content: '{"title":"Video plan","shots":[{"prompt":"Cup rotation","narration":"","duration":5}]}' } }] }));
  const api = registry(configuredWithActor(), local);
  for (const video of ['https://arkdocs.tos-cn-beijing.volces.com/reference.mp4', 'data:video/mp4;base64,YQ==']) {
    await api.planVideo({ prompt: 'Analyze this video', referenceVideo: video });
    assert.equal(local.seen.at(-1).body.messages.at(-1).content.find(part => part.type === 'video_url').video_url.url, video);
  }
  assert.ok(local.seen.every(entry => entry.path === '/v1/chat/completions' && entry.method === 'POST'));
});

// Catches accepting visual work without a visual model or sending inconsistent source types to a paid endpoint.
test('visual planning requires a supported vision model and one validated source representation', async t => {
  const local = await server(t, (_, res) => json(res, {}));
  const frame = { url: 'data:image/jpeg;base64,/9j/2Q==', time: 0.5 };
  await assert.rejects(registry(configured(), local).planVideo({ prompt: 'Analyze', frames: [frame] }), { code: 'PROVIDER_NOT_CONFIGURED' });
  const unsupportedModel = registry({ minimax: { enabled: true, visionModel: 'MiniMax-M2.7' } }, local);
  await assert.rejects(unsupportedModel.planVideo({ prompt: 'Analyze', frames: [frame] }), { code: 'UNSUPPORTED' });
  const api = registry(configuredWithActor(), local);
  for (const request of [
    { frames: Array(13).fill(frame) },
    { frames: [{ url: 'E:/private/image.jpg', time: 1 }] },
    { frames: [{ ...frame, time: -1 }] },
    { frames: [frame], referenceVideo: 'https://arkdocs.tos-cn-beijing.volces.com/reference.mp4' },
    { referenceVideo: 'E:/private/video.mp4' },
  ]) await assert.rejects(api.planVideo({ prompt: 'Analyze', ...request }), { code: 'INVALID_INPUT' });
  assert.equal(local.seen.length, 0);
});
