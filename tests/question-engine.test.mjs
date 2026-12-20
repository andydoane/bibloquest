import test from 'node:test';
import assert from 'node:assert/strict';
import {newPresentation,validPresentation,choose,submit,filledPrompt,nextQuestion,validateQuestionSessions} from '../src/child/question-engine.mjs';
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
 [{kind:'matching',pairs},s=>s.order,s=>s.order.map(()=> 'a')],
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
  closest(){return {dataset:{input:'pointer'}}}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),addEventListener(){}};
 globalThis.document=doc;try{return run(doc)}finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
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
