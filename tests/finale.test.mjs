import test from 'node:test';
import assert from 'node:assert/strict';
import {ELIMINATIONS,newFinale,validFinale,quizPoints,quizStars,remainingSeconds,saveElapsed,answerFinale,acknowledgeFinale,finaleComplete,finaleTotals,wrongOrder,createBonusClock,bonusBand,summaryRevealPlan} from '../src/child/finale/engine.mjs';
const qs=Array.from({length:10},(_,i)=>({id:String(i),choices:['a','b','c','d'].map(id=>({id,text:id})),correctChoiceId:'b'}));
test('approved scoring: bonus only, max 400 per question, zero for wrong',()=>{
 assert.equal(quizPoints(true,0),400);assert.equal(quizPoints(true,5000),350);assert.equal(quizPoints(true,29999),100);assert.equal(quizPoints(true,30000),100);assert.equal(quizPoints(false,0),0);assert.equal(remainingSeconds(90000),0);
});
test('stable orders and shuffled elimination deck, one answer and ack per question',()=>{
 let s=newFinale(qs,()=>.4);assert.ok(validFinale(qs,s));assert.equal(new Set(s.deck).size,qs.length);assert.ok(s.deck.every((v,i)=>i===0||v!==s.deck[i-1]));assert.equal(answerFinale(qs,s,'b',0),s);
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

import {handPlacement,handGrab,pawGrab} from '../src/child/finale/eliminations/hand-grab.mjs';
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

import {registry,createEliminationHost} from '../src/child/finale/eliminations/host.mjs';
import {CRT_FRAMES,CRT_MS,remotePlacement,vacuumPlacement,eraseClip,pencilPlan,snackPlan,suctionPlan} from '../src/child/finale/eliminations/novelty.mjs';

test('all eleven effects appear in a shuffled deck; old three-effect saves still validate',()=>{
 assert.equal(ELIMINATIONS.length,11);assert.deepEqual(Object.keys(registry),ELIMINATIONS);
 const long=newFinale([...qs,...qs,...qs],()=>.4);
 assert.equal(new Set(long.deck.slice(0,11)).size,11);
 assert.ok(long.deck.every((id,i)=>i===0||id!==long.deck[i-1]));
 const old={...newFinale(qs),deck:qs.map((_,i)=>['hand-grab','bomb-drop','sword-slice'][i%3])};
 assert.ok(validFinale(qs,old));assert.equal(validFinale(qs,{...old,deck:qs.map(()=> 'unknown')}),false);
 for(const type of ELIMINATIONS)for(const correctChoiceId of ['a','b','c','d']){
  const wrong=wrongOrder({correctChoiceId},['a','b','c','d'],()=>.3,type);
  assert.equal(wrong.length,3);assert.equal(new Set(wrong).size,3);assert.ok(!wrong.includes(correctChoiceId));
  if(type==='paw-grab')assert.equal(wrong.at(-1),correctChoiceId==='d'?'c':'d');
 }
});
test('geometry and source CRT timing scale to phone and tablet',()=>{
 for(const [width,height] of [[390,844],[1024,1366]]){
  const r={x:width*.05,y:height*.65,w:width*.9,h:height*.12};
  const remote=remotePlacement(r,height,width);
  assert.ok(Math.abs(remote.y-remote.h/2-(r.y+r.h/2))<1e-8);assert.ok(Math.abs(remote.y+remote.h/2-height)<1e-8);assert.equal(remote.x,width/2);
  const vacuum=vacuumPlacement(r,width);assert.equal(vacuum.w,r.h*1.49);assert.ok(Math.abs(vacuum.y+vacuum.h/2-vacuum.bottom)<1e-8);
  assert.equal(eraseClip(r,r.x,r.y,1,false),'polygon(0% 0,100% 0,100% 100%,0% 100%)');
  assert.equal(eraseClip(r,r.x+r.w,r.y,-1,false),'polygon(0 0,100% 0,100% 100%,0 100%)');
  assert.notEqual(eraseClip(r,r.x+r.w/2,r.y,1,true),eraseClip(r,r.x+r.w/2,r.y,1,false));
 }
 assert.equal(CRT_MS,500);assert.deepEqual(CRT_FRAMES.map(f=>f.offset),[0,.25,.48,.52,1]);assert.equal(CRT_FRAMES[1].transform,'scale(1,.52)');assert.equal(CRT_FRAMES[1].opacity,1);assert.equal(CRT_FRAMES[2].transform,'scale(1,.075)');assert.equal(CRT_FRAMES[2].opacity,1);assert.equal(CRT_FRAMES.at(-1).opacity,0);
});
test('cat paw reuses hand geometry and variant selection',async()=>{
 for(let i=0;i<3;i++){const {ctx,card,calls}=fixtureContext();ctx.sprite=name=>{calls.push(['sprite',name]);return {id:name,style:{},remove(){}}};await pawGrab(ctx,card,i);assert.deepEqual(calls[0],['sprite','paw-grab-'+(i%2?'dark':'light')+'.png']);assert.ok(calls.some(c=>c[0]==='hide'))}
});

// Deterministic WAAPI/DOM harness exercises the same production host lifecycle,
// including group entry/exit, z-layered vacuum copies, and no-layout-reflow hiding.
async function withHost(run,{automatic=true,width=390,height=844}={}){
 const previous={document:globalThis.document,getComputedStyle:globalThis.getComputedStyle};
 const records=[],motions=[];
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.classes=new Set();this.classList={add:c=>this.classes.add(c),contains:c=>this.classes.has(c),remove:c=>this.classes.delete(c)}}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null}}
  replaceChildren(){for(const n of [...this.children])n.remove()}
  get firstElementChild(){return this.children[0]}
  setAttribute(k,v){this.attrs[k]=v}
  cloneNode(){return new Node(this.tag)}
  getBoundingClientRect(){return this.bounds}
  animate(frames,options){
   let resolve,reject;const finished=new Promise((a,b)=>{resolve=a;reject=b});
   const motion={node:this,frames,options,finished,paused:false,settled:false,selectedAtStart:slots.map(n=>n.classes.has('selected')),ownSelectionAtStart:this.classes.has('selected'),
    pause(){this.paused=true},play(){this.paused=false;if(automatic)this.finish()},
    finish(){if(!this.settled){this.settled=true;resolve()}},
    cancel(){this.cancelled=true;if(!this.settled){this.settled=true;reject(Error('canceled'))}}
   };motions.push(motion);if(automatic)queueMicrotask(()=>{if(!motion.paused)motion.finish()});return motion;
  }
 }
 globalThis.document={createElement:tag=>{const n=new Node(tag);records.push(n);return n}};
 globalThis.getComputedStyle=()=>({backgroundColor:'#f00',color:'#fff',borderRadius:'16px'});
 const root=new Node('main');Object.assign(root,{clientWidth:width,clientHeight:height,bounds:{left:0,top:0,width,height}});
 const slots=Array.from({length:4},(_,i)=>{const n=new Node('button');n.bounds={left:.05*width,top:(.28+i*.16)*height,width:.9*width,height:.12*height};n.append(new Node('span'));root.append(n);return n});
 const host=createEliminationHost(root),layer=root.children.at(-1);
 try{await run({host,layer,slots,records,motions,root})}finally{host.destroy();for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value}}
}
test('every forced effect removes exactly the wrong cards and cleans its sprites; TV/vacuum enter once',async()=>{
 for(const [width,height] of [[390,844],[1024,1366]])for(const effect of ELIMINATIONS)await withHost(async({host,layer,slots,records,motions})=>{
  const correct=slots[2],wrong=[slots[3],slots[0],slots[1]];
  assert.equal(await host.run(effect,wrong,correct,{slots}),true,effect);
  assert.equal(layer.children.length,0,effect);assert.equal(correct.style.visibility,undefined,effect);
  assert.ok(correct.classes.has('finale-survivor'));assert.ok(wrong.every(n=>n.style.visibility==='hidden'));
  const images=records.filter(n=>n.tag==='img').map(n=>n.src.split('/').at(-1));
  if(effect==='tv-remote'){assert.deepEqual(images,['tv-remote.png']);const collapses=motions.filter(m=>m.frames===CRT_FRAMES);assert.equal(collapses.length,3);assert.ok(collapses.every(m=>m.node.className==='finale-card finale-card-copy'&&m.options.duration===500));assert.equal(records.filter(n=>n.className==='finale-crt-line').length,3);const remote=records.find(n=>n.src?.endsWith('/tv-remote.png'));const otherLayers=records.filter(n=>n!==remote&&n.style.zIndex);assert.ok(otherLayers.every(n=>Number(remote.style.zIndex)>Number(n.style.zIndex)))}
  if(effect==='vacuum'){assert.deepEqual(images,['vacuum-back.png','vacuum-front.png']);assert.equal(records.filter(n=>n.className==='finale-card finale-card-copy').length,3)}
  if(effect==='cars')assert.equal(images.filter(n=>n==='tire.png').length,6);
  if(effect==='boxing')assert.equal(records.filter(n=>n.className==='finale-square').length,66);
 },{width,height});
});
test('quick reveal skips every sprite and retains survivor',async()=>{
 for(const effect of ELIMINATIONS)await withHost(async({host,slots,records,layer})=>{
  assert.equal(await host.run(effect,slots.slice(1),slots[0],{slots,quick:true}),true);assert.equal(records.filter(n=>n.tag==='img').length,0);assert.equal(slots[0].style.visibility,undefined);assert.equal(layer.children.length,0);
 });
});
test('host pauses a shared prop for overlapping reasons and destroys an in-flight elimination',async()=>{
 await withHost(async({host,slots,layer,motions,root})=>{
  const running=host.run('tv-remote',slots.slice(1),slots[0],{slots});
  motions[0].finish();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(layer.children.length,1);const entering=motions.at(-1);
  host.setPaused('modal',true);host.setPaused('hidden',true);assert.equal(entering.paused,true);host.setPaused('modal',false);assert.equal(entering.paused,true);
  host.setPaused('hidden',false);assert.equal(entering.paused,false);
  host.destroy();assert.equal(await running,false);assert.equal(entering.cancelled,true);assert.ok(!root.children.includes(layer));assert.equal(slots[0].style.visibility,undefined);
 },{automatic:false});
});

