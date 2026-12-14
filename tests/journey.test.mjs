import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProgress,readProgress,localDate,validDate,status,startDay,finishScreen,checkActivity,resumeScreen,canReview,shouldInstruct,dismissInstruction,instructionPreference,STEPS} from '../src/child/journey.mjs';
const first='2026-12-13',second='2026-12-14';
function finish(p,date){
 for(const screen of ['ready','bible','think','bite','challenge','prayer','trail-task','trail']){
  p=finishScreen(p,screen);
  if(p.pending)p=checkActivity(p,date);
 }
 return p;
}
test('starts directly at Get Ready; pending check survives reload, cannot skip or duplicate',()=>{
 let p=startDay(freshProgress(),first);
 assert.equal(resumeScreen(p),'ready');assert.ok(shouldInstruct(p));
 p=dismissInstruction(p);assert.ok(!shouldInstruct(p));assert.equal(finishScreen(p,'challenge'),p);
 p=finishScreen(p,'ready');assert.equal(resumeScreen(p),'checklist');
 assert.equal(finishScreen(p,'ready'),p);
 p=readProgress(JSON.stringify(p));assert.ok(p.pending);
 p=checkActivity(p,first);assert.equal(resumeScreen(p),'bible');assert.ok(shouldInstruct(p));assert.equal(checkActivity(p,first),p);
 assert.ok(canReview(p,1,0));assert.ok(!canReview(p,1,1));assert.ok(!canReview(p,1,3));
});
test('Think and Bible Bite, trail task and map each have a single checkoff',()=>{
 let p=startDay(freshProgress(),first);
 for(const screen of ['ready','bible'])p=checkActivity(finishScreen(p,screen),first);
 p=finishScreen(p,'think');assert.equal(p.screen,'bite');assert.ok(!p.pending);
 p=checkActivity(finishScreen(p,'bite'),first);assert.equal(p.screen,'challenge');
 for(const screen of ['challenge','prayer'])p=checkActivity(finishScreen(p,screen),first);
 p=finishScreen(p,'trail-task');assert.equal(p.screen,'trail');assert.ok(!p.pending);
 p=finishScreen(p,'trail');assert.equal(p.completedDates.length,0);assert.ok(p.pending);
 p=checkActivity(p,second);assert.deepEqual(p.completedDates,[second]);assert.equal(status(p,second),'waiting');
 assert.equal(startDay(p,second),p);assert.equal(status(p,first),'waiting');
 assert.equal(status(p,'2026-12-17'),'available');assert.ok(canReview(p,1,0));assert.ok(!canReview(p,1,3));assert.ok(!canReview(p,1,5));assert.ok(!canReview(p,2,0));
});
test('six days finish once, with no more new days; opt-out only after completion',()=>{
 let p=freshProgress();
 assert.equal(instructionPreference(p,false),p);
 for(let n=13;n<=18;n++){const date='2026-12-'+n;p=finish(startDay(p,date),date);assert.equal(p.completedDates.length,n-12)}
 assert.equal(status(p,'2026-12-19'),'finished');assert.equal(startDay(p,'2026-12-19'),p);
 p=instructionPreference(p,false);assert.equal(p.showInstructions,false);assert.equal(instructionPreference(p,true).showInstructions,true);
 assert.deepEqual(readProgress(JSON.stringify(p)),p);
});
test('invalid persisted data rejected, dates are local calendar strings',()=>{
 assert.equal(localDate(new Date(2026,11,13,23,59)),first);
 assert.ok(!validDate('2026-02-30'));assert.ok(validDate('2028-02-29'));
 for(const p of [{...freshProgress(),version:2},{...freshProgress(),step:9},{...freshProgress(),completedDates:[second,first]},{...freshProgress(),pending:true}])assert.throws(()=>readProgress(JSON.stringify(p)));
 assert.throws(()=>readProgress('bad JSON'));
});

test('daily Bible Look For cannot be hidden with optional instructions',()=>{
 let p={...startDay(freshProgress(),first),showInstructions:false};
 assert.equal(shouldInstruct(p),false);
 p=checkActivity(finishScreen(p,'ready'),first);assert.equal(p.screen,'bible');assert.equal(shouldInstruct(p),true);
 p=dismissInstruction(p);assert.equal(shouldInstruct(readProgress(JSON.stringify(p))),false);
 p=checkActivity(finishScreen(p,'bible'),first);assert.equal(shouldInstruct(p),false);
});
