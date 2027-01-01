import test from 'node:test';
import assert from 'node:assert/strict';
import {createMicrogameHost,displayedChoiceIds} from '../src/child/microgames/host.mjs';
import {selectMicrogame,compatibleGames,microgameById} from '../src/child/microgames/registry.mjs';
import {flightPosition,FLIGHT_MS,laneForFlight,splitPosition} from '../src/child/microgames/food-slice/physics.mjs';
import {newPresentation,validPresentation} from '../src/child/question-engine.mjs';
import {QUESTION_AREA_PRESETS} from '../src/child/question-area.mjs';
import {EFFECT_NAMES} from '../src/child/effects/effects.mjs';
test('compatible registry and stable separate food lanes',()=>{
 assert.deepEqual(compatibleGames({kind:'trueFalse'}).map(g=>g.id),['food-slice','inflate-answer','tap-answer','spin-answer','plug-answer','insert-key','feed-dog','feed-cat','trash-answers','poke-answers','burn-answers','step-answer','rotate-arrow','rotating-answers','fish-answer','car-answers','bouncing-answers','knock-door']);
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
 const expected=['food-slice','inflate-answer','tap-answer','spin-answer','plug-answer','insert-key','feed-dog','feed-cat','trash-answers','poke-answers','burn-answers','step-answer','rotate-arrow','rotating-answers','fish-answer','car-answers','bouncing-answers','knock-door'];
 for(const kind of ['singleWordChoice','multipleChoice','fillBlank'])assert.deepEqual(compatibleGames({kind}).map(g=>g.id),expected);
 for(const kind of ['recap','matching','sequence','multipleSelect','categorization'])assert.equal(selectMicrogame({kind}),null);
 const q={kind:'multipleChoice'},history=[];
 for(let i=0;i<expected.length+2;i++){
  const g=selectMicrogame(q,history,()=>0);
  assert.notEqual(g.id,history.at(-1));history.push(g.id);
 }
 assert.deepEqual(history.slice(0,expected.length),expected);
 assert.notEqual(selectMicrogame({kind:'trueFalse'},history,()=>0).id,history.at(-1));
 assert.equal(selectMicrogame(q,[],()=>.999).id,'knock-door');
 assert.equal(microgameById(q,'food-slice').id,'food-slice');assert.equal(microgameById(q,'tap-answer').id,'tap-answer');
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
 const names=['document','matchMedia','MutationObserver','ResizeObserver','requestAnimationFrame','cancelAnimationFrame','getComputedStyle'];
 const saved=Object.fromEntries(names.map(k=>[k,globalThis[k]]));
 let clock=0,sequence=0;const jobs=new Map();
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classList={add:k=>{if(!this.classList.contains(k))this.className+=' '+k},contains:k=>this.className.split(' ').includes(k),toggle:(k,v)=>{const set=new Set(this.className.split(' '));v?set.add(k):set.delete(k);this.className=[...set].join(' ')}};this.className='';this.disabled=false}
  get firstChild(){return this.children[0]}
  get clientWidth(){return 300}
  get clientHeight(){return 400}
  get offsetWidth(){return parseFloat(this.style.width)||100}
  get offsetHeight(){return parseFloat(this.style.height)||48}
  matches(){return false}
  replaceChildren(...nodes){this.children=[];this.append(...nodes)}
  getContext(){return null}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null}}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){(this.handlers[k]??=[]).push(fn)}
  getBoundingClientRect(){
   const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
   if(this.className==='elimination-dock')return rect(0,320,300,80);
   if(this.className==='elimination-home'){const f=this.parent.parent,s=f.style;return rect(150,400-parseFloat(s['--elim-clearance'])-parseFloat(s['--elim-toolH']),0,parseFloat(s['--elim-toolH']))}
   if(this.className==='elimination-answers')return rect(0,0,300,320);
   if(this.className==='elimination-row')return rect(10,20+this.parent.children.indexOf(this)*95,280,60);
   if(this.className==='elimination-visual')return this.parent.getBoundingClientRect();
   if(this.className==='elimination-target-slot')return rect(25,35+this.parent.parent.parent.parent.children.indexOf(this.parent.parent.parent)*95,30,30);
   if(this.className==='elimination-tool'){const w=parseFloat(this.style.width),h=parseFloat(this.style.height);return rect(parseFloat(this.style.left)-w/2,parseFloat(this.style.top)-h/2,w,h)}
   if(this.className==='delivery-dock')return rect(0,230,300,140);
   if(this.className==='delivery-target')return rect(100,245,90,112);
   if(this.classList.contains('delivery-lid'))return rect(200,305,90,44);
   if(this.className==='delivery-answer')return rect(40,20+this.parent.children.indexOf(this)*65,220,48);
   if(this.className.includes('connection-dock'))return rect(0,320,300,80);
   if(this.className.includes('connection-home')){const f=this.parent.parent,s=f.style;return rect(150,320+parseFloat(s['--dock-offset']),0,parseFloat(s['--tool-hit-height']))}
   if(this.className.includes('connection-plate'))return rect(10,30+this.parent.parent.children.indexOf(this.parent)*80,60,80);
   if(this.className.includes('connection-answers'))return rect(0,0,300,320);
   if(this.className.includes('connection-socket'))return rect(20,50+this.parent.parent.parent.children.indexOf(this.parent.parent)*80,40,40);
   if(this.className.includes('connection-tool')){const w=parseFloat(this.style.width),h=parseFloat(this.style.height);return rect(parseFloat(this.style.left)-w/2,parseFloat(this.style.top)-h/2,w,h)}
   return this.tag==='button'||this.className.includes('answer-action-art')?{left:50,right:250,top:80,bottom:140,width:200,height:60}:{left:0,right:300,top:0,bottom:400,width:300,height:400}}
  setPointerCapture(id){this.capture=id}
  hasPointerCapture(id){return this.capture===id}
  releasePointerCapture(){this.capture=null}
  event(type,props={}){if(this.disabled&&['pointerdown','click'].includes(type))return;for(const fn of this.handlers[type]??[])fn({pointerId:1,isPrimary:true,button:0,detail:1,preventDefault(){},...props})}
 }
 globalThis.document={createElement:t=>new Node(t),createElementNS:(ns,t)=>new Node(t)};
 globalThis.getComputedStyle=()=>({backgroundColor:'rgb(255, 163, 81)',getPropertyValue:()=>''});
 globalThis.matchMedia=()=>({matches:reduced,addEventListener(){},removeEventListener(){}});
 globalThis.ResizeObserver=class{observe(){}disconnect(){}};globalThis.MutationObserver=globalThis.ResizeObserver;
 globalThis.requestAnimationFrame=fn=>{jobs.set(++sequence,fn);return sequence};
 globalThis.cancelAnimationFrame=id=>jobs.delete(id);
 const tick=ms=>{for(let i=0;i<=ms;i+=20){clock+=20;const fns=[...jobs.values()];jobs.clear();for(const fn of fns)fn(clock)}};
 const screen=new Node('main'),root=new Node('div'),calls=[];screen.append(root);let feedback;
 function mount(id,config,preferences={},q=choiceQuestion,playground=false,extra={}){
  const game=microgameById(q,id);let infoVisible=true;
  let action=null;const controls={playground,updateAction:(label,fn,opts)=>{action={label,fn,...opts}},cornerBounds:()=>({bottom:380}),setInfoVisible:v=>{infoVisible=v}};
  const host=createMicrogameHost({question:q,initial:newPresentation(q,()=>.999),maxChoices:game.maxChoices,wordAssembly:game.wordAssembly,makeGame:opts=>game.create({root,animationRoot:screen,...opts,config,preferences,controls,...extra}),onUpdate:s=>calls.push('save:'+s.result),onFeedback:(result,done)=>{calls.push('feedback:'+result);feedback=done},onSolved:yes=>calls.push('solved:'+yes)});
  host.start();
  const rotation=id==='rotate-arrow'||id==='rotating-answers';
  const buttons=(rotation?root.children[0].children:root.children[0].children[0].children).filter(n=>n.tag==='button');
  const layer=screen.children[1]??root.children[0].children[1]??root.children[0];
  return {host,layer,get action(){return action},rotationTool:rotation?root.children[0].children[1].children[1]:null,get infoVisible(){return infoVisible},moving:layer.children[0],buttons,tool:layer.children.find(n=>['connection-tool','elimination-tool'].includes(n.className)),lid:root.children[0].children[1]?.children.find(n=>n.className==='delivery-lid'),answer:id=>buttons.find(n=>n.dataset.answer===id)};
 }
 const restore=()=>{for(const k of names){if(saved[k]===undefined)delete globalThis[k];else globalThis[k]=saved[k]}};try{const result=run({root,screen,calls,mount,tick,finish:()=>feedback(),jobs});if(result?.then)return result.finally(restore);restore();return result}catch(e){restore();throw e}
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
 assert.deepEqual(calls,['save:retry']);assert.equal(answer('true').children[0].children[0].children[1].style.visibility,'visible');
 assert.match(layer.children[0].children[0].attrs.d,/40 70$/);
 tool.event('pointerup',{clientX:40,clientY:70+tipOffset});assert.deepEqual(calls,['save:retry']);
 host.setPaused('hidden',true);tick(1000);assert.deepEqual(calls,['save:retry']);host.setPaused('hidden',false);
 tick(140);assert.equal(answer('true').style.visibility,'hidden');
 assert.equal(answer('true').children[0].children[0].children[1].style.visibility,'hidden');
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
 tick(500);assert.equal(enlarged.style.visibility,'hidden');assert.equal(answer('true').children[0].children[0].children[0].style.visibility,'');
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

