const {test}=require('node:test');
const assert=require('node:assert/strict');

test('form drafts are independent by session and analysis type and clear only on explicit new task',()=>{
 const {createFormDrafts}=require('../src/form-drafts.cjs');
 const drafts=createFormDrafts({defaultRegion:'DE'});
 const competitor={...drafts.open('s1','competitor'),query:'OHMO',brand:'OHMO',seller:'Amazon.com',notes:'Only this request',asins:['B09LYZCYKY'],subtype:'listing'};
 drafts.save('s1',competitor);
 const keywords=drafts.open('s1','keywords');
 assert.equal(keywords.query,'');assert.equal(keywords.brand,'');assert.equal(keywords.seller,'');assert.equal(keywords.notes,'');assert.deepEqual(keywords.asins,[]);
 assert.deepEqual(drafts.open('s1','competitor'),competitor);
 assert.equal(drafts.open('s2','competitor').notes,'');
 drafts.save('s1',{...keywords,notes:'Unsent keyword work'});
 assert.equal(drafts.open('s1').notes,'Unsent keyword work');
 const cleared=drafts.reset('s1','keywords');
 assert.equal(cleared.notes,'');assert.equal(cleared.region,'DE');
 assert.equal(drafts.open('s1','competitor').notes,competitor.notes);
 assert.deepEqual(competitor.asins,['B09LYZCYKY']);
});
