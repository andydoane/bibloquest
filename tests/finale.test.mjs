import test from 'node:test';
import assert from 'node:assert/strict';
import {newFinale,validFinale,quizPoints,quizStars,remainingSeconds,saveElapsed,answerFinale,acknowledgeFinale,finaleComplete,finaleTotals,wrongOrder,createBonusClock} from '../src/child/finale/engine.mjs';
const qs=Array.from({length:10},(_,i)=>({id:String(i),choices:['a','b','c','d'].map(id=>({id,text:id})),correctChoiceId:'b'}));
test('approved scoring: bonus only, max 400 per question, zero for wrong',()=>{
 assert.equal(quizPoints(true,0),400);assert.equal(quizPoints(true,5000),350);assert.equal(quizPoints(true,29999),100);assert.equal(quizPoints(true,30000),100);assert.equal(quizPoints(false,0),0);assert.equal(remainingSeconds(90000),0);
});
test('stable orders and shuffled elimination deck, one answer and ack per question',()=>{
 let s=newFinale(qs,()=>.4);assert.ok(validFinale(qs,s));assert.equal(new Set(s.deck.slice(0,3)).size,3);assert.ok(s.deck.every((v,i)=>i===0||v!==s.deck[i-1]));assert.equal(answerFinale(qs,s,'b',0),s);
 s={...s,tutorialSeen:true};s=saveElapsed(s,5000);s=answerFinale(qs,s,'b',4000);assert.equal(s.answers[0].points,350);assert.equal(answerFinale(qs,s,'a',0),s);assert.ok(validFinale(qs,JSON.parse(JSON.stringify(s))));
 s=acknowledgeFinale(s);assert.equal(s.index,1);assert.equal(acknowledgeFinale(s),s);assert.equal(s.elapsedMs,0);
 for(let i=1;i<10;i++){s=answerFinale(qs,s,i===1?'a':'b',30000);s=acknowledgeFinale(s)}
 assert.ok(finaleComplete(s));assert.deepEqual(finaleTotals(s),{correct:9,points:1150});assert.ok(validFinale(qs,s));assert.equal(quizStars(9),2);
 assert.equal(validFinale(qs,{...s,answers:s.answers.map((a,i)=>i? a:{...a,points:999})}),false);
});
test('correct card is never in elimination order',()=>{assert.deepEqual(wrongOrder(qs[0],['a','b','c','d'],()=>.99),['a','c','d'])});
test('bonus clock pauses, freezes, caps and retains elapsed time',()=>{
 let now=0;const saved=[];const clock=createBonusClock({now:()=>now,onSave:n=>saved.push(n)});
 clock.pause('tutorial',true);clock.start();now=5000;assert.equal(clock.value(),0);clock.pause('tutorial',false);
 now=7000;clock.pause('help',true);clock.pause('hidden',true);assert.equal(clock.value(),2000);now=9000;clock.pause('help',false);assert.equal(clock.value(),2000);clock.pause('hidden',false);now=12000;assert.equal(clock.freeze(),5000);now=99000;assert.equal(clock.value(),5000);clock.destroy();assert.deepEqual(saved,[2000,5000]);
});
