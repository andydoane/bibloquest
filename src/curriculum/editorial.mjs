export const REVIEW_SECTIONS=['overview','day1','day2','day3','day4','day5','day6','quiz','treasure'];
const nonblank=s=>typeof s==='string'&&/\S/u.test(s);
export function validNote(n){
 return Boolean(n&&typeof n==='object'&&!Array.isArray(n)&&Object.keys(n).every(k=>['id','section','location','message','before','after','acknowledged'].includes(k))&&typeof n.id==='string'&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(n.id)&&REVIEW_SECTIONS.includes(n.section)&&nonblank(n.location)&&nonblank(n.message)&&typeof n.acknowledged==='boolean'&&(n.before===undefined||nonblank(n.before))&&(n.after===undefined||nonblank(n.after)));
}
export function acknowledgeNote(lesson,id,acknowledged){
 if(typeof acknowledged!=='boolean'||!lesson.editorial?.notes?.some(n=>n.id===id))throw Error('Unknown editorial note');
 const next=structuredClone(lesson);
 next.editorial.notes=next.editorial.notes.map(n=>n.id===id?{...n,acknowledged}:n);
 return next;
}
export function sectionForPath(path){
 return path[0]==='days'?'day'+(Number(path[1])+1):path[0]==='quiz'?'quiz':['treasure','trail'].includes(path[0])?'treasure':'overview';
}
export function invalidateNoteAcknowledgments(lesson,path){
 const section=sectionForPath(path);
 // The overview's new-material note spans the whole lesson. Invalidate it
 // conservatively after any substantive edit.
 if(Array.isArray(lesson.editorial?.notes))lesson.editorial.notes=lesson.editorial.notes.map(n=>n.section===section||n.section==='overview'?{...n,acknowledged:false}:n);
 return lesson;
}
