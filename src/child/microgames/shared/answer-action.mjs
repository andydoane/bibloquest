import {createEffects} from '../../effects/effects.mjs';

// Shared interaction implementation; each factory owns an independent
// instance. Only the host may validate, save or advance a question.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function spinAngle(ms,{holdMs,startSpeed,maxSpeed}){
 const t=clamp(ms,0,holdMs);
 return (startSpeed*t+(maxSpeed-startSpeed)*t*t/(2*holdMs))/1000;
}
export function createAnswerAction({root,options,answer,mode,config,preferences={}}){
 const node=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n};
 const field=node('div','answer-action answer-action-'+mode),stage=node('div','answer-action-stage');
 field.append(stage);root.append(field);
 if(mode!=='spin')stage.style.setProperty('--answer-burst-duration',config.burstMs+'ms');
 const media=matchMedia('(prefers-reduced-motion: reduce)'),effects=createEffects(stage);
 const colors=['orange','yellow','green','blue','purple'];
 let running=false,blocked=false,disposed=false,settled=false,submitting=false,awaiting=false;
 let active=null,held=null,progress=0,angle=0,bounce=0,recovery=null,reaction=null,raf=null,last=null;
 const holding=mode!=='tap';
 const targets=options.map((option,i)=>{
  const b=node('button','answer-action-target'),visual=node('span','pill question-choice answer-action-art'),meter=node('span','answer-action-meter');
  b.type='button';b.dataset.answer=option.id;visual.textContent=option.label;visual.dataset.color=colors[i%colors.length];
  meter.setAttribute('aria-hidden','true');b.append(visual,meter);b.setAttribute('aria-label',option.label);stage.append(b);
  const t={b,visual,meter,id:option.id,label:option.label};
  b.addEventListener('pointerdown',e=>{
   if(!holding||preferences.singleTap||!available()||e.button!==0||!e.isPrimary||held)return;
   e.preventDefault();select(t);held={id:e.pointerId,target:t};
   try{b.setPointerCapture(e.pointerId)}catch{}
   sync();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(held?.id===e.pointerId&&held.target===t)release()});
  b.addEventListener('blur',()=>{if(held?.target===t)release()});
  b.addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()});
  b.addEventListener('click',e=>{
   if(!available())return;
   if(holding){
    // Pointer clicks following a normal hold never submit. Native keyboard
    // and assistive activation (detail 0) and the optional tap mode do.
    if(!preferences.singleTap&&e.detail!==0)return;
    select(t);progress=1;draw();complete();
   }else{
    if(active!==t)select(t);
    progress=Math.min(1,(Math.round(progress*config.tapCount)+1)/config.tapCount);
    bounce=config.bounceMs;draw();if(progress===1)complete();else sync();
   }
  });
  return t;
 });
 function available(){return running&&!blocked&&!disposed&&!settled&&!submitting&&!awaiting&&!reaction}
 function reset(){
  held=null;active=null;progress=0;angle=0;bounce=0;recovery=null;
 }
 function select(t){
  reset();active=t;draw();
 }
 function detachHold(){
  const old=held;held=null;
  if(old){try{if(old.target.b.hasPointerCapture(old.id))old.target.b.releasePointerCapture(old.id)}catch{}}
 }
 function release(){
  if(!held)return;detachHold();
  if(!active||submitting)return;
  if(media.matches||progress===0){reset();draw();sync();return}
  const speed=mode==='spin'?config.startSpeed+(config.maxSpeed-config.startSpeed)*progress:0;
  const coast=angle+speed*config.resetMs*.6/2000;
  const end=mode==='spin'?Math.round(coast/360)*360:0;
  recovery={elapsed:0,progress,angle,end,speed,coast};sync();
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){
  if(disposed||blocked||!(reaction||available()&&(held||recovery||bounce>0))){stop();return}
  if(raf===null)raf=requestAnimationFrame(frame);
 }
 function complete(){
  if(!available()||!active)return;
  submitting=true;detachHold();recovery=null;bounce=0;
  // Synchronous host pause occurs before react; keep the selected visual.
  if(!answer(active.id)){submitting=false;reset();draw();sync()}
 }
 function draw(){
  for(const t of targets){
   const selected=t===active,hidden=settled||selected&&(awaiting&&!reaction||reaction?.kind==='burst');
   t.b.disabled=!available();t.b.classList.toggle('action-active',selected);
   t.visual.style.visibility=hidden?'hidden':'';
   t.b.setAttribute('aria-pressed',String(selected));
   if(mode==='tap')t.b.setAttribute('aria-label',t.label+(selected?', '+Math.round(progress*config.tapCount)+' of '+config.tapCount+' taps':''));
   t.meter.style.setProperty('--progress',selected?String(progress):'0');
   t.meter.hidden=!selected||reaction!==null;
   let sx=1,sy=1,x=0,y=0,rotation=0,opacity=1;
   if(selected&&!media.matches){
    if(mode==='spin'){
     rotation=angle;
     const box=t.b.getBoundingClientRect(),bounds=field.getBoundingClientRect(),rad=angle*Math.PI/180;
     const w=Math.abs(Math.cos(rad))*box.width+Math.abs(Math.sin(rad))*box.height;
     const h=Math.abs(Math.sin(rad))*box.width+Math.abs(Math.cos(rad))*box.height;
     const fit=Math.max(.1,Math.min(1,(bounds.width-8)/Math.max(1,w),(bounds.height-8)/Math.max(1,h)));
     sx=sy=fit;
     const cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2;
     x=clamp(cx,bounds.left+w*fit/2,bounds.right-w*fit/2)-cx;
     y=clamp(cy,bounds.top+h*fit/2,bounds.bottom-h*fit/2)-cy;
     if(reaction?.kind==='takeoff'){
      const f=clamp(reaction.age/config.takeoffMs,0,1);
      sx=sy=fit+(config.takeoffScale-fit)*f;opacity=1-f*f;
     }
    }else{
     const box=t.b.getBoundingClientRect(),bounds=field.getBoundingClientRect();
     const growth=1+(config.maxScale-1)*progress;
     const pulse=bounce>0?.06*Math.sin(Math.PI*bounce/config.bounceMs):0;
     sx=Math.max(1,Math.min(growth+pulse,(bounds.width-8)/Math.max(1,box.width)));
     sy=Math.max(1,Math.min(growth+pulse,(bounds.height-8)/Math.max(1,box.height)));
     const cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2;
     x=clamp(cx,bounds.left+box.width*sx/2,bounds.right-box.width*sx/2)-cx;
     y=clamp(cy,bounds.top+box.height*sy/2,bounds.bottom-box.height*sy/2)-cy;
    }
   }
   t.visual.style.transform='translate('+x+'px,'+y+'px) rotate('+rotation+'deg) scale('+sx+','+sy+')';
   t.visual.style.opacity=String(opacity);
  }
  field.dataset.gamePaused=String(blocked||!running&&!reaction);
 }
 function finishReaction(){
  const done=reaction?.done;if(!done)return;
  reaction=null;awaiting=true;effects.clear();draw();stop();done();
 }
 function frame(ts){
  raf=null;if(disposed||blocked)return;
  const dt=last===null?0:clamp(ts-last,0,50);last=ts;
  if(reaction){
   reaction.age+=dt;
   if(reaction.kind==='takeoff')angle+=config.maxSpeed*dt/1000;
   draw();
   if(reaction.age>=(reaction.kind==='takeoff'?config.takeoffMs:config.burstMs)){finishReaction();return}
  }else if(available()){
   if(held){
    progress=Math.min(1,progress+dt/config.holdMs);
    if(mode==='spin')angle=spinAngle(progress*config.holdMs,config);
    draw();if(progress===1){complete();return}
   }else if(recovery){
    recovery.elapsed+=dt;const f=clamp(recovery.elapsed/config.resetMs,0,1),ease=1-(1-f)**2;
    progress=recovery.progress*(1-ease);
    if(mode==='spin'){
     if(f<.6){const t=f/.6;angle=recovery.angle+(recovery.coast-recovery.angle)*(2*t-t*t)}
     else{const t=(f-.6)/.4;angle=recovery.coast+(recovery.end-recovery.coast)*t*t*(3-2*t)}
    }
    if(f===1)reset();draw();
   }else if(bounce>0){bounce=Math.max(0,bounce-dt);draw()}
  }
  sync();
 }
 function cancelIncomplete(){
  if(held||recovery){detachHold();reset()}
  if(!submitting&&!reaction){bounce=0}
 }
 const motionChange=()=>{if(disposed)return;draw();if(media.matches&&reaction)finishReaction()};
 media.addEventListener?.('change',motionChange);
 const observer=new ResizeObserver(draw);observer.observe(field);
 draw();
 return {
  start(){draw()},
  resume(){if(disposed||settled)return;running=true;draw();sync()},
  pause(){running=false;cancelIncomplete();draw();sync()},
  setBlocked(value){blocked=value;if(value)cancelIncomplete();draw();sync()},
  settings(){return holding?[{type:'toggle',label:'Single tap answers',value:preferences.singleTap===true,setValue:value=>{preferences.singleTap=value;cancelIncomplete();draw();sync()},description:'Answer with a single tap instead of holding. Keyboard activation also answers directly.'}]:[]},
  react(id,result,done){
   if(disposed)return;
   active=targets.find(t=>t.id===id);submitting=false;awaiting=true;
   if(!active||media.matches){draw();done();return}
   const kind=mode==='spin'?'takeoff':'burst';
   if(kind==='burst'){
    const a=active.visual.getBoundingClientRect(),b=stage.getBoundingClientRect();
    effects.play('burst',{intensity:'large',x:((a.left+a.right)/2-b.left)/Math.max(1,b.width),y:((a.top+a.bottom)/2-b.top)/Math.max(1,b.height)});
   }
   reaction={kind,age:0,done};draw();sync();
  },
  settle(result){settled=result==='correct';awaiting=false;reaction=null;effects.clear();reset();draw()},
  destroy(){disposed=true;running=false;detachHold();stop();observer.disconnect();media.removeEventListener?.('change',motionChange);effects.destroy();field.remove();reaction=null}
 };
}
