import test from 'node:test';
import assert from 'node:assert/strict';
import {newPresentation,validPresentation,choose,submit,filledPrompt,nextQuestion,validateQuestionSessions,restorePresentation,finishRetry,matchPair,assignCategory,completeAnswer,displayPrompt} from '../src/child/question-engine.mjs';
const choices=[{id:'a',text:'David'},{id:'b',text:'Saul'},{id:'c',text:'Jesse'}];
const items=choices.map((x,i)=>({...x,correct:i!==1,categoryId:i===1?'y':'x'}));
const pairs=choices.map(x=>({id:x.id,left:x.text,right:x.id}));
const cases=[
 [{kind:'recap',prompt:'___ trusted God.',choices,correctChoiceId:'a'},()=>['a'],()=>['b']],
 [{kind:'multipleChoice',choices,correctChoiceId:'a'},()=>['a'],()=>['b']],
 [{kind:'singleWordChoice',choices,correctChoiceId:'a'},()=>['a'],()=>['b']],
 [{kind:'fillBlank',choices,correctChoiceId:'a'},()=>['a'],()=>['b']],
 [{kind:'trueFalse',correct:false},()=>['false'],()=>['true']],
 [{kind:'multipleSelect',items},()=>['c','a'],()=>['a']],
 [{kind:'sequence',items},()=>['a','b','c'],()=>['c','b','a']],
 [{kind:'matching',pairs},s=>s.order,s=>[...s.order.slice(1),s.order[0]]],
 [{kind:'categorization',items,categories:[{id:'x',text:'X'},{id:'y',text:'Y'}]},s=>s.order.map(id=>items.find(x=>x.id===id).categoryId),s=>s.order.map(()=> 'y')]
];
for(const [q,right,wrong] of cases)test(q.kind+' validates, retries and resumes stable presentation',()=>{
 let s=newPresentation(q,()=>0);assert.ok(validPresentation(q,s));if(q.kind==='trueFalse')assert.deepEqual(s.order,['true','false']);
 s=submit(q,choose(q,s,wrong(s)));assert.equal(s.result,'retry');assert.ok(validPresentation(q,s));
 s=JSON.parse(JSON.stringify(s));const order=[...s.order];s=submit(q,choose(q,s,right(s)));assert.equal(s.result,'correct');assert.deepEqual(s.order,order);assert.ok(validPresentation(q,s));assert.equal(choose(q,s,wrong(s)),s);
 assert.equal(validPresentation(q,{...s,order:[...s.order,'fake']}),false);
 if(q.kind==='recap')assert.equal(filledPrompt(q,s),'David trusted God.');
});
test('question state is scoped to day and progression requires acknowledgment',()=>{
 const q={id:'q1',kind:'multipleChoice',choices,correctChoiceId:'a'},day={day:2,intro:{kind:'intro'},questions:[q]};
 const s=newPresentation(q);assert.equal(nextQuestion([q],{}),q);assert.ok(validateQuestionSessions(day,{q1:s}));
 assert.equal(validateQuestionSessions(day,{unknown:s}),false);
 assert.equal(validateQuestionSessions(day,{q1:{...s,acknowledged:true}}),false);
 assert.equal(validateQuestionSessions(day,{q1:{...s,result:'correct'}}),false);
 const solved=submit(q,choose(q,s,['a']));assert.equal(nextQuestion([q],{q1:solved}),q);assert.equal(nextQuestion([q],{q1:{...solved,acknowledged:true}}),null);
});

