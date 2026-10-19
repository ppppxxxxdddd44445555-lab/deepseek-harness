/** Apply the Case Center gallery to its pinned client without changing storage or execution. */
import { readFile } from 'node:fs/promises';
import { caseGalleryLocales } from './case-gallery-locales.mjs';

function replaceRegion(source, start, end, replacement) {
  if (source.split(start).length !== 2 || source.split(end).length !== 2) throw new Error('Case Center gallery component markers differ');
  const from = source.indexOf(start), to = source.indexOf(end, from);
  if (to < from) throw new Error('Case Center gallery component order differs');
  return source.slice(0, from) + replacement + source.slice(to);
}

/**
 * Replace only the gallery, cover and detail views; retain editor, tasks and revisions.
 * @param source - Browser factory from the verified Case Center archive.
 * @returns Client source with locale-owned report previews and copy-to-workbench actions.
 */
export async function patchCaseGallery(source) {
  const [runtime, css] = await Promise.all([
    readFile(new URL('./case-gallery.client.js', import.meta.url), 'utf8'),
    readFile(new URL('./case-gallery.css', import.meta.url), 'utf8'),
  ]);
  let patched = replaceRegion(source, '  function Library(', '  function ResourceEditor(', '');
  const injected = `const caseGalleryCss = ${JSON.stringify(css)};\nObject.assign(zh, ${JSON.stringify(caseGalleryLocales.zh)});\nObject.assign(en, ${JSON.stringify(caseGalleryLocales.en)});\n${runtime}\n`;
  patched = replaceRegion(patched, '  function Cover(', '  function Inputs(', injected);
  const style = "h('style', null, css)";
  if (patched.split(style).length !== 2) throw new Error('Case Center gallery stylesheet mount differs');
  return patched.replace(style, "h('style', null, css + caseGalleryCss)");
}
