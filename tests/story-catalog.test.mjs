import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {STORIES,STORY_PATHS,storyById,pathById,pathForStory,stepPath,swipeDirection,storyStatus,storySummary} from '../src/child/story-catalog.mjs';
import {freshProgress,readProgress,seedTestProgress,startDay,finishScreen,checkActivity,status} from '../src/child/journey.mjs';
import {COLORS,devotionalPalette} from '../src/child/layout.mjs';
import {pathView,createPathCarousel,storyListView,storyDetailView} from '../src/child/story-selection.mjs';

const lesson={id:'ot55',storyReference:'1 Samuel 17',days:Array.from({length:6},()=>({intro:{text:'David trusts God.'}}))};
test('owner catalog has exactly 123 unique OT/NT IDs in six ordered paths',()=>{
 const expected=[['ot',1,19],['ot',20,38],['ot',39,60],['ot',61,79],['nt',1,22],['nt',23,44]];
 assert.equal(STORIES.length,123);assert.equal(new Set(STORIES.map(s=>s.id)).size,123);
 assert.deepEqual(STORY_PATHS.map(p=>p.storyIds.length),[19,19,22,19,22,22]);
 assert.equal(new Set(STORY_PATHS.map(p=>p.color)).size,6);
 STORY_PATHS.forEach((path,i)=>{
  assert.ok(COLORS[path.color]);const [prefix,start,end]=expected[i];
  const ids=Array.from({length:end-start+1},(_,j)=>prefix+String(start+j).padStart(2,'0'));
  assert.deepEqual(path.storyIds,ids);assert.equal(pathById(path.id),path);assert.ok(ids.every(id=>storyById(id)&&pathForStory(id)===path));
 });
 assert.equal(storyById('ot01').title,'God Creates the Universe');
 assert.equal(storyById('ot55').title,'David and Goliath');
 assert.equal(pathForStory('ot55').id,'path-03');
 assert.equal(storyById('nt44').title,'Jesus is Coming Again');
 assert.equal(storyById('ot80'),null);
 assert.equal(STORIES.filter(s=>s.artwork).length,0);
});
test('path navigation wraps, arbitrary path collections work, and vertical gestures are not swipes',()=>{
 assert.equal(stepPath('path-01',-1),'path-06');assert.equal(stepPath('path-06',1),'path-01');
 assert.equal(stepPath('path-03',1),'path-04');assert.equal(stepPath('path-03',-1),'path-02');
 const changed=[{id:'other'},{id:'path-03'},{id:'new'}];assert.equal(stepPath('path-03',1,changed),'new');
 assert.equal(swipeDirection(-90,10),1);assert.equal(swipeDirection(70,12),-1);
 assert.equal(swipeDirection(45,0),0);assert.equal(swipeDirection(80,90),0);
});
test('unapproved catalog rows never inherit the active lesson, score, progress or summary',()=>{
 const p=seedTestProgress('ot55',6,'2026-12-18');
 const playable=storyById('ot55');
 assert.equal(STORIES.filter(s=>storyStatus(s,lesson,p)!=='coming-soon').length,1);
 assert.equal(storyStatus(playable,lesson,freshProgress()),'available');
 assert.equal(storyStatus(playable,lesson,p),'available');
 assert.equal(storyStatus(playable,lesson,{...p,completedDates:[...p.completedDates,'2026-12-18'],treasureState:'earned'}),'completed');
 assert.equal(storyStatus(playable,lesson,{...p,completedDates:[...p.completedDates,'2026-12-18'],treasureState:'pending'}),'available');
 assert.equal(storyStatus(playable,{...lesson,days:[]},p),'coming-soon');
 assert.equal(storyStatus(storyById('nt01'),lesson,p),'coming-soon');
 assert.equal(storySummary(storyById('nt01'),lesson),null);assert.equal(storySummary(playable,lesson),'David trusts God.');
});
test('existing v1 progress and date gate are unaffected by catalog browsing',()=>{
 const date='2026-12-18';let p=startDay(freshProgress(),date);p=checkActivity(finishScreen(p,'ready'),date);
 const serialized=JSON.stringify(p),restored=readProgress(serialized,'ot55');
 for(const path of STORY_PATHS)for(const id of path.storyIds)storyStatus(storyById(id),lesson,restored);
 assert.equal(JSON.stringify(restored),serialized);
 assert.equal(status(restored,date),'resume');assert.equal(restored.screen,'bible');
});
test('normal app entry has shared runtime but no developer controls or overrides',async()=>{
 const html=await readFile(new URL('../app.html',import.meta.url),'utf8');
 assert.match(html,/data-entry="app"/);assert.match(html,/data-device="auto"/);assert.match(html,/src="\.\/src\/child\/preview.mjs"/);
 assert.doesNotMatch(html,/id="(?:tools|mode|device|screen|test-date|show-tools|reset-test|playground-controls)"/);
 const runtime=await readFile(new URL('../src/child/preview.mjs',import.meta.url),'utf8');
 assert.match(runtime,/if\(appEntry\)\{mode='guided';loadSaved\(\);showWarning\(\);observeApp\(\);render\(\)/);
 assert.match(runtime,/if\(!appEntry\)\{\s*\$\('playground-controls'\)/);
});
function withDom(run){
 const before=globalThis.document;
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classList={add:cls=>{this.className=(this.className??'')+' '+cls}}}
  append(...children){for(const child of children){child.parent=this;this.children.push(child)}}
  prepend(child){child.parent=this;this.children.unshift(child)}
  remove(){if(this.parent){if(this.contains(document.activeElement))document.activeElement=document.body;this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null}}
  contains(child){return child===this||this.children.some(c=>c.contains(child))}
  get isConnected(){return document.body.contains(this)}
  focus(){document.activeElement=this}
  querySelector(selector){
   const all=this.children.flatMap(c=>[c,...c.descendants()]);
   if(selector.includes('catalog-path-arrow'))return all.find(c=>c.className?.includes('catalog-path-arrow')&&c.className.endsWith(' next')===selector.endsWith('.next'));
   return null;
  }
  descendants(){return this.children.flatMap(c=>[c,...c.descendants()])}
  animate(frames,options){
   this.motion={frames,options,cancel(){this.cancelled=true;this.oncancel?.()}};
   return this.motion;
  }
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){this.handlers[k]=fn}
  click(){if(!this.disabled)this.handlers.click?.()}
 }
 const body=new Node('body');globalThis.document={createElement:tag=>new Node(tag),body,activeElement:body};
 const ui={banner:(title)=>{const n=new Node('h1');n.textContent=title;return n},svg:()=>new Node('svg'),dialog:(title,body)=>{dialogs.push({title,body})}};
 const dialogs=[];
 ui.releaseBanners=node=>{node.released=true};ui.fit=()=>{};
 try{return run(ui,dialogs)}finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
}
test('story cards and carousel controls dispatch navigation; unavailable story has disabled begin and honest summary',()=>withDom((ui,dialogs)=>{
 const selection=[],paths=[];
 const view=pathView(ui,pathById('path-01'),{onPath:(id,delta)=>paths.push([id,delta]),onOpen:id=>selection.push(id)});
 const [title,cover,arrows]=view.children;
 assert.equal(title.textContent,'Story Path 1');cover.click();arrows.children[0].click();arrows.children[1].click();
 assert.deepEqual(selection,['path-01']);assert.deepEqual(paths,[['path-06',-1],['path-02',1]]);
 const list=storyListView(ui,pathById('path-03'),{lesson,progress:freshProgress(),onSelect:id=>selection.push(id),onScroll:()=>{}});
 const cards=list.children[1].children;assert.equal(cards.length,22);
 cards[16].click();assert.equal(selection.at(-1),'ot55');assert.match(cards[16].attrs['aria-label'],/OT 55 David and Goliath/);
 let begins=0;
 const unavailable=storyDetailView(ui,storyById('nt01'),{lesson,progress:freshProgress(),color:COLORS.blue,onBegin:()=>begins++});
 assert.equal(unavailable.children.at(-1).textContent,'Coming Soon');unavailable.children.at(-1).click();
 unavailable.children.at(-2).click();assert.equal(dialogs[0].body.textContent,'A summary will be available when this story is ready.');
 assert.equal(begins,0);
 const available=storyDetailView(ui,storyById('ot55'),{lesson,progress:freshProgress(),color:COLORS.orange,onBegin:()=>begins++});
 available.children.at(-2).click();assert.equal(dialogs[1].body.textContent,'David trusts God.');
 available.children.at(-1).click();assert.equal(begins,1);
}));

