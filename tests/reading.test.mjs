import test from 'node:test';
import assert from 'node:assert/strict';
import {buildChildReading,buildReading,renderReading,readWordHelpSelection} from '../src/scripture/reading.mjs';
const entries=new Map();
for(const [book,chapter,last] of [['GEN',1,31],['GEN',2,25],['GEN',19,38],['MAT',17,27],['JHN',1,51]]){
 for(let verse=1;verse<=last;verse++){
  const omitted=book==='MAT'&&verse===21;
  entries.set([book,chapter,verse].join(':'),{book,chapter,verse,text:omitted?'':'Fixture '+book+' '+chapter+':'+verse,omitted});
 }
}
const index={getVerse:(b,c,v)=>entries.get([b,c,v].join(':'))};
const s=(book,chapter,startVerse,endVerse=startVerse)=>({book,chapter,startVerse,endVerse});
test('intentional discontinuity produces only selected verses plus gap',()=>{
 const blocks=buildReading(index,[s('GEN',1,1,5),s('GEN',1,7,10)]);
 assert.deepEqual(blocks.map(b=>b.kind==='verse'?b.verse:b.kind),[1,2,3,4,5,'gap',7,8,9,10]);
 assert.ok(!JSON.stringify(blocks).includes('Fixture GEN 1:6'));
});
test('curated Sodom passage excludes skipped text from reading model',()=>{
 const blocks=buildReading(index,[s('GEN',19,1,3),s('GEN',19,12,13)]);
 assert.deepEqual(blocks.map(b=>b.kind==='verse'?b.verse:b.kind),[1,2,3,'gap',12,13]);
 assert.ok(!JSON.stringify(blocks).includes('Fixture GEN 19:5'));
});
test('contiguous ranges do not insert gap; chapter and book transitions separate',()=>{
 assert.deepEqual(buildReading(index,[s('GEN',1,1,2),s('GEN',1,3)]).map(b=>b.kind),['verse','verse','verse']);
 assert.deepEqual(buildReading(index,[s('GEN',1,31),s('GEN',2,1),s('JHN',1,1)]).map(b=>b.kind),['verse','section','verse','section','verse']);
 assert.deepEqual(buildReading(index,[s('GEN',1,30),s('GEN',2,1)]).map(b=>b.kind),['verse','gap','verse']);
});
test('omitted numbered row is not an intentional gap; repeats preserved',()=>{
 const blocks=buildReading(index,[s('MAT',17,20,22),s('MAT',17,20)]);
 assert.deepEqual(blocks.map(b=>b.kind),['verse','omitted','verse','section','verse']);
 assert.equal(blocks[1].verse,21);
});
test('excerpt remains exact and invalid spans fail closed',()=>{
 const blocks=buildReading(index,[{...s('GEN',1,1),excerpt:{from:'GEN',through:'1:1'}}]);
 assert.equal(blocks[0].text,'GEN 1:1');assert.equal(blocks[0].isExcerpt,true);
 assert.throws(()=>buildReading(index,[s('GEN',1,99)]));
});
test('renderer uses superscript and separate accessible gap, no skipped text',()=>{
 // Minimal DOM double verifies tree construction, not real browser appearance.
 class Node {
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[];this.attrs={};}
  append(...nodes){this.childNodes.push(...nodes);}
  prepend(...nodes){this.childNodes.unshift(...nodes);}
  setAttribute(k,v){this.attrs[k]=v;}
  replaceChildren(...nodes){this.childNodes=nodes;}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 const target=new Node('div');target.ownerDocument=doc;
 renderReading(target,buildReading(index,[s('GEN',1,1),s('GEN',1,3)]));
 const [first,gap,last]=target.childNodes[0].childNodes;
 assert.equal(first.childNodes[0].tag,'sup');assert.equal(first.childNodes[0].textContent,'1');
 assert.equal(gap.tag,'p');assert.equal(gap.className,'scripture-gap');assert.equal(gap.childNodes[0].textContent,'. . . .');
 assert.equal(gap.childNodes[0].attrs['aria-hidden'],'true');
 assert.equal(gap.childNodes[1].textContent,'Verses skipped in this reading');
 assert.equal(last.childNodes[0].textContent,'3');
 assert.ok(!JSON.stringify(target).includes('Fixture GEN 1:2'));
});