import {activeDelay,createShell,renderPromptText} from '../src/child/ui-shell.mjs';
import {questionView} from '../src/child/question-view.mjs';
function fakeClock(){
 let time=0,id=0;const jobs=new Map(),callbacks=[];
 return {
  options:{now:()=>time,setTimer:(fn,ms)=>{callbacks.push(fn);jobs.set(++id,{fn,at:time+ms});return id},clearTimer:key=>jobs.delete(key)},
  callbacks,
  tick(ms){const end=time+ms;while(true){const due=[...jobs.entries()].filter(([,j])=>j.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;const [key,job]=due;jobs.delete(key);time=job.at;job.fn()}time=end}
 };
}
test('correct beat counts only active time, handles independent reasons and ignores stale callbacks',()=>{
 const clock=fakeClock();let done=0;const delay=activeDelay(()=>done++,clock.options);
 delay.start(500);clock.tick(200);delay.setPaused('hidden',true);delay.setPaused('modal',true);
 clock.tick(5000);clock.callbacks[0]();assert.equal(done,0);
 delay.setPaused('hidden',false);clock.tick(500);assert.equal(done,0);
 delay.setPaused('modal',false);clock.tick(299);assert.equal(done,0);clock.tick(1);assert.equal(done,1);
 delay.start(500);clock.callbacks.at(-1)();clock.tick(1000);assert.equal(done,1);
});
test('feedback/advance delay started while hidden waits, and teardown cancels after resume',()=>{
 const clock=fakeClock();let done=0;const delay=activeDelay(()=>done++,clock.options);
 delay.setPaused('pagehide',true);delay.start(950);clock.tick(5000);assert.equal(clock.callbacks.length,0);
 delay.setPaused('pagehide',false);clock.tick(100);delay.destroy();
 clock.callbacks[0]();clock.tick(1000);assert.equal(done,0);
});
function withDom(run){
 const before=globalThis.document;
 class Node{
  constructor(tag,txt=''){this.tag=tag;this.textContent=txt;this.childNodes=[];this.dataset={};this.attrs={};this.handlers={};this.isConnected=true;this.style={setProperty:(k,v)=>this.style[k]=v,getPropertyValue:k=>this.style[k]??''};this.ownerDocument=doc;
   this.classList={contains:k=>(this.className??'').split(' ').includes(k),add:k=>this.classList.toggle(k,true),toggle:(k,on)=>{const set=new Set((this.className??'').split(' ').filter(Boolean));if(on)set.add(k);else set.delete(k);this.className=[...set].join(' ')}};
  }
  append(...nodes){this.childNodes.push(...nodes)}
  prepend(...nodes){this.childNodes.unshift(...nodes)}
  replaceChildren(...nodes){this.childNodes=nodes;this.textContent=''}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){this.handlers[k]=fn}
  click(){if(!this.disabled)this.handlers.click?.()}
  setPointerCapture(id){this.capture=id}
  hasPointerCapture(id){return this.capture===id}
  releasePointerCapture(){this.capture=null}
  getBoundingClientRect(){return this.rect??{left:0,right:100,top:0,bottom:100}}
  event(kind,props){this.handlers[kind]?.({pointerId:1,isPrimary:true,button:0,clientX:0,clientY:0,...props})}
  closest(){return {dataset:{input:'pointer'}}}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),addEventListener(){},Node};
 const cleanup=()=>{if(before===undefined)delete globalThis.document;else globalThis.document=before};
 globalThis.document=doc;
 try{const result=run(doc);if(result?.then)return result.finally(cleanup);cleanup();return result}catch(error){cleanup();throw error}
}
const walk=n=>[n,...n.childNodes.flatMap(walk)];
test('drawn blanks preserve adjacent punctuation, multiple blanks, and accessible blank labels',()=>withDom(doc=>{
 const p=doc.createElement('p'),source='Ask ___, then ____.';renderPromptText(p,source);
 assert.deepEqual(p.childNodes.map(n=>n.tag==='#text'?n.textContent:n.attrs['aria-label']),['Ask ','blank',', then ','blank','.']);
 assert.ok(p.childNodes.filter(n=>n.className==='prompt-blank').every(n=>n.attrs.role==='img'&&n.style['--blank-length'].endsWith('em')));
 renderPromptText(p,'Ask David.');assert.equal(p.childNodes[0].textContent,'Ask David.');assert.equal(p.childNodes.length,1);
}));
test('recap and fill-blank use the drawn line, save first, show feedback, then notify solved once',()=>withDom(doc=>{
 for(const kind of ['recap','fillBlank']){
  const q={kind,prompt:'___ trusted God.',choices,correctChoiceId:'a'},p=doc.createElement('p'),calls=[];let finish;
  const root=questionView(q,newPresentation(q),state=>calls.push('save:'+state.result),{promptNode:p,onFeedback:(result,anchor,done)=>{calls.push('feedback:'+result);finish=done},onSolved:yes=>calls.push('solved:'+yes)});
  assert.equal(p.childNodes[0].className,'prompt-blank');
  const select=id=>walk(root).find(n=>n.dataset.key===id).click();
  select('b');assert.deepEqual(calls,['save:retry','feedback:retry']);finish();assert.equal(calls.at(-1),'solved:false');
  select('a');assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);assert.equal(p.childNodes[0].textContent,'David trusted God.');
  select('b');finish();finish();assert.equal(calls.at(-1),'solved:true');assert.equal(calls.filter(x=>x==='solved:true').length,1);assert.equal(calls.filter(x=>x==='save:correct').length,1);
 }
}));
test('active Last Time preserves the original prompt through retry, correct feedback and resume',()=>withDom(doc=>{
 const q={kind:'recap',prompt:'___ trusted God.',choices,correctChoiceId:'a'},p=doc.createElement('p'),calls=[];let finish,state;
 const root=questionView(q,newPresentation(q),next=>{state=next;calls.push('save:'+next.result)},{promptNode:p,preservePrompt:true,onFeedback:(result,anchor,done)=>{calls.push('feedback:'+result);finish=done},onSolved:yes=>calls.push('solved:'+yes)});
 const originalNodes=[...p.childNodes];
 const unchanged=()=>{
  assert.equal(p.childNodes.length,originalNodes.length);
  for(const [i,node] of originalNodes.entries())assert.equal(p.childNodes[i],node);
  assert.equal(p.childNodes[0].className,'prompt-blank');
 };
 const select=id=>walk(root).find(n=>n.dataset.key===id).click();
 unchanged();
 select('b');unchanged();
 assert.deepEqual(calls,['save:retry','feedback:retry']);
 finish();unchanged();
 select('a');unchanged();
 assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);
 assert.equal(state.result,'correct');
 finish();finish();unchanged();
 assert.equal(calls.filter(x=>x==='solved:true').length,1);
 assert.equal(calls.filter(x=>x==='save:correct').length,1);
 const resumed=doc.createElement('p');
 questionView(q,state,()=>{throw new Error('Unexpected save')},{promptNode:resumed,preservePrompt:true});
 assert.equal(resumed.childNodes[0].className,'prompt-blank');
}));
test('shared footer centers one submit action with independently disabled Bible/info controls',()=>withDom(doc=>{
 const app=doc.createElement('main');app.style.setProperty('--theme','#333333');
 const shell=createShell({app,getTablet:()=>false,getSize:()=>1});let helped=0,infoed=0,submitted=0;
 const slot=shell.actionSlot({onHelp:()=>helped++,onInfo:()=>infoed++});
 const [help,action,info]=slot.node.childNodes;
 assert.equal(help.attrs['aria-label'],'Check Bible');assert.ok(help.childNodes[0].src.endsWith('/activities/bible.png'));
 assert.equal(info.attrs['aria-label'],'Game information and settings');
 slot.update('Check Answer',()=>submitted++,{enabled:false});action.click();help.click();info.click();
 assert.deepEqual([submitted,helped,infoed],[0,1,1]);
 slot.setBusy(true);slot.update('Check Answer',()=>submitted++);action.click();help.click();info.click();assert.deepEqual([submitted,helped,infoed],[0,1,1]);
 slot.setBusy(false);action.click();assert.equal(submitted,1);slot.setHelpEnabled(false);help.click();assert.equal(helped,1);
 slot.setHelpEnabled(true);slot.setInfoVisible(false);assert.equal(info.disabled,true);assert.equal(info.attrs['aria-hidden'],'true');info.click();help.click();assert.deepEqual([helped,infoed],[2,1]);
 slot.setBusy(true);slot.setBusy(false);assert.equal(info.disabled,true);slot.setInfoVisible(true);info.click();assert.equal(infoed,2);assert.equal(info.attrs['aria-hidden'],'false');
 slot.update(null,null);assert.equal(action.disabled,true);assert.equal(action.attrs['aria-hidden'],'true');
 const empty=shell.actionSlot();assert.equal(empty.node.childNodes.length,1);
}));
test('multiple-select routes submission only to shared slot, disables incomplete/busy, retries then solves',()=>withDom(()=>{
 const q={kind:'multipleSelect',prompt:'Select all.',items};let action,finish,state,solved=0;
 const root=questionView(q,newPresentation(q),s=>state=s,{onSubmitAction:(label,fn,options)=>action={label,fn,...options},onFeedback:(result,anchor,done)=>finish=done,onSolved:yes=>{if(yes)solved++}});
 const select=id=>walk(root).find(n=>n.dataset.key===id).click();
 assert.equal(action.label,'Check Answer');assert.equal(action.enabled,false);assert.ok(!walk(root).some(n=>n.dataset.key==='submit'));
 select('a');assert.equal(action.enabled,true);action.fn();assert.equal(state.result,'retry');assert.equal(action.enabled,false);
 assert.equal(solved,0);finish();assert.equal(action.enabled,true);
 select('c');action.fn();assert.equal(state.result,'correct');assert.equal(action.label,null);assert.equal(solved,0);finish();assert.equal(solved,1);
}));

