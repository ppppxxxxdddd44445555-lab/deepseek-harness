/** Compile the maintained Studio frontend and its existing business integrations. */
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parse } from 'acorn';
import { patchBusinessClient } from '../../olda-skin/scripts/repack-business-ui.mjs';
import { patchSharedProductsClient } from './patch-shared-client.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

function visit(node, callback, parent) {
  if (!node || typeof node !== 'object') return;
  if (callback(node, parent) === false) return;
  for (const [key, value] of Object.entries(node)) {
    if (key === 'start' || key === 'end') continue;
    if (Array.isArray(value)) for (const child of value) visit(child, callback, node);
    else if (value && typeof value === 'object') visit(value, callback, node);
  }
}

const actionNames = new Set([
  'settings', 'demo-info', 'export-data', 'reset-data', 'confirm-reset', 'download-json', 'export-image', 'export-html',
  'retry-task', 'cancel-task', 'optimize-script', 'play-video', 'export-video', 'video-plan', 'video-generate', 'video-script-ai', 'video-download',
  'is-image-regen', 'is-image-adopt-version', 'is-image-keep-version', 'is-image-download-selected', 'product-assets-download', 'product-assets-export',
  'library-show-version', 'library-picker-version', 'library-export-version', 'library-save-work', 'library-add-project', 'save-editor', 'restore-editor', 'review',
  'image-studio-edit', 'image-studio-save-example', 'is-image-open', 'product-assets-pick-files',
  'video-project-open', 'video-avatar', 'video-save-draft',
  'edit-image',
  'new-content',
]);

