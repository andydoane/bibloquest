import test from 'node:test';
import assert from 'node:assert/strict';
import {readingWordCount,pacingThreshold,pacingEligible,createPacingVisit,renderBiteWords} from '../src/child/reading-engagement.mjs';
import {feedbackDiameter,feedbackCenter} from '../src/child/layout.mjs';
import {freshProgress,finishScreen,startDay,checkActivity} from '../src/child/journey.mjs';

const day={
 reading:{reference:'Genesis 1:1, 3',blocks:[
  {kind:'section',reference:'Genesis 1'},
  {kind:'verse',verse:1,text:'God created the heavens and the earth.',segments:[{runs:[{text:'God created the heavens and the earth.'}]}]},
  {kind:'gap',text:'Verses skipped in this reading'},
  {kind:'omitted',verse:2,text:'Verse omitted'},
  {kind:'verse',verse:3,text:'God said, “Let there be light.”'}
 ]},
 explanation:[{kind:'heading',text:'Not counted in the heading'},{kind:'paragraph',text:'God’s Word is life-giving.'},{kind:'quotation',text:'Listen and obey.'},{kind:'listItem',text:'Pray.'}]
};
test('pacing counts selected text only, not verse labels, attribution, headings, gaps or duplicated runs',()=>{
 assert.equal(readingWordCount('bible',day),13);
 assert.equal(readingWordCount('think',day),8);
 assert.equal(readingWordCount('prayer',day),0);
 assert.equal(pacingThreshold('bible',0),5000);
 assert.equal(pacingThreshold('think',100),20000);
 assert.equal(pacingThreshold('bible',800),45000);
 assert.equal(pacingThreshold('prayer',800),10000);
 for(const screen of ['ready','bite','story-reading','treasure-quiz','challenge'])assert.equal(pacingThreshold(screen,100),null);
});
test('foreground pacing clock excludes overlapping instruction, help, background, pagehide and blur',()=>{
 let now=0;const v=createPacingVisit(20000,{now:()=>now,initialPauses:['modal']});
 now=5000;assert.equal(v.elapsedMs,0);v.setPaused('modal',false);
 now=13000;assert.equal(v.elapsedMs,8000);
 v.setPaused('modal',true);now=23000;v.setPaused('hidden',true);v.setPaused('unfocused',true);v.setPaused('pagehide',true);
 now=60000;v.setPaused('modal',false);v.setPaused('hidden',false);v.setPaused('pagehide',false);
 assert.equal(v.elapsedMs,8000);v.setPaused('unfocused',false);now=72000;assert.equal(v.elapsedMs,20000);
 assert.equal(v.takeReminder(),false);v.destroy();now=99000;assert.equal(v.elapsedMs,20000);
});
test('an early tap offers exactly one invitation and never requires waiting, even if Keep Reading is chosen',()=>{
 let now=0;const v=createPacingVisit(10000,{now:()=>now});
 now=1000;assert.equal(v.takeReminder(),true);
 v.setPaused('modal',true);now=15000;assert.equal(v.elapsedMs,1000);v.setPaused('modal',false);
 assert.equal(v.takeReminder(),false);assert.equal(v.elapsedMs,1000); // Continue Anyway or another Continue remains immediate.
 v.destroy();assert.equal(v.takeReminder(),false);
 const next=createPacingVisit(10000,{now:()=>now});assert.equal(next.takeReminder(),true); // a separate visit
});
test('old/completed/revisited reading, Bible Bite, Get Ready, and visual preview are exempt',()=>{
 const base={guided:true,screen:'bible',progress:{started:true,pending:false,screen:'bible'}};
 assert.equal(pacingEligible(base),true);
 assert.equal(pacingEligible({...base,guided:false}),false);
 assert.equal(pacingEligible({...base,reviewing:true}),false);
 assert.equal(pacingEligible({...base,progress:{...base.progress,pending:true}}),false);
 assert.equal(pacingEligible({...base,progress:{...base.progress,screen:'think'}}),false);
 for(const screen of ['think','prayer'])assert.equal(pacingEligible({...base,screen,progress:{...base.progress,screen}}),true);
 for(const screen of ['ready','bite','story-reading','challenge','treasure-quiz'])assert.equal(pacingEligible({...base,screen,progress:{...base.progress,screen}}),false);
});
test('pacing cannot affect ordinary progress, scores, date gates or rewards',()=>{
 const date='2026-12-19';
 const start=checkActivity(finishScreen(startDay(freshProgress(),date),'ready'),date);
 const snapshot=JSON.stringify(start),pace=createPacingVisit(20000,{now:()=>0});
 assert.equal(pace.takeReminder(),true);assert.equal(JSON.stringify(start),snapshot);
 assert.equal(pace.takeReminder(),false);
 const completed=finishScreen(start,'bible');assert.equal(completed.pending,true);
 assert.equal(completed.screen,'bible');assert.deepEqual(completed.readingGems,[]);
 assert.equal(checkActivity(completed,date).screen,'think');
});
test('Bible Bite renders full exact text in actual inline words with whitespace, bounded rising delay and static redraw',()=>{
 const doc={createTextNode:text=>({textContent:text}),createElement:()=>({style:{setProperty(k,v){this[k]=v}}})};
 const classes=new Set(),node={ownerDocument:doc,classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)},replaceChildren(...nodes){this.children=nodes}};
 const source='Trust God’s Word.\n  He is good!';renderBiteWords(node,source);
 assert.equal(node.children.map(n=>n.textContent).join(''),source);assert.ok(classes.has('bite-animating'));
 const words=node.children.filter(n=>n.className==='bite-word');assert.deepEqual(words.map(n=>n.textContent),['Trust','God’s','Word.','He','is','good!']);
 assert.deepEqual(words.map(w=>w.style['--bite-delay']),['0ms','55ms','110ms','165ms','220ms','275ms']);
 renderBiteWords(node,source,{animate:false});assert.ok(!classes.has('bite-animating'));assert.equal(node.children.map(n=>n.textContent).join(''),source);
 renderBiteWords(node,Array(100).fill('word').join(' '));assert.equal(node.children.at(-1).style['--bite-delay'],'900ms');
});
test('gem target uses exactly the Challenge feedback diameter and stays in bounds on phone, tablet and landscape',()=>{
 for(const [width,height] of [[390,844],[768,1024],[844,390],[280,360]]){
  const area={left:10,top:20,width,height};
  const center=feedbackCenter(area,null,'challenge');
  assert.deepEqual(center,{x:width/2,y:height/2,diameter:feedbackDiameter(width,height,'challenge')});
  assert.ok(Math.abs(center.diameter-Math.min(width*.66,height*.33))<1e-9);
  assert.ok(center.x-center.diameter/2>=0&&center.x+center.diameter/2<=width);
  assert.ok(center.y-center.diameter/2>=0&&center.y+center.diameter/2<=height);
  const corner=feedbackCenter(area,{left:0,top:0,width:5,height:5});
  assert.equal(corner.x,corner.diameter/2);assert.equal(corner.y,corner.diameter/2);
 }
});

