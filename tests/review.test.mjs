import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createSession,parseSession,serializeSession,attachNotes,restoreOriginal,saveSession,readSession,validationRequest,mergeEditorialNotes,STORAGE_KEY,MAX_LESSON_BYTES} from '../src/review/session.mjs';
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
test('approved curriculum reopens as an editable draft while preserving the original',()=>{
 const data=structuredClone(source);
 data.editorial.status='approved';
 data.editorial.approval={releaseReady:false};

 const s=createSession(JSON.stringify(data),'ot55.json');
 assert.deepEqual(s.original,data);
 assert.equal(s.working.editorial.status,'draft');
 assert.equal(s.working.editorial.approval,undefined);
 assert.deepEqual(s.working.days,data.days);
 assert.deepEqual(s.working.quiz,data.quiz);
 assert.equal(s.sectionReviews,undefined);

 const restored=parseSession(serializeSession(s));
 assert.deepEqual(restored.original,data);
 assert.equal(restored.working.editorial.status,'draft');

 s.working.title='Edited title';
 const reset=restoreOriginal(s);
 assert.equal(reset.working.title,data.title);
 assert.equal(reset.working.editorial.status,'draft');
 assert.equal(reset.working.editorial.approval,undefined);
 assert.deepEqual(reset.original,data);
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
test('optional legacy Markdown is not sent or required by preflight',()=>{
 const s=attachNotes(make(),'secret','ot55.md');const request=validationRequest(s);
 assert.deepEqual(Object.keys(request).sort(),['fileName','lesson']);assert.equal(Object.hasOwn(request,'notes'),false);assert.equal(Object.hasOwn(request,'original'),false);
});
test('real loopback server serves only Studio assets and validates through canonical BSB',async t=>{
 const {validate,preview}=await loadReviewServices();
 const server=createReviewServer(validate,preview);server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin='http://127.0.0.1:'+server.address().port;
 const post=(data,extra={})=>fetch(origin+'/api/validate',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Bibloquest-Review':'1',...extra},body:typeof data==='string'?data:JSON.stringify(data)});
 const page=await fetch(origin+'/review.html');assert.equal(page.status,200);assert.match(await page.text(),/Review Studio/);
 assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 const makerPage=await fetch(origin+'/maker.html');
 assert.equal(makerPage.status,200);
 assert.ok(makerPage.headers.get('content-security-policy').includes("connect-src 'self' https://raw.githubusercontent.com/andydoane/eatyourbible/main/pwa/quiz/quiz_data/;"));
 assert.ok(page.headers.get('content-security-policy').includes("connect-src 'self';"));
 assert.ok(!page.headers.get('content-security-policy').includes('raw.githubusercontent.com'));
 assert.equal(page.headers.get('cache-control'),'no-store');
 for(const path of ['/src/review/studio.mjs','/src/review/session.mjs','/src/review/review-state.mjs','/src/review/studio.css','/src/review/editor.mjs','/src/curriculum/explanation.mjs','/src/curriculum/editorial.mjs','/src/curriculum/answer-support.mjs','/src/curriculum/question-limits.mjs','/src/curriculum/questions.mjs','/src/curriculum/scripture-links.mjs','/src/curriculum/trails.mjs','/src/scripture/word-helps.mjs','/src/review/markdown.mjs','/src/scripture/reading.mjs','/src/scripture/bsb.mjs','/src/scripture/reading.css'])assert.equal((await fetch(origin+path)).status,200);
 for(const path of ['/content/lessons/ot55.json','/content/reviews/ot55.md','/schemas/lesson-v1.schema.json','/package.json','/node_modules/ajv/package.json','/content/scripture/active.json'])assert.equal((await fetch(origin+path)).status,404);
 const support=make();support.working.days[4].reading.spans=[{book:'1SA',chapter:17,startVerse:41,endVerse:45},{book:'1SA',chapter:17,startVerse:46,endVerse:46,excerpt:{from:'This day the LORD',through:'strike you down,'}},{book:'1SA',chapter:17,startVerse:47,endVerse:47}];
 for(const q of [support.working.days[4].challenge.questions[1],support.working.quiz.questions[7]])q.checkBible={spans:readingHelpSpans(support.working,q)};
 const passed=await (await post({...validationRequest(support),fileName:'ot55 (2).json'})).json();assert.equal(passed.valid,true);assert.deepEqual(passed.issues,[]);
 const s=make();let res=await post(validationRequest(s));assert.equal(res.status,200);let result=await res.json();
 assert.deepEqual(result,{valid:true,issues:[]});
 res=await post(validationRequest(attachNotes(s,'review','ot55.md')));assert.deepEqual(await res.json(),{valid:true,issues:[]});
 s.working.quiz.questions.pop();res=await post(validationRequest(s));result=await res.json();assert.equal(result.valid,false);assert.ok(result.issues.some(i=>i.code==='schema.minItems'));
 assert.equal((await post(validationRequest(s),{Origin:'https://example.com'})).status,403);
 assert.equal((await post(validationRequest(s),{'X-Bibloquest-Review':'0'})).status,403);
 assert.equal((await post('{')).status,400);
 assert.equal((await post({...validationRequest(s),allowFixture:true})).status,400);
 const read=(spans,extra={})=>fetch(origin+'/api/reading',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Bibloquest-Review':'1',...extra},body:JSON.stringify({spans})});
 const day1=await read(source.days[0].reading.spans);assert.equal(day1.status,200);
 const day1Blocks=(await day1.json()).blocks;
 assert.deepEqual(day1Blocks.map(b=>b.kind==='verse'?b.verse:b.kind),[1,2,3,4,5,6,7,8,9,10,11,'gap',16]);
 const broken=await read([source.days[0].reading.spans[0],{...source.days[0].reading.spans[1],endVerse:999,startVerse:999}]);
 assert.equal(broken.status,422);assert.match((await broken.json()).error,/Reading span 2/);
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

import {changeField,sectionPaths,getAt,answerSlots,verseWords,makeExcerpt,excerptSpan,readingReference,editVersePortion,wholeVersePortion} from '../src/review/editor.mjs';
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
test('one-word edits do not generate presentation metadata',()=>{
 const l=structuredClone(source),p=['days',0,'challenge','questions',0],q=getAt(l,p);
 q.kind='singleWordChoice';q.choices[0].text='Goliath';
 const next=changeField(l,[...p,'choices',0,'text'],'David');
 assert.equal(getAt(next,p).choices[0].text,'David');assert.equal(q.choices[0].text,'Goliath');assert.ok(!Object.hasOwn(getAt(next,p),'wordHunt'));
});

import {validItalics,inlineParts,renderExplanation,readExplanation} from '../src/curriculum/explanation.mjs';
test('generated references use exact ordered spans',()=>{
 assert.equal(readingReference(source.days[0].reading.spans),'1 Samuel 17:1–11, 16');
 assert.equal(readingReference(source.days[5].reading.spans),'1 Samuel 17:48–50, 52–53');
 assert.equal(readingReference([{book:'GEN',chapter:1,startVerse:1,endVerse:1,excerpt:{from:'God',through:'God'}},{book:'GEN',chapter:2,startVerse:3,endVerse:4},{book:'JHN',chapter:1,startVerse:1,endVerse:1}]),'Genesis 1:1 (partial); 2:3–4; John 1:1');
 assert.equal(readingReference([{book:'GEN',chapter:1,startVerse:4,endVerse:2}]),'Check reading selection');
});
test('restore only imported reading and keep other edits',()=>{
 const s=make();let working=changeField(s.working,['days',0,'reading','spans'],source.days[0].reading.spans.slice(0,1));
 working=changeField(working,['days',0,'lookFor','prompt'],'New prompt');
 working=changeField(working,['days',0,'reading'],s.original.days[0].reading);
 assert.deepEqual(working.days[0].reading,source.days[0].reading);
 assert.equal(working.days[0].lookFor.prompt,'New prompt');assert.deepEqual(s.original,source);
});
test('Important Idea edit preserves optional provenance; treasure rename keeps ID',()=>{
 const l=changeField(source,['importantIdea','text'],'Revised idea');
 assert.equal(l.importantIdea.origin,source.importantIdea.origin);assert.equal(l.importantIdea.locator,source.importantIdea.locator);assert.equal(source.importantIdea.origin,'classroom');
 const next=changeField(l,['treasure','name'],'New treasure');assert.equal(next.treasure.id,source.treasure.id);assert.equal(next.treasure.name,'New treasure');
});
test('italic ranges reconstruct exact text without HTML',()=>{
 const b={kind:'paragraph',text:'Keep <this> emphasis.',italics:[{start:5,end:11}]};
 assert.deepEqual(inlineParts(b),[{text:'Keep ',italic:false},{text:'<this>',italic:true},{text:' emphasis.',italic:false}]);
 assert.equal(validItalics({...b,italics:[{start:5,end:50}]}),false);
 assert.equal(validItalics({text:'A😀B',italics:[{start:2,end:3}]}),false);
});
function explanationDom(){
 class N{
  constructor(tag,value){this.nodeType=tag==='#text'?3:tag==='#fragment'?11:1;this.tagName=tag.toUpperCase();this.nodeValue=value??null;this.childNodes=[];this.dataset={};this.style={};this.ownerDocument=doc}
  append(...nodes){for(const n of nodes){if(n.nodeType===11)this.childNodes.push(...n.childNodes);else this.childNodes.push(n)}}
  replaceChildren(...nodes){this.childNodes=[];this.append(...nodes)}
  set textContent(s){this.childNodes=[];this.append(new N('#text',s))}
  get textContent(){return this.nodeType===3?this.nodeValue:this.childNodes.map(n=>n.textContent).join('')}
 }
 const doc={createElement:t=>new N(t),createTextNode:s=>new N('#text',s),createDocumentFragment:()=>new N('#fragment')};
 return {root:new N('div'),doc};
}
test('single explanation box round-trips seven paragraphs and italics',()=>{
 const {root}=explanationDom(),blocks=structuredClone(source.days[5].explanation);
 blocks[3].italics=[{start:0,end:5}];renderExplanation(root,blocks,{editable:true});
 assert.equal(root.childNodes.length,7);assert.deepEqual(readExplanation(root),blocks);
 const session=make(),working=changeField(session.working,['days',5,'explanation'],readExplanation(root));
 assert.deepEqual(parseSession(serializeSession({...session,working})).working.days[5].explanation,blocks);
 assert.deepEqual(session.original,source);
});
test('explanation preserves block kinds and edited emphasis; ignores active markup',()=>{
 const {root,doc}=explanationDom();
 const blocks=[{kind:'heading',text:'Heading'},{kind:'poetry',text:'First line\nSecond line',italics:[{start:0,end:5}]}];
 renderExplanation(root,blocks,{editable:true});assert.deepEqual(readExplanation(root),blocks);
 const p=doc.createElement('div'),em=doc.createElement('i');em.textContent='New emphasis';p.append(em);
 const script=doc.createElement('script');script.textContent='alert(1)';p.append(script);root.append(p);
 assert.deepEqual(readExplanation(root).at(-1),{kind:'paragraph',text:'New emphasis',italics:[{start:0,end:12}]});
});

import {acknowledgeNote} from '../src/curriculum/editorial.mjs';
import {makeWordHelp,wordHelpsForBlock,splitHelpText} from '../src/scripture/word-helps.mjs';
test('legacy session migration preserves original and edits while retiring obsolete fields',()=>{
 const old=make();delete old.original.editorial.notes;delete old.working.editorial.notes;
 old.original.editorial.reviewFile='content/reviews/ot55.md';old.working.editorial.reviewFile=old.original.editorial.reviewFile;
 old.original.treasure.artBrief='original brief';old.working.treasure.artBrief='changed brief';
 old.original.trail={theme:'hillside',brief:'original trail'};old.working.trail={theme:'desert',brief:'changed trail'};
 old.working.days[0].lookFor.prompt='Keep my edit';old.working.days[5].explanation[0].italics=[{start:0,end:7}];
 old.notes={fileName:'ot55.md',text:'private notes'};
 const next=parseSession(JSON.stringify(old));
 assert.deepEqual(next.original,old.original);assert.equal(next.working.days[0].lookFor.prompt,'Keep my edit');
 assert.deepEqual(next.working.days[5].explanation[0].italics,[{start:0,end:7}]);
 assert.equal(next.legacy.artBrief,'changed brief');assert.equal(next.legacy.trailTheme,'desert');assert.equal(next.legacy.trailBrief,'changed trail');
 assert.equal(Object.hasOwn(next.working.treasure,'artBrief'),false);assert.deepEqual(next.working.trail,{theme:'unassigned'});
 assert.deepEqual(next.notes,old.notes);assert.deepEqual(next.working.editorial.notes,[]);
 const merged=mergeEditorialNotes(next,text);
 assert.deepEqual(merged.working.editorial.notes,source.editorial.notes);assert.equal(merged.working.days[0].lookFor.prompt,'Keep my edit');
 assert.deepEqual(parseSession(serializeSession(merged)),merged);
 const restored=restoreOriginal(merged);assert.equal(restored.legacy.artBrief,'changed brief');assert.deepEqual(restored.working.editorial.notes,source.editorial.notes);
});
test('note import only accepts same source and does not overwrite acknowledgments',()=>{
 const s=make(),id=source.editorial.notes[0].id;s.working=acknowledgeNote(s.working,id,true);
 const merged=mergeEditorialNotes(s,text);assert.equal(merged.working.editorial.notes[0].acknowledged,true);
 const wrong=structuredClone(source);wrong.source.revision='wrong';assert.throws(()=>mergeEditorialNotes(s,JSON.stringify(wrong)));
});
test('acknowledgments survive related content edits and session restore',()=>{
 const s=make(),day1=s.working.editorial.notes.find(n=>n.section==='day1'),day2=s.working.editorial.notes.find(n=>n.section==='day2');
 s.working=acknowledgeNote(acknowledgeNote(s.working,day1.id,true),day2.id,true);
 const edited=changeField(s.working,['days',0,'lookFor','prompt'],'New wording');
 assert.equal(edited.editorial.notes.find(n=>n.id===day1.id).acknowledged,true);
 assert.equal(edited.editorial.notes.find(n=>n.id===day2.id).acknowledged,true);
 assert.equal(s.working.editorial.notes.find(n=>n.id===day1.id).acknowledged,true);
 assert.deepEqual(parseSession(serializeSession({...s,working:edited})).working,edited);
});
test('Word Help selects exact repeated occurrence in a clipped block',()=>{
 const block={kind:'verse',book:'1SA',chapter:17,verse:4,text:'word, word, again.',sourceStart:12};
 const h=makeWordHelp(block,1,1,'Meaning');
 assert.deepEqual(h,{book:'1SA',chapter:17,verse:4,start:18,end:23,text:'word,',explanation:'Meaning'});
 const pieces=splitHelpText(block.text,0,wordHelpsForBlock(block,[h]));
 assert.equal(pieces.map(x=>x.text).join(''),block.text);assert.equal(pieces.find(x=>x.help).text,'word,');
 assert.deepEqual(wordHelpsForBlock({...block,text:'word,',sourceStart:12},[h]),[]);
 assert.throws(()=>makeWordHelp(block,2,1,'Meaning'));
});

import {reviewSupport,retainCurrentReviews} from '../src/curriculum/answer-support.mjs';
test('session support review survives refresh, invalidates on related edit and clears on restore',()=>{
 const s=make(),p='/quiz/questions/7',reviewed=reviewSupport(s,p);
 assert.deepEqual(parseSession(serializeSession(reviewed)),reviewed);
 const unrelated=retainCurrentReviews({...reviewed,working:changeField(reviewed.working,['treasure','name'],'New name')});
 assert.equal(unrelated.supportReviews.length,1);
 const changed=retainCurrentReviews({...reviewed,working:changeField(reviewed.working,['days',4,'reading','spans'],[{book:'1SA',chapter:17,startVerse:47,endVerse:47}])});
 assert.equal(changed.supportReviews.length,0);
 assert.equal(Object.hasOwn(restoreOriginal(reviewed),'supportReviews'),false);
});
test('additional verse portions insert in source order, reject overlap, whole verse replaces group',()=>{
 const text='First second third fourth last.',base={book:'1SA',chapter:17,startVerse:46,endVerse:46};
 const head=makeExcerpt(text,0,1),tail=makeExcerpt(text,3,4);
 const spans=[{...base,startVerse:41,endVerse:45},{...base,excerpt:tail},{...base,startVerse:47,endVerse:47}];
 const result=editVersePortion(spans,1,46,head,text,{add:true});
 assert.deepEqual(result.map(s=>[s.startVerse,s.endVerse]),[[41,45],[46,46],[46,46],[47,47]]);
 assert.deepEqual(result.slice(1,3).map(s=>s.excerpt),[head,tail]);
 assert.throws(()=>editVersePortion(result,1,46,makeExcerpt(text,1,2),text,{add:true}),/overlap/);
 assert.deepEqual(wholeVersePortion(result,2),[spans[0],base,spans[2]]);
 assert.equal(readingReference(result),'1 Samuel 17:41–45, 46 (partial), 47');
});

import {readingGroups,moveReadingGroup,insertReadingSpan,replaceVersePortions} from '../src/review/editor.mjs';
import {REVIEW_SECTIONS,markSection,reviewedSections,retainSectionReviews,decideBlocker,approvalGaps} from '../src/review/review-state.mjs';
test('misordered Day 5 selections can be moved then edited as one retained-portion group',()=>{
 const text='First second omitted last words.',base={book:'1SA',chapter:17,startVerse:46,endVerse:46};
 const head=makeExcerpt(text,0,1),tail=makeExcerpt(text,3,4);
 const first={...base,startVerse:41,endVerse:45},next={...base,startVerse:47,endVerse:47};
 const misordered=[first,{...base,excerpt:head},next,{...base,excerpt:tail}];
 const ordered=moveReadingGroup(misordered,3,-1);
 assert.deepEqual(ordered,[first,{...base,excerpt:head},{...base,excerpt:tail},next]);
 assert.equal(readingGroups(ordered).length,3);
 assert.deepEqual(moveReadingGroup(ordered,1,1),[first,next,{...base,excerpt:head},{...base,excerpt:tail}]);
 assert.deepEqual(replaceVersePortions([first,base,next],1,46,[tail,head],text),ordered);
 assert.deepEqual(replaceVersePortions(ordered,1,46,[head],text),[first,{...base,excerpt:head},next]);
 assert.throws(()=>replaceVersePortions(ordered,1,46,[head,undefined],text),/overlap/);
 assert.deepEqual(insertReadingSpan(ordered,3),[...ordered.slice(0,3),next,next]);
 assert.equal(misordered[2].startVerse,47);
});
function allReviewed(){
 let s=make();
 s.working.storySummary='The story of David and Goliath.';
 s.working.storyReference='1 Samuel 17';
 s.working.editorial.notes=s.working.editorial.notes.map(n=>({...n,acknowledged:true}));
 for(const section of REVIEW_SECTIONS)s=markSection(s,section);
 for(const [i] of s.working.editorial.blockers.entries())s=decideBlocker(s,i,i===3?'release-only':'resolved');
 return s;
}
test('section review does not require note acknowledgment and persists through backup',()=>{
 assert.ok(reviewedSections(markSection(make(),'day1')).includes('day1'));
 const s=allReviewed();assert.deepEqual(approvalGaps(s),[]);assert.equal(reviewedSections(s).length,9);
 assert.deepEqual(parseSession(serializeSession(s)),s);
 assert.equal(Object.hasOwn(restoreOriginal(s),'sectionReviews'),false);
});
test('editing a reading invalidates only the affected day review',()=>{
 const s=allReviewed(),working=changeField(s.working,['days',4,'reading','spans'],[{book:'1SA',chapter:17,startVerse:47,endVerse:47}]);
 const next=retainSectionReviews({...s,working});
 assert.ok(!reviewedSections(next).includes('day5'));assert.ok(reviewedSections(next).includes('day6'));assert.ok(reviewedSections(next).includes('quiz'));
 assert.ok(reviewedSections(next).includes('day1'));assert.ok(reviewedSections(next).includes('treasure'));
 assert.ok(approvalGaps(next).length);
});
test('explicit blocker decisions are tied to exact text',()=>{
 const s=allReviewed();s.working.editorial.blockers[0]='New editorial issue';
 assert.ok(approvalGaps(s).includes('Decide blocker 1'));
});
test('approval endpoint refuses incomplete reviews and returns only approved artifact after signoff',async t=>{
 const {validate,preview}=await loadReviewServices();
 const server=createReviewServer(validate,preview);server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin='http://127.0.0.1:'+server.address().port;
 const post=data=>fetch(origin+'/api/approve',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Bibloquest-Review':'1'},body:JSON.stringify(data)});
 const request=s=>({...validationRequest(s),sectionReviews:s.sectionReviews??[],blockerDecisions:s.blockerDecisions??[],reviewer:'',confirmed:true});
 assert.equal((await post(request(make()))).status,422);
 const s=allReviewed();assert.equal((await post({...request(s),confirmed:false})).status,422);
 const response=await post(request(s));assert.equal(response.status,200);
 const {lesson}=await response.json();
 assert.equal(lesson.storyReference,s.working.storyReference);
 assert.equal(lesson.editorial.status,'approved');assert.equal(lesson.editorial.approval.releaseReady,false);assert.ok(!Object.hasOwn(lesson.editorial,'notes'));
 assert.equal(s.working.editorial.status,'draft');assert.deepEqual(validate(lesson,{fileName:'ot55.json'}),{valid:true,issues:[]});
 lesson.title+=' changed';assert.ok(validate(lesson,{fileName:'ot55.json'}).issues.some(i=>i.code==='editorial.integrity'));
});

import {questionWithKind,newDailyQuestion,moveQuestion} from '../src/curriculum/questions.mjs';
import {readingHelpSpans,migrateBibleHelp,lessonWordHelps} from '../src/curriculum/scripture-links.mjs';
test('legacy daily formats migrate only working copy; retired metadata and owner edits survive',()=>{
 const s=make(),q=s.working.days[0].challenge.questions[0];q.presentations=['word-hunt'];q.wordHunt={word:'Goliath'};q.choices.forEach((c,i)=>c.text=['Goliath','David','Saul'][i]);
 s.original.days[0].challenge.questions[0].presentations=['choose-path'];
 const next=parseSession(JSON.stringify(s));
 assert.equal(next.working.days[0].challenge.questions[0].kind,'singleWordChoice');assert.equal(next.working.days[0].challenge.questions[0].choices[0].text,'Goliath');
 assert.ok(!Object.hasOwn(next.working.days[0].challenge.questions[0],'presentations'));assert.deepEqual(next.original,s.original);
 assert.deepEqual(next.legacy.questionPresentations[q.id],{presentations:['word-hunt'],wordHunt:{word:'Goliath'}});
 assert.deepEqual(parseSession(serializeSession(next)),next);
});
test('switch format keeps ID, links and support; resets incompatible answers',()=>{
 const s=make(),q=s.working.days[0].challenge.questions[0],next=questionWithKind(q,'matching');
 assert.equal(next.id,q.id);assert.equal(next.kind,'matching');assert.deepEqual(next.evidence,q.evidence);assert.deepEqual(next.checkBible,q.checkBible);
 assert.ok(!Object.hasOwn(next,'choices'));assert.ok(next.pairs.every(p=>p.left===''&&p.right===''));
 const one=questionWithKind(q,'singleWordChoice');assert.deepEqual(one.choices,q.choices);assert.equal(one.correctChoiceId,q.correctChoiceId);
 const fresh=newDailyQuestion(s.working,1);assert.equal(fresh.id,'ot55-d01-q03');assert.equal(fresh.evidence,undefined);assert.deepEqual(fresh.checkBible,{spans:[]});
 const original=s.working.days[0].challenge.questions,ordered=moveQuestion([...original,fresh],2,-1);assert.deepEqual(ordered.map(q=>q.id),[original[0].id,fresh.id,original[1].id]);assert.equal(s.working.days[0].lookFor.questionId,original[0].id);
});

import {approvalTasks,outstandingBlockers} from '../src/review/review-state.mjs';
test('legacy links migrate once and preserve outside-book explicit evidence without prompt anchors',()=>{
 const s=make(),q=s.working.days[0].challenge.questions[1],span={book:'JHN',chapter:10,startVerse:11,endVerse:11};
 delete q.checkBible;q.scriptureLinks=[{id:'ref-1',start:0,end:4,text:'Read',spans:[span]}];q.evidence=[{kind:'scriptureLink',day:1,linkId:'ref-1'}];
 const before=structuredClone(s),next=parseSession(JSON.stringify(s)),x=next.working.days[0].challenge.questions[1];
 assert.deepEqual(x.checkBible,{spans:[span]});assert.deepEqual(x.evidence,q.evidence);
 assert.deepEqual(next.original,before.original);assert.deepEqual(next.legacy.scriptureLinks[q.id],q.scriptureLinks);
 assert.equal(x.prompt,q.prompt);assert.deepEqual(parseSession(serializeSession(next)),next);
});
test('migration never creates Bible help from evidence',()=>{
 const s=make(),d=s.working.days[4],base={book:'1SA',chapter:17,startVerse:46,endVerse:46};
 const first={...base,excerpt:{from:'This',through:'down,',fromOffset:0,throughOffset:76}},last={...base,excerpt:{from:'Then',through:'Israel.',fromOffset:203,throughOffset:257}},v47={...base,startVerse:47,endVerse:47};
 d.reading.spans=[{...base,startVerse:41,endVerse:45},first,last,v47];const q=d.challenge.questions[1];delete q.checkBible;
 const next=parseSession(JSON.stringify(s));
 assert.equal(next.working.days[4].challenge.questions[1].checkBible,undefined);
 assert.deepEqual(next.working.days[4].challenge.questions[1].evidence,q.evidence);
 assert.equal(next.working.days[4].challenge.questions[1].prompt,q.prompt);
 const empty=next.working.days[4].challenge.questions[1];empty.checkBible={spans:[]};
 assert.deepEqual(parseSession(serializeSession(next)).working.days[4].challenge.questions[1].checkBible,{spans:[]});
});
test('completion identifies exact missing sections, with no repeated generic blocker decisions',()=>{
 let s=make();
 s.working.storySummary='The story of David and Goliath.';s.working.storyReference='1 Samuel 17';s.working.editorial.notes=s.working.editorial.notes.map(n=>({...n,acknowledged:n.section!=='overview'}));
 for(const section of REVIEW_SECTIONS.filter(x=>!['overview','day6'].includes(x)))s=markSection(s,section);
 assert.equal(reviewedSections(s).length,7);assert.deepEqual(approvalTasks(s).map(t=>[t.section,t.target]),[['overview','review'],['day6','review']]);
 assert.deepEqual(outstandingBlockers(s),[]);
 s.working.editorial.notes=s.working.editorial.notes.map(n=>({...n,acknowledged:true}));s=markSection(markSection(s,'overview'),'day6');assert.deepEqual(approvalGaps(s),[]);
});
test('ordinary edits preserve note acknowledgment but reopen completed section',()=>{
 const s=allReviewed(),working=changeField(s.working,['days',0,'challenge','questions',0,'prompt'],'Revised question');
 const next=retainSectionReviews({...s,working});
 assert.ok(next.working.editorial.notes.every(n=>n.acknowledged));
 assert.ok(!reviewedSections(next).includes('day1'));assert.ok(reviewedSections(next).includes('overview'));
});
test('Word Helps remain available to Check Bible popup rendering',()=>{
 const s=make(),h={book:'1SA',chapter:17,verse:4,start:92,end:113,text:'six cubits and a span',explanation:'Ancient measurements'};
 s.working.days[0].reading.wordHelps=[h];assert.deepEqual(lessonWordHelps(s.working),[h]);
});

test('legacy review snapshot retains own unchanged content despite obsolete dependencies',()=>{
 const s=allReviewed(),r=s.sectionReviews.find(r=>r.section==='day6'),old=JSON.parse(r.snapshot);
 old.value.previous=structuredClone(s.working.days[4]);old.value.quiz=structuredClone(s.working.quiz);old.reviews=[];r.snapshot=JSON.stringify(old);
 s.working.days[4].lookFor.prompt+=' New wording';
 const next=parseSession(serializeSession(s));assert.ok(reviewedSections(next).includes('day6'));assert.ok(!reviewedSections(next).includes('day5'));
});
test('story summary is editable and survives a Review Studio backup', () => {
    const s = make();
    const summary = 'The story of David and Goliath.';
    s.working = changeField(s.working, ['storySummary'], summary);
    const restored = parseSession(serializeSession(s));
    assert.equal(restored.working.storySummary, summary);
    assert.deepEqual(restored.working.days[0].intro, source.days[0].intro);
    assert.deepEqual(restored.original, source);
});

test('editing story summary reopens only Lesson details', () => {
    const s = allReviewed();
    const working = changeField(s.working, ['storySummary'], 'A revised story teaser.');
    const next = retainSectionReviews({ ...s, working });
    assert.deepEqual(reviewedSections(next), REVIEW_SECTIONS.filter(x => x !== 'overview'));
});

test('approval requires a nonblank story summary', () => {
    for (const value of [undefined, '', '   ']) {
        let s = allReviewed();
        if (value === undefined) delete s.working.storySummary;
        else s.working.storySummary = value;
        s = markSection(s, 'overview');
        assert.ok(approvalGaps(s).includes('overview: Enter a Story Summary'));
    }
    assert.deepEqual(approvalGaps(allReviewed()), []);
});
test('editing Story Reference reopens only Lesson details and survives backups',()=>{
 const s=allReviewed();
 const reference='1 Samuel 17; Psalm 23';
 const working=changeField(s.working,['storyReference'],reference);
 const next=retainSectionReviews({...s,working});
 const restored=parseSession(serializeSession(next));
 assert.equal(restored.working.storyReference,reference);
 assert.deepEqual(restored.original,s.original);
 assert.deepEqual(restored.working.days,s.working.days);
 assert.deepEqual(reviewedSections(restored),REVIEW_SECTIONS.filter(x=>x!=='overview'));
});
test('new approval requires a nonblank Story Reference',()=>{
 for(const value of [undefined,'','   ']){
  let s=allReviewed();
  if(value===undefined)delete s.working.storyReference;else s.working.storyReference=value;
  s=markSection(s,'overview');
  assert.ok(approvalGaps(s).includes('overview: Enter a Story Reference'));
 }
 assert.deepEqual(approvalGaps(allReviewed()),[]);
});
test('legacy backup reviews without Story Reference remain intact until it is authored',()=>{
 let s=allReviewed();
 delete s.working.storyReference;
 s=markSection(s,'overview');
 const reopened=parseSession(serializeSession(s));
 assert.deepEqual(reviewedSections(reopened),REVIEW_SECTIONS);
 assert.deepEqual(approvalGaps(reopened),['overview: Enter a Story Reference']);
});
test('approved curriculum reopens with its authored Story Reference intact',()=>{
 const approved=structuredClone(source);
 approved.storyReference='1 Samuel 17';
 approved.editorial.status='approved';
 approved.editorial.approval={releaseReady:false};
 const s=createSession(JSON.stringify(approved),'ot55.json');
 assert.equal(s.original.storyReference,approved.storyReference);
 assert.equal(s.working.storyReference,approved.storyReference);
 assert.equal(s.working.editorial.status,'draft');
 assert.ok(!Object.hasOwn(s.working.editorial,'approval'));
});
