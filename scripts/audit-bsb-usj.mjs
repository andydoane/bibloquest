import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseUsjBook,compareVerseMaps} from '../src/scripture/usj.mjs';
const codes='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const names='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalm|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
const sha=b=>createHash('sha256').update(b).digest('hex');
const expected='f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f';
const [arg,mode]=process.argv.slice(2);
if(!arg||!['--inspect','--write','--verify',undefined].includes(mode))throw Error('Usage: node scripts/audit-bsb-usj.mjs PATH_TO_ZIP [--inspect|--write|--verify]');
const zip=resolve(arg),bytes=await readFile(zip);
if(sha(bytes)!==expected)throw Error('Archive SHA-256 differs from the owner-supplied snapshot');
// Windows includes bsdtar (tar.exe), which supports ZIP archives. No Git Bash required.
const windows=process.platform==='win32';
const run=(args)=>execFileSync(windows?'tar.exe':'unzip',args,{maxBuffer:64*1024*1024});
const members=run(windows?['-tf',zip]:['-Z1',zip]).toString('utf8').trim().split(/\r?\n/u);
if(members.length!==66||new Set(members).size!==66||codes.some(c=>!members.includes(c+'.usj')))throw Error('Unexpected archive inventory');
const rows=new Map(),books=[],files=new Map();let rawBytes=0;
for(const code of codes){
 const original=run(windows?['-xOf',zip,code+'.usj']:['-p',zip,code+'.usj']);rawBytes+=original.length;
 const records=parseUsjBook(JSON.parse(original.toString('utf8')),code);
 for(const r of records){const key=code+' '+r.chapter+':'+r.verse;if(rows.has(key))throw Error('Duplicate '+key);rows.set(key,r);}
 const output=JSON.stringify(records)+'\n';files.set(code+'.json',output);
 books.push({book:code,sourceFile:code+'.usj',sourceSha256:sha(original),sourceBytes:original.length,verses:records.length,file:code+'.json',sha256:sha(output)});
}
if(rows.size!==31086||rawBytes!==19945426)throw Error('Unexpected archive corpus totals');
const missingNumbers=[];let previous=null;
for(const r of rows.values()){
 const start=previous?.book===r.book&&previous.chapter===r.chapter?previous.verse+1:1;
 for(let v=start;v<r.verse;v++)missingNumbers.push(r.book+' '+r.chapter+':'+v);
 previous=r;
}
const manifest={status:'candidate-not-authoritative',translation:'BSB',sourceUrl:'https://bereanbible.com/bsb_usj.zip',archiveSha256:expected,archiveBytes:bytes.length,format:'USJ 3.0',bookCount:books.length,numberedVerses:rows.size,missingNumbers,books};
console.log(JSON.stringify({archiveSha256:expected,archiveBytes:bytes.length,rawBytes,books:books.length,numberedVerses:rows.size,missingNumbers},null,2));
if(mode==='--inspect')process.exit(0);
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=join(root,'content/scripture/bsb');
const pinned=JSON.parse(await readFile(join(dir,'manifest.json'),'utf8'));
const tsv=Buffer.concat(await Promise.all(pinned.parts.map(p=>readFile(join(dir,p)))));
if(sha(tsv)!==pinned.sha256||pinned.sha256!=='2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96')throw Error('Pinned TSV integrity failure');
const oldRows=new Map(),lookup=new Map(names.map((name,i)=>[name,codes[i]]));
for(const line of tsv.toString('utf8').split(/\r?\n/u).slice(3)){
 if(!line)continue;const m=/^(.+?) (\d+:\d+)\t(.*)$/u.exec(line);if(!m||!lookup.has(m[1]))throw Error('Invalid TSV row');
 const key=lookup.get(m[1])+' '+m[2];if(oldRows.has(key))throw Error('Duplicate TSV row');oldRows.set(key,m[3]);
}
if(oldRows.size!==31102)throw Error('Unexpected TSV totals');
const comparison=compareVerseMaps(oldRows,rows);
const omitted=[...oldRows].filter(([,v])=>!v.trim()).map(([k])=>k).sort();
const omittedKeysMatch=JSON.stringify(omitted)===JSON.stringify([...missingNumbers].sort());
const report={archiveSha256:expected,tsvSha256:pinned.sha256,omittedKeysMatch,...comparison};
console.log(JSON.stringify({...report,differences:undefined},null,2));
if(mode==='--write'){
 const out=join(root,'content/scripture/usj-candidate');
 await mkdir(out,{recursive:false});
 await copyFile(zip,join(out,'source.zip'));
 for(const [name,body] of files)await writeFile(join(out,name),body,{flag:'wx'});
 await writeFile(join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 await writeFile(join(out,'comparison.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
 console.log('Candidate written; TSV remains authoritative. Review comparison.json before adoption.');
}

if(mode==='--verify'){
 const out=join(root,'content/scripture/usj-candidate');
 if(sha(await readFile(join(out,'source.zip')))!==expected)throw Error('Committed archive differs');
 const storedManifest=JSON.parse(await readFile(join(out,'manifest.json'),'utf8'));
 if(JSON.stringify(storedManifest)!==JSON.stringify(manifest))throw Error('USJ manifest differs from regeneration');
 for(const [name,body] of files){
  if(sha(await readFile(join(out,name)))!==sha(body))throw Error('USJ derived book differs: '+name);
 }
 const storedReport=JSON.parse(await readFile(join(out,'comparison.json'),'utf8'));
 if(JSON.stringify(storedReport)!==JSON.stringify(report))throw Error('USJ comparison report differs');
 if(!omittedKeysMatch||comparison.missing||comparison.additional)throw Error('Verse coverage mismatch');
 console.log('All 66 derived books, manifest, original archive and comparison report verified.');
}
