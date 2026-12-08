// Plain text anchors, half-open UTF-16 offsets, exact selected occurrence.
export function validLinkAnchor(prompt,link){
 if(typeof prompt!=='string'||!link||!Number.isSafeInteger(link.start)||!Number.isSafeInteger(link.end)||link.start<0||link.end<=link.start||link.end>prompt.length||typeof link.text!=='string'||!link.text.trim()||prompt.slice(link.start,link.end)!==link.text)return false;
 const split=n=>n>0&&n<prompt.length&&/[\uD800-\uDBFF]/u.test(prompt[n-1])&&/[\uDC00-\uDFFF]/u.test(prompt[n]);return !split(link.start)&&!split(link.end);
}
export function promptParts(prompt,links=[]){
 const parts=[];let end=0;
 for(const link of (Array.isArray(links)?links.filter(l=>validLinkAnchor(prompt,l)):[]).sort((a,b)=>a.start-b.start)){
  if(!validLinkAnchor(prompt,link)||link.start<end)continue;
  if(link.start>end)parts.push({text:prompt.slice(end,link.start)});
  parts.push({text:link.text,link});end=link.end;
 }
 if(end<prompt.length)parts.push({text:prompt.slice(end)});
 return parts;
}
export function renderQuestionPrompt(container,prompt,links,openLink){
 const doc=container.ownerDocument,fragment=doc.createDocumentFragment();
 for(const part of promptParts(prompt,links)){
  if(!part.link)fragment.append(doc.createTextNode(part.text));
  else{const b=doc.createElement('button');b.type='button';b.className='question-scripture-link';b.textContent=part.text;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',part.text+' — open Bible passage');b.addEventListener('click',()=>openLink(part.link,b));fragment.append(b)}
 }
 container.replaceChildren(fragment);
}
export function addScriptureLink(q,start,end,spans=[]){
 const links=q.scriptureLinks??[],text=q.prompt.slice(start,end);
 let n=1;while(links.some(l=>l.id==='ref-'+n))n++;
 const link={id:'ref-'+n,start,end,text,spans:structuredClone(spans)};
 if(!validLinkAnchor(q.prompt,link))throw Error('Select nonempty text in the question.');
 if(links.some(l=>start<l.end&&end>l.start))throw Error('The selection overlaps a Scripture link.');
 if(links.length>=10)throw Error('At most ten Scripture links per question.');
 return [...links,link].sort((a,b)=>a.start-b.start);
}
