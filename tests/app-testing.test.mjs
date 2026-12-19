import test from 'node:test';
import assert from 'node:assert/strict';
import {STORAGE_KEY,freshProgress,startDay,finishScreen,checkActivity,status,resumeScreen,saveTrailStep,collectFinalKey,collectReadingGem,awardTreasure,finishTreasure} from '../src/child/journey.mjs';
import {APP_TEST_STORAGE_KEY,isAppTesting,openAppTest,resetAppTest,readAppTest,saveAppTest,canAdvanceAppTest,advanceAppTest} from '../src/child/app-testing.mjs';

const date='2026-12-31';
function memory(real=null){
 const values=new Map(real===null?[]:[[STORAGE_KEY,real]]),writes=[];
 return {values,writes,getItem:key=>values.get(key)??null,setItem:(key,value)=>{writes.push(key);values.set(key,value)}};
}
function finishDay(p,date){
 for(const screen of p.completedDates.length===5?['ready','bible','think','bite','prayer','challenge','trail-task','trail']:['ready','bible','think','bite','challenge','prayer','trail-task','trail']){
  if(screen==='trail-task'){
   for(let i=1;i<=50;i++)p=saveTrailStep(p,i);
   if(p.completedDates.length===5)return collectFinalKey(p,date);
  }
  // The existing finale engine separately tests real question/answer state.
  if(screen==='challenge'&&p.completedDates.length===5)p={...p,finaleSession:{index:10,answers:Array(10).fill({})}};
  p=finishScreen(p,screen);
  if(p.pending)p=checkActivity(p,date);
 }
 return p;
}
test('testing opt-in is scoped to the normal app entry and exact flag',()=>{
 const url='https://example.org/bibloquest/app.html';
 assert.equal(isAppTesting('app',url+'?testing=1'),true);
 assert.equal(isAppTesting('app',url),false);
 assert.equal(isAppTesting('app',url+'?testing=0'),false);
 assert.equal(isAppTesting('app',url+'#testing=1'),false);
 assert.equal(isAppTesting(undefined,url+'?testing=1'),false);
});
test('first launch snapshots normal progress without modifying it, then reloads only test storage',()=>{
 const normal=finishDay(startDay(freshProgress(),date),date),raw=JSON.stringify(normal),storage=memory(raw);
 const {session}=openAppTest(storage,'ot55',date);
 assert.deepEqual(session.progress,normal);assert.equal(canAdvanceAppTest(session),true);
 const next=advanceAppTest(session);
 assert.equal(next.date,'2027-01-01');assert.equal(next.progress,session.progress);
 saveAppTest(storage,{...next,progress:startDay(next.progress,next.date)});
 const reopened=openAppTest(storage,'ot55','2027-02-07').session;
 assert.equal(reopened.date,'2027-01-01');assert.equal(resumeScreen(reopened.progress),'ready');assert.equal(status(reopened.progress,reopened.date),'resume');
 assert.equal(canAdvanceAppTest(reopened),false);
 assert.equal(storage.getItem(STORAGE_KEY),raw);
 assert.ok(storage.writes.every(key=>key===APP_TEST_STORAGE_KEY));
});
test('complete each day in order; advancing changes the clock only, and never opens a mid-day or post-finale skip',()=>{
 let session=resetAppTest('ot55',date);
 assert.equal(advanceAppTest(session),session);
 const dates=['2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05'];
 for(let day=0;day<6;day++){
  assert.equal(session.date,dates[day]);assert.equal(status(session.progress,session.date),'available');assert.equal(advanceAppTest(session),session);
  let p=startDay(session.progress,session.date);
  assert.equal(resumeScreen(p),'ready');assert.equal(advanceAppTest({...session,progress:p}).date,session.date);
  const pending={...session,progress:finishScreen(p,'ready')};assert.equal(advanceAppTest(pending),pending);
  p=finishDay(p,session.date);session={...session,progress:p};
  assert.deepEqual(p.completedDates,dates.slice(0,day+1));
  if(day<5){
   assert.equal(status(p,session.date),'waiting');
   assert.equal(startDay(p,session.date),p);
   const next=advanceAppTest(session);assert.equal(next.progress,p);assert.equal(advanceAppTest(next),next);session=next;
  }
 }
 assert.equal(session.progress.treasureState,'pending');assert.equal(resumeScreen(session.progress),'treasure-discovery');assert.equal(advanceAppTest(session),session);
 session={...session,progress:finishTreasure(awardTreasure(session.progress))};assert.equal(advanceAppTest(session),session);
});
test('reset returns only test data to fresh progress and retains normal bytes',()=>{
 let p=startDay(freshProgress(),date);p=checkActivity(finishScreen(p,'ready'),date);p=collectReadingGem(p,1,'scripture');
 const normal=JSON.stringify(p),storage=memory(normal);
 const session=openAppTest(storage,'ot55',date).session;
 assert.deepEqual(session.progress.readingGems,[1]);
 saveAppTest(storage,resetAppTest('ot55','2027-01-07'));
 const reset=openAppTest(storage,'ot55','2027-01-08').session;
 assert.deepEqual(reset.progress,freshProgress());assert.equal(reset.date,'2027-01-07');assert.equal(storage.getItem(STORAGE_KEY),normal);
});
test('corrupt testing data is preserved until explicitly reset; invalid normal data remains untouched',()=>{
 const storage=memory('not json');storage.values.set(APP_TEST_STORAGE_KEY,'bad test record');
 const opened=openAppTest(storage,'ot55',date);
 assert.equal(opened.blocked,true);assert.match(opened.warning,/left untouched/);
 assert.equal(storage.getItem(APP_TEST_STORAGE_KEY),'bad test record');assert.deepEqual(storage.writes,[]);
 saveAppTest(storage,resetAppTest('ot55',date));
 assert.equal(openAppTest(storage,'ot55',date).blocked,false);
 assert.equal(storage.getItem(STORAGE_KEY),'not json');
 const uncopied=memory('bad normal progress'),fallback=openAppTest(uncopied,'ot55',date);
 assert.equal(fallback.blocked,false);assert.match(fallback.warning,/Normal progress could not be copied/);
 assert.equal(uncopied.getItem(STORAGE_KEY),'bad normal progress');
});
test('validates date, progress and question state on reload; preserves normal calendar gate',()=>{
 const blank=resetAppTest('ot55',date);
 assert.throws(()=>readAppTest(JSON.stringify({...blank,date:'2026-02-30'}),'ot55'));
 assert.throws(()=>readAppTest(JSON.stringify({...blank,progress:null}),'ot55'));
 assert.throws(()=>readAppTest(JSON.stringify(blank),'ot55',()=>false));
 const p=finishDay(startDay(blank.progress,date),date);
 assert.equal(status(p,date),'waiting');assert.equal(status(p,'2027-01-01'),'available');
 const rollback=openAppTest(memory(JSON.stringify(p)),'ot55','2026-12-01').session;
 assert.equal(rollback.date,date);assert.equal(canAdvanceAppTest(rollback),true);
 const active=startDay(p,'2027-01-01');
 const activeCopy=openAppTest(memory(JSON.stringify(active)),'ot55',date).session;
 assert.equal(activeCopy.date,'2027-01-01');assert.equal(status(activeCopy.progress,activeCopy.date),'resume');
});
test('storage access failures allow temporary test session without attempting normal writes',()=>{
 const blocked={getItem(){throw Error('denied')},setItem(){assert.fail('unexpected write')}};
 assert.equal(openAppTest(blocked,'ot55',date).blocked,true);
 const storage={getItem:()=>null,setItem(key){assert.equal(key,APP_TEST_STORAGE_KEY);throw Error('quota')}};
 assert.equal(openAppTest(storage,'ot55',date).blocked,true);
});
