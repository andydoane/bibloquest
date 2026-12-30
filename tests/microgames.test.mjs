import test from 'node:test';
import assert from 'node:assert/strict';
import {createMicrogameHost} from '../src/child/microgames/host.mjs';
import {selectMicrogame,compatibleGames,microgameById} from '../src/child/microgames/registry.mjs';
import {flightPosition,FLIGHT_MS,laneForFlight,splitPosition} from '../src/child/microgames/food-slice/physics.mjs';
import {newPresentation} from '../src/child/question-engine.mjs';
import {QUESTION_AREA_PRESETS} from '../src/child/question-area.mjs';
import {EFFECT_NAMES} from '../src/child/effects/effects.mjs';
test('compatible registry and stable separate food lanes',()=>{
 assert.deepEqual(compatibleGames({kind:'trueFalse'}).map(g=>g.id),['food-slice','inflate-answer','tap-answer','spin-answer','plug-answer','insert-key']);
 assert.ok(selectMicrogame({kind:'multipleChoice'},[],()=>0));
 for(let t=0;t<=FLIGHT_MS;t+=20){assert.ok(flightPosition(t,0).x<.5);assert.ok(flightPosition(t,1).x>.5)}
 assert.ok(flightPosition(FLIGHT_MS/2,0).y<flightPosition(0,0).y);
 assert.deepEqual(QUESTION_AREA_PRESETS,{compact:16,standard:22,expanded:25});
 assert.ok(EFFECT_NAMES.includes('burst')&&EFFECT_NAMES.includes('slash'));
});
test('host guards duplicate answers, independent pause reasons, persistence and stale callbacks',()=>{
 const q={kind:'trueFalse',correct:true};const calls=[];let callback,done;let state=newPresentation(q);
 const host=createMicrogameHost({question:q,initial:state,makeGame:({options,answer})=>{callback=answer;assert.deepEqual(options,[{id:'true',label:'True'},{id:'false',label:'False'}]);return Object.fromEntries(['start','resume','pause','accept','settle','destroy'].map(name=>[name,(...args)=>calls.push([name,...args])]))},onUpdate:s=>{state=s;calls.push(['save',s.result])},onFeedback:(result,fn)=>{calls.push(['feedback',result]);done=fn},onSolved:solved=>calls.push(['solved',solved])});
 host.setPaused('modal',true);host.start();assert.equal(callback('true'),false);
 host.setPaused('hidden',true);host.setPaused('modal',false);assert.equal(host.running,false);
 host.setPaused('hidden',false);assert.equal(host.running,true);
 assert.equal(callback('invalid'),false);assert.equal(callback('false'),true);assert.equal(state.result,'retry');assert.equal(callback('true'),false);
 assert.ok(calls.findIndex(x=>x[0]==='save')<calls.findIndex(x=>x[0]==='feedback'));
 host.setPaused('modal',true);done();assert.equal(host.running,false);host.setPaused('modal',false);assert.equal(host.running,true);
 assert.equal(callback('true'),true);assert.equal(state.result,'correct');done();assert.equal(host.running,false);assert.equal(callback('true'),false);
 host.destroy();host.destroy();done();assert.equal(calls.filter(x=>x[0]==='destroy').length,1);assert.equal(callback('false'),false);
});
test('destroy during feedback suppresses stale completion',()=>{
 const q={kind:'trueFalse',correct:false};let answer,done,solved=0;
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},accept(){},settle(){},destroy(){}}},onUpdate(){},onFeedback:(r,fn)=>done=fn,onSolved:()=>solved++});
 host.start();answer('false');host.destroy();done();assert.equal(solved,0);
});

test('old feedback callback cannot settle a later attempt',()=>{
 const q={kind:'trueFalse',correct:true};let answer,callbacks=[],solved=[];
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},accept(){},settle(){},destroy(){}}},onUpdate(){},onFeedback:(r,fn)=>callbacks.push(fn),onSolved:value=>solved.push(value)});
 host.start();assert.equal(answer('false'),true);callbacks[0]();assert.equal(answer('true'),true);callbacks[0]();
 assert.deepEqual(solved,[false]);callbacks[1]();assert.deepEqual(solved,[false,true]);host.destroy();
});

