import test from 'node:test';
import assert from 'node:assert/strict';
import {nextFoot,nextStep,createTrailHost,formatTrailTime} from '../src/child/trail/host.mjs';
import {TRAIL_DOTS,validDot,normalizedPoint} from '../src/child/trail/coordinates.mjs';
test('walking alternates, ignores wrong button, stops at exactly fifty',()=>{
 let n=0;for(let i=0;i<50;i++){const side=nextFoot(n);if(n>0)assert.equal(nextStep(n,side==='left'?'right':'left'),n);n=nextStep(n,side);assert.equal(n,i+1)}
 assert.equal(nextStep(n,'either'),50);assert.equal(nextStep(0,'either'),1);
});
test('trail host saves before drawing, aggregates pauses and rejects stale input',()=>{
 let step,finish,continued=0;const calls=[];
 const host=createTrailHost({initial:48,total:50,makeGame:o=>{step=o.step;finish=o.continueTrail;return {start(){},setPaused(){},update:n=>calls.push('draw'+n),destroy(){}}},onStep:n=>calls.push('save'+n),onContinue:()=>continued++});
 host.start();finish();assert.equal(continued,0);host.setPaused('modal',true);host.setPaused('hidden',true);host.setPaused('modal',false);assert.equal(step('left'),false);
 host.setPaused('hidden',false);assert.equal(step('left'),true);assert.equal(step('left'),false);assert.equal(step('right'),true);assert.deepEqual(calls,['save49','draw49','save50','draw50']);assert.equal(step('left'),false);finish();finish();assert.equal(continued,1);host.destroy();finish();assert.equal(continued,1);assert.equal(step('either'),false);
});
test('map segments are independent normalized coordinates',()=>{
 for(const segments of Object.values(TRAIL_DOTS)){assert.equal(segments.length,6);for(const segment of segments){assert.ok(segment.length>0);assert.ok(segment.every(validDot))}}
 assert.deepEqual(normalizedPoint(60,45,{left:10,top:5,width:100,height:80}),[.5,.5]);assert.equal(normalizedPoint(0,0,{left:10,top:10,width:100,height:100}),null);
});

test('either starting foot, active time from first to final press, pause and resume',()=>{
 let now=100,step,finish,continued=0;const times=[];
 const host=createTrailHost({total:4,now:()=>now,makeGame:o=>{step=o.step;finish=o.continueTrail;return {start(){},setPaused(){},update(){},destroy(){}}},onStep:(n,t)=>times.push([n,t]),onTiming:(n,t)=>times.push([n,t]),onContinue:()=>continued++});
 host.start();now=500;assert.equal(step('right'),true);assert.deepEqual(times[0],[1,{firstFoot:'right',elapsedMs:0}]);
 now=620;assert.equal(step('right'),false);assert.equal(step('left'),true);
 now=700;host.setPaused('modal',true);host.setPaused('hidden',true);assert.deepEqual(times.at(-1),[2,{firstFoot:'right',elapsedMs:200}]);
 now=1000;host.setPaused('modal',false);assert.equal(step('right'),false);
 now=2000;host.setPaused('hidden',false);now=2100;assert.equal(step('right'),true);now=2200;assert.equal(step('left'),true);
 assert.deepEqual(times.at(-1),[4,{firstFoot:'right',elapsedMs:400}]);assert.equal(formatTrailTime(400),'0.40 s');now=9000;finish();host.destroy();assert.equal(continued,1);assert.equal(times.at(-1)[1].elapsedMs,400);
});
test('legacy untimed partial run never invents a complete duration',()=>{
 let step,received;const host=createTrailHost({initial:49,makeGame:o=>{step=o.step;return {start(){},setPaused(){},update(){},destroy(){}}},onStep:(n,t)=>received=t,onContinue(){}});
 host.start();step('right');assert.equal(received.elapsedMs,null);assert.equal(formatTrailTime(null),'Time unavailable');host.destroy();
});

