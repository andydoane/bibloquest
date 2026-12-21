import {BOOKS,resolveSpans} from './bsb.mjs';
import {wordHelpsForBlock,splitHelpText,openWordHelp,anchorFromOffsets} from './word-helps.mjs';

/** Project only the requested verses. Never look up skipped content for display.
 * A gap means a forward jump in the same book; a change of book, repeated or
 * reversed selection starts a new section, not an assertion of omitted verses.
 */
export function buildReading(index, spans) {
 return projectReading(index,resolveSpans(index,spans)).blocks;
}

const nextChapter=(index,previous,first)=>previous.book===first.book&&first.chapter===previous.chapter+1&&first.verse===1&&!index.getVerse(previous.book,previous.chapter,previous.verse+1);
const nextVerse=(previous,first)=>previous.book===first.book&&previous.chapter===first.chapter&&first.verse===previous.verse+1;
const names=new Map(BOOKS.map(b=>[b.id,b.name]));

// References describe selected ranges only. Canonical chapter boundaries,
// not hard-coded chapter lengths, determine cross-chapter adjacency.
function childReference(index,spans){
 const ranges=[];
 for(const span of spans){
  const first=span.records[0],last=span.records.at(-1),range=ranges.at(-1);
  if(range&&(nextVerse(range.last,first)||nextChapter(index,range.last,first))){range.last=last;continue}
  if(range&&range.last.isExcerpt&&first.isExcerpt&&range.last.chapter===first.chapter&&range.last.book===first.book&&range.last.verse===first.verse){range.last=last;continue}
  ranges.push({first,last});
 }
 return ranges.map(({first,last},i)=>{
  const prior=ranges[i-1]?.last;
  const start=(i===0?names.get(first.book)+' ':'')+(i===0||prior.chapter!==first.chapter?first.chapter+':':'')+first.verse;
  const end=first.chapter!==last.chapter?'–'+last.chapter+':'+last.verse:first.verse!==last.verse?'–'+last.verse:'';
  return start+end;
 }).join(', ');
}

// Child-only additive projection: one flat block list (for pacing and gem
// selection) with contiguous half-open group ranges. Editorial rendering
// retains its existing section/gap behavior through buildReading.
export function buildChildReading(index,spans){
 const {blocks,groups}=projectReading(index,resolveSpans(index,spans),true);
 return Object.freeze({reference:groups.map(g=>g.reference).join('; '),blocks,groups});
}
function projectReading(index,resolved,child=false){
 const selected=resolved.flatMap(s=>s.records);
 const compare=(a,b)=>a.chapter-b.chapter||a.verse-b.verse;
 const blocks=[],groups=[]; let previous=null,groupStart=0,groupSpans=[];
 function finishGroup(){
  groups.push(Object.freeze({reference:childReference(index,groupSpans),start:groupStart,end:blocks.length}));
  groupStart=blocks.length;groupSpans=[];
 }
 for(const span of resolved){
   const first=span.records[0];
   if(previous){
     const sameBook=previous.book===first.book;
     const sameChapter=sameBook&&previous.chapter===first.chapter;
     const consecutive=nextVerse(previous,first);
     const adjacentChapter=nextChapter(index,previous,first);
     const sameVerse=first.isExcerpt&&previous.isExcerpt&&sameChapter&&first.verse===previous.verse&&first.sourceStart>=previous.sourceStart+previous.text.length;
     if(child&&!sameChapter&&!adjacentChapter){
       finishGroup();
     }else if(!consecutive&&!adjacentChapter&&!sameVerse){
       const forward=sameBook&&(first.chapter>previous.chapter||(sameChapter&&first.verse>previous.verse));
       const reordered=forward&&selected.some(r=>r.book===first.book&&compare(previous,r)<0&&compare(r,first)<0);
       blocks.push(Object.freeze(forward&&!reordered?{kind:'gap'}:{kind:'section',reference:span.reference}));
     }else if(adjacentChapter&&!child){
       blocks.push(Object.freeze({kind:'section',reference:span.reference}));
     }
   }
   if(child)groupSpans.push(span);
   for(const record of span.records){
     blocks.push(Object.freeze(record.omitted?{kind:'omitted',book:record.book,chapter:record.chapter,verse:record.verse}:{kind:'verse',book:record.book,chapter:record.chapter,verse:record.verse,text:record.text,isExcerpt:record.isExcerpt,...(record.isExcerpt?{sourceStart:record.sourceStart,sourceLength:index.getVerse(record.book,record.chapter,record.verse).text.length}:{}),...(record.segments?{segments:record.segments}:{})}));
   }
   previous=span.records.at(-1);
 }
 // Neighboring, forward nonoverlapping excerpts of the same verse form one
 // numbered verse. Only numeric omission metadata survives projection.
 if(child)finishGroup();
 const same=(a,b)=>a?.kind==='verse'&&b?.kind==='verse'&&a.isExcerpt&&b.isExcerpt&&a.book===b.book&&a.chapter===b.chapter&&a.verse===b.verse&&a.sourceStart+a.text.length<=b.sourceStart;
 const projected=Object.freeze(blocks.map((b,i)=>{
   if(b.kind!=='verse'||!b.isExcerpt)return b;
   const prev=blocks[i-1],next=blocks[i+1],continuation=same(prev,b),continues=same(b,next);
   const end=b.sourceStart+b.text.length;
   const gap=continues?index.getVerse(b.book,b.chapter,b.verse).text.slice(end,next.sourceStart):'';
   const omittedAfter=continues? /\S/u.test(gap):end<b.sourceLength;
   return Object.freeze({...b,continuation,omittedBefore:!continuation&&b.sourceStart>0,omittedAfter,spaceAfter:continues&&!omittedAfter&&gap.length>0});
 }));
 return {blocks:projected,groups:Object.freeze(groups)};
}