test('pencil keeps constant horizontal velocity, zigzags until full tilted sprite is offscreen, and never unerases',()=>{
 for(const [width,height] of [[390,844],[1024,1366]])for(const sign of [1,-1]){
  const r={x:width*.05,y:height*.55,w:width*.9,h:height*.12},p=pencilPlan(r,width,sign);
  assert.ok(p.trail>p.h*.5);
  if(sign===1){assert.ok(p.from+p.lead<0);assert.ok(p.to-p.trail>width)}
  else{assert.ok(p.from-p.lead>width);assert.ok(p.to+p.trail<0)}
  for(let i=1;i<p.points.length;i++){
   const a=p.points[i-1],b=p.points[i];assert.ok(Math.abs(Math.abs(b.x-a.x)/((b.offset-a.offset)*p.duration)-p.speed)<1e-8);
   assert.ok(Math.abs(Math.abs(b.y-a.y)-r.h)<1e-8);
  }
  assert.equal(p.maskFrames[0].offset,0);assert.equal(p.maskFrames.at(-1).offset,1);
  const edges=f=>f.clipPath.match(/-?[\d.]+(?:e[+-]?\d+)?%/g).map(parseFloat);
  for(let i=1;i<p.maskFrames.length;i++){
   const a=edges(p.maskFrames[i-1]),b=edges(p.maskFrames[i]);
   assert.ok(b.every((v,j)=>sign===1?v>=a[j]-1e-8:v<=a[j]+1e-8));
  }
  assert.ok(p.spriteFrames.length>4);
 }
});
test('vacuum uses the former bottom-slot average speed for all slots, including when bottom is correct',()=>{
 for(const [width,height] of [[390,844],[1024,1366]]){
  const slots=Array.from({length:4},(_,i)=>({x:width*.05,y:(.28+i*.16)*height,w:width*.9,h:height*.12})),p=vacuumPlacement(slots[0],width);
  const speed=suctionPlan(slots[3],p,1).distance/650,plans=slots.map(r=>suctionPlan(r,p,speed));
  assert.ok(Math.abs(plans[3].duration-650)<1e-8);
  for(let i=0;i<4;i++){
   const plan=plans[i];assert.ok(Math.abs(plan.distance/plan.duration-speed)<1e-8);
   if(i)assert.ok(plan.duration>plans[i-1].duration);
   const second=p.h/3;assert.ok(Math.abs(second/(plan.duration*(1-plan.frames[1].offset))-speed)<1e-8);
  }
 }
});
test('Snack Man mouth and clip use the same continuous travel time in both directions',()=>{
 for(const width of [390,1024])for(const sign of [1,-1]){
  const r={x:width*.05,y:220,w:width*.9,h:90},p=snackPlan(r,width,sign);
  assert.ok(Math.abs(p.h-r.h*1.15)<1e-8);assert.ok(Math.abs(Math.abs(p.end-p.start)/p.duration-r.w/630)<1e-8);
  for(const [frame,edge] of [[p.maskFrames[1],sign===1?r.x:r.x+r.w],[p.maskFrames[2],sign===1?r.x+r.w:r.x]]){
   assert.ok(Math.abs(p.start+(p.end-p.start)*frame.offset+sign*p.mouth-edge)<1e-8);
  }
  assert.ok(p.maskFrames.every((f,i)=>i===0||f.offset>=p.maskFrames[i-1].offset));
  for(const b of p.bursts)assert.ok(Math.abs(p.start+(p.end-p.start)*b.delay/p.duration+sign*p.mouth-b.x)<1e-8);
 }
});
test('Snack Man uses a single linear mask and travel, visible colored delayed foreground crumbs; boxing holds before withdrawal',async()=>{
 await withHost(async({host,slots,records,motions})=>{
  assert.equal(await host.run('snackman',slots.slice(1),slots[0],{slots}),true);
  const sprites=motions.filter(m=>m.node.src?.endsWith('/snackman.gif')),masks=motions.filter(m=>m.frames[0].clipPath);
  assert.equal(sprites.length,3);assert.equal(masks.length,3);
  assert.ok(sprites.every((m,i)=>m.options.duration===masks[i].options.duration&&m.options.easing==='linear'&&masks[i].options.easing==='linear'));
  const crumbs=records.filter(n=>n.className==='finale-square');
  assert.equal(crumbs.length,120);assert.ok(crumbs.every(n=>n.style.zIndex==='5'&&n.style.background==='#f00'));
  const crumbMotions=motions.filter(m=>crumbs.includes(m.node));
  assert.ok(crumbMotions.every(m=>m.options.duration===280&&m.options.delay>0&&m.frames[0].opacity===0&&m.frames[2].opacity===1));
 });
 await withHost(async({host,slots,motions})=>{
  assert.equal(await host.run('boxing',slots.slice(1),slots[0],{slots}),true);
  const glove=motions.filter(m=>m.node.src?.endsWith('/boxing-glove.png'));
  assert.equal(glove.length,12);
  for(let i=0;i<glove.length;i+=4){
   assert.deepEqual(glove.slice(i,i+4).map(m=>m.options.duration),[360,125,250,400]);
   assert.equal(glove[i+2].frames[0].transform,glove[i+2].frames[1].transform);
   assert.equal(glove[i+2].frames[1].transform,glove[i+3].frames[0].transform);
  }
 });
});