import {TRAILS} from '../src/child/layout.mjs';
import {newTrailDraft,trailDraftEditor,createTrailDesigner} from '../src/child/trail/designer.mjs';
import {mapScene,createProgressMap} from '../src/child/trail/progress-map.mjs';
import {createFootsteps} from '../src/child/trail/footsteps/game.mjs';

test('calibration drafts preserve defaults, isolate variants and segments, undo edits in order',()=>{
 const draft=newTrailDraft(),phone=trailDraftEditor(draft,'phone',6),tablet=trailDraftEditor(draft,'tablet',6);
 assert.deepEqual(draft.phone.points,TRAILS.phone.points);
 assert.deepEqual(draft.tablet.segments,TRAIL_DOTS.tablet);
 const baseline=phone.export(),other=tablet.export(),old=phone.point('dots',0);
 assert.equal(phone.move('checkpoint',0,[.1234,.4567]),true);
 assert.deepEqual(phone.point('checkpoint',0),[.123,.457]);
 assert.equal(phone.move('dots',0,[.2,.3]),true);
 assert.deepEqual(phone.data.segments[5].slice(1),TRAIL_DOTS.phone[5].slice(1));
 assert.equal(phone.add([1,0]),true);
 assert.equal(phone.delete(0),true);
 assert.deepEqual(phone.point('dots',0),TRAIL_DOTS.phone[5][1]);
 assert.equal(phone.move('dots',0,[-.1,.4]),false);
 assert.equal(phone.add([NaN,.4]),false);
 assert.equal(phone.clear(),true);
 assert.deepEqual(phone.data.segments[5],[]);
 assert.equal(phone.undo(),true);
 assert.deepEqual(phone.data.segments[5].at(-1),[1,0]);
 assert.equal(phone.undo(),true);
 assert.deepEqual(phone.point('dots',0),[.2,.3]);
 assert.equal(phone.undo(),true);
 assert.equal(phone.undo(),true);
 assert.deepEqual(phone.point('dots',0),old);
 assert.equal(trailDraftEditor(draft,'phone',6).undo(),true);
 assert.equal(phone.export(),baseline);
 assert.equal(phone.canUndo(),false);
 assert.equal(phone.reset(),false);
 phone.move('checkpoint',0,[.4,.4]);phone.clear();
 const modified=phone.export();
 assert.equal(phone.reset(),true);assert.equal(phone.export(),baseline);
 assert.equal(phone.undo(),true);assert.equal(phone.export(),modified);
 assert.equal(tablet.export(),other);
 assert.deepEqual(draft.phone.segments.slice(0,5),TRAIL_DOTS.phone.slice(0,5));
 const parsed=JSON.parse(phone.export());assert.equal(parsed.variant,'phone');
 assert.equal(parsed.points.length,6);assert.equal(parsed.segments.length,6);
 assert.ok(parsed.points.every(validDot));assert.ok(parsed.segments.flat().every(validDot));
 assert.deepEqual(TRAILS.phone.points[5],[.64,.17]);
 assert.deepEqual(newTrailDraft().phone.segments,TRAIL_DOTS.phone);
});