const verseTextPositions=new WeakMap();
/** Read a single-verse selection from the actual displayed text nodes. */
export function readWordHelpSelection(container){
 const selection=container.ownerDocument.getSelection?.();
 if(!selection||selection.isCollapsed||selection.rangeCount!==1)return null;
 const range=selection.getRangeAt(0),a=verseTextPositions.get(range.startContainer),b=verseTextPositions.get(range.endContainer);
 if(!a||!b||a.block!==b.block||!container.contains(range.startContainer)||!container.contains(range.endContainer))return null;
 return anchorFromOffsets(a.block,a.offset+range.startOffset,b.offset+range.endOffset);
}

/** Render selected verse runs only. Metadata, gaps and omitted verse numbers are separate. */
export function renderReading(container, blocks, {wordHelps=[],inlineWordHelps=false,publisherItalics=true,onWordHelp=(help,trigger)=>openWordHelp(container,help,trigger)}={}) {
 const doc=container.ownerDocument,fragment=doc.createDocumentFragment();
 let paragraph=null, paragraphId=null;
 const startParagraph=(id=null,marker='p',blank=false)=>{
   paragraph=doc.createElement('p');paragraphId=id;
   paragraph.className='scripture-paragraph'+(marker==='p'?'':' scripture-'+marker)+(blank?' scripture-stanza':'')+(!publisherItalics&&marker==='d'?' scripture-upright':'');
   fragment.append(paragraph);
 };
 const appendNumber=(verse)=>{
   if(paragraph.childNodes.length)paragraph.append(doc.createTextNode(' '));
   const n=doc.createElement('sup');n.className='scripture-verse-number';n.textContent=String(verse);
   const label=doc.createElement('span');label.className='scripture-sr-only';label.textContent='Verse ';
   n.prepend(label);paragraph.append(n,doc.createTextNode(' '));
 };
 for(const block of blocks){
   if(block.kind==='gap'||block.kind==='section'||block.kind==='omitted'){
     paragraph=null;paragraphId=null;
     const el=doc.createElement('p');
     el.className=block.kind==='gap'?'scripture-gap':block.kind==='section'?'scripture-section':'scripture-omitted';
     if(block.kind==='gap'){
       const dots=doc.createElement('span');dots.textContent='. . . .';dots.setAttribute('aria-hidden','true');
       const label=doc.createElement('span');label.className='scripture-sr-only';label.textContent='Verses skipped in this reading';
       el.append(dots,label);
     }else if(block.kind==='section'){el.textContent=block.reference;}
     else{el.textContent='Verse '+block.verse+' is omitted in this BSB edition.';}
     fragment.append(el);continue;
   }
   if(block.kind!=='verse')throw Error('Unknown reading block');
   const helps=wordHelpsForBlock(block,wordHelps);
   // Display-only punctuation adjustment. Source text, anchors and positions
   // remain exact; do not feed ellipses into Word Help selection.
   const visibleLength=block.omittedAfter&&/[,.;:]$/u.test(block.text)?block.text.replace(/[,.;:]$/u,'').length:block.text.length;
   let offset=0;
   function appendRun(text,style){
     const length=text.length;
     text=text.slice(0,Math.max(0,visibleLength-offset));
     let position=offset;
     for(const piece of splitHelpText(text,offset,helps)){
       let node=doc.createTextNode(piece.text);
       verseTextPositions.set(node,{block,offset:position});position+=piece.text.length;
       if(style==='add'||style==='wj'){
         const upright=style==='add'&&!publisherItalics;
         const el=doc.createElement(style==='add'&&!upright?'em':'span');el.className=upright?'scripture-supplied-upright':'scripture-'+style;el.append(node);node=el;
       }
       if(piece.help){
         const button=doc.createElement(inlineWordHelps?'span':'button');
         if(inlineWordHelps){button.setAttribute('role','button');button.setAttribute('tabindex','0');button.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onWordHelp(piece.help,button)}})}else button.type='button';
         button.className='scripture-word-help'+(inlineWordHelps?' scripture-word-help-inline':'');
         button.setAttribute('aria-label',piece.text+' — Word Help');button.setAttribute('aria-haspopup','dialog');
         button.append(node);button.addEventListener('click',()=>onWordHelp(piece.help,button));node=button;
       }
       paragraph.append(node);
     }
     offset+=length;
   }
   function begin(){if(!block.continuation)appendNumber(block.verse);if(block.omittedBefore)paragraph.append(doc.createTextNode('... '));}
   function finish(){if(block.omittedAfter)paragraph.append(doc.createTextNode(blocks[blocks.indexOf(block)+1]?.continuation?'... ':'...'));else if(block.spaceAfter)paragraph.append(doc.createTextNode(' '));}
   if(!block.segments){
     if(!paragraph||paragraphId!==null)startParagraph();
     begin();appendRun(block.text);finish();continue;
   }
   for(let i=0;i<block.segments.length;i++){
     const s=block.segments[i],id=block.book+':'+block.chapter+':'+s.paragraph;
     if(!paragraph||paragraphId!==id)startParagraph(id,s.marker,s.blankBefore);
     if(i===0)begin();
     for(const r of s.runs)appendRun(r.text,r.style);
     offset++; // canonical flattened separator between segments
   }
   finish();
 }
 container.replaceChildren(fragment);
}