test('Max-three games select stable authored choices from saved shuffle; other games retain all choices',()=>{
 const kinds=['singleWordChoice','multipleChoice','fillBlank'];
 const variants=['plug-answer','insert-key','feed-dog','feed-cat','trash-answers','poke-answers','burn-answers','step-answer'];
 for(const kind of kinds){
  const q={...choiceQuestion,kind,choices:[...choiceQuestion.choices,{id:'c',text:'Extra 1'},{id:'d',text:'Extra 2'}]};
  for(const order of [['true','false','d','c','b'],['c','b','d','false','true'],['b','false','true','c','d']]){
   const original={...newPresentation(q),order};
   const expected=order.filter(id=>id==='b'||order.filter(id=>id!=='b').slice(0,2).includes(id));
   assert.equal(expected.length,3);assert.ok(expected.includes('b'));
   for(const id of variants){
    const descriptor=microgameById(q,id);
    assert.equal(descriptor.maxChoices,3);assert.equal(descriptor.questionPreset,id==='step-answer'?'standard':'compact');
    let saved=original,callback,options,feedback;
    const mount=state=>createMicrogameHost({question:q,initial:state,maxChoices:descriptor.maxChoices,
     makeGame:o=>{callback=o.answer;options=o.options;return {start(){},resume(){},pause(){},settle(){},destroy(){}}},
     onUpdate:s=>{saved=s},onFeedback:(r,done)=>{feedback=done},onSolved(){}});
    let host=mount(original);host.start();
    assert.deepEqual(options.map(o=>o.id),expected);
    assert.deepEqual(options.map(o=>o.label),expected.map(id=>q.choices.find(c=>c.id===id).text));
    assert.equal(callback(order.find(id=>!expected.includes(id))),false);
    assert.equal(callback(expected.find(id=>id!=='b')),true);feedback();
    assert.deepEqual(saved.order,order);assert.ok(validPresentation(q,saved));
    host.setPaused('bible',true);host.setPaused('bible',false);
    assert.deepEqual(options.map(o=>o.id),expected);
    host.destroy();host=mount(JSON.parse(JSON.stringify(saved)));host.start();
    assert.deepEqual(options.map(o=>o.id),expected);
    assert.equal(callback('b'),true);assert.equal(saved.result,'correct');assert.ok(validPresentation(q,saved));
    host.destroy();
   }
   for(const id of ['inflate-answer','tap-answer','spin-answer']){
    const descriptor=microgameById(q,id);
    assert.deepEqual(displayedChoiceIds(q,original,descriptor.maxChoices),order);
   }
  }
  const q3={...q,choices:q.choices.slice(0,3)},s3=newPresentation(q3);
  assert.deepEqual(displayedChoiceIds(q3,s3,3),s3.order);
 }
 for(const correct of [true,false]){
  const q={kind:'trueFalse',correct},s=newPresentation(q);
  for(const id of variants)assert.deepEqual(displayedChoiceIds(q,s,microgameById(q,id).maxChoices),['true','false']);
 }
});

test('connection layout doubles answer height, separates contact zones, preserves native scale and lowers dock tool',async()=>{
 const {connectionSize,connectionTarget}=await import('../src/child/microgames/shared/connection-game.mjs');
 const {PLUG}=await import('../src/child/microgames/plug-answer/config.mjs');
 const {KEY}=await import('../src/child/microgames/insert-key/config.mjs');
 for(const [screen,field] of [[{width:390,height:780},{width:351,height:470}],[{width:320,height:568},{width:288,height:330}],[{width:768,height:1024},{width:690,height:690}]]){
  const p=connectionSize('plug',screen,field,PLUG.defaults),k=connectionSize('key',screen,field,KEY.defaults);
  assert.ok(p.rowHeight>=88);assert.equal(p.rowHeight,k.rowHeight);
  assert.equal(p.rowHeight,2*connectionSize('plug',screen,field,{...PLUG.defaults,rowHeight:1}).rowHeight);
  assert.ok(p.targetHeight<p.rowHeight);
  assert.equal(k.targetHeight,k.rowHeight);
  assert.ok(p.plateWidth>p.targetWidth);
  assert.ok(p.columnGap>=8&&p.gap>=p.rowHeight*.2);
  assert.ok(k.gap>2*KEY.defaults.contactTolerance*k.targetHeight);
  assert.ok(k.toolHeight>k.targetHeight);
  assert.ok(k.dockOffset>connectionSize('key',screen,field,{...KEY.defaults,toolStart:0}).dockOffset);
  assert.ok(k.dockOffset+k.hitHeight<=k.dockHeight);
  // Two vertically adjacent lock targets must have a genuine contact-free
  // corridor even after applying the unchanged tolerance.
  const rect=(top)=>({left:0,right:k.targetWidth,top,bottom:top+k.targetHeight,width:k.targetWidth,height:k.targetHeight});
  const targets=[{id:'upper',rect:rect(0)},{id:'lower',rect:rect(k.rowHeight+k.gap)}];
  const viewport={left:0,right:screen.width,top:0,bottom:screen.height};
  assert.equal(connectionTarget({x:k.targetWidth/2,y:k.targetHeight+k.gap/2},targets,viewport,KEY.defaults.contactTolerance),null);
 }
});

test('Plug cover is not a hit target and the dragged body does not submit',()=>withActionDom(({mount,calls})=>{
 const {host,tool,answer}=mount('plug-answer',{});
 const plate=answer('true').children[0],socket=plate.children[0];
 assert.equal(plate.className,'connection-plate');assert.equal(socket.className,'connection-socket');
 const r=tool.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,offset=parseFloat(tool.children[0].style.height)/2;
 tool.event('pointerdown',{clientX:x,clientY:y});
 // Above the socket, but within the decorative cover.
 tool.event('pointermove',{clientX:40,clientY:35+offset});
 assert.deepEqual(calls,[]);
 // Body overlaps the socket; tip remains outside it.
 tool.event('pointermove',{clientX:40,clientY:50});
 assert.deepEqual(calls,[]);
 tool.event('pointermove',{clientX:40,clientY:70+offset});
 assert.deepEqual(calls,['save:retry']);host.destroy();
}));

