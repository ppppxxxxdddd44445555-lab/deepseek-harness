import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {importDependency,requireDependency,nodePaths} from '../scripts/dependencies.mjs';
import {createTranslator,localeDictionaries} from '../src/locale.mjs';

const {build}=await importDependency('esbuild');
const React=requireDependency('react'),{renderToStaticMarkup}=requireDependency('react-dom/server');
const result=await build({stdin:{contents:"export {BusinessNavigation} from './src/client/BusinessNavigation.jsx';export {HomePage} from './src/client/HomeSettings.jsx';",resolveDir:process.cwd(),loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',external:['react'],nodePaths,loader:{'.css':'text'},logLevel:'silent'});
const module={exports:{}};
new Function('require','module','exports',result.outputFiles[0].text)(requireDependency,module,module.exports);

test('recorded navigation exposes business groups in both locales without a second sidebar',async()=>{
 const actual=Object.fromEntries(['zh','en'].map(language=>[language,renderToStaticMarkup(React.createElement(module.exports.BusinessNavigation,{target:{module:'home',route:'home'},go(){},t:createTranslator(key=>localeDictionaries[language][key]||key)}))]));
 const fixture=new URL('./fixtures/navigation.expected.json',import.meta.url);
 if(process.env.UPDATE_ERP_UI_SNAPSHOT==='1')await writeFile(fixture,JSON.stringify(actual,null,2)+'\n');
 assert.deepEqual(actual,JSON.parse(await readFile(fixture,'utf8')));
 assert.match(actual.en,/Overview/);
 assert.match(actual.zh,/经营总览/);
});

test('empty overview keeps unknown sales and inventory distinct from zero pending work',()=>{
 const markup=renderToStaticMarkup(React.createElement(module.exports.HomePage,{business:{},cache:{stores:{}},draft:{from:'2026-10-01',to:'2026-10-30',month:'2026-10'},setDraft(){},go(){},settings:{},mutate(){}}));
 assert.match(markup,/暂无订单数据/);
 assert.match(markup,/暂无库存数据/);
 assert.match(markup,/暂无销售数据/);
 assert.match(markup,/连接或导入美国站订单/);
 assert.equal((markup.match(/<strong>—<\/strong>/g)||[]).length,3);
});
