import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProfiles,childProfile,replaceChild,journeyFor,gemBalance,ownedStories,selectQuest,questStatus,reserveDay,saveJourney,openProfiles,readProfiles,PROFILE_KEY,QA_KEY,canAdvanceQA,advanceQA} from '../src/child/profile-store.mjs';
import {STORAGE_KEY,freshProgress,seedTestProgress,startDay,finishScreen,checkActivity,collectReadingGem,awardTreasure} from '../src/child/journey.mjs';

const day='2026-12-22',tomorrow='2026-12-23';
const memory=(entries=[])=>{const data=new Map(entries);return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),data}};
const empty=()=>childProfile(freshProfiles());
const reserve=(p,id,date)=>reserveDay(selectQuest(p,id),id,date);
test('profile migration preserves the original record and resumes without another allowance',()=>{
 let old=startDay(freshProgress(),day);
 old=checkActivity(finishScreen(old,'ready'),day);
 old=collectReadingGem(old,1,'scripture');
 const raw=JSON.stringify(old),storage=memory([[STORAGE_KEY,raw]]);
 const opened=openProfiles(storage,day),p=childProfile(opened.record);
 assert.deepEqual(journeyFor(p,'ot55'),old);assert.equal(gemBalance(p),1);
 assert.equal(p.activeStoryId,'ot55');assert.equal(questStatus(p,'nt03',day),'waiting');
 const next=reserve(p,'nt03',tomorrow);opened.write(replaceChild(opened.record,next));
 assert.deepEqual(childProfile(openProfiles(storage,tomorrow).record),next);
 assert.equal(storage.getItem(STORAGE_KEY),raw);
});
test('switching and restoring preserve separate stories and reserve one day across all quests',()=>{
 let p=reserve(empty(),'ot55',day),old=journeyFor(p,'ot55');
 old=checkActivity(finishScreen(old,'ready'),day);
 p=saveJourney(p,old,day);
 p=selectQuest(p,'nt03');
 assert.equal(questStatus(p,'nt03',day),'waiting');assert.equal(reserveDay(p,'nt03',day),p);
 p=reserve(p,'nt03',tomorrow);
 assert.equal(journeyFor(p,'nt03').started,true);assert.deepEqual(journeyFor(p,'ot55'),old);
 assert.equal(questStatus(p,'ot55',tomorrow),'waiting');
 p=selectQuest(p,'ot55');assert.equal(questStatus(p,'ot55','2026-12-24'),'resume');
 p=reserveDay(p,'ot55','2026-12-24');assert.equal(journeyFor(p,'ot55').screen,'bible');
 assert.equal(questStatus(p,'nt03','2026-12-24'),'waiting');
 assert.deepEqual(childProfile(readProfiles(JSON.stringify(replaceChild(freshProfiles(),p)))),p);
});
test('a completion consumes the shared allowance even after changing active quest',()=>{
 let p=reserve(empty(),'ot55',day),old=journeyFor(p,'ot55');
 // Synthetic completed state; the journey suite independently exercises the trail transition.
 const completed={...freshProgress('ot55'),completedDates:[day]};
 p=saveJourney(p,completed,day);
 assert.equal(questStatus(p,'ot55',day),'waiting');assert.equal(questStatus(p,'nt03',day),'waiting');
 assert.throws(()=>saveJourney(p,{...freshProgress('nt03'),completedDates:[day]},day));
 assert.equal(questStatus(p,'nt03',tomorrow),'available');assert.equal(old.started,true);
 assert.equal(questStatus(p,'nt03','2026-12-21'),'waiting');
});
test('multiple treasures and reading gem slots are derived from story ownership, not duplicated currencies',()=>{
 const complete=(id,date)=>{
  const seeded=seedTestProgress(id,6,date);
  const done={...seeded,completedDates:[...seeded.completedDates,date],treasureState:'pending'};
  return collectReadingGem(awardTreasure(done),1,'scripture');
 };
 const a=complete('ot55','2026-12-06'),b=complete('nt03','2026-12-12');
 const p={...empty(),activeStoryId:'nt03',stories:{ot55:a,nt03:b},dayClaim:{date:'2026-12-12',storyId:'nt03',day:6}};
 assert.deepEqual(ownedStories(p),['ot55','nt03']);assert.equal(gemBalance(p),2);
 assert.equal(collectReadingGem(a,1,'scripture'),a);
 const restored=childProfile(readProfiles(JSON.stringify(replaceChild(freshProfiles(),p))));
 assert.equal(gemBalance(restored),2);assert.equal(restored.activeStoryId,'nt03');
 const updated=saveJourney(restored,collectReadingGem(a,1,'explanation'),day);
 assert.equal(gemBalance(updated),3);assert.equal(updated.activeStoryId,'nt03');assert.deepEqual(ownedStories(updated),['ot55','nt03']);
});
test('QA copy, clock, and reset are isolated; malformed and newer saves are protected',()=>{
 const storage=memory();const normal=openProfiles(storage,day);
 normal.write(replaceChild(normal.record,reserve(empty(),'ot55',day)));
 const raw=storage.getItem(PROFILE_KEY),qa=openProfiles(storage,day,{qa:true});
 assert.deepEqual(qa.record,normal.record);assert.ok(canAdvanceQA(qa.record,qa.date));
 const next=advanceQA(qa.record,qa.date);assert.equal(next,tomorrow);qa.write(qa.record,next);
 assert.equal(openProfiles(storage,day,{qa:true}).date,tomorrow);
 qa.resetQA(day);assert.deepEqual(qa.record,freshProfiles());assert.equal(storage.getItem(PROFILE_KEY),raw);
 const stale=openProfiles(storage,day),newer=openProfiles(storage,day);
 newer.write(replaceChild(newer.record,selectQuest(childProfile(newer.record),'nt03')));
 const newerRaw=storage.getItem(PROFILE_KEY);
 assert.equal(stale.write(stale.record),false);assert.equal(storage.getItem(PROFILE_KEY),newerRaw);
 storage.data.set(PROFILE_KEY,'broken');const bad=openProfiles(storage,day);
 assert.equal(bad.write(bad.record),false);assert.equal(storage.getItem(PROFILE_KEY),'broken');assert.ok(storage.getItem(QA_KEY));
});
test('profile ownership remains isolated in the versioned envelope',()=>{
 const a=reserve(empty(),'ot55',day),b=reserve(empty(),'nt03',day);
 const record={version:1,selectedProfileId:'child-2',profiles:{'child-1':a,'child-2':b}};
 const restored=readProfiles(JSON.stringify(record));
 assert.equal(childProfile(restored).activeStoryId,'nt03');
 const changed=replaceChild(restored,selectQuest(childProfile(restored),'ot55'));
 assert.deepEqual(changed.profiles['child-1'],a);assert.deepEqual(changed.profiles['child-2'].stories,b.stories);
});