function fakeTrailDom(t){
 class Node{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={setProperty(){}};this.dataset={};this.listeners={};this.className='';
   this.classList={toggle:(n,active)=>active?this.classList.add(n):this.classList.remove(n),contains:n=>this.className.split(' ').includes(n),add:n=>{if(!this.classList.contains(n))this.className+=' '+n},remove:n=>{this.className=this.className.split(' ').filter(c=>c!==n).join(' ')}}}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  prepend(n){n.parent=this;this.children.unshift(n)}
  setPointerCapture(){}
  getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}
  closest(selector){return selector==='[data-edit-index]'?this.dataset.editIndex!==undefined?this:this.parent?.closest(selector):null}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null}
  replaceChildren(...nodes){this.children=[];this.append(...nodes)}
  setAttribute(){}
  addEventListener(name,fn){this.listeners[name]=fn}
  removeEventListener(){}
  contains(n){return n===this||this.children.some(c=>c.contains(n))}
  get firstElementChild(){return this.children[0]}
  find(cls){return this.children.flatMap(n=>[...(n.classList.contains(cls)?[n]:[]),...n.find(cls)])}
 }
 const oldDoc=globalThis.document,oldMatch=globalThis.matchMedia;
 const motion={matches:false,addEventListener(name,fn){this.change=fn},removeEventListener(){this.change=null}};
 globalThis.document={createElement:tag=>new Node(tag)};globalThis.matchMedia=()=>motion;
 t.after(()=>{globalThis.document=oldDoc;globalThis.matchMedia=oldMatch});
 return {root:new Node(),motion,Node};
}
test('map renderer and preview use draft checkpoint/chest and ordered dot centers without changing runtime defaults',t=>{
 const {motion}=fakeTrailDom(t);motion.matches=true;
 const draft=newTrailDraft(),editor=trailDraftEditor(draft,'tablet',6);
 editor.move('checkpoint',0,[.25,.5]);editor.clear();editor.add([.2,.3]);editor.add([.4,.5]);
 const scene=mapScene('tablet',editor.data.segments,editor.data.points);
 assert.equal(scene.markers[5].style.left,'25%');assert.equal(scene.markers[5].style.top,'50%');
 assert.deepEqual(scene.dots[5].map(n=>n.style.left),['20%','40%']);
 assert.equal(mapScene('tablet').markers[5].style.left,'62%');
 const preview=createProgressMap({variant:'tablet',previous:5,reached:6,animate:true,...editor.data});
 preview.start();assert.equal(preview.scene.find('chest')[0].style.left,'25%');
 assert.equal(preview.scene.find('trail-dot').filter(n=>!n.hidden).length,editor.data.segments[5].length);
 preview.destroy();
});
test('progress map displays only the current segment on every day and layout',t=>{
 const {motion}=fakeTrailDom(t);
 for(const variant of ['phone','tablet']){
  for(const reduced of [false,true]){
   motion.matches=reduced;
   for(let reached=0;reached<=6;reached++){
    let done=0;
    const view=createProgressMap({variant,previous:reduced?Math.max(0,reached-1):reached,reached,animate:reduced,onDone:()=>done++});
    view.start();
    const visible=view.scene.find('trail-dot').filter(n=>!n.hidden);
    const expected=TRAIL_DOTS[variant][reached-1]??[];
    assert.deepEqual(visible.map(n=>[n.style.left,n.style.top]),expected.map(([x,y])=>[x*100+'%',y*100+'%']));
    const markers=view.scene.find('trail-marker');
    assert.equal(markers.length,6);
    assert.equal(markers[5].classList.contains('reached'),reached===6);
    assert.equal(done,1);
    view.start();assert.equal(done,1);
    view.destroy();
   }
  }
 }
});
test('animated progress map starts without earlier dots',t=>{
 const {motion}=fakeTrailDom(t);motion.matches=false;
 for(const variant of ['phone','tablet']){
  const view=createProgressMap({variant,previous:3,reached:4,animate:true});
  assert.equal(view.scene.find('trail-dot').filter(n=>!n.hidden).length,0);
  view.destroy();
 }
});
test('accepted new prints spawn centered bounded dirt particles; restore, wrong press, pause and teardown do not',t=>{
 const {root,motion,Node}=fakeTrailDom(t);
 let step;const host=createTrailHost({initial:20,total:50,firstFoot:'left',elapsedMs:100,makeGame:o=>{step=o.step;return createFootsteps({...o,root,makeActionSlot:()=>({node:new Node(),update(){},setBusy(){}})})},onStep(){},onContinue(){}});
 host.start();
 const world=root.find('footsteps-world')[0],bursts=()=>world.find('effect-dirt');
 assert.equal(world.find('footsteps-print').length,20);assert.equal(bursts().length,0);
 assert.equal(step('right'),false);assert.equal(bursts().length,0);
 assert.equal(step('left'),true);assert.equal(bursts().length,1);
 const print=world.find('footsteps-print').at(-1),burst=bursts()[0];
 assert.equal(burst.style.left,print.style.left);assert.equal(burst.style.top,print.style.top);assert.ok(parseFloat(burst.style.top)<0);
 assert.equal(burst.children.length,5);
 burst.listeners.animationend({target:burst});assert.equal(bursts().length,0);
 for(let i=0;i<8;i++)assert.equal(step('either'),true);
 assert.equal(bursts().length,4);assert.equal(world.find('shared-spark').length,20);
 host.setPaused('modal',true);assert.equal(bursts().length,0);assert.equal(step('either'),false);
 host.setPaused('modal',false);step('either');assert.equal(bursts().length,1);
 motion.matches=true;motion.change();assert.equal(bursts().length,0);step('either');assert.equal(bursts().length,0);
 motion.matches=false;step('either');assert.equal(bursts().length,1);
 host.destroy();assert.equal(bursts().length,0);assert.equal(root.children.length,0);
 assert.equal(step('either'),false);
});

