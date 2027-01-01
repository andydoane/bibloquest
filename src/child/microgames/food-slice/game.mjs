import {flightPosition,laneForFlight,splitPosition,createFlightBag} from './physics.mjs';
import {FOOD_SLICE} from './config.mjs';
import {COLORS} from '../../layout.mjs';
import {balancedLines} from '../shared/moving-geometry.mjs';
import {createEffects} from '../../effects/effects.mjs';
// Game owns targets and reaction; host owns answer state.
export function createFoodSlice({root,options,questionKind,answer,preferences={},config}){
 const tuning=FOOD_SLICE.configure(config),tf=questionKind==='trueFalse'||questionKind===undefined&&options.length===2&&options.every(o=>['true','false'].includes(o.id));
 const nextChoice=createFlightBag(options.map(o=>o.id));let current=tf?options[0].id:nextChoice(),fitFailed=false;
 const field=document.createElement('div');field.className='food-slice';field.dataset.expanded=String(!tf);root.append(field);
 const stage=document.createElement('div');stage.className='food-slice-field';field.append(stage);
 const effects=createEffects(stage),media=matchMedia('(prefers-reduced-motion: reduce)');
 let staticMode=media.matches||preferences.still===true,round=0,elapsed=0,last=null,raf=null;
 let disposed=false,running=false,settled=false,blocked=false,reaction=null,awaitingFeedback=false;
 const targets=options.map((option,i)=>{
  const b=document.createElement('button');b.type='button';b.className='food-slice-target';
  b.dataset.answer=option.id;b.textContent=tf?option.label.toUpperCase():option.label;if(!tf)b.style.background=[COLORS.yellow,COLORS.blue,COLORS.green][i];b.setAttribute('aria-label','Slice '+option.label);stage.append(b);
  b.addEventListener('click',()=>{if(running&&!blocked&&!disposed&&!settled&&!b.hidden)answer(option.id)});
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible')&&!staticMode)setStill(true)});
  return {b,option,lane:i};
 });
 const canvas=document.createElement('canvas'),ctx=canvas.getContext?.('2d');
 function measureFit(){
  if(tf)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const maxWidth=Math.max(0,w*.84),family=getComputedStyle(field).fontFamily||'Nunito,sans-serif';
  fitFailed=false;
  for(const t of targets){
   let fit=null;
   for(let f=Math.max(18,Math.min(36,Math.floor(w*.078)));f>=18;f--){
    const measure=s=>{if(!ctx)return s.length*f*.56;ctx.font='900 '+f+'px '+family;return ctx.measureText(s).width};
    const lines=balancedLines(t.option.label,maxWidth-28,measure);
    if(lines&&lines.length*f*1.16+16<h*.45){fit={font:f,lines,width:Math.max(48,...lines.map(measure))+28};break}
   }
   if(!fit){fitFailed=true;break}
   t.b.style.fontSize=fit.font+'px';t.b.style.width=fit.width+'px';t.b.textContent=fit.lines.join('\n');t.b.dataset.lines=String(fit.lines.length);t.b.style.borderRadius=fit.lines.length===2?Math.max(48,fit.font*1.16+16)/2+'px':'';
  }
  if(fitFailed){for(const t of targets){t.b.style.fontSize='18px';t.b.style.width='';t.b.textContent=t.option.label;t.b.style.borderRadius='';t.b.dataset.lines='1'}}
 }
 function still(){return staticMode||fitFailed}
 function margin(t){return Math.max(.18,(t.b.offsetHeight+t.b.offsetWidth*Math.sin(tuning.rotationRange*Math.PI/360))/Math.max(1,stage.clientHeight)/2+.05)}
 function position(t){
  if(still()){
   const safe=Math.max(44,parseFloat(getComputedStyle(field).getPropertyValue('--game-control-clearance'))||90);
   return tf?{x:t.lane===0?.28:.72,y:Math.max(.15,Math.min(.48,(stage.clientHeight-safe)/Math.max(1,stage.clientHeight)*.5)),rotation:0}:{x:.5,y:.2+t.lane*.24,rotation:0};
  }
  const p=flightPosition(elapsed,tf?t.lane:laneForFlight(round),margin(t),tuning);if(!tf){const angle=Math.abs(p.rotation)*Math.PI/180,half=(t.b.offsetWidth*Math.cos(angle)+t.b.offsetHeight*Math.sin(angle))/Math.max(1,stage.clientWidth)/2;p.x=Math.max(half+.02,Math.min(1-half-.02,p.x))}return p;
 }
 function place(node,p){node.style.left=p.x*100+'%';node.style.top=p.y*100+'%';node.style.transform='translate(-50%,-50%) rotate('+p.rotation+'deg)'}
 function draw(){
  field.dataset.static=String(still());
  for(const t of targets){
   t.b.hidden=settled||awaitingFeedback||!!reaction||(!still()&&(tf?t.lane!==laneForFlight(round):t.option.id!==current));
   t.b.disabled=!running||blocked||t.b.hidden;
   if(!t.b.hidden&&(!still()||tf))place(t.b,position(t));else if(!tf)t.b.style.transform='';
  }
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function syncLoop(){stop();if(!disposed&&!blocked&&(reaction||(running&&!still())))raf=requestAnimationFrame(frame)}
 function finishReaction(){
  if(!reaction)return;const done=reaction.done;
  for(const p of reaction.parts)p.node.remove();reaction=null;effects.clear();done();
 }
 function frame(ts){
  raf=null;if(disposed||blocked||(!reaction&&(!running||still())))return;
  const dt=last===null?0:Math.min(40,Math.max(0,ts-last));last=ts;
  if(reaction){
   reaction.age+=dt/1000;
   for(const p of reaction.parts)place(p.node,splitPosition(reaction.origin,p.side,reaction.age,tuning));
   const bottom=stage.getBoundingClientRect().bottom;
   if(reaction.parts.every(p=>p.node.getBoundingClientRect().top>=bottom)){finishReaction();return}
  }else{
   elapsed+=dt;if(elapsed>=tuning.flightMs){elapsed%=tuning.flightMs;round++;if(!tf)current=nextChoice()}draw();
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
 const resize=new ResizeObserver(()=>{if(!disposed&&!reaction){measureFit();draw();syncLoop()}});resize.observe(stage);
 const layoutChange=new MutationObserver(()=>{if(!disposed&&!reaction){measureFit();draw();syncLoop()}});layoutChange.observe(root,{attributes:true,attributeFilter:['style']});
 measureFit();draw();
 return {
  start(){field.dataset.gamePaused='true';measureFit();draw()},
  setBlocked(value){blocked=value;field.dataset.gamePaused=String(value||(!running&&!reaction));draw();syncLoop()},
  resume(){if(disposed||settled||running)return;running=true;field.dataset.gamePaused=String(blocked);draw();syncLoop()},
  pause(){running=false;stop();field.dataset.gamePaused='true';draw()},
  settings(){return [{type:'toggle',label:'Stationary answers',value:staticMode,disabled:media.matches,setValue:setStill,description:media.matches?'Enabled by your device’s reduced-motion setting.':'Show the answers without movement.'}]},
  react(id,result,done){
   const t=targets.find(x=>x.option.id===id);
   if(!t||still()||media.matches){awaitingFeedback=true;draw();done();return}
   const origin=position(t),w=t.b.offsetWidth,h=t.b.offsetHeight,style=getComputedStyle(t.b);
   const parts=['left','right'].map(side=>{
    const node=document.createElement('span');node.className='food-slice-half '+side;node.dataset.answer=id;node.textContent=t.b.textContent;
    node.style.width=w+'px';node.style.height=h+'px';node.style.fontSize=style.fontSize;if(!tf){node.style.background=t.b.style.background;node.style.borderRadius=t.b.style.borderRadius;}node.setAttribute('aria-hidden','true');stage.append(node);
    place(node,splitPosition(origin,side,0,tuning));return {node,side};
   });
   awaitingFeedback=true;reaction={origin,parts,age:0,done};draw();field.dataset.gamePaused=String(blocked);
   effects.play('slash',{x:origin.x,y:origin.y,angle:-90});syncLoop();
  },
  settle(result){settled=result==='correct';awaitingFeedback=false;effects.clear();if(reaction){reaction.parts.forEach(p=>p.node.remove());reaction=null}
   if(!settled){if(tf)round=0;else{round++;current=nextChoice()}elapsed=0}draw();field.dataset.gamePaused=String(blocked||!running);},
  configure(next){Object.assign(tuning,next);measureFit();draw();syncLoop()},
  destroy(){disposed=true;running=false;stop();resize.disconnect();layoutChange.disconnect();media.removeEventListener?.('change',motionChange);effects.destroy();field.remove();reaction=null}
 };
}
