import {REVIEW_SECTIONS,reviewedSections,retainSectionReviews,markSection,decideBlocker,approvalGaps,approvalTasks,outstandingBlockers} from './review-state.mjs';
import {reviewSupport,retainCurrentReviews} from '../curriculum/answer-support.mjs';
import {acknowledgeNote} from '../curriculum/editorial.mjs';
import {STORAGE_KEY,MAX_LESSON_BYTES,MAX_NOTES_BYTES,MAX_SESSION_BYTES,createSession,parseSession,serializeSession,attachNotes,restoreOriginal,validationRequest,mergeEditorialNotes} from './session.mjs';

import {sections,renderEditor,changeField,getAt,readingReference} from './editor.mjs';
import {renderNotes} from './markdown.mjs';
import {renderReading} from '../scripture/reading.mjs';

const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node};
const str=(value,fallback='Not supplied')=>typeof value==='string'&&value.trim()?value:fallback;
const count=value=>Array.isArray(value)?value.length:0;
let approvalBusy=false, session=null, unreadable=null, observedRaw=null, storage=null, revision=0, importTicket=0, selected='overview', rawNotes=false;
const status=text=>$('status').textContent=text;
function download(name,text){
  const url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}));
  const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  // Keep the object URL alive long enough for the browser to start the download.
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function clearValidation(){
  approvalBusy=false;$('approval-status').textContent='Approve the current reviewed draft to generate a new export.';renderApproval();$('validate').disabled=!session;
  $('issues').replaceChildren();
  $('validation-status').textContent=session?'Not checked for this working copy. Run validation to continue.':'Import a lesson to check it against the shared schema and canonical BSB.';
}
function render(){
  const active=Boolean(session);renderApproval();
  for(const id of ['notes-file','embedded-notes-file','export-session','export-original','reset-working','validate'])$(id).disabled=!active;
  $('recover').hidden=unreadable===null;
  $('draft-tag').textContent=active?'Working draft':'No lesson';
  const top=$('top-edit');top.hidden=!active;
  for(const [id,value] of [['top-idea',session?.working?.importantIdea?.text],['top-treasure',session?.working?.treasure?.name]]){const input=$(id);input.disabled=typeof value!=='string';if(document.activeElement!==input)input.value=value??'';}
  const overview=$('overview'),days=$('days');overview.replaceChildren();days.replaceChildren();
  if(!active){
    overview.append(el('p','Choose a lesson JSON file to begin. For the first quest, select content/lessons/ot55.json in your local repository.'));
    days.append(el('p','No days loaded.'));
    $('notes-label').textContent='No notes attached.';$('notes').hidden=true;$('notes').textContent='';$('toggle-notes').hidden=true;return;
  }
  const d=session.working;
  overview.append(el('h3',str(d.title,'Untitled lesson'),'lesson-title'),el('p',str(d.id,'Unknown ID').toUpperCase()+' · '+str(d.translation,'Unknown translation')+' · '+session.fileName,'muted'));
  const stats=el('div',undefined,'stats');
  for(const [label,value] of [['Devotional days',count(d.days)],['Finale questions',count(d.quiz?.questions)],['Editorial blockers',outstandingBlockers(session).length]]){
    const tile=el('div',undefined,'stat');tile.append(el('span',String(value),'stat-value'),el('span',label,'small'));stats.append(tile);
  }
  overview.append(stats);
  const notes=d.editorial?.notes??[];if(Array.isArray(notes)&&notes.length)overview.append(el('p',notes.filter(n=>!n.acknowledged).length+' editorial notes still to review. Open a lesson section to see its notes.','small'));
  if(outstandingBlockers(session).length){
    overview.append(el('h4','Open editorial blockers'));
    const list=el('ul');for(const b of outstandingBlockers(session))list.append(el('li',str(b.text,'Invalid blocker entry')));overview.append(list);
  }
  if(Array.isArray(d.days)){
    d.days.forEach((day,i)=>{
      const card=el('article',undefined,'day');card.append(el('span','DAY '+(typeof day?.day==='number'?day.day:i+1),'day-number'),el('h3',readingReference(day?.reading?.spans)),el('p',str(day?.lookFor?.prompt,'Look For missing')),el('p',day?.challenge?.kind==='finale'?'Finale · '+count(d.quiz?.questions)+' questions':count(day?.challenge?.questions)+' daily questions','small'));const button=el('button','Edit day '+(i+1),'secondary');button.type='button';button.addEventListener('click',()=>{selectSection('day'+(i+1));$('editor-panel').scrollIntoView({block:'start'})});if(i<6)card.append(button);days.append(card);
    });
  }
  if(!days.childElementCount)days.append(el('p','No day records available.'));
  $('notes-label').textContent=session.notes?'Attached: '+session.notes.fileName:'No legacy Markdown attachment. Not required.';
  $('notes').hidden=!session.notes;$('toggle-notes').hidden=!session.notes;displayNotes();
}
function displayNotes(){
 const box=$('notes');$('toggle-notes').textContent=rawNotes?'Show formatted notes':'Show raw Markdown';
 if(!session?.notes){box.replaceChildren();return}
 if(rawNotes)box.replaceChildren(el('pre',session.notes.text));else renderNotes(box,session.notes.text);
}
$('toggle-notes').addEventListener('click',()=>{rawNotes=!rawNotes;displayNotes()});
function selectSection(section){if($('editor-fields').querySelector('[data-unapplied="true"]')&&!window.confirm('Discard unapplied Advanced JSON text? Saved field edits are kept.'))return;selected=section;drawEditor()}
function renderEditorialNotes(){
 const box=$('section-notes');box.replaceChildren();
 const notes=session?.working?.editorial?.notes;
 const matching=Array.isArray(notes)?notes.filter(n=>n.section===selected):[];
 box.hidden=!matching.length;
 if(!matching.length)return;
 box.append(el('h3','Editorial notes for this section'));
 for(const n of matching){
  const card=el('article',undefined,'editorial-note');card.append(el('strong',n.location),el('p',n.message));
  if(n.before!==undefined)card.append(el('p','Original: '+n.before,'note-before'));
  if(n.after!==undefined)card.append(el('p','Proposed: '+n.after,'note-after'));
  const label=el('label',undefined,'note-check');const input=el('input');input.type='checkbox';input.checked=n.acknowledged===true;
  input.addEventListener('change',()=>{try{const next=retainSectionReviews({...session,working:acknowledgeNote(session.working,n.id,input.checked)});serializeSession(next);session=next;revision++;persist();render();clearValidation();renderEditorialNotes();renderSectionReview();refreshNav()}catch(e){status(e.message);input.checked=!input.checked}});
  label.append(input,document.createTextNode(' I have reviewed this note'));card.append(label);box.append(card);
 }
}
function navigateIssue(path){
 const parts=path.split('/').filter(Boolean);
 const tab=parts[0]==='days'&&/^[0-5]$/.test(parts[1])?'day'+(Number(parts[1])+1):parts[0]==='quiz'?'quiz':['treasure','trail'].includes(parts[0])?'treasure':'overview';
 selectSection(tab);if(selected!==tab)return;
 const i=parts.indexOf('questions'),target=i>=0&&/^\d+$/.test(parts[i+1])?$('editor-fields').querySelector('[data-question-index="'+Number(parts[i+1])+'"]'):null;
 (target??$('editor-panel')).scrollIntoView({block:'start'});
}
function renderApproval(){
 const area=$('approval-panel');area.hidden=!session;
 if(!session)return;
 const reviewed=reviewedSections(session),gaps=approvalGaps(session);
 $('review-progress').textContent=reviewed.length+' of '+REVIEW_SECTIONS.length+' sections reviewed'+(gaps.length?' · '+gaps.length+' review steps outstanding':' · Ready for final preflight and signoff');
 $('approve-lesson').disabled=approvalBusy||Boolean(gaps.length);
 const tasks=$('approval-tasks');tasks.replaceChildren();
 for(const [id,name] of sections){
  const row=el('div',undefined,'completion-row');
  row.append(el('strong',(reviewed.includes(id)?'✓ ':'')+name));tasks.append(row);
  for(const task of approvalTasks(session).filter(t=>t.section===id)){
   const b=el('button',task.label,'secondary');b.type='button';
   b.addEventListener('click',()=>{selectSection(id);if(selected===id)$(task.target==='notes'?'section-notes':task.target==='blockers'?'section-blockers':'section-review').scrollIntoView({block:'start'})});row.append(b);
  }
 }
}
function renderBlockers(){
 const area=$('section-blockers');area.replaceChildren();
 if(!session||selected!=='overview')return;
 const blockers=outstandingBlockers(session);if(!blockers.length)return;
 area.append(el('h3','Specific outstanding editorial issues'));
 for(const {index,text} of blockers){
  const row=el('div',undefined,'approval-blocker');row.append(el('p',text));
  for(const [id,label] of [['resolved','Reviewed and resolved'],['release-only','Defer release-only issue']]){
   const b=el('button',label,'secondary');b.type='button';b.addEventListener('click',()=>{
    if(!window.confirm(id==='release-only'?'Confirm this is only a release/asset/rights issue, not an educational or theological concern.':'Confirm this specific issue is resolved for the current lesson.'))return;
    try{const next=decideBlocker(session,index,id);serializeSession(next);session=next;revision++;persist();render();clearValidation();renderBlockers()}catch(e){status(e.message)}
   });row.append(b);
  }area.append(row);
 }
}