test('designer pointer tap, drag and cancel edit only the selected draft, preserving dot order',t=>{
 const {root}=fakeTrailDom(t),draft=newTrailDraft();
 const view=createTrailDesigner({root,variant:'phone',day:1,draft});
 const scene=()=>root.find('designer-scene')[0];
 const event=(target,x,y)=>({target,clientX:x,clientY:y,pointerId:1,isPrimary:true,button:0,preventDefault(){}});
 let m=scene(),count=draft.phone.segments[0].length;
 m.listeners.pointerdown(event(m,20,30));m.listeners.pointerup(event(m,20,30));
 assert.equal(draft.phone.segments[0].length,count+1);
 assert.deepEqual(draft.phone.segments[0].at(-1),[.2,.3]);
 m=scene();let dot=m.find('designer-dot')[0],original=draft.phone.segments[0][0];
 const startX=original[0]*100,startY=original[1]*100;
 const targetX=52,targetY=88.5;
 const expected=[.52,.885];
 m.listeners.pointerdown(event(dot,startX,startY));m.listeners.pointermove(event(dot,targetX,targetY));m.listeners.pointerup(event(dot,targetX,targetY));
 assert.deepEqual(draft.phone.segments[0][0],expected);assert.equal(draft.phone.segments[0].length,count+1);
 m=scene();dot=m.find('designer-dot')[0];m.listeners.pointerdown(event(dot,targetX,targetY));m.listeners.pointermove(event(dot,80,90));m.listeners.pointercancel(event(dot,80,90));
 assert.deepEqual(draft.phone.segments[0][0],expected);assert.deepEqual(TRAIL_DOTS.phone[0][0],original);
 view.destroy();assert.equal(root.children.length,0);
});

import {createTimedTrailHost} from '../src/child/trail/host.mjs';
import {trailSchedule} from '../src/child/trail/schedule.mjs';
import {TRAIL_GAMES,gameById,newTrailSchedule} from '../src/child/trail/registry.mjs';
import {JUMP_CONFIG,jumpConfig} from '../src/child/trail/trail-jump/config.mjs';
import {createJumpEngine} from '../src/child/trail/trail-jump/engine.mjs';
import {createTrailJump} from '../src/child/trail/trail-jump/game.mjs';