test('vacuum host calibrates ascent against the fourth slot even if that card survives',async()=>{
 await withHost(async({host,slots,motions})=>{
  const r=slots.map(n=>({x:n.bounds.left,y:n.bounds.top,w:n.bounds.width,h:n.bounds.height})),p=vacuumPlacement(r[0],390),speed=suctionPlan(r[3],p,1).distance/650;
  assert.equal(await host.run('vacuum',slots.slice(0,3),slots[3],{slots}),true);
  const travel=motions.filter(m=>m.node.className==='finale-card finale-card-copy');
  assert.equal(travel.length,3);
  for(let i=0;i<3;i++){
   assert.ok(Math.abs(travel[i].options.duration-suctionPlan(r[i],p,speed).duration)<1e-8);
   assert.equal(travel[i].options.easing,'linear');
  }
  assert.equal(slots[3].style.visibility,undefined);
 });
});

test('only the wrong target loses its selection ring at the start of its individual clipping animation',async()=>{
 for(const effect of ['eraser','snackman']){
  await withHost(async({host,slots,motions})=>{
   const selected=slots[1];selected.classList.add('selected');selected.setAttribute('aria-pressed','true');
   assert.equal(await host.run(effect,[slots[0],selected,slots[2]],slots[3],{slots}),true);
   const masks=motions.filter(m=>m.frames[0].clipPath);
   assert.equal(masks.length,3);
   assert.equal(masks[0].selectedAtStart[1],true);
   assert.equal(masks[1].selectedAtStart[1],false);
   assert.ok(masks.every(m=>!m.ownSelectionAtStart));
   assert.equal(selected.style.boxShadow,'none');assert.equal(selected.style.outline,'none');
   assert.equal(selected.attrs['aria-pressed'],'true');
   assert.equal(slots[3].style.outline,undefined);
  });
  await withHost(async({host,slots,motions})=>{
   const correct=slots[3];correct.classList.add('selected');correct.setAttribute('aria-pressed','true');
   assert.equal(await host.run(effect,slots.slice(0,3),correct,{slots}),true);
   assert.ok(motions.filter(m=>m.frames[0].clipPath).every(m=>m.selectedAtStart[3]));
   assert.ok(correct.classes.has('selected'));assert.ok(correct.classes.has('finale-survivor'));
   assert.equal(correct.style.outline,undefined);assert.equal(correct.style.boxShadow,undefined);
  });
 }
});
