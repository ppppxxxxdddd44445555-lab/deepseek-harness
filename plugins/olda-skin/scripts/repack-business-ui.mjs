/** Build pinned business adapters with an explicit inventory of client and Host changes. */
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import * as tar from 'tar';
import { patchAutomationLayout } from '../src/automation-layout.mjs';
import { patchAgentTeamLayout } from '../src/agent-team-layout.mjs';
import { patchContentModels, patchContentHost } from '../src/content-models/patch.mjs';
import { patchPackageClient, patchPackageHost } from '../src/content-models/package-patch.mjs';
import { patchImageScroll } from '../src/image-scroll.mjs';
import { patchStudioSelects } from '../src/studio-selects.mjs';
import { patchCaseGallery } from '../src/case-gallery.mjs';

const repository = fileURLToPath(new URL('../../../', import.meta.url));
const plugins = join(repository, 'plugins');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const shadowMarker = ':host([data-olda-content-theme="active"])';
const shadowScope = ':host-context(body[data-olda-appearance="active"])';

async function archiveFiles(file) {
  const files = new Map();
  await tar.t({ file, strict: true, onReadEntry(entry) {
    if (!entry.path.startsWith('package/') || entry.path.split('/').includes('..') || !['File', 'Directory'].includes(entry.type)) {
      throw new Error('Unexpected plugin archive entry: ' + entry.path);
    }
    if (entry.type !== 'File') return;
    if (files.has(entry.path)) throw new Error('Duplicate plugin archive entry: ' + entry.path);
    const chunks = [];
    entry.on('data', chunk => chunks.push(chunk));
    entry.on('end', () => files.set(entry.path, Buffer.concat(chunks)));
  } });
  return files;
}

function replaceExpected(source, replacements, label) {
  let patched = source;
  for (const { from, to, count } of replacements) {
    const actual = patched.split(from).length - 1;
    if (!from || !Number.isInteger(count) || count < 1 || actual !== count) {
      throw new Error(`${label}: literal count differs (expected ${count}, received ${actual}): ${from}`);
    }
    patched = patched.split(from).join(to);
  }
  return patched;
}

/**
 * Apply the declared business renderer transformations to freshly built source.
 * @param source Browser renderer before branding and native control integration.
 * @param specification Catalog entry with expected replacements and plugin identity.
 * @param options Optional content stylesheet for callers that append banner styles separately.
 * @returns Validated browser renderer retaining the current business integrations.
 */
export async function patchBusinessClient(source, specification, {contentStylesheet} = {}) {
  let patched = replaceExpected(source, specification.replacements, specification.name);
  if (specification.name === '@local/dsh-case-center') patched = await patchCaseGallery(patched);
  if (specification.name === '@orld/dsh-automation') patched = patchAutomationLayout(patched);
  if (specification.name === '@orld/dsh-agent-team') patched = patchAgentTeamLayout(patched);
  if (specification.contentStudio) {
    const singlePage = [...patched.matchAll(/^  window\.Views\['image-single'\]=[^\r\n]*;\r?$/gm)];
    if (singlePage.length !== 1) throw new Error('Content studio single-image page declaration count differs');
    patched = patched.replace(singlePage[0][0], '');
    const newContentModal = [...patched.matchAll(/^    if \(name === 'new-content'\) \{\r?\n[^\r\n]*\r?\n    \}\r?$/gm)];
    if (newContentModal.length !== 1) throw new Error('Content studio new-content modal count differs');
    patched = patched.replace(newContentModal[0][0], '');
    patched = replaceExpected(patched, [
      { from: `<div class="heading-actions">\${H.btn(icon('plus')+' 新建内容','new-content',true,'class="large"')}</div>`, to: '', count: 1 },
      { from: `    'new-content':(...args) => bridge.action("new-content",...args),`, to: '', count: 1 },
    ], 'Content studio new-content removal');
    const declarations = [...patched.matchAll(/^const prototypeCss = ("[^\r\n]+");\r?$/gm)];
    if (declarations.length !== 1) throw new Error('Content studio prototypeCss literal count differs');
    const css = contentStylesheet ?? await readFile(new URL('../../../packages/client/ui-theme/src/styles/product/content-studio.css', import.meta.url), 'utf8');
    if (!css.includes(shadowMarker)) throw new Error('Content studio shadow style marker is missing');
    const scoped = css.split(shadowMarker).join(shadowScope);
    const [declaration, original] = declarations[0];
    const originalCss = replaceExpected(JSON.parse(original), [
      { from: '.main:has(#image-studio) .page-heading h1{font-family:inherit;font-size:30px;', to: '.main:has(#image-studio) .page-heading h1{font-family:inherit;', count: 1 },
      { from: '.main:has(#image-studio) .page-heading h1{font-size:26px}', to: '', count: 1 },
      { from: '.main:has(#image-studio) .page-heading p{font-size:13px;', to: '.main:has(#image-studio) .page-heading p{', count: 1 },
    ], 'Content studio heading typography');
    patched = patched.replace(declaration, 'const prototypeCss = ' + JSON.stringify(originalCss + '\n' + scoped) + ';');
  }
  if (specification.contentStudio) patched = patchContentModels(patched);
  if (specification.contentStudio) patched = await patchPackageClient(patched);
  if (specification.contentStudio) patched = patchImageScroll(patched);
  if (specification.contentStudio) patched = await patchStudioSelects(patched);
  new vm.Script(patched, { filename: specification.client });
  return patched;
}

