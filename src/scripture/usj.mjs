/** Candidate USJ 3.0 reader for the inspected Berean archive. No metadata is verse text. */
const BODY=new Set(['p','q1','q2','qr','li1','li2','lf','pc','d']);
const META=new Set(['h','toc1','toc2','toc3','mt1','s1','s2','r','ms','qa']);
const positive=s=>typeof s==='string'&&/^[1-9]\d*$/.test(s)&&Number.isSafeInteger(Number(s));
export function parseUsjBook(doc,book){
 if(doc?.type!=='USJ'||doc.version!=='3.0'||!Array.isArray(doc.content))throw Error('Invalid USJ root '+book);
 let chapter=0,verse=0,current=null,paragraph=0,blank=false,identified=false;
 const records=[];
 for(const p of doc.content){
  if(typeof p==='string'){if(p.trim())throw Error('Unexpected root text '+book);continue;}
  if(p.type==='book'){if(identified||p.code!==book||p.marker!=='id')throw Error('Invalid book marker '+book);identified=true;continue;}
  if(!identified)throw Error('Missing book marker '+book);
  if(p.type==='chapter'){
   if(p.marker!=='c'||!positive(p.number)||Number(p.number)!==chapter+1||p.sid!==book+' '+p.number)throw Error('Invalid chapter '+book);
   chapter=Number(p.number);verse=0;current=null;blank=false;continue;
  }
  if(p.type!=='para')throw Error('Unexpected top-level node '+p.type);
  const m=p.marker,nodes=p.content??[];
  if(!Array.isArray(nodes))throw Error('Invalid paragraph content');
  const hasVerse=nodes.some(n=>n?.type==='verse');
  if(META.has(m)||(m==='d'&&!hasVerse)){if(hasVerse)throw Error('Verse in metadata');continue;}
  if(m==='b'){if(nodes.length)throw Error('Nonempty blank marker');blank=true;continue;}
  if(!BODY.has(m))throw Error('Unsupported body paragraph '+m);
  paragraph++;let runs=[];
  const flush=()=>{
   if(!runs.length)return;
   // Trim layout whitespace at fragment edges only. Preserve interior punctuation and inline boundaries.
   while(runs.length&&!runs[0].text.trim())runs.shift();
   while(runs.length&&!runs.at(-1).text.trim())runs.pop();
   if(runs.length){
    runs[0].text=runs[0].text.trimStart();runs.at(-1).text=runs.at(-1).text.trimEnd();
    if(!current)throw Error('Unnumbered body text '+book+' '+chapter);
    current.segments.push({paragraph,marker:m,blankBefore:blank,runs});blank=false;
   }
   runs=[];
  };
  const visit=(n,style=null)=>{
   if(typeof n==='string'){if(n)runs.push({text:n,style});return;}
   if(n.type==='verse'){
    if(style||!chapter||n.marker!=='v'||!positive(n.number)||Number(n.number)<=verse||n.sid!==book+' '+chapter+':'+n.number)throw Error('Invalid verse milestone '+book);
    flush();verse=Number(n.number);current={book,chapter,verse,segments:[]};records.push(current);return;
   }
   if(n.type==='note'){if(n.marker!=='f')throw Error('Unexpected note marker');return;}
   if(n.type==='char'&&['add','wj'].includes(n.marker)&&Array.isArray(n.content)){for(const c of n.content)visit(c,n.marker);return;}
   throw Error('Unsupported body node '+JSON.stringify(n).slice(0,100));
  };
  for(const n of nodes)visit(n);flush();
 }
 if(!identified||!records.length)throw Error('Empty USJ book '+book);
 return records.map(r=>{
  const text=r.segments.map(s=>s.runs.map(t=>t.text).join('')).join(' ');
  if(!text.trim())throw Error('Empty numbered verse '+book+' '+r.chapter+':'+r.verse);
  return {...r,text,omitted:false};
 });
}
export const normalizeWhitespace=s=>s.trim().replace(/\s+/gu,' ');
export function compareVerseMaps(oldRows,newRows){
 const result={exact:0,whitespaceOnly:0,dashSpacingOnly:0,otherTextDifferences:0,omitted:0,missing:0,additional:0,differences:[]};
 const dash=s=>normalizeWhitespace(s).replace(/\s*—\s*/gu,'—');
 for(const [key,old] of oldRows){
  const next=newRows.get(key);let category;
  if(!next){if(!old.trim()){result.omitted++;continue;}category='missing';}
  else if(old===next.text){result.exact++;continue;}
  else if(normalizeWhitespace(old)===normalizeWhitespace(next.text))category='whitespaceOnly';
  else if(dash(old)===dash(next.text))category='dashSpacingOnly';
  else category='otherTextDifferences';
  result[category]++;result.differences.push({reference:key,category,tsv:old,usj:next?.text??null});
 }
 for(const [key,next] of newRows)if(!oldRows.has(key)){result.additional++;result.differences.push({reference:key,category:'additional',tsv:null,usj:next.text});}
 return result;
}
