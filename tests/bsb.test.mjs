import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BOOKS,parseBsbText,resolveSpans,selectExcerpt,loadBsbLibrary} from '../src/scripture/bsb.mjs';
const dir=new URL('../content/scripture/bsb/',import.meta.url);
const manifest=JSON.parse(await readFile(new URL('manifest.json',dir),'utf8'));
const parts=await Promise.all(manifest.parts.map(p=>readFile(new URL(p,dir),'utf8')));
const raw=parts.join(''),index=parseBsbText(raw,manifest);
const s=(book,chapter,startVerse,endVerse=startVerse)=>({book,chapter,startVerse,endVerse});
test('complete pinned corpus and exact sentinel',()=>{
 assert.equal(BOOKS.length,66); assert.equal(index.verseCount,31102);assert.equal(index.omittedCount,16);
 assert.equal(index.getVerse('GEN',1,1).text,'In the beginning God created the heavens and the earth.');
});
test('ordered discontinuous and cross-chapter/book spans',()=>{
 const out=resolveSpans(index,[s('1SA',17,1,11),s('1SA',17,16),s('GEN',1,31),s('GEN',2,1,3),s('JHN',3,16),s('GEN',1,31)]);
 assert.deepEqual(out.map(x=>x.records.length),[11,1,1,3,1,1]);
 assert.equal(out[1].records[0].verse,16);assert.equal(out[5].records[0].verse,31);
});
test('explicit omitted verse, no substitution',()=>{
 const out=resolveSpans(index,[s('MAT',17,20,22)])[0].records;
 assert.equal(out.length,3);assert.equal(out[1].omitted,true);assert.equal(out[1].text.trim(),'');
});
test('exact excerpts and errors',()=>{
 const out=resolveSpans(index,[{...s('GEN',1,1),excerpt:{from:'God created',through:'the heavens'}}])[0].records[0];
 assert.equal(out.text,'God created the heavens');assert.equal(out.isExcerpt,true);
 for(const e of [{from:'not here',through:'the heavens'},{from:'the',through:'earth'},{from:'earth',through:'God'}])assert.throws(()=>selectExcerpt(index.getVerse('GEN',1,1).text,e));
 assert.throws(()=>resolveSpans(index,[{...s('GEN',1,1,2),excerpt:{from:'God',through:'earth'}}]));
 assert.throws(()=>resolveSpans(index,[s('GEN',1,32)]));
 assert.throws(()=>resolveSpans(index,[s('GEN',1,2,1)]));
 assert.throws(()=>resolveSpans(index,[{...s('MAT',17,21),excerpt:{from:'a',through:'b'}}]));
});
test('reject malformed and duplicate source rows',()=>{
 assert.throws(()=>parseBsbText(raw.replace('Genesis 1:2\t','Genesis 1:1\t'),manifest));
 assert.throws(()=>parseBsbText(raw.replace('Genesis 1:2\t','bad row '),manifest));
 assert.throws(()=>parseBsbText(raw.slice(0,1000),manifest));
});
test('shared loader preserves part order and fails if missing',async()=>{
 const loaded=await loadBsbLibrary(manifest,p=>parts[manifest.parts.indexOf(p)]);
 assert.equal(loaded.getVerse('REV',22,21).text,index.getVerse('REV',22,21).text);
 await assert.rejects(()=>loadBsbLibrary({...manifest,parts:manifest.parts.slice(1)},()=>'')); 
 await assert.rejects(()=>loadBsbLibrary(manifest,p=>p==='part-02.txt'?undefined:parts[manifest.parts.indexOf(p)]));
});
