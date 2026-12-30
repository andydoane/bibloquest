import {flightPosition,laneForFlight,splitPosition} from './physics.mjs';
import {FOOD_SLICE} from './config.mjs';
import {createEffects} from '../../effects/effects.mjs';
// Game owns targets and reaction; host owns answer state.
export function createFoodSlice({root,options,answer,preferences={},config}){
 const tuning=FOOD_SLICE.configure(config);
 const field=document.createElement('div');field.className='food-slice';root.append(field);
 const stage=document.createElement('div');stage.className='food-slice-field';field.append(stage);
 const effects=createEffects(stage),media=matchMedia('(prefers-reduced-motion: reduce)');
 let staticMode=media.matches||preferences.still===true,round=0,elapsed=0,last=null,raf=null;
 let disposed=false,running=false,settled=false,blocked=false,reaction=null,awaitingFeedback=false;
 const targets=options.map((option,i)=>{
  const b=document.createElement('button');b.type='button';b.className='food-slice-target';
  b.dataset.answer=option.id;b.textContent=option.label.toUpperCase();b.setAttribute('aria-label','Slice '+option.label);stage.append(b);
  b.addEventListener('click',()=>{if(running&&!blocked&&!disposed&&!settled&&!b.hidden)answer(option.id)});
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible')&&!staticMode)setStill(true)});
  return {b,option,lane:i};
 });
 function margin(t){return Math.max(.18,(t.b.offsetHeight+t.b.offsetWidth*Math.sin(tuning.rotationRange*Math.PI/360))/Math.max(1,stage.clientHeight)/2+.05)}
 function position(t){
  if(staticMode){
   const safe=Math.max(44,parseFloat(getComputedStyle(field).getPropertyValue('--game-control-clearance'))||90);
   return {x:t.lane===0?.28:.72,y:Math.max(.15,Math.min(.48,(stage.clientHeight-safe)/Math.max(1,stage.clientHeight)*.5)),rotation:0};
  }
  return flightPosition(elapsed,t.lane,margin(t),tuning);
 }
 function place(node,p){node.style.left=p.x*100+'%';node.style.top=p.y*100+'%';node.style.transform='translate(-50%,-50%) rotate('+p.rotation+'deg)'}
 function draw(){
  for(const t of targets){
   t.b.hidden=settled||awaitingFeedback||!!reaction||(!staticMode&&t.lane!==laneForFlight(round));
   t.b.disabled=!running||blocked||t.b.hidden;
   if(!t.b.hidden)place(t.b,position(t));
  }
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function syncLoop(){stop();if(!disposed&&!blocked&&(reaction||(running&&!staticMode)))raf=requestAnimationFrame(frame)}
 function finishReaction(){
  if(!reaction)return;const done=reaction.done;
  for(const p of reaction.parts)p.node.remove();reaction=null;effects.clear();done();
 }
 function frame(ts){
  raf=null;if(disposed||blocked||(!reaction&&(!running||staticMode)))return;
  const dt=last===null?0:Math.min(40,Math.max(0,ts-last));last=ts;
  if(reaction){
   reaction.age+=dt/1000;
   for(const p of reaction.parts)place(p.node,splitPosition(reaction.origin,p.side,reaction.age,tuning));
   const bottom=stage.getBoundingClientRect().bottom;
   if(reaction.parts.every(p=>p.node.getBoundingClientRect().top>=bottom)){finishReaction();return}
  }else{
   elapsed+=dt;if(elapsed>=tuning.flightMs){elapsed%=tuning.flightMs;round++}draw();
  }
  raf=requestAnimationFrame(frame);
 }
 function setStill(value){
  preferences.still=!!value;staticMode=media.matches||preferences.still;
  if(staticMode&&reaction){finishReaction();return}
  draw();syncLoop();
 }
 function motionChange(){staticMode=media.matches||preferences.still===true;if(staticMode&&reaction)finishReaction();draw();syncLoop()}
 media.addEventListener?.('change',motionChange);
 const resize=new ResizeObserver(()=>{if(!disposed&&!reaction)draw()});resize.observe(stage);
 const layoutChange=new MutationObserver(()=>{if(!disposed&&!reaction)draw()});layoutChange.observe(root,{attributes:true,attributeFilter:['style']});
 draw();
 return {
  start(){field.dataset.gamePaused='true';draw()},
  setBlocked(value){blocked=value;field.dataset.gamePaused=String(value||(!running&&!reaction));draw();syncLoop()},
  resume(){if(disposed||settled||running)return;running=true;field.dataset.gamePaused=String(blocked);draw();syncLoop()},
  pause(){running=false;stop();field.dataset.gamePaused='true';draw()},
  settings(){return [{type:'toggle',label:'Stationary answers',value:staticMode,disabled:media.matches,setValue:setStill,description:media.matches?'Enabled by your device’s reduced-motion setting.':'Show both answers without movement.'}]},
  react(id,result,done){
   const t=targets.find(x=>x.option.id===id);
   if(!t||staticMode||media.matches){awaitingFeedback=true;draw();done();return}
   const origin=position(t),w=t.b.offsetWidth,h=t.b.offsetHeight,style=getComputedStyle(t.b);
   const parts=['left','right'].map(side=>{
    const node=document.createElement('span');node.className='food-slice-half '+side;node.dataset.answer=id;node.textContent=t.b.textContent;
    node.style.width=w+'px';node.style.height=h+'px';node.style.fontSize=style.fontSize;node.setAttribute('aria-hidden','true');stage.append(node);
    place(node,splitPosition(origin,side,0,tuning));return {node,side};
   });
   awaitingFeedback=true;reaction={origin,parts,age:0,done};draw();field.dataset.gamePaused=String(blocked);
   effects.play('slash',{x:origin.x,y:origin.y,angle:-90});syncLoop();
  },
  settle(result){settled=result==='correct';awaitingFeedback=false;effects.clear();if(reaction){reaction.parts.forEach(p=>p.node.remove());reaction=null}
   if(!settled){round=0;elapsed=0}draw();field.dataset.gamePaused=String(blocked||!running);},
  destroy(){disposed=true;running=false;stop();resize.disconnect();layoutChange.disconnect();media.removeEventListener?.('change',motionChange);effects.destroy();field.remove();reaction=null}
 };
}