const matching={kind:'matching',prompt:'Match the names.',pairs};
const categorization={kind:'categorization',prompt:'Sort the names.',items,categories:[{id:'x',text:'X'},{id:'y',text:'Y'}]};
const serial=s=>JSON.parse(JSON.stringify(s));
test('sequence resets selection after feedback and on interrupted retry, without reshuffling or duplicating prompt instructions',()=>withDom(doc=>{
 const q={kind:'sequence',prompt:'Put the numbers in order.',items},initial=newPresentation(q,()=>0),p=doc.createElement('p');let state=initial,action,finish;
 const root=questionView(q,initial,s=>state=s,{promptNode:p,onFeedback:(result,anchor,done)=>finish=done,onSubmitAction:(label,fn,options)=>action={fn,...options}});
 const tap=id=>walk(root).find(n=>n.dataset.key===id).click();
 assert.equal(p.childNodes[0].textContent,'Put the numbers in order. Tap a selected item to remove it.');
 assert.ok(!walk(root).some(n=>n.className==='question-hint'));
 for(const id of ['c','b','a'])tap(id);assert.ok(action.enabled);action.fn();
 assert.equal(state.result,'retry');assert.ok(!action.enabled);
 assert.deepEqual(restorePresentation(q,serial(state)).answer,[]);
 finish();assert.deepEqual(state.answer,[]);assert.deepEqual(state.order,initial.order);assert.ok(!action.enabled);
 assert.equal(displayPrompt({...q,prompt:'Order these. Tap a selected item to remove it.'},state),'Order these. Tap a selected item to remove it.');
 for(const id of ['a','b','c'])tap(id);action.fn();finish();assert.equal(state.result,'correct');
}));
test('matching explicit aligned pairs, swap displacement, lock protection and stable restoration',()=>{
 let s=newPresentation(matching,()=>.999);
 assert.deepEqual(s.order,s.secondary);assert.ok(!completeAnswer(matching,s));assert.equal(new Set(s.colors).size,3);
 s=matchPair(matching,s,'a','a');assert.deepEqual(s.answer,['a',null,null]);
 s=matchPair(matching,s,'b','b');s=matchPair(matching,s,'c','b');
 assert.deepEqual(s.secondary,['a','c','b']);assert.deepEqual(s.answer,['a',null,'b']);
 s=matchPair(matching,s,'b','c');assert.ok(completeAnswer(matching,s));
 const submitted=submit(matching,s);assert.equal(submitted.result,'retry');assert.ok(validPresentation(matching,submitted));
 s=restorePresentation(matching,serial(submitted));assert.deepEqual(s.locked,['a']);assert.deepEqual(s.answer,['a','c','b']);assert.ok(validPresentation(matching,s));
 assert.equal(matchPair(matching,s,'a','b'),s);assert.equal(matchPair(matching,s,'b','a'),s);
 const colors=s.colors;s=matchPair(matching,s,'b','b');assert.deepEqual(s.answer,['a','b',null]);
 s=matchPair(matching,s,'c','c');assert.equal(submit(matching,s).result,'correct');assert.deepEqual(s.colors,colors);
 assert.equal(validPresentation(matching,{...s,secondary:['b','a','c']}),false);
 assert.equal(validPresentation(matching,{...s,colors:['red','red','green']}),false);
});
test('legacy duplicate matching choices remain loadable and upgrade to unique right-side positions',()=>{
 const old={order:['a','b','c'],secondary:['c','b','a'],answer:['b','b','a'],result:'retry',acknowledged:false};
 assert.ok(validPresentation(matching,old));
 const next=restorePresentation(matching,old,()=>0);
 assert.deepEqual(next.answer,[null,'b','a']);assert.deepEqual(next.secondary,['c','b','a']);assert.deepEqual(next.locked,['b']);
 assert.ok(validPresentation(matching,next));assert.deepEqual(restorePresentation(matching,serial(next)),next);
 assert.equal(validPresentation(matching,{...next,locked:['c']}),false);
 const solved={...old,answer:old.order,result:'correct',acknowledged:true};
 assert.ok(validPresentation(matching,solved));assert.ok(validPresentation(matching,restorePresentation(matching,solved)));
});
test('matching buttons establish explicit pairs, prevent submit until all paired, and show persistent confirmation',()=>withDom(()=>{
 let state=newPresentation(matching,()=>.999),action,finish;
 const root=questionView(matching,state,s=>state=s,{onFeedback:(result,anchor,done)=>finish=done,onSubmitAction:(label,fn,options)=>action={fn,...options}});
 const get=key=>walk(root).find(n=>n.dataset.key===key),tap=key=>get(key).click();
 assert.ok(!walk(root).some(n=>n.tag==='select'));assert.ok(!action.enabled);
 tap('left-a');tap('left-a');tap('right-a');assert.equal(state.answer[0],null);
 tap('left-a');tap('right-a');tap('left-b');tap('right-c');tap('left-c');tap('right-b');assert.ok(action.enabled);
 action.fn();assert.equal(state.result,'retry');finish();
 assert.equal(get('left-a').disabled,true);assert.equal(get('right-a').disabled,true);
 assert.ok(walk(root).some(n=>n.className==='matching-confirmed'));
 tap('left-b');tap('right-b');assert.ok(!action.enabled);
 tap('left-c');tap('right-c');action.fn();finish();assert.equal(state.result,'correct');
}));
test('categorization assignment, undo, locks and retry recovery preserve letters and colors',()=>{
 let s=newPresentation(categorization,()=>.999);
 s=assignCategory(categorization,s,'a','x');s=assignCategory(categorization,s,'b','x');s=assignCategory(categorization,s,'c','y');
 assert.ok(completeAnswer(categorization,s));s=submit(categorization,s);assert.equal(s.result,'retry');
 const restored=restorePresentation(categorization,serial(s));assert.deepEqual(restored,finishRetry(categorization,s));
 assert.deepEqual(restored.answer,['x',null,null]);assert.deepEqual(restored.locked,['a']);
 assert.equal(assignCategory(categorization,restored,'a',null),restored);
 s=assignCategory(categorization,restored,'b','y');s=assignCategory(categorization,s,'b',null);
 assert.deepEqual(s.answer,['x',null,null]);assert.deepEqual(s.order,restored.order);assert.deepEqual(s.colors,restored.colors);
 assert.ok(validPresentation(categorization,s));assert.equal(validPresentation(categorization,{...s,locked:['b']}),false);
});
test('categorization tap, drag and invalid drop, undo, and retry use the same saved state',()=>withDom(()=>{
 let state=newPresentation(categorization,()=>.999),action,finish;
 const root=questionView(categorization,state,s=>state=s,{onFeedback:(result,anchor,done)=>finish=done,onSubmitAction:(label,fn,options)=>action={fn,...options}});
 const get=key=>walk(root).find(n=>n.dataset.key===key),tap=key=>get(key).click();
 const place=()=>{const nodes=walk(root).filter(n=>n.className==='category-target');nodes[0].rect={left:0,right:200,top:0,bottom:100};nodes[1].rect={left:0,right:200,top:100,bottom:200}};
 const drag=(key,x,y,cancel=false)=>{place();const n=get(key);n.event('pointerdown',{clientX:30,clientY:250});n.event('pointermove',{clientX:x,clientY:y});n.event(cancel?'pointercancel':'pointerup',{clientX:x,clientY:y});n.click()};
 assert.ok(!action.enabled);
 drag('item-a',250,50);assert.equal(state.answer[0],null);
 drag('item-a',30,50,true);assert.equal(state.answer[0],null);
 drag('item-a',30,50);assert.equal(state.answer[0],'x');
 assert.ok(get('item-a').classList.contains('category-collected'));assert.equal(get('circle-a').textContent,'A');
 tap('circle-a');assert.equal(state.answer[0],null);assert.equal(get('item-a').textContent,'A - David');
 tap('item-a');tap('category-x');tap('item-b');tap('category-x');tap('item-c');tap('category-y');
 assert.ok(action.enabled);action.fn();assert.equal(state.result,'retry');finish();
 assert.equal(get('circle-a').disabled,true);assert.ok(get('circle-a').classList.contains('category-locked'));assert.equal(get('circle-a').textContent,'A');
 assert.ok(!action.enabled);assert.ok(!get('item-b').disabled);assert.ok(!get('item-c').disabled);
 tap('item-b');tap('category-y');tap('item-c');tap('category-x');action.fn();finish();assert.equal(state.result,'correct');
}));