test('word-pill flights alternate and split halves travel independently below screen',()=>{
 assert.deepEqual([0,1,2,3,4].map(laneForFlight),[0,1,0,1,0]);
 assert.ok(flightPosition(0,0).y>1&&flightPosition(FLIGHT_MS,1).y>1);
 const origin=flightPosition(FLIGHT_MS/2,0),l=splitPosition(origin,'left',.4),r=splitPosition(origin,'right',.4);
 assert.ok(l.x<r.x&&l.rotation<r.rotation);
 assert.ok(splitPosition(origin,'left',1.2).y>1&&splitPosition(origin,'right',1.2).y>1);
});
test('reaction saves first, waits for completion and unblocking, then feedback; stale callbacks ignored',()=>{
 const q={kind:'trueFalse',correct:false};let answer,reaction,feedback;const calls=[];
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},react(id,result,done){calls.push('react');reaction=done},settle(){calls.push('settle')},destroy(){calls.push('destroy')}}},onUpdate(){calls.push('save')},onFeedback(r,done){calls.push('feedback');feedback=done},onSolved(){calls.push('solved')}});
 host.start();assert.equal(answer('false'),true);assert.deepEqual(calls,['save','react']);assert.equal(answer('true'),false);
 host.setPaused('hidden',true);reaction();assert.deepEqual(calls,['save','react']);host.setPaused('hidden',false);assert.deepEqual(calls,['save','react','feedback']);
 reaction();assert.deepEqual(calls,['save','react','feedback']);feedback();assert.deepEqual(calls,['save','react','feedback','settle','solved']);host.destroy();reaction();feedback();assert.equal(calls.at(-1),'destroy');
});
test('destroy during reaction prevents later feedback',()=>{
 const q={kind:'trueFalse',correct:true};let answer,reaction,feedback=0;
 const host=createMicrogameHost({question:q,initial:newPresentation(q),makeGame:o=>{answer=o.answer;return {start(){},resume(){},pause(){},react(id,r,done){reaction=done},settle(){},destroy(){}}},onUpdate(){},onFeedback(){feedback++},onSolved(){}});
 host.start();answer('true');host.destroy();reaction();assert.equal(feedback,0);
});

test('eligibility takes precedence, unused games first, no adjacent repeat when possible, standard fallback',()=>{
 const expected=['inflate-answer','tap-answer','spin-answer','plug-answer','insert-key'];
 for(const kind of ['singleWordChoice','multipleChoice','fillBlank'])assert.deepEqual(compatibleGames({kind}).map(g=>g.id),expected);
 for(const kind of ['recap','matching','sequence','multipleSelect','categorization'])assert.equal(selectMicrogame({kind}),null);
 const q={kind:'multipleChoice'},history=[];
 for(let i=0;i<8;i++){
  const g=selectMicrogame(q,history,()=>0);
  assert.notEqual(g.id,history.at(-1));history.push(g.id);
 }
 assert.deepEqual(history.slice(0,expected.length),expected);
 assert.equal(selectMicrogame({kind:'trueFalse'},history,()=>0).id,'food-slice');
 assert.equal(selectMicrogame(q,[],()=>.999).id,'insert-key');
 assert.equal(microgameById(q,'food-slice'),null);assert.equal(microgameById(q,'tap-answer').id,'tap-answer');
});
const choiceQuestion={id:'q1',kind:'multipleChoice',prompt:'Choose.',choices:[{id:'true',text:'A real authored phrase'},{id:'b',text:'Another phrase'},{id:'false',text:'Not a boolean label'}],correctChoiceId:'b'};
test('host passes original authored labels and saved order, including IDs that look like booleans',()=>{
 const q=choiceQuestion,s=newPresentation(q,()=>0);
 const host=createMicrogameHost({question:q,initial:s,makeGame:({options})=>{
  assert.deepEqual(options,s.order.map(id=>({id,label:q.choices.find(c=>c.id===id).text})));
  return {start(){},resume(){},pause(){},destroy(){}}
 },onUpdate(){},onFeedback(){},onSolved(){}});
 host.start();host.destroy();
});
test('faster Food Slice preserves arc and lanes, stronger exit, and accepts bounded tuning',async()=>{
 const {FOOD_SLICE}=await import('../src/child/microgames/food-slice/config.mjs');
 assert.equal(FLIGHT_MS,1500);
 const c=FOOD_SLICE.configure({flightMs:1000});
 assert.ok(Math.abs(flightPosition(500,0,.18,c).y-.23)<1e-9);
 assert.deepEqual(flightPosition(500,0,.18,c),flightPosition(750,0));
 assert.ok(splitPosition({x:.5,y:.23,rotation:0},'right',.65).y>1);
 assert.throws(()=>FOOD_SLICE.configure({flightMs:0}));
});

