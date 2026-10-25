import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as catalog from '../../../olda-skin/src/content-models/catalog.mjs';
import { normalizeVideoParameters } from '../../../olda-skin/src/content-models/video-controls.mjs';

const preset=catalog.modelPresets.find(model=>model.id==='doubao-seedance-2-0-mini-260615');
const models=()=>[{...structuredClone(preset),configured:false},{...structuredClone(preset),id:'pkg:connection:mini',connectionName:'我的套餐',configured:true}];

test('composer replaces a saved unconfigured preset with a configured connection',()=>{
 const draft={type:'视频生成',modelId:preset.id,prompt:'保留描述',referenceIds:['image-1'],duration:12,ratio:'16:9'};
 assert.equal(catalog.normalizeComposer(draft,models()).id,'pkg:connection:mini');
 assert.equal(draft.prompt,'保留描述');assert.deepEqual(draft.referenceIds,['image-1']);
 assert.equal(draft.duration,12);assert.equal(draft.ratio,'16:9');
});

test('video editor replaces an unconfigured selection with a configured connection',()=>{
 const video={modelId:preset.id,duration:8,ratio:'16:9',resolution:'720p',script:'保留脚本'};
 assert.equal(normalizeVideoParameters(video,models()).id,'pkg:connection:mini');
 assert.equal(video.script,'保留脚本');assert.equal(video.duration,8);
});

test('selectors retain distinct configured connections and show presets only when no connection is configured',()=>{
 const entries=models(),second={...entries[1],id:'pkg:other:mini',connectionName:'另一个套餐'};
 assert.deepEqual(catalog.selectableModels([...entries,second],'video').map(model=>model.id),['pkg:connection:mini','pkg:other:mini']);
 assert.deepEqual(catalog.selectableModels([entries[0]],'video'),[entries[0]]);
 assert.deepEqual(catalog.selectableModels(entries,'image'),[]);
});
