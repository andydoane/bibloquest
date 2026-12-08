import {readWordHelpSelection} from '../scripture/reading.mjs';
import {TRAIL_THEMES} from '../curriculum/trails.mjs';
import {invalidateNoteAcknowledgments} from '../curriculum/editorial.mjs';
import {makeWordHelp} from '../scripture/word-helps.mjs';
import {BOOKS,excerptBounds} from '../scripture/bsb.mjs';
import {renderExplanation,readExplanation} from '../curriculum/explanation.mjs';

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
 obj[key]=structuredClone(value);
 if(path.length===2&&path[0]==='importantIdea'&&key==='text'&&value!==lesson.importantIdea?.text){next.importantIdea.origin='new';next.importantIdea.locator='Owner edit in Review Studio; original provenance retained in imported session.';}
 // Keep word-hunt's technical duplicate synchronized with its visible answer.
 if(path.at(-1)==='text'&&path.at(-3)==='choices'){
   const q=getAt(next,path.slice(0,-3));
   if(q?.presentations?.includes('word-hunt')&&q.choices[path.at(-2)]?.id===q.correctChoiceId)q.wordHunt={word:value};
 }
 return invalidateNoteAcknowledgments(next,path);
}

// UI-only helpers preserve the exact existing choice IDs and storage order.
export function answerSlots(q){
 if(!Array.isArray(q?.choices))return [];
 const right=q.choices.findIndex(c=>c?.id===q.correctChoiceId);
 return right<0?[]:[right,...q.choices.map((_,i)=>i).filter(i=>i!==right)];
}
export function verseWords(text){
 return Array.from(text.matchAll(/\S+/gu),m=>({text:m[0],offset:m.index}));
}
export function makeExcerpt(text,first,last){
 const words=verseWords(text);
 if(!Number.isInteger(first)||!Number.isInteger(last)||first<0||last<first||last>=words.length)throw Error('Choose a valid start and end word');
 if(first===0&&last===words.length-1)return undefined;
 return {from:words[first].text,through:words[last].text,fromOffset:words[first].offset,throughOffset:words[last].offset};
}
export function excerptSpan(spans,index,verse,excerpt){
 const s=spans[index];
 if(!s||!Number.isSafeInteger(verse)||verse<s.startVerse||verse>s.endVerse)throw Error('Verse must belong to the selected span');
 const base={book:s.book,chapter:s.chapter};
 const replacement=[];
 if(verse>s.startVerse)replacement.push({...base,startVerse:s.startVerse,endVerse:verse-1});
 replacement.push({...base,startVerse:verse,endVerse:verse,...(excerpt?{excerpt}:{})});
 if(verse<s.endVerse)replacement.push({...base,startVerse:verse+1,endVerse:s.endVerse});
 return [...spans.slice(0,index),...replacement,...spans.slice(index+1)];
}
// Contiguous entries for the same verse are edited as one group of excerpts.
export function portionGroup(spans,index){
 const s=spans[index];if(!s?.excerpt)return [index,index+1];
 const same=x=>x?.excerpt&&x.book===s.book&&x.chapter===s.chapter&&x.startVerse===s.startVerse&&x.endVerse===s.endVerse;
 let a=index,b=index+1;
 while(a>0&&same(spans[a-1]))a--;
 while(b<spans.length&&same(spans[b]))b++;
 return [a,b];
}
export function editVersePortion(spans,index,verse,excerpt,text,{add=false}={}){
 const s=spans[index];
 if(!s?.excerpt){if(add)throw Error('Select a partial verse first.');return excerptSpan(spans,index,verse,excerpt)}
 if(verse!==s.startVerse)throw Error('Verse changed. Reopen the selector.');
 const [a,b]=portionGroup(spans,index),base={book:s.book,chapter:s.chapter,startVerse:verse,endVerse:verse};
 if(!excerpt){if(add)throw Error('Choose a smaller portion to add.');return [...spans.slice(0,a),base,...spans.slice(b)]}
 const portions=spans.slice(a,b);
 if(add)portions.push({...base,excerpt});else portions[index-a]={...base,excerpt};
 const ordered=portions.map(span=>({span,...excerptBounds(text,span.excerpt)})).sort((x,y)=>x.start-y.start);
 if(ordered.some((p,i)=>i>0&&p.start<ordered[i-1].end))throw Error('Selected portions overlap. Choose words outside the other portions.');
 return [...spans.slice(0,a),...ordered.map(p=>p.span),...spans.slice(b)];
}
export function wholeVersePortion(spans,index){
 const [a,b]=portionGroup(spans,index),s={...spans[index]};delete s.excerpt;
 return [...spans.slice(0,a),s,...spans.slice(b)];
}
export function readingGroups(spans){
 const groups=[];for(let i=0;i<spans.length;){const [,end]=portionGroup(spans,i);groups.push({start:i,end,spans:spans.slice(i,end)});i=end}return groups;
}
export function moveReadingGroup(spans,index,delta){
 const groups=readingGroups(spans),to=index+delta;
 if(!Number.isInteger(index)||![-1,1].includes(delta)||!groups[index]||!groups[to])return spans.slice();
 [groups[index],groups[to]]=[groups[to],groups[index]];return groups.flatMap(g=>g.spans);
}
export function insertReadingSpan(spans,index){
 if(!Number.isInteger(index)||index<0||index>spans.length)throw Error('Invalid insertion point');
 const last=spans[index-1]??spans[index],verse=index===0?(last?.startVerse??1):(last?.endVerse??0)+1;
 return [...spans.slice(0,index),{book:last?.book??'GEN',chapter:last?.chapter??1,startVerse:verse,endVerse:verse},...spans.slice(index)];
}
export function replaceVersePortions(spans,index,verse,excerpts,text){
 if(!Array.isArray(excerpts)||!excerpts.length)throw Error('Keep at least one portion, or remove the reading selection.');
 const s=spans[index];if(!s||verse<s.startVerse||verse>s.endVerse)throw Error('Verse is not in this selection');
 const [a,b]=portionGroup(spans,index),base={book:s.book,chapter:s.chapter,startVerse:verse,endVerse:verse};
 const ordered=excerpts.map(excerpt=>({excerpt,...(excerpt?excerptBounds(text,excerpt):{start:0,end:text.length})})).sort((x,y)=>x.start-y.start);
 if(ordered.some((p,i)=>i>0&&p.start<ordered[i-1].end))throw Error('Selected portions overlap.');
 const entries=ordered.map(p=>({...base,...(p.excerpt?{excerpt:p.excerpt}:{})}));
 if(!s.excerpt&&verse>s.startVerse)entries.unshift({...base,startVerse:s.startVerse,endVerse:verse-1});
 if(!s.excerpt&&verse<s.endVerse)entries.push({...base,startVerse:verse+1,endVerse:s.endVerse});
 return [...spans.slice(0,a),...entries,...spans.slice(b)];
}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const books=BOOKS.map(b=>b.id);
const bookNames=new Map(BOOKS.map(b=>[b.id,b.name]));
export function readingReference(spans){
 if(!Array.isArray(spans)||!spans.length)return 'No verses selected';
 let previous=null;const parts=[];
 for(const span of spans){
  if(!span||!bookNames.has(span.book)||![span.chapter,span.startVerse,span.endVerse].every(n=>Number.isSafeInteger(n)&&n>0)||span.endVerse<span.startVerse)return 'Check reading selection';
  if(previous?.excerpt&&span.excerpt&&previous.book===span.book&&previous.chapter===span.chapter&&previous.startVerse===span.startVerse&&previous.endVerse===span.endVerse){previous=span;continue}
  const range=span.startVerse+(span.endVerse===span.startVerse?'':'–'+span.endVerse)+(span.excerpt?' (partial)':'');
  if(previous&&previous.book===span.book&&previous.chapter===span.chapter)parts.push(', '+range);
  else if(previous&&previous.book===span.book)parts.push('; '+span.chapter+':'+range);
  else parts.push((previous?'; ':'')+bookNames.get(span.book)+' '+span.chapter+':'+range);
  previous=span;
 }
 return parts.join('');
}
const kinds={multipleChoice:'Multiple choice',trueFalse:'True / false',matching:'Matching',sequence:'Sequence',fillBlank:'Fill in the blank'};
const newId=items=>{let n=1;while(items.some(x=>x.id==='entry-'+n))n++;return 'entry-'+n};
export function renderEditor(container,lesson,section,{onChange,onPreview,loadReading,onRestoreReading,readingOpen=false,focusSpan=null}){
 container.replaceChildren();if(!lesson)return;
 let current=lesson;const repairs=[],previews=[],questionLinks=[];
 const v=path=>getAt(current,path);
 function update(path,value,redraw=false,view={}){
  if(redraw&&repairs.some(r=>r.area.dataset.unapplied==='true')&&!window.confirm('Discard unapplied technical JSON text?'))return false;
  if(!onChange(path,value,redraw,view))return false;
  current=changeField(current,path,value);
  if(!redraw){
   for(const r of repairs){if(r.area.dataset.unapplied==='true'){r.stale=true;r.msg.textContent='Other edits saved. Reload before applying.'}else r.area.value=JSON.stringify(v(r.path),null,2)}
   for(const refresh of questionLinks)refresh();
   if(path.includes('spans')||path.includes('wordHelps'))for(const refresh of previews)refresh();
  }
  return true;
 }
 function button(parent,label,fn){const b=el('button',label,'secondary');b.type='button';b.addEventListener('click',fn);parent.append(b);return b}
 function block(parent,title,cls='compact-block'){const g=el('section',undefined,cls);g.append(el('h3',title));parent.append(g);return g}
 function field(parent,path,title,{rows=0,options=null,number=false,cls=''}={}){
  const wrap=el('label',undefined,'editor-field '+cls);wrap.append(el('span',title));let input;
  if(options){input=el('select');for(const [key,name] of options){const o=el('option',name);o.value=key;input.append(o)}input.value=String(v(path)??'');}
  else{input=el(rows?'textarea':'input');if(rows)input.rows=rows;else input.type=number?'number':'text';if(number){input.min='1';input.step='1'}input.value=v(path)??''}
  input.addEventListener(options||number?'change':'input',()=>{
   let value=number?input.valueAsNumber:input.value;
   if(options&&typeof v(path)==='boolean')value=value==='true';
   if(number&&(!Number.isSafeInteger(value)||value<1)){input.value=v(path);return}
   if(!update(path,value))input.value=String(v(path)??'');
  });wrap.append(input);parent.append(wrap);return input;
 }
 function technical(parent,path,title){
  if(v(path)===undefined)return;
  const d=el('details',undefined,'repair');d.append(el('summary','Technical details — '+title));
  const area=el('textarea');area.rows=8;area.value=JSON.stringify(v(path),null,2);area.setAttribute('aria-label',title+' technical JSON');
  const msg=el('p','','small');msg.setAttribute('role','status');const item={path,area,msg,stale:false};repairs.push(item);
  area.addEventListener('input',()=>{area.dataset.unapplied='true';if(!item.stale)msg.textContent='Not saved until Apply is clicked.'});
  d.append(area);
  button(d,'Reload saved JSON',()=>{if(area.dataset.unapplied==='true'&&!window.confirm('Discard unapplied JSON?'))return;area.value=JSON.stringify(v(path),null,2);area.dataset.unapplied='false';item.stale=false;msg.textContent='Reloaded.'});
  button(d,'Apply JSON changes',()=>{try{if(item.stale)throw Error('Reload saved JSON first');const data=JSON.parse(area.value);if(!window.confirm('Apply technical changes?'))return;area.dataset.unapplied='false';if(!update(path,data,true))area.dataset.unapplied='true'}catch(e){msg.textContent=e.message}});
  d.append(msg);parent.append(d);
 }
 function choices(parent,path,{fixed=false}={}){
  const q=v(path),slots=answerSlots(q);
  if(!slots.length){parent.append(el('p','Answer mapping needs repair in Technical details.','small'));return}
  const grid=el('div',undefined,'answer-grid');parent.append(grid);
  slots.forEach((index,i)=>field(grid,[...path,'choices',index,'text'],i===0?'Correct answer':'Decoy '+i,{cls:i===0?'correct-field':''}));
  if(!fixed){
   if(slots.length<5)button(parent,'Add decoy',()=>{const a=v(path).choices;update([...path,'choices'],[...a,{id:newId(a),text:''}],true)});
   if(slots.length>2)button(parent,'Remove last decoy',()=>{const a=v(path).choices,idx=answerSlots(v(path)).at(-1);update([...path,'choices'],a.filter((_,i)=>i!==idx),true)});
  }
 }
 function question(parent,path,index,finale=false){
  const q=v(path);if(!q||typeof q!=='object'){parent.append(el('p','Invalid question. Use Technical details.'));return}
  const box=block(parent,'Question '+(index+1)+(finale?'':' · '+(q.presentations?.includes('word-hunt')?'Word hunt':kinds[q.kind]??'Unknown type')),'question-card');
  box.dataset.questionIndex=String(index);field(box,[...path,'prompt'],q.kind==='trueFalse'?'Statement':q.kind==='matching'?'Instructions':'Question',{rows:2});
  if(q.kind==='multipleChoice'||q.kind==='fillBlank'){
   if(finale&&q.choices?.length!==4)box.append(el('p','This quiz item needs exactly four answers. Add or remove a decoy here before approval.','small'));
   choices(box,path,{fixed:finale&&q.choices?.length===4});
   if(q.presentations?.includes('word-hunt')){
    // Word-hunt uses the correct answer; synchronize the hidden word on edits via model helper.
    box.append(el('p','Word hunt uses the correct answer above. It must be one alphabetic word.','small'));
   }
  }else if(q.kind==='trueFalse')field(box,[...path,'correct'],'Correct answer',{options:[['true','True'],['false','False']]});
  else if(q.kind==='matching'&&Array.isArray(q.pairs)){
   const pairs=el('div',undefined,'pair-grid');box.append(pairs);
   q.pairs.forEach((_,i)=>{field(pairs,[...path,'pairs',i,'left'],'Item '+(i+1));field(pairs,[...path,'pairs',i,'right'],'Match '+(i+1))});
   if(q.pairs.length<5)button(box,'Add matching pair',()=>{const a=v(path).pairs;update([...path,'pairs'],[...a,{id:newId(a),left:'',right:''}],true)});
   if(q.pairs.length>2)button(box,'Remove last pair',()=>update([...path,'pairs'],v(path).pairs.slice(0,-1),true));
  }else if(q.kind==='sequence'&&Array.isArray(q.items)){
   q.items.forEach((_,i)=>{
    const row=el('div',undefined,'sequence-row');box.append(row);field(row,[...path,'items',i,'text'],'Step '+(i+1));
    if(i>0)button(row,'↑ Move up',()=>{const a=[...v(path).items];[a[i-1],a[i]]=[a[i],a[i-1]];update([...path,'items'],a,true)});
    if(i<q.items.length-1)button(row,'↓ Move down',()=>{const a=[...v(path).items];[a[i],a[i+1]]=[a[i+1],a[i]];update([...path,'items'],a,true)});
   });
   if(q.items.length<5)button(box,'Add step',()=>{const a=v(path).items;update([...path,'items'],[...a,{id:newId(a),text:''}],true)});
   if(q.items.length>2)button(box,'Remove last step',()=>update([...path,'items'],v(path).items.slice(0,-1),true));
  }else box.append(el('p','Use Technical details to repair this question.','small'));
 }
 function reading(parent,path,title='Bible Reading'){
  const group=block(parent,title);
  const spansPath=[...path,'spans'],spans=v(spansPath);
  const reference=el('p',readingReference(spans),'reading-reference');group.append(reference);
  const manuscript=el('details',undefined,'source-reference');manuscript.append(el('summary','Original manuscript reference'),el('p',v([...path,'sourceReference'])??'Not supplied'));group.append(manuscript);
  if(!Array.isArray(spans)){group.append(el('p','Missing verse spans; repair in Technical details.'));return}
  const target=el('div',undefined,'scripture-preview');target.setAttribute('aria-live','polite');group.append(target);
  const refreshButton=button(group,'Refresh reading preview',()=>refresh());
  if(path[0]==='days')wordHelpEditor(group,path,target);
  function refresh(){reference.textContent=readingReference(v(spansPath));onPreview(spansPath,target,refreshButton)}previews.push(refresh);
  // Initial preview happens after the enclosing editor has been attached.
  queueMicrotask(()=>{if(target.isConnected)refresh()});
  const details=el('details',undefined,'span-controls');details.open=readingOpen;details.append(el('summary','Edit reading selection'));group.append(details);
  if(onRestoreReading)button(details,'Restore imported reading only',()=>{if(window.confirm('Restore the imported reading selection? Your other edits will be kept.'))onRestoreReading(path)});
  const groups=readingGroups(spans);
  function insert(index){update(spansPath,insertReadingSpan(v(spansPath),index),true,{focusSpan:index})}
  if(groups.length)button(details,'Insert span before first selection',()=>insert(0));
  groups.forEach((group,g)=>{
   const i=group.start,s=group.spans[0];if(!s||typeof s!=='object')return;
   const p=[...spansPath,i],card=el('section',undefined,'reading-selection'),row=el('div',undefined,'span-grid');details.append(card);
   const heading=el('h4','Selection '+(g+1)+' · '+readingReference(group.spans));card.append(heading);previews.push(()=>{heading.textContent='Selection '+(g+1)+' · '+readingReference(v(spansPath).slice(group.start,group.end))});
   if(s.excerpt){card.append(el('p',group.spans.length+' retained portion'+(group.spans.length===1?'':'s')+' of this verse','small'))}
   else{
    card.append(row);
    const bookInput=field(row,[...p,'book'],'Book',{options:books.map(x=>[x,x])});
    if(focusSpan===i)queueMicrotask(()=>{if(bookInput.isConnected){bookInput.focus({preventScroll:true});bookInput.scrollIntoView({block:'nearest'})}});
    field(row,[...p,'chapter'],'Chapter',{number:true});field(row,[...p,'startVerse'],'Start verse',{number:true});field(row,[...p,'endVerse'],'End verse',{number:true});
   }
   const tools=el('div',undefined,'span-tools');card.append(tools);
   if(g>0)button(tools,'↑ Move selection up',()=>update(spansPath,moveReadingGroup(v(spansPath),g,-1),true));
   if(g<groups.length-1)button(tools,'↓ Move selection down',()=>update(spansPath,moveReadingGroup(v(spansPath),g,1),true));
   button(tools,s.excerpt?'Edit retained portions':'Choose words in a verse',async()=>{
    const live=v(p);if(!live||!Number.isSafeInteger(live.startVerse)||!Number.isSafeInteger(live.endVerse)||live.startVerse<1||live.endVerse<live.startVerse||live.endVerse-live.startVerse>=200){window.alert('Enter a valid verse range first.');return}
    const saved=JSON.stringify(v(spansPath));
    tools.querySelector('.word-picker')?.remove();const picker=el('div',undefined,'word-picker');tools.append(picker);
    const label=el('label','Verse'),select=el('select');
    for(let n=live.startVerse;n<=live.endVerse;n++){const o=el('option',String(n));o.value=String(n);select.append(o)}label.append(select);picker.append(label);
    const wordsBox=el('div');picker.append(wordsBox);let generation=0;
    async function choose(){
     const token=++generation,verse=Number(select.value);wordsBox.textContent='Loading full verse for editorial selection…';
     try{
      const blocks=await loadReading([{book:live.book,chapter:live.chapter,startVerse:verse,endVerse:verse}]);if(token!==generation||!picker.isConnected)return;
      const text=blocks.find(b=>b.kind==='verse')?.text;if(!text)throw Error('This verse has no BSB text.');
      const words=verseWords(text);let first=null,last=null;
      let portions=live.excerpt?group.spans.map(s=>s.excerpt):[undefined];
      wordsBox.replaceChildren();const instructions=el('p','Click the first and last words of a portion.','small'),wordRow=el('div',undefined,'word-row'),summary=el('div',undefined,'selection-text'),msg=el('p','','small');msg.setAttribute('role','status');
      wordsBox.append(instructions,wordRow,summary);
      const wordButtons=words.map((w,j)=>button(wordRow,w.text,()=>{if(first===null||last!==null){first=j;last=null}else{last=Math.max(first,j);first=Math.min(first,j)}paint()}));
      const bounds=ex=>ex?excerptBounds(text,ex):{start:0,end:text.length};
      function paint(){
       instructions.textContent=first===null||last!==null?'Click the first word of a new portion.':'Click the last word.';
       wordButtons.forEach((btn,j)=>{const selected=first!==null&&j>=first&&j<=(last??first);btn.setAttribute('aria-pressed',String(selected));btn.classList.toggle('selected-word',selected);btn.classList.toggle('retained-word',portions.some(ex=>{const b=bounds(ex);return words[j].offset>=b.start&&words[j].offset+words[j].text.length<=b.end}))});
       summary.replaceChildren(el('strong','Retained portions'));
       portions.forEach((ex,k)=>{const b=bounds(ex),line=el('div',undefined,'retained-portion');line.append(el('span',text.slice(b.start,b.end)));button(line,'Remove portion '+(k+1),()=>{portions.splice(k,1);paint()});summary.append(line)});
       if(!portions.length)summary.append(el('p','No portions selected yet.','small'));
      }
      function add(replace){
       try{
        if(first===null||last===null)throw Error('Choose both the first and last word.');
        const ex=makeExcerpt(text,first,last),next=replace?[ex]:[...portions,ex];
        // Validate locally before saving; preserve exact legacy anchors until replaced.
        replaceVersePortions(v(spansPath),i,verse,next,text);
        portions=next.sort((a,b)=>bounds(a).start-bounds(b).start);first=null;last=null;msg.textContent='';paint();
       }catch(err){msg.textContent=err.message}
      }
      button(wordsBox,'Replace retained portions with selected words',()=>add(true));
      button(wordsBox,'Add selected words as another portion',()=>add(false));
      button(wordsBox,'Keep entire verse',()=>{portions=[undefined];first=null;last=null;paint()});
      button(wordsBox,'Apply retained portions',()=>{try{if(JSON.stringify(v(spansPath))!==saved)throw Error('Reading changed. Reopen the selector.');update(spansPath,replaceVersePortions(v(spansPath),i,verse,portions,text),true)}catch(err){msg.textContent=err.message}});
      wordsBox.append(msg);paint();
     }catch(err){if(token===generation&&picker.isConnected)wordsBox.textContent=err.message}
    }
    select.addEventListener('change',()=>{if(window.confirm('Switch verses? Unapplied portion edits will be discarded.'))choose();else picker.remove()});
    button(picker,'Cancel word selection',()=>picker.remove());await choose();
   });
   if(s.excerpt)button(tools,'Use whole verse',()=>{if(window.confirm('Replace the retained portions with the whole verse?'))update(spansPath,wholeVersePortion(v(spansPath),i),true)});
   button(tools,'Remove selection',()=>{if(window.confirm('Remove this reading selection?'))update(spansPath,v(spansPath).filter((_,j)=>j<group.start||j>=group.end),true)});
   button(card,g===groups.length-1?'Add verse span':'Insert span here',()=>insert(group.end));
  });
  if(!groups.length)button(details,'Add verse span',()=>insert(0));
 }
 function wordHelpEditor(group,path,target){
  const helpPath=[...path,'wordHelps'];
  const section=el('div',undefined,'word-help-editor');group.append(section);
  section.append(el('h4','Bible Word Helps'),el('p','Optional: highlight text in the reading or choose words from an assigned verse, then explain them in child-friendly language. Tap an underlined phrase in the preview to see its help.','small'));
  const helps=Array.isArray(v(helpPath))?v(helpPath):[];
  helps.forEach((h,i)=>{
   const card=el('div',undefined,'word-help-card');section.append(card);
   card.append(el('strong',h.text+' — '+(bookNames.get(h.book)??h.book)+' '+h.chapter+':'+h.verse));
   field(card,[...helpPath,i,'explanation'],'Explanation',{rows:2});
   button(card,'Remove Word Help',()=>{if(window.confirm('Remove this Word Help?'))update(helpPath,v(helpPath).filter((_,j)=>j!==i),true)});
  });
  const picker=el('div');section.append(picker);
  function saveAnchor(anchor,explanation,spans){
   if(JSON.stringify(v([...path,'spans']))!==JSON.stringify(spans))throw Error('Reading changed; select words again.');
   if(typeof explanation!=='string'||!explanation.trim()||Array.from(explanation.trim()).length>600)throw Error('Enter an explanation (up to 600 characters).');
   const h={...anchor,explanation:explanation.trim()},old=v(helpPath)??[];
   if(old.some(x=>x.book===h.book&&x.chapter===h.chapter&&x.verse===h.verse&&x.start<h.end&&x.end>h.start))throw Error('This selection overlaps an existing Word Help. Remove that help first.');
   update(helpPath,[...old,h],true);
  }
  let highlighted=null;
  const direct=button(section,'Add help from highlighted text',()=>{
   const anchor=highlighted??readWordHelpSelection(target);highlighted=null;
   if(!anchor){picker.textContent='Highlight text within one displayed verse, then try again. You can also choose words using the button below.';return;}
   const spans=structuredClone(v([...path,'spans']));
   picker.replaceChildren();picker.className='word-picker';
   picker.append(el('p',anchor.text,'selection-text'));
   const label=el('label','Child-friendly explanation'),area=el('textarea');area.rows=3;area.maxLength=600;label.append(area);picker.append(label);
   const msg=el('p','','small');msg.setAttribute('role','status');
   button(picker,'Save Word Help',()=>{try{saveAnchor(anchor,area.value,spans)}catch(err){msg.textContent=err.message}});
   button(picker,'Cancel',()=>{picker.replaceChildren();picker.className=''});picker.append(msg);area.focus();
  });
  direct.addEventListener('mousedown',event=>{highlighted=readWordHelpSelection(target);event.preventDefault()});
  button(section,'Add Word Help (choose words)',async()=>{
   const spans=structuredClone(v([...path,'spans']));picker.textContent='Loading selected reading…';
   try{
    const blocks=(await loadReading(spans)).filter(b=>b.kind==='verse');
    if(!picker.isConnected)return;
    if(!blocks.length)throw Error('No selected verse text is available.');
    picker.replaceChildren();picker.className='word-picker';
    const label=el('label','Verse');const select=el('select');
    blocks.forEach((b,i)=>{const opt=el('option',(bookNames.get(b.book)??b.book)+' '+b.chapter+':'+b.verse+(b.isExcerpt?' (partial)':'')+' — '+b.text.slice(0,45));opt.value=String(i);select.append(opt)});
    label.append(select);picker.append(label);
    const wordsBox=el('div'),textLabel=el('label','Child-friendly explanation'),area=el('textarea');area.rows=3;area.maxLength=600;textLabel.append(area);
    picker.append(wordsBox,textLabel);
    const message=el('p','','small');message.setAttribute('role','status');
    let first=0,last=0,mode='start';
    function choose(){
     const b=blocks[Number(select.value)],words=verseWords(b.text);
     first=0;last=0;mode='start';wordsBox.replaceChildren();
     const instructions=el('p','','small'),row=el('div',undefined,'word-row'),summary=el('p','','selection-text');wordsBox.append(instructions,row,summary);
     const buttons=words.map((w,i)=>button(row,w.text,()=>{if(mode==='start'){first=i;last=i;mode='end'}else{last=Math.max(first,i);mode='start'}paint()}));
     function paint(){instructions.textContent=mode==='start'?'Select the first word.':'Select the last word.';buttons.forEach((btn,i)=>{btn.setAttribute('aria-pressed',String(i>=first&&i<=last));btn.classList.toggle('selected-word',i>=first&&i<=last)});summary.textContent=b.text.slice(words[first].offset,words[last].offset+words[last].text.length)}paint();
    }
    select.addEventListener('change',choose);choose();
    button(picker,'Save Word Help',()=>{
     try{
      if(JSON.stringify(v([...path,'spans']))!==JSON.stringify(spans))throw Error('Reading changed; reopen the word selector.');
      const h=makeWordHelp(blocks[Number(select.value)],first,last,area.value);saveAnchor(h,h.explanation,spans);
     }catch(err){message.textContent=err.message}
    });button(picker,'Cancel',()=>{picker.replaceChildren();picker.className=''});picker.append(message);
   }catch(err){if(picker.isConnected)picker.textContent=err.message}
  });
 }
 function explanation(parent,path){
  const group=block(parent,'Explanation');
  const toolbar=el('div',undefined,'explanation-toolbar');toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Explanation formatting');group.append(toolbar);
  const box=el('div',undefined,'explanation-editor');box.contentEditable='true';box.setAttribute('role','textbox');box.setAttribute('aria-label','Explanation');box.setAttribute('aria-multiline','true');box.spellcheck=true;
  const msg=el('p','Select text and click Italic, or use Ctrl+I. Paragraph breaks are preserved.','small');msg.setAttribute('role','status');
  let savedRange=null;
  const remember=()=>{const sel=window.getSelection();if(sel?.rangeCount&&box.contains(sel.anchorNode)&&box.contains(sel.focusNode))savedRange=sel.getRangeAt(0).cloneRange()};
  function save(){
   const blocks=readExplanation(box);
   if(JSON.stringify(blocks)===JSON.stringify(v(path)))return;
   const countChanged=blocks.length!==v(path).length;
   if(!update(path,blocks)){msg.textContent='Edit not saved. Download a backup before leaving.';return;}
   msg.textContent=countChanged?'Saved. If paragraph numbering changed, review any explanation-based answer evidence.':'Saved in working session.';
  }
  function command(cmd){
   box.focus();
   if(savedRange&&box.contains(savedRange.commonAncestorContainer)){const sel=window.getSelection();sel.removeAllRanges();sel.addRange(savedRange)}
   try{
    if(cmd==='italic')document.execCommand('styleWithCSS',false,false);
    document.execCommand(cmd,false,null);remember();save();
   }catch{msg.textContent='This browser could not apply formatting. Try selecting text again.'}
  }
  for(const [label,cmd] of [['Italic','italic'],['Undo','undo'],['Redo','redo']]){
   const b=button(toolbar,label,()=>command(cmd));b.addEventListener('mousedown',ev=>ev.preventDefault());
   if(cmd==='italic')b.setAttribute('aria-label','Italic (Ctrl+I)');
  }
  box.addEventListener('input',()=>{remember();save()});
  box.addEventListener('keyup',remember);box.addEventListener('mouseup',remember);box.addEventListener('blur',remember);
  box.addEventListener('keydown',event=>{
   if((event.ctrlKey||event.metaKey)&&!event.altKey&&event.key.toLowerCase()==='i'){event.preventDefault();remember();command('italic')}
  });
  // Never insert arbitrary HTML from the clipboard or drag-and-drop.
  box.addEventListener('paste',event=>{event.preventDefault();const text=event.clipboardData?.getData('text/plain');if(text){document.execCommand('insertText',false,text);remember();save()}});
  box.addEventListener('drop',event=>event.preventDefault());
  box.addEventListener('beforeinput',event=>{if(event.inputType?.startsWith('format')&&event.inputType!=='formatItalic')event.preventDefault()});
  try{renderExplanation(box,v(path),{editable:true});group.append(box,msg)}catch{group.append(el('p','Explanation formatting is invalid. Repair it in Technical details.','small'))}
 }
 function linkQuestion(parent,path,dayPath){
  const wrap=el('label',undefined,'editor-field');wrap.append(el('span','Linked question'));
  const select=el('select');wrap.append(select);parent.append(wrap);
  const refresh=()=>{
   const d=v(dayPath),qs=d?.challenge?.kind==='finale'?current.quiz?.questions:d?.challenge?.questions;
   select.replaceChildren();
   if(!Array.isArray(qs)||!qs.some(q=>q?.id===v(path))){const o=el('option','Select a linked question');o.value='';select.append(o)}
   if(Array.isArray(qs))qs.forEach((q,i)=>{if(typeof q?.id!=='string')return;const o=el('option','Question '+(i+1)+' — '+(q.prompt??'Untitled'));o.value=q.id;select.append(o)});
   select.value=v(path)??'';
  };refresh();questionLinks.push(refresh);select.addEventListener('change',()=>{if(select.value)update(path,select.value)});
 }
 if(/^day[1-6]$/.test(section)){
  const p=['days',Number(section.slice(3))-1],d=v(p);
  if(!d||typeof d!=='object'){container.append(el('p','Missing day. Restore or repair the original lesson.'));return}
  if(d.intro?.kind==='intro')field(block(container,'Introduction'),[...p,'intro','text'],'Introduction',{rows:2});
  else if(d.intro?.kind==='recap'){const g=block(container,'Last Time');field(g,[...p,'intro','prompt'],'Recap sentence',{rows:2});choices(g,[...p,'intro'],{fixed:true})}
  if(d.reading)reading(container,[...p,'reading']);
  if(d.lookFor){const g=block(container,'Look For');field(g,[...p,'lookFor','prompt'],'Observation prompt',{rows:2});linkQuestion(g,[...p,'lookFor','questionId'],p)}
  if(Array.isArray(d.explanation))explanation(container,[...p,'explanation']);
  const g=block(container,d.challenge?.kind==='finale'?'Final quiz':'Explorer Challenge');
  if(d.challenge?.kind==='finale')g.append(el('p','Review the ten questions on the Final quiz tab.','small'));
  else if(Array.isArray(d.challenge?.questions))d.challenge.questions.forEach((_,i)=>question(g,[...p,'challenge','questions',i],i));
  if(d.nugget){const n=block(container,"Today's Nugget");field(n,[...p,'nugget','truth'],'Truth',{rows:2});if(d.nugget.reflection!==undefined)field(n,[...p,'nugget','reflection'],'Reflection',{rows:2})}
  if(d.prayer){const n=block(container,'Prayer Time');field(n,[...p,'prayer','readingPrompt'],'Reading-related prayer',{rows:2});field(n,[...p,'prayer','petition'],"Lord's Prayer category",{options:['praise','kingdom','obedience','needs','forgiveness','protection'].map(x=>[x,x])})}
  technical(container,p,'Day '+section.slice(3));
 }else if(section==='quiz'){
  if(Array.isArray(current.quiz?.questions))current.quiz.questions.forEach((_,i)=>question(container,['quiz','questions',i],i,true));
  technical(container,['quiz'],'Final quiz');
 }else if(section==='overview'){
  field(container,['title'],'Lesson title');
  if(current.memoryVerse)reading(container,['memoryVerse'],'Memory verse');
  for(const p of sectionPaths(section))technical(container,p,String(p[0]));
 }else if(section==='treasure'){
  if(current.treasure){const g=block(container,'Treasure');for(const k of ['description','reference'])if(current.treasure[k]!==undefined)field(g,['treasure',k],k,{rows:k==='description'?3:0})}
  if(current.trail){const g=block(container,'Trail');field(g,['trail','theme'],'Environment',{options:TRAIL_THEMES.map(t=>[t.id,t.label])});g.append(el('p','Reusable environments will be added when their designs are ready. Unassigned is valid for editorial review.','small'))}
  for(const p of sectionPaths(section))technical(container,p,String(p[0]));
 }
}