// Minimal controlled DOM and RAF for actual factory/host interaction tests.
// No browser rendering or physical touch behavior is inferred from this harness.
function withActionDom(run,{reduced=false}={}){
 const names=['document','matchMedia','ResizeObserver','requestAnimationFrame','cancelAnimationFrame','getComputedStyle'];
 const saved=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
 let clock=0,sequence=0;const jobs=new Map();
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classList={add:k=>{if(!this.classList.contains(k))this.className+=' '+k},contains:k=>this.className.split(' ').includes(k),toggle:(k,v)=>{const set=new Set(this.className.split(' '));v?set.add(k):set.delete(k);this.className=[...set].join(' ')}};this.className='';this.disabled=false}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null}}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){(this.handlers[k]??=[]).push(fn)}
  getBoundingClientRect(){
   const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
   if(this.className.includes('connection-dock'))return rect(0,320,300,80);
   if(this.className.includes('connection-answers'))return rect(0,0,300,320);
   if(this.className.includes('connection-socket'))return rect(20,50+this.parent.parent.children.indexOf(this.parent)*80,40,40);
   if(this.className.includes('connection-tool')){const w=parseFloat(this.style.width),h=parseFloat(this.style.height);return rect(parseFloat(this.style.left)-w/2,parseFloat(this.style.top)-h/2,w,h)}
   return this.tag==='button'||this.className.includes('answer-action-art')?{left:50,right:250,top:80,bottom:140,width:200,height:60}:{left:0,right:300,top:0,bottom:400,width:300,height:400}}
  setPointerCapture(id){this.capture=id}
  hasPointerCapture(id){return this.capture===id}
  releasePointerCapture(){this.capture=null}
  event(type,props={}){if(this.disabled&&['pointerdown','click'].includes(type))return;for(const fn of this.handlers[type]??[])fn({pointerId:1,isPrimary:true,button:0,detail:1,preventDefault(){},...props})}
 }
 globalThis.document={createElement:t=>new Node(t),createElementNS:(ns,t)=>new Node(t)};
 globalThis.getComputedStyle=()=>({backgroundColor:'rgb(255, 163, 81)'});
 globalThis.matchMedia=()=>({matches:reduced,addEventListener(){},removeEventListener(){}});
 globalThis.ResizeObserver=class{observe(){}disconnect(){}};
 globalThis.requestAnimationFrame=fn=>{jobs.set(++sequence,fn);return sequence};
 globalThis.cancelAnimationFrame=id=>jobs.delete(id);
 const tick=ms=>{for(let i=0;i<=ms;i+=20){clock+=20;const fns=[...jobs.values()];jobs.clear();for(const fn of fns)fn(clock)}};
 const screen=new Node('main'),root=new Node('div'),calls=[];screen.append(root);let feedback;
 function mount(id,config,preferences={}){
  const q=choiceQuestion,game=microgameById(q,id);
  const host=createMicrogameHost({question:q,initial:newPresentation(q,()=>.999),makeGame:({options,answer})=>game.create({root,animationRoot:screen,options,answer,config,preferences}),onUpdate:s=>calls.push('save:'+s.result),onFeedback:(result,done)=>{calls.push('feedback:'+result);feedback=done},onSolved:yes=>calls.push('solved:'+yes)});
  host.start();
  const buttons=root.children[0].children[0].children.filter(n=>n.tag==='button');
  const layer=screen.children[1];
  return {host,layer,moving:layer.children[0],buttons,tool:layer.children.find(n=>n.className==='connection-tool'),answer:id=>buttons.find(n=>n.dataset.answer===id)};
 }
 try{run({root,screen,calls,mount,tick,finish:()=>feedback(),jobs})}finally{for(const k of names){if(saved[k]===undefined)delete globalThis[k];else globalThis[k]=saved[k]}}
}
test('Inflate: early release, cancel and modal pause do not answer; full hold saves before burst and retries',()=>withActionDom(({root,screen,calls,mount,tick,finish,jobs})=>{
 const {host,answer,moving}=mount('inflate-answer',{holdMs:300,burstMs:200});
 const a=answer('true'),b=answer('b');
 assert.equal(a.children[0].textContent,'A real authored phrase');
 a.event('pointerdown');tick(120);assert.equal(a.children[0].style.visibility,'hidden');assert.equal(moving.hidden,false);assert.match(moving.style.transform,/scale\(1\./);
 a.event('pointerup');a.event('click');tick(400);assert.deepEqual(calls,[]);
 a.event('pointerdown');tick(100);a.event('pointercancel');tick(400);assert.deepEqual(calls,[]);
 a.event('pointerdown');tick(100);host.setPaused('modal',true);tick(1000);host.setPaused('modal',false);tick(400);assert.deepEqual(calls,[]);
 a.event('pointerdown');tick(320);assert.deepEqual(calls,['save:retry']);
 host.setPaused('hidden',true);tick(1000);assert.deepEqual(calls,['save:retry']);
 host.setPaused('hidden',false);tick(240);assert.deepEqual(calls,['save:retry','feedback:retry']);finish();assert.equal(host.running,true);
 b.event('pointerdown');tick(320);tick(240);finish();
 assert.deepEqual(calls,['save:retry','feedback:retry','solved:false','save:correct','feedback:correct','solved:true']);
 host.destroy();tick(1000);assert.equal(root.children.length,0);assert.deepEqual(screen.children,[root]);assert.equal(jobs.size,0);
}));
test('Tap: ten distinct taps, switching resets progress, no hold auto-count or duplicate completion',()=>withActionDom(({calls,mount,tick,finish})=>{
 const {host,answer}=mount('tap-answer',{tapCount:10,burstMs:150});
 const a=answer('true'),b=answer('b');
 for(let i=0;i<9;i++)a.event('click');assert.deepEqual(calls,[]);
 b.event('pointerdown');tick(2000);assert.deepEqual(calls,[]);
 b.event('click');for(let i=0;i<9;i++)a.event('click');assert.deepEqual(calls,[]);
 a.event('click');a.event('click');assert.deepEqual(calls,['save:retry']);tick(200);finish();
 for(let i=0;i<10;i++)b.event('click');tick(200);finish();
 assert.equal(calls.filter(c=>c==='save:correct').length,1);host.destroy();
}));
test('Spin: increasing rotation, early release returns to upright, takeoff, destroy cancels stale feedback',()=>withActionDom(({calls,mount,tick,jobs})=>{
 const {host,answer,moving}=mount('spin-answer',{holdMs:400,takeoffMs:200});
 const b=answer('b');b.event('pointerdown');tick(120);
 const rotation=()=>Number(moving.style.transform.match(/rotate\(([-.\d]+)deg\)/)[1]);
 const angle1=rotation();tick(100);assert.ok(rotation()>angle1);b.event('pointerup');tick(450);assert.equal(moving.hidden,true);assert.equal(b.children[0].style.visibility,'');assert.deepEqual(calls,[]);
 b.event('pointerdown');tick(420);assert.deepEqual(calls,['save:correct']);tick(100);host.destroy();tick(1000);assert.deepEqual(calls,['save:correct']);assert.equal(jobs.size,0);
}));
test('Keyboard/assistive activation and single tap setting work; reduced motion skips the reaction',()=>withActionDom(({calls,mount,finish})=>{
 const {host,answer}=mount('inflate-answer',{holdMs:400});
 answer('true').event('click',{detail:0});assert.deepEqual(calls,['save:retry','feedback:retry']);finish();
 host.settings()[0].setValue(true);answer('b').event('pointerdown');answer('b').event('click');
 assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);finish();host.destroy();
},{reduced:true}));

