import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadCanonicalBsbLibrary,USJ_ARCHIVE_SHA256} from '../src/scripture/structured.mjs';
import {resolveSpans} from '../src/scripture/bsb.mjs';
import {buildReading,renderReading} from '../src/scripture/reading.mjs';
const root=new URL('../content/scripture/',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const index=await loadCanonicalBsbLibrary(read);
const s=(book,chapter,startVerse,endVerse=startVerse)=>({book,chapter,startVerse,endVerse});
const ids=b=>b.map(x=>x.kind==='verse'?x.verse:x.kind);
class Node {
 constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[];this.attrs={};}
 append(...nodes){this.childNodes.push(...nodes);}
 prepend(...nodes){this.childNodes.unshift(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
 replaceChildren(...nodes){this.childNodes=nodes;}
}
const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
const dom=blocks=>{const el=new Node('div');el.ownerDocument=doc;renderReading(el,blocks);return el.childNodes[0].childNodes;};
const count=(n,tag)=>Number(n.tag===tag)+n.childNodes.reduce((a,c)=>a+count(c,tag),0);
test('canonical USJ coverage and pinned archive identity',()=>{
 assert.equal(index.archiveSha256,USJ_ARCHIVE_SHA256);
 assert.deepEqual([index.bookCount,index.verseCount,index.omittedCount],[66,31102,16]);
 assert.equal(index.getVerse('GEN',1,1).text,'In the beginning God created the heavens and the earth.');
 assert.equal(index.getVerse('MAT',17,21).omitted,true);
 assert.equal(index.getVerse('GEN',1,32),undefined);
 assert.ok(index.getVerse('REV',22,21).text);
});
test('real curated reading and OT55 gaps exclude unassigned records',()=>{
 for(const [spans,expected] of [
  [[s('GEN',1,1,5),s('GEN',1,7,10)],[1,2,3,4,5,'gap',7,8,9,10]],
  [[s('GEN',19,1,3),s('GEN',19,12,13)],[1,2,3,'gap',12,13]],
  [[s('1SA',17,48,50),s('1SA',17,52,53)],[48,49,50,'gap',52,53]]
 ]){
  const blocks=buildReading(index,spans),nodes=dom(blocks);
  assert.deepEqual(ids(blocks),expected);
  assert.equal(nodes.filter(n=>n.className==='scripture-gap').length,1);
  assert.equal(nodes.reduce((a,n)=>a+count(n,'sup'),0),expected.length-1);
  assert.deepEqual(blocks.filter(b=>b.kind==='verse').map(b=>b.text),spans.flatMap(p=>Array.from({length:p.endVerse-p.startVerse+1},(_,i)=>index.getVerse(p.book,p.chapter,p.startVerse+i).text)));
 }
});
test('publisher poetry continuation lines, paragraph identity, numbered titles and footer exclusion',()=>{
 const blocks=buildReading(index,[s('PSA',23,1,3)]);
 assert.ok(blocks[0].text.includes('A Psalm of David.'));
 assert.ok(blocks.some(b=>b.segments.some(s=>s.marker==='q2')));
 const nodes=dom(blocks);
 assert.ok(nodes.some(n=>n.className.includes('scripture-q2')));
 assert.equal(nodes.reduce((a,n)=>a+count(n,'sup'),0),3);
 const hab=index.getVerse('HAB',3,19);
 assert.ok(hab.text.includes('heights!'));
 assert.ok(!hab.text.includes('choirmaster'));
 const prose=dom(buildReading(index,[s('GEN',1,1,3)]));
 assert.ok(prose.length<=3);
});
test('exact excerpt clips all structured runs without hidden full verse',()=>{
 const spans=[{...s('GEN',1,1),excerpt:{from:'God created',through:'the heavens'}}];
 const block=buildReading(index,spans)[0];
 assert.equal(block.text,'God created the heavens');
 assert.equal(block.segments.flatMap(s=>s.runs).map(r=>r.text).join(''),block.text);
 assert.ok(!JSON.stringify(block).includes('In the beginning'));
 assert.ok(!JSON.stringify(dom([block])).includes('and the earth'));
 const row=resolveSpans(index,spans)[0].records[0];
 assert.ok(!JSON.stringify(row).includes('In the beginning'));
 assert.throws(()=>buildReading(index,[{...s('GEN',1,1),excerpt:{from:'unknown',through:'heavens'}}]));
});
test('excerpt spanning poem lines keeps only exact requested portions',()=>{
 const r=index.getVerse('HAB',3,19);
 const excerpt={from:'my strength;',through:'like those of a deer;'};
 const b=buildReading(index,[{...s('HAB',3,19),excerpt}])[0];
 assert.equal(b.text,r.text.slice(r.text.indexOf(excerpt.from),r.text.indexOf(excerpt.through)+excerpt.through.length));
 assert.equal(b.segments.map(s=>s.runs.map(r=>r.text).join('')).join(' '),b.text);
 assert.ok(!JSON.stringify(b).includes('walk upon the heights'));
});
test('active source fails closed rather than silently falling back',async()=>{
 await assert.rejects(()=>loadCanonicalBsbLibrary(path=>path==='active.json'?'{"format":"tsv"}':read(path)));
 await assert.rejects(()=>loadCanonicalBsbLibrary(path=>path.endsWith('/GEN.json')?'[]':read(path)));
});

test('repeated word offsets select exact occurrence and clip structured runs',()=>{
 const text=index.getVerse('GEN',1,1).text;
 const start=text.lastIndexOf('the'),end=text.indexOf('earth.');
 const excerpt={from:'the',through:'earth.',fromOffset:start,throughOffset:end};
 const block=buildReading(index,[{...s('GEN',1,1),excerpt}])[0];
 assert.equal(block.text,'the earth.');
 assert.equal(block.segments.flatMap(s=>s.runs).map(r=>r.text).join(''),block.text);
 assert.ok(!JSON.stringify(dom([block])).includes('heavens'));
 assert.throws(()=>buildReading(index,[{...s('GEN',1,1),excerpt:{...excerpt,fromOffset:start+1}}]));
 assert.throws(()=>buildReading(index,[{...s('GEN',1,1),excerpt:{from:'the',through:'earth.',fromOffset:start}}]));
});
