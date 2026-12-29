import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {STORIES,STORY_PATHS,storyById,pathById,pathForStory,stepPath,swipeDirection,storyStatus,storySummary} from '../src/child/story-catalog.mjs';
import {freshProgress,readProgress,seedTestProgress,startDay,finishScreen,checkActivity,status} from '../src/child/journey.mjs';
import {COLORS,devotionalPalette,pathTextColor} from '../src/child/layout.mjs';
import {pathView,createPathCarousel,storyListView,storyDetailView} from '../src/child/story-selection.mjs';

const lesson={id:'ot55',storyReference:'1 Samuel 17',days:Array.from({length:6},()=>({intro:{text:'David trusts God.'}}))};
const range=(prefix,start,end)=>Array.from({length:end-start+1},(_,i)=>prefix+String(start+i).padStart(2,'0'));
test('owner catalog retains 123 stable OT/NT IDs and exact thirteen-path order, names and themes',()=>{
 const expected=[
  ['In the Beginning','#a7cb6f','#333333',range('ot',1,7)],
  ["God's Promised Family",'#ffa351','#333333',range('ot',8,19)],
  ['From Slavery to Freedom','#ffc751','#333333',range('ot',20,31)],
  ['The Promised Land','#74c29a','#ffffff',range('ot',32,43)],
  ['From Judges to Kings','#7f66c6','#ffffff',range('ot',44,52)],
  ['The Life of David','#40b9c5','#ffffff',range('ot',53,60)],
  ['Kings and Prophets','#bf608b','#ffffff',range('ot',61,70)],
  ['Exile and Return','#ff5a51','#ffffff',range('ot',71,79)],
  ['The Coming of Jesus','#5f90c6','#ffffff',range('nt',1,9)],
  ['The Miracles of Jesus','#ffb551','#333333',[...range('nt',10,17),'nt19']],
  ['The Teachings of Jesus','#a7cb6f','#333333',['nt22','nt18','nt24','nt23','nt25','nt26','nt20','nt21']],
  ['Death and Resurrection','#ff7e51','#ffffff',range('nt',27,35)],
  ['The Early Church','#7f66c6','#ffffff',range('nt',36,44)]
 ];
 const stableIds=[...range('ot',1,79),...range('nt',1,44)];
 assert.deepEqual(STORIES.map(s=>s.id),stableIds);
 assert.deepEqual(STORY_PATHS.flatMap(p=>p.storyIds).sort(),[...stableIds].sort());
 assert.equal(STORY_PATHS.length,13);
 STORY_PATHS.forEach((path,i)=>{
  const [description,color,accentInk,ids]=expected[i];
  assert.equal(path.title,'Story Path '+(i+1));assert.equal(path.id,'path-'+String(i+1).padStart(2,'0'));
  assert.deepEqual([path.description,path.color,path.accentInk,path.storyIds],expected[i]);
  assert.equal(path.cover,'story-path/story-path-cover-'+(i+1)+'.png');assert.equal(pathById(path.id),path);
  assert.ok(ids.every(id=>storyById(id)&&pathForStory(id)===path));
 });
 assert.equal(storyById('ot01').title,'God Creates the Universe');
 assert.equal(storyById('ot55').title,'David and Goliath');
 assert.equal(pathForStory('ot55').id,'path-06');
 assert.equal(storyById('nt44').title,'Jesus is Coming Again');
 assert.equal(storyById('nt21').code,'NT 21');
 assert.equal(storyById('ot80'),null);
 assert.equal(STORIES.filter(s=>s.artwork).length,0);
});
test('all thirteen cover PNGs have the intended dimensions and registered checksums',async()=>{
 const manifest=(await readFile(new URL('../docs/prototype-assets.sha256',import.meta.url),'utf8')).trim().split(/\r?\n/);
 const registered=manifest.filter(row=>row.includes('  public/assets/story-path/'));
 assert.equal(registered.length,13);
 for(const path of STORY_PATHS){
  const file='public/assets/'+path.cover;
  const bytes=await readFile(new URL('../'+file,import.meta.url));
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),1086);assert.equal(bytes.readUInt32BE(20),1448);
  assert.ok(registered.includes(createHash('sha256').update(bytes).digest('hex')+'  '+file),file);
 }
});
test('path navigation wraps, arbitrary path collections work, and vertical gestures are not swipes',()=>{
 assert.equal(stepPath('path-01',-1),'path-13');assert.equal(stepPath('path-13',1),'path-01');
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
test('every path renders its own cover; missing or failed artwork retains the clickable Bible placeholder',()=>withDom(ui=>{
 const opened=[];
 for(const path of STORY_PATHS){
  const view=pathView(ui,path,{onPath:()=>{},onOpen:id=>opened.push(id)});
  const card=view.children[1],art=card.children[0];
  assert.equal(art.className,'catalog-cover-art');assert.ok(art.src.endsWith('/public/assets/'+path.cover));
  card.click();
 }
 assert.deepEqual(opened,STORY_PATHS.map(path=>path.id));
 const path=STORY_PATHS[0],callbacks={onPath:()=>{},onOpen:id=>opened.push(id)};
 const card=pathView(ui,path,callbacks).children[1];
 card.children[0].handlers.error();
 assert.equal(card.children.length,1);
 assert.equal(card.children[0].children[1].textContent,'Cover coming soon');card.click();
 const missing=pathView(ui,{...path,cover:null},callbacks).children[1];
 assert.equal(missing.children[0].children[1].textContent,'Cover coming soon');missing.click();
 assert.deepEqual(opened.slice(-2),[path.id,path.id]);
}));
test('story cards and carousel controls dispatch navigation; unavailable story has disabled begin and honest summary',()=>withDom((ui,dialogs)=>{
 const selection=[],paths=[];
 const view=pathView(ui,pathById('path-01'),{onPath:(id,delta)=>paths.push([id,delta]),onOpen:id=>selection.push(id)});
 const [title,cover,arrows,description,position]=view.children;
 assert.equal(description.textContent,'In the Beginning');assert.equal(position.textContent,'1 of 13');
 assert.equal(cover.children[0].className,'catalog-cover-art');assert.ok(cover.children[0].src.endsWith('/public/assets/story-path/story-path-cover-1.png'));
 assert.equal(title.textContent,'Story Path 1');cover.click();arrows.children[0].click();arrows.children[1].click();
 assert.deepEqual(selection,['path-01']);assert.deepEqual(paths,[['path-13',-1],['path-02',1]]);
 const list=storyListView(ui,pathById('path-06'),{lesson,progress:freshProgress(),onSelect:id=>selection.push(id),onScroll:()=>{}});
 const cards=list.children[1].children;assert.equal(cards.length,8);
 cards[2].click();assert.equal(selection.at(-1),'ot55');assert.match(cards[2].attrs['aria-label'],/Story 3 David and Goliath/);
 assert.equal(cards[2].children[1].children[0].textContent,'STORY 3');
 let begins=0;
 const unavailable=storyDetailView(ui,storyById('nt01'),{lesson,progress:freshProgress(),color:COLORS.blue,onBegin:()=>begins++});
 assert.equal(unavailable.children.at(-1).textContent,'Coming Soon');unavailable.children.at(-1).click();
 unavailable.children.at(-2).click();assert.equal(dialogs[0].body.textContent,'A summary will be available when this story is ready.');
 assert.equal(begins,0);
 const available=storyDetailView(ui,storyById('ot55'),{lesson,progress:freshProgress(),color:COLORS.blue,onBegin:()=>begins++});
 available.children.at(-2).click();assert.equal(dialogs[1].body.textContent,'David trusts God.');
 available.children.at(-1).click();assert.equal(begins,1);
}));

test('reordered NT stories retain curriculum IDs, availability and saved-progress labels',()=>withDom(ui=>{
 const selected=[],path=pathById('path-11');
 const active={id:'nt18',days:lesson.days};
 const progress={...freshProgress('nt18'),started:true};
 const view=storyListView(ui,path,{lessons:{nt18:active},stories:{nt18:progress},activeStoryId:'nt18',onSelect:id=>selected.push(id),onScroll:()=>{}});
 const cards=view.children[1].children;
 assert.deepEqual(cards.map(c=>c.dataset.storyId),['nt22','nt18','nt24','nt23','nt25','nt26','nt20','nt21']);
 cards.forEach((c,i)=>assert.equal(c.children[1].children[0].textContent,'STORY '+(i+1)));
 assert.match(cards[1].attrs['aria-label'],/Story 2 Mary, Martha, and Worry, Available/);
 assert.equal(cards[1].children[1].children.at(-1).textContent,'Continue · Day 1');
 cards[1].click();assert.deepEqual(selected,['nt18']);
 assert.match(cards[7].attrs['aria-label'],/Story 8 The Great Commandments, Coming Soon/);
}));

test('devotional accents follow every configured path, retain override, and meet contrast on paper and banners',()=>{
 const luminance=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
 for(const path of STORY_PATHS)for(const id of path.storyIds){
  const p=devotionalPalette(id);assert.equal(p.accent,path.color);assert.equal(p.ink,pathTextColor(path));assert.ok(contrast(pathTextColor(path,true),p.accent)>=3);assert.ok(contrast(p.ink,p.accent)>=4.5,path.color);assert.ok(contrast(p.verseInk,'#f8f5e9')>=4.5,path.color);
 }
 assert.equal(devotionalPalette('ot55').accent,COLORS.blue);assert.equal(devotionalPalette('ot55','orange').accent,COLORS.orange);
 assert.equal(devotionalPalette('ot55','not-a-color').accent,COLORS.blue);assert.equal(devotionalPalette('future').accent,COLORS.green);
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
 const carousel=createPathCarousel(ui,pathById('path-13'),{onPath:id=>selected.push(id),onOpen:id=>opened.push(id),keyboard:()=>true,reducedMotion:()=>false});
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
 assert.deepEqual(selected,['path-01','path-13']);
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
