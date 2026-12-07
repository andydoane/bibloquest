import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createSession,parseSession,serializeSession,attachNotes,restoreOriginal,saveSession,readSession,validationRequest,STORAGE_KEY,MAX_LESSON_BYTES} from '../src/review/session.mjs';
import {createReviewServer,loadReviewValidator} from '../scripts/review-server.mjs';

const text=await readFile(new URL('../content/lessons/ot55.json',import.meta.url),'utf8');
const source=JSON.parse(text);
const make=()=>createSession(text,'ot55.json');
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
test('import retains independent original and working lesson copies',()=>{
 const s=make();assert.deepEqual(s.original,source);assert.deepEqual(s.working,source);
 s.working.days[0].reading.sourceReference='Changed';
 assert.deepEqual(s.original,source);
});
test('invalid JSON and nonobject lesson rejected',()=>{
 for(const value of ['{','null','[]','"text"'])assert.throws(()=>createSession(value,'ot55.json'));
});
test('incomplete object allowed for later correction and preflight',()=>assert.deepEqual(createSession('{}','incomplete.json').working,{}));
test('oversized lesson and path-like filename rejected',()=>{
 assert.throws(()=>createSession(' '.repeat(MAX_LESSON_BYTES+1),'ot55.json'));
 assert.throws(()=>createSession(text,'../ot55.json'));
});
test('approved curriculum cannot enter draft-only workspace',()=>{
 const data=structuredClone(source);data.editorial.status='approved';
 assert.throws(()=>createSession(JSON.stringify(data),'ot55.json'));
});
test('working session round-trips with original, edits and private notes',()=>{
 const s=attachNotes(make(),'# private notes','ot55.md');s.working.title='Draft revision';
 const restored=parseSession(serializeSession(s));assert.deepEqual(restored,s);assert.deepEqual(restored.original,source);
});
test('invalid session envelope or future version rejected',()=>{
 for(const value of [{...make(),version:2},{...make(),working:null},{...make(),notes:{text:'x'}},{...make(),approved:true}])assert.throws(()=>parseSession(JSON.stringify(value)));
});
test('approved working copy in imported session rejected',()=>{
 const s=make();s.working.editorial.status='approved';assert.throws(()=>serializeSession(s));
});
test('restoring original preserves notes and does not mutate old session',()=>{
 const s=attachNotes(make(),'notes','ot55.md');s.working.title='Changed';
 const next=restoreOriginal(s);assert.deepEqual(next.working,source);assert.equal(next.notes.text,'notes');assert.equal(s.working.title,'Changed');
});
test('storage restores session and preserves unreadable raw value',()=>{
 const store=storage();assert.equal(readSession(store).session,null);
 const s=make();saveSession(store,s);assert.deepEqual(readSession(store).session,s);
 store.setItem(STORAGE_KEY,'{broken');assert.deepEqual(readSession(store),{session:null,unreadable:'{broken'}});
 assert.equal(store.getItem(STORAGE_KEY),'{broken');
});
test('failed storage write does not mutate working session',()=>{
 const s=make();const before=structuredClone(s);
 assert.throws(()=>saveSession({setItem(){throw Error('quota')}},s));assert.deepEqual(s,before);
});
test('sidecar context is only supplied for matching attached file; notes never sent',()=>{
 const s=make();assert.equal(validationRequest(s).reviewExists,undefined);
 assert.equal(validationRequest(attachNotes(s,'secret','wrong.md')).reviewExists,undefined);
 const request=validationRequest(attachNotes(s,'secret','ot55.md'));
 assert.equal(request.reviewExists,true);assert.equal(Object.hasOwn(request,'notes'),false);assert.equal(Object.hasOwn(request,'original'),false);
});
test('real loopback server serves only Studio assets and validates through canonical BSB',async t=>{
 const validate=await loadReviewValidator();
 const server=createReviewServer(validate);server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin='http://127.0.0.1:'+server.address().port;
 const post=(data,extra={})=>fetch(origin+'/api/validate',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Bibloquest-Review':'1',...extra},body:typeof data==='string'?data:JSON.stringify(data)});
 const page=await fetch(origin+'/review.html');assert.equal(page.status,200);assert.match(await page.text(),/Review Studio/);
 assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 assert.equal(page.headers.get('cache-control'),'no-store');
 for(const path of ['/src/review/studio.mjs','/src/review/session.mjs','/src/review/studio.css'])assert.equal((await fetch(origin+path)).status,200);
 for(const path of ['/content/lessons/ot55.json','/content/reviews/ot55.md','/schemas/lesson-v1.schema.json','/package.json','/node_modules/ajv/package.json','/content/scripture/active.json'])assert.equal((await fetch(origin+path)).status,404);
 const s=make();let res=await post(validationRequest(s));assert.equal(res.status,200);let result=await res.json();
 assert.equal(result.valid,true);assert.ok(result.issues.some(i=>i.code==='review.unchecked'));
 res=await post(validationRequest(attachNotes(s,'review','ot55.md')));assert.deepEqual(await res.json(),{valid:true,issues:[]});
 s.working.quiz.questions.pop();res=await post(validationRequest(s));result=await res.json();assert.equal(result.valid,false);assert.ok(result.issues.some(i=>i.code==='schema.minItems'));
 assert.equal((await post(validationRequest(s),{Origin:'https://example.com'})).status,403);
 assert.equal((await post(validationRequest(s),{'X-Bibloquest-Review':'0'})).status,403);
 assert.equal((await post('{')).status,400);
 assert.equal((await post({...validationRequest(s),allowFixture:true})).status,400);
});
