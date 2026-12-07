import {resolveSpans} from './bsb.mjs';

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
     blocks.push(Object.freeze(record.omitted?{kind:'omitted',book:record.book,chapter:record.chapter,verse:record.verse}:{kind:'verse',book:record.book,chapter:record.chapter,verse:record.verse,text:record.text,isExcerpt:record.isExcerpt,...(record.segments?{segments:record.segments}:{})}));
   }
   previous=span.records.at(-1);
 }
 return Object.freeze(blocks);
}

/** Render selected verse runs only. Metadata, gaps and omitted verse numbers are separate. */
export function renderReading(container, blocks) {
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
   if(!block.segments){
     if(!paragraph||paragraphId!==null)startParagraph();
     appendNumber(block.verse);paragraph.append(doc.createTextNode(block.text));continue;
   }
   for(let i=0;i<block.segments.length;i++){
     const s=block.segments[i],id=block.book+':'+block.chapter+':'+s.paragraph;
     if(!paragraph||paragraphId!==id)startParagraph(id,s.marker,s.blankBefore);
     if(i===0)appendNumber(block.verse);
     for(const r of s.runs){
       if(r.style==='add'||r.style==='wj'){
         const el=doc.createElement(r.style==='add'?'em':'span');el.className='scripture-'+r.style;el.textContent=r.text;paragraph.append(el);
       }else paragraph.append(doc.createTextNode(r.text));
     }
   }
 }
 container.replaceChildren(fragment);
}
