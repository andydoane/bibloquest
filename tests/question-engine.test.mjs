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
