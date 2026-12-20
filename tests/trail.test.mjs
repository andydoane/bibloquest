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
