import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProgress,seedTestProgress,readProgress,localDate,validDate,status,startDay,finishScreen,checkActivity,resumeScreen,canReview,shouldInstruct,dismissInstruction,instructionPreference,stepsForDay,reviewScreen,saveTrailStep,markTrailMapSeen,saveTrailTiming} from '../src/child/journey.mjs';
const first='2026-12-13',second='2026-12-14';
function finish(p,date){
 for(const screen of p.completedDates.length===5?['ready','bible','think','bite','prayer','challenge','trail-task','trail']:['ready','bible','think','bite','challenge','prayer','trail-task','trail']){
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
 for(const screen of ['ready','bible','think','bite','prayer','challenge']){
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

test('test clock seeds any selected day, unlocked today, with no fabricated activity progress',()=>{
 for(let day=1;day<=6;day++){
  const seed=seedTestProgress('ot55',day,'2027-01-02');
  assert.equal(seed.completedDates.length,day-1);
  assert.deepEqual({...seed,completedDates:[]},freshProgress('ot55'));
  assert.equal(status(seed,'2027-01-02'),'available');
  assert.deepEqual(readProgress(JSON.stringify(seed)),seed);
  const started=startDay(seed,'2027-01-02');
  assert.equal(resumeScreen(started),'ready');assert.ok(shouldInstruct(started));
  assert.equal(started.completedDates.length+1,day);
  assert.equal(canReview(started,day,0),false);
  if(day>1)assert.ok(canReview(started,day-1,0));
 }
});
test('seeded dates cross year, leap-day and DST boundaries and reject invalid input',()=>{
 assert.deepEqual(seedTestProgress('ot55',6,'2027-01-02').completedDates,['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01']);
 assert.deepEqual(seedTestProgress('ot55',3,'2028-03-01').completedDates,['2028-02-28','2028-02-29']);
 assert.deepEqual(seedTestProgress('ot55',4,'2026-03-10').completedDates,['2026-03-07','2026-03-08','2026-03-09']);
 for(const day of [0,7,2.5,'6',null])assert.throws(()=>seedTestProgress('ot55',day,'2027-01-02'));
 assert.throws(()=>seedTestProgress('ot55',6,'2026-02-30'));
 assert.throws(()=>seedTestProgress('ot55',6,'0000-01-01'));
});
test('seeded Day 6 still requires every normal step and earns treasure only after final key and chest tap',async()=>{
 const {collectFinalKey,awardTreasure,finishTreasure,treasureEarned}=await import('../src/child/journey.mjs');
 const date='2027-01-02';
 let p=startDay(seedTestProgress('ot55',6,date),date);
 assert.equal(awardTreasure(p),p);assert.equal(collectFinalKey(p,date),p);
 for(const screen of ['ready','bible','think','bite','prayer','challenge']){
  if(screen==='challenge'){
   assert.equal(finishScreen(p,screen),p);
   p={...p,finaleSession:{index:10,answers:Array(10).fill({correct:false,points:0})}};
  }
  p=finishScreen(p,screen);
  if(p.pending)p=checkActivity(p,date);
 }
 assert.equal(resumeScreen(p),'trail-task');assert.equal(collectFinalKey(p,date),p);
 for(let n=1;n<=50;n++)p=saveTrailStep(p,n);
 p=collectFinalKey(p,date);assert.equal(p.completedDates.length,6);
 assert.equal(resumeScreen(p),'treasure-discovery');assert.ok(!treasureEarned(p));
 p=awardTreasure(p);assert.ok(treasureEarned(p));assert.equal(awardTreasure(p),p);
 p=finishTreasure(p);assert.equal(resumeScreen(p),'tomorrow');
 const restarted=seedTestProgress('ot55',6,date);assert.equal(restarted.treasureState,null);
 assert.equal(restarted.finaleSession,null);assert.deepEqual(restarted.questionSessions,{});
 assert.equal(p.treasureState,'complete');
});

test('vault records original finale and independent replay bests without modifying journey or award',async()=>{
 const {bestQuizRecord,recordQuizReplay,treasureEarned}=await import('../src/child/journey.mjs');
 const {newFinale,answerFinale,acknowledgeFinale}=await import('../src/child/finale/engine.mjs');
 const qs=Array.from({length:10},(_,i)=>({id:String(i),choices:['a','b','c','d'].map(id=>({id,text:id})),correctChoiceId:'a'}));
 const attempt=(correct,time,n=10)=>{let s={...newFinale(qs),tutorialSeen:true};for(let i=0;i<n;i++)s=acknowledgeFinale(answerFinale(qs,s,i<correct?'a':'b',time));return s};
 const original=attempt(8,30000);
 const dates=Array.from({length:6},(_,i)=>'2026-12-'+(13+i));
 const unlocked={...freshProgress(),completedDates:dates,treasureState:'complete',finaleSession:original};
 assert.ok(treasureEarned(unlocked));assert.deepEqual(bestQuizRecord(unlocked,qs),{correct:8,points:800});
 const faster=recordQuizReplay(unlocked,qs,attempt(6,0));
 assert.notEqual(faster,unlocked);assert.deepEqual(faster.quizBest,{correct:8,points:2400});
 assert.deepEqual({...faster,quizBest:null},unlocked);
 assert.equal(faster.finaleSession,original);
 const accurate=recordQuizReplay(faster,qs,attempt(10,30000));
 assert.deepEqual(accurate.quizBest,{correct:10,points:2400});
 const restored=readProgress(JSON.stringify(accurate));
 assert.deepEqual(bestQuizRecord(restored,qs),{correct:10,points:2400});
 assert.equal(recordQuizReplay(restored,qs,attempt(9,30000)),restored);
 assert.equal(recordQuizReplay(restored,qs,attempt(10,0,9)),restored);
 const invalid=attempt(10,0);invalid.answers[0].points=999;
 assert.equal(recordQuizReplay(restored,qs,invalid),restored);
 assert.deepEqual(restored.completedDates,dates);assert.equal(restored.treasureState,'complete');assert.deepEqual(restored.finaleSession,original);
 for(const locked of [freshProgress(),{...unlocked,treasureState:'pending'}])assert.equal(recordQuizReplay(locked,qs,attempt(10,0)),locked);
});

test('legacy unlocked profile has no fabricated quiz record; completed zero score is different',async()=>{
 const {bestQuizRecord,recordQuizReplay}=await import('../src/child/journey.mjs');
 const {newFinale,answerFinale,acknowledgeFinale}=await import('../src/child/finale/engine.mjs');
 const qs=Array.from({length:10},(_,i)=>({id:String(i),choices:['a','b','c','d'].map(id=>({id,text:id})),correctChoiceId:'a'}));
 const old={...freshProgress(),completedDates:Array.from({length:6},(_,i)=>'2026-12-'+(13+i)),treasureState:'earned'};
 delete old.quizBest;
 const restored=readProgress(JSON.stringify(old));assert.equal(bestQuizRecord(restored,qs),null);
 let zero={...newFinale(qs),tutorialSeen:true};for(let i=0;i<10;i++)zero=acknowledgeFinale(answerFinale(qs,zero,'b',0));
 const updated=recordQuizReplay(restored,qs,zero);
 assert.deepEqual(bestQuizRecord(readProgress(JSON.stringify(updated)),qs),{correct:0,points:0});
 assert.equal(recordQuizReplay(updated,qs,zero),updated);
 for(const quizBest of [{correct:11,points:4000},{correct:8,points:700},{correct:5,points:2010},{correct:5,points:1501},{correct:5,points:-10}])assert.throws(()=>readProgress(JSON.stringify({...old,quizBest})));
 assert.throws(()=>readProgress(JSON.stringify({...freshProgress(),quizBest:{correct:0,points:0}})));
});

test('Day 5 and Day 6 share one day-aware order for progression, checkoff, instructions and review',()=>{
 const date='2027-01-02';
 for(const day of [5,6]){
  const expected=day===6?['ready','bible','think','prayer','challenge','trail']:['ready','bible','think','challenge','prayer','trail'];
  assert.deepEqual(stepsForDay(day),expected);
  let p=startDay(seedTestProgress('ot55',day,date),date);
  const reload=()=>{p=readProgress(JSON.stringify(p))};
  for(let i=0;i<5;i++){
   const screen=expected[i];
   reload();assert.equal(p.step,i);assert.equal(resumeScreen(p),screen);assert.ok(shouldInstruct(p));
   for(let j=0;j<6;j++){
    assert.equal(reviewScreen(day,j),expected[j]);
    assert.equal(canReview(p,day,j),j<i&&['ready','bible','think','prayer'].includes(expected[j]));
   }
   p=dismissInstruction(p);reload();assert.equal(shouldInstruct(p),false);
   if(screen==='think'){p=finishScreen(p,'think');reload();assert.equal(resumeScreen(p),'bite')}
   if(day===6&&screen==='prayer'){
    assert.equal(finishScreen(p,'challenge'),p);
    assert.throws(()=>readProgress(JSON.stringify({...p,finaleSession:{index:0,answers:[]}})));
   }
   if(day===6&&screen==='challenge'){
    assert.equal(finishScreen(p,screen),p);
    p={...p,finaleSession:{index:1,answers:[{}]}};reload();
    assert.equal(finishScreen(p,screen),p);
    p={...p,finaleSession:{index:10,answers:Array(10).fill({})}};
   }
   p=finishScreen(p,screen==='think'?'bite':screen);reload();
   assert.equal(resumeScreen(p),'checklist');assert.equal(canReview(p,day,i),false);
   assert.equal(finishScreen(p,p.screen),p);
   p=checkActivity(p,date);reload();
  }
  assert.equal(resumeScreen(p),'trail-task');
  assert.ok(canReview(p,day,expected.indexOf('prayer')));
  assert.ok(!canReview(p,day,expected.indexOf('challenge')));
  assert.equal(reviewScreen(5,4),'prayer');
  assert.ok(canReview(p,day-1,4));
 }
});

test('scheduled timed trail persists across reload and checkoff; timed final key remains exactly once',async()=>{
 const {assignTrailSchedule,saveTimedTrailProgress,collectFinalKey,trailComplete,awardTreasure}=await import('../src/child/journey.mjs');
 const {assignedTrailGame}=await import('../src/child/trail/registry.mjs');
 const date='2027-01-02',enter=day=>{
  let p=startDay(seedTestProgress('ot55',day,date),date);
  for(const screen of stepsForDay(day).slice(0,5)){
   if(screen==='challenge'&&day===6)p={...p,finaleSession:{index:10,answers:Array(10).fill({})}};
   if(screen==='think')p=finishScreen(p,'think');
   p=checkActivity(finishScreen(p,screen==='think'?'bite':screen),date);
  }
  return p;
 };
 for(const day of [1,6]){
  let p=assignTrailSchedule(enter(day),day===1?()=>0:()=>.99);
  assert.equal(assignedTrailGame(p).id,'trail-jump');
  const schedule=p.trailSchedule;assert.equal(assignTrailSchedule(p),p);
  assert.equal(saveTrailStep(p,1),p);assert.equal(finishScreen(p,'trail-task'),p);assert.equal(collectFinalKey(p,date),p);
  p=saveTimedTrailProgress(p,12000);p=readProgress(JSON.stringify(p));
  assert.deepEqual(p.trailSchedule,schedule);assert.equal(p.trailProgressMs,12000);
  assert.equal(saveTimedTrailProgress(p,11000),p);assert.equal(saveTimedTrailProgress(p,30001),p);
  assert.throws(()=>readProgress(JSON.stringify({...p,trailProgressMs:30001})));
  assert.throws(()=>readProgress(JSON.stringify({...p,trailSchedule:['bogus']})));
  p=saveTimedTrailProgress(p,30000);assert.ok(trailComplete(p));
  if(day===1){p=finishScreen(p,'trail-task');p=checkActivity(finishScreen(p,'trail'),date)}
  else {p=collectFinalKey(p,date);assert.equal(collectFinalKey(p,date),p);assert.equal(p.treasureState,'pending');p=awardTreasure(p);assert.equal(awardTreasure(p),p)}
  assert.equal(p.completedDates.length,day);assert.equal(p.trailProgressMs,0);assert.deepEqual(p.trailSchedule,schedule);
  assert.deepEqual(readProgress(JSON.stringify(p)),p);
 }
});

test('Challenge game selections persist per question and across days, legacy saves remain valid',async()=>{
 const {assignChallengeGame}=await import('../src/child/journey.mjs');
 const q={id:'a',kind:'singleWordChoice'},b={id:'b',kind:'trueFalse'};
 let p=startDay(freshProgress(),first);
 for(const screen of ['ready','bible','think','bite']){
  p=finishScreen(p,screen);if(p.pending)p=checkActivity(p,first);
 }
 p=assignChallengeGame(p,q,()=>0);const history=p.challengeGames;
 assert.equal(history[0].gameId,'inflate-answer');
 assert.equal(assignChallengeGame(p,q,()=>.999),p);
 p=assignChallengeGame(readProgress(JSON.stringify(p)),b,()=>0);
 assert.equal(p.challengeGames[1].gameId,'food-slice');
 p=finish(p,first);assert.deepEqual(p.challengeGames.map(e=>e.gameId),['inflate-answer','food-slice']);assert.deepEqual(p.questionSessions,{});
 p=startDay(p,second);
 for(const screen of ['ready','bible','think','bite']){p=finishScreen(p,screen);if(p.pending)p=checkActivity(p,second)}
 p=assignChallengeGame(p,q,()=>0);assert.equal(p.challengeGames.at(-1).gameId,'tap-answer');
 assert.deepEqual(readProgress(JSON.stringify(p)),p);
 assert.throws(()=>readProgress(JSON.stringify({...p,challengeGames:[...p.challengeGames,p.challengeGames.at(-1)]})));
 const old={...p};delete old.challengeGames;assert.deepEqual(readProgress(JSON.stringify(old)).challengeGames,[]);
 assert.notEqual(freshProgress('nt03').challengeGames,p.challengeGames);
});
