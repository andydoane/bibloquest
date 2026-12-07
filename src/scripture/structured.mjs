import {BOOKS} from './bsb.mjs';

export const USJ_ARCHIVE_SHA256='f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f';
export const USJ_DIRECTORY='usj-candidate/';
export const OMITTED=Object.freeze('MAT 17:21|MAT 18:11|MAT 23:14|MRK 7:16|MRK 9:44|MRK 9:46|MRK 11:26|MRK 15:28|LUK 17:36|LUK 23:17|JHN 5:4|ACT 8:37|ACT 15:34|ACT 24:7|ACT 28:29|ROM 16:24'.split('|'));
const markers=new Set(['p','q1','q2','qr','li1','li2','lf','pc','d']);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const key=(b,c,v)=>b+' '+c+':'+v;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

/** Runtime asset reader receives paths relative to content/scripture/. No publisher requests.
 * Source hashes and reproducibility are checked before packaging by the audit script.
 * The directory name is historical; this loader selects it deliberately, never falls back to TSV.
 */
export async function loadCanonicalBsbLibrary(readAsset){
 const active=JSON.parse(await readAsset('active.json'));
 if(active.translation!=='BSB'||active.format!=='usj-derived-v1'||active.directory!==USJ_DIRECTORY||active.archiveSha256!==USJ_ARCHIVE_SHA256)throw Error('Unexpected active Scripture source');
 const manifest=JSON.parse(await readAsset(USJ_DIRECTORY+'manifest.json'));
 if(manifest.translation!=='BSB'||manifest.format!=='USJ 3.0'||manifest.archiveSha256!==USJ_ARCHIVE_SHA256||manifest.bookCount!==66||manifest.numberedVerses!==31086||
    !Array.isArray(manifest.books)||!same(manifest.books.map(b=>b.book),BOOKS.map(b=>b.id))||!same(manifest.missingNumbers,OMITTED))throw Error('Invalid USJ manifest');
 const records=new Map(),gaps=[];
 for(const entry of manifest.books){
  if(entry.file!==entry.book+'.json'||!positive(entry.verses))throw Error('Invalid USJ book manifest');
  const rows=JSON.parse(await readAsset(USJ_DIRECTORY+entry.file));
  if(!Array.isArray(rows)||rows.length!==entry.verses)throw Error('Invalid USJ book count '+entry.book);
  let chapter=0,verse=0,lastParagraph=0;
  for(const row of rows){
   if(row.book!==entry.book||!positive(row.chapter)||!positive(row.verse)||row.omitted!==false||typeof row.text!=='string'||!row.text.trim()||!Array.isArray(row.segments)||!row.segments.length)throw Error('Invalid USJ verse '+entry.book);
   if(row.chapter!==chapter){if(row.chapter!==chapter+1)throw Error('Nonconsecutive chapter');chapter=row.chapter;verse=0;}
   if(row.verse<=verse)throw Error('Nonconsecutive verse order');
   for(let v=verse+1;v<row.verse;v++)gaps.push(key(row.book,chapter,v));
   verse=row.verse;
   const segments=row.segments.map(s=>{
    if(!positive(s.paragraph)||s.paragraph<lastParagraph||!markers.has(s.marker)||typeof s.blankBefore!=='boolean'||!Array.isArray(s.runs)||!s.runs.length)throw Error('Invalid USJ segment');
    lastParagraph=s.paragraph;
    const runs=s.runs.map(r=>{if(typeof r.text!=='string'||!['add','wj',null].includes(r.style))throw Error('Invalid USJ run');return Object.freeze({text:r.text,style:r.style});});
    return Object.freeze({paragraph:s.paragraph,marker:s.marker,blankBefore:s.blankBefore,runs:Object.freeze(runs)});
   });
   if(segments.map(s=>s.runs.map(r=>r.text).join('')).join(' ')!==row.text)throw Error('USJ segment/text mismatch');
   records.set(key(row.book,chapter,verse),Object.freeze({book:row.book,chapter,verse,text:row.text,omitted:false,segments:Object.freeze(segments)}));
  }
 }
 if(records.size!==31086||!same(gaps,OMITTED))throw Error('Unexpected USJ coverage');
 for(const ref of OMITTED){const [book,cv]=ref.split(' '),[chapter,verse]=cv.split(':').map(Number);records.set(ref,Object.freeze({book,chapter,verse,text:'',omitted:true}));}
 return Object.freeze({translation:'BSB',archiveSha256:USJ_ARCHIVE_SHA256,bookCount:66,verseCount:records.size,omittedCount:OMITTED.length,getVerse:(b,c,v)=>records.get(key(b,c,v))});
}
