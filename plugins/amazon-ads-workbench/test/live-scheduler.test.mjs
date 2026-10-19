import test from 'node:test';
import assert from 'node:assert/strict';
import {strategyWindow,LiveScheduler} from '../lib/live-scheduler.mjs';
test('overnight weekday is owned by the start day in the account timezone',()=>{
 const schedule={timeZone:'UTC',weekdays:[0],start:'22:00',end:'03:00'};
 assert.equal(strategyWindow(schedule,new Date('2026-10-20T02:00:00Z')).active,true);
 assert.equal(strategyWindow(schedule,new Date('2026-10-20T04:00:00Z')).active,false);
 assert.equal(strategyWindow(schedule,new Date('2026-10-21T02:00:00Z')).active,false);
});
test('scheduler does not access accounts without both explicit execution switches',async()=>{
 const service={config:{allowWrites:true,scheduleEnabled:false},enqueue:()=>{throw Error('unexpected');}};
 await new LiveScheduler(service).tick();
});
