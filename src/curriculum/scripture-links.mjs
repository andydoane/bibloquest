// Question-level Bible help. No prompt offsets and no automatic expansion.
// Migrate explicit old links only; absent or empty selection means no button.
const clone=x=>JSON.parse(JSON.stringify(x));
const list=x=>Array.isArray(x)?x:[];
const same=(a,b)=>a.book===b.book&&a.chapter===b.chapter;
const bounds=s=>s.excerpt&&Number.isSafeInteger(s.excerpt.fromOffset)&&Number.isSafeInteger(s.excerpt.throughOffset)?[s.excerpt.fromOffset,s.excerpt.throughOffset+s.excerpt.through.length]:null;
function intersect(a,b){
 if(!a||!b||!same(a,b))return null;
 const startVerse=Math.max(a.startVerse,b.startVerse),endVerse=Math.min(a.endVerse,b.endVerse);
 if(!Number.isSafeInteger(startVerse)||!Number.isSafeInteger(endVerse)||startVerse>endVerse)return null;
 const base={book:a.book,chapter:a.chapter,startVerse,endVerse};
 if(!a.excerpt&&!b.excerpt)return base;
 if(!a.excerpt||!b.excerpt)return {...base,excerpt:clone(a.excerpt??b.excerpt)};
 if(JSON.stringify(a.excerpt)===JSON.stringify(b.excerpt))return {...base,excerpt:clone(a.excerpt)};
 const x=bounds(a),y=bounds(b);
 // Without canonical text, only select a fully contained exact excerpt.
 if(x&&y){if(x[0]>=y[0]&&x[1]<=y[1])return {...base,excerpt:clone(a.excerpt)};if(y[0]>=x[0]&&y[1]<=x[1])return {...base,excerpt:clone(b.excerpt)}}
 return null;
}
const dedupe=spans=>spans.filter((s,i)=>spans.findIndex(t=>JSON.stringify(t)===JSON.stringify(s))===i);
export function readingHelpSpans(lesson,q){
 const result=[];
 for(const e of list(q.evidence))if(e?.kind==='reading'){
  for(const assigned of list(lesson.days?.[e.day-1]?.reading?.spans))for(const wanted of list(e.spans)){
   const span=intersect(assigned,wanted);if(span)result.push(span);
  }
 }
 return dedupe(result);
}
export function clipExplicitSpans(lesson,spans){
 const assigned=list(lesson.days).flatMap(d=>list(d?.reading?.spans));
 const result=[];
 for(const s of spans){
  if(!s||!Number.isSafeInteger(s.startVerse)||!Number.isSafeInteger(s.endVerse)||s.endVerse-s.startVerse>200||s.endVerse<s.startVerse){result.push(s);continue}
  for(let verse=s.startVerse;verse<=s.endVerse;verse++){
   const unit={...s,startVerse:verse,endVerse:verse};
   const matches=assigned.filter(a=>a&&same(a,unit)&&a.startVerse<=verse&&a.endVerse>=verse);
   if(!matches.length)result.push(unit);
   else for(const a of matches){const part=intersect(a,unit);if(part)result.push(part)}
  }
 }
 return dedupe(result);
}
export function migrateBibleHelp(lesson){
 const retired=Object.create(null);
 function migrate(q,key){
  if(!q||typeof q!=='object')return;
  const links=list(q.scriptureLinks);
  if(Object.hasOwn(q,'scriptureLinks')){retired[key]=clone(q.scriptureLinks);delete q.scriptureLinks}
  const linked=links.flatMap(l=>list(l?.spans));
  if(!Object.hasOwn(q,'checkBible')&&linked.length)q.checkBible={spans:clone(linked)};

 }
 for(const [i,d] of list(lesson.days).entries()){
  if(d?.intro?.kind==='recap')migrate(d.intro,'recap-'+(i+1));
  for(const q of list(d?.challenge?.questions))migrate(q,q?.id??'unknown');
 }
 for(const q of list(lesson.quiz?.questions))migrate(q,q?.id??'unknown');
 return retired;
}
export function lessonWordHelps(lesson){return list(lesson.days).flatMap(d=>list(d?.reading?.wordHelps))}