test('Challenge presentation history is story/profile scoped and QA changes never alter normal storage',async()=>{
 const {assignChallengeGame}=await import('../src/child/journey.mjs');
 const storage=memory(),normal=openProfiles(storage,day);
 let p=reserve(empty(),'ot55',day),quest=journeyFor(p,'ot55');
 for(const screen of ['ready','bible','think','bite']){quest=finishScreen(quest,screen);if(quest.pending)quest=checkActivity(quest,day)}
 quest=assignChallengeGame(quest,{id:'first',kind:'trueFalse'},()=>0);
 p=saveJourney(p,quest,day);normal.write(replaceChild(normal.record,p));
 const raw=storage.getItem(PROFILE_KEY),qa=openProfiles(storage,day,{qa:true});
 let qp=childProfile(qa.record),qj=journeyFor(qp,'ot55');
 assert.deepEqual(qj.challengeGames,quest.challengeGames);
 qj=assignChallengeGame(qj,{id:'second',kind:'multipleChoice'},()=>0);
 qp=saveJourney(qp,qj,day);qa.write(replaceChild(qa.record,qp));
 assert.equal(journeyFor(childProfile(openProfiles(storage,day,{qa:true}).record),'ot55').challengeGames.length,2);
 assert.equal(journeyFor(childProfile(openProfiles(storage,day).record),'ot55').challengeGames.length,1);
 assert.deepEqual(journeyFor(qp,'nt03').challengeGames,[]);assert.equal(storage.getItem(PROFILE_KEY),raw);
});
