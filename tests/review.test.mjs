import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createSession,parseSession,serializeSession,attachNotes,restoreOriginal,saveSession,readSession,validationRequest,STORAGE_KEY,MAX_LESSON_BYTES} from '../src/review/session.mjs';
import {createReviewServer,loadReviewServices} from '../scripts/review-server.mjs';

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
 store.setItem(STORAGE_KEY,'{broken');assert.deepEqual(readSession(store),{session:null,unreadable:'{broken'});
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
 const {validate,preview}=await loadReviewServices();
 const server=createReviewServer(validate,preview);server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin='http://127.0.0.1:'+server.address().port;
 const post=(data,extra={})=>fetch(origin+'/api/validate',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Bibloquest-Review':'1',...extra},body:typeof data==='string'?data:JSON.stringify(data)});
 const page=await fetch(origin+'/review.html');assert.equal(page.status,200);assert.match(await page.text(),/Review Studio/);
 assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 assert.equal(page.headers.get('cache-control'),'no-store');
 for(const path of ['/src/review/studio.mjs','/src/review/session.mjs','/src/review/studio.css','/src/review/editor.mjs','/src/review/markdown.mjs','/src/scripture/reading.mjs','/src/scripture/bsb.mjs','/src/scripture/reading.css'])assert.equal((await fetch(origin+path)).status,200);
 for(const path of ['/content/lessons/ot55.json','/content/reviews/ot55.md','/schemas/lesson-v1.schema.json','/package.json','/node_modules/ajv/package.json','/content/scripture/active.json'])assert.equal((await fetch(origin+path)).status,404);
 const s=make();let res=await post(validationRequest(s));assert.equal(res.status,200);let result=await res.json();
 assert.equal(result.valid,true);assert.ok(result.issues.some(i=>i.code==='review.unchecked'));
 res=await post(validationRequest(attachNotes(s,'review','ot55.md')));assert.deepEqual(await res.json(),{valid:true,issues:[]});
 s.working.quiz.questions.pop();res=await post(validationRequest(s));result=await res.json();assert.equal(result.valid,false);assert.ok(result.issues.some(i=>i.code==='schema.minItems'));
 assert.equal((await post(validationRequest(s),{Origin:'https://example.com'})).status,403);
 assert.equal((await post(validationRequest(s),{'X-Bibloquest-Review':'0'})).status,403);
 assert.equal((await post('{')).status,400);
 assert.equal((await post({...validationRequest(s),allowFixture:true})).status,400);
 const read=(spans,extra={})=>fetch(origin+'/api/reading',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Bibloquest-Review':'1',...extra},body:JSON.stringify({spans})});
 const reading=await read(source.days[5].reading.spans);assert.equal(reading.status,200);
 const {blocks}=await reading.json();
 assert.deepEqual(blocks.filter(b=>b.kind==='verse').map(b=>b.verse),[48,49,50,52,53]);
 assert.equal(blocks.filter(b=>b.kind==='gap').length,1);
 assert.ok(!blocks.some(b=>b.verse===51));
 const one=source.days[5].reading.spans[0];
 assert.equal((await read([{...one,startVerse:50,endVerse:48}])).status,422);
 assert.equal((await read([{...one,endVerse:1000000}])).status,422);
 assert.equal((await read(source.days[5].reading.spans,{Origin:'https://example.com'})).status,403);
 const verse=blocks.find(b=>b.kind==='verse'&&b.verse===48);
 const part=verse.text.split(' ').find(w=>w.length>4&&verse.text.indexOf(w)===verse.text.lastIndexOf(w));
 assert.ok(part);
 const clipped=await read([{...one,startVerse:48,endVerse:48,excerpt:{from:part,through:part}}]);
 assert.equal(clipped.status,200);assert.equal((await clipped.json()).blocks[0].text,part);
});

