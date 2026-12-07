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
  if(data.editorial?.status==='approved')throw Error('Approved lessons cannot be imported into this draft-only Studio');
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
  return {format:'bibloquest-review-session',version:1,fileName:name,original:clone(lesson),working:clone(lesson),notes:null};
}
export function serializeSession(session){
  if(!keys(session,['format','version','fileName','original','working','notes'])||session.format!=='bibloquest-review-session'||session.version!==1)throw Error('Unsupported review session format');
  fileName(session.fileName);lessonObject(session.original);lessonObject(session.working);notesObject(session.notes);
  const text=JSON.stringify(session);bounded(text,MAX_SESSION_BYTES,'Session');return text;
}
export function parseSession(text){
  bounded(text,MAX_SESSION_BYTES,'Session');
  let data;try{data=JSON.parse(text)}catch{throw Error('Invalid session JSON')}
  serializeSession(data);return data;
}
export function attachNotes(session,text,name){
  const next={...session,notes:{fileName:name,text}};
  serializeSession(next);return next;
}
export function restoreOriginal(session){
  const next={...session,working:clone(session.original)};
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
  // A matching attached sidecar supplies context, not proof of provenance.
  // Missing/mismatched attachment is unknown rather than a false repository check.
  const expected=session.working.editorial?.reviewFile;
  const expectedName=typeof expected==='string'?expected.split('/').at(-1):null;
  return {lesson:session.working,fileName:session.fileName,...(session.notes&&session.notes.fileName===expectedName?{reviewExists:true}:{})};
}
