import test from 'node:test';
import assert from 'node:assert/strict';
import {newFinale,validFinale,quizPoints,quizStars,remainingSeconds,saveElapsed,answerFinale,acknowledgeFinale,finaleComplete,finaleTotals,wrongOrder,createBonusClock,bonusBand} from '../src/child/finale/engine.mjs';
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

test('separate accuracy and points; zero and maximum results and time rounding',()=>{let s={...newFinale(qs,()=>.2),tutorialSeen:true};for(let i=0;i<10;i++){s=acknowledgeFinale(answerFinale(qs,s,'b',0))}assert.deepEqual(finaleTotals(s),{correct:10,points:4000});assert.equal(quizStars(10),3);s={...newFinale(qs),tutorialSeen:true};for(let i=0;i<10;i++){s=acknowledgeFinale(answerFinale(qs,s,'a',0))}assert.deepEqual(finaleTotals(s),{correct:0,points:0});assert.equal(quizStars(0),1);assert.equal(remainingSeconds(1001),28);assert.ok(validFinale(qs,s))});

import {handPlacement} from '../src/child/finale/eliminations/hand-grab.mjs';
import {bombPlacement} from '../src/child/finale/eliminations/bomb-drop.mjs';
import {swordPlacement} from '../src/child/finale/eliminations/sword-slice.mjs';
test('bonus meter changes at 60 and 25 percent without changing scoring',()=>{assert.equal(bonusBand(0),'green');assert.equal(bonusBand(12000),'green');assert.equal(bonusBand(12001),'yellow');assert.equal(bonusBand(22500),'yellow');assert.equal(bonusBand(22501),'red');assert.equal(bonusBand(30000),'red')});
test('hand tips contact card and forearm stays beyond screen edge on phone and tablet',()=>{for(const [width,height] of [[390,844],[1024,1366]]){const c={x:width*.05,y:height*.25,w:width*.9,h:height*.12},cx=c.x+c.w/2;let p=handPlacement(c,width,height,'left');assert.ok(Math.abs(p.x+p.length/2-cx)<1e-8);assert.ok(p.x-p.length/2<0);assert.equal(p.orient,'');p=handPlacement(c,width,height,'right');assert.ok(Math.abs(p.x-p.length/2-cx)<1e-8);assert.ok(p.x+p.length/2>width);assert.equal(p.orient,' scaleX(-1)');p=handPlacement(c,width,height,'bottom');assert.ok(p.y-p.length/2<c.y);assert.ok(p.y+p.length/2>height);assert.equal(p.orient,' rotate(-90deg)')}});
test('bomb nose reaches card center and sword has mirrored handle positions and 115 degree sweep',()=>{const c={x:20,y:200,w:350,h:90};const b=bombPlacement(c);assert.equal(b.y+b.h/2,c.y+c.h/2);const right=swordPlacement(c,390,0),left=swordPlacement(c,390,1);assert.equal(right.x,c.x+c.w*.75);assert.equal(left.x,c.x+c.w*.25);assert.equal(right.start-right.end,115);assert.equal(left.sign,-1);assert.equal(right.sign,1)});