import {createShell} from '../src/child/ui-shell.mjs';
test('shared native dialog offers two explicit choices, with Continue Anyway only on alternate dismissal',()=>{
 const before=globalThis.document;
 class Node{
  constructor(tag){this.tag=tag;this.childNodes=[];this.dataset={};this.handlers={};this.style={setProperty(k,v){this[k]=v}};this.open=false;this.isConnected=true}
  append(...nodes){for(const n of nodes){n.parent=this;this.childNodes.push(n)}}
  setAttribute(){}
  addEventListener(k,fn){this.handlers[k]=fn}
  getBoundingClientRect(){return {left:0,top:0,width:390,height:844}}
  querySelector(){return this.childNodes.find(n=>n.tag==='dialog'&&n.open)??null}
  focus(){doc.activeElement=this}
  remove(){this.parent.childNodes=this.parent.childNodes.filter(n=>n!==this);this.isConnected=false}
  showModal(){this.open=true}
  close(){if(!this.open)return;this.open=false;this.handlers.close?.()}
  click(){this.handlers.click?.()}
 }
 const doc={createElement:tag=>new Node(tag),addEventListener(){},activeElement:null};
 globalThis.document=doc;
 try{
  const app=doc.createElement('main'),events=[];
  const shell=createShell({app,onModalChange:value=>events.push(value)});
  const open=()=>shell.dialog('Take Your Time',doc.createElement('p'),{action:'Keep Reading',alternateAction:'Continue Anyway',onDismiss:reason=>events.push(reason)});
  let dialog=open();assert.equal(dialog.childNodes[1].textContent,'Keep Reading');assert.equal(dialog.childNodes[2].textContent,'Continue Anyway');
  dialog.childNodes[1].click();assert.deepEqual(events,[true,'primary',false]);
  dialog=open();dialog.childNodes[2].click();dialog.childNodes[2].click();
  assert.deepEqual(events,[true,'primary',false,true,'alternate',false]);assert.equal(app.childNodes.length,0);
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
});
