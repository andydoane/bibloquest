// Browser-independent profile persistence. Story progress remains owned by journey.mjs.
import {STORAGE_KEY,freshProgress,readProgress,status,startDay,treasureEarned,validDate} from './journey.mjs';
import {storyById} from './story-catalog.mjs';
export const PROFILE_KEY='bibloquest.profiles.v1';
export const QA_KEY='bibloquest.app-testing.profiles.v1';
const LEGACY_QA_KEY='bibloquest.app-testing.v1';
export const DEFAULT_PROFILE='child-1';
const emptyProfile=()=>({activeStoryId:null,dayClaim:null,stories:{}});
export const freshProfiles=()=>({version:1,selectedProfileId:DEFAULT_PROFILE,profiles:{[DEFAULT_PROFILE]:emptyProfile()}});
export const childProfile=record=>record.profiles[record.selectedProfileId];
export const journeyFor=(profile,id)=>profile.stories[id]??freshProgress(id);
export const gemBalance=profile=>Object.values(profile.stories).reduce((sum,p)=>sum+p.readingGems.length,0);
export const ownedStories=profile=>Object.values(profile.stories).filter(treasureEarned).map(p=>p.storyId);
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const known=id=>typeof id==='string'&&!!storyById(id);
function validateStory(p,id,validate){
 const progress=readProgress(JSON.stringify(p),id);
 if(!validate(progress))throw Error('Invalid saved question state');
 return progress;
}
function lastCompleted(profile){
 return Object.values(profile.stories).flatMap(p=>p.completedDates.map((date,i)=>({date,storyId:p.storyId,day:i+1}))).sort((a,b)=>b.date.localeCompare(a.date))[0]??null;
}
function readChild(raw,validate){
 if(!plain(raw)||!plain(raw.stories)||!(raw.activeStoryId===null||known(raw.activeStoryId)))throw Error('Invalid child profile');
 const stories=Object.fromEntries(Object.entries(raw.stories).map(([id,p])=>{
  if(!known(id)||!plain(p))throw Error('Invalid story record');
  return [id,validateStory(p,id,validate)];
 }));
 const dates=Object.values(stories).flatMap(p=>p.completedDates);
 if(new Set(dates).size!==dates.length)throw Error('Duplicate completion date');
 const claim=raw.dayClaim;
 if(claim!==null){
  if(!plain(claim)||!validDate(claim.date)||!known(claim.storyId)||!Number.isInteger(claim.day)||claim.day<1||claim.day>6)throw Error('Invalid daily allowance');
  const p=stories[claim.storyId];
  if(!p||!(p.completedDates[claim.day-1]===claim.date||p.started&&claim.day===p.completedDates.length+1))throw Error('Invalid day claim');
 }
 const profile={activeStoryId:raw.activeStoryId,dayClaim:claim,stories};
 const last=lastCompleted(profile);
 if(last&&(!claim||last.date>claim.date))throw Error('Missing daily allowance');
 return profile;
}
export function readProfiles(raw,validate=()=>true){
 const record=JSON.parse(raw);
 if(!plain(record)||record.version!==1||!plain(record.profiles)||typeof record.selectedProfileId!=='string'||!Object.hasOwn(record.profiles,record.selectedProfileId))throw Error('Invalid profile storage');
 const profiles=Object.fromEntries(Object.entries(record.profiles).map(([id,p])=>{
  if(!/^child-[a-z0-9-]+$/.test(id))throw Error('Invalid profile ID');
  return [id,readChild(p,validate)];
 }));
 return {...record,profiles};
}
export function replaceChild(record,profile){
 return {...record,profiles:{...record.profiles,[record.selectedProfileId]:profile}};
}
export function migrateLegacy(raw,date,validate=()=>true){
 const record=freshProfiles();
 if(raw==null)return record;
 const p=readProgress(raw,'ot55');
 if(!validate(p))throw Error('Invalid legacy question state');
 const profile={activeStoryId:p.started||p.completedDates.length?'ot55':null,stories:{ot55:p},dayClaim:null};
 profile.dayClaim=lastCompleted(profile);
 // Legacy unfinished days have no start timestamp. Reserve today, never invent a past start.
 if(p.started&&(!profile.dayClaim||date>profile.dayClaim.date))profile.dayClaim={date,storyId:p.storyId,day:p.completedDates.length+1};
 return replaceChild(record,profile);
}
export function selectQuest(profile,id){
 if(!known(id))throw Error('Unknown story');
 return profile.activeStoryId===id?profile:{...profile,activeStoryId:id};
}
export function questStatus(profile,id,date){
 const p=journeyFor(profile,id),st=status(p,date),claim=profile.dayClaim;
 if(st==='finished'||st==='waiting')return st;
 if(claim&&(date<claim.date||date===claim.date&&(claim.storyId!==id||claim.day!==p.completedDates.length+1)))return 'waiting';
 return st;
}
export function reserveDay(profile,id,date){
 const st=questStatus(profile,id,date);
 if(st!=='available'&&st!=='resume'||profile.activeStoryId!==id)return profile;
 const p=startDay(journeyFor(profile,id),date);
 return {...profile,dayClaim:{date,storyId:id,day:p.completedDates.length+1},stories:{...profile.stories,[id]:p}};
}
export function saveJourney(profile,p,date){
 if(!known(p.storyId))throw Error('Unknown story');
 const prior=journeyFor(profile,p.storyId);
 if(p===prior)return profile;
 if(prior.completedDates.some((d,i)=>p.completedDates[i]!==d)||p.completedDates.length>prior.completedDates.length+1||prior.readingGems.some(slot=>!p.readingGems.includes(slot))||treasureEarned(prior)&&!treasureEarned(p))throw Error('Cannot replace earned progress');
 if(!prior.started&&p.started)throw Error('Reserve the day before starting');
 if(p.completedDates.length>prior.completedDates.length){
  if(profile.activeStoryId!==p.storyId||questStatus(profile,p.storyId,date)!=='resume'||p.completedDates.at(-1)!==date)throw Error('Daily allowance unavailable');
  return {...profile,dayClaim:{date,storyId:p.storyId,day:p.completedDates.length},stories:{...profile.stories,[p.storyId]:p}};
 }
 return {...profile,stories:{...profile.stories,[p.storyId]:p}};
}
function nextDate(date){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
export function canAdvanceQA(record,date){
 const p=childProfile(record),claim=p.dayClaim;
 return !!claim&&date<=claim.date;
}
export function advanceQA(record,date){
 return canAdvanceQA(record,date)?nextDate(childProfile(record).dayClaim.date):date;
}
// A compare-before-write lease protects newer tab saves. Original v1 keys are never changed.
export function openProfiles(storage,date,{qa=false,validate=()=>true}={}){
 const key=qa?QA_KEY:PROFILE_KEY;
 let raw=null,record=freshProfiles(),clock=date,blocked=false,warning='';
 try{
  raw=storage.getItem(key);
  if(raw!==null){
   if(qa){const session=JSON.parse(raw);if(!validDate(session.date))throw Error('Invalid QA clock');clock=session.date;record=readProfiles(JSON.stringify(session.record),validate)}
   else record=readProfiles(raw,validate);
  }else if(qa){
   const legacy=storage.getItem(LEGACY_QA_KEY);
   if(legacy!==null){const session=JSON.parse(legacy);if(session.version!==1||!validDate(session.date))throw Error('Invalid legacy QA');clock=session.date;record=migrateLegacy(JSON.stringify(session.progress),clock,validate)}
   else {const normal=storage.getItem(PROFILE_KEY);record=normal===null?migrateLegacy(storage.getItem(STORAGE_KEY),date,validate):readProfiles(normal,validate)}
   const claim=childProfile(record).dayClaim;if(claim&&clock<claim.date)clock=claim.date;
  }else record=migrateLegacy(storage.getItem(STORAGE_KEY),date,validate);
 }catch{record=freshProfiles();blocked=true;warning='Saved progress could not be loaded. Original storage has been left untouched; this session is temporary.'}
 function write(next,nextDate=clock){
  record=next;clock=nextDate;
  if(blocked)return false;
  try{
   if(storage.getItem(key)!==raw)throw Error('Progress changed in another tab');
   const value=JSON.stringify(qa?{date:clock,record}:record);
   storage.setItem(key,value);raw=value;return true;
  }catch{blocked=true;warning='Progress cannot be saved or was changed in another tab. Reload to recover saved progress.';return false}
 }
 if(!blocked&&raw===null)write(record,clock);
 return {get record(){return record},get date(){return clock},get warning(){return warning},write,
  resetQA(nextDate){if(!qa)throw Error('Cannot reset normal progress');try{raw=storage.getItem(key);blocked=false;warning='';return write(freshProfiles(),nextDate)}catch{blocked=true;return false}}};
}
