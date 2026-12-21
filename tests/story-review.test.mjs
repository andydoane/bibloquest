import test from 'node:test';
import assert from 'node:assert/strict';
import {readingNavigation,STORY_FRAME,storyInfoBody,storyReadingBody,scriptureBody,explanationBody,renderChildScripture,renderChildPassage,dailyCompletionBody} from '../src/child/story-review.mjs';
import {freshProgress,treasureEarned} from '../src/child/journey.mjs';
import {devotionalPalette,COLORS} from '../src/child/layout.mjs';
import {buildReading,buildChildReading} from '../src/scripture/reading.mjs';

test('completed reading navigation hides boundary arrows and rejects invalid days',()=>{
 assert.deepEqual(readingNavigation(1),{previous:null,next:2,label:'Day 1 of 6'});
 assert.deepEqual(readingNavigation(3),{previous:2,next:4,label:'Day 3 of 6'});
 assert.deepEqual(readingNavigation(6),{previous:5,next:null,label:'Day 6 of 6'});
 for(const n of [0,7,1.5,'1',undefined,NaN])assert.equal(readingNavigation(n),null);
 assert.equal(readingNavigation(1,0),null);
 assert.equal(readingNavigation(1,1).next,null);
});
test('story frame uses the supplied transparent PNG dimensions and SVG story scale',()=>{
 assert.equal(STORY_FRAME.aspect,1000/1010);
 assert.ok(Math.abs(STORY_FRAME.storyWidth-117.21768/156.45474)<1e-10);
 assert.ok(Math.abs(1/STORY_FRAME.storyWidth-1.33474)<.001);
});
test('review entitlement is earned treasure only, including legacy pending and earned states',()=>{
 const p=freshProgress(),completedDates=Array.from({length:6},(_,i)=>'2026-12-'+(13+i));
 assert.equal(treasureEarned(p),false);assert.equal(treasureEarned({...p,completedDates,treasureState:'pending'}),false);
 assert.equal(treasureEarned({...p,completedDates,treasureState:'earned'}),true);assert.equal(treasureEarned({...p,completedDates,treasureState:'complete'}),true);
});
function withDom(run){
 const before=globalThis.document;
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[];this.attrs={};this.dataset={};this.handlers={};this.style={setProperty:(k,v)=>this.style[k]=v};this.ownerDocument=doc}
  append(...nodes){this.childNodes.push(...nodes)}
  prepend(...nodes){this.childNodes.unshift(...nodes)}
  replaceChildren(...nodes){this.childNodes=nodes}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){this.handlers[k]=fn}
  click(){this.handlers.click?.()}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 const ui={banner:(title,color,ink,options)=>{const b=new Node('h'+options.level,title);b.color=color;b.ink=ink;return b}};
 globalThis.document=doc;
 try{return run(ui)}finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
}
const walk=n=>[n,...n.childNodes.flatMap(walk)];
const text=n=>n.textContent+n.childNodes.map(text).join('');
function fixtureDay(day){
 const index={getVerse:(book,chapter,verse)=>({book,chapter,verse,text:'A word in verse '+verse+'.',omitted:false})};
 const blocks=buildReading(index,[{book:'GEN',chapter:1,startVerse:1,endVerse:1},{book:'GEN',chapter:1,startVerse:3,endVerse:3}]).map(b=>b.kind==='verse'&&b.verse===1?{...b,segments:[{paragraph:1,marker:'p',runs:[{text:'A '},{text:'word',style:'add'},{text:' in verse 1.'}]}]}:b);
 return {day,reading:{reference:'Genesis 1:1, 3',blocks},wordHelps:[{book:'GEN',chapter:1,verse:1,start:2,end:6,text:'word',explanation:'A meaning.'}],explanation:[{kind:'paragraph',text:'An explanation.',italics:[{start:3,end:14}]}]};
}
test('Story Info shows the supplied frame, title, chapter, six labeled functional days and no invented gems',()=>withDom(ui=>{
 const story={id:'ot55',title:'David and Goliath',storyReference:'1 Samuel 17',days:Array.from({length:6},(_,i)=>fixtureDay(i+1))};
 const selected=[],body=storyInfoBody(ui,story,day=>selected.push(day)),all=walk(body);
 assert.ok(text(body).includes(story.title));assert.ok(text(body).includes(story.storyReference));
 assert.deepEqual(all.filter(n=>n.tag==='img').map(n=>n.src.split('/').at(-1)),['ot55.png','story-frame.png']);
 assert.equal(all.find(n=>n.tag==='img').alt,story.title);
 const days=all.filter(n=>n.tag==='button');assert.equal(days.length,6);
 days.forEach((node,i)=>{assert.equal(node.attrs['aria-label'],'Read Day '+(i+1));node.click()});
 assert.deepEqual(selected,[1,2,3,4,5,6]);assert.equal(all.find(n=>n.textContent==='Readings').color,COLORS.orange);
}));
test('review scrolls its Scripture reference without duplicating the fixed Bible icon, uses upright Scripture and author italics, and dispatches only navigation',()=>withDom(ui=>{
 const selected=[],help=[];let exit=0;
 const day=fixtureDay(3),snapshot=JSON.stringify(day);
 const page=storyReadingBody(ui,day,6,{onSelect:n=>selected.push(n),onExit:()=>exit++,onWordHelp:h=>help.push(h),palette:devotionalPalette('ot55')});
 const [scripture,thought,actions]=page.childNodes;
 assert.ok(text(scripture).includes('A word in verse 1.'));assert.ok(text(scripture).includes('A word in verse 3.'));
 assert.ok(!text(scripture).includes('A word in verse 2.'));assert.ok(walk(scripture).some(n=>n.className==='scripture-gap'));
 assert.ok(text(scripture).includes('Berean Standard Bible (BSB)'));
 assert.ok(text(thought).includes('Think About It'));assert.equal(walk(thought).find(n=>n.tag==='em').textContent,'explanation');
 const [reading]=scripture.childNodes,header=reading.childNodes[0].childNodes[0];
 assert.equal(reading.className,'reading-body scripture-reading');assert.ok(!walk(scripture).some(n=>n.tag==='img'&&n.src.endsWith('/bible.png')));
 assert.equal(header.textContent,day.reading.reference);assert.equal(header.tag,'h1');assert.equal(header.color,COLORS.orange);
 assert.equal(thought.childNodes[1].color,COLORS.orange);
 assert.equal(text(reading),text(scriptureBody(ui,day,()=>{},devotionalPalette('ot55'))));assert.ok(!walk(reading).some(n=>n.tag==='em'));assert.ok(walk(reading).some(n=>n.className==='scripture-supplied-upright'));assert.equal(text(thought.childNodes.at(-1)),text(explanationBody(day)));
 const word=walk(scripture).find(n=>n.attrs['role']==='button');word.click();assert.equal(help[0].explanation,'A meaning.');
 const [arrows,exitButton]=actions.childNodes;assert.equal(arrows.childNodes[1].textContent,'Day 3 of 6');
 arrows.childNodes[0].click();arrows.childNodes[2].click();exitButton.click();
 assert.deepEqual(selected,[2,4]);assert.equal(exit,1);assert.equal(JSON.stringify(day),snapshot);
 for(const n of [1,6]){
  const boundary=storyReadingBody(ui,fixtureDay(n),6,{onSelect:()=>{},onExit:()=>{},onWordHelp:()=>{}});
  const controls=boundary.childNodes.at(-1).childNodes[0].childNodes;
  assert.equal(controls.length,3);assert.equal(controls[n===1?0:2].attrs['aria-hidden'],'true');assert.equal(controls[n===1?0:2].tag,'span');
 }
}));

