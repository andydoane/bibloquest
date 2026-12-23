import {migrateBibleHelp} from '../curriculum/scripture-links.mjs';
import {migrateQuestions} from '../curriculum/questions.mjs';
import {validSectionReviews,validBlockerDecisions,retainSectionReviews} from './review-state.mjs';
import {validSupportReviews} from '../curriculum/answer-support.mjs';
import {TRAIL_THEMES} from '../curriculum/trails.mjs';
import {validNote} from '../curriculum/editorial.mjs';
// Local editorial session format, not the lesson or approval/export schema.
export const STORAGE_KEY='bibloquest.review.session.v1';
export const MAX_SESSION_BYTES=4*1024*1024;
export const MAX_LESSON_BYTES=1024*1024;
export const MAX_NOTES_BYTES=512*1024;
const bytes=text=>new TextEncoder().encode(text).length;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const keys=(x,allowed)=>record(x)&&Object.keys(x).length===allowed.length&&allowed.every(k=>Object.hasOwn(x,k));
const clone=x=>JSON.parse(JSON.stringify(x));
function bounded(text,max,label){
  if(typeof text!=='string'||bytes(text)>max)throw Error(label+' exceeds size limit or is not text');
}
function fileName(name){
  if(typeof name!=='string'||!name.trim()||name.length>255||/[\\/\x00-\x1f]/u.test(name))throw Error('Invalid source filename');
}
function lessonObject(data){
  if(!record(data))throw Error('Lesson must be a JSON object');
  bounded(JSON.stringify(data),MAX_LESSON_BYTES,'Lesson');
}
// Migrate only the working draft. Preserve exact original and retired values
// (including prior working edits) in the private session backup, not the lesson.
export function migrateSession(session){
 const next=clone(session),d=next.working;
 if(record(d.editorial)&&(d.editorial.status==='approved'||Object.hasOwn(d.editorial,'approval'))){
  d.editorial.status='draft';
  delete d.editorial.approval;
  delete next.supportReviews;
  delete next.sectionReviews;
  delete next.blockerDecisions;
 }
 const legacy={...(next.legacy??{})};
 if(record(d.treasure)&&Object.hasOwn(d.treasure,'artBrief')){if(!Object.hasOwn(legacy,'artBrief'))legacy.artBrief=d.treasure.artBrief;delete d.treasure.artBrief}
 if(record(d.trail)){
  if(Object.hasOwn(d.trail,'brief')){if(!Object.hasOwn(legacy,'trailBrief'))legacy.trailBrief=d.trail.brief;delete d.trail.brief}
  if(typeof d.trail.theme==='string'&&!TRAIL_THEMES.some(t=>t.id===d.trail.theme)){if(!Object.hasOwn(legacy,'trailTheme'))legacy.trailTheme=d.trail.theme;d.trail.theme='unassigned'}
 }
 if(record(d.editorial)){
  if(Object.hasOwn(d.editorial,'reviewFile')){if(!Object.hasOwn(legacy,'reviewFile'))legacy.reviewFile=d.editorial.reviewFile;delete d.editorial.reviewFile}
  if(!Object.hasOwn(d.editorial,'notes'))d.editorial.notes=[];
 }
 const retired=migrateQuestions(d);if(Object.keys(retired).length)legacy.questionPresentations={...retired,...(legacy.questionPresentations??{})};
 const links=migrateBibleHelp(d);if(Object.keys(links).length)legacy.scriptureLinks={...links,...(legacy.scriptureLinks??{})};
 if(Object.keys(legacy).length)next.legacy=legacy;
 return next;
}
export function mergeEditorialNotes(session,text){
 const incoming=parseLesson(text),d=session.working;
 if(!d.id||incoming.id!==d.id||(d.source?.revision&&incoming.source?.revision&&incoming.source.revision!==d.source.revision)||(d.source?.locator&&incoming.source?.locator&&incoming.source.locator!==d.source.locator))throw Error('Notes must come from the same lesson and source revision');
 if(!Array.isArray(incoming.editorial?.notes))throw Error('This lesson has no embedded editorial notes');
 const next=clone(session),existing=next.working.editorial.notes??[];
 const byId=new Map(existing.map(n=>[n.id,n]));
 for(const note of incoming.editorial.notes){
  if(!validNote(note))throw Error('Invalid embedded editorial note');
  // Existing notes/acknowledgments are never overwritten by an import.
  if(!byId.has(note.id))byId.set(note.id,{...note,acknowledged:false});
 }
 if(byId.size>200)throw Error('Too many editorial notes');next.working.editorial.notes=[...byId.values()];const retained=retainSectionReviews(next);serializeSession(retained);return retained;
}
function notesObject(notes){
  if(notes===null)return;
  if(!keys(notes,['fileName','text']))throw Error('Invalid notes');
  fileName(notes.fileName);bounded(notes.text,MAX_NOTES_BYTES,'Notes');
}
export function parseLesson(text){
  bounded(text,MAX_LESSON_BYTES,'Lesson');
  let data;try{data=JSON.parse(text)}catch{throw Error('Invalid lesson JSON')}
  lessonObject(data);return data;
}
export function createSession(text,name){
  fileName(name);
  const lesson=parseLesson(text);
  return migrateSession({format:'bibloquest-review-session',version:1,fileName:name,original:clone(lesson),working:clone(lesson),notes:null});
}
export function serializeSession(session){
  if(!keys(session,['format','version','fileName','original','working','notes',...['legacy','supportReviews','sectionReviews','blockerDecisions'].filter(k=>Object.hasOwn(session??{},k))])||session.format!=='bibloquest-review-session'||session.version!==1)throw Error('Unsupported review session format');
    fileName(session.fileName);lessonObject(session.original);lessonObject(session.working);notesObject(session.notes);
  if(session.working.editorial?.status==='approved'||Object.hasOwn(session.working.editorial??{},'approval'))throw Error('Working lesson must be an unapproved draft');
  if(session.legacy!==undefined&&(!record(session.legacy)||Object.keys(session.legacy).some(k=>!['artBrief','trailBrief','trailTheme','reviewFile','questionPresentations','scriptureLinks'].includes(k))))throw Error('Invalid legacy session data');
  if(session.supportReviews!==undefined&&!validSupportReviews(session.supportReviews))throw Error('Invalid answer-support reviews');
  if(session.sectionReviews!==undefined&&!validSectionReviews(session.sectionReviews))throw Error('Invalid section review state');
  if(session.blockerDecisions!==undefined&&!validBlockerDecisions(session.blockerDecisions))throw Error('Invalid blocker decisions');
  const text=JSON.stringify(session);bounded(text,MAX_SESSION_BYTES,'Session');return text;
}
export function parseSession(text){
  bounded(text,MAX_SESSION_BYTES,'Session');
  let data;try{data=JSON.parse(text)}catch{throw Error('Invalid session JSON')}
  serializeSession(data);const next=retainSectionReviews(migrateSession(data));serializeSession(next);return next;
}
export function attachNotes(session,text,name){
  const next={...session,notes:{fileName:name,text}};
  serializeSession(next);return next;
}
export function restoreOriginal(session){
  const next=migrateSession({...session,working:clone(session.original)});
  delete next.supportReviews;delete next.sectionReviews;delete next.blockerDecisions;
  if(record(next.working.editorial)&&Array.isArray(session.working.editorial?.notes))next.working.editorial.notes=session.working.editorial.notes.map(n=>({...n,acknowledged:false}));
  serializeSession(next);return next;
}
export function saveSession(storage,session){
  const text=serializeSession(session);
  storage.setItem(STORAGE_KEY,text);
}
export function readSession(storage){
  const raw=storage.getItem(STORAGE_KEY);
  if(raw===null)return {session:null,unreadable:null};
  try{return {session:parseSession(raw),unreadable:null}}catch{return {session:null,unreadable:raw}}
}
export function validationRequest(session){
 return {lesson:session.working,fileName:session.fileName,...(session.supportReviews?{supportReviews:session.supportReviews}:{})};
}