test('screen layer is external to scroll field; Inflate and Tap grow uniformly beyond its width with no progress bars',()=>withActionDom(({screen,root,mount,tick,finish})=>{
 const inflate=mount('inflate-answer',{holdMs:400,maxScale:2.8,burstMs:200});
 const a=inflate.answer('true');
 assert.equal(inflate.layer.parent,screen);assert.notEqual(inflate.layer.parent,root);
 assert.equal(a.children.length,1);a.event('pointerdown');tick(300);
 const scale=Number(inflate.moving.style.transform.match(/scale\(([^)]+)\)/)[1]);
 assert.ok(scale*200>300);assert.equal(inflate.moving.style.width,'200px');assert.equal(inflate.moving.style.height,'60px');
 assert.equal(inflate.moving.style.left,'150px');assert.equal(inflate.moving.style.top,'110px');
 tick(150);
 const burst=inflate.layer.children.find(n=>n.className.includes('effect-answer-burst'));
 assert.equal(burst.children.length,22);assert.ok(Math.abs(parseFloat(burst.children[0].style['--fragment-size'])-10.8)<1e-9);
 assert.equal(burst.children[0].style['--fragment-color'],'rgb(255, 163, 81)');
 assert.equal(inflate.moving.hidden,true);tick(240);assert.equal(inflate.layer.children.length,1);finish();inflate.host.destroy();
 const tap=mount('tap-answer',{tapCount:10,maxScale:2.8});
 for(let i=0;i<8;i++)tap.answer('b').event('click');
 assert.ok(Number(tap.moving.style.transform.match(/scale\(([^)]+)\)/)[1])*200>300);
 assert.equal(tap.answer('b').children.length,1);tap.host.destroy();
}));
test('Spin keeps its original center and unbounded scale through takeoff, then removes screen layer',()=>withActionDom(({screen,root,mount,tick})=>{
 const {host,answer,layer,moving}=mount('spin-answer',{holdMs:400,takeoffMs:400,takeoffScale:4});
 answer('b').event('pointerdown');tick(420);tick(300);
 assert.equal(layer.parent,screen);assert.equal(moving.style.left,'150px');assert.equal(moving.style.top,'110px');
 assert.ok(Number(moving.style.transform.match(/scale\(([^)]+)\)/)[1])>2);
 host.destroy();assert.deepEqual(screen.children,[root]);
}));