test('Word Help renderer uses accessible buttons and preserves exact selected text',()=>{
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[];this.attrs={};}
  append(...nodes){this.childNodes.push(...nodes)} prepend(...nodes){this.childNodes.unshift(...nodes)}
  setAttribute(k,v){this.attrs[k]=v} addEventListener(){} replaceChildren(...nodes){this.childNodes=nodes}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 const target=new Node('div');target.ownerDocument=doc;
 const blocks=buildReading(index,[s('GEN',1,1),s('GEN',1,3)]);
 const text=blocks[0].text,start=text.indexOf('GEN'),h={book:'GEN',chapter:1,verse:1,start,end:start+3,text:'GEN',explanation:'A help'};
 renderReading(target,blocks,{wordHelps:[h,{...h,verse:2}]});
 const walk=n=>[n,...n.childNodes.flatMap(walk)],nodes=walk(target),buttons=nodes.filter(n=>n.tag==='button');
 assert.equal(buttons.length,1);assert.equal(buttons[0].attrs['aria-haspopup'],'dialog');assert.equal(buttons[0].childNodes[0].textContent,'GEN');
 assert.ok(!JSON.stringify(target).includes('Fixture GEN 1:2'));
 assert.equal(target.childNodes[0].childNodes[0].childNodes.slice(2).map(n=>n.tag==='button'?n.childNodes[0].textContent:n.textContent).join(''),text);
});

test('inline omission punctuation is presentation-only, preserves ? and !',()=>{
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[]}
  append(...nodes){this.childNodes.push(...nodes)}prepend(...nodes){this.childNodes.unshift(...nodes)}
  setAttribute(){}replaceChildren(...nodes){this.childNodes=nodes}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 for(const [end,want] of [[',','Word...'],['.','Word...'],[';','Word...'],[':','Word...'],['','Word...'],['?','Word?...'],['!','Word!...']]){
  const record={book:'GEN',chapter:1,verse:1,text:'Word'+end+' next word.',omitted:false};
  const idx={getVerse:()=>record},blocks=buildReading(idx,[{...s('GEN',1,1),excerpt:{from:'Word'+end,through:'Word'+end}}]);
  const target=new Node('div');target.ownerDocument=doc;renderReading(target,blocks);
  assert.equal(target.childNodes[0].childNodes[0].childNodes.slice(2).map(n=>n.textContent).join(''),want);
  assert.equal(blocks[0].text,'Word'+end);assert.equal(record.text,'Word'+end+' next word.');
 }
});
test('adjacent selections separated by whitespace do not falsely mark omitted words',()=>{
 const record={book:'GEN',chapter:1,verse:1,text:'First second last.',omitted:false},idx={getVerse:()=>record};
 const blocks=buildReading(idx,[{...s('GEN',1,1),excerpt:{from:'First',through:'First'}},{...s('GEN',1,1),excerpt:{from:'second',through:'last.'}}]);
 assert.equal(blocks[0].omittedAfter,false);assert.equal(blocks[0].spaceAfter,true);
 assert.equal(blocks[1].continuation,true);assert.equal(blocks[1].omittedBefore,false);assert.equal(blocks[1].omittedAfter,false);
});
test('Word Help uses original offset even when terminal punctuation is visually suppressed',()=>{
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[]}
  append(...nodes){this.childNodes.push(...nodes)}prepend(...nodes){this.childNodes.unshift(...nodes)}
  setAttribute(){}addEventListener(){}replaceChildren(...nodes){this.childNodes=nodes}
 }
 const record={book:'GEN',chapter:1,verse:1,text:'First Word, next.',omitted:false},idx={getVerse:()=>record};
 const blocks=buildReading(idx,[{...s('GEN',1,1),excerpt:{from:'Word,',through:'Word,'}}]);
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 const target=new Node('div');target.ownerDocument=doc;
 renderReading(target,blocks,{wordHelps:[{book:'GEN',chapter:1,verse:1,start:6,end:11,text:'Word,',explanation:'Meaning'}]});
 const walk=n=>[n,...n.childNodes.flatMap(walk)],button=walk(target).find(n=>n.tag==='button');
 assert.equal(button.childNodes[0].textContent,'Word');
 assert.equal(blocks[0].text,'Word,');assert.equal(blocks[0].sourceStart,6);
});

test('intentionally reordered verses keep order and do not claim selected intervening verses were omitted',()=>{
 const blocks=buildReading(index,[s('GEN',1,1),s('GEN',1,3),s('GEN',1,2)]);
 assert.deepEqual(blocks.map(b=>b.kind==='verse'?b.verse:b.kind),[1,'section',3,'section',2]);
});

