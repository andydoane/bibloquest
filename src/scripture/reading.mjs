import {resolveSpans} from './bsb.mjs';
import {wordHelpsForBlock,splitHelpText,openWordHelp,anchorFromOffsets} from './word-helps.mjs';

/** Project only the requested verses. Never look up skipped content for display.
 * A gap means a forward jump in the same book; a change of book, repeated or
 * reversed selection starts a new section, not an assertion of omitted verses.
 */
export function buildReading(index, spans) {
 const resolved=resolveSpans(index,spans);
 const blocks=[]; let previous=null;
 for(const span of resolved){
   const first=span.records[0];
   if(previous){
     const sameBook=previous.book===first.book;
     const sameChapter=sameBook&&previous.chapter===first.chapter;
     const consecutive=sameChapter&&first.verse===previous.verse+1;
     const nextChapter=sameBook&&first.chapter===previous.chapter+1&&first.verse===1&&!index.getVerse(previous.book,previous.chapter,previous.verse+1);
     if(!consecutive&&!nextChapter){
       const forward=sameBook&&(first.chapter>previous.chapter||(sameChapter&&first.verse>previous.verse));
       blocks.push(Object.freeze(forward?{kind:'gap'}:{kind:'section',reference:span.reference}));
     }else if(nextChapter){
       blocks.push(Object.freeze({kind:'section',reference:span.reference}));
     }
   }
   for(const record of span.records){
     blocks.push(Object.freeze(record.omitted?{kind:'omitted',book:record.book,chapter:record.chapter,verse:record.verse}:{kind:'verse',book:record.book,chapter:record.chapter,verse:record.verse,text:record.text,isExcerpt:record.isExcerpt,...(record.isExcerpt?{sourceStart:record.sourceStart}:{}),...(record.segments?{segments:record.segments}:{})}));
   }
   previous=span.records.at(-1);
 }
 return Object.freeze(blocks);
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
export function renderReading(container, blocks, {wordHelps=[]}={}) {
 const doc=container.ownerDocument,fragment=doc.createDocumentFragment();
 let paragraph=null, paragraphId=null;
 const startParagraph=(id=null,marker='p',blank=false)=>{
   paragraph=doc.createElement('p');paragraphId=id;
   paragraph.className='scripture-paragraph'+(marker==='p'?'':' scripture-'+marker)+(blank?' scripture-stanza':'');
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
   let offset=0;
   function appendRun(text,style){
     let position=offset;
     for(const piece of splitHelpText(text,offset,helps)){
       let node=doc.createTextNode(piece.text);
       verseTextPositions.set(node,{block,offset:position});position+=piece.text.length;
       if(style==='add'||style==='wj'){
         const el=doc.createElement(style==='add'?'em':'span');el.className='scripture-'+style;el.append(node);node=el;
       }
       if(piece.help){
         const button=doc.createElement('button');button.type='button';button.className='scripture-word-help';
         button.setAttribute('aria-label',piece.text+' — Word Help');button.setAttribute('aria-haspopup','dialog');
         button.append(node);button.addEventListener('click',()=>openWordHelp(container,piece.help,button));node=button;
       }
       paragraph.append(node);
     }
     offset+=text.length;
   }
   if(!block.segments){
     if(!paragraph||paragraphId!==null)startParagraph();
     appendNumber(block.verse);appendRun(block.text);continue;
   }
   for(let i=0;i<block.segments.length;i++){
     const s=block.segments[i],id=block.book+':'+block.chapter+':'+s.paragraph;
     if(!paragraph||paragraphId!==id)startParagraph(id,s.marker,s.blankBefore);
     if(i===0)appendNumber(block.verse);
     for(const r of s.runs)appendRun(r.text,r.style);
     offset++; // canonical flattened separator between segments
   }
 }
 container.replaceChildren(fragment);
}