test('connection geometry preserves native artwork proportions, exact cord endpoints and visible nearest contact',async()=>{
 const {connectionSize,connectionTarget,cordPath,lockPose}=await import('../src/child/microgames/shared/connection-game.mjs');
 const {SHACKLE_LIFT,shackleTranslation}=await import('../src/child/microgames/shared/connection-art.mjs');
 const {KEY}=await import('../src/child/microgames/insert-key/config.mjs');
 for(const mode of ['plug','key']){
  const g=connectionSize(mode,{width:400,height:800},{height:450});
  assert.ok(Math.abs(g.targetHeight/g.scale-(mode==='plug'?500:506))<1e-9);
  assert.ok(Math.abs(g.toolHeight/g.scale-(mode==='plug'?900:568))<1e-9);
  assert.ok(Math.abs(g.targetWidth/g.scale-(mode==='plug'?612:400))<1e-9);
 }
 const viewport={left:0,right:300,top:0,bottom:200};
 const target=(id,top)=>({id,rect:{left:10,right:50,top,bottom:top+40,width:40,height:40}});
 const targets=[target('a',40),target('b',82),target('offscreen',190)];
 assert.equal(connectionTarget({x:30,y:76},targets,viewport,.2),'a');
 assert.equal(connectionTarget({x:30,y:85},targets,viewport,.2),'b');
 assert.equal(connectionTarget({x:30,y:198},targets,viewport,.2),null);
 assert.equal(connectionTarget({x:90,y:60},targets,viewport,.2),null);
 assert.equal(cordPath({x:150,y:500},{x:30,y:100},.5),'M 150 500 C 150 300 30 300 30 100');
 const c=KEY.defaults;
 assert.ok(Math.abs(SHACKLE_LIFT-.23715415)<1e-6);
 assert.equal(shackleTranslation(SHACKLE_LIFT,0),'translate(0 -31.750002)');
 assert.equal(lockPose(0,'correct',c).travel,0);
 assert.equal(lockPose(c.moveMs+c.liftMs,'correct',c).lift,c.liftFraction);
 assert.equal(lockPose(c.moveMs+c.liftMs,'correct',c).done,false);
 assert.equal(lockPose(c.moveMs+c.liftMs+c.holdMs,'correct',c).done,true);
 assert.equal(lockPose(c.moveMs+c.shakeMs+c.moveMs,'retry',c).travel,0);
 assert.equal(lockPose(c.moveMs+c.shakeMs+c.moveMs,'retry',c).done,true);
 assert.equal(lockPose(0,'correct',c,true).lift,c.liftFraction);
});