test('frame overlays only the actual saved gems at the supplied centers',()=>withDom(ui=>{
 const story={id:'ot55',title:'David and Goliath',days:[]};
 const body=storyInfoBody(ui,story,()=>{},[1,6,12]);const frame=body.childNodes[0];
 assert.equal(frame.attrs['aria-label'],'David and Goliath — 3 of 12 reading gems collected');
 const gems=frame.childNodes.slice(2);
 assert.deepEqual(gems.map(g=>g.src.split('/').at(-1)),['gem-01.png','gem-06.png','gem-12.png']);
 assert.deepEqual(gems.map(g=>[g.style.left,g.style.top]),[['50%','7.58%'],['71.43%','86.75%'],['28.86%','13.78%']]);
 assert.ok(gems.every(g=>Math.abs(parseFloat(g.style.width)-14.8675/156.45474*100)<1e-9));
}));

test('shared child Scripture renderer is also usable for Bible help with the story accent and upright supplied words',()=>withDom(()=>{
 const day=fixtureDay(1),parent=document.createElement('div'),helps=[];
 renderChildScripture(parent,day.reading.blocks,{palette:devotionalPalette('ot55'),wordHelps:day.wordHelps,onWordHelp:h=>helps.push(h)});
 assert.equal(parent.style['--scripture-verse-number-color'],devotionalPalette('ot55').verseInk);
 assert.ok(!walk(parent).some(n=>n.tag==='em'));
 assert.ok(text(parent).includes('A word in verse 1.'));
 walk(parent).find(n=>n.attrs.role==='button').click();assert.equal(helps[0].explanation,'A meaning.');
}));