test('devotional accents follow every configured path, retain override, and meet contrast on paper and banners',()=>{
 const luminance=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
 for(const path of STORY_PATHS)for(const id of path.storyIds){
  const p=devotionalPalette(id);assert.equal(p.accent,COLORS[path.color]);assert.ok(contrast(p.ink,p.accent)>=4.5,path.color);assert.ok(contrast(p.verseInk,'#f8f5e9')>=4.5,path.color);
 }
 assert.equal(devotionalPalette('ot55').accent,COLORS.orange);assert.equal(devotionalPalette('ot55','blue').accent,COLORS.blue);
 assert.equal(devotionalPalette('ot55','not-a-color').accent,COLORS.orange);assert.equal(devotionalPalette('future').accent,COLORS.green);
 for(const name of Object.keys(COLORS)){const p=devotionalPalette('ot55',name);assert.ok(contrast(p.ink,p.accent)>=4.5,name)}
});
test('authored story summary takes precedence over Day 1 introduction', () => {
    const summary = 'The story of David and Goliath.';
    const updated = { ...lesson, storySummary: summary };
    const story = storyById('ot55');

    assert.equal(storySummary(story, updated), summary);
    assert.equal(updated.days[0].intro.text, 'David trusts God.');
    assert.equal(storySummary(story, lesson), 'David trusts God.');
    assert.equal(storySummary(storyById('nt03'), updated), null);
});

