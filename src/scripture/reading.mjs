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
     blocks.push(Object.freeze(record.omitted?{kind:'omitted',book:record.book,chapter:record.chapter,verse:record.verse}:{kind:'verse',book:record.book,chapter:record.chapter,verse:record.verse,text:record.text,isExcerpt:record.isExcerpt}));
   }
   previous=span.records.at(-1);
 }
 return Object.freeze(blocks);
}

/** Safe DOM rendering of the plain-text fallback. No HTML injection or hidden full-chapter text. */
export function renderReading(container, blocks) {
 const doc=container.ownerDocument;
 const fragment=doc.createDocumentFragment(); let paragraph=null;
 const startParagraph=()=>{paragraph=doc.createElement('p');paragraph.className='scripture-paragraph';fragment.append(paragraph);};
 for(const block of blocks){
   if(block.kind==='gap'||block.kind==='section'||block.kind==='omitted'){
     paragraph=null;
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
   if(block.kind!=='verse') throw Error('Unknown reading block');
   if(!paragraph)startParagraph();
   if(paragraph.childNodes.length)paragraph.append(doc.createTextNode(' '));
   const n=doc.createElement('sup');n.className='scripture-verse-number';
   n.textContent=String(block.verse);
   const label=doc.createElement('span');label.className='scripture-sr-only';label.textContent='Verse ';
   n.prepend(label);
   paragraph.append(n,doc.createTextNode(' '+block.text));
 }
 container.replaceChildren(fragment);
}