/**
 * Repack a declared browser overlay and verify every unlisted entry is byte-identical.
 * @param specification - Pinned archive, exact client literals and optional dictionary updates.
 * @param options - Output directory for the verified archive.
 * @returns Installation metadata and the complete changed-file inventory.
 */
export async function repackAdapter(specification, { outputDirectory = plugins } = {}) {
  const baseline = join(plugins, specification.archive);
  const baselineSha256 = digest(await readFile(baseline));
  if (baselineSha256 !== specification.sha256) throw new Error(specification.name + ': baseline SHA256 differs');
  const before = await archiveFiles(baseline);
  const manifest = JSON.parse(before.get('package/package.json'));
  if (manifest.name !== specification.name || manifest.exports['./client'] !== './' + specification.client) {
    throw new Error(specification.name + ': declared client export differs from the pinned archive');
  }
  const clientPath = 'package/' + specification.client;
  const client = await patchBusinessClient(before.get(clientPath).toString('utf8'), specification);
  const changed = new Map([[clientPath, Buffer.from(client)]]);
  if (specification.contentStudio) for (const [path, bytes] of patchContentHost(before)) changed.set(path, bytes);
  if (specification.contentStudio) await patchPackageHost(before, changed);
  manifest.version = specification.version;
  if(specification.contentStudio)manifest.files=[...(manifest.files||[]),'src/content-models'];
  changed.set('package/package.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
  for (const [path, replacements] of Object.entries(specification.locales ?? {})) {
    if (!/^locale\/(?:zh|en)\.json$/.test(path)) throw new Error('Unexpected dictionary source: ' + path);
    const name = 'package/' + path;
    const patched = replaceExpected(before.get(name).toString('utf8'), replacements, name);
    JSON.parse(patched);
    changed.set(name, Buffer.from(patched));
  }
  await mkdir(outputDirectory, { recursive: true });
  const staging = await mkdtemp(join(outputDirectory, '.olda-ui-stage-'));
  const archive = specification.name.replace(/^@/, '').replaceAll('/', '-') + '-' + specification.version + '.tgz';
  const output = join(outputDirectory, archive);
  try {
    await tar.x({ file: baseline, cwd: staging, strict: true });
    for (const [path, bytes] of changed) {
      await mkdir(join(staging, path, '..'), { recursive: true });
      await writeFile(join(staging, path), bytes);
    }
    await tar.c({ file: output, cwd: staging, portable: true, mtime: new Date(0), gzip: { mtime: 0 }, strict: true }, ['package']);
    const after = await archiveFiles(output);
    const added = [...changed.keys()].filter(path => !before.has(path));
    if (after.size !== before.size + added.length || [...before.keys()].some(path => !after.has(path))) {
      throw new Error(specification.name + ': package file inventory changed');
    }
    for (const [path, bytes] of before) {
      if (!after.get(path).equals(changed.get(path) ?? bytes)) {
        throw new Error(specification.name + ': unexpected archive change: ' + path);
      }
    }
    for (const path of added) if (!after.get(path)?.equals(changed.get(path))) throw new Error('Added runtime module differs: ' + path);
    return {
      name: specification.name, version: specification.version, archive,
      sha256: digest(await readFile(output)), baselineArchive: specification.archive,
      baselineSha256, client: specification.client, changedFiles: [...changed.keys()].sort(),
    };
  } finally {
    const target = resolve(staging);
    if (!target.startsWith(resolve(outputDirectory) + sep) || !target.split(sep).at(-1).startsWith('.olda-ui-stage-')) {
      throw new Error('Unexpected browser overlay staging path');
    }
    await rm(target, { recursive: true, force: true });
  }
}

async function main() {
  let outputDirectory = plugins, reportPath;
  for (let index = 2; index < process.argv.length; index += 2) {
    const argument = process.argv[index], value = process.argv[index + 1];
    if (!value || !['--output-dir', '--report'].includes(argument)) throw new Error('Expected --output-dir <path> or --report <path>');
    if (argument === '--output-dir') outputDirectory = resolve(value);
    else reportPath = resolve(value);
  }
  const specifications = JSON.parse(await readFile(new URL('../src/brand-replacements.json', import.meta.url), 'utf8'));
  const records = [];
  for (const specification of specifications.plugins) records.push(await repackAdapter(specification, { outputDirectory }));
  const output = reportPath ?? join(outputDirectory, 'adapter-packages.json');
  await writeFile(output, JSON.stringify({ plugins: records }, null, 2) + '\n');
  console.log('Packaged ' + records.length + ' browser overlays; unlisted file bytes retained. Report: ' + output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
