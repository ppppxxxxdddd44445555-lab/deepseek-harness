import test from 'node:test';
import assert from 'node:assert/strict';
const module=await import('../development/gate.mjs').catch(()=>({}));
test('development activation requires an explicit opt-in and rejects production environments',()=>{
  assert.equal(typeof module.requireDevelopmentMode,'function');
  for(const [enabled,env] of [[false,{}],[true,{}],[true,{DSH_DATA_DEVELOPMENT:'1',NODE_ENV:'production'}]])assert.throws(()=>module.requireDevelopmentMode(enabled,env),/development/i);
  assert.doesNotThrow(()=>module.requireDevelopmentMode(true,{DSH_DATA_DEVELOPMENT:'1',NODE_ENV:'development'}));
});
