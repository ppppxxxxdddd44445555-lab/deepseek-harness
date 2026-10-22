import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const exec = promisify(execFile);
const configuredFfmpeg = process.env.FFMPEG_PATH || process.env.OLDAAI_FFMPEG_PATH;
const ffmpegPath = configuredFfmpeg || 'ffmpeg';
const ffmpegAvailable = await exec(ffmpegPath, ['-version'], { windowsHide: true }).then(() => true, () => false);
const mediaTest = (name, fn) => test(name, { skip: !configuredFfmpeg && !ffmpegAvailable ? 'FFmpeg is unavailable; set FFMPEG_PATH or OLDAAI_FFMPEG_PATH to run real media tests' : false }, fn);
const module = await import('../src/media.mjs').catch(() => ({}));
function renderer(options) {
  assert.equal(typeof module.createVideoRenderer, 'function', 'Video composition implementation is missing');
  return module.createVideoRenderer(options);
}
async function ffmpeg(args, options = {}) { return exec(ffmpegPath, ['-hide_banner', '-nostdin', ...args], { windowsHide: true, encoding: 'buffer', maxBuffer: 16 * 1024 * 1024, ...options }); }
async function workspace(t) {
  const diagnostics = path.resolve('.diagnostics');
  await mkdir(diagnostics, { recursive: true });
  const root = await mkdtemp(path.join(diagnostics, 'media-test-'));
  t.after(async () => {
    assert.ok(path.relative(diagnostics, root).startsWith('media-test-'));
    await rm(root, { recursive: true, force: true });
  });
  const workDir = path.join(root, 'render work');
  await mkdir(workDir);
  await writeFile(path.join(workDir, 'keep.txt'), 'must remain');
  return { root, workDir };
}
async function fixtures(root, withAudio = false) {
  // Shell metacharacters in real filenames catch accidental shell invocation or filter interpolation.
  const red = path.join(root, 'red & first.mp4');
  const blue = path.join(root, 'blue second.mp4');
  const audio = path.join(root, 'spoken audio.wav');
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'color=c=red:s=80x80:r=15:d=0.6', ...(withAudio ? ['-f', 'lavfi', '-i', 'sine=frequency=880:duration=0.6', '-c:a', 'aac', '-shortest'] : []), '-c:v', 'mpeg4', '-q:v', '2', '-y', red]);
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'color=c=blue:s=96x64:r=30:d=0.6', '-c:v', 'mpeg4', '-q:v', '2', '-y', blue]);
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.8', '-c:a', 'pcm_s16le', '-y', audio]);
  return { red, blue, audio, clips: [{ path: red, duration: 0.6 }, { path: blue, duration: 0.6 }] };
}
function rms(bytes) {
  let sum = 0;
  for (let i = 0; i + 1 < bytes.length; i += 2) sum += bytes.readInt16LE(i) ** 2;
  return Math.sqrt(sum / Math.max(1, bytes.length / 2));
}
function frequencyPower(bytes, frequency, sampleRate = 16000) {
  let real = 0, imaginary = 0;
  const count = Math.floor(bytes.length / 2);
  for (let index = 0; index < count; index++) {
    const angle = 2 * Math.PI * frequency * index / sampleRate;
    const sample = bytes.readInt16LE(index * 2);
    real += sample * Math.cos(angle); imaginary += sample * Math.sin(angle);
  }
  return (real ** 2 + imaginary ** 2) / Math.max(1, count ** 2);
}