test('D087 feedback artwork only overrides the selected game image',async()=>{
 const {answerFeedbackSpec}=await import('../src/child/layout.mjs');
 for(const [id,animal] of [['feed-dog','dog'],['feed-cat','cat']]){
  const {feedbackImages}=microgameById(choiceQuestion,id);
  for(const reduced of [false,true])for(const result of ['correct','retry']){
   const standard=answerFeedbackSpec(result,reduced);
   assert.deepEqual(answerFeedbackSpec(result,reduced,feedbackImages),{...standard,asset:'challenge-microgames/'+animal+'-'+(result==='correct'?'correct':'incorrect')+'.png'});
  }
 }
 for(const id of ['trash-answers','plug-answer','insert-key','tap-answer'])assert.equal(microgameById(choiceQuestion,id).feedbackImages,undefined);
 assert.equal(answerFeedbackSpec('correct').asset,'ui/correct-answer.png');
 assert.equal(answerFeedbackSpec('retry').asset,'ui/incorrect-answer.png');
});

test('Sizer geometry: lid scales proportionally and snaps to exact normalized reference',async()=>{
 const {lidGeometry,trashDestination,TRASH_LID,createElimination}=await import('../src/child/microgames/shared/delivery-geometry.mjs');
 const can={left:21.44626,top:52.606941,width:178.37993,height:222.76683,right:199.82619,bottom:275.373771};
 const g=lidGeometry(can);
 assert.ok(Math.abs(g.width-185.40918)<1e-6&&Math.abs(g.height-104.79649)<1e-6);
 assert.ok(Math.abs(g.closed.x-g.width/2-17.931612)<1e-6&&Math.abs(g.closed.y-g.height/2-10.790519)<1e-6);
 assert.ok(Math.abs(g.home.y+g.height/2-can.bottom)<1e-6&&g.home.x-g.width/2>can.right);
 assert.equal(trashDestination(can).y,can.top+.17*can.height);
 assert.ok(Math.abs(TRASH_LID.width-1.0394)<.0001);
 const e=createElimination(['a','b','c']);assert.equal(e.survivor,null);
 assert.equal(e.eliminate('a'),true);assert.equal(e.eliminate('a'),false);
 assert.equal(e.eliminate('b'),true);assert.equal(e.survivor,'c');
 assert.equal(e.eliminate('c'),false);e.reset();assert.equal(e.survivor,null);assert.equal(e.has('a'),true);
});

for(const game of ['feed-dog','feed-cat'])test(game+': drag visual, miss/cancel, auto contact, feedback retry, keyboard correct, teardown',()=>withActionDom(({mount,calls,tick,finish,jobs,screen})=>{
 const {host,answer,layer}=mount(game,{returnMs:120});
 const wrong=answer('true'),correct=answer('b');
 const p={clientX:150,clientY:44};wrong.event('pointerdown',p);
 assert.equal(wrong.style.opacity,'0');assert.equal(layer.children.length,1);
 const ghost=layer.children[0].children[0];
 assert.equal(wrong.children[0].className,'delivery-visual delivery-pill');
 assert.equal(wrong.children[0].textContent,'A real authored phrase');
 const moving=layer.children[0];
 assert.equal(moving.style.left,'150px');assert.equal(moving.style.top,'44px');
 if(game==='feed-cat'){
  const fish=ghost.children[0];assert.ok(fish.src.endsWith('/fish.png'));
  assert.equal(ghost.className,'delivery-fish-pivot');
  assert.equal(moving.style.transform,'translate(-50%,-15%) scale(1)');
  assert.equal(parseFloat(fish.style.width),parseFloat(moving.style.height));
  assert.equal(parseFloat(fish.style.height),parseFloat(moving.style.width));
  tick(100);assert.ok(parseFloat(ghost.style.transform.slice(7))>0);
  assert.equal(moving.style.left,'150px');assert.equal(moving.style.top,'44px');
 }else{
  assert.ok(ghost.src.endsWith('/dog-bone.png'));assert.equal(ghost.children.length,0);
  assert.equal(moving.style.transform,'translate(-50%,-50%) scale(1)');
  tick(100);assert.equal(jobs.size,0);assert.equal(ghost.style.transform,undefined);
 }
 wrong.event('pointermove',{clientX:25,clientY:180});wrong.event('pointerup',{clientX:25,clientY:180});
 assert.deepEqual(calls,[]);tick(180);assert.equal(wrong.style.opacity,'');assert.equal(layer.children.length,0);
 wrong.event('pointerdown',p);wrong.event('pointercancel');assert.equal(layer.children.length,0);
 wrong.event('pointerdown',p);host.setPaused('modal',true);assert.equal(layer.children.length,0);host.setPaused('modal',false);
 wrong.event('pointerdown',p);wrong.event('pointermove',{clientX:145,clientY:game==='feed-cat'?298:330});assert.deepEqual(calls,[]);wrong.event('pointermove',{clientX:145,clientY:game==='feed-cat'?252:285});
 assert.deepEqual(calls,['save:retry','feedback:retry']);assert.equal(layer.children.length,0);
 wrong.event('pointerup',{clientX:145,clientY:285});assert.equal(calls.length,2);
 finish();assert.equal(wrong.style.visibility,'');assert.equal(correct.style.visibility,'');
 correct.event('click',{detail:0});assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);finish();
 host.destroy();assert.equal(screen.children.length,1);assert.equal(jobs.size,0);
}));

test('Trash: no submission on elimination, lid locked until animation, incorrect reset and correct remaining answer',()=>withActionDom(({mount,calls,tick,finish,jobs})=>{
 const mounted=mount('trash-answers',{eliminateMs:150,snapMs:150},{singleTap:true});
 const {host,answer,lid,layer}=mounted;
 const wrong=answer('true'),correct=answer('b'),third=answer('false');
 assert.equal(lid.disabled,true);assert.equal(mounted.infoVisible,true);lid.event('click',{detail:0});assert.deepEqual(calls,[]);
 correct.event('click',{detail:0});assert.equal(lid.disabled,true);assert.deepEqual(calls,[]);
 correct.event('click',{detail:0});tick(180);assert.equal(correct.style.visibility,'hidden');
 assert.equal(lid.disabled,true);third.event('click',{detail:0});
 tick(60);assert.equal(mounted.infoVisible,true);host.setPaused('modal',true);tick(600);assert.equal(lid.disabled,true);assert.deepEqual(calls,[]);
 host.setPaused('modal',false);tick(180);assert.equal(lid.disabled,false);assert.equal(mounted.infoVisible,false);assert.deepEqual(calls,[]);
 assert.equal(wrong.disabled,true);wrong.event('click',{detail:0});assert.deepEqual(calls,[]);
 lid.event('click',{detail:0});assert.deepEqual(calls,['save:retry']);lid.event('click',{detail:0});
 tick(200);assert.deepEqual(calls,['save:retry','feedback:retry']);assert.equal(mounted.infoVisible,false);finish();
 assert.equal(lid.disabled,true);assert.equal(mounted.infoVisible,true);for(const button of [wrong,correct,third])assert.equal(button.style.visibility,'');
 // Physical pointer contact eliminates without waiting for release.
 wrong.event('pointerdown',{clientX:150,clientY:44});wrong.event('pointermove',{clientX:145,clientY:260});
 assert.deepEqual(calls,['save:retry','feedback:retry','solved:false']);tick(200);
 third.event('click',{detail:0});tick(200);assert.equal(lid.disabled,false);
 lid.event('click',{detail:0});assert.equal(calls.at(-1),'save:correct');host.destroy();tick(1000);
 assert.equal(calls.at(-1),'save:correct');assert.equal(jobs.size,0);assert.equal(layer.parent,null);assert.equal(mounted.infoVisible,true);
}));

