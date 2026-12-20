import {el,button,renderPromptText} from './ui-shell.mjs';
import {answerFeedbackSpec} from './layout.mjs';
import {choose,submit,completeAnswer,filledPrompt} from './question-engine.mjs';
// Basic untimed fallback presentation, using shared UI controls.
export function questionView(q,initial,onUpdate,{onSolved=()=>{},onFeedback=(result,anchor,done)=>done(),promptNode=null,onSubmitAction=null,preservePrompt=false}={}){
 let s=initial,busy=false,generation=0;const root=el('div','question-interaction'),controls=el('div','question-controls'),feedback=el('p','question-feedback');
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');root.append(controls,feedback);
 const immediate=['recap','multipleChoice','singleWordChoice','fillBlank','trueFalse'].includes(q.kind);
 function apply(next,key){
  if(busy||!root.isConnected||next===s)return;
  s=next;onUpdate(s); // Persist before any feedback.
  const evaluated=s.result==='correct'||s.result==='retry';
  if(!evaluated){draw(key);onSolved(false);return}
  const token=++generation;busy=true;draw();controls.inert=true;
  onFeedback(s.result,promptNode??root,()=>{
   if(!root.isConnected||!busy||token!==generation)return;
   busy=false;controls.inert=false;draw(key);onSolved(s.result==='correct');
  });
 }
 function draw(focusKey){
  controls.replaceChildren();const locked=s.result==='correct';
  if(promptNode&&!preservePrompt)renderPromptText(promptNode,filledPrompt(q,s));
  const make=(label,key,fn,selected=false)=>{
   const b=button(label,fn,'pill question-choice');b.dataset.key=key;b.disabled=locked;
   if(selected)b.classList.add('selected');if(!immediate)b.setAttribute('aria-pressed',String(selected));
   if(selected&&locked)b.classList.add('answer-correct');
   if(selected&&s.result==='retry')b.classList.add('answer-retry');
   return b;
  };
  if(immediate){
   const group=el('div','question-options'+(q.kind==='trueFalse'?' question-binary':q.kind==='recap'?' recap-options':''));
   for(const id of s.order){const label=q.kind==='trueFalse'?(id==='true'?'True':'False'):q.choices.find(c=>c.id===id).text;
    group.append(make(label,id,()=>apply(submit(q,choose(q,s,[id])),id),s.answer.includes(id)))}
   controls.append(group);
  }else if(q.kind==='matching'||q.kind==='categorization'){
   for(const [i,id] of s.order.entries()){
    const row=el('label','question-map-row'),item=q.kind==='matching'?q.pairs.find(p=>p.id===id):q.items.find(p=>p.id===id);
    row.append(el('span','',item.left??item.text));
    const select=el('select','question-select');select.dataset.key=id;select.disabled=locked;
    const empty=el('option','','Choose…');empty.value='';select.append(empty);
    for(const target of s.secondary){const option=el('option','',q.kind==='matching'?q.pairs.find(p=>p.id===target).right:q.categories.find(c=>c.id===target).text);option.value=target;select.append(option)}
    select.value=s.answer[i]??'';select.addEventListener('change',()=>{const a=[...s.answer];a[i]=select.value||null;apply(choose(q,s,a),id)});row.append(select);controls.append(row);
   }
  }else{
   controls.append(el('p','question-hint',q.kind==='sequence'?'Tap the items in order. Tap a selected item to remove it.':'Select all the correct answers.'));
   const group=el('div','question-options');
   for(const id of s.order){const item=q.items.find(x=>x.id===id),index=s.answer.indexOf(id);
    const label=q.kind==='sequence'&&index>=0?(index+1)+'. '+item.text:item.text;
    group.append(make(label,id,()=>apply(choose(q,s,index>=0?s.answer.filter(x=>x!==id):[...s.answer,id]),id),index>=0))}
   controls.append(group);
  }
  if(!immediate&&!locked){
   const execute=()=>apply(submit(q,s),'submit'),enabled=!busy&&completeAnswer(q,s);
   if(onSubmitAction)onSubmitAction('Check Answer',execute,{enabled});
   else{const check=button('Check Answer',execute,'pill question-submit');check.dataset.key='submit';check.disabled=!enabled;controls.append(check)}
  }else onSubmitAction?.(null,null);
  const announcement=answerFeedbackSpec(s.result)?.announcement??'';
  if(feedback.textContent!==announcement)feedback.textContent=announcement;
  if(!busy&&focusKey&&root.closest('#app')?.dataset.input!=='pointer'){const target=[...controls.querySelectorAll('[data-key]')].find(x=>x.dataset.key===focusKey);if(target&&!target.disabled)target.focus({preventScroll:true});else if(locked){feedback.tabIndex=-1;feedback.focus({preventScroll:true})}}
 }
 if(promptNode&&preservePrompt)renderPromptText(promptNode,q.prompt);
 draw();return root;
}