test('daily completion displays actual gems, completed day, shared checkmark and single farewell action', () => withDom(ui => {
    ui.svg = (path, fills, cls) => Object.assign(document.createElement('svg'), { path, fills, className: cls });
    const story = { id: 'ot55', title: 'David and Goliath' }, gems = [1, 4, 6]; let exits = 0;
    for (let day = 1; day <= 5; day++) {
        const { center, check } = dailyCompletionBody(ui, story, day, gems, { onExit: () => exits++ });
        assert.equal(check.path, 'ui/checkmark.svg'); assert.deepEqual(check.fills, { circle: COLORS.charcoal, checkmark: COLORS.offWhite });
        assert.equal(walk(center).find(n => n.tag === 'h1').textContent, 'Day ' + day + ' Complete!');
        assert.deepEqual(walk(center).filter(n => n.className === 'framed-story-gem').map(n => n.src.split('/').at(-1)), ['gem-01.png', 'gem-04.png', 'gem-06.png']);
        const buttons = walk(center).filter(n => n.tag === 'button');
        assert.deepEqual(buttons.map(n => n.textContent), ['See You Tomorrow']); buttons[0].click();
    }
    assert.equal(exits, 5); assert.deepEqual(gems, [1, 4, 6]);
}));

test('daily and review Scripture share grouped banners, one attribution and one gem body; help uses ordered compact headings',()=>withDom(ui=>{
 const index={getVerse:(book,chapter,verse)=>({book,chapter,verse,text:'A word in '+book+' '+chapter+':'+verse+'.',omitted:false})};
 const day={...fixtureDay(3),reading:buildChildReading(index,[
  {book:'GEN',chapter:1,startVerse:1,endVerse:1},
  {book:'GEN',chapter:1,startVerse:3,endVerse:3},
  {book:'ROM',chapter:3,startVerse:23,endVerse:23}
 ])};
 const snapshot=JSON.stringify(day),palette=devotionalPalette('ot55'),helps=[];
 const body=scriptureBody(ui,day,h=>helps.push(h),palette);
 const [first,second,credit]=body.childNodes;
 assert.deepEqual([first.childNodes[0].textContent,second.childNodes[0].textContent],['Genesis 1:1, 3','Romans 3:23']);
 assert.deepEqual([first.childNodes[0].tag,second.childNodes[0].tag],['h1','h2']);
 assert.ok(walk(first).some(n=>n.className==='scripture-gap'));
 assert.ok(!walk(second).some(n=>n.className==='scripture-gap'));
 assert.equal(credit.className,'translation');
 assert.equal(walk(body).filter(n=>n.className==='translation').length,1);
 assert.equal(walk(body).filter(n=>n.tag==='button').length,0);
 assert.equal(walk(body).filter(n=>n.tag==='img').length,0);
 walk(body).find(n=>n.attrs.role==='button').click();assert.equal(helps[0].explanation,'A meaning.');
 const review=storyReadingBody(ui,day,6,{onSelect(){},onExit(){},onWordHelp(){},palette});
 assert.equal(text(review.childNodes[0].childNodes[0]),text(body));
 const modal=document.createElement('div');
 renderChildPassage(modal,day.reading,{heading:ref=>{const h=document.createElement('h3');h.textContent=ref;return h},palette});
 assert.deepEqual(walk(modal).filter(n=>n.tag==='h3').map(n=>n.textContent),['Genesis 1:1, 3','Romans 3:23']);
 assert.equal(JSON.stringify(day),snapshot);
}));
