// Server-only integrity record. This is not a signature or release authorization.
import {createHash} from 'node:crypto';
import {USJ_ARCHIVE_SHA256} from '../scripture/structured.mjs';
import {approvalGaps} from '../review/review-state.mjs';
import {supportQuestion} from './answer-support.mjs';
export const canonicalJson=value=>JSON.stringify(value,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function approvalDigest(lesson){
 const copy=structuredClone(lesson);delete copy.editorial.approval.contentSha256;
 return createHash('sha256').update(canonicalJson(copy)).digest('hex');
}
export function approveLesson(validate,session,reviewer,confirmed,now=new Date()){
 if(confirmed!==true||typeof reviewer!=='string'||!reviewer.trim()||reviewer.trim().length>100)throw Error('Explicit owner signoff and reviewer name required.');
 const draft=session.working;
 if(draft?.editorial?.status!=='draft'||draft.source?.kind==='fixture')throw Error('Only real draft lessons can be approved.');
 const check=validate(draft,{fileName:session.fileName,reviewMode:true,supportReviews:session.supportReviews??[]});
 if(!check.valid)throw Error('Preflight must pass before approval.');
 const gaps=approvalGaps(session);if(gaps.length)throw Error(gaps.join('; '));
 const ids=check.issues.filter(i=>i.code==='evidence.reviewed').map(i=>supportQuestion(draft,i.path).id);
 const lesson=structuredClone(draft);
 lesson.editorial={status:'approved',blockers:[],approval:{reviewer:reviewer.trim(),approvedAt:now.toISOString(),scriptureArchiveSha256:USJ_ARCHIVE_SHA256,answerSupportQuestionIds:ids,releaseReady:false}};
 lesson.editorial.approval.contentSha256=approvalDigest(lesson);
 const result=validate(lesson,{fileName:session.fileName});
 if(!result.valid)throw Error('Approved artifact failed final validation.');
 return lesson;
}
