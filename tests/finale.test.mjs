import test from 'node:test';
import assert from 'node:assert/strict';
import {newFinale,validFinale,quizPoints,quizStars,remainingSeconds,saveElapsed,answerFinale,acknowledgeFinale,finaleComplete,finaleTotals,wrongOrder,createBonusClock,bonusBand,summaryRevealPlan} from '../src/child/finale/engine.mjs';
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

import {handPlacement,handGrab} from '../src/child/finale/eliminations/hand-grab.mjs';
import {bombPlacement,bombDrop,bombFlight} from '../src/child/finale/eliminations/bomb-drop.mjs';
import {swordPlacement,swordSlice} from '../src/child/finale/eliminations/sword-slice.mjs';
test('bonus meter changes at 60 and 25 percent without changing scoring',()=>{assert.equal(bonusBand(0),'green');assert.equal(bonusBand(12000),'green');assert.equal(bonusBand(12001),'yellow');assert.equal(bonusBand(22500),'yellow');assert.equal(bonusBand(22501),'red');assert.equal(bonusBand(30000),'red')});
test('hand tips contact card and forearm stays beyond screen edge on phone and tablet',()=>{for(const [width,height] of [[390,844],[1024,1366]]){const c={x:width*.05,y:height*.25,w:width*.9,h:height*.12},cx=c.x+c.w/2;let p=handPlacement(c,width,height,'left');assert.ok(Math.abs(p.x+p.length/2-cx)<1e-8);assert.ok(p.x-p.length/2<0);assert.equal(p.orient,'');p=handPlacement(c,width,height,'right');assert.ok(Math.abs(p.x-p.length/2-cx)<1e-8);assert.ok(p.x+p.length/2>width);assert.equal(p.orient,' scaleX(-1)');p=handPlacement(c,width,height,'bottom');assert.ok(p.y-p.length/2<c.y);assert.ok(p.y+p.length/2>height);assert.equal(p.orient,' rotate(-90deg)')}});
test('bomb nose reaches card center and sword has mirrored handle positions and 115 degree sweep',()=>{const c={x:20,y:200,w:350,h:90};const b=bombPlacement(c);assert.equal(b.y+b.h/2,c.y+c.h/2);const right=swordPlacement(c,390,0),left=swordPlacement(c,390,1);assert.ok(Math.abs(right.x+right.outward-(c.x+c.w))<1e-8);assert.ok(Math.abs(left.x-left.outward-c.x)<1e-8);assert.equal(right.start-right.end,115);assert.equal(left.sign,-1);assert.equal(right.sign,1)});