test('registry shuffle exhausts every bag before repeating and avoids consecutive repeats',()=>{
 for(let n=1;n<=8;n++){
  const ids=Array.from({length:n},(_,i)=>'game-'+i);
  for(const random of [()=>0,()=>.99999,()=>.5,Math.random]){
   const schedule=trailSchedule(ids,random);
   assert.equal(schedule.length,6);
   for(let i=0;i<6;i+=n)assert.equal(new Set(schedule.slice(i,i+n)).size,Math.min(n,6-i));
   if(n>1)assert.ok(schedule.every((id,i)=>i===0||id!==schedule[i-1]));
  }
 }
 assert.equal(TRAIL_GAMES.length,2);
 assert.deepEqual(new Set(newTrailSchedule()),new Set(TRAIL_GAMES.map(g=>g.id)));
 assert.throws(()=>trailSchedule([]));assert.throws(()=>trailSchedule(['a','a']));
});

test('timed trail host throttles writes, flushes pause/exit, and saves completion before Continue',()=>{
 const calls=[];let api;
 const host=createTimedTrailHost({total:1000,saveIntervalMs:250,makeGame:o=>{api=o;return {start(){},setPaused(){},destroy(){calls.push('destroy')}}},onProgress:n=>calls.push(n),onContinue:()=>calls.push('continue')});
 assert.equal(api.report(100),false);host.start();
 api.report(100);assert.deepEqual(calls,[]);api.report(250);assert.deepEqual(calls,[250]);
 api.report(300);host.setPaused('modal',true);host.setPaused('hidden',true);assert.deepEqual(calls,[250,300]);
 host.setPaused('modal',false);assert.equal(api.report(1000),false);host.setPaused('hidden',false);
 assert.equal(api.report(299),false);assert.equal(api.report(1001),false);
 api.continueTrail();api.report(1000);api.continueTrail();api.continueTrail();host.destroy();assert.deepEqual(calls,[250,300,1000,'continue','destroy']);assert.equal(api.report(1000),false);
 let other;const h=createTimedTrailHost({total:1000,makeGame:o=>{other=o;return {start(){},setPaused(){},destroy(){}}},onProgress:n=>calls.push(n),onContinue(){}});
 h.start();other.report(44);h.destroy();assert.equal(calls.at(-1),44);
});

test('walking moves continuously, alternates, and timed progress is frame-rate independent',()=>{
 for(const frame of [8,16,33,100]){
  const land=[];const e=createJumpEngine({config:{goalMs:1000,openingSafeMs:9000},onLand:(kind,side)=>land.push([kind,side])});
  const before=e.snapshot();e.advance(100);const after=e.snapshot();
  assert.ok(after.shoes[0].y>before.shoes[0].y);assert.ok(after.shoes[1].y<before.shoes[1].y);assert.ok(after.shoes[1].scale>1);
  for(let t=100;t<1000;t+=frame)e.advance(Math.min(frame,1000-t));
  assert.equal(e.snapshot().phase,'complete');assert.equal(e.snapshot().progress,1000);
  assert.ok(Math.abs(e.snapshot().distance-JUMP_CONFIG.scrollPerSecond)<1e-9);
  assert.deepEqual(land.map(l=>l[1]),[1,0,1,0]);
 }
 assert.throws(()=>jumpConfig({jumpMs:10}));
});

test('a well-timed jump clears a pit, early/late jumps fall, fall follows pit and recovery pauses progress',()=>{
 const make=()=>createJumpEngine({random:()=>0,config:{openingSafeMs:1}});
 const advanceUntil=(e,predicate)=>{for(let i=0;i<10000;i+=8){if(predicate(e.snapshot()))return;e.advance(8)}assert.fail('condition not reached')};
 const e=make();advanceUntil(e,s=>s.pits[0]?.y>=.44);
 assert.ok(e.jump());assert.equal(e.jump(),false);e.advance(350);
 let s=e.snapshot();assert.equal(s.phase,'jump');assert.ok(Math.abs(s.shoes[0].y-s.shoes[1].y)<1e-9);assert.ok(s.shoes[0].scale>1.3);
 e.advance(350);assert.equal(e.snapshot().phase,'walk');
 for(const early of [true,false]){
  const f=make();if(early)f.jump();advanceUntil(f,s=>s.phase==='fall');
  const start=f.snapshot(),progress=start.progress;assert.equal(f.jump(),false);
  f.advance(200);const later=f.snapshot();assert.equal(later.progress,progress);assert.ok(later.shoes[0].scale<start.shoes[0].scale);assert.ok(later.pits[0].y>start.pits[0].y);
  f.advance(550);assert.equal(f.snapshot().phase,'respawn');assert.ok(f.snapshot().pits.every(p=>p.y>JUMP_CONFIG.playerY+JUMP_CONFIG.pitHeight/2));assert.equal(f.snapshot().progress,progress);assert.equal(f.jump(),false);
  f.advance(150);assert.equal(f.snapshot().visible,false);f.advance(850);
  assert.equal(f.snapshot().phase,'walk');assert.equal(f.snapshot().progress,progress);f.advance(8);assert.ok(f.snapshot().progress>progress);
 }
});