test('publisher italics opt out is display-only and keeps original Word Help offsets and segmentation',()=>{
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[];this.attrs={};}
  append(...nodes){this.childNodes.push(...nodes)}prepend(...nodes){this.childNodes.unshift(...nodes)}
  setAttribute(k,v){this.attrs[k]=v}addEventListener(){}replaceChildren(...nodes){this.childNodes=nodes}
  contains(node){return this===node||this.childNodes.some(c=>c.contains(node))}
 }
 let selection;
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment'),getSelection:()=>selection};
 const block={kind:'verse',book:'1SA',chapter:17,verse:5,text:'he had a helmet',segments:[{paragraph:1,marker:'p',runs:[{text:'he had',style:'add'},{text:' a helmet'}]}]};
 const blocks=[block,{kind:'gap'},{kind:'verse',book:'1SA',chapter:17,verse:7,text:'A line',segments:[{paragraph:2,marker:'d',runs:[{text:'A line'}]}]}];
 const before=JSON.stringify(blocks),walk=n=>[n,...n.childNodes.flatMap(walk)],flatten=n=>n.textContent+n.childNodes.map(flatten).join('');
 const dom=opts=>{const target=new Node('div');target.ownerDocument=doc;renderReading(target,blocks,opts);return target};
 const editorial=dom({}),child=dom({publisherItalics:false});
 assert.equal(flatten(child),flatten(editorial));assert.equal(JSON.stringify(blocks),before);
 assert.equal(walk(editorial).find(n=>n.tag==='em').className,'scripture-add');
 const upright=walk(child).find(n=>n.className==='scripture-supplied-upright');
 assert.equal(upright.tag,'span');assert.equal(flatten(upright),'he had');
 assert.ok(!walk(child).some(n=>n.tag==='em'));
 assert.ok(walk(editorial).some(n=>n.className==='scripture-paragraph scripture-d'));
 assert.ok(walk(child).some(n=>n.className==='scripture-paragraph scripture-d scripture-upright'));
 const node=upright.childNodes[0];selection={isCollapsed:false,rangeCount:1,getRangeAt:()=>({startContainer:node,endContainer:node,startOffset:3,endOffset:6})};
 const picked=readWordHelpSelection(child);assert.equal(picked.text,'had');assert.equal(picked.start,3);assert.equal(picked.end,6);
});

test('child passage grouping uses canonical chapter ends and ordered selections, while Studio retains its markers',()=>{
 const cases=[
  [[s('GEN',1,1,5),s('GEN',1,10,13)],['Genesis 1:1–5, 10–13'],['gap']],
  [[s('GEN',1,30,31),s('GEN',2,1)],['Genesis 1:30–2:1'],[]],
  [[s('GEN',1,30),s('GEN',2,1)],['Genesis 1:30','Genesis 2:1'],[]],
  [[s('GEN',1,31),s('GEN',2,1),s('GEN',2,5,7)],['Genesis 1:31–2:1, 5–7'],['gap']],
  [[s('GEN',2,5),s('JHN',1,1),s('GEN',1,1)],['Genesis 2:5','John 1:1','Genesis 1:1'],[]],
  [[s('GEN',1,1),s('GEN',1,3),s('GEN',1,2)],['Genesis 1:1, 3, 2'],['section','section']],
  [[s('MAT',17,20,22),s('MAT',17,20)],['Matthew 17:20–22, 20'],['section']]
 ];
 for(const [spans,refs,markers] of cases){
  const original=buildReading(index,spans),passage=buildChildReading(index,spans);
  assert.deepEqual(passage.groups.map(g=>g.reference),refs);
  assert.deepEqual(passage.blocks.filter(b=>['section','gap'].includes(b.kind)).map(b=>b.kind),markers);
  assert.deepEqual(passage.blocks.filter(b=>!['section','gap'].includes(b.kind)),original.filter(b=>!['section','gap'].includes(b.kind)));
  let end=0;for(const group of passage.groups){assert.equal(group.start,end);assert.ok(group.end>group.start);end=group.end}
  assert.equal(end,passage.blocks.length);
 }
 assert.deepEqual(buildReading(index,[s('GEN',1,31),s('GEN',2,1)]).map(b=>b.kind),['verse','section','verse']);
});
test('child grouping keeps forward excerpts, omitted text notation and repetitions exact',()=>{
 const span=s('GEN',1,1);
 const first={...span,excerpt:{from:'Fixture',through:'Fixture'}},last={...span,excerpt:{from:'1:1',through:'1:1'}};
 const spans=[first,last,s('JHN',1,1),last,first];
 const passage=buildChildReading(index,spans),original=buildReading(index,spans);
 assert.deepEqual(passage.groups.map(g=>g.reference),['Genesis 1:1','John 1:1','Genesis 1:1']);
 assert.deepEqual(passage.blocks.filter(b=>b.kind==='verse'),original.filter(b=>b.kind==='verse'));
 assert.equal(passage.blocks[0].omittedAfter,true);
 assert.equal(passage.blocks[1].continuation,true);
 assert.equal(passage.blocks.at(-2).kind,'section');
});