import {questionWithKind,newDailyQuestion,DEFAULT_QUESTION_PROMPTS} from '../src/curriculum/questions.mjs';
test('shared authoring defaults are real editable prompts on creation and format change; existing prompts survive',()=>{
 const lesson={id:'fixture',days:[{challenge:{questions:[]}}]};
 for(const [kind,prompt] of Object.entries(DEFAULT_QUESTION_PROMPTS)){
  const fresh=newDailyQuestion(lesson,1,kind);assert.equal(fresh.prompt,prompt);
  const switched=questionWithKind({id:'q',kind:'trueFalse',prompt:'Old prompt',correct:true},kind);
  assert.equal(switched.prompt,prompt);switched.prompt='My custom prompt';
  assert.equal(questionWithKind(serial(switched),kind).prompt,'My custom prompt');
 }
});

test('matching animation saves before motion, blocks overlapping input, and ignores detached completion',()=>withDom(async doc=>{
 const pending=[];doc.Node.prototype.animate=function(frames){return {finished:new Promise(resolve=>pending.push(resolve))}};
 let state=newPresentation(matching,()=>.999),action,updates=0;
 const root=questionView(matching,state,s=>{state=s;updates++},{onSubmitAction:(label,fn,options)=>action={fn,...options}});
 const tap=key=>walk(root).find(n=>n.dataset.key===key).click();
 tap('left-a');tap('right-b');
 assert.deepEqual(state.secondary,['b','a','c']);assert.deepEqual(state.answer,['b',null,null]);assert.equal(updates,1);
 assert.equal(pending.length,2);assert.ok(!action.enabled);
 tap('left-c');tap('right-c');assert.equal(updates,1);
 root.isConnected=false;pending.splice(0).forEach(resolve=>resolve());await Promise.resolve();await Promise.resolve();
 assert.equal(updates,1);assert.deepEqual(restorePresentation(matching,serial(state)),state);
}));
test('reduced-motion matching swaps immediately without invoking Web Animations',()=>withDom(doc=>{
 const before=globalThis.matchMedia;globalThis.matchMedia=()=>({matches:true});
 doc.Node.prototype.animate=()=>{throw Error('Animation should be skipped')};
 try{
  let state=newPresentation(matching,()=>.999);
  const root=questionView(matching,state,s=>state=s,{onSubmitAction:()=>{}});
  const tap=key=>walk(root).find(n=>n.dataset.key===key).click();
  tap('left-a');tap('right-b');tap('left-b');tap('right-a');
  assert.deepEqual(state.answer,['b','a',null]);
 }finally{if(before===undefined)delete globalThis.matchMedia;else globalThis.matchMedia=before}
}));

