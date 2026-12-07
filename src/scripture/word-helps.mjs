// Word Helps never replace or append to the canonical verse text.
// Coordinates are full-verse UTF-16 offsets; previews may be clipped.
export function wordHelpsForBlock(block,helps=[]){
 const base=block.sourceStart??0;
 const result=[];
 for(const h of (Array.isArray(helps)?helps:[])){
   if(!h||h.book!==block.book||h.chapter!==block.chapter||h.verse!==block.verse)continue;
   const start=h.start-base,end=h.end-base;
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<=start||end>block.text.length||block.text.slice(start,end)!==h.text||typeof h.explanation!=='string'||!h.explanation.trim())continue;
   result.push({start,end,help:h});
 }
 result.sort((a,b)=>a.start-b.start||a.end-b.end);
 // Invalid overlaps are reported in preflight; avoid duplicate rendered text.
 return result.filter((h,i)=>i===0||h.start>=result[i-1].end);
}
export function splitHelpText(text,offset,helps){
 const pieces=[];let pos=0;
 for(const h of helps){
   const a=Math.max(0,h.start-offset),b=Math.min(text.length,h.end-offset);
   if(a>=b||b<=pos)continue;
   const start=Math.max(a,pos);
   if(start>pos)pieces.push({text:text.slice(pos,start)});
   pieces.push({text:text.slice(start,b),help:h.help});pos=b;
 }
 if(pos<text.length)pieces.push({text:text.slice(pos)});
 return pieces;
}
export function anchorFromOffsets(block,start,end){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<=start||end>block.text.length)return null;
 const raw=block.text.slice(start,end),text=raw.trim();
 if(!text)return null;
 const leading=raw.length-raw.trimStart().length,base=block.sourceStart??0;
 start+=leading;end=start+text.length;
 const split=n=>n>0&&n<block.text.length&&/[\uD800-\uDBFF]/.test(block.text[n-1])&&/[\uDC00-\uDFFF]/.test(block.text[n]);
 if(split(start)||split(end))return null;
 return {book:block.book,chapter:block.chapter,verse:block.verse,start:base+start,end:base+end,text};
}
export function makeWordHelp(block,first,last,explanation){
 const words=Array.from(block.text.matchAll(/\S+/gu),m=>({text:m[0],offset:m.index}));
 if(!Number.isInteger(first)||!Number.isInteger(last)||first<0||last<first||last>=words.length||typeof explanation!=='string'||!explanation.trim()||Array.from(explanation.trim()).length>600)throw Error('Select words and enter an explanation (up to 600 characters).');
 const anchor=anchorFromOffsets(block,words[first].offset,words[last].offset+words[last].text.length);
 if(!anchor)throw Error('Invalid selected words');return {...anchor,explanation:explanation.trim()};
}
export function openWordHelp(container,help,trigger){
 const doc=container.ownerDocument,dialog=doc.createElement('dialog');
 dialog.className='scripture-help-dialog';dialog.setAttribute('aria-label','Bible Word Help: '+help.text);
 const title=doc.createElement('h3');title.textContent=help.text;
 const p=doc.createElement('p');p.textContent=help.explanation;
 const close=doc.createElement('button');close.type='button';close.textContent='Close';
 close.addEventListener('click',()=>dialog.close());
 dialog.append(title,p,close);doc.body.append(dialog);
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus()},{once:true});
 dialog.showModal();close.focus();
}