const pageArrows=page=>page.children[0].children[2].children;
const pageCover=page=>page.children[0].children[1];
test('path carousel moves full-width colored pages together, locks navigation and keeps keyboard focus',()=>withDom(ui=>{
 const selected=[],opened=[];
 const carousel=createPathCarousel(ui,pathById('path-06'),{onPath:id=>selected.push(id),onOpen:id=>opened.push(id),keyboard:()=>true,reducedMotion:()=>false});
 const header=document.createElement('header');document.body.append(header,carousel.node);
 const track=carousel.node.children[0],original=track.children[0],next=pageArrows(original)[1];
 next.focus();next.click();
 assert.deepEqual(selected,['path-01']);assert.equal(track.children.length,2);
 const incoming=track.children[1],motion=track.motion;
 assert.equal(track.children[0],original);
 assert.equal(original.style['--theme'],COLORS.purple);assert.equal(incoming.style['--theme'],COLORS.green);
 assert.deepEqual(motion.frames,[{transform:'translateX(0%)'},{transform:'translateX(-100%)'}]);
 assert.deepEqual(motion.options,{duration:350,easing:'ease-in-out',fill:'both'});
 assert.equal(track.inert,true);
 next.click();pageArrows(incoming)[1].click();pageCover(incoming).click();
 assert.deepEqual(selected,['path-01']);assert.deepEqual(opened,[]);
 motion.onfinish();
 assert.deepEqual(track.children,[incoming]);assert.ok(original.released&&motion.cancelled);assert.equal(track.inert,false);
 assert.equal(document.activeElement,pageArrows(incoming)[1]);
 assert.deepEqual(document.body.children,[header,carousel.node]);
 pageCover(incoming).click();assert.deepEqual(opened,['path-01']);
 pageArrows(incoming)[0].click();
 const prev=track.children[0],reverse=track.motion;
 assert.equal(track.children[1],incoming);assert.equal(prev.style['--theme'],COLORS.purple);
 assert.deepEqual(reverse.frames,[{transform:'translateX(-100%)'},{transform:'translateX(0%)'}]);
 assert.deepEqual(selected,['path-01','path-06']);
 header.focus();reverse.onfinish();
 assert.deepEqual(track.children,[prev]);assert.equal(document.activeElement,header);
 carousel.destroy();assert.ok(prev.released);assert.deepEqual(document.body.children,[header]);
}));

test('path carousel preserves swipe and keyboard navigation with immediate reduced-motion changes',()=>withDom(ui=>{
 const selected=[],opened=[];
 const carousel=createPathCarousel(ui,pathById('path-01'),{onPath:id=>selected.push(id),onOpen:id=>opened.push(id),reducedMotion:()=>true});
 document.body.append(carousel.node);
 const track=carousel.node.children[0],original=track.children[0],view=original.children[0];
 view.handlers.pointerdown({isPrimary:true,button:0,clientX:150,clientY:30,pointerId:1});
 view.handlers.pointerup({clientX:40,clientY:33,pointerId:1});
 assert.deepEqual(selected,['path-02']);assert.equal(track.motion,undefined);assert.equal(track.children.length,1);assert.ok(original.released);
 const incoming=track.children[0].children[0];incoming.handlers.keydown({key:'ArrowLeft',preventDefault(){}});
 assert.deepEqual(selected,['path-02','path-01']);assert.equal(track.children.length,1);
 pageCover(original).click();assert.deepEqual(opened,[]);
 pageCover(track.children[0]).click();assert.deepEqual(opened,['path-01']);
 carousel.destroy();
}));

test('destroying a moving carousel cancels the animation and stale callbacks cannot navigate or restore focus',()=>withDom(ui=>{
 const selected=[];
 const carousel=createPathCarousel(ui,pathById('path-01'),{onPath:id=>selected.push(id),onOpen:()=>assert.fail('stale cover'),reducedMotion:()=>false});
 document.body.append(carousel.node);
 const track=carousel.node.children[0];pageArrows(track.children[0])[1].click();
 const panels=[...track.children],motion=track.motion,stale=motion.onfinish;
 carousel.destroy();stale();pageArrows(panels[1])[1].click();pageCover(panels[1]).click();
 assert.equal(motion.cancelled,true);assert.equal(track.children.length,0);assert.ok(panels.every(p=>p.released));
 assert.deepEqual(selected,['path-02']);assert.equal(carousel.node.isConnected,false);
}));