test('Plug: missed and cancelled drag do not answer; contact connects once, pauses burst, then resets and glows',()=>withActionDom(({mount,calls,tick,finish,jobs,screen})=>{
 const {host,tool,answer,layer}=mount('plug-answer',{connectedMs:100,burstMs:200,glowMs:200});
 const rect=tool.getBoundingClientRect(),x=(rect.left+rect.right)/2,y=(rect.top+rect.bottom)/2;
 const tipOffset=Number.parseFloat(tool.children[0].style.height)/2;
 tool.event('pointerdown',{clientX:x,clientY:y});
 tool.event('pointermove',{clientX:200,clientY:190});tool.event('pointerup',{clientX:200,clientY:190});
 assert.deepEqual(calls,[]);assert.equal(tool.style.left,x+'px');
 tool.event('pointerdown',{clientX:x,clientY:y});host.setPaused('modal',true);
 tool.event('pointermove',{clientX:40,clientY:70+tipOffset});host.setPaused('modal',false);assert.deepEqual(calls,[]);
 tool.event('pointerdown',{clientX:x,clientY:y});
 tool.event('pointermove',{clientX:40,clientY:70+tipOffset});
 assert.deepEqual(calls,['save:retry']);assert.equal(answer('true').children[0].children[1].style.visibility,'visible');
 assert.match(layer.children[0].children[0].attrs.d,/40 70$/);
 tool.event('pointerup',{clientX:40,clientY:70+tipOffset});assert.deepEqual(calls,['save:retry']);
 host.setPaused('hidden',true);tick(1000);assert.deepEqual(calls,['save:retry']);host.setPaused('hidden',false);
 tick(140);assert.equal(answer('true').style.visibility,'hidden');
 assert.equal(answer('true').children[0].children[1].style.visibility,'hidden');
 const burst=layer.children.find(n=>n.className.includes('effect-answer-burst'));assert.equal(burst.children.length,22);
 tick(300);assert.deepEqual(calls,['save:retry','feedback:retry']);finish();
 assert.equal(tool.style.visibility,'visible');assert.equal(answer('true').style.visibility,'');
 answer('b').event('click',{detail:0});tick(150);assert.equal(answer('b').classList.contains('connection-glow'),true);
 tick(300);assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);finish();
 host.destroy();assert.equal(jobs.size,0);assert.equal(screen.children.length,1);
}));