test('shared question card resolves screen geometry before its first measurable fit and on resize',async()=>{
 const {questionArea}=await import('../src/child/question-area.mjs');
 withDom(doc=>{
  const before=globalThis.getComputedStyle;
  globalThis.getComputedStyle=()=>({paddingTop:'10px',paddingBottom:'10px',fontSize:'16px'});
  try{
   doc.documentElement=doc.createElement('html');
   const app={clientHeight:844,clientWidth:390};
   const {node,text,fit}=questionArea('A short question','standard');
   node.closest=()=>app;node.removeAttribute=k=>delete node.attrs[k];
   // First measurement begins with zero container-unit geometry until
   // the screen-relative pixel value is set by fit().
   Object.defineProperty(node,'clientWidth',{get:()=>node.style['--question-unit']?350:0});
   Object.defineProperty(node,'clientHeight',{get:()=>node.style['--question-unit']?180:0});
   text.scrollHeight=50;text.scrollWidth=200;text.clientWidth=320;
   fit();assert.equal(node.style['--question-unit'],'8.44px');assert.equal(node.style['--question-height-limit'],'211px');
   assert.ok(parseFloat(text.style.fontSize)>=18);
   app.clientHeight=1024;app.clientWidth=768;fit();
   assert.equal(node.style['--question-unit'],'10.24px');assert.equal(node.style['--question-height-limit'],'256px');
  }finally{if(before===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=before}
 });
});
