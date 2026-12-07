// Form controls edit only the working copy. Approval and source files are not editable here.
export const sections=[['overview','Lesson details'],...Array.from({length:6},(_,i)=>['day'+(i+1),'Day '+(i+1)]),['quiz','Final quiz'],['treasure','Treasure & trail']];
const roots={overview:['title','importantIdea','memoryVerse'],quiz:['quiz'],treasure:['treasure','trail']};
const forbidden=new Set(['__proto__','constructor','prototype']);
export function sectionPaths(section){
 if(/^day[1-6]$/.test(section))return [['days',Number(section.slice(3))-1]];
 return (roots[section]??[]).map(k=>[k]);
}
export function getAt(value,path){return path.reduce((v,k)=>v?.[k],value)}
export function changeField(lesson,path,value){
 if(!Array.isArray(path)||!path.length||path.some(k=>forbidden.has(String(k))))throw Error('Invalid editor path');
 const allowed=sections.some(([s])=>sectionPaths(s).some(p=>p.every((k,i)=>path[i]===k)));
 if(!allowed)throw Error('Field is outside editable lesson sections');
 const next=structuredClone(lesson);
 let obj=next;
 for(const k of path.slice(0,-1)){if(!obj||typeof obj!=='object'||!Object.hasOwn(obj,k))throw Error('Missing field');obj=obj[k]}
 if(!obj||typeof obj!=='object')throw Error('Missing field');
 const key=path.at(-1);
 if(Array.isArray(obj)&&(!Number.isInteger(key)||key<0||key>=obj.length))throw Error('Invalid array index');
 obj[key]=structuredClone(value);return next;
}
const names={importantIdea:'Important Idea',memoryVerse:'Memory verse',sourceReference:'Reading reference',spans:'Selected verse spans',book:'Bible book (USFM)',chapter:'Chapter',startVerse:'First verse',endVerse:'Last verse',excerpt:'Partial verse',from:'Start text (exact)',through:'End text (exact)',intro:'Intro / Last Time',reading:'Bible Reading',lookFor:'Look For',explanation:'Explanation',challenge:'Explorer Challenge',nugget:"Today's Nugget",prayer:'Prayer Time',correctChoiceId:'Correct choice ID',questionId:'Linked question ID',readingPrompt:'Reading-related prayer',questions:'Questions',choices:'Answer choices',presentations:'Microgame presentations',wordHunt:'Word hunt',source:'Quiz source',evidence:'Answer evidence',origin:'Question source',artBrief:'Art brief',assetId:'Asset ID'};
const label=k=>names[k]??String(k).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase());
const long=new Set(['text','prompt','feedback','hint','truth','reflection','readingPrompt','description','artBrief','brief','locator','from','through']);
const selects={petition:['praise','kingdom','obedience','needs','forgiveness','protection'],book:'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ')};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
export function renderEditor(container,lesson,section,{onChange,onPreview}){
 container.replaceChildren();
 if(!lesson)return;
 let fields=0,current=lesson;
 const repairs=[];
 const update=(path,value,redraw=false)=>{
  if(!onChange(path,value,redraw))return false;
  current=changeField(current,path,value);
  if(!redraw)for(const r of repairs){
   if(r.area.dataset.unapplied==='true'){r.stale=true;r.msg.textContent='Other field edits were saved. Reload this JSON before applying it.'}
   else r.area.value=JSON.stringify(getAt(current,r.path),null,2);
  }
  return true;
 };
 const structural=(path,value)=>{
  if(repairs.some(r=>r.area.dataset.unapplied==='true')&&!window.confirm('Discard unapplied Advanced JSON text?'))return;
  update(path,value,true);
 };
 function field(parent,path,value,title,depth=0){
  if(++fields>1600||depth>12){parent.append(el('p','Use the section JSON repair tool for this unusually large or deep value.','small'));return}
  const key=path.at(-1);
  if(value!==null&&typeof value==='object'){
   const group=el('fieldset',undefined,'editor-group');group.append(el('legend',title));parent.append(group);
   if(Array.isArray(value)){
    value.forEach((v,i)=>field(group,[...path,i],v,title.replace(/s$/,'')+' '+(i+1),depth+1));
    if(!value.length)group.append(el('p','No entries. Use section JSON repair to add entries.','small'));
   }else for(const [k,v] of Object.entries(value))if(!forbidden.has(k))field(group,[...path,k],v,label(k),depth+1);
   if(key==='spans'&&Array.isArray(value)){
    const add=el('button','Add verse span','secondary');add.type='button';
    add.addEventListener('click',()=>{const spans=getAt(current,path),last=spans.at(-1);const newSpan={book:last?.book??'GEN',chapter:last?.chapter??1,startVerse:last?.endVerse??1,endVerse:last?.endVerse??1};structural(path,[...spans,newSpan])});
    group.append(add);
    const btn=el('button','Preview selected BSB verses','secondary');btn.type='button';
    const preview=el('div',undefined,'scripture-preview');preview.setAttribute('aria-live','polite');
    btn.addEventListener('click',()=>onPreview(path,preview,btn));group.append(btn,preview);
   }
   if(path.length>1&&typeof key==='number'&&path.at(-2)==='spans'&&!Array.isArray(value)){
    const remove=el('button','Remove this span','secondary');remove.type='button';
    remove.addEventListener('click',()=>{if(window.confirm('Remove this selected span from the working copy?')){const p=path.slice(0,-1);structural(p,getAt(current,p).filter((_,i)=>i!==key))}});group.append(remove);
    const excerpt=el('button',value.excerpt?'Use whole verse (remove excerpt)':'Use partial verse (add exact anchors)','secondary');excerpt.type='button';
    excerpt.addEventListener('click',()=>{const v=structuredClone(getAt(current,path));if(v.excerpt)delete v.excerpt;else v.excerpt={from:'',through:''};structural(path,v)});group.append(excerpt);
   }
   return;
  }
  const wrap=el('label',undefined,'editor-field');wrap.append(el('span',title));
  let input;
  if(typeof value==='boolean'){input=el('select');for(const x of [true,false]){const o=el('option',String(x));o.value=String(x);input.append(o)}input.value=String(value);}
  else if(key==='correctChoiceId'&&Array.isArray(getAt(current,path.slice(0,-1))?.choices)){
   input=el('select');const choices=getAt(current,path.slice(0,-1)).choices;
   if(!choices.some(c=>c?.id===value)){const o=el('option',String(value)+' (unmatched)');o.value=value;input.append(o)}
   for(const c of choices){if(typeof c?.id!=='string')continue;const o=el('option',c.id+' — '+String(c.text??''));o.value=c.id;input.append(o)}input.value=value;
  }
  else if(selects[key]&&typeof value==='string'){input=el('select');for(const x of new Set([value,...selects[key]])){const o=el('option',x);o.value=x;input.append(o)}input.value=value;}
  else if(typeof value==='number'){input=el('input');input.type='number';input.step='1';input.value=String(value)}
  else{input=el(long.has(key)?'textarea':'input');if(input.tagName==='TEXTAREA')input.rows=key==='text'?4:2;else input.type='text';input.value=value??''}
  // Stable identity/type keys should not accidentally change. JSON repair is explicit.
  if(['id','day','kind'].includes(key))input.readOnly=true,input.disabled=input.tagName==='SELECT';
  input.addEventListener(typeof value==='number'||input.tagName==='SELECT'?'change':'input',()=>{
   let v=input.value;if(typeof value==='number'){v=input.valueAsNumber;if(!Number.isSafeInteger(v)){input.value=String(getAt(current,path));return}}
   if(typeof value==='boolean')v=v==='true';
   if(!update(path,v))input.value=String(getAt(current,path)??'');
  });
  wrap.append(input);parent.append(wrap);
 }
 for(const path of sectionPaths(section)){
  const value=getAt(lesson,path);
  if(value===undefined){container.append(el('p',label(path.at(-1))+' not present. Use section JSON repair where available.','small'));continue}
  const title=section.startsWith('day')?'Day '+section.slice(3):label(path.at(-1));
  field(container,path,value,title);
  const repair=el('details',undefined,'repair');repair.append(el('summary','Advanced: edit '+title+' JSON (add/remove entries or repair fields)'));
  const area=el('textarea');area.rows=9;area.value=JSON.stringify(value,null,2);area.setAttribute('aria-label',title+' JSON');
  const apply=el('button','Apply JSON changes','secondary');apply.type='button';
  const msg=el('p',undefined,'small');msg.setAttribute('role','status');
  const item={path,area,msg,stale:false};repairs.push(item);
  area.addEventListener('input',()=>{area.dataset.unapplied='true';if(!item.stale)msg.textContent='Not saved until Apply JSON changes is clicked.'});
  const reload=el('button','Reload saved JSON','secondary');reload.type='button';reload.addEventListener('click',()=>{if(area.dataset.unapplied==='true'&&!window.confirm('Discard unapplied JSON text?'))return;area.value=JSON.stringify(getAt(current,path),null,2);area.dataset.unapplied='false';item.stale=false;msg.textContent='Reloaded saved fields.'});
  apply.addEventListener('click',()=>{try{if(item.stale)throw Error('Reload saved JSON before applying');const parsed=JSON.parse(area.value);if(!window.confirm('Apply these JSON changes to the working copy? The original is preserved.'))return;if(update(path,parsed,true))msg.textContent='Applied.'}catch(e){msg.textContent='Not applied: '+e.message}});
  repair.append(area,apply,reload,msg);container.append(repair);
 }
}
