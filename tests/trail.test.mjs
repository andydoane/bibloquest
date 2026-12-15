import test from 'node:test';
import assert from 'node:assert/strict';
import {nextFoot,nextStep,createTrailHost} from '../src/child/trail/host.mjs';
import {TRAIL_DOTS,validDot,normalizedPoint} from '../src/child/trail/coordinates.mjs';
test('walking alternates, ignores wrong button, stops at exactly fifty',()=>{
 let n=0;for(let i=0;i<50;i++){const side=nextFoot(n);assert.equal(nextStep(n,side==='left'?'right':'left'),n);n=nextStep(n,side);assert.equal(n,i+1)}
 assert.equal(nextStep(n,'either'),50);assert.equal(nextStep(0,'either'),1);
});
test('trail host saves before drawing, aggregates pauses and rejects stale input',()=>{
 let step,finish,continued=0;const calls=[];
 const host=createTrailHost({initial:48,total:50,makeGame:o=>{step=o.step;finish=o.continueTrail;return {start(){},setPaused(){},update:n=>calls.push('draw'+n),destroy(){}}},onStep:n=>calls.push('save'+n),onContinue:()=>continued++});
 host.start();finish();assert.equal(continued,0);host.setPaused('modal',true);host.setPaused('hidden',true);host.setPaused('modal',false);assert.equal(step('left'),false);
 host.setPaused('hidden',false);assert.equal(step('left'),true);assert.equal(step('left'),false);assert.equal(step('right'),true);assert.deepEqual(calls,['save49','draw49','save50','draw50']);assert.equal(step('left'),false);finish();finish();assert.equal(continued,1);host.destroy();finish();assert.equal(continued,1);assert.equal(step('either'),false);
});
test('map segments are independent normalized coordinates',()=>{
 for(const segments of Object.values(TRAIL_DOTS)){assert.equal(segments.length,6);for(const segment of segments){assert.ok(segment.length>0);assert.ok(segment.every(validDot))}}
 assert.deepEqual(normalizedPoint(60,45,{left:10,top:5,width:100,height:80}),[.5,.5]);assert.equal(normalizedPoint(0,0,{left:10,top:10,width:100,height:100}),null);
});
