import {REVIEW_SECTIONS} from '../curriculum/editorial.mjs';
import {supportQuestion} from '../curriculum/answer-support.mjs';
export {REVIEW_SECTIONS};
const text=s=>typeof s==='string'&&s.trim().length>0;
export function sectionSnapshot(lesson,section,supportReviews=[]){
 if(!REVIEW_SECTIONS.includes(section)||!lesson)return null;
 const notes=(Array.isArray(lesson.editorial?.notes)?lesson.editorial.notes:[]).filter(n=>n.section===section);
 const day=/^day[1-6]$/.test(section)?Number(section.slice(3)):null;
 let value=section==='overview'?{id:lesson.id,title:lesson.title,source:lesson.source,classroomSource:lesson.classroomSource,translation:lesson.translation,importantIdea:lesson.importantIdea,memoryVerse:lesson.memoryVerse}:section==='treasure'?{treasure:lesson.treasure,trail:lesson.trail}:section==='quiz'?{quiz:lesson.quiz,days:(Array.isArray(lesson.days)?lesson.days:[]).map(d=>({reading:d?.reading,explanation:d?.explanation}))}: {day:lesson.days?.[day-1],previous:day>1?lesson.days?.[day-2]:null,...(day===6?{quiz:lesson.quiz}: {})};
 const reviews=supportReviews.filter(r=>section==='quiz'?r.path.startsWith('/quiz/'):day?r.path.startsWith('/days/'+(day-1)+'/'):false);
 return JSON.stringify({id:lesson.id,section,value,notes,reviews});
}
export function validSectionReviews(reviews){
 return Array.isArray(reviews)&&reviews.length<=REVIEW_SECTIONS.length&&reviews.every(r=>r&&Object.keys(r).length===2&&REVIEW_SECTIONS.includes(r.section)&&text(r.snapshot)&&r.snapshot.length<=1048576)&&new Set(reviews.map(r=>r.section)).size===reviews.length;
}
export function validBlockerDecisions(decisions){
 return Array.isArray(decisions)&&decisions.length<=200&&decisions.every(d=>d&&Object.keys(d).length===3&&Number.isSafeInteger(d.index)&&d.index>=0&&text(d.text)&&['resolved','release-only'].includes(d.decision))&&new Set(decisions.map(d=>d.index)).size===decisions.length;
}
export function reviewedSections(session){
 return REVIEW_SECTIONS.filter(section=>(session.sectionReviews??[]).some(r=>r.section===section&&r.snapshot===sectionSnapshot(session.working,section,session.supportReviews)));
}
export function retainSectionReviews(session){
 if(!session.sectionReviews)return session;
 const current=new Set(reviewedSections(session));
 return {...session,sectionReviews:session.sectionReviews.filter(r=>current.has(r.section))};
}
export function markSection(session,section,reviewed=true){
 if(!REVIEW_SECTIONS.includes(section))throw Error('Unknown review section');
 const reviews=(session.sectionReviews??[]).filter(r=>r.section!==section);
 if(reviewed){
  if((Array.isArray(session.working.editorial?.notes)?session.working.editorial.notes:[]).some(n=>n.section===section&&!n.acknowledged))throw Error('Review all editorial notes for this section first.');
  reviews.push({section,snapshot:sectionSnapshot(session.working,section,session.supportReviews)});
 }
 return {...session,sectionReviews:reviews};
}
export function decideBlocker(session,index,decision){
 const value=session.working.editorial?.blockers?.[index];
 if(!text(value))throw Error('Blocker not found');
 const decisions=(session.blockerDecisions??[]).filter(d=>d.index!==index);
 if(decision){if(!['resolved','release-only'].includes(decision))throw Error('Unknown blocker decision');decisions.push({index,text:value,decision})}
 return {...session,blockerDecisions:decisions};
}
// These exact legacy statements repeat section review/signoff or release gates.
// Unknown blockers are never waived; keep them as actionable private review work.
const generic=new Set([
 'Owner editorial/theological review of original explanations, proposed wording adaptations, questions and the ten-question finale.',
 'Owner age-suitability review of explicit language in assigned 1 Samuel 17:44, 46 and 52 and original explanation; do not silently change the assigned spans.',
 'Review Studio signoff and editorial approval pending; no runtime approval.'
]);
const release=new Set(['Confirm legacy quotation/other asset rights and treasure uniqueness before distribution; artwork not created.']);
export function outstandingBlockers(session){
 return (Array.isArray(session.working.editorial?.blockers)?session.working.editorial.blockers:[]).flatMap((value,index)=>{
  if(generic.has(value)||release.has(value)||(session.blockerDecisions??[]).some(d=>d.index===index&&d.text===value))return [];
  return [{index,text:value}];
 });
}
export function approvalTasks(session){
 if(!validSectionReviews(session.sectionReviews??[])||!validBlockerDecisions(session.blockerDecisions??[]))return [{label:'Invalid review state',section:'overview'}];
 const reviewed=new Set(reviewedSections(session)),tasks=[];
 for(const section of REVIEW_SECTIONS){
  const notes=(Array.isArray(session.working.editorial?.notes)?session.working.editorial.notes:[]).filter(n=>n.section===section&&!n.acknowledged);
  if(notes.length)tasks.push({section,label:'Acknowledge '+notes.length+' editorial note'+(notes.length===1?'':'s'),target:'notes'});
  if(!reviewed.has(section))tasks.push({section,label:'Mark section reviewed',target:'review'});
 }
 for(const b of outstandingBlockers(session))tasks.push({section:'overview',label:'Resolve blocker: '+b.text,target:'blockers',index:b.index});
 return tasks;
}
export function approvalGaps(session){return approvalTasks(session).map(t=>t.index===undefined?t.section+': '+t.label:'Decide blocker '+(t.index+1))}