// Catches a missing or unusable local compositor being discovered only after paid video generation.
test('video preflight fails clearly for an unavailable FFmpeg executable', async t => {
  const { root, workDir } = await workspace(t);
  const api = renderer({ ffmpegPath: path.join(root, 'missing ffmpeg.exe'), workDir });
  await assert.rejects(api.check(), error => error.code === 'FFMPEG_UNAVAILABLE' && typeof error.publicMessage === 'string');
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches a cancelled task starting an encoder preflight before its first billable request.
test('video preflight honors cancellation before launching FFmpeg', async t => {
  const { root, workDir } = await workspace(t);
  const api = renderer({ ffmpegPath: path.join(root, 'must not start.exe'), workDir });
  const controller = new AbortController(); controller.abort();
  await assert.rejects(api.check({ signal: controller.signal }), { code: 'ABORTED' });
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches advertising a listed but unusable encoder, and cleanup deleting user-owned work files.
mediaTest('video preflight really encodes and decodes H264 plus AAC and cleans only its own temporary directory', async t => {
  const { workDir } = await workspace(t);
  const result = await renderer({ ffmpegPath, workDir }).check();
  assert.equal(result.available, true);
  assert.ok(['libx264', 'h264_mf'].includes(result.encoder));
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches reversed shots, incompatible frame rates/sizes, missing narration or invalid MP4 output.
mediaTest('composition preserves shot order, normalizes the video and produces decodable narration audio', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const result = await renderer({ ffmpegPath, workDir }).compose({ clips: source.clips, audioPath: source.audio, width: 160, height: 120 });
  assert.equal(result.kind, 'video');
  assert.equal(result.mimeType, 'video/mp4');
  assert.equal(result.extension, 'mp4');
  assert.ok(result.bytes.length > 1000);
  const output = path.join(root, 'final.mp4');
  await writeFile(output, result.bytes);
  const decoded = await ffmpeg(['-i', output, '-f', 'null', '-']);
  const metadata = decoded.stderr.toString();
  assert.match(metadata, /Video: h264/);
  assert.match(metadata, /160x120/);
  assert.match(metadata, /25 fps/);
  assert.match(metadata, /Audio: aac/);
  const first = await ffmpeg(['-v', 'error', '-ss', '0.2', '-i', output, '-frames:v', '1', '-vf', 'scale=1:1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']);
  const second = await ffmpeg(['-v', 'error', '-ss', '0.9', '-i', output, '-frames:v', '1', '-vf', 'scale=1:1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']);
  assert.ok(first.stdout[0] > 150 && first.stdout[1] < 70 && first.stdout[2] < 70, 'first shot should remain red');
  assert.ok(second.stdout[2] > 150 && second.stdout[0] < 70 && second.stdout[1] < 70, 'second shot should remain blue');
  const audio = await ffmpeg(['-v', 'error', '-i', output, '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']);
  assert.ok(audio.stdout.length > 30000);
  assert.ok(rms(audio.stdout.subarray(0, 16000)) > 500, 'narration audio must contain real audible samples');
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
  assert.equal(await readFile(path.join(workDir, 'keep.txt'), 'utf8'), 'must remain');
});

// Catches dropping Seedance native sound when no replacement narration was requested.
mediaTest('composition retains source clip audio and inserts silence only for clips that have no audio', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root, true);
  const result = await renderer({ ffmpegPath, workDir }).compose({ clips: source.clips, width: 160, height: 120 });
  const output = path.join(root, 'native audio.mp4');
  await writeFile(output, result.bytes);
  const early = await ffmpeg(['-v', 'error', '-ss', '0.15', '-i', output, '-t', '0.2', '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']);
  const late = await ffmpeg(['-v', 'error', '-ss', '0.9', '-i', output, '-t', '0.2', '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']);
  assert.ok(rms(early.stdout) > 500);
  assert.ok(rms(late.stdout) < 30);
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches concatenated narration starting the next line early or leaving the original soundtrack underneath.
mediaTest('segmented narration starts each actual voice at its shot time and fills the remaining timeline with silence', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root, true);
  const firstVoice = path.join(root, 'first voice 440.wav');
  const secondVoice = path.join(root, 'second voice 880.wav');
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.18', '-c:a', 'pcm_s16le', '-y', firstVoice]);
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=880:duration=0.18', '-c:a', 'pcm_s16le', '-y', secondVoice]);
  const segments = [{ path: secondVoice, start: 0.8, duration: 0.3 }, { path: firstVoice, start: 0.1, duration: 0.3 }];
  const result = await renderer({ ffmpegPath, workDir }).compose({ clips: source.clips, audioSegments: segments, width: 160, height: 120 });
  assert.equal(segments[0].path, secondVoice, 'caller segment order must not be mutated');
  const output = path.join(root, 'timed narration.mp4');
  await writeFile(output, result.bytes);
  const decoded = await ffmpeg(['-v', 'error', '-i', output, '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']);
  const window = (start, end) => decoded.stdout.subarray(Math.round(start * 16000) * 2, Math.round(end * 16000) * 2);
  const first = window(0.12, 0.24), second = window(0.82, 0.94);
  assert.ok(rms(first) > 500 && rms(second) > 500, 'both narration segments must be audible');
  assert.ok(frequencyPower(first, 440) > frequencyPower(first, 880) * 10, 'first voice belongs in its own time slot');
  assert.ok(frequencyPower(second, 880) > frequencyPower(second, 440) * 10, 'second voice must not begin at the end of the first voice');
  for (const [start, end] of [[0, 0.06], [0.33, 0.39], [0.48, 0.7], [1.13, 1.18]]) {
    assert.ok(rms(window(start, end)) < 30, `timeline ${start}–${end} should be silent`);
  }
  assert.ok(Math.abs(decoded.stdout.length / (16000 * 2) - 1.2) < 0.04, 'the final timeline duration must not change');
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches timing mistakes being silently mixed, truncated or shifted to fit a later shot.
mediaTest('segmented narration rejects overlap, out-of-range windows, incompatible modes and overlong actual audio', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const api = renderer({ ffmpegPath, workDir });
  for (const audioSegments of [
    [], [{ path: source.audio, start: -1, duration: 1 }], [{ path: source.audio, start: 0, duration: 0 }],
    [{ path: source.audio, start: 0.5, duration: 0.8 }],
    [{ path: source.audio, start: 0, duration: 0.8 }, { path: source.audio, start: 0.7, duration: 0.5 }],
  ]) await assert.rejects(api.compose({ clips: source.clips, audioSegments, width: 160, height: 120 }), { code: 'INVALID_MEDIA_INPUT' });
  await assert.rejects(api.compose({ clips: source.clips, audioPath: source.audio, audioSegments: [{ path: source.audio, start: 0, duration: 1 }], width: 160, height: 120 }), { code: 'INVALID_MEDIA_INPUT' });
  await assert.rejects(api.compose({ clips: source.clips, audioSegments: [{ path: source.audio, start: 0, duration: 0.5 }], width: 160, height: 120 }), error => error.code === 'AUDIO_TOO_LONG' && error.publicMessage.includes('配音'));
  await assert.rejects(api.compose({ clips: source.clips, audioSegments: [{ path: source.blue, start: 0, duration: 0.8 }], width: 160, height: 120 }), { code: 'INVALID_MEDIA_INPUT' });
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches silent voiceover truncation or synthesizing extra footage to hide missing clip duration.
mediaTest('composition rejects narration longer than the planned visuals and clips shorter than their requested duration', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const longAudio = path.join(root, 'long narration.wav');
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2', '-c:a', 'pcm_s16le', '-y', longAudio]);
  const api = renderer({ ffmpegPath, workDir });
  await assert.rejects(api.compose({ clips: source.clips, audioPath: longAudio, width: 160, height: 120 }), error => error.code === 'AUDIO_TOO_LONG' && error.publicMessage.includes('配音'));
  await assert.rejects(api.compose({ clips: [{ path: source.red, duration: 2 }], width: 160, height: 120 }), { code: 'CLIP_TOO_SHORT' });
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches network protocols in filenames, invalid output dimensions or cleanup touching input files.
mediaTest('composition accepts local files only and validates clip/dimension inputs without changing source files', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const before = await readFile(source.red);
  const api = renderer({ ffmpegPath, workDir });
  for (const request of [
    { clips: [] },
    { clips: [{ path: 'https://example.com/movie.mp4', duration: 1 }] },
    { clips: [{ path: source.red, duration: -1 }] },
    { clips: source.clips, width: 161, height: 120 },
  ]) await assert.rejects(api.compose(request), { code: 'INVALID_MEDIA_INPUT' });
  assert.deepEqual(await readFile(source.red), before);
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches abandoned FFmpeg processes or leftover temporary files after cancellation.
mediaTest('cancellation rejects before new work and terminates an in-flight FFmpeg process before cleanup completes', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const api = renderer({ ffmpegPath, workDir });
  await api.check();
  const first = new AbortController(); first.abort();
  await assert.rejects(api.compose({ clips: source.clips, signal: first.signal }), { code: 'ABORTED' });
  const active = new AbortController();
  const rendering = api.compose({ clips: source.clips, width: 3840, height: 2160, signal: active.signal });
  setTimeout(() => active.abort(), 25).unref();
  await assert.rejects(rendering, { code: 'ABORTED' });
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches visual analysis using fabricated thumbnails or timestamps unrelated to actual video time.
mediaTest('frame extraction decodes real evenly spaced JPEG frames in source time order', async t => {
  const { root, workDir } = await workspace(t);
  const source = path.join(root, 'source & ordered.mp4');
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'color=c=red:s=96x64:r=25:d=0.6', '-f', 'lavfi', '-i', 'color=c=blue:s=96x64:r=25:d=0.6', '-filter_complex', '[0:v][1:v]concat=n=2:v=1:a=0[v]', '-map', '[v]', '-c:v', 'mpeg4', '-y', source]);
  const api = renderer({ ffmpegPath, workDir });
  assert.equal(typeof api.extractFrames, 'function', 'Reference frame extraction is missing');
  const frames = await api.extractFrames({ path: source, count: 4 });
  assert.equal(frames.length, 4);
  assert.deepEqual(frames.map(frame => Math.round(frame.time * 100)), [15, 45, 75, 105]);
  for (let index = 0; index < frames.length; index++) {
    assert.equal(frames[index].mimeType, 'image/jpeg');
    assert.ok(frames[index].bytes.length > 100);
    const image = path.join(root, `frame-${index}.jpg`);
    await writeFile(image, frames[index].bytes);
    const decoded = await ffmpeg(['-v', 'error', '-i', image, '-vf', 'scale=1:1', '-frames:v', '1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']);
    if (index < 2) assert.ok(decoded.stdout[0] > 150 && decoded.stdout[2] < 70);
    else assert.ok(decoded.stdout[2] > 150 && decoded.stdout[0] < 70);
  }
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches unbounded extraction requests, remote inputs or source audio being mislabeled as video frames.
mediaTest('frame extraction validates frame counts and local video input without altering originals', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const original = await readFile(source.red);
  const api = renderer({ ffmpegPath, workDir });
  assert.equal(typeof api.extractFrames, 'function', 'Reference frame extraction is missing');
  for (const count of [0, 13, 2.5]) await assert.rejects(api.extractFrames({ path: source.red, count }), { code: 'INVALID_MEDIA_INPUT' });
  await assert.rejects(api.extractFrames({ path: 'https://example.com/video.mp4', count: 4 }), { code: 'INVALID_MEDIA_INPUT' });
  await assert.rejects(api.extractFrames({ path: source.audio, count: 4 }), { code: 'INVALID_MEDIA_INPUT' });
  const controller = new AbortController(); controller.abort();
  await assert.rejects(api.extractFrames({ path: source.red, count: 4, signal: controller.signal }), { code: 'ABORTED' });
  assert.deepEqual(await readFile(source.red), original);
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});

// Catches guessing narration length from text or allowing a silent video to masquerade as spoken audio.
mediaTest('duration probing reports actual local audio and video duration and track types before paid work', async t => {
  const { root, workDir } = await workspace(t);
  const source = await fixtures(root);
  const api = renderer({ ffmpegPath, workDir });
  assert.equal(typeof api.probeDuration, 'function', 'Local media duration probing is missing');
  const audio = await api.probeDuration({ path: source.audio });
  assert.equal(audio.hasAudio, true);
  assert.equal(audio.hasVideo, false);
  assert.ok(Math.abs(audio.durationMs - 800) <= 10);
  const video = await api.probeDuration({ path: source.red });
  assert.equal(video.hasAudio, false);
  assert.equal(video.hasVideo, true);
  assert.ok(Math.abs(video.durationMs - 600) <= 10);
  await assert.rejects(api.probeDuration({ path: 'https://example.com/narration.mp3' }), { code: 'INVALID_MEDIA_INPUT' });
  const controller = new AbortController(); controller.abort();
  await assert.rejects(api.probeDuration({ path: source.audio, signal: controller.signal }), { code: 'ABORTED' });
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});


mediaTest('image probing reads local dimensions without modifying the source', async t => {
  const { root, workDir } = await workspace(t);
  const image = path.join(root, 'reference & original.png');
  await ffmpeg(['-v', 'error', '-f', 'lavfi', '-i', 'color=c=red:s=320x360', '-frames:v', '1', '-y', image]);
  const original = await readFile(image);
  const api = renderer({ ffmpegPath, workDir });
  assert.deepEqual(await api.probeImage({ path: image }), { width: 320, height: 360 });
  assert.deepEqual(await readFile(image), original);
  await assert.rejects(api.probeImage({ path: 'https://example.com/image.png' }), { code: 'INVALID_MEDIA_INPUT' });
  const controller = new AbortController(); controller.abort();
  await assert.rejects(api.probeImage({ path: image, signal: controller.signal }), { code: 'ABORTED' });
  assert.deepEqual(await readdir(workDir), ['keep.txt']);
});
