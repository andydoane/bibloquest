import {STORAGE_KEY,freshProgress,readProgress,status,validDate} from './journey.mjs';

// The real app can opt into a persistent, separate QA journey. No changes
// to the normal progress key and no ability to seed or skip activity steps.
export const APP_TEST_STORAGE_KEY='bibloquest.app-testing.v1';
export const isAppTesting=(entry,url)=>entry==='app'&&new URL(url).searchParams.get('testing')==='1';
function nextDate(date){
 const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);
 const value=d.toISOString().slice(0,10);
 if(!validDate(value))throw Error('Invalid next test date');
 return value;
}
function makeSession(progress,date){
 if(!validDate(date))throw Error('Invalid test date');
 const last=progress.completedDates.at(-1);
 // Account for a device clock rollback on the original record.
 if(last&&date<=last)date=progress.started?nextDate(last):last;
 return {version:1,date,progress};
}
export const resetAppTest=(storyId,date)=>makeSession(freshProgress(storyId),date);
export function readAppTest(raw,storyId,validate=()=>true){
 const record=JSON.parse(raw);
 if(!record||record.version!==1||!validDate(record.date)||!record.progress||typeof record.progress!=='object')throw Error('Invalid testing record');
 const p=readProgress(JSON.stringify(record.progress),storyId);
 if(!validate(p))throw Error('Invalid testing question state');
 const session=makeSession(p,record.date);
 if(session.date!==record.date)throw Error('Invalid testing clock');
 return session;
}
export function saveAppTest(storage,session){
 storage.setItem(APP_TEST_STORAGE_KEY,JSON.stringify(session));
}
export function openAppTest(storage,storyId,date,validate=()=>true){
 let raw;
 try{raw=storage.getItem(APP_TEST_STORAGE_KEY)}catch{
  return {session:resetAppTest(storyId,date),blocked:true,warning:'Testing progress cannot be loaded on this device. This session is temporary.'};
 }
 if(raw!==null){
  try{return {session:readAppTest(raw,storyId,validate),blocked:false,warning:''}}catch{
   return {session:resetAppTest(storyId,date),blocked:true,warning:'Saved testing progress could not be loaded. It has been left untouched; Reset Test Journey to start over.'};
  }
 }
 let session,warning='';
 try{
  const p=readProgress(storage.getItem(STORAGE_KEY),storyId);
  if(!validate(p))throw Error('Invalid saved question state');
  session=makeSession(p,date);
 }catch{
  session=resetAppTest(storyId,date);
  warning='Normal progress could not be copied. Started a fresh test journey; normal progress was not changed.';
 }
 try{saveAppTest(storage,session);return {session,blocked:false,warning}}catch{
  return {session,blocked:true,warning:'Testing progress cannot be saved on this device. Keep this tab open.'};
 }
}
export function canAdvanceAppTest(session){
 const p=session.progress;
 return !p.started&&p.completedDates.length>0&&p.completedDates.length<6&&status(p,session.date)==='waiting';
}
export function advanceAppTest(session){
 return canAdvanceAppTest(session)?{...session,date:nextDate(session.progress.completedDates.at(-1))}:session;
}