test('D087 stable answer subset with five authored answers and both true/false answers',()=>{
 const q={kind:'multipleChoice',choices:['a','b','c','d','e'].map(id=>({id,text:id})),correctChoiceId:'e'};
 const state=newPresentation(q,()=>.999);
 for(const id of ['feed-dog','feed-cat','trash-answers']){
  const game=microgameById(q,id);assert.equal(game.maxChoices,3);
  const subset=displayedChoiceIds(q,state,game.maxChoices);assert.equal(subset.length,3);assert.ok(subset.includes('e'));
  assert.deepEqual(subset,displayedChoiceIds(q,state,game.maxChoices));
  const tf={kind:'trueFalse',correct:false};assert.deepEqual(displayedChoiceIds(tf,newPresentation(tf),game.maxChoices),['true','false']);
 }
});

test('Trash: lid miss and cancellation are harmless; valid drag saves once, pauses snap and solves',()=>withActionDom(({mount,calls,tick,finish})=>{
 const mounted=mount('trash-answers',{eliminateMs:100,snapMs:180,returnMs:100});
 const {host,answer,lid}=mounted;
 answer('true').event('click',{detail:0});tick(140);answer('false').event('click',{detail:0});tick(140);
 assert.equal(lid.disabled,false);
 const home={clientX:245,clientY:327};lid.event('pointerdown',home);lid.event('pointermove',{clientX:290,clientY:380});lid.event('pointerup',{clientX:290,clientY:380});tick(140);
 assert.equal(lid.style.opacity,'');assert.deepEqual(calls,[]);assert.equal(mounted.infoVisible,false);
 lid.event('pointerdown',home);lid.event('pointercancel');assert.equal(lid.style.opacity,'');assert.deepEqual(calls,[]);
 lid.event('pointerdown',home);lid.event('pointermove',{clientX:145,clientY:260});
 assert.deepEqual(calls,['save:correct']);lid.event('pointerup',{clientX:145,clientY:260});
 host.setPaused('hidden',true);tick(400);assert.deepEqual(calls,['save:correct']);
 host.setPaused('hidden',false);tick(250);assert.deepEqual(calls,['save:correct','feedback:correct']);finish();assert.equal(calls.at(-1),'solved:true');host.destroy();
}));
test('D087 reduced motion and single-tap: feeding and elimination/snap remain accessible',()=>withActionDom(({mount,calls,finish})=>{
 const dog=mount('feed-dog',{},{singleTap:true});
 dog.answer('b').event('pointerdown',{clientX:150,clientY:109});dog.answer('b').event('pointerup',{clientX:150,clientY:109});
 assert.deepEqual(calls,['save:correct','feedback:correct']);finish();dog.host.destroy();
 const trash=mount('trash-answers',{},{singleTap:true});trash.answer('true').event('click',{detail:0});trash.answer('false').event('click',{detail:0});
 assert.equal(trash.lid.disabled,false);trash.lid.event('click',{detail:0});assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);finish();trash.host.destroy();
},{reduced:true}));


test('D088 target dock aligns with actual corner bottom and reserves only its occupied height',async()=>{
 const {deliveryDockGeometry,deliveryBodyCenter}=await import('../src/child/microgames/shared/delivery-geometry.mjs');
 assert.deepEqual(deliveryDockGeometry(800,824,180,30,1),{bottom:-24,height:156});
 assert.deepEqual(deliveryDockGeometry(800,780,180,30,1),{bottom:20,height:200});
 assert.deepEqual(deliveryDockGeometry(800,824,180,30,0),{bottom:6,height:186});
 assert.deepEqual(deliveryBodyCenter({x:100,y:100},100,.15,0),{x:100,y:135});
 const swung=deliveryBodyCenter({x:100,y:100},100,.15,15);
 assert.ok(swung.x<100&&swung.y<135&&swung.y>130);
});
test('D088 reduced motion fish stays rotated and tail anchored without a wiggle loop',()=>withActionDom(({mount,jobs})=>{
 const {host,answer,layer}=mount('feed-cat',{});
 answer('true').event('pointerdown',{clientX:150,clientY:44});
 const moving=layer.children[0];
 assert.equal(moving.style.transform,'translate(-50%,-15%) scale(1)');
 assert.equal(moving.children[0].children[0].className,'delivery-fish-art');
 assert.equal(jobs.size,0);host.destroy();assert.equal(layer.children.length,0);
},{reduced:true}));


test('D088 long authored labels remain intact in regular Dog pills, not on the biscuit',()=>withActionDom(({mount})=>{
 const q={...choiceQuestion,choices:choiceQuestion.choices.map(c=>({...c,text:c.text+' with another long phrase that may wrap on a compact phone'}))};
 const {host,answer,layer}=mount('feed-dog',{}, {},q);
 for(const c of q.choices){const pill=answer(c.id).children[0];assert.equal(pill.className,'delivery-visual delivery-pill');assert.equal(pill.textContent,c.text)}
 answer('true').event('pointerdown',{clientX:140,clientY:44});
 assert.ok(layer.children[0].children[0].src.endsWith('/dog-bone.png'));
 assert.equal(layer.children[0].children[0].textContent,undefined);
 host.destroy();
}));

test('D089 mouth ellipse uses rendered dimensions, excludes body/corners, and scales with layout',async()=>{
 const {feedingZone,ellipseContact,lidWiggleAngle}=await import('../src/child/microgames/shared/delivery-geometry.mjs');
 const {DOG,CAT,TRASH}=await import('../src/child/microgames/shared/delivery-config.mjs');
 for(const cfg of [DOG.defaults,CAT.defaults]){
  const r={left:10,top:100,width:200,height:400},z=feedingZone(r,cfg);
  assert.deepEqual(z,{x:110,y:240,rx:45,ry:36});
  assert.ok(ellipseContact({x:110,y:240},z));assert.ok(!ellipseContact({x:110,y:400},z));
  assert.ok(!ellipseContact({x:154,y:275},z));
  assert.deepEqual(feedingZone({left:20,top:200,width:400,height:800},cfg),{x:220,y:480,rx:90,ry:72});
  assert.equal(cfg.contactTolerance,undefined);
 }
 assert.equal(lidWiggleAngle(187.5,750,1500),12);
 assert.equal(lidWiggleAngle(375,750,1500),-12);
 assert.equal(lidWiggleAngle(1100,750,1500),0);
 assert.equal(lidWiggleAngle(2250+187.5,750,1500),12);
 assert.equal(TRASH.defaults.wigglePauseMs,1500);
});
test('D089 feeding overlay is Playground only, live tuning preserves the active question',()=>withActionDom(({root,mount,calls,jobs})=>{
 const dog=mount('feed-dog',{showZone:1},{},choiceQuestion,true);
 const zone=root.children[0].children[1].children.find(n=>n.className==='delivery-contact-zone');
 assert.equal(zone.hidden,false);assert.equal(zone.style.width,'40.5px');
 assert.equal(dog.host.configure({mouthWidth:.6,showZone:0}),true);assert.equal(zone.hidden,true);assert.equal(zone.style.width,'54px');assert.deepEqual(calls,[]);
 dog.host.destroy();const cat=mount('feed-cat',{showZone:1});
 assert.ok(!root.children[0].children[1].children.some(n=>n.className==='delivery-contact-zone'));cat.host.destroy();assert.equal(jobs.size,0);
}));
test('D089 Trash repeats wiggle after stationary pause, suspends on modal/drag and resumes on miss',()=>withActionDom(({mount,tick,calls,jobs})=>{
 const {host,answer,lid}=mount('trash-answers',{eliminateMs:100,wiggleMs:200,wigglePauseMs:300,returnMs:100});
 answer('true').event('click',{detail:0});tick(120);answer('false').event('click',{detail:0});tick(120);
 const art=lid.children[0];tick(40);assert.notEqual(art.style.transform,'rotate(0deg)');
 tick(220);assert.equal(art.style.transform,'rotate(0deg)');
 tick(260);assert.notEqual(art.style.transform,'rotate(0deg)');
 host.setPaused('modal',true);assert.equal(art.style.transform,'');assert.equal(jobs.size,0);tick(500);
 host.setPaused('modal',false);tick(60);assert.notEqual(art.style.transform,'rotate(0deg)');
 lid.event('pointerdown',{clientX:245,clientY:327});assert.equal(art.style.transform,'');
 lid.event('pointermove',{clientX:290,clientY:380});lid.event('pointerup',{clientX:290,clientY:380});tick(180);
 assert.notEqual(art.style.transform,'');assert.deepEqual(calls,[]);
 host.destroy();assert.equal(jobs.size,0);
}));

