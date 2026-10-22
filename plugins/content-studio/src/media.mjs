import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, realpath, lstat, stat, readFile, rm } from 'node:fs/promises';
import path from 'node:path';

const STDERR_LIMIT = 64 * 1024;
const MAX_OUTPUT_BYTES = 512 * 1024 * 1024;
const FRAME_RATE = 25;

export class MediaError extends Error {
  constructor(code, publicMessage, details = {}) {
    super(publicMessage);
    this.name = 'MediaError';
    this.code = code;
    this.publicMessage = publicMessage;
    Object.assign(this, details);
  }
}
function fail(code, message, details) { throw new MediaError(code, message, details); }
function ensure(condition, message) { if (!condition) fail('INVALID_MEDIA_INPUT', message); }
function aborted(signal) { if (signal?.aborted) fail('ABORTED', '视频合成已取消。'); }
function inside(root, child) {
  const relative = path.relative(root, child);
  return relative && !relative.startsWith('..') && !path.isAbsolute(relative);
}

/** Uses only local files. Host must run check before accepting billable render work. */
export function createVideoRenderer({ ffmpegPath, workDir } = {}) {
  const executable = ffmpegPath || process.env.OLDAAI_FFMPEG_PATH || 'ffmpeg';
  ensure(typeof executable === 'string' && executable.length > 0 && !executable.includes('\0'), 'FFmpeg 路径无效。');
  ensure(typeof workDir === 'string' && path.isAbsolute(workDir), '请为视频合成配置绝对路径的工作目录。');
  let verified;

  async function run(args, { signal, timeoutMs = 600000 } = {}) {
    aborted(signal);
    return new Promise((resolve, reject) => {
      const child = spawn(executable, ['-hide_banner', '-nostdin', '-nostats', ...args], { shell: false, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      let stderr = Buffer.alloc(0);
      let stdout = Buffer.alloc(0);
      let wasAborted = false;
      let timedOut = false;
      let launchError;
      const stop = () => { wasAborted = true; child.kill('SIGKILL'); };
      const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeoutMs);
      timer.unref();
      signal?.addEventListener('abort', stop, { once: true });
      if (signal?.aborted) stop();
      child.stderr.on('data', chunk => {
        // Bounded from the first byte: never buffer an unbounded ffmpeg failure stream.
        if (stderr.length < STDERR_LIMIT) stderr = Buffer.concat([stderr, chunk.subarray(0, STDERR_LIMIT - stderr.length)]);
      });
      child.stdout.on('data', chunk => {
        if (stdout.length < STDERR_LIMIT) stdout = Buffer.concat([stdout, chunk.subarray(0, STDERR_LIMIT - stdout.length)]);
      });
      child.once('error', error => { launchError = error; });
      child.once('close', code => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', stop);
        if (wasAborted) return reject(new MediaError('ABORTED', '视频合成已取消。'));
        if (timedOut) return reject(new MediaError('FFMPEG_TIMEOUT', '本地视频处理超过时间上限，已停止处理。'));
        if (launchError) return reject(new MediaError('FFMPEG_UNAVAILABLE', '无法启动 FFmpeg，请检查 OLDAAI_FFMPEG_PATH 或插件中的 FFmpeg 配置。', { systemCode: launchError.code }));
        if (code !== 0) return reject(new MediaError('FFMPEG_FAILED', 'FFmpeg 无法处理此媒体文件，请检查格式和文件完整性。', { diagnostic: stderr.toString('utf8').slice(-4096), exitCode: code }));
        resolve(stdout.toString('utf8') + '\n' + stderr.toString('utf8'));
      });
    });
  }

  async function temporary(action) {
    await mkdir(workDir, { recursive: true });
    const root = await realpath(workDir);
    const folder = await mkdtemp(path.join(root, 'oldaai-render-'));
    ensure(inside(root, folder), '临时目录不在视频工作目录内。');
    try { return await action(folder); }
    finally {
      // Never recursively delete a computed path before checking its resolved ownership.
      const current = await lstat(folder).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
      if (current) {
        const resolved = await realpath(folder);
        if (current.isSymbolicLink() || !inside(root, resolved) || path.dirname(resolved) !== root || !path.basename(resolved).startsWith('oldaai-render-')) {
          fail('UNSAFE_MEDIA_WORKDIR', '临时目录归属发生变化，已停止自动清理。');
        }
        await rm(resolved, { recursive: true, force: true });
      }
    }
  }

  function encodingArgs(encoder) {
    return encoder === 'libx264' ? ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20'] : ['-c:v', 'h264_mf', '-hw_encoding', 'false', '-b:v', '6000k'];
  }

  async function verify(signal) {
    const encoders = await run(['-encoders'], { signal, timeoutMs: 15000 });
    const supported = ['libx264', ...(process.platform === 'win32' ? ['h264_mf'] : [])].filter(name => new RegExp(`\\b${name}\\b`).test(encoders));
    if (!supported.length || !/\baac\b/.test(encoders)) fail('FFMPEG_UNAVAILABLE', 'FFmpeg 缺少可用的 H.264 或 AAC 编码器，请配置完整版本。');
    return temporary(async folder => {
      for (const encoder of supported) {
        aborted(signal);
        const sample = path.join(folder, 'preflight.mp4');
        try {
          await run(['-v', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=64x64:r=25:d=0.12', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.12', '-vf', 'scale=64:64,pad=64:64,setsar=1,fps=25,format=yuv420p', ...encodingArgs(encoder), '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-t', '0.12', '-movflags', '+faststart', '-y', sample], { signal, timeoutMs: 20000 });
          await run(['-v', 'error', '-xerror', '-protocol_whitelist', 'file', '-i', sample, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], { signal, timeoutMs: 20000 });
          return { available: true, encoder };
        } catch (error) {
          if (error.code === 'ABORTED') throw error;
          if (encoder === supported.at(-1)) fail('FFMPEG_UNAVAILABLE', 'FFmpeg 实际编码或解码检查失败，请配置能生成 H.264/AAC MP4 的完整版本。', { diagnostic: error.diagnostic });
        }
      }
    });
  }

  async function check({ signal } = {}) {
    aborted(signal);
    // Cache successful checks only; a missing executable can be corrected without restarting the renderer.
    if (!verified) verified = await verify(signal);
    aborted(signal);
    return { ...verified };
  }

  async function localFile(value) {
    ensure(typeof value === 'string' && path.isAbsolute(value) && !/^\\\\|^[a-z][a-z0-9+.-]*:\/\//i.test(value) && !value.includes('\0'), '视频合成只接受本机文件的绝对路径。');
    let resolved;
    try {
      resolved = await realpath(value);
      const info = await stat(resolved);
      ensure(info.isFile() && info.size > 0 && info.size <= MAX_OUTPUT_BYTES, '媒体文件为空、过大或不是普通文件。');
    } catch (error) {
      if (error instanceof MediaError) throw error;
      fail('INVALID_MEDIA_INPUT', '本机媒体文件不存在或无法读取。');
    }
    return resolved;
  }

  async function probe(file, signal) {
    const metadata = await run(['-v', 'info', '-protocol_whitelist', 'file', '-i', file, '-map', '0:v:0?', '-map', '0:a:0?', '-c', 'copy', '-f', 'null', '-'], { signal, timeoutMs: 60000 });
    const duration = metadata.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (!duration) fail('INVALID_MEDIA_INPUT', '无法确定媒体时长，请使用完整的本机视频或音频文件。');
    const seconds = Number(duration[1]) * 3600 + Number(duration[2]) * 60 + Number(duration[3]);
    ensure(Number.isFinite(seconds) && seconds > 0, '媒体时长无效。');
    return { duration: seconds, hasVideo: /Stream #[^\r\n]*Video:/.test(metadata), hasAudio: /Stream #[^\r\n]*Audio:/.test(metadata) };
  }

  async function probeImage({ path: sourcePath, signal } = {}) {
    aborted(signal);
    const source = await localFile(sourcePath);
    const metadata = await run(['-v', 'info', '-xerror', '-protocol_whitelist', 'file', '-i', source, '-map', '0:v:0', '-frames:v', '1', '-f', 'null', '-'], { signal, timeoutMs: 60000 });
    const dimensions = metadata.match(/Stream #[^\r\n]*Video:[^\r\n]*?\b(\d+)x(\d+)\b/);
    ensure(dimensions && Number(dimensions[1]) > 0 && Number(dimensions[2]) > 0, '无法确认图片尺寸，请使用完整的本地图片。');
    return { width: Number(dimensions[1]), height: Number(dimensions[2]) };
  }

  async function probeDuration({ path: sourcePath, signal } = {}) {
    aborted(signal);
    const source = await localFile(sourcePath);
    const info = await probe(source, signal);
    ensure((info.hasVideo || info.hasAudio) && info.duration <= 1800, '媒体必须包含音轨或画面，且不超过 30 分钟。');
    aborted(signal);
    return { durationMs: Math.round(info.duration * 1000), hasAudio: info.hasAudio, hasVideo: info.hasVideo };
  }

  async function compose({ clips, audioPath, audioSegments, width = 1080, height = 1920, signal } = {}) {
    aborted(signal);
    ensure(Array.isArray(clips) && clips.length > 0 && clips.length <= 64, '视频必须包含 1–64 个镜头。');
    ensure(Number.isInteger(width) && width >= 16 && width <= 3840 && width % 2 === 0 && Number.isInteger(height) && height >= 16 && height <= 3840 && height % 2 === 0 && width * height <= 3840 * 2160, '视频宽高须为有效偶数，且不超过 4K 总像素。');
    const prepared = [];
    for (const clip of clips) {
      ensure(clip && typeof clip === 'object' && Number.isFinite(clip.duration) && clip.duration > 0 && clip.duration <= 300, '每个镜头必须提供 0–300 秒之间的有效时长。');
      prepared.push({ path: await localFile(clip.path), duration: clip.duration });
    }
    const totalDuration = prepared.reduce((sum, clip) => sum + clip.duration, 0);
    ensure(totalDuration <= 1800, '单次合成时长不能超过 30 分钟。');
    const segments = [];
    if (audioSegments !== undefined) {
      ensure(Array.isArray(audioSegments) && audioSegments.length > 0 && audioSegments.length <= 64, '逐镜头配音必须包含 1–64 段。');
      ensure(audioPath === undefined || audioPath === null, '全段配音 audioPath 与逐镜头配音 audioSegments 不能同时使用。');
      const ordered = [...audioSegments].sort((left, right) => (left?.start ?? 0) - (right?.start ?? 0));
      let previousEnd = 0;
      for (const segment of ordered) {
        ensure(segment && typeof segment === 'object' && Number.isFinite(segment.start) && segment.start >= 0 && Number.isFinite(segment.duration) && segment.duration > 0, '每段配音必须提供非负开始时间和有效时长。');
        ensure(segment.start >= previousEnd - 1e-9 && segment.start + segment.duration <= totalDuration + 1e-9, '配音时间段不能重叠或超出视频总时长。');
        previousEnd = segment.start + segment.duration;
        segments.push({ path: await localFile(segment.path), start: segment.start, duration: segment.duration });
      }
    }
    const narration = audioPath ? await localFile(audioPath) : null;
    const replaceAudio = Boolean(narration || segments.length);
    aborted(signal);
    if (!verified) verified = await verify(signal);
    for (const clip of prepared) {
      const info = await probe(clip.path, signal);
      ensure(info.hasVideo, '镜头文件不包含视频画面。');
      if (info.duration + 0.01 < clip.duration) fail('CLIP_TOO_SHORT', '镜头实际时长短于分镜要求，请补齐镜头或修改分镜时长后合成。');
      clip.hasAudio = info.hasAudio;
    }
    if (narration) {
      const audio = await probe(narration, signal);
      ensure(audio.hasAudio, '配音文件不包含音轨。');
      if (audio.duration > totalDuration + 0.001) fail('AUDIO_TOO_LONG', `配音时长 ${audio.duration.toFixed(2)} 秒超过画面 ${totalDuration.toFixed(2)} 秒，请缩短配音或延长分镜后重新合成。`);
    }
    for (const segment of segments) {
      const audio = await probe(segment.path, signal);
      ensure(audio.hasAudio, '逐镜头配音文件不包含音轨。');
      if (audio.duration > segment.duration + 0.001) fail('AUDIO_TOO_LONG', `配音实际时长 ${audio.duration.toFixed(2)} 秒超过对应镜头的 ${segment.duration.toFixed(2)} 秒，请缩短台词或延长镜头后重新合成。`);
    }
    return temporary(async folder => {
      aborted(signal);
      const args = ['-v', 'error', '-xerror'];
      for (const clip of prepared) args.push('-protocol_whitelist', 'file', '-i', clip.path);
      if (narration) args.push('-protocol_whitelist', 'file', '-i', narration);
      for (const segment of segments) args.push('-protocol_whitelist', 'file', '-i', segment.path);
      const filters = [];
      for (let index = 0; index < prepared.length; index++) {
        const clip = prepared[index];
        filters.push(`[${index}:v:0]trim=duration=${clip.duration},setpts=PTS-STARTPTS,scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${FRAME_RATE},format=yuv420p[v${index}]`);
        if (!replaceAudio) {
          filters.push(clip.hasAudio
            ? `[${index}:a:0]atrim=duration=${clip.duration},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${clip.duration},atrim=duration=${clip.duration}[a${index}]`
            : `anullsrc=r=48000:cl=stereo,atrim=duration=${clip.duration},asetpts=PTS-STARTPTS[a${index}]`);
        }
      }
      if (replaceAudio) {
        filters.push(prepared.map((_, index) => `[v${index}]`).join('') + `concat=n=${prepared.length}:v=1:a=0[vout]`);
        if (narration) {
          filters.push(`[${prepared.length}:a:0]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${totalDuration},atrim=duration=${totalDuration}[aout]`);
        } else {
          filters.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${totalDuration},asetpts=PTS-STARTPTS[asilence]`);
          for (const [index, segment] of segments.entries()) {
            const delaySamples = Math.round(segment.start * 48000);
            filters.push(`[${prepared.length + index}:a:0]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${segment.duration},atrim=duration=${segment.duration},adelay=${delaySamples}S:all=1[asegment${index}]`);
          }
          filters.push('[asilence]' + segments.map((_, index) => `[asegment${index}]`).join('') + `amix=inputs=${segments.length + 1}:duration=first:normalize=0,atrim=duration=${totalDuration}[aout]`);
        }
      } else {
        filters.push(prepared.map((_, index) => `[v${index}][a${index}]`).join('') + `concat=n=${prepared.length}:v=1:a=1[vout][aout]`);
      }
      const destination = path.join(folder, 'composed.mp4');
      args.push('-filter_complex', filters.join(';'), '-map', '[vout]', '-map', '[aout]', ...encodingArgs(verified.encoder), '-pix_fmt', 'yuv420p', '-r', String(FRAME_RATE), '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-t', String(totalDuration), '-movflags', '+faststart', '-map_metadata', '-1', '-y', destination);
      await run(args, { signal });
      aborted(signal);
      await run(['-v', 'error', '-xerror', '-protocol_whitelist', 'file', '-i', destination, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], { signal });
      const size = (await stat(destination)).size;
      if (size <= 0 || size > MAX_OUTPUT_BYTES) fail('OUTPUT_TOO_LARGE', '合成产物为空或超过 512 MB 上限。');
      const bytes = await readFile(destination);
      aborted(signal);
      return { bytes, kind: 'video', mimeType: 'video/mp4', extension: 'mp4' };
    });
  }

  async function extractFrames({ path: sourcePath, count = 8, signal } = {}) {
    aborted(signal);
    ensure(Number.isInteger(count) && count >= 1 && count <= 12, '参考视频抽帧数量必须为 1–12。');
    const source = await localFile(sourcePath);
    const info = await probe(source, signal);
    ensure(info.hasVideo && info.duration <= 1800, '参考文件必须包含视频画面且不超过 30 分钟。');
    return temporary(async folder => {
      const frames = [];
      for (let index = 0; index < count; index++) {
        aborted(signal);
        const time = info.duration * (index + 0.5) / count;
        const destination = path.join(folder, `frame-${index}.jpg`);
        await run(['-v', 'error', '-xerror', '-ss', time.toFixed(6), '-protocol_whitelist', 'file', '-i', source, '-map', '0:v:0', '-an', '-frames:v', '1', '-vf', 'scale=960:960:force_original_aspect_ratio=decrease', '-c:v', 'mjpeg', '-q:v', '3', '-y', destination], { signal, timeoutMs: 60000 });
        const frameInfo = await stat(destination).catch(() => null);
        ensure(frameInfo?.isFile() && frameInfo.size > 100 && frameInfo.size <= 10 * 1024 * 1024, '参考视频抽帧失败或图片超过大小上限。');
        const bytes = await readFile(destination);
        ensure(bytes[0] === 255 && bytes[1] === 216 && bytes.at(-2) === 255 && bytes.at(-1) === 217, '参考视频没有产生完整 JPEG 帧。');
        frames.push({ bytes, mimeType: 'image/jpeg', time });
      }
      aborted(signal);
      return frames;
    });
  }

  return Object.freeze({ check, compose, extractFrames, probeDuration, probeImage });
}
