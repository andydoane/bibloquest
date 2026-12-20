import test from 'node:test';
import assert from 'node:assert/strict';
import {gemSlot,gemAsset,GEM_POSITIONS,GEM_WIDTH,validGems,addGem,wordMatches,cueClock,createReadingGems} from '../src/child/reading-gems.mjs';
import {freshProgress,seedTestProgress,readProgress,startDay,finishScreen,checkActivity,saveTrailStep,collectFinalKey,awardTreasure,finishTreasure,collectReadingGem} from '../src/child/journey.mjs';
const date='2026-12-18';
test('exactly two stable SVG slots per day, all twelve owner PNG assets',()=>{
 const slots=Array.from({length:6},(_,i)=>['scripture','explanation'].map(s=>gemSlot(i+1,s))).flat();
 assert.deepEqual(slots,Array.from({length:12},(_,i)=>i+1));
 assert.equal(gemSlot(0,'scripture'),null);assert.equal(gemSlot(7,'scripture'),null);assert.equal(gemSlot(1,'quiz'),null);
 assert.equal(GEM_POSITIONS.length,12);assert.ok(GEM_POSITIONS.every(([x,y])=>x>0&&x<100&&y>0&&y<100));
 assert.equal(GEM_WIDTH,14.8675/156.45474);
 assert.equal(gemAsset(1),'gems/gem-01.png');assert.equal(gemAsset(12),'gems/gem-12.png');
});
test('awards only accessible reading or explanation; no scores, date, gates or duplicates',()=>{
 let p=startDay(freshProgress(),date);
 assert.equal(collectReadingGem(p,1,'scripture'),p);
 p=checkActivity(finishScreen(p,'ready'),date);
 assert.equal(collectReadingGem(p,2,'scripture'),p);assert.equal(collectReadingGem(p,1,'explanation'),p);
 let next=collectReadingGem(p,1,'scripture');assert.deepEqual(next,{...p,readingGems:[1]});
 assert.equal(collectReadingGem(next,1,'scripture'),next);
 p=checkActivity(finishScreen(next,'bible'),date);p=collectReadingGem(p,1,'explanation');
 assert.deepEqual(p.readingGems,[1,2]);assert.deepEqual(readProgress(JSON.stringify(p)),p);
 for(const screen of ['think','bite','challenge','prayer','trail-task','trail']){
  if(screen==='trail-task')for(let i=1;i<=50;i++)p=saveTrailStep(p,i);
  p=finishScreen(p,screen);if(p.pending)p=checkActivity(p,date);
 }
 assert.deepEqual(p.readingGems,[1,2]);assert.equal(p.completedDates.length,1);
 assert.equal(collectReadingGem(p,1,'scripture'),p);assert.equal(collectReadingGem(p,2,'scripture'),p);
});
test('missed gems recover in completed stories, final key preserves all gems, no fabricated test or legacy gems',()=>{
 let p=seedTestProgress('ot55',6,date);assert.deepEqual(p.readingGems,[]);
 p=collectReadingGem(p,2,'explanation');assert.deepEqual(p.readingGems,[4]);
 let old={...p};delete old.readingGems;assert.deepEqual(readProgress(JSON.stringify(old)).readingGems,[]);
 p=startDay(p,date);p={...p,step:5,screen:'trail-task',trailSteps:50,trailFirstFoot:'left'};
 p=collectReadingGem(p,6,'scripture');p=collectFinalKey(p,date);
 assert.deepEqual(p.readingGems,[4,11]);p=finishTreasure(awardTreasure(p));const before=p;
 p=collectReadingGem(p,1,'scripture');p=collectReadingGem(p,6,'explanation');
 assert.deepEqual(p,{...before,readingGems:[1,4,11,12]});assert.deepEqual(readProgress(JSON.stringify(p)),p);
 assert.equal(collectReadingGem(p,6,'explanation'),p);
});
test('malformed, duplicate and future saved slots rejected; valid additions are sorted and idempotent',()=>{
 for(const readingGems of [null,{},[0],[13],[1,1],['1'],[1]])assert.throws(()=>readProgress(JSON.stringify({...freshProgress(),readingGems})));
 assert.ok(validGems([12,1]));assert.deepEqual(addGem([12],1),[1,12]);
 const a=[1];assert.equal(addGem(a,1),a);assert.equal(addGem(a,13),a);
});
test('candidate offsets preserve whole visible words and skip partial tokens, contractions and numbers',()=>{
 const text="Now Goliath's army stood. 1234 4words long-term shepherd.";
 assert.deepEqual(wordMatches(text).map(w=>w.word),['army','stood','shepherd']);
 for(const {word,start,end} of wordMatches(text))assert.equal(text.slice(start,end),word);
 assert.deepEqual(wordMatches('shepherd','a','b'),[]);
 assert.deepEqual(wordMatches('David and Goliath').map(w=>w.word),['David','Goliath']);
});
test('cue clock counts only active visibility and repeats every active second',()=>{
 const clock=cueClock();assert.equal(clock.tick(999,true),false);assert.equal(clock.tick(100000,false),false);
 assert.equal(clock.tick(1,true),true);assert.equal(clock.tick(999,true),false);assert.equal(clock.tick(1,true),true);
});
test('controller pauses/destroys timers, listeners and live region; never collects without a word',()=>{
 let tick,cleared=0,removed=0,now=0,collects=0;const listeners=new Map();
 const win={performance:{now:()=>now},setInterval:fn=>{tick=fn;return 1},clearInterval:()=>cleared++,clearTimeout:()=>{}};
 const doc={hidden:false,defaultView:win,createElement:()=>({setAttribute(){},remove(){removed++}})};
 const rect={top:0,bottom:200,left:0,right:100,width:100,height:200};
 const root={ownerDocument:doc,append(){}},scroll={getBoundingClientRect:()=>rect,addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
 const body={getBoundingClientRect:()=>rect,querySelectorAll:()=>[]};
 const controller=createReadingGems({root,scroll,sections:[{slot:1,body,collected:false}],onCollect:()=>++collects});
 controller.setPaused('modal',true);for(let i=0;i<50;i++){now+=250;tick()}
 controller.setPaused('modal',false);for(let i=0;i<50;i++){now+=250;tick()}
 assert.equal(collects,0);controller.destroy();controller.destroy();tick();assert.equal(cleared,1);assert.equal(removed,1);assert.equal(listeners.size,0);
});
for(const reducedMotion of [false,true])test('prepared words preserve DOM during cues and collection; awards precede reward; paused/teardown callbacks are inert (reduced motion '+reducedMotion+')',()=>{
 let now=0,tick,award=0,focus=0,seq=0;const timers=new Map(),durations=new Map();
 const rect={top:20,bottom:40,left:10,right:65,width:55,height:20};
 const viewport={top:0,bottom:200,left:0,right:200,width:200,height:200};
 const win={performance:{now:()=>now},matchMedia:()=>({matches:reducedMotion}),setInterval:fn=>{tick=fn;return 1},clearInterval(){},setTimeout:(fn,ms)=>{timers.set(++seq,fn);durations.set(seq,ms);return seq},clearTimeout:id=>{timers.delete(id);durations.delete(id)}};
 class Node{
  constructor(tag,data=''){this.tag=tag;this.data=data;this.children=[];this.handlers={};this.attributes={};this.dataset={};this.style={setProperty(k,v){this[k]=v}};this.classes=new Set();this.classList={add:c=>this.classes.add(c),remove:c=>this.classes.delete(c),toggle:(c,v)=>v?this.classes.add(c):this.classes.delete(c)}}
  get parentElement(){return this.parentNode}
  get textContent(){return this.tag==='#text'?this.data:this.children.map(c=>c.textContent).join('')}
  set textContent(value){this.children=[];this.append(new Node('#text',value))}
  append(...nodes){for(const n of nodes){n.parentNode=this;this.children.push(n)}}
  replaceWith(n){const p=this.parentNode,i=p.children.indexOf(this);p.children.splice(i,1,n);n.parentNode=p;this.parentNode=null}
  remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null}}
  splitText(at){const n=new Node('#text',this.data.slice(at));this.data=this.data.slice(0,at);const p=this.parentNode;n.parentNode=p;p.children.splice(p.children.indexOf(this)+1,0,n);return n}
  normalize(){}
  setAttribute(k,v){this.attributes[k]=v}
  removeAttribute(k){delete this.attributes[k];if(k==='tabindex')delete this.tabIndex}
  closest(){return this.tag==='help'?this:null}
  addEventListener(k,fn){this.handlers[k]=fn}
  removeEventListener(k,fn){if(this.handlers[k]===fn)delete this.handlers[k]}
  getBoundingClientRect(){return this.fakeRect??rect}
  getClientRects(){return this.fragmented?[rect,rect]:[this.getBoundingClientRect()]}
 }
 const p=new Node('p'),help=new Node('help');help.append(new Node('#text','Goliath'));p.append(help,new Node('#text',' Hidden broken shepherd stood.'));
 const body=new Node('article');body.append(p);body.querySelectorAll=()=>[p];
 const doc={defaultView:win,hidden:false,createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createTreeWalker:node=>{
  const walk=n=>n.tag==='#text'?[n]:n.children.flatMap(walk);const nodes=walk(node);let i=0;return{nextNode(){this.currentNode=nodes[i++];return this.currentNode}}
 },createRange:()=>({setStart(){},setEnd(){},getClientRects:()=>[rect],getBoundingClientRect:()=>rect})};
 const root=new Node('root');root.ownerDocument=doc;root.getBoundingClientRect=()=>viewport;
 body.ownerDocument=doc;const scroll={getBoundingClientRect:()=>viewport,addEventListener(){},removeEventListener(){},focus(){focus++}};
 const controller=createReadingGems({root,scroll,sections:[{slot:1,body,collected:false}],onCollect:slot=>{assert.equal(slot,1);assert.ok(!root.children.some(c=>c.className==='reading-gem-pop'));award++;return true},random:()=>0});
 const prepared=p.children.filter(c=>c.className==='reading-gem-candidate');
 assert.deepEqual(prepared.map(c=>c.dataset.word),['Hidden','broken','shepherd','stood']);
 assert.equal(p.textContent,'Goliath Hidden broken shepherd stood.');
 assert.equal(help.textContent,'Goliath');
 assert.ok(prepared.every(c=>!c.attributes.role&&c.tabIndex===undefined&&!c.handlers.click));
 // The first two candidates are not eligible at cue time (offscreen / wrapped).
 prepared[0].fakeRect={...rect,top:220,bottom:240};prepared[1].fragmented=true;
 const children=[...p.children],word=prepared[2],wordChildren=[...word.children];
 const assertStable=()=>{
  assert.equal(p.children.length,children.length);children.forEach((node,i)=>assert.equal(p.children[i],node));
  assert.equal(word.children.length,wordChildren.length);wordChildren.forEach((node,i)=>assert.equal(word.children[i],node));
 };
 for(let i=0;i<3;i++){now+=250;tick()}
 assert.ok(prepared.every(c=>!c.classes.has('reading-gem-word')));
 now+=250;tick();
 assert.ok(word.classes.has('reading-gem-word'));assert.equal(word.attributes.role,'button');assert.equal(word.tabIndex,0);
 assert.equal(prepared.filter(c=>c.classes.has('reading-gem-word')).length,1);
 assertStable();
 const staleClick=word.handlers.click;
 // Repeat the wave without inserting/replacing any inline nodes.
 for(let i=0;i<4;i++){now+=250;tick()}
 assertStable();
 controller.setPaused('modal',true);word.handlers.click();assert.equal(award,0);assert.ok(!word.classes.has('gem-waving'));
 controller.setPaused('modal',false);doc.activeElement=word;word.handlers.keydown({key:'Enter',preventDefault(){}});
 assert.equal(award,1);assert.equal(focus,1);assert.equal(p.textContent,'Goliath Hidden broken shepherd stood.');assertStable();assert.ok(!word.classes.has('reading-gem-word'));assert.equal(word.attributes.role,undefined);assert.equal(word.tabIndex,undefined);assert.equal(word.handlers.click,undefined);
 const pop=root.children.find(c=>c.className==='reading-gem-pop');
 assert.ok(pop);assert.ok(pop.children[0].src.endsWith('/gems/gem-01.png'));
 assert.equal(pop.style.left,'50%');assert.equal(pop.style.top,'50%');
 assert.equal(pop.style['--gem-origin-x'],'-62.5px');assert.equal(pop.style['--gem-origin-y'],'-70px');
 assert.equal(pop.style['--gem-start-scale'],'0.28');
 const duration=reducedMotion?450:1200;assert.deepEqual([...durations.values()],[duration]);
 const stale=[...timers.values()][0];now+=100;controller.setPaused('hidden',true);controller.setPaused('modal',true);
 assert.ok(pop.classes.has('gem-pop-paused'));assert.equal(timers.size,0);stale();assert.ok(root.children.includes(pop));
 now+=5000;controller.setPaused('hidden',false);assert.ok(pop.classes.has('gem-pop-paused'));assert.equal(timers.size,0);
 controller.setPaused('modal',false);assert.ok(!pop.classes.has('gem-pop-paused'));assert.deepEqual([...durations.values()],[duration-100]);
 const late=[...timers.values()][0];
 staleClick();assert.equal(award,1);controller.destroy();late();staleClick();assert.equal(award,1);assert.equal(root.children.length,0);
 assert.equal(p.textContent,'Goliath Hidden broken shepherd stood.');assert.ok(!p.children.some(c=>c.className==='reading-gem-candidate'));assert.equal(p.children[0],help);
});
