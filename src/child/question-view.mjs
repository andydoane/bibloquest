import {el,button,img,renderPromptText} from './ui-shell.mjs';
import {answerFeedbackSpec} from './layout.mjs';
import {choose,submit,completeAnswer,displayPrompt,restorePresentation,finishRetry,rowCorrect,matchPair,assignCategory} from './question-engine.mjs';

const reducedMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
const animate=(node,frames,duration)=>{
 if(!node?.animate||reducedMotion())return null;
 return node.animate(frames,{duration,easing:'ease-out'}).finished;
};
const popIn=[{transform:'scale(.72)',opacity:0},{transform:'scale(1.07)',opacity:1,offset:.75},{transform:'scale(1)',opacity:1}];
const popOut=[{transform:'scale(1)',opacity:1},{transform:'scale(.65)',opacity:0}];
const pulse=[{transform:'scale(1)'},{transform:'scale(1.035)',offset:.45},{transform:'scale(1)'}];
function palette(node,color){
 node.style.setProperty('--pair-color','var(--'+color+')');
 node.style.setProperty('--pair-ink',color==='purple'?'#fff':'var(--charcoal)');
}

// Untimed, shared-shell fallback. All durable transitions are saved before
// animation; selection highlights and incomplete pointer gestures are transient.
export function questionView(q,initial,onUpdate,{onSolved=()=>{},onFeedback=(result,anchor,done)=>done(),promptNode=null,onSubmitAction=null,preservePrompt=false}={}){
 let s=restorePresentation(q,initial),busy=false,generation=0,selected=null,drag=null;
 const root=el('div','question-interaction'),controls=el('div','question-controls'),feedback=el('p','question-feedback');
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');root.append(controls,feedback);
 const immediate=['recap','multipleChoice','singleWordChoice','fillBlank','trueFalse'].includes(q.kind);
 let rights=new Map(),targets=new Map(),circles=new Map(),answers=new Map();
 if(s!==initial)onUpdate(s);
 function save(next){if(next!==s){s=next;onUpdate(s)}}
 function available(){return !busy&&root.isConnected}
 function finish(token,key){
  if(!root.isConnected||!busy||token!==generation)return;
  busy=false;controls.inert=false;draw(key);onSolved(s.result==='correct');
 }
 function waitFor(jobs,done){
  const pending=jobs.filter(Boolean);
  if(pending.length)Promise.allSettled(pending).then(done);else done();
 }
 function returnAnswers(next,key){
  const returning=s.order.filter((id,i)=>s.answer[i]!==null&&next.answer[i]===null);
  if(!returning.length){save(next);draw(key);return false}
  const oldCircles=returning.map(id=>circles.get(id)),token=++generation;
  busy=true;controls.inert=true;save(next);updateSubmit();
  waitFor(oldCircles.map(n=>animate(n,popOut,150)),()=>{
   if(!root.isConnected||token!==generation)return;
   draw();
   waitFor(returning.map(id=>animate(answers.get(id),popIn,200)),()=>finish(token,key));
  });
  return true;
 }
 function apply(next,key){
  if(!available()||next===s)return;
  save(next);
  const evaluated=s.result==='correct'||s.result==='retry';
  if(!evaluated){draw(key);onSolved(false);return}
  const token=++generation;busy=true;selected=null;draw();controls.inert=true;
  onFeedback(s.result,promptNode??root,()=>{
   if(!root.isConnected||!busy||token!==generation)return;
   const resolved=finishRetry(q,s);
   if(q.kind==='categorization'&&s.result==='retry'){
    if(returnAnswers(resolved,key))return;
   }else save(resolved);
   finish(token,key);
  });
 }
 function pair(right){
  if(!available()||selected===null)return;
  const left=selected,next=matchPair(q,s,left,right);
  if(next===s)return;
  const moved=s.secondary.filter((id,i)=>next.secondary[i]!==id);
  const positions=new Map(moved.map(id=>[id,rights.get(id)?.getBoundingClientRect?.().top]));
  selected=null;save(next);
  if(!moved.length||reducedMotion()||!rights.get(right)?.animate){draw('left-'+left);return}
  const token=++generation;busy=true;draw();controls.inert=true;
  const link=controls.querySelector?.('[data-link="'+s.order.indexOf(left)+'"]');
  if(link)link.style.visibility='hidden';
  waitFor(moved.map(id=>{
   const node=rights.get(id),dy=positions.get(id)-node.getBoundingClientRect().top;
   return animate(node,[{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],240);
  }),()=>finish(token,'left-'+left));
 }
 function collect(item,category){
  if(!available())return;
  const next=assignCategory(q,s,item,category);
  if(next===s)return;
  selected=null;save(next);const token=++generation;busy=true;draw();controls.inert=true;
  waitFor([animate(targets.get(category),pulse,210),animate(circles.get(item),popIn,190)],()=>finish(token,'circle-'+item));
 }
 function undo(item){
  if(!available())return;
  const next=assignCategory(q,s,item,null);
  if(next!==s){selected=null;returnAnswers(next,'item-'+item)}
 }
 function hitCategory(x,y){
  const rect=root.closest('.game-preview')?.getBoundingClientRect?.();
  if(rect&&(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom))return null;
  for(const [id,node] of targets){
   const r=node.getBoundingClientRect();
   if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return id;
  }
  return null;
 }
 function clearDrag(){
  if(!drag)return;
  const {node,pointer,frame}=drag;drag=null;if(frame!==undefined)globalThis.cancelAnimationFrame?.(frame);
  node.classList.toggle('dragging',false);node.style.transform='';
  for(const target of targets.values())target.classList.toggle('drop-hover',false);
  if(node.hasPointerCapture?.(pointer))node.releasePointerCapture(pointer);
 }
 // Large questions can scroll inside the stationary question/footer shell.
 // While dragging near a scrollport edge, move the scrollport under the
 // captured pointer and compensate for the scroll in the dragged button.
 function positionDrag(){
  if(!drag)return;
  const {node,x,y,clientX,clientY,scrollport,startScroll}=drag;
  node.style.transform='translate('+(clientX-x)+'px,'+(clientY-y+(scrollport?.scrollTop??0)-startScroll)+'px)';
  const target=hitCategory(clientX,clientY);
  for(const [id,n] of targets)n.classList.toggle('drop-hover',id===target);
 }
 function scrollDrag(){
  if(!drag)return;
  drag.frame=undefined;
  if(!root.isConnected){clearDrag();return}
  const port=drag.scrollport;
  if(!port?.getBoundingClientRect)return;
  const rect=port.getBoundingClientRect(),edge=36,y=drag.clientY;
  const delta=y<rect.top+edge?-Math.min(12,(rect.top+edge-y)/3):y>rect.bottom-edge?Math.min(12,(y-rect.bottom+edge)/3):0;
  if(delta){
   const before=port.scrollTop;port.scrollTop+=delta;positionDrag();
   if(port.scrollTop!==before)drag.frame=globalThis.requestAnimationFrame?.(scrollDrag);
  }
 }
 function dragHandlers(node,item){
  let suppressClick=false;
  node.addEventListener('pointerdown',event=>{
   suppressClick=false;
   if(!available()||drag||event.isPrimary===false||event.button!==0)return;
   const scrollport=root.closest('.game-preview');
   drag={node,pointer:event.pointerId,x:event.clientX,y:event.clientY,clientX:event.clientX,clientY:event.clientY,scrollport,startScroll:scrollport?.scrollTop??0,moved:false};
   node.setPointerCapture?.(event.pointerId);
  });
  node.addEventListener('pointermove',event=>{
   if(drag?.node!==node||drag.pointer!==event.pointerId)return;
   const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<8)return;
   drag.moved=true;drag.clientX=event.clientX;drag.clientY=event.clientY;node.classList.add('dragging');positionDrag();
   if(drag.frame===undefined)scrollDrag();
   if(event.cancelable)event.preventDefault();
  });
  node.addEventListener('pointerup',event=>{
   if(drag?.node!==node||drag.pointer!==event.pointerId)return;
   const moved=drag.moved,category=moved?hitCategory(event.clientX,event.clientY):null;
   suppressClick=moved;clearDrag();
   if(category!==null)collect(item,category);
  });
  for(const type of ['pointercancel','lostpointercapture'])node.addEventListener(type,event=>{
   if(drag?.node===node&&drag.pointer===event.pointerId){suppressClick=true;clearDrag()}
  });
  return ()=>suppressClick;
 }
 function updateSubmit(){
  if(!immediate&&s.result!=='correct'){
   const execute=()=>apply(submit(q,s),'submit'),enabled=!busy&&completeAnswer(q,s);
   if(onSubmitAction)onSubmitAction('Check Answer',execute,{enabled});
   else{
    const existing=controls.querySelector?.('.question-submit');if(existing)existing.remove();
    const check=button('Check Answer',execute,'pill question-submit');check.dataset.key='submit';check.disabled=!enabled;controls.append(check);
   }
  }else onSubmitAction?.(null,null);
 }
 function draw(focusKey){
  clearDrag();controls.replaceChildren();rights=new Map();targets=new Map();circles=new Map();answers=new Map();
  const locked=s.result==='correct',evaluated=locked||s.result==='retry';
  if(promptNode&&!preservePrompt)renderPromptText(promptNode,displayPrompt(q,s));
  const make=(label,key,fn,chosen=false)=>{
   const b=button(label,fn,'pill question-choice');b.dataset.key=key;b.disabled=locked;
   if(chosen)b.classList.add('selected');if(!immediate)b.setAttribute('aria-pressed',String(chosen));
   if(chosen&&locked)b.classList.add('answer-correct');
   if(chosen&&s.result==='retry')b.classList.add('answer-retry');
   return b;
  };
  if(immediate){
   const group=el('div','question-options'+(q.kind==='trueFalse'?' question-binary':q.kind==='recap'?' recap-options':''));
   for(const id of s.order){const label=q.kind==='trueFalse'?(id==='true'?'True':'False'):q.choices.find(c=>c.id===id).text;
    group.append(make(label,id,()=>apply(submit(q,choose(q,s,[id])),id),s.answer.includes(id)))}
   controls.append(group);
  }else if(q.kind==='matching'){
   const group=el('div','matching-grid');
   for(const [i,id] of s.order.entries()){
    const item=q.pairs.find(p=>p.id===id),right=s.secondary[i],paired=s.answer[i]!==null,confirmed=locked||s.locked.includes(id);
    const leftButton=make(item.left,'left-'+id,()=>{if(available()){selected=selected===id?null:id;draw('left-'+id)}},false);
    leftButton.classList.add('matching-left');palette(leftButton,s.colors[i]);leftButton.disabled=confirmed;
    leftButton.classList.toggle('pair-selected',selected===id);leftButton.setAttribute('aria-pressed',String(selected===id));
    const rightButton=make(q.pairs.find(p=>p.id===right).right,'right-'+right,()=>pair(right));
    rightButton.classList.add('matching-right');rightButton.disabled=confirmed;rights.set(right,rightButton);
    rightButton.setAttribute('aria-pressed',String(paired));
    const link=el('span','matching-link');link.dataset.link=String(i);
    if(paired){link.append(img('ui/matching-link.png','matching-link-art','Matched'));if(confirmed)link.append(el('span','matching-confirmed','✓'))}
    if(confirmed){leftButton.setAttribute('aria-label',item.left+', confirmed correct');rightButton.setAttribute('aria-label',q.pairs.find(p=>p.id===right).right+', confirmed correct');rightButton.classList.add('answer-correct')}
    if(evaluated){const cls=rowCorrect(q,s,i)?'answer-correct':'answer-retry';leftButton.classList.add(cls);rightButton.classList.add(cls)}
    group.append(leftButton,link,rightButton);
   }
   controls.append(group);
  }else if(q.kind==='categorization'){
   const groups=el('div','category-targets'),pool=el('div','category-pool');
   for(const [j,id] of s.secondary.entries()){
    const label=q.categories.find(c=>c.id===id).text,target=el('div','category-target');palette(target,s.colors[j]);targets.set(id,target);
    const name=button(label,()=>{if(selected!==null)collect(selected,id)},'category-name');
    name.dataset.key='category-'+id;name.disabled=locked;name.setAttribute('aria-label','Place selected answer in '+label);
    const letters=el('div','category-letters');
    for(const [i,item] of s.order.entries())if(s.answer[i]===id){
     const confirmed=locked||s.locked.includes(item),letter=String.fromCharCode(65+i);
     const circle=button(letter,()=>undo(item),'category-letter');circle.dataset.key='circle-'+item;circle.disabled=confirmed;
     circle.setAttribute('aria-label',letter+' - '+q.items.find(x=>x.id===item).text+(confirmed?', confirmed correct':', remove from '+label));
     if(confirmed)circle.classList.add('category-locked');
     letters.append(circle);circles.set(item,circle);
    }
    target.append(name,letters);groups.append(target);
   }
   for(const [i,id] of s.order.entries()){
    const item=q.items.find(x=>x.id===id),label=String.fromCharCode(65+i)+' - '+item.text;
    let suppressed=()=>false;
    const answer=make(label,'item-'+id,()=>{if(available()&&!suppressed()&&s.answer[i]===null){selected=selected===id?null:id;draw('item-'+id)}},false);
    answer.classList.add('category-answer');answer.classList.toggle('pair-selected',selected===id);answer.setAttribute('aria-pressed',String(selected===id));
    if(s.answer[i]!==null){answer.classList.add('category-collected');answer.disabled=true;answer.setAttribute('aria-hidden','true')}
    else suppressed=dragHandlers(answer,id);
    pool.append(answer);answers.set(id,answer);
   }
   controls.append(groups,pool);
  }else{
   if(q.kind!=='sequence')controls.append(el('p','question-hint','Select all the correct answers.'));
   const group=el('div','question-options');
   for(const id of s.order){const item=q.items.find(x=>x.id===id),index=s.answer.indexOf(id);
    const label=q.kind==='sequence'&&index>=0?(index+1)+'. '+item.text:item.text;
    group.append(make(label,id,()=>apply(choose(q,s,index>=0?s.answer.filter(x=>x!==id):[...s.answer,id]),id),index>=0))}
   controls.append(group);
  }
  updateSubmit();
  const announcement=answerFeedbackSpec(s.result)?.announcement??'';
  if(feedback.textContent!==announcement)feedback.textContent=announcement;
  if(!busy&&focusKey&&root.closest('#app')?.dataset.input!=='pointer'){const target=[...controls.querySelectorAll('[data-key]')].find(x=>x.dataset.key===focusKey);if(target&&!target.disabled)target.focus({preventScroll:true});else if(locked){feedback.tabIndex=-1;feedback.focus({preventScroll:true})}}
 }
 if(promptNode&&preservePrompt)renderPromptText(promptNode,q.prompt);
 draw();return root;
}
