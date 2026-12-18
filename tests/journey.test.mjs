import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProgress,readProgress,localDate,validDate,status,startDay,finishScreen,checkActivity,resumeScreen,canReview,shouldInstruct,dismissInstruction,instructionPreference,STEPS,saveTrailStep,markTrailMapSeen,saveTrailTiming} from '../src/child/journey.mjs';
const first='2026-12-13',second='2026-12-14';
function finish(p,date){
 for(const screen of ['ready','bible','think','bite','challenge','prayer','trail-task','trail']){
  if(screen==='trail-task')for(let i=1;i<=50;i++)p=saveTrailStep(p,i);
  if(screen==='challenge'&&p.completedDates.length===5){assert.equal(finishScreen(p,screen),p);p={...p,finaleSession:{index:10,answers:Array(10).fill({})}}}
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
 assert.equal(finishScreen(p,'trail-task'),p);for(let i=1;i<=50;i++)p=saveTrailStep(p,i);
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

test('trail progress resumes, rejects skips and migrates old map states without replay',()=>{
 let p=startDay(freshProgress(),first);
 for(const screen of ['ready','bible','think','bite','challenge','prayer']){p=finishScreen(p,screen);if(p.pending)p=checkActivity(p,first)}
 assert.equal(p.screen,'trail-task');assert.equal(saveTrailStep(p,2),p);
 p=saveTrailStep(p,1);p=readProgress(JSON.stringify(p));assert.equal(p.trailSteps,1);
 for(let i=2;i<=50;i++)p=saveTrailStep(p,i);
 assert.equal(saveTrailStep(p,51),p);
 p=finishScreen(p,'trail-task');p=markTrailMapSeen(p);assert.equal(markTrailMapSeen(p),p);
 const old={...p};delete old.trailSteps;delete old.trailMapSeen;delete old.trailFirstFoot;delete old.trailElapsedMs;assert.equal(readProgress(JSON.stringify(old)).trailSteps,50);
 p=checkActivity(finishScreen(p,'trail'),first);assert.equal(p.trailSteps,0);assert.equal(p.trailMapSeen,false);
});

test('trail side and timing are persisted, validated, reset and legacy-safe',()=>{
 let p=startDay(freshProgress(),first);
 for(const screen of ['ready','bible','think','bite','challenge','prayer']){p=finishScreen(p,screen);if(p.pending)p=checkActivity(p,first)}
 assert.ok(shouldInstruct(p));p=dismissInstruction(p);assert.ok(!shouldInstruct(p));
 p=saveTrailStep(p,1,{firstFoot:'right',elapsedMs:0});p=saveTrailTiming(p,1,{firstFoot:'right',elapsedMs:125});
 assert.equal(saveTrailStep(p,2,{firstFoot:'left',elapsedMs:200}),p);p=readProgress(JSON.stringify(p));assert.equal(p.trailFirstFoot,'right');assert.equal(p.trailElapsedMs,125);
 const old={...p};delete old.trailFirstFoot;delete old.trailElapsedMs;assert.equal(readProgress(JSON.stringify(old)).trailElapsedMs,null);assert.throws(()=>readProgress(JSON.stringify({...p,trailElapsedMs:-1})));
});

test('final key auto-checks Trail, preserves finale and persists pending chest then exactly one award',async()=>{
 const {collectFinalKey,awardTreasure,finishTreasure,treasureEarned}=await import('../src/child/journey.mjs');
 let p=freshProgress();for(let n=13;n<=17;n++)p=finish(startDay(p,'2026-12-'+n),'2026-12-'+n);
 assert.equal(collectFinalKey(p,'2026-12-18'),p);assert.equal(awardTreasure(p),p);
 p=startDay(p,'2026-12-18');
 for(const screen of ['ready','bible','think','bite','challenge','prayer']){
  if(screen==='challenge')p={...p,finaleSession:{index:10,answers:Array(10).fill({correct:false,points:0})}};
  p=finishScreen(p,screen);if(p.pending)p=checkActivity(p,'2026-12-18');
 }
 for(let i=1;i<50;i++)p=saveTrailStep(p,i);
 assert.equal(collectFinalKey(p,'2026-12-18'),p);
 p=saveTrailStep(p,50);p=readProgress(JSON.stringify(p));
 const finalSession=p.finaleSession;p=collectFinalKey(p,'2026-12-18');
 assert.equal(p.completedDates.length,6);assert.equal(p.finaleSession,finalSession);assert.equal(p.treasureState,'pending');assert.equal(resumeScreen(p),'treasure-discovery');
 assert.equal(collectFinalKey(p,'2026-12-18'),p);assert.equal(finishTreasure(p),p);assert.equal(treasureEarned(p),false);
 p=readProgress(JSON.stringify(p));p=awardTreasure(p);assert.equal(treasureEarned(p),true);assert.equal(awardTreasure(p),p);
 p=readProgress(JSON.stringify(p));assert.equal(resumeScreen(p),'treasure-discovery');assert.equal(p.treasureState,'earned');p=finishTreasure(p);
 assert.equal(finishTreasure(p),p);assert.equal(awardTreasure(p),p);assert.equal(resumeScreen(p),'tomorrow');assert.ok(treasureEarned(p));assert.equal(startDay(p,'2026-12-20'),p);
});
test('legacy completed quests can discover earned treasure, invalid premature award is rejected',async()=>{
 const {awardTreasure,treasureEarned}=await import('../src/child/journey.mjs');
 const p={...freshProgress(),completedDates:['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18']};
 delete p.treasureState;
 const migrated=readProgress(JSON.stringify(p));assert.deepEqual(migrated.completedDates,p.completedDates);assert.equal(migrated.treasureState,'pending');assert.equal(resumeScreen(migrated),'treasure-discovery');
 assert.ok(treasureEarned(awardTreasure(migrated)));
 for(const treasureState of ['pending','earned','complete','invalid'])assert.throws(()=>readProgress(JSON.stringify({...freshProgress(),treasureState})));
});
