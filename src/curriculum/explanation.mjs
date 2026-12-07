// Plain text is authoritative. Optional italic ranges are half-open UTF-16
// offsets within that text, ordered and non-overlapping. Never store HTML.
const kinds=new Set(['paragraph','heading','poetry','listItem','quotation']);
const splitSurrogate=(text,n)=>n>0&&n<text.length&&/[\uD800-\uDBFF]/.test(text[n-1])&&/[\uDC00-\uDFFF]/.test(text[n]);
export function validItalics(block){
 if(typeof block?.text!=='string')return false;
 if(block.italics===undefined)return true;
 if(!Array.isArray(block.italics)||!block.italics.length)return false;
 let previous=0;
 for(const r of block.italics){
  if(!r||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start<previous||r.end<=r.start||r.end>block.text.length||splitSurrogate(block.text,r.start)||splitSurrogate(block.text,r.end))return false;
  previous=r.end;
 }
 return true;
}
export function inlineParts(block){
 if(!validItalics(block))throw Error('Invalid italic selection');
 const result=[];let pos=0;
 for(const {start,end} of block.italics??[]){
  if(start>pos)result.push({text:block.text.slice(pos,start),italic:false});
  result.push({text:block.text.slice(start,end),italic:true});pos=end;
 }
 if(pos<block.text.length)result.push({text:block.text.slice(pos),italic:false});
 return result;
}
export function renderExplanation(container,blocks,{editable=false}={}){
 const doc=container.ownerDocument,fragment=doc.createDocumentFragment();
 for(const block of blocks){
  if(!kinds.has(block.kind))throw Error('Unknown explanation block');
  const tag=editable?'div':({paragraph:'p',heading:'h3',poetry:'p',listItem:'p',quotation:'blockquote'})[block.kind];
  const node=doc.createElement(tag);node.dataset.kind=block.kind;node.className='explanation-'+block.kind;
  for(const part of inlineParts(block)){
   if(part.italic){const em=doc.createElement('em');em.textContent=part.text;node.append(em)}
   else node.append(doc.createTextNode(part.text));
  }
  fragment.append(node);
 }
 container.replaceChildren(fragment);
}
// Convert only text, block boundaries and semantic italic tags from the
// browser's editing DOM. HTML/attributes never enter the stored model.
export function readExplanation(container){
 const result=[];let text='',italics=[],kind='paragraph';
 function flush(){
  if(text.trim())result.push({kind,text,...(italics.length?{italics}:{})});
  text='';italics=[];kind='paragraph';
 }
 function append(value,italic){
  if(!value)return;
  const start=text.length;text+=value;
  if(italic){const last=italics.at(-1);if(last?.end===start)last.end=text.length;else italics.push({start,end:text.length})}
 }
 function visit(node,italic=false){
  if(node.nodeType===3){append(node.nodeValue,italic);return}
  if(node.nodeType!==1)return;
  const tag=node.tagName.toLowerCase();
  if(['script','style','iframe','object','img','svg','video','audio'].includes(tag))return;
  if(tag==='br'){append('\n',italic);return}
  const block=['div','p','h1','h2','h3','h4','h5','h6','li','blockquote','pre'].includes(tag);
  if(block){flush();kind=kinds.has(node.dataset?.kind)?node.dataset.kind:'paragraph'}
  // Browser may create inline style markup; accept italic state only, never
  // copy styles or attributes. Explicit normal cancels inherited emphasis.
  const style=node.style?.fontStyle;
  const active=style==='normal'?false:italic||tag==='i'||tag==='em'||style==='italic'||style==='oblique';
  for(const child of node.childNodes)visit(child,active);
  if(block)flush();
 }
 for(const child of container.childNodes)visit(child);
 flush();return result;
}