import {changeField,sectionPaths,getAt,answerSlots,verseWords,makeExcerpt,excerptSpan} from '../src/review/editor.mjs';
import {renderNotes} from '../src/review/markdown.mjs';
test('editor sections cover all six days, finale, lesson details and treasure',()=>{
 for(let n=1;n<=6;n++)assert.deepEqual(sectionPaths('day'+n),[['days',n-1]]);
 assert.deepEqual(sectionPaths('quiz'),[['quiz']]);
 assert.ok(sectionPaths('overview').some(p=>p[0]==='importantIdea'));
});
test('edit preserves original and unrelated working fields; session round trip',()=>{
 const s=make(),path=['days',0,'lookFor','prompt'];
 const working=changeField(s.working,path,'Revised prompt');
 assert.equal(getAt(working,path),'Revised prompt');assert.deepEqual(s.working,source);
 assert.deepEqual(working.days[1],source.days[1]);
 const restored=parseSession(serializeSession({...s,working}));assert.equal(getAt(restored.working,path),'Revised prompt');assert.deepEqual(restored.original,source);
});
test('editor disallows approval, lesson identity, prototype keys and invalid indices',()=>{
 for(const p of [['editorial','status'],['id'],['days',6],['days',0,'__proto__'],['quiz','questions',-1]])assert.throws(()=>changeField(source,p,'x'));
});
test('span and quiz edits remain draft and can be validated without altering source',()=>{
 const s=make(),spans=[...s.working.days[0].reading.spans];
 const working=changeField(s.working,['days',0,'reading','spans'],spans.slice(0,1));
 assert.equal(working.days[0].reading.spans.length,1);assert.deepEqual(s.working,source);
 const q=changeField(working,['quiz','questions',0,'prompt'],'A revised question');
 assert.equal(q.quiz.questions.length,10);assert.equal(q.editorial.status,'draft');
});
function fakeDom(){
 const doc={createElement:tag=>node(tag),createTextNode:text=>node('#text',text),createDocumentFragment:()=>node('#fragment')};
 function node(tag,text=''){return {tag,ownerDocument:doc,textContent:text,children:[],append(...c){this.children.push(...c)},replaceChildren(...c){this.children=c}}}
 const root=node('div');
 return {root,walk:n=>[n,...n.children.flatMap(c=>walk(c))]};
 function walk(n){return [n,...n.children.flatMap(walk)]}
}
test('notes support the actual sidecar heading, list, table, bold and code patterns',async()=>{
 const {root,walk}=fakeDom();
 const notes=await readFile(new URL('../content/reviews/ot55.md',import.meta.url),'utf8');renderNotes(root,notes);
 const tags=walk(root).map(n=>n.tag);
 for(const tag of ['h3','h4','ul','li','table','thead','tbody','th','td','strong','code'])assert.ok(tags.includes(tag),tag);
});
test('notes render markup and external link/image strings as inert text, never active elements',()=>{
 const {root,walk}=fakeDom();
 renderNotes(root,'# Notes\n<script>alert(1)</script>\n![pic](https://example.com/image.png)\n[bad](javascript:alert(1))');
 const nodes=walk(root);
 for(const tag of ['script','img','a','iframe'])assert.ok(!nodes.some(n=>n.tag===tag));
 assert.ok(nodes.some(n=>n.textContent.includes('<script>')));
});

test('correct answer is displayed first without changing stored order or IDs',()=>{
 const q={choices:[{id:'a',text:'Decoy 1'},{id:'b',text:'Right'},{id:'c',text:'Decoy 2'},{id:'d',text:'Decoy 3'}],correctChoiceId:'b'};
 assert.deepEqual(answerSlots(q),[1,0,2,3]);assert.equal(q.choices[0].id,'a');
 assert.deepEqual(answerSlots({...q,correctChoiceId:'missing'}),[]);
});
test('word selector preserves exact whitespace and repeated word occurrence',()=>{
 const text='The word,  the word, again.';
 assert.deepEqual(verseWords(text).map(w=>w.text),['The','word,','the','word,','again.']);
 assert.deepEqual(makeExcerpt(text,3,3),{from:'word,',through:'word,',fromOffset:15,throughOffset:15});
 assert.equal(makeExcerpt(text,0,4),undefined);
 assert.throws(()=>makeExcerpt(text,3,2));
});
test('partial verse splits a selected span without adding or removing neighboring verses',()=>{
 const spans=[{book:'1SA',chapter:17,startVerse:1,endVerse:11},{book:'1SA',chapter:17,startVerse:16,endVerse:16}];
 const e={from:'word',through:'word',fromOffset:0,throughOffset:0};
 const next=excerptSpan(spans,0,4,e);
 assert.deepEqual(next.map(s=>[s.startVerse,s.endVerse]),[[1,3],[4,4],[5,11],[16,16]]);
 assert.deepEqual(next[1].excerpt,e);assert.equal(spans[0].endVerse,11);
});
test('editing the correct word-hunt answer updates the hidden duplicate only',()=>{
 const l=structuredClone(source),p=['days',0,'challenge','questions',0],q=getAt(l,p);
 q.presentations=['word-hunt'];q.wordHunt={word:'Goliath'};q.choices[0].text='Goliath';
 const next=changeField(l,[...p,'choices',0,'text'],'David');
 assert.equal(getAt(next,p).wordHunt.word,'David');assert.equal(q.wordHunt.word,'Goliath');
});