import {staggeredPop,POP_FRAMES} from '../src/child/effects/effects.mjs';
test('staggered entrance overlaps and waits for all five cards',async()=>{
 const calls=[],release=[];let settled=false;
 const done=staggeredPop(['question','red','yellow','blue','green'],(node,delay)=>{calls.push([node,delay]);return new Promise(resolve=>release.push(resolve))}).then(()=>{settled=true});
 assert.deepEqual(calls,[['question',0],['red',120],['yellow',240],['blue',360],['green',480]]);
 assert.equal(POP_FRAMES[0].opacity,0);assert.equal(POP_FRAMES.at(-1).transform,'scale(1)');
 release.slice(0,4).forEach(fn=>fn());await Promise.resolve();assert.equal(settled,false);release[4]();await done;assert.equal(settled,true);
});
function fixtureContext(){
 const calls=[],card={id:'card'},rect={x:20,y:200,w:350,h:90};
 const node=id=>({id,style:{},remove:()=>calls.push(['remove',id])});
 const ctx={width:390,height:844,rect:()=>rect,sprite:name=>node(name),square:()=>node('square'),clone:(_,side)=>{calls.push(['clone',side]);return node(side)},
  hide:n=>calls.push(['hide',n.id]),animate:async(n,frames,ms,options)=>{calls.push(['animate',n.id,frames,ms,options])}};
 return {ctx,card,calls};
}
test('hand holds contact then moves the card with the retreat',async()=>{
 const {ctx,card,calls}=fixtureContext();await handGrab(ctx,card,0);
 const motion=calls.filter(c=>c[0]==='animate');assert.equal(motion.length,4);
 assert.equal(motion[0][4].easing,'ease-out');assert.equal(motion[2][3],motion[3][3]);
 assert.equal(motion[3][1],'card');assert.deepEqual(calls.at(-2),['hide','card']);
});
test('sword splits at the crossing and recovers while halves fall',async()=>{
 const {ctx,card,calls}=fixtureContext();await swordSlice(ctx,card,0);
 const firstHide=calls.findIndex(c=>c[0]==='hide'),contact=calls[firstHide-3];
 assert.equal(contact[0],'animate');assert.ok(contact[2].at(-1).transform.endsWith('rotate(0deg)'));
 const after=calls.slice(firstHide+1).filter(c=>c[0]==='animate');assert.deepEqual(after.slice(0,2).map(c=>c[1]),['left','right']);
 assert.ok(after[2][2].at(-1).transform.endsWith('rotate(-40deg)'));
 assert.ok(after.at(-1)[2].at(-1).transform.endsWith('rotate(75deg)'));
});
test('bomb accelerates to impact before hiding the card and emitting squares',async()=>{
 const {ctx,card,calls}=fixtureContext();const prior=globalThis.getComputedStyle;
 globalThis.getComputedStyle=()=>({backgroundColor:'#ff5a51'});
 try{await bombDrop(ctx,card)}finally{if(prior===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=prior}
 assert.equal(calls[0][4].easing,'linear');assert.equal(calls[0][2][0].easing,'cubic-bezier(.333333,0,.666667,.333333)');assert.deepEqual(calls[1],['hide','card']);assert.deepEqual(calls[2],['remove','bomb.png']);assert.equal(calls.filter(c=>c[0]==='animate'&&c[1]==='square').length,22);
});

test('hand grab saves lowest incorrect slot for bottom hand, never the survivor',()=>{
 const order=['a','b','c','d'];for(let i=0;i<4;i++){
  const q={correctChoiceId:order[i]},expected=i===3?'c':'d';
  for(const random of [()=>0,()=>.99]){const wrong=wrongOrder(q,order,random,'hand-grab');assert.equal(wrong.at(-1),expected);assert.equal(new Set(wrong).size,3);assert.ok(!wrong.includes(q.correctChoiceId));assert.ok(wrong.slice(0,2).every(id=>order.indexOf(id)<3))}
 }
});
test('bomb flight duration varies by distance, but terminal speed is consistent',()=>{
 for(const height of [844,1366]){
  const flights=[.25,.45,.65,.82].map(y=>bombFlight(bombPlacement({x:20,y:y*height,w:350,h:90}),height));
  for(const f of flights){assert.ok(f.duration>f.ramp);assert.ok(Math.abs((f.distance-f.speed*f.ramp/2)/(f.duration-f.ramp)-f.speed)<1e-8);assert.equal(f.frames.at(-1).transform,'translate(-50%,-50%) translateY(0px)')}
  assert.ok(flights.at(-1).duration>flights[0].duration);assert.equal(flights[0].speed,flights.at(-1).speed);
 }
});
test('results reveal count then points then exactly the earned stars',()=>{
 assert.deepEqual(summaryRevealPlan(0),{count:300,points:900,stars:[1500]});
 assert.deepEqual(summaryRevealPlan(8).stars,[1500,1900]);assert.deepEqual(summaryRevealPlan(10).stars,[1500,1900,2300]);
});

test('shared score panel distinguishes unplayed, zero, and independent best score with static stars',async()=>{
 const {quizScorePanel}=await import('../src/child/finale/view.mjs');
 const before=globalThis.document;
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.attributes={}}
  append(...nodes){this.children.push(...nodes)}
  setAttribute(k,v){this.attributes[k]=v}
  get lastElementChild(){return this.children.at(-1)}
 }
 globalThis.document={createElement:tag=>new Node(tag)};
 try{
  const ui={banner:(title,_,__,options)=>Object.assign(new Node('h'+options.level),{textContent:title})};
  const empty=quizScorePanel(ui,null,{title:'Best Score'});
  assert.equal(empty.panel.children[0].textContent,'Best Score');assert.match(empty.panel.children[1].textContent,/Play the quiz/);
  const zero=quizScorePanel(ui,{correct:0,points:0});
  assert.equal(zero.countRow.lastElementChild.textContent,'0/10');assert.equal(zero.earned.length,1);
  const best=quizScorePanel(ui,{correct:8,points:2400},{title:'Best Score'});
  assert.equal(best.countRow.lastElementChild.textContent,'8/10');assert.equal(best.pointsRow.lastElementChild.textContent,'2400');assert.equal(best.earned.length,2);assert.equal(best.panel.lastElementChild.attributes['aria-label'],'2 of 3 stars');
  assert.equal(best.panel.lastElementChild.children.length,3);
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
});