function compileScript(source, index) {
  const ast = parse(source, { ecmaVersion: 'latest', sourceType: 'script' });
  const changes = [];
  const edit = (node, text) => { changes.push({ start: node.start, end: node.end, text }); return false; };
  const body = (node, text) => { changes.push({ start: node.body.start + 1, end: node.body.end - 1, text }); return false; };
  visit(ast, (node, parent) => {
    if (node.type === 'TryStatement' && source.slice(node.start, node.end).includes("localStorage.getItem('oldaai-state')")) return edit(node, 'state = bridge.initialState(seed);');
    if (node.type === 'VariableDeclarator') {
      const name = node.id?.name;
      if (index === 0 && name === 'asset') return edit(node.init, "name => /^(data:|blob:|https?:)/.test(String(name || '')) || String(name || '').startsWith('/') ? name : (embeddedAssets[name || 'bottle-scene'] || embeddedAssets['bottle-scene'])");
      if ((index === 0 && name === 'videoProjectDefaults') || (index === 3 && name === 'initialProducts')) return edit(node.init, '[]');
      if (index === 1 && name === 'pickerProducts') return edit(node.init, 'bridge.pickerProductProxy()');
      if (index === 1 && name === 'pickerProduct') return edit(node.init, '() => bridge.pickerProduct()');
      if (index === 0 && name === 'images') return edit(node.init, `bridge.editorImageProxy(${source.slice(node.init.start, node.init.end)})`);
      if (index === 4 && name === 'studioImages') return edit(node.init, "() => S().state.assets.filter(a => a.type === '图片' && a.taskId && !a.parentAssetId)");
    }
    if (node.type === 'FunctionDeclaration') {
      const name = node.id.name;
      if (name === 'save' && index === 0) return body(node, 'return bridge.markDirty();');
      if (index === 0 && ['toast', 'openModal', 'closeModal'].includes(name)) {
        const original = source.slice(node.body.start + 1, node.body.end - 1);
        return body(node, `return bridge.effect(() => {${original}});`);
      }
      if (index === 0 && name === 'navigate') return body(node, "if(String(id).startsWith('retouch'))id='images';if(!routes.some(r=>r.id===id))id='overview';closeModal();bridge.setRoute(id);render();");
      if (index === 0 && name === 'render') {
        changes.push({ start: node.body.start + 1, end: node.body.start + 1, text: 'if(bridge.deferRender())return;' });
        changes.push({ start: node.body.end - 1, end: node.body.end - 1, text: 'bridge.afterRender();' });
      }
      if (index === 0 && name === 'generate') return body(node, 'return bridge.submitLegacy(button);');
      if (index === 0 && name === 'updateTaskBanner') return body(node, 'return bridge.updateTaskBanner();');
      if (index === 0 && name === 'downloadImage') return body(node, 'return bridge.downloadImage(im,name);');
      if (index === 0 && name === 'exportSelection') return body(node, 'return bridge.exportSelection();');
      if (index === 0 && name === 'openExport') return body(node, 'return bridge.openExport();');
      if (index === 0 && name === 'planningModelSelector') return body(node, 'return bridge.planningModelSelector?.() || "";');
      if (index === 0 && name === 'videoPreview') return body(node, 'return bridge.videoPreview();');
      if (index === 0 && name === 'getScenes') return body(node, 'if(!Array.isArray(state.script))state.script=[];return state.script;');
      if (index === 4 && name === 'schedule') return body(node, 'return;');
      if (index === 4 && name === 'generate') return body(node, 'return bridge.submitImages(config(),snapshotContext());');
    }
    if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression' && node.left.property.value && actionNames.has(node.left.property.value)) {
      return edit(node.right, `(...args) => bridge.action(${JSON.stringify(node.left.property.value)},...args)`);
    }
    if (index === 2 && node.type === 'AssignmentExpression' && source.slice(node.left.start, node.left.end) === 'window.Views.overview') return edit(node.right, '() => composer()+bridge.recentWorks()');
    if (index === 1 && node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression' && node.left.property.value === 'asset-picker') {
      const view = source.slice(node.right.start, node.right.end)
        .replace(/\$\{(p|product)\.(name|sku|spec)\}/g, '${esc($1.$2)}')
        .replace(/\$\{name\}/g, '${esc(name)}')
        .replace(/\$\{materials\[active\]\[1\]\}/g, '${esc(materials[active][1])}');
      return edit(node.right, view);
    }
    if (node.type === 'Property' && node.key.type === 'Literal' && actionNames.has(node.key.value)) {
      return edit(node.value, `(...args) => bridge.action(${JSON.stringify(node.key.value)},...args)`);
    }
    if (node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression' && source.slice(node.expression.left.start, node.expression.left.end) === 'document.title') return edit(node, '');
    if (node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression' && source.slice(node.expression.left.start, node.expression.left.end) === 'window.Studio.productCatalogPresets') return edit(node, 'window.Studio.productCatalogPresets = [];');
    if (node.type === 'ExpressionStatement' && node.expression.type === 'CallExpression' && node.expression.callee.name === 'action') return edit(node, `return ${source.slice(node.expression.start, node.expression.end)};`);
    if (index === 0 && node.type === 'CallExpression' && source.slice(node.start, node.end) === 'H.img(s.image)') return edit(node, "(s.image ? H.img(s.image) : '<span class=\"muted small\">分镜画面待生成</span>')");
    if (node.type === 'CallExpression' && node.callee.type === 'MemberExpression' && node.callee.property.name === 'addEventListener') {
      const type = node.arguments[0]?.value;
      const fn = node.arguments[1];
      const text = fn ? source.slice(fn.start, fn.end) : '';
      if (type === 'change' && text.includes('new FileReader')) return edit(node, 'void 0');
      if (type === 'hashchange') return edit(node, 'void 0');
      if (index === 2 && type === 'submit') return edit(fn, "event => {if(event.target.id!=='overview-create-form')return;event.preventDefault();return bridge.submitComposer(event.target);}");
    }
    if (node.type === 'Identifier' && ['innerWidth', 'innerHeight'].includes(node.name) && !(parent?.type === 'MemberExpression' && parent.property === node)) return edit(node, `bridge.viewport.${node.name === 'innerWidth' ? 'width' : 'height'}`);
  });
  changes.sort((a, b) => b.start - a.start || b.end - a.end);
  let result = source, boundary = source.length + 1;
  for (const change of changes) {
    if (change.end > boundary) throw new Error(`Overlapping prototype edits in script ${index} at ${change.start}`);
    result = result.slice(0, change.start) + change.text + result.slice(change.end);
    boundary = change.start;
  }
  parse(result, { ecmaVersion: 'latest' });
  return result.replace(/@media\s*\(max-width:/g, '@container oldaai (max-width:');
}

export function compilePrototype(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
  if (scripts.length !== 5) throw new Error(`Expected the final prototype's five scripts, found ${scripts.length}`);
  const documentMarkup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  let css = [...documentMarkup.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(match => match[1]).join('\n');
  // The approved library module owns a literal view stylesheet. Include that
  // stylesheet for real-data versions of those same views, without importing
  // unrelated styles from downloadable HTML templates.
  visit(parse(scripts[1], { ecmaVersion: 'latest' }), node => {
    if (node.type === 'VariableDeclarator' && node.id.name === 'style' && node.init?.type === 'TemplateLiteral' && node.init.expressions.length === 0) {
      const literal = node.init.quasis[0].value.cooked;
      for (const match of literal.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) css += '\n' + match[1];
      return false;
    }
  });
  css = css.replace(/:root/g, ':host').replace(/\bbody\b/g, '.oldaai-root').replace(/@media\s*\(max-width:/g, '@container oldaai (max-width:');
  const javascript = `export function runPrototype(environment) {\nconst {window,document,bridge,setTimeout,setInterval,clearTimeout,clearInterval,location,history}=environment;\n${scripts.map(compileScript).join('\n')}\nreturn window.Studio;\n}`;
  return { css, javascript };
}

/**
 * Rebuild the Studio browser without reading a retained compiled renderer.
 * @param outputFile Absolute destination for the browser module.
 * @param sourceDirectory Directory containing the prototype and editable frontend modules.
 * @returns Completion after the renderer has been parsed and written.
 */
export async function buildClient(outputFile = path.join(root, 'client.js'), sourceDirectory = path.join(root, 'src/client')) {
  // Existing renderer transformations match the released prototype's CRLF script text.
  const html = (await fs.readFile(path.join(sourceDirectory, 'prototype-source.html'), 'utf8')).replace(/\r?\n/g, '\r\n');
  const { css, javascript } = compilePrototype(html);
  const generated = `// Generated from the approved final HTML prototype. Do not edit.\nexport const prototypeCss = ${JSON.stringify(css)};\n${javascript}\n`;
  const modules = ['controller.mjs', 'prototype.generated.mjs', 'actions.mjs', 'mount.mjs', 'entry.mjs'];
  let combined = '';
  for (const name of modules) {
    const content = name === 'prototype.generated.mjs' ? generated : await fs.readFile(path.join(sourceDirectory, name), 'utf8');
    combined += '\n' + content.replace(/^import[^;]+;\s*/gm, '').replace(/^export /gm, '');
  }
  let artifact = `// OLDAAI native DSH client. Generated by scripts/build-client.mjs.\nwindow.__ModuleLoader__.load({id:'@oldaai/dsh-content-studio',factory(require){\nconst React=require('react');\n${combined}\nreturn createClientPlugin(React);\n}});\n`;
  const specifications = JSON.parse(await fs.readFile(new URL('../../olda-skin/src/brand-replacements.json', import.meta.url), 'utf8'));
  const specification = specifications.plugins.find(row => row.name === '@oldaai/dsh-content-studio');
  const stylesheet = (await fs.readFile(new URL('../../../packages/client/ui-theme/src/styles/product/content-studio.css', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
  const marker = '/* Shared banner chrome. */';
  const bannerStart = stylesheet.indexOf(marker);
  if (bannerStart < 0) throw new Error('Studio banner stylesheet is missing');
  artifact = patchSharedProductsClient(await patchBusinessClient(artifact, specification, {contentStylesheet: stylesheet.slice(0, bannerStart).replace(/\n$/, '')}));
  const declarations = [...artifact.matchAll(/^const prototypeCss = ("[^\r\n]+");\r?$/gm)];
  if (declarations.length !== 1) throw new Error('Studio stylesheet declaration differs');
  const [declaration, literal] = declarations[0];
  artifact = artifact.replace(declaration, 'const prototypeCss = ' + JSON.stringify(JSON.parse(literal) + '\n' + stylesheet.slice(bannerStart).replaceAll('\n', '\r\n')) + ';');
  parse(artifact, { ecmaVersion: 'latest' });
  await fs.writeFile(outputFile, artifact);
  console.log(`Built client.js (${Math.round(Buffer.byteLength(artifact) / 1024)} KiB); preserved 5 modules and 11 routes.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildClient();
