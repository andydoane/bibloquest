import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {buildSite} from '../scripts/build-site.mjs';
import {loadReviewServices} from '../scripts/review-server.mjs';
import {sha256Text} from '../src/curriculum/sha256.mjs';
import {approveLesson,approvalDigest} from '../src/curriculum/approval.mjs';
import {markSection,decideBlocker,REVIEW_SECTIONS} from '../src/review/review-state.mjs';
import {createSession} from '../src/review/session.mjs';
const draftText=await readFile(new URL('../content/lessons/ot55.json',import.meta.url),'utf8');
const draft=JSON.parse(draftText);
const approved=JSON.parse(await readFile(new URL('../content/approved/ot55.json',import.meta.url),'utf8'));
test('portable SHA-256 matches Node for UTF8, boundaries and exact approved content',()=>{
 for(const value of ['', 'abc','Goliath’s 🪨', '\ud800',...Array.from({length:130},(_,i)=>'a'.repeat(i)),JSON.stringify(approved)])assert.equal(sha256Text(value),createHash('sha256').update(value).digest('hex'));
 assert.equal(approvalDigest(approved),approved.editorial.approval.contentSha256);
});
test('static workspace uses shared validator, reading and approval; only fetches static Scripture',async t=>{
 const parent=await mkdtemp(join(tmpdir(),'bibloquest-pages-'));t.after(()=>rm(parent,{recursive:true,force:true}));
 const out=await buildSite(parent);
 const makerPage=await readFile(join(out,'maker.html'),'utf8');
 const reviewPage=await readFile(join(out,'review.html'),'utf8');
 assert.ok(makerPage.includes("connect-src 'self' https://raw.githubusercontent.com/andydoane/eatyourbible/main/pwa/quiz/quiz_data/;"));
 assert.ok(reviewPage.includes("connect-src 'self';"));
 assert.ok(!reviewPage.includes('raw.githubusercontent.com'));
 assert.deepEqual((await readdir(out)).sort(),['.nojekyll','THIRD-PARTY-LICENSES','api','app.html','content','index.html','maker.html','preview.html','public','review.html','src','vendor']);
 assert.deepEqual(await readdir(join(out,'content')),['scripture']);
 assert.equal((await readdir(join(out,'content/scripture/usj-candidate'))).length,67);
 for(const path of ['index.html','app.html','preview.html','review.html']){
  const html=await readFile(join(out,path),'utf8');assert.ok(!/\b(?:src|href)="\//.test(html),path);
 }
 assert.match(await readFile(join(out,'index.html'),'utf8'),/class="app-link" href="\.\/app\.html\?testing=1"/);
 assert.doesNotMatch(await readFile(join(out,'app.html'),'utf8'),/id="(?:tools|test-controls|visual-controls)"/);
 const {validate,preview}=await loadReviewServices();
 const originalFetch=globalThis.fetch;const requests=[];
 globalThis.fetch=async (url,options)=>{
  requests.push(String(url));assert.equal(options,undefined);assert.ok(String(url).startsWith(pathToFileURL(join(out,'content/scripture')+'/').href));
  return new Response(await readFile(url,'utf8'));
 };
 t.after(()=>{globalThis.fetch=originalFetch});
 const {requestReview}=await import(pathToFileURL(join(out,'src/review/transport.mjs')).href);
 for(const lesson of [draft,approved,{}, {...draft,title:''}, {...draft,extra:1}, {...draft,days:[]}, {...approved,title:'Tampered'}]){
  const payload={lesson,fileName:'ot55.json',supportReviews:[]};
  const response=await requestReview('validate',payload);assert.equal(response.status,200);
  assert.deepEqual(await response.json(),JSON.parse(JSON.stringify(validate(lesson,{fileName:'ot55.json',reviewMode:true,supportReviews:[]}))));
 }
 for(const day of approved.days){
  const response=await requestReview('reading',{spans:day.reading.spans});
  assert.equal(response.status,200);assert.deepEqual(await response.json(),JSON.parse(JSON.stringify({blocks:preview(day.reading.spans)})));
 }
 assert.equal((await requestReview('reading',{spans:[]})).status,422);
 let session=createSession(draftText,'ot55.json');session.working.editorial.notes=session.working.editorial.notes.map(n=>({...n,acknowledged:true}));
 session.working.storySummary='The story of a giant Philistine champion who challenged Israel and a young shepherd who trusted the LORD.';
 session.working.storyReference='1 Samuel 17';
 for(const section of REVIEW_SECTIONS)session=markSection(session,section);
 for(const [i] of session.working.editorial.blockers.entries())session=decideBlocker(session,i,'resolved');
 const payload={lesson:session.working,fileName:session.fileName,sectionReviews:session.sectionReviews,blockerDecisions:session.blockerDecisions,supportReviews:session.supportReviews??[],reviewer:'Test reviewer',confirmed:true};
 assert.equal((await requestReview('approve',{...payload,sectionReviews:[]})).status,422);
 assert.equal((await requestReview('approve',{...payload,confirmed:false})).status,422);
 const result=await requestReview('approve',payload);assert.equal(result.status,200);
 const {lesson}=await result.json();
 assert.equal(lesson.storyReference,session.working.storyReference);
 assert.deepEqual(lesson,approveLesson(validate,session,payload.reviewer,true,new Date(lesson.editorial.approval.approvedAt)));
 assert.ok(validate(lesson,{fileName:'ot55.json'}).valid);
 assert.equal(requests.length,68);
});
