import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {parseBsbText,resolveSpans} from '../src/scripture/bsb.mjs';
const dir=new URL('../content/scripture/bsb/',import.meta.url);
const manifest=JSON.parse(await readFile(new URL('manifest.json',dir),'utf8'));
if(manifest.format!=='utf8-tab-delimited-concatenated-parts-v1'||manifest.parts.length!==18||
 manifest.parts.some((p,i)=>p!=='part-'+String(i+1).padStart(2,'0')+'.txt')) throw Error('Invalid BSB manifest');
const bytes=Buffer.concat(await Promise.all(manifest.parts.map(p=>readFile(new URL(p,dir)))));
const sha=createHash('sha256').update(bytes).digest('hex');
if(sha!==manifest.sha256||bytes.length!==manifest.byteLength) throw Error('BSB source bytes differ from pinned manifest; do not silently update');
const index=parseBsbText(bytes.toString('utf8'),manifest);
for(const [book,chapter,verse] of [['GEN',1,1],['EXO',15,11],['PSA',23,1],['JHN',3,16],['REV',22,21]]){
 const result=resolveSpans(index,[{book,chapter,startVerse:verse,endVerse:verse}])[0].records[0];
 if(result.omitted||!result.text.trim()) throw Error('Missing sentinel '+book);
}
console.log('Verified BSB: '+index.bookCount+' books, '+index.verseCount+' numbered records, '+index.omittedCount+' omitted; '+bytes.length+' bytes; SHA-256 '+sha);
