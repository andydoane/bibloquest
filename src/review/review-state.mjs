import {REVIEW_SECTIONS} from '../curriculum/editorial.mjs';
export {REVIEW_SECTIONS};
const text=s=>typeof s==='string'&&s.trim().length>0;
export function sectionSnapshot(lesson,section,supportReviews=[]){
 if(!REVIEW_SECTIONS.includes(section)||!lesson)return null;
 const notes=(Array.isArray(lesson.editorial?.notes)?lesson.editorial.notes:[]).filter(n=>n.section===section);
 const day=/^day[1-6]$/.test(section)?Number(section.slice(3)):null;
 let value=section==='overview'?{id:lesson.id,title:lesson.title,storySummary:lesson.storySummary,storyReference:lesson.storyReference,source:lesson.source,classroomSource:lesson.classroomSource,translation:lesson.translation,importantIdea:lesson.importantIdea,memoryVerse:lesson.memoryVerse}:section==='treasure'?{treasure:lesson.treasure,trail:lesson.trail}:section==='quiz'?{quiz:lesson.quiz}: {day:lesson.days?.[day-1]};
 return JSON.stringify({id:lesson.id,section,value,notes});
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
 // Compare only the section's own recorded content. Old snapshots included
 // unrelated readings and support confirmations; never blindly retain a mark.
 const sectionReviews=session.sectionReviews.flatMap(r=>{
  const snapshot=sectionSnapshot(session.working,r.section);
  try{
   const prior=JSON.parse(r.snapshot),next=JSON.parse(snapshot);
   if(prior.id!==next.id||prior.section!==next.section)return [];
   const value={...prior.value};if(r.section==='quiz')delete value.days;else if(/^day[1-6]$/.test(r.section)){delete value.previous;delete value.quiz}
   return JSON.stringify({...next,value,notes:prior.notes})===snapshot?[{section:r.section,snapshot}]:[];
  }catch{return []}
 });
 return {...session,sectionReviews};
}
export function markSection(session,section,reviewed=true){
 if(!REVIEW_SECTIONS.includes(section))throw Error('Unknown review section');
 const reviews=(session.sectionReviews??[]).filter(r=>r.section!==section);
 if(reviewed){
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
 if(!text(session.working.storySummary)){
  tasks.push({section:'overview',label:'Enter a Story Summary',target:'review'});
 }
 if(!text(session.working.storyReference)){
  tasks.push({section:'overview',label:'Enter a Story Reference',target:'review'});
 }
 for(const section of REVIEW_SECTIONS){
  if(!reviewed.has(section))tasks.push({section,label:'Mark section reviewed',target:'review'});
 }
 for(const b of outstandingBlockers(session))tasks.push({section:'overview',label:'Resolve blocker: '+b.text,target:'blockers',index:b.index});
 return tasks;
}
export function approvalGaps(session){return approvalTasks(session).map(t=>t.index===undefined?t.section+': '+t.label:'Decide blocker '+(t.index+1))}
