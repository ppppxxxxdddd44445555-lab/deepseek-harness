import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../src/service.mjs';

for(const fields of [
 {videoUrl:'https://example.com/inherited',code:''},
 {videoUrl:'',code:'INHERITED-CODE'},
 {videoUrl:'',code:''},
 {videoUrl:'https://example.com/current',code:'CURRENT-CODE'},
])test(`merged cooperation retains its primary work through note edits and reopening: ${JSON.stringify(fields)}`,async t=>{
 let saved=null;
 const backups=[],repository={read:async()=>structuredClone(saved),write:async state=>{saved=structuredClone(state);},backup:async state=>backups.push(structuredClone(state))};
 let service=await createService(repository);
 t.after(()=>service.close());
 const legacy=await service.dispatch('backup');
 await service.close();
 delete legacy.db.cooperationVersion;
 const original=legacy.db.deals.find(d=>d.stage==='候选');
 Object.assign(original,{videoUrl:'https://example.com/inherited',code:'INHERITED-CODE',updated:'2026-10-20T10:00:00',videos:[{title:'Earlier work',url:'https://example.com/inherited',code:'INHERITED-CODE'}]});
 const current={...structuredClone(original),id:'current-cooperation',updated:'2026-10-21T10:00:00',...fields,videos:[{title:'Current work',url:fields.videoUrl,code:fields.code},{title:'Second work',url:'https://example.com/second',code:'SECOND-CODE'}]};
 legacy.db.deals=[original,current];saved=structuredClone(legacy);backups.length=0;
 service=await createService(repository);
 const expected={title:'Current work',url:fields.videoUrl||original.videoUrl,code:fields.code||original.code};
 let snapshot=await service.dispatch('read'),record=snapshot.deals[0];
 assert.equal(snapshot.deals.length,1);
 assert.deepEqual(record.videos,[expected,current.videos[1]]);
 assert.equal(record.videoUrl,expected.url);assert.equal(record.code,expected.code);
 assert.deepEqual(backups,[legacy]);
 assert.deepEqual(snapshot.cooperationArchives.find(d=>d.id===original.id),original);
 snapshot=await service.dispatch('action',{command:'edit',requestId:'note-edit',id:record.id,expectedRevision:record.revision,fields:{note:'Updated note'}});
 record=snapshot.deals[0];
 assert.equal(record.note,'Updated note');
 assert.equal(record.videoUrl,expected.url);assert.equal(record.code,expected.code);
 assert.deepEqual(record.videos,[expected,current.videos[1]]);
 await service.close();service=await createService(repository);
 assert.deepEqual((await service.dispatch('read')).deals[0],record);
 assert.equal(backups.length,1);
});
