import test from 'node:test';
import assert from 'node:assert/strict';
import {KEY_ALIGNMENT,keyPath,swoopPoints} from '../src/child/treasure/geometry.mjs';

test('owner SVG alignment is exact at different screen sizes, insertion is horizontal and mask-aligned',()=>{
 for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768]]){
  const cw=Math.min(w*.58,h*.48),ch=cw*853/1066;
  const scene={left:220,top:40,width:w,height:h},chest={left:scene.left+(w-cw)/2,top:scene.top+h*.43-ch/2,width:cw,height:ch};
  const kw=cw*KEY_ALIGNMENT.width,kh=cw*KEY_ALIGNMENT.width*576/1283;
  const key={left:scene.left+(w-kw)/2,top:scene.top+h*.8-kh/2,width:kw,height:kh};
  const p=keyPath(scene,chest,key);
  assert.ok(Math.abs((p.inserted.x-kw/2-(chest.left-scene.left))/cw-KEY_ALIGNMENT.x)<1e-8);
  assert.ok(Math.abs((p.inserted.y-kh/2-(chest.top-scene.top))/ch-KEY_ALIGNMENT.y)<.001);
  assert.equal(p.approach.y,p.inserted.y);assert.ok(p.approach.x>p.inserted.x);
  assert.ok(p.loop.x+kw/2<=w);assert.ok(p.start.y>p.loop.y&&p.loop.y>p.approach.y);
  const points=swoopPoints(p);assert.equal(points[0].x,p.start.x);assert.equal(points.at(-1).x,p.approach.x);assert.equal(points.at(-1).y,p.approach.y);assert.ok(Math.abs(points.at(-1).rotation)<1e-8);assert.ok(points.every((point,i)=>i===0||point.y<=points[i-1].y));
 }
});

import {createTreasureView} from '../src/child/treasure/view.mjs';

// Minimal deterministic DOM and animation doubles: lifecycle/award ordering,
// not a substitute for real browser geometry or Web Animations rendering.
function fakeScene(t,reduced=false){
 const animations=[],events=[];
 class Node{
  constructor(){this.children=[];this.style={setProperty(){}};this.dataset={};this.listeners={};this.classList={add:name=>{this.className=(this.className??'')+' '+name},remove:name=>{this.className=(this.className??'').split(' ').filter(n=>n!==name).join(' ')}}}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null}
  setAttribute(){}
  addEventListener(name,fn){this.listeners[name]=fn}
  removeEventListener(){}
  click(){if(!this.disabled)return this.listeners.click?.()}
  get firstElementChild(){return this.children[0]}
  querySelector(cls){for(const n of this.children){if(n.className?.split(' ').includes(cls.slice(1)))return n;const found=n.querySelector(cls);if(found)return found}return null}
  contains(n){return n===this||this.children.some(c=>c.contains(n))}
  getBoundingClientRect(){
   if(this.className==='treasure-discovery-scene')return {left:0,top:0,width:390,height:844};
   if(this.className==='discovery-chest-back')return {left:82,top:273,width:226,height:181};
   return {left:143,top:650,width:103,height:46};
  }
  animate(frames,options){
   events.push('animate');let resolve;const a={frames,options,playState:'running',finished:new Promise(r=>resolve=r),pause(){this.playState='paused'},play(){this.playState='running'},cancel(){this.playState='idle';resolve()},finish(){this.playState='finished';resolve()}};animations.push(a);return a;
  }
 }
 const priorDocument=globalThis.document,priorMatch=globalThis.matchMedia;
 globalThis.document={createElement:()=>new Node()};globalThis.matchMedia=()=>({matches:reduced,addEventListener(){},removeEventListener(){}});
 t.after(()=>{globalThis.document=priorDocument;globalThis.matchMedia=priorMatch});
 const root=new Node(),ui={footer(label,fn){const n=new Node();n.className='pill';n.addEventListener('click',fn);return n}};
 const view=createTreasureView({root,ui,storyId:'ot55',treasure:{name:"David's Sling"},onAward:()=>{events.push('award');return true},onFinish:()=>events.push('finish')});
 return {root,view,events,animations};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('unlock saves before motion, locks repeated input, pauses and reveals once',async t=>{
 const {root,view,events,animations}=fakeScene(t);const key=root.querySelector('.discovery-key');
 view.setPaused('modal',true);key.click();assert.deepEqual(events,[]);view.setPaused('modal',false);
 key.click();key.click();assert.deepEqual(events,['award','animate']);
 view.setPaused('hidden',true);view.setPaused('modal',true);assert.equal(animations[0].playState,'paused');
 view.setPaused('hidden',false);assert.equal(animations[0].playState,'paused');view.setPaused('modal',false);assert.equal(animations[0].playState,'running');
 animations[0].finish();await flush();assert.equal(animations.length,2);animations[1].finish();await flush();
 assert.equal(root.querySelector('.discovery-key'),null);assert.ok(root.querySelector('.discovery-squircle'));
 const next=root.querySelector('.discovery-continue');next.click();next.click();assert.deepEqual(events,['award','animate','animate','finish']);
 view.destroy();assert.equal(root.children.length,0);
});
test('destroy during unlock suppresses stale reveal',async t=>{
 const {root,view,events}=fakeScene(t);root.querySelector('.discovery-key').click();view.destroy();await flush();
 assert.deepEqual(events,['award','animate']);assert.equal(root.children.length,0);
});
test('reduced motion shows prize after award immediately',t=>{
 const {root,view,events,animations}=fakeScene(t,true);root.querySelector('.discovery-key').click();assert.deepEqual(events,['award']);assert.equal(animations.length,0);assert.ok(root.querySelector('.discovery-squircle'));
 view.destroy();
});
