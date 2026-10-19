import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {styles} from '../src/resources.mjs';
test('reference skin changes appearance without layout or dimensions',async()=>{
 const css=await readFile(new URL('../src/reference-skin.css',import.meta.url),'utf8');
 assert.match(css,/--olda-accent:#b95732/);assert.match(css,/--olda-bg:#fcfbf9/);
 assert.doesNotMatch(css,/(?:^|[;{])\s*(?:display|position|width|height|min-width|min-height|max-width|max-height|padding(?:-[\w-]+)?|margin(?:-[\w-]+)?|gap|grid-template-columns|font-size)\s*:/m);
 assert.match(await readFile(new URL('../assets/olda-logo.svg',import.meta.url),'utf8'),/fill="#89958f"/);
});
test('generated named container queries have valid whitespace and preserve narrow layout rules',()=>{
 assert.doesNotMatch(styles,/@containerolda/);assert.match(styles,/@container olda \(max-width:1200px\)/);assert.match(styles,/grid-template-columns:1fr/);
});