function renderSectionReview(){
 renderBlockers();const box=$('section-review');box.replaceChildren();if(!session)return;
 const reviewed=reviewedSections(session).includes(selected),button=el('button',reviewed?'Reopen this section for review':'Mark this section reviewed',reviewed?'secondary':'');button.type='button';
 button.addEventListener('click',()=>{
  if($('editor-fields').querySelector('[data-unapplied="true"]')){status('Apply or discard pending Technical details before marking reviewed.');return}
  try{const next=markSection(session,selected,!reviewed);serializeSession(next);session=next;revision++;persist();clearValidation();renderSectionReview();refreshNav()}catch(e){status(e.message)}
 });
 box.append(el('p',reviewed?'Reviewed. Related changes will reopen this section.':'Review the content and any notes, then mark this section reviewed.','small'),button);
 if(reviewed&&REVIEW_SECTIONS.indexOf(selected)<REVIEW_SECTIONS.length-1){const next=el('button','Next section','secondary');next.type='button';next.addEventListener('click',()=>{selectSection(REVIEW_SECTIONS[REVIEW_SECTIONS.indexOf(selected)+1]);$('editor-panel').scrollIntoView({block:'start'})});box.append(next)}
}
function refreshNav(){
 const nav=$('editor-nav');nav.replaceChildren();if(!session)return;
 const reviewed=reviewedSections(session);
 for(const [id,title] of sections){
   const btn=el('button',title+(reviewed.includes(id)?' ✓':''),id===selected?'':'secondary');btn.type='button';btn.setAttribute('aria-pressed',String(id===selected));btn.addEventListener('click',()=>selectSection(id));nav.append(btn);
 }
}
function drawEditor({readingOpen=false,focusSpan=null,focusReadingPath=null,openDetails=[],scroll=null}={}){
 $('editor-panel').hidden=!session;
 refreshNav();
 if(!session){$('editor-fields').replaceChildren();renderEditorialNotes();renderSectionReview();return}
 renderEditorialNotes();
 renderEditor($('editor-fields'),session.working,selected,{onChange:edit,onPreview:preview,loadReading,onRestoreReading:restoreReading,readingOpen,focusSpan,focusReadingPath,openDetails});
 renderSectionReview();if(scroll!==null)window.scrollTo(0,scroll);
}
function restoreReading(path){if($('editor-fields').querySelector('[data-unapplied="true"]')&&!window.confirm('Discard unapplied Technical details?'))return;const original=getAt(session?.original,path);if(!original||!Array.isArray(original.spans)){status('Imported reading is unavailable.');return;}const reading=structuredClone(original);const existing=getAt(session.working,[...path,'wordHelps']);if(Array.isArray(existing))reading.wordHelps=existing;edit(path,reading,true)}
function edit(path,value,redraw=false,view={}){
 try{
   const readingOpen=Boolean($('editor-fields').querySelector('.span-controls')?.open),scroll=window.scrollY,openDetails=Array.from($('editor-fields').querySelectorAll('details[open][data-details-key]'),d=>d.dataset.detailsKey);
   const next=retainSectionReviews(retainCurrentReviews({...session,working:changeField(session.working,path,value)}));
   serializeSession(next);session=next;revision++;persist();render();clearValidation();
   if(redraw)drawEditor({readingOpen,scroll,openDetails,...view});else {renderEditorialNotes();renderSectionReview();refreshNav();}
   return true;
 }catch(e){status('Edit not saved: '+e.message);return false}
}
async function loadReading(spans){
 const response=await fetch('/api/reading',{method:'POST',headers:{'Content-Type':'application/json','X-Bibloquest-Review':'1'},body:JSON.stringify({spans})});
 if(!response.ok){let message='Reading preview unavailable. Check that the local Studio server is running.';if(response.status===422){try{const data=await response.json();message=typeof data.error==='string'?data.error:'Check reading selection.'}catch{message='Check reading selection.'}}throw Error(message);}
 return (await response.json()).blocks;
}
const previewRequests=new WeakMap();
async function preview(path,target,button){
 const spans=getAt(session?.working,path),helps=getAt(session?.working,[...path.slice(0,-1),'wordHelps'])??[],snapshot=JSON.stringify([spans,helps]),token={};
 previewRequests.set(target,token);
 const current=()=>target.isConnected&&previewRequests.get(target)===token&&JSON.stringify([getAt(session?.working,path),getAt(session?.working,[...path.slice(0,-1),'wordHelps'])??[]])===snapshot;
 target.textContent='Loading selected BSB verses…';button.disabled=true;
 try{const blocks=await loadReading(spans);if(current())renderReading(target,blocks,{wordHelps:helps})}
 catch(e){if(current())target.textContent=e.message}
 finally{if(previewRequests.get(target)===token)button.disabled=false}
}
function persist(){
  try{
    if(!storage)throw Error('Storage unavailable');
    const current=storage.getItem(STORAGE_KEY);
    if(current!==observedRaw){
      status('Another tab changed the saved workspace. This copy was not saved. Download your working session, then reload to use the other saved copy.');return;
    }
    const raw=serializeSession(session);
    storage.setItem(STORAGE_KEY,raw);observedRaw=raw;unreadable=null;
    status('Saved in this browser. Download a session backup before closing if needed.');
  }catch{status('Browser saving is unavailable or full. This working copy is still open; download a session backup before leaving.')}
}
function commit(next){
  session=next;revision++;persist();render();drawEditor();clearValidation();
}
function mayReplace(){
  if(!session&&unreadable===null)return true;
  return window.confirm('Replace this workspace? Download a backup first if you need to keep it. Your repository files will not change.');
}
async function importFile(input,limit,prepare,replace=false){
  const file=input.files?.[0];input.value='';if(!file)return;
  const ticket=++importTicket;
  try{
    if(file.size>limit)throw Error('File exceeds the supported size limit.');
    const text=await file.text();
    if(ticket!==importTicket)return;
    const next=prepare(text,file.name);
    if(replace&&!mayReplace())return;
    commit(next);
  }catch(e){status(e.message+' Existing workspace was not changed.')}
}
for(const [id,path] of [['top-idea',['importantIdea','text']],['top-treasure',['treasure','name']]]){
 $(id).addEventListener('change',()=>{if(!session)return;
  if($('editor-fields').querySelector('[data-unapplied="true"]')){status('Apply or discard pending Technical details before changing the overview.');$(id).value=getAt(session.working,path)??'';return;}
  if(!edit(path,$(id).value,true))$(id).value=getAt(session.working,path)??'';
 });
}
$('lesson-file').addEventListener('change',e=>importFile(e.target,MAX_LESSON_BYTES,createSession,true));
$('session-file').addEventListener('change',e=>importFile(e.target,MAX_SESSION_BYTES,parseSession,true));
$('embedded-notes-file').addEventListener('change',e=>importFile(e.target,MAX_LESSON_BYTES,(text)=>{
 if(!session)throw Error('Import a lesson first.');
 return mergeEditorialNotes(session,text);
}));
$('notes-file').addEventListener('change',e=>importFile(e.target,MAX_NOTES_BYTES,(text,name)=>{
  if(!session)throw Error('Import a lesson first.');
  if(session.notes&&!window.confirm('Replace attached notes? Download a working session first to keep the previous notes.'))throw Error('Notes replacement cancelled.');
  return attachNotes(session,text,name);
}));
$('export-session').addEventListener('click',()=>{if(session)download('bibloquest-review-session.json',serializeSession(session))});
$('export-original').addEventListener('click',()=>{if(session)download('original-'+session.fileName,JSON.stringify(session.original,null,2)+'\n')});
$('recover').addEventListener('click',()=>{if(unreadable!==null)download('bibloquest-unreadable-session.json',unreadable)});
$('reset-working').addEventListener('click',()=>{
  if(session&&window.confirm('Restore the original imported lesson as the working copy? Download a session backup first to keep any differences. Notes will be retained.')){
    importTicket++;commit(restoreOriginal(session));
  }
});
$('approve-lesson').addEventListener('click',async()=>{
 if(!session||approvalGaps(session).length)return;
 if($('editor-fields').querySelector('[data-unapplied="true"]')){status('Apply or discard pending Technical details first.');return}
 const reviewer=$('reviewer').value.trim();
 if(!reviewer){$('approval-status').textContent='Enter the reviewer name.';return}
 if(!window.confirm('Approve this exact curriculum for editorial use? Confirm you reviewed its content, notes, answers, theology and age suitability. This does not authorize distribution or establish artwork or rights readiness.'))return;
 const token=revision;
 approvalBusy=true;$('approve-lesson').disabled=true;$('approval-status').textContent='Checking final approval…';
 try{
  const response=await fetch('/api/approve',{method:'POST',headers:{'Content-Type':'application/json','X-Bibloquest-Review':'1'},body:JSON.stringify({...validationRequest(session),sectionReviews:session.sectionReviews??[],blockerDecisions:session.blockerDecisions??[],reviewer,confirmed:true})});
  const result=await response.json();if(token!==revision)return;
  if(!response.ok)throw Error(result.error??'Approval failed');
  download(result.lesson.id+'.json',JSON.stringify(result.lesson,null,2)+'\n');
  $('approval-status').textContent='Editorial approval recorded and download requested. Keep the working session separately. No repository file changed.';
 }catch(e){if(token===revision){$('approval-status').textContent=e.message+' Run preflight to inspect any issues.';approvalBusy=false}}
 finally{if(token===revision){approvalBusy=false;renderApproval()}}
});
$('validate').addEventListener('click',async()=>{
  if(!session)return;
  const token=++revision;
  $('validate').disabled=true;$('issues').replaceChildren();$('validation-status').textContent='Checking with the local validator…';
  try{
    const response=await fetch('/api/validate',{method:'POST',headers:{'Content-Type':'application/json','X-Bibloquest-Review':'1'},body:JSON.stringify(validationRequest(session))});
    if(!response.ok)throw Error('Validation request failed.');
    const result=await response.json();if(token!==revision)return;
    const errors=result.issues.filter(i=>i.severity==='error').length,warnings=result.issues.filter(i=>i.severity==='warning'&&i.code!=='evidence.reviewPending').length,pending=result.issues.filter(i=>i.code==='evidence.reviewPending').length;
    $('validation-status').textContent=(result.valid?'Preflight passed':errors?'Preflight found problems':'Answer-support review needed')+' · '+errors+' errors · '+warnings+' warnings'+(pending?' · '+pending+' questions to review':'')+'. Not editorial approval.';
    for(const issue of result.issues){
      const li=el('li',undefined,'issue '+(issue.severity==='error'?'error':issue.severity==='info'?'reviewed':'warning'));
      const parts=issue.path.split('/').filter(Boolean),day=parts[0]==='days'?Number(parts[1])+1:null;
      let section=day?'Day '+day:parts[0]==='quiz'?'Final quiz':parts[0]==='memoryVerse'?'Memory verse':'Lesson details';
      if(day&&parts.includes('questions'))section+=' · Question '+(Number(parts[parts.indexOf('questions')+1])+1);
      if(parts[0]==='quiz'&&parts.includes('questions'))section+=' · Question '+(Number(parts[parts.indexOf('questions')+1])+1);
      const message=issue.code==='evidence.outside'?'Saved answer evidence is outside the selected Bible reading. Check the question and reading, then review the evidence in Technical details.':issue.message;
      const support=issue.code==='evidence.reviewPending'||issue.code==='evidence.reviewed';
      li.append(el('strong',section+' · '+(support?(issue.code==='evidence.reviewed'?'Reviewed':'Review answer support'):issue.severity)),el('span',message));
      if(support){
        li.append(el('p',issue.question),el('p','Correct answer: '+issue.answer));
        for(const day of issue.days){
          const b=el('button','Review Day '+day+' reading','secondary');b.type='button';
          b.addEventListener('click',()=>{selectSection('day'+day);if(selected==='day'+day)$('editor-panel').scrollIntoView({block:'start'})});li.append(b);
        }
        const qButton=el('button','Open question editor','secondary');qButton.type='button';qButton.addEventListener('click',()=>{const tab=day?'day'+day:'quiz';selectSection(tab);if(selected===tab)$('editor-panel').scrollIntoView({block:'start'})});li.append(qButton);
        if(issue.code==='evidence.reviewPending'){
          const confirm=el('button','I reviewed the reading and confirm this answer is supported');confirm.type='button';
          confirm.addEventListener('click',()=>{
            if(token!==revision){status('Lesson changed. Run preflight again.');return}
            if(!window.confirm('Confirm that the current reading or explanation actually supports this question and answer. If it does not, edit the reading or question instead. This is not final lesson approval.'))return;
            try{const next=retainSectionReviews(reviewSupport(session,issue.path));serializeSession(next);session=next;revision++;persist();clearValidation();renderSectionReview();refreshNav();$('validate').click()}catch(e){status(e.message)}
          });li.append(confirm);
        }else{
          const revoke=el('button','Review again','secondary');revoke.type='button';revoke.addEventListener('click',()=>{if(token!==revision)return;session=retainSectionReviews({...session,supportReviews:(session.supportReviews??[]).filter(r=>r.path!==issue.path)});revision++;persist();clearValidation();$('validate').click()});li.append(revoke);
        }
      }
      const jump=el('button','Open affected section','secondary');jump.type='button';jump.addEventListener('click',()=>navigateIssue(issue.path));li.append(jump);
      const details=el('details');details.append(el('summary','Technical details'),el('code',issue.code+' '+(issue.path||'/')));li.append(details);$('issues').append(li);
    }
  }catch{if(token===revision)$('validation-status').textContent='Validation unavailable. Check that the local Studio server is still running, then retry. No approval inferred.'}
  finally{if(token===revision)$('validate').disabled=!session}
});
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY)status('Saved workspace changed in another tab. Download your current copy before reloading; it will not automatically overwrite the other tab.')});
try{
  storage=window.localStorage;observedRaw=storage.getItem(STORAGE_KEY);
  if(observedRaw!==null){
    try{session=parseSession(observedRaw);status('Restored saved working session. Run validation again.')}
    catch{unreadable=observedRaw;status('Saved workspace is unreadable. Download its raw data before replacing it.')}
  }
}catch{storage=null;status('Browser storage unavailable. Download session backups to retain your work.')}
render();drawEditor();clearValidation();
