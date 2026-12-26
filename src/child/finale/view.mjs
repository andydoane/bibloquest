import {el,button,img} from '../ui-shell.mjs';
import {COLORS,largestFittingSize} from '../layout.mjs';
import {questionArea} from '../question-area.mjs';
import {createEffects,staggeredPop} from '../effects/effects.mjs';
import {BONUS_MS,remainingSeconds,bonusBand,createBonusClock,saveElapsed,answerFinale,acknowledgeFinale,finaleComplete,finaleTotals,quizStars,wrongOrder,summaryRevealPlan} from './engine.mjs';
import {createEliminationHost} from './eliminations/host.mjs';
function stats(asset,text,cls){const row=el('div',cls);row.append(img('ui/'+asset+'.png'),el('span','',text));return row}
// One layout for the animated final result and the static personal best.
export function quizScorePanel(ui,totals,{title='Quiz Complete!',total=10}={}){
 const panel=el('div','finale-summary');
 panel.append(ui.banner(title,COLORS.charcoal,COLORS.offWhite,{level:title==='Best Score'?2:1}));
 if(!totals){panel.append(el('p','finale-no-score','Play the quiz to set your best score!'));return {panel}}
 const countRow=stats('correct-count',totals.correct+'/'+total,'finale-stat'),pointsRow=stats('points',String(totals.points),'finale-stat points');
 panel.append(countRow,pointsRow);
 const stars=el('div','finale-stars'),earned=[],n=quizStars(totals.correct);
 stars.setAttribute('role','img');stars.setAttribute('aria-label',n+' of 3 stars');
 for(let i=0;i<3;i++){
  const slot=el('span','finale-star-slot'),gray=img('ui/star.png','unearned');gray.setAttribute('aria-hidden','true');slot.append(gray);
  if(i<n){const gold=img('ui/star.png','finale-star-earned');gold.setAttribute('aria-hidden','true');slot.append(gold);earned.push(gold)}
  stars.append(slot);
 }
 panel.append(stars);return {panel,countRow,pointsRow,earned};
}
export function createFinaleView({root,ui,questions,initial,onUpdate,onFinish,onHelp,quick=false,forceElimination=null,onReplay=null,onRestart=null,initiallyPaused=false,finishLabel='Continue'}){
 let s=initial,disposed=false,clock=null,body=null,fitters=[],busy=false,tutorial=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),pauses=new Set();
 const host=createEliminationHost(root),effects=createEffects(root);
 const meter=el('div','finale-meter'),fill=el('div','finale-meter-fill');meter.append(fill);meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Time bonus remaining');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','30');
 const nav=ui.nav({center:meter}),help=nav.firstElementChild;
 help.onclick=null;help.classList.add('finale-bible');help.setAttribute('aria-label','Check Bible');help.replaceChildren(img('activities/bible.png'));help.addEventListener('click',()=>{if(!busy&&!disposed&&!pauses.size&&questions[s.index]?.help)onHelp(questions[s.index])});root.append(nav);
 function commit(next){if(disposed||next===s)return;s=next;onUpdate(s)}
 function meterValue(ms){fill.style.background=COLORS[bonusBand(ms)];fill.style.width=(100*(BONUS_MS-ms)/BONUS_MS)+'%';meter.setAttribute('aria-valuenow',String(remainingSeconds(ms)));meter.setAttribute('aria-valuetext',remainingSeconds(ms)+' bonus seconds remaining')}
 function showMeter(visible){meter.classList.toggle('finale-meter-hidden',!visible);meter.setAttribute('aria-hidden',String(!visible))}
 function fit(){for(const fn of fitters)fn()}
 const observer=new ResizeObserver(fit);observer.observe(root);
 function resetBody(){clock?.destroy();clock=null;effects.clear();body?.remove();body=el('div','finale-body');root.append(body);fitters=[]}
 function addQuestion(prompt){const q=questionArea(prompt,'expanded');body.append(q.node);fitters.push(q.fit);return q}
 function addContinue(fn,label='Continue'){const control=ui.footer(label,fn,true);body.append(control);return control}
 function syncHelp(){help.disabled=busy||!questions[s.index]?.help||s.answers.length>s.index;help.style.visibility=questions[s.index]?.help&&s.tutorialSeen?'visible':'hidden'}
 function result(animate=false){
  busy=false;resetBody();syncHelp();const a=s.answers[s.index];if(!a)return;
  showMeter(false);
  if(a.correct)body.append(stats('points','+ '+a.points,'finale-score-card'));else{
   const message=["You'll get it next time!","Keep learning!","Keep going!","Don't give up!"][s.index%4];
   const q=addQuestion('');q.text.classList.add('finale-incorrect-copy');q.text.append(el('span','finale-incorrect-heading','Incorrect!'),el('span','finale-encouragement',message));
  }
  const anchor=el('div','finale-result-art-anchor'),art=img('ui/'+(a.correct?'correct':'incorrect')+'-answer.png','finale-result-art',a.correct?'Correct':'Not quite');anchor.append(art);body.append(anchor);
  const live=el('span','finale-sr',a.correct?'Correct. '+a.points+' points.':'Incorrect. Keep learning!');live.setAttribute('role','status');body.append(live);
  addContinue(()=>{if(disposed||busy)return;if(onRestart){onRestart();return}commit(acknowledgeFinale(s));draw(true)},onRestart?'Replay':'Continue');
  if(animate&&!quick&&!reduced.matches){effects.animate(art,'pop');effects.play('burst',{x:.5,y:.52,intensity:a.correct?'normal':'small'})}
  fit();
 }
 async function summary(animate=false){
  busy=false;resetBody();syncHelp();showMeter(false);const totals=finaleTotals(s),{panel,countRow,pointsRow,earned}=quizScorePanel(ui,totals,{total:questions.length});
  body.append(panel);
  const currentBody=body,control=addContinue(()=>{if(!disposed&&!busy&&!pauses.size)onFinish()},onReplay?'Restart':finishLabel);fit();
  // Full animation for fresh results and seeded Playground previews. Resumed
  // completed results are static, and quick/reduced-motion is immediate.
  if(!animate||quick||reduced.matches)return;
  busy=true;control.disabled=true;control.style.visibility='hidden';control.inert=true;
  const plan=summaryRevealPlan(totals.correct),numbers=[countRow.lastElementChild,pointsRow.lastElementChild];
  const targets=[...numbers,...earned];
  // Reserve layout and hide content from AT until its actual reveal completes.
  for(const target of targets){target.style.opacity='0';target.setAttribute('aria-hidden','true')}
  function reveal(node,delay,star=false){
   const frames=star?[{transform:'scale(.65)',opacity:0,offset:0},{transform:'scale(1.24)',opacity:1,offset:.55},{transform:'scale(1)',opacity:1,offset:1}]:null;
   const animation=star?host.animate(node,frames,450,{delay,easing:'ease-out'}):host.pop(node,delay);
   return animation.then(()=>{
    if(disposed||body!==currentBody)return;
    node.style.opacity='1';if(!star)node.removeAttribute('aria-hidden');
    if(star){const a=root.getBoundingClientRect(),b=node.getBoundingClientRect();effects.play('burst',{x:(b.left+b.width/2-a.left)/a.width,y:(b.top+b.height/2-a.top)/a.height,intensity:'small'})?.classList.add('finale-star-burst')}
   });
  }
  try{
   await Promise.all([reveal(numbers[0],plan.count),reveal(numbers[1],plan.points),...earned.map((node,i)=>reveal(node,plan.stars[i],true))]);
   if(disposed||body!==currentBody)return;
   control.style.visibility='visible';await host.pop(control);
  }catch{}
  if(disposed||body!==currentBody)return;
  for(const target of targets){target.style.opacity='1';if(numbers.includes(target))target.removeAttribute('aria-hidden')}
  control.style.visibility='visible';control.disabled=false;control.inert=false;busy=false;
 }
 function draw(entrance=false){
  if(disposed)return;if(finaleComplete(s)){summary(entrance||!!onReplay);return}if(s.answers.length>s.index){result();return}
  resetBody();busy=false;syncHelp();showMeter(true);const q=questions[s.index],question=addQuestion(q.prompt),answers=el('div','finale-answers'),cards=new Map();body.append(answers);
  if(!quick&&!reduced.matches)host.preload(forceElimination??s.deck[s.index]);
  const colors=[COLORS.red,COLORS.yellow,COLORS.blue,COLORS.green];
  s.orders[s.index].forEach((id,i)=>{
   const c=q.choices.find(x=>x.id===id),b=button('',()=>select(id),'finale-card'),label=el('span','',c.text);b.append(label);b.style.background=colors[i];b.style.color=i===0||i===2?COLORS.offWhite:COLORS.charcoal;b.setAttribute('aria-pressed','false');cards.set(id,b);answers.append(b);
   fitters.push(()=>{if(!b.clientHeight)return;const st=getComputedStyle(b),room=b.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom);const cap=Math.max(18,Math.min(64,Math.floor(root.clientHeight*.046),Math.floor(root.clientWidth*.065)));label.style.fontSize=largestFittingSize(18,cap,n=>{label.style.fontSize=n+'px';return label.scrollHeight<=room+1&&label.scrollWidth<=label.clientWidth+1})+'px';if(label.scrollHeight>room+1){label.tabIndex=0;label.style.maxHeight=room+'px'}else{label.removeAttribute('tabindex');label.style.maxHeight='100%'}});
  });
  async function select(id){
   if(disposed||busy||pauses.size||!s.tutorialSeen)return;busy=true;const ms=clock.freeze();commit(answerFinale(questions,s,id,ms));showMeter(false);syncHelp();
   for(const [key,b] of cards){b.disabled=true;b.setAttribute('aria-pressed',String(key===id));if(key===id)b.classList.add('selected')}
   const elimination=forceElimination??s.deck[s.index];
   const wrong=wrongOrder(q,s.orders[s.index],Math.random,elimination).map(key=>cards.get(key)),correct=cards.get(q.correctChoiceId);
   if(await host.run(elimination,wrong,correct,{quick:quick||reduced.matches,question:question.node,slots:[...cards.values()]})&&!disposed)result(true);
  }
  clock=createBonusClock({initial:s.elapsedMs,onTick:meterValue,onSave:ms=>commit(saveElapsed(s,ms))});meterValue(s.elapsedMs);
  for(const reason of pauses)clock.pause(reason,true);
  if(!s.tutorialSeen){clock.pause('tutorial',true);body.classList.add('finale-concealed');body.inert=true;help.style.visibility='hidden'}
  // Do not count entrance time or accept input until the entire cascade settles.
  async function enterCards(){
   if(disposed)return;const currentBody=body;busy=true;syncHelp();clock.pause('entrance',true);currentBody.inert=true;
   const nodes=[question.node,...cards.values()];
   for(const card of cards.values())card.disabled=true;
   try{if(!quick&&!reduced.matches)await staggeredPop(nodes,host.pop)}catch{}
   if(disposed||body!==currentBody)return;currentBody.inert=false;for(const card of cards.values())card.disabled=false;
   busy=false;syncHelp();clock.pause('entrance',false);
  }
  body.enterCards=enterCards;
  if(entrance&&s.tutorialSeen){clock.pause('entrance',true);clock.start();fit();enterCards()}
  else{clock.start();fit()}
  if(!s.tutorialSeen&&!initiallyPaused)introduce();
 }
 async function introduce(){
  if(disposed||tutorial||s.tutorialSeen)return;clock?.pause('tutorial',true);busy=true;syncHelp();
  const overlay=el('div','finale-tutorial'),art=img('activities/bible.png'),copy=el('p','',questions.some(q=>q.help)?'When a Bible button is available, tap it for help.':'Choose the best answer to each question.');
  const artAnchor=el('div','finale-tutorial-art-anchor');artAnchor.append(art);overlay.append(artAnchor,copy);root.append(overlay);tutorial=overlay;
  const proceed=button('Got it!',()=>finishTutorial(),'pill');overlay.append(proceed);
  let finishing=false;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Bible help tutorial');nav.inert=true;
  async function finishTutorial(){
   if(finishing||disposed)return;finishing=true;proceed.disabled=true;proceed.style.visibility='hidden';copy.style.visibility='hidden';
   try{if(questions[s.index]?.help&&!quick&&!reduced.matches){const a=art.getBoundingClientRect(),b=help.getBoundingClientRect();await host.animate(art,[{transform:'translate(0,0) scale(1)'},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px) scale('+b.width/a.width+')'}],600,{easing:'ease-in-out'})}}catch{}
   if(disposed)return;overlay.remove();tutorial=null;commit({...s,tutorialSeen:true});nav.inert=false;body.classList.remove('finale-concealed');
   // Start the entrance while tutorial pause is still set, then release it.
   body.enterCards();clock?.pause('tutorial',false);
  }
  if(!quick&&!reduced.matches)effects.animate(artAnchor,'pop');proceed.focus({preventScroll:true});
 }
 if(initiallyPaused)pauses.add('intro');if(document.hidden){pauses.add('hidden');host.setPaused('hidden',true)}
 draw();
 return {setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);clock?.pause(reason,value);host.setPaused(reason,value);root.classList.toggle('finale-motion-paused',pauses.size>0)},begin(){initiallyPaused=false;pauses.delete('intro');clock?.pause('intro',false);if(!s.tutorialSeen)introduce()},showInstructions(){return !s.tutorialSeen},destroy(){if(disposed)return;clock?.destroy();disposed=true;root.classList.remove('finale-motion-paused');observer.disconnect();host.destroy();effects.destroy();tutorial?.remove();body?.remove();nav.remove()}};
}
