import {flightPosition,FLIGHT_MS} from './physics.mjs';
import {createEffects} from '../../effects/effects.mjs';
// Instance-local DOM and RAF. No journey, menu, storage, or other game imports.
export function createFoodSlice({root,options,answer}){
 const field=document.createElement('div');field.className='food-slice';root.append(field);
 const stage=document.createElement('div');stage.className='food-slice-field';field.append(stage);
 const effects=createEffects(stage),media=matchMedia('(prefers-reduced-motion: reduce)');
 const toggle=document.createElement('button');toggle.type='button';toggle.className='pill food-slice-toggle';field.append(toggle);
 const fruits=['🍉','🍊','🍎','🍐','🍋','🍓','🍑','🥝'];
 let staticMode=media.matches,elapsed=FLIGHT_MS*.48,last=null,raf=null,disposed=false,running=false,settled=false,round=0,blocked=false;
 const targets=options.map((option,i)=>{
  const b=document.createElement('button');b.type='button';b.className='food-slice-target';b.setAttribute('aria-label','Slice '+option.label);
  const art=document.createElement('span');art.className='food-slice-fruit';art.setAttribute('aria-hidden','true');
  const label=document.createElement('span');label.className='food-slice-label';label.textContent=option.label;b.append(art,label);stage.append(b);
  b.addEventListener('click',()=>{if(running&&!disposed&&!settled)answer(option.id)});
  // Focused targets stop moving; keyboard users can always choose either answer.
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible')&&!staticMode){staticMode=true;syncMode();draw();syncLoop()}});
  return {b,art,option,lane:i};
 });
 function refreshFruit(){targets.forEach((t,i)=>t.art.textContent=fruits[(round*2+i)%fruits.length])}
 function syncMode(){toggle.textContent=staticMode?'Moving food':'Still food';toggle.setAttribute('aria-pressed',String(staticMode));toggle.disabled=media.matches||settled||!running}
 function draw(){
  for(const t of targets){const p=staticMode?{x:t.lane===0?.25:.75,y:.48,rotation:0}:flightPosition(elapsed,t.lane);
   // Keep the accessible label upright and targets inside separate lanes.
   t.b.style.left=p.x*100+'%';t.b.style.top=p.y*100+'%';t.art.style.transform='rotate('+p.rotation+'deg)';
  }
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function frame(ts){
  raf=null;if(disposed||!running||staticMode)return;
  if(last!==null&&!staticMode){elapsed+=Math.min(40,Math.max(0,ts-last));if(elapsed>=FLIGHT_MS){elapsed%=FLIGHT_MS;round++;refreshFruit()}}
  last=ts;draw();raf=requestAnimationFrame(frame);
 }
 function syncLoop(){stop();if(running&&!staticMode)raf=requestAnimationFrame(frame)}
 function toggleMode(){if(!running||media.matches||settled)return;staticMode=!staticMode;elapsed=FLIGHT_MS*.48;syncMode();draw();syncLoop()}
 function motionChange(){if(media.matches)staticMode=true;syncMode();draw();syncLoop()}
 toggle.addEventListener('click',toggleMode);media.addEventListener?.('change',motionChange);
 refreshFruit();syncMode();draw();
 return {
  start(){field.dataset.gamePaused='true';targets.forEach(t=>t.b.disabled=true);syncMode()},
  setBlocked(value){blocked=value;field.dataset.gamePaused=String(value||!running);},
  resume(){if(disposed||settled||running)return;running=true;field.dataset.gamePaused='false';targets.forEach(t=>t.b.disabled=false);syncMode();syncLoop()},
  pause(){running=false;stop();field.dataset.gamePaused='true';targets.forEach(t=>t.b.disabled=true);syncMode()},
  accept(id,result){
   // Host already froze input/physics; local slice effects play during feedback.
   field.dataset.gamePaused=String(blocked);const t=targets.find(x=>x.option.id===id);if(!t)return;
   const pos=staticMode?{x:t.lane===0?.25:.75,y:.48}:flightPosition(elapsed,t.lane);
   if(!media.matches){effects.play('slash',pos);for(const side of ['left','right']){
    const half=document.createElement('span');half.className='food-slice-half '+side;half.textContent=t.art.textContent;half.style.left=pos.x*100+'%';half.style.top=pos.y*100+'%';half.setAttribute('aria-hidden','true');stage.append(half);half.addEventListener('animationend',()=>half.remove(),{once:true});
   }}
   t.b.classList.add(result==='correct'?'food-slice-correct':'food-slice-retry');t.art.style.visibility='hidden';
  },
  settle(result){
   settled=result==='correct';field.dataset.gamePaused=String(blocked||!running);effects.clear();stage.querySelectorAll('.food-slice-half').forEach(n=>n.remove());
   targets.forEach(t=>{t.art.style.visibility='';t.b.classList.remove('food-slice-correct','food-slice-retry');t.b.disabled=true});
   if(settled){field.classList.add('food-slice-solved');targets.forEach(t=>t.b.hidden=true)}
   else{round++;refreshFruit();elapsed=FLIGHT_MS*.48;draw()}
   syncMode();
  },
  destroy(){disposed=true;running=false;stop();media.removeEventListener?.('change',motionChange);effects.destroy();field.remove()}
 };
}