test('D089 spaced elimination geometry, rotating target and composite flame tip',async()=>{
 const {eliminationLayout,eliminationZone,eliminationTarget,balloonPose,toolContact}=await import('../src/child/microgames/shared/elimination-geometry.mjs');
 const {POKE,BURN}=await import('../src/child/microgames/shared/elimination-config.mjs');
 const screen={width:390,height:844},field={width:350,height:590};
 const a=eliminationLayout('poke',screen,field,POKE.defaults,3),b=eliminationLayout('burn',screen,field,BURN.defaults,3);
 assert.ok(a.gap>=a.row*.2&&b.gap>=b.row*.2);assert.equal(b.flameH,b.stickH*.5);
 const pose=balloonPose(400,1,POKE.defaults);assert.notDeepEqual(pose,balloonPose(400,0,POKE.defaults));assert.deepEqual(balloonPose(400,1,POKE.defaults,true),{dx:0,dy:0,angle:0});
 const z=eliminationZone({left:20,top:50,width:50,height:60},pose,POKE.defaults,true),v={left:0,top:0,right:400,bottom:400};
 assert.equal(eliminationTarget({x:z.x,y:z.y},[{id:'a',zone:z}],v),'a');
 assert.equal(eliminationTarget({x:20,y:108},[{id:'a',zone:z}],v),null);
 assert.equal(eliminationTarget({x:z.x,y:z.y},[{id:'a',zone:z}],{...v,top:200}),null);
 assert.equal(toolContact({x:100,y:200},b,false).y,200-b.toolH/2+b.flameH*.52);
 assert.equal(toolContact({x:100,y:200},a,true).y,200-a.toolH/2);
});