test('Key: tap alternative and keyboard use shared validation, wrong returns, success waits until opening and pause; teardown cancels',()=>withActionDom(({mount,calls,tick,finish,jobs,screen})=>{
 const {host,tool,answer,layer}=mount('insert-key',{moveMs:200,liftMs:100,shakeMs:200,holdMs:200},{singleTap:true});
 answer('true').event('click');assert.deepEqual(calls,['save:retry']);assert.equal(tool.style.visibility,'hidden');
 const enlarged=layer.children.find(n=>n.className.includes('connection-large-lock'));
 assert.equal(enlarged.style.visibility,'visible');tick(250);
 assert.ok(parseFloat(enlarged.style.height)>parseFloat(tool.children[0].style.height));
 host.setPaused('modal',true);tick(1000);assert.deepEqual(calls,['save:retry']);host.setPaused('modal',false);
 tick(500);assert.equal(enlarged.style.visibility,'hidden');assert.equal(answer('true').children[0].children[0].style.visibility,'');
 finish();assert.equal(tool.style.visibility,'visible');
 answer('b').event('click',{detail:0});tick(320);assert.equal(calls.at(-1),'save:correct');
 tick(250);assert.equal(calls.at(-1),'feedback:correct');finish();host.destroy();assert.equal(jobs.size,0);assert.equal(screen.children.length,1);
 const second=mount('insert-key',{moveMs:200,liftMs:100,holdMs:200});
 second.answer('b').event('click',{detail:0});tick(80);second.host.destroy();tick(1000);
 assert.equal(calls.at(-1),'save:correct');assert.equal(jobs.size,0);
}));

test('reduced motion key uses the accessible alternative and short static result',()=>withActionDom(({mount,calls,tick,finish})=>{
 const {host,answer}=mount('insert-key',{holdMs:250});
 answer('b').event('click',{detail:0});tick(300);
 assert.deepEqual(calls,['save:correct','feedback:correct']);finish();host.destroy();
},{reduced:true}));

test('Key drag connects on tip contact; pointer cancellation, missed drop and pause never submit',()=>withActionDom(({mount,calls,tick,finish})=>{
 const {host,tool}=mount('insert-key',{moveMs:100,liftMs:100,holdMs:100});
 const r=tool.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,offset=parseFloat(tool.children[0].style.height)/2;
 const down=()=>tool.event('pointerdown',{clientX:x,clientY:y});
 down();tool.event('pointermove',{clientX:200,clientY:150});tool.event('pointerup',{clientX:200,clientY:150});
 down();tool.event('pointercancel');assert.deepEqual(calls,[]);
 down();host.setPaused('modal',true);host.setPaused('modal',false);assert.deepEqual(calls,[]);
 down();tool.event('pointermove',{clientX:40,clientY:150+offset});
 assert.deepEqual(calls,['save:correct']);tick(400);
 assert.deepEqual(calls,['save:correct','feedback:correct']);finish();host.destroy();
}));

test('animated lock wraps original shackle transform and removes duplicate IDs',async()=>{
 const {animatedLock,SHACKLE_LIFT}=await import('../src/child/microgames/shared/connection-art.mjs');
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../public/assets/challenge-microgames/lock.svg',import.meta.url),'utf8');
 const original=source.match(/id="shackle"\s+transform="([^"]+)"/)[1];
 assert.equal(original,'matrix(1.0327943,0,0,1.0327943,-570.82886,-47.873795)');
 const saved=globalThis.document;
 const element=(attrs={})=>({attrs:{...attrs},children:[],setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},append(n){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(c=>c!==n);this.children.push(n);n.parentNode=this},insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,n);n.parentNode=this}});
 const template=element({id:'svg1'});template.localName='svg';
 const createClone=()=>{
  const root=element({id:'svg1'}),parent=element({id:'layer1'}),shackle=element({id:'shackle',transform:original});
  root.append(parent);parent.append(shackle);
  root.querySelector=()=>shackle;root.querySelectorAll=()=>[parent,shackle];return root;
 };
 try{
  globalThis.document={createElementNS:()=>element(),importNode:createClone};
  const a=animatedLock(template),b=animatedLock(template),wrapper=a.node.children[0].children[0],shackle=wrapper.children[0];
  a.moveShackle(SHACKLE_LIFT,0);
  assert.equal(wrapper.attrs.transform,'translate(0 -31.750002)');
  assert.equal(shackle.attrs.transform,original);assert.equal(shackle.attrs.id,undefined);
  assert.equal(a.node.attrs.overflow,'visible');assert.equal(a.node.attrs.id,undefined);
  assert.equal(b.node.children[0].children[0].attrs.transform,undefined);
 }finally{
  if(saved===undefined)delete globalThis.document;else globalThis.document=saved;
 }
});
