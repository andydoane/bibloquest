import test from 'node:test';
import assert from 'node:assert/strict';
import {createMicrogameHost} from '../src/child/microgames/host.mjs';
import {selectMicrogame} from '../src/child/microgames/registry.mjs';
import {flightPosition,FLIGHT_MS,laneForFlight,splitPosition} from '../src/child/microgames/food-slice/physics.mjs';
import {newPresentation} from '../src/child/question-engine.mjs';
import {QUESTION_AREA_PRESETS} from '../src/child/question-area.mjs';
import {EFFECT_NAMES} from '../src/child/effects/effects.mjs';
test('compatible registry and stable separate food lanes',()=>{
 assert.equal(selectMicrogame({kind:'trueFalse'}).id,'food-slice');assert.equal(selectMicrogame({kind:'multipleChoice'}),null);
 for(let t=0;t<=FLIGHT_MS;t+=20){assert.ok(flightPosition(t,0).x<.5);assert.ok(flightPosition(t,1).x>.5)}
 assert.ok(flightPosition(FLIGHT_MS/2,0).y<flightPosition(0,0).y);
 assert.deepEqual(QUESTION_AREA_PRESETS,{compact:16,standard:22,expanded:25});
 assert.ok(EFFECT_NAMES.includes('burst')&&EFFECT_NAMES.includes('slash'));
});
test('host guards duplicate answers, independent pause reasons, persistence and stale callbacks',()=>{
 const q={kind:'trueFalse',correct:true};const calls=[];let callback,done;let state=newPresentation(q);
 const host=createMicrogameHost({question:q,initial:state,makeGame:({options,answer})=>{callback=answer;assert.deepEqual(options,[{id:'true',label:'True'},{id:'false',label:'False'}]);return Object.fromEntries(['start','resume','pause','accept','settle','destroy'].map(name=>[name,(...args)=>calls.push([name,...args])]))},onUpdate:s=>{state=s;calls.push(['save',s.result])},onFeedback:(result,fn)=>{calls.push(['feedback',result]);done=fn},onSolved:solved=>calls.push(['solved',solved])});
 host.setPaused('modal',true);host.start();assert.equal(callback('true'),false);
 host.setPaused('hidden',true);host.setPaused('modal',false);assert.equal(host.running,false);
 host.setPaused('hidden',false);assert.equal(host.running,true);
 assert.equal(callback('invalid'),false);assert.equal(callback('false'),true);assert.equal(state.result,'retry');assert.equal(callback('true'),false);
 assert.ok(calls.findIndex(x=>x[0]==='save')<calls.findIndex(x=>x[0]==='feedback'));
 host.setPaused('modal',true);done();assert.equal(host.running,false);host.setPaused('modal',false);assert.equal(host.running,true);
 assert.equal(callback('true'),true);assert.equal(state.result,'correct');done();assert.equal(host.running,false);assert.equal(callback('true'),false);
 host.destroy();host.destroy();done();assert.equal(calls.filter(x=>x[0]==='destroy').length,1);assert.equal(callback('false'),false);
});
test('destroy during feedback suppresses stale completion',()=>{
 const q={kind:'trueFalse',correct:false};let answer,done,solved=0;
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},accept(){},settle(){},destroy(){}}},onUpdate(){},onFeedback:(r,fn)=>done=fn,onSolved:()=>solved++});
 host.start();answer('false');host.destroy();done();assert.equal(solved,0);
});

test('old feedback callback cannot settle a later attempt',()=>{
 const q={kind:'trueFalse',correct:true};let answer,callbacks=[],solved=[];
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},accept(){},settle(){},destroy(){}}},onUpdate(){},onFeedback:(r,fn)=>callbacks.push(fn),onSolved:value=>solved.push(value)});
 host.start();assert.equal(answer('false'),true);callbacks[0]();assert.equal(answer('true'),true);callbacks[0]();
 assert.deepEqual(solved,[false]);callbacks[1]();assert.deepEqual(solved,[false,true]);host.destroy();
});

test('word-pill flights alternate and split halves travel independently below screen',()=>{
 assert.deepEqual([0,1,2,3,4].map(laneForFlight),[0,1,0,1,0]);
 assert.ok(flightPosition(0,0).y>1&&flightPosition(FLIGHT_MS,1).y>1);
 const origin=flightPosition(FLIGHT_MS/2,0),l=splitPosition(origin,'left',.4),r=splitPosition(origin,'right',.4);
 assert.ok(l.x<r.x&&l.rotation<r.rotation);
 assert.ok(splitPosition(origin,'left',1.2).y>1&&splitPosition(origin,'right',1.2).y>1);
});
test('reaction saves first, waits for completion and unblocking, then feedback; stale callbacks ignored',()=>{
 const q={kind:'trueFalse',correct:false};let answer,reaction,feedback;const calls=[];
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},react(id,result,done){calls.push('react');reaction=done},settle(){calls.push('settle')},destroy(){calls.push('destroy')}}},onUpdate(){calls.push('save')},onFeedback(r,done){calls.push('feedback');feedback=done},onSolved(){calls.push('solved')}});
 host.start();assert.equal(answer('false'),true);assert.deepEqual(calls,['save','react']);assert.equal(answer('true'),false);
 host.setPaused('hidden',true);reaction();assert.deepEqual(calls,['save','react']);host.setPaused('hidden',false);assert.deepEqual(calls,['save','react','feedback']);
 reaction();assert.deepEqual(calls,['save','react','feedback']);feedback();assert.deepEqual(calls,['save','react','feedback','settle','solved']);host.destroy();reaction();feedback();assert.equal(calls.at(-1),'destroy');
});
test('destroy during reaction prevents later feedback',()=>{
 const q={kind:'trueFalse',correct:true};let answer,reaction,feedback=0;
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},react(id,r,done){reaction=done},settle(){},destroy(){}}},onUpdate(){},onFeedback(){feedback++},onSolved(){}});
 host.start();answer('true');host.destroy();reaction();assert.equal(feedback,0);
});