for(const game of ['poke-answers','burn-answers'])test('D089 '+game+' continuous drag, final save, retry, pause and cleanup',()=>withActionDom(({mount,calls,tick,finish,jobs,screen})=>{
 const poke=game==='poke-answers';
 const {host,answer,tool,layer}=mount(game,{returnMs:100,...(poke?{popMs:200,driftX:0,driftY:0,rotation:0}:{burnMs:200})},{},choiceQuestion,true);
 const h=parseFloat(tool.style.height),start={clientX:150,clientY:370};
 const y=50+h*(poke?.79:.82)-(poke?0:parseFloat(tool.children[1].style.height)*.52);
 tool.event('pointerdown',start);tool.event('pointermove',{clientX:250,clientY:y});assert.deepEqual(calls,[]);
 tool.event('pointermove',{clientX:40,clientY:y});assert.deepEqual(calls,[]);
 assert.equal(answer('true').disabled,true);
 if(poke)assert.equal(layer.children.find(n=>n.className.includes('effect-answer-burst')).children.length,22);
 else{tick(80);assert.match(answer('true').children[0].style.clipPath,/inset/);assert.ok(layer.children.some(n=>n.className.includes('effect-ember')))}
 assert.equal(tool.capture,1);tool.event('pointermove',{clientX:40,clientY:y});assert.deepEqual(calls,[]);
 tool.event('pointermove',{clientX:40,clientY:y+95});assert.deepEqual(calls,['save:retry']);assert.equal(tool.capture,1);tool.event('pointerup',{clientX:40,clientY:y+95});
 host.setPaused('modal',true);tick(500);assert.deepEqual(calls,['save:retry']);host.setPaused('modal',false);tick(300);
 assert.equal(answer('true').style.visibility,'hidden');assert.equal(answer('b').style.visibility,'hidden');assert.deepEqual(calls,['save:retry','feedback:retry']);finish();
 for(const id of ['true','b','false'])assert.equal(answer(id).style.visibility,'');
 answer('true').event('click',{detail:0});tick(300);answer('false').event('click',{detail:0});assert.equal(calls.at(-1),'save:correct');
 host.destroy();tick(1000);assert.equal(calls.at(-1),'save:correct');assert.equal(jobs.size,0);assert.equal(screen.children.length,1);
}));
test('D089 elimination reduced motion and True/False tap are immediate',()=>withActionDom(({mount,calls,finish,jobs})=>{
 for(const id of ['poke-answers','burn-answers']){
  const q={kind:'trueFalse',correct:true},g=mount(id,{}, {singleTap:true},q);
  g.answer('false').event('click');assert.deepEqual(calls.slice(-2),['save:correct','feedback:correct']);finish();g.host.destroy();
 }
 assert.equal(jobs.size,0);
},{reduced:true}));
test('D089 step alternates skin tones and covers all four; impact phase geometry',async()=>{
 const {nextFoot,stompPose}=await import('../src/child/microgames/step-answer/game.mjs'),{STEP}=await import('../src/child/microgames/step-answer/config.mjs');
 const p={},files=Array.from({length:8},()=>nextFoot(p,0,()=>.3));
 assert.equal(new Set(files.slice(0,4)).size,4);assert.equal(new Set(files.slice(4)).size,4);
 for(let i=1;i<files.length;i++)assert.notEqual(files[i].includes('dark'),files[i-1].includes('dark'));
 assert.equal(nextFoot(p,4),'foot-shoe-dark.png');const c=STEP.defaults;
 assert.equal(stompPose(0,c).impact,false);assert.equal(stompPose(c.descentMs,c).impact,true);
 assert.equal(stompPose(c.descentMs+c.squashMs,c).squash,c.squash);assert.equal(stompPose(c.descentMs+c.squashMs+c.holdMs+c.retractMs,c).done,true);assert.equal(stompPose(150,c,true).done,true);
});
test('D089 step saves first, impacts only selected answer, retracts before feedback, preserves retry and teardown',()=>withActionDom(({mount,calls,tick,finish,jobs,screen})=>{
 const {host,answer,layer}=mount('step-answer',{descentMs:100,squashMs:80,holdMs:100,retractMs:100,footVariant:4},{},choiceQuestion,true);
 answer('true').event('click',{detail:0});assert.deepEqual(calls,['save:retry']);assert.ok(layer.children[0].src.endsWith('foot-shoe-dark.png'));
 answer('b').event('click');tick(200);
 assert.ok(parseFloat(answer('true').children[0].style.transform.slice(7))<1);
 assert.equal(answer('b').children[0].style.transform,'');assert.ok(layer.children.some(n=>n.className.includes('effect-answer-burst')));
 host.setPaused('modal',true);tick(500);assert.deepEqual(calls,['save:retry']);host.setPaused('modal',false);tick(300);
 assert.equal(layer.children.length,0);assert.deepEqual(calls,['save:retry','feedback:retry']);finish();assert.equal(answer('true').children[0].style.transform,'');
 answer('b').event('click');assert.equal(calls.at(-1),'save:correct');host.destroy();tick(800);assert.equal(jobs.size,0);assert.equal(screen.children.length,1);
}));
test('D089 step reduced motion avoids foot travel and particles, still saves before feedback',()=>withActionDom(({mount,calls,tick,finish,jobs})=>{
 const {host,answer,layer}=mount('step-answer',{});
 answer('b').event('click',{detail:0});assert.deepEqual(calls,['save:correct']);assert.equal(layer.children[0].hidden,true);
 tick(200);assert.equal(layer.children.length,0);assert.deepEqual(calls,['save:correct','feedback:correct']);finish();host.destroy();assert.equal(jobs.size,0);
},{reduced:true}));
test('D089 recolorable balloon copies preserve owner overlays and independent fills',async()=>{
 const {balloonArtwork,flameArtwork}=await import('../src/child/microgames/shared/elimination-art.mjs');
 const old=globalThis.document;
 function makeTemplate(){
  const body={style:{fill:'#ff5a51'},removeAttribute(){this.removed=true}},highlight={style:{fill:'#ffffff'},removeAttribute(){this.removed=true}};
  return {body,highlight,attrs:{},querySelector:()=>body,querySelectorAll:()=>[body,highlight],removeAttribute(){},setAttribute(key,value){this.attrs[key]=value}};
 }
 const source=makeTemplate();
 globalThis.document={importNode:()=>makeTemplate()};
 try{const a=balloonArtwork('#ffa351',source),b=balloonArtwork('#40b9c5',source);
  assert.equal(a.body.style.fill,'#ffa351');assert.equal(b.body.style.fill,'#40b9c5');assert.equal(source.body.style.fill,'#ff5a51');
  assert.equal(a.highlight.style.fill,'#ffffff');assert.ok(a.body.removed);assert.equal(flameArtwork(source).attrs.class,'elimination-flame');
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
});
test('D089 missed and canceled tool drag returns harmlessly; synthesized release cannot eliminate',()=>withActionDom(({mount,tick,calls,jobs})=>{
 for(const id of ['poke-answers','burn-answers']){
  const g=mount(id,{returnMs:100});
  g.tool.event('pointerdown',{clientX:150,clientY:370});g.tool.event('pointermove',{clientX:250,clientY:300});g.tool.event('pointerup',{clientX:250,clientY:300});
  assert.equal(g.tool.disabled,true);tick(180);assert.equal(g.tool.disabled,false);
  for(const b of g.buttons)assert.equal(b.style.visibility,'');
  g.tool.event('pointerdown',{clientX:150,clientY:370});g.tool.event('pointercancel');tick(180);
  assert.deepEqual(calls,[]);g.host.destroy();assert.equal(jobs.size,0);
 }
}));


test('D090 rotation geometry: bounded conditional snap, opposing choices, vertical fit and multiline',async()=>{
 const {alignment,wheelLayout,sectorPath}=await import('../src/child/microgames/shared/rotation-geometry.mjs');
 const {ROTATING}=await import('../src/child/microgames/shared/rotation-config.mjs');
 assert.deepEqual(alignment(82,'arrow',15),{index:1,delta:8});
 assert.deepEqual(alignment(280,'arrow',15),{index:0,delta:-10});
 assert.equal(alignment(45,'arrow',15),null);
 assert.deepEqual(alignment(350,'wheel',15),{index:0,delta:10});
 assert.equal(alignment(90,'wheel',15),null);
 const measure=(s,f)=>s.length*f*.5;
 const fit=wheelLayout(300,400,['True','False'],ROTATING.defaults,measure);
 assert.ok(fit.R>150);assert.ok(2*fit.R*Math.sin(fit.span*Math.PI/360)<=300);
 assert.ok(sectorPath(fit.R,fit.r,fit.span,8).endsWith(' Z'));
 const label="A real authored phrase with several more words";const multi=wheelLayout(300,400,[label,"Another phrase"],ROTATING.defaults,measure);assert.equal(multi.lines[0].length,2);assert.equal(multi.lines[0].join(" "),label);
 assert.throws(()=>ROTATING.configure({arcAngle:89}));
 assert.equal(wheelLayout(120,100,['Very long unbreakable text'.repeat(50),'Other'],ROTATING.defaults,measure),null);
});
test('D090 arrow auto spins, stops, conditionally snaps, explicit check and retry',()=>withActionDom(({mount,tick,calls,finish,jobs})=>{
 const q={kind:'trueFalse',correct:true},g=mount('rotate-arrow',{cycleMs:2000,snapMs:100},{},q);
 assert.equal(g.action.enabled,false);tick(480);g.rotationTool.event('click');tick(140);
 assert.equal(g.action.enabled,true);assert.deepEqual(calls,[]);g.action.fn();
 assert.deepEqual(calls,['save:retry','feedback:retry']);finish();
 tick(1480);g.rotationTool.event('click');tick(140);assert.equal(g.action.enabled,true);g.action.fn();
 assert.equal(calls.at(-2),'save:correct');g.host.destroy();assert.equal(jobs.size,0);
}));
test('D090 wheel hold, release, far stop, modal cancellation and accessible check',()=>withActionDom(({mount,tick,calls,jobs})=>{
 const q={kind:'trueFalse',correct:true},g=mount('rotating-answers',{cycleMs:2000,snapMs:100},{},q);
 assert.equal(g.action.enabled,false);g.rotationTool.event('pointerdown');tick(100);g.rotationTool.event('pointerup');assert.equal(g.action.enabled,false);
 g.rotationTool.event('pointerdown');tick(380);g.rotationTool.event('pointerup');tick(140);assert.equal(g.action.enabled,true);assert.deepEqual(calls,[]);
 g.host.setPaused('modal',true);assert.equal(g.action.enabled,false);g.host.setPaused('modal',false);
 g.answer('true').event('click',{detail:0});assert.equal(g.action.enabled,true);g.action.fn();assert.equal(calls[0],'save:correct');
 g.host.destroy();assert.equal(jobs.size,0);
}));
test('D090 reduced motion provides static selection and check; defaults are updated',async()=>{
 const {STEP}=await import('../src/child/microgames/step-answer/config.mjs'),{BURN}=await import('../src/child/microgames/shared/elimination-config.mjs');
 assert.deepEqual([STEP.defaults.descentMs,STEP.defaults.squashMs,STEP.defaults.holdMs,STEP.defaults.retractMs],[313,100,188,313]);
 assert.deepEqual([BURN.defaults.burnMs,BURN.defaults.flameOverlap,BURN.defaults.flameScale,BURN.defaults.particles],[1250,.1,.5,60]);
 withActionDom(({mount,calls,jobs})=>{const g=mount('rotating-answers',{}, {},{kind:'trueFalse',correct:true});g.answer('true').event('click');g.action.fn();assert.equal(calls[0],'save:correct');g.host.destroy();assert.equal(jobs.size,0)},{reduced:true});
});

test('D091 moving games use compact question area, measured wrapping and stable correct-containing subsets',async()=>{
 const {balancedLines,entryHeight,swimDistance,caughtRotation,bounceStep}=await import('../src/child/microgames/shared/moving-geometry.mjs');
 assert.deepEqual(balancedLines('David and Goliath',10,s=>s.length),['David and','Goliath']);
 assert.equal(balancedLines('longunbreakable',6,s=>s.length),null);
 assert.equal(swimDistance(.16),.10);assert.equal(swimDistance(.68),.71);
 assert.equal(caughtRotation(-1,80),80);assert.equal(caughtRotation(1,80),-80);
 assert.equal(entryHeight(50,250,40,[{y:150,half:65}],null,.25,()=>.5),null);
 const y=entryHeight(40,260,30,[{y:80,half:30}],80,.25,()=>.5);assert.ok(y>=146);
 const balls=[{x:100,y:100,r:20,vx:50,vy:0},{x:145,y:100,r:20,vx:-50,vy:0}];
 bounceStep(balls,300,300,.1);assert.ok(balls[0].vx<0&&balls[1].vx>0);assert.ok(balls[1].x-balls[0].x>=40);
 for(const id of ['fish-answer','car-answers','bouncing-answers','rotate-arrow','rotating-answers'])assert.equal(microgameById(choiceQuestion,id).questionPreset,'compact');
 const q={...choiceQuestion,choices:[...choiceQuestion.choices,{id:'d',text:'Fourth answer'}]},state=newPresentation(q,()=>0);
 const host=createMicrogameHost({question:q,initial:state,maxChoices:4,makeGame:({chooseOptions})=>{
  for(const count of [2,3,4]){const subset=chooseOptions(count);assert.equal(subset.length,count);assert.ok(subset.some(o=>o.id==='b'));assert.deepEqual(subset.map(o=>o.id),displayedChoiceIds(q,state,count))}
  return {start(){},resume(){},destroy(){}}
 },onUpdate(){},onFeedback(){},onSolved(){}});
 host.start();host.destroy();
});
test('D093 bouncing incorrect taps show immediate feedback without a splat and restore same choices',()=>withActionDom(({mount,root,tick,calls,finish,jobs})=>{
 const g=mount('bouncing-answers',{splatMs:300},{},{kind:'trueFalse',correct:true});
 const field=root.children[0],scene=field.children.at(-1),ids=scene.children.map(n=>n.dataset.answer);
 assert.equal(field.dataset.static,'false');assert.equal(ids.length,2);
 scene.children.find(n=>n.dataset.answer==='false').event('click');
 assert.deepEqual(calls,['save:retry','feedback:retry']);assert.ok(!scene.children.some(n=>n.className==='moving-splat'));finish();
 assert.deepEqual(scene.children.map(n=>n.dataset.answer),ids);g.host.destroy();assert.equal(jobs.size,0);
}));
test('D091 car wrong answer immediately shows feedback; static alternative stays accessible',()=>withActionDom(({mount,root,tick,calls,finish,jobs})=>{
 const g=mount('car-answers',{}, {staticSelection:true},{kind:'trueFalse',correct:true});
 const field=root.children[0],scene=field.children.at(-1);assert.equal(field.dataset.static,'true');
 scene.children.find(n=>n.dataset.answer==='false').event('click');assert.deepEqual(calls,['save:retry','feedback:retry']);finish();
 scene.children.find(n=>n.dataset.answer==='true').event('click');assert.equal(calls.at(-2),'save:correct');g.host.destroy();assert.equal(jobs.size,0);
}));
test('D091 rotating wrong answer retains wheel alignment during retry',()=>withActionDom(({mount,root,calls,finish})=>{
 const g=mount('rotating-answers',{}, {staticSelection:true},{kind:'trueFalse',correct:true});
 g.answer('false').event('click',{detail:0});const before=root.children[0].dataset.selected;
 g.action.fn();assert.deepEqual(calls,['save:retry','feedback:retry']);finish();
 assert.equal(root.children[0].dataset.selected,before);assert.equal(g.action.enabled,true);g.host.destroy();
}));
test('D091 moving car saves before zoom, then cancels stale frames on destruction',()=>withActionDom(({mount,root,tick,calls,jobs})=>{
 const g=mount('car-answers',{zoomMs:400},{},{kind:'trueFalse',correct:true});
 const field=root.children[0],scene=field.children.at(-1);
 assert.equal(field.dataset.static,'false');tick(1700);
 scene.children.find(n=>n.dataset.answer==='true').event('click');assert.deepEqual(calls,['save:correct']);
 tick(200);assert.deepEqual(calls,['save:correct']);g.host.destroy();tick(500);
 assert.deepEqual(calls,['save:correct']);assert.equal(jobs.size,0);
}));
test('D091 fish without loaded artwork uses readable answer buttons',()=>withActionDom(({mount,root,calls,jobs})=>{
 const g=mount('fish-answer',{}, {},{kind:'trueFalse',correct:true});
 const field=root.children[0];assert.equal(field.dataset.static,'true');
 field.children.at(-1).children.find(n=>n.dataset.answer==='true').event('click');assert.deepEqual(calls,['save:correct','feedback:correct']);g.host.destroy();assert.equal(jobs.size,0);
}));

test('D092 Food Slice flight bag cycles all three identities without adjacent repeats',async()=>{
 const {createFlightBag}=await import('../src/child/microgames/food-slice/physics.mjs');
 const ids=['a','b','c'],next=createFlightBag(ids,()=>.999);
 const sequence=Array.from({length:18},next);
 for(let i=0;i<sequence.length;i+=3)assert.deepEqual(sequence.slice(i,i+3).sort(),ids);
 for(let i=1;i<sequence.length;i++)assert.notEqual(sequence[i],sequence[i-1]);
 for(const kind of ['trueFalse','singleWordChoice','multipleChoice','fillBlank'])assert.equal(microgameById({kind},'food-slice').maxChoices,3);
});
test('D092 Unscramble is eligible only for alphabetic one-word correct answers, regardless of decoys',async()=>{
 const {wordLetters,eligibleWord,scrambleLayout}=await import('../src/child/microgames/unscramble/geometry.mjs');
 const q={...choiceQuestion,choices:[{id:'a',text:'A long phrase'},{id:'b',text:'David'},{id:'c',text:'Another phrase'}]};
 for(const kind of ['singleWordChoice','multipleChoice','fillBlank'])assert.ok(microgameById({...q,kind},'unscramble'));
 for(const kind of ['trueFalse','matching','sequence','multipleSelect','categorization'])assert.equal(eligibleWord({...q,kind}),false);
 for(const text of ['David and Saul','42','one-word',' David ','','ß'])assert.equal(wordLetters(text),null);
 assert.deepEqual(wordLetters('David'),['D','A','V','I','D']);
 const plan=scrambleLayout(7,320,340,{letterSize:82,squareSize:56,separation:12},()=>.5);assert.ok(plan);assert.ok(plan.tile>=48&&plan.square>=28);
 for(const [i,p] of plan.points.entries()){assert.ok(p.x>=0&&p.y>=0&&p.x+plan.tile<=320&&p.y+plan.tile<=plan.fieldHeight);for(const q of plan.points.slice(i+1))assert.ok(Math.abs(p.x-q.x)>=plan.tile||Math.abs(p.y-q.y)>=plan.tile)}
 assert.equal(scrambleLayout(14,240,110,{letterSize:82,squareSize:56,separation:12}),null);
});
test('D092 Unscramble repeated letters are interchangeable; wrong tap preserves progress and final saves once',()=>withActionDom(({mount,root,tick,calls,finish,jobs})=>{
 const q={...choiceQuestion,choices:[{id:'a',text:'A longer phrase'},{id:'b',text:'David'},{id:'c',text:'Saul'}]};
 const g=mount('unscramble',{staggerMs:0,popMs:0,transferMs:100},{},q);
 const [progress,scene]=root.children[0].children,find=letter=>scene.children.filter(n=>n.dataset.letter===letter&&!n.hidden);
 assert.equal(root.children[0].dataset.fallback,'false');assert.equal(find('D').length,2);
 find('D')[1].event('click');tick(140);assert.equal(progress.children[0].textContent,'D');assert.deepEqual(calls,[]);
 find('I')[0].event('click');assert.deepEqual(calls,['feedback:retry']);finish();
 assert.equal(progress.children[0].textContent,'D');assert.equal(find('I').length,1);
 for(const letter of ['A','V','I']){find(letter)[0].event('click');tick(140)}
 find('D')[0].event('click');assert.equal(calls.at(-1),'save:correct');
 tick(140);assert.equal(calls.at(-1),'feedback:correct');assert.equal(progress.children.map(n=>n.textContent).join(''),'DAVID');
 finish();g.host.destroy();assert.equal(jobs.size,0);assert.equal(calls.filter(x=>x==='save:correct').length,1);
}));
test('D092 elliptical blob collision uses visible height; legends never exceed two rows',async()=>{
 const {blobRadii,bounceStep,legendRows}=await import('../src/child/microgames/shared/moving-geometry.mjs');
 const r=blobRadii(100,false);assert.ok(r.ry<30&&r.rx>49);assert.equal(blobRadii(100,true).ry,50);
 const items=[{...r,x:100,y:100,vx:0,vy:20},{...r,x:100,y:170,vx:0,vy:-20}];
 bounceStep(items,300,300,.1);assert.equal(items[0].vy,20);bounceStep(items,300,300,.4);assert.ok(items[0].vy<0);
 const options=['David','Saul','Jesse','Goliath'].map((label,i)=>({id:String(i),label}));
 assert.equal(legendRows(options,300,s=>s.length*10).length,2);
 assert.equal(legendRows(options.map(o=>({...o,label:'ImpossibleWithoutWrapping'})),300,s=>s.length*10),null);
});
test('D092 hook sizing derives from body height and mirrors both anchors',async()=>{
 const {hookGeometry}=await import('../src/child/microgames/shared/moving-geometry.mjs');
 const a={ratio:2,eye:{x:.2,y:.1,diameter:.03},tip:{x:.75,y:.6}};
 const right=hookGeometry(a,48,1.5,1),left=hookGeometry(a,48,1.5,-1);
 assert.equal(right.height,72);assert.equal(right.width,36);assert.equal(left.tip.x,.25);assert.equal(left.eye.x,.8);assert.equal(left.eye.diameter,.03);assert.equal(left.mirror,true);assert.equal(right.mirror,false);
});
test('D092 correct Verse Splat impact persists through feedback, then is removed on destroy',()=>withActionDom(({mount,root,tick,calls,finish,jobs})=>{
 const g=mount('bouncing-answers',{splatMs:300},{},{kind:'trueFalse',correct:true});
 const scene=root.children[0].children.at(-1);scene.children.find(n=>n.dataset.answer==='true').event('click');
 const burst=scene.children.find(n=>n.className.includes('effect-splat-burst'));assert.ok(burst.children.length>=7&&burst.children.length<=10);
 const splat=scene.children.find(n=>n.className==='moving-splat');assert.match(splat.style.maskImage,/answer-impact-splat\.svg/);
 tick(340);assert.equal(splat.style.opacity,'1');assert.ok(scene.children.includes(splat));assert.equal(calls.at(-1),'feedback:correct');
 finish();assert.ok(scene.children.includes(splat));g.host.destroy();assert.equal(jobs.size,0);assert.ok(!scene.children.includes(splat));
}));
test('D092 other visible cars keep moving while correct car exits and during feedback',()=>{const random=Math.random;Math.random=()=>.999;try{withActionDom(({mount,root,tick,calls,jobs})=>{
 const g=mount('car-answers',{zoomMs:400},{},{kind:'trueFalse',correct:true});const scene=root.children[0].children.at(-1);
 tick(1700);const correct=scene.children.find(n=>n.dataset.answer==='true'),other=scene.children.find(n=>n.dataset.answer==='false');
 assert.equal(other.style.visibility,'');const before=other.style.transform;correct.event('click');tick(160);assert.notEqual(other.style.transform,before);
 tick(280);assert.equal(calls.at(-1),'feedback:correct');const after=other.style.transform;tick(120);assert.notEqual(other.style.transform,after);
 tick(7000);assert.equal(other.style.visibility,'hidden');const last=other.style.transform;tick(3000);assert.equal(other.style.transform,last);g.host.destroy();assert.equal(jobs.size,0);
})}finally{Math.random=random}});

test('D093 geometry: 3rd legend matches left column, car min 5 wheels, taut retrieval',async()=>{
 const {legendRows,carBodyWidth,retrievalTip}=await import('../src/child/microgames/shared/moving-geometry.mjs');
 const items=['David','Saul','Jesse'].map((label,i)=>({id:String(i),label}));
 const rows=legendRows(items,300,s=>s.length*10);assert.equal(rows.length,2);assert.equal(rows[1][0].half,true);assert.deepEqual(retrievalTip({x:80,y:100},40,1,50,5),{x:35,y:-50});
 assert.ok(carBodyWidth(96,.25,5,10,20)===120);
 const {registerKnock,doorLayout}=await import('../src/child/microgames/knock-door/geometry.mjs');
 const {DOOR}=await import('../src/child/microgames/knock-door/config.mjs'),c=DOOR.defaults;
 let k=registerKnock(null,'a',0,c);k=registerKnock(k.next,'a',500,c);assert.equal(k.complete,false);assert.equal(registerKnock(k.next,'a',1000,c).complete,true);
 assert.equal(registerKnock(k.next,'b',600,c).next.count,1);assert.equal(registerKnock(k.next,'a',1001,c).next.count,1);
 for(const count of [2,3,4]){const opts=Array.from({length:count},(_,i)=>({id:String(i),label:'David'}));const plan=doorLayout(opts,320,400,.8,c,(s,f)=>s.length*f*.55);assert.ok(plan);assert.equal(plan.items.length,count);for(const {door,label} of plan.items){assert.ok(door.y>=label.y+label.h);assert.ok(door.y+door.h<=400);assert.ok(door.w>=56)}}
 assert.equal(doorLayout(items,220,90,.8,c,(s,f)=>s.length*f*.55),null);
});

test('D093 door: rhythm, labels, wrong wobble, correct open, modal pause, and teardown',()=>withActionDom(async({mount,root,calls,tick,finish,jobs})=>{
 let clock=0,closed=0,poses=[],transforms=[];
 const renderer={canvas:document.createElement('canvas'),aspect:.8,duration:2.5,layout(){},pose:(id,t)=>poses.push([id,t]),transform:(id,p)=>transforms.push([id,p]),render(){},destroy(){closed++}};
 const g=mount('knock-door',{}, {},{kind:'trueFalse',correct:true},false,{loadRenderer:async()=>renderer,now:()=>clock});
 await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();
 const board=root.children[0].children[1],hit=id=>board.children.find(n=>n.dataset.answer===id);
 board.children.find(n=>n.className==='door-label').event('click');assert.deepEqual(calls,[]);
 hit('false').event('click');clock+=200;hit('false').event('click');assert.deepEqual(calls,[]);
 clock+=200;hit('false').event('click');assert.deepEqual(calls,['save:retry']);tick(400);assert.equal(calls.at(-1),'feedback:retry');assert.equal(poses.length,0);assert.ok(transforms.some(([,p])=>p?.angle));finish();
 clock+=600;hit('true').event('click');clock+=200;hit('true').event('click');g.host.setPaused('modal',true);g.host.setPaused('modal',false);clock+=200;hit('true').event('click');assert.equal(calls.at(-1),'solved:false');clock+=200;hit('true').event('click');clock+=200;hit('true').event('click');assert.equal(calls.at(-1),'save:correct');
 g.host.setPaused('modal',true);tick(2000);assert.equal(calls.at(-1),'save:correct');g.host.setPaused('modal',false);tick(1200);assert.deepEqual(poses.at(-1),['true',2.5]);assert.equal(calls.at(-1),'feedback:correct');g.host.destroy();assert.equal(closed,1);assert.equal(jobs.size,0);
}));

test('D093 door failed renderer falls back to usable authored choices',()=>withActionDom(async({mount,root,calls,jobs})=>{
 const g=mount('knock-door',{}, {},{kind:'trueFalse',correct:true},false,{loadRenderer:async()=>{throw Error('WebGL unavailable')}});
 for(let i=0;i<8;i++)await Promise.resolve();
 const fallback=root.children[0].children[2];assert.equal(fallback.hidden,false);fallback.children.find(n=>n.dataset.answer==='true').event('click');assert.deepEqual(calls,['save:correct','feedback:correct']);g.host.destroy();assert.equal(jobs.size,0);
}));