test('jump at goal requires safe landing, pit variations do not repeat, progress can resume safely',()=>{
 const e=createJumpEngine({initial:29990,config:{openingSafeMs:5000}});e.jump();e.advance(100);
 assert.equal(e.snapshot().phase,'jump');assert.equal(e.snapshot().progress,29999);e.advance(600);assert.equal(e.snapshot().phase,'complete');
 const f=createJumpEngine({random:()=>0,config:{goalMs:60000,openingSafeMs:1}});
 const arts=new Map();
 for(let i=0;i<1600;i++){
  const s=f.snapshot();if(s.phase==='walk'&&s.pits.some(p=>p.y>=.44&&p.y<.49))f.jump();
  for(const p of s.pits)arts.set(p.id,p.art);f.advance(16);
 }
 const values=[...arts.values()];assert.ok(values.length>=5);assert.ok(values.every((v,i)=>i===0||v!==values[i-1]));
 const resumed=createJumpEngine({initial:f.snapshot().progress});assert.equal(resumed.snapshot().progress,f.snapshot().progress);assert.equal(resumed.snapshot().pits.length,0);assert.equal(resumed.snapshot().phase,'walk');
});

test('Trail Jump renderer schedules only active frames, ignores duplicate pointer click, renders two shoes and exposes final key',t=>{
 const {root,motion,Node}=fakeTrailDom(t);motion.matches=true;
 let game,serial=0,now=0,continued=0;const frames=new Map(),saved=[];
 const host=createTimedTrailHost({total:600,makeGame:o=>(game=createTrailJump({...o,root,destination:'key',config:{openingSafeMs:9000},requestFrame:fn=>{frames.set(++serial,fn);return serial},cancelFrame:id=>frames.delete(id),makeActionSlot:()=>({node:new Node(),update(){},setBusy(){}})})),onProgress:n=>saved.push(n),onContinue:()=>continued++});
 const frame=dt=>{now+=dt;const [id,fn]=[...frames][0];frames.delete(id);fn(now)};
 host.start();assert.equal(root.find('trail-jump-shoe').length,2);frame(1);frame(100);
 const tap=root.find('trail-jump-input')[0];tap.listeners.pointerdown({button:0,isPrimary:true,preventDefault(){}});tap.listeners.click({detail:1,pointerType:'touch'});
 assert.equal(root.find('trail-jump-overlay')[0].classList.contains('trail-jump-overlay-gone'),true);
 host.setPaused('modal',true);assert.equal(frames.size,0);assert.deepEqual(saved,[100]);
 host.setPaused('hidden',true);host.setPaused('modal',false);assert.equal(frames.size,0);
 host.setPaused('hidden',false);frame(10000);
 for(let i=0;i<7;i++)frame(100);
 assert.equal(host.count,600);assert.equal(saved.at(-1),600);
 const key=root.find('trail-jump-goal')[0];assert.equal(key.hidden,false);assert.equal(key.disabled,false);
 key.listeners.click();key.listeners.click();assert.equal(continued,1);host.destroy();assert.equal(frames.size,0);assert.equal(root.children.length,0);
});
