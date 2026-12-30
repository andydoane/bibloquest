import {createEffects} from '../../effects/effects.mjs';
import {feedbackCenter} from '../../layout.mjs';
import {CONNECTION_ART,artworkImage,animatedLock} from './connection-art.mjs';

const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const center=r=>({x:(r.left+r.right)/2,y:(r.top+r.bottom)/2});
const lerp=(a,b,f)=>a+(b-a)*f;
const ease=f=>f*f*(3-2*f);
const fraction=(age,ms)=>clamp(age/ms,0,1);

// One native-pixel scale for every piece of each artwork set.
export function connectionSize(mode,screen,field,config={},count=3){
 const a=CONNECTION_ART[mode];
 const {rowHeight:rowMultiplier=2,rowSpacing=.43,toolStart=.85,artworkScale=1,contactTolerance=.18}=config;
 // Match the existing pill font/line-height/padding for a normal one-line
 // answer. A long label can still grow beyond the minimum rather than clip.
 const unit=Math.min(screen.height/100,screen.width*.025);
 const font=clamp(Math.min(3.2*unit,.041*screen.height),16,32);
 const normalHeight=Math.max(44,font*1.1+2*clamp(unit,5,12)+4);
 const rowHeight=normalHeight*rowMultiplier;
 // Plugs keep the previous socket size; keys scale to the double row.
 const h=(mode==='plug'?Math.max(24,Math.min(screen.height*.085,screen.width*.105,field.height*.125)):rowHeight)*artworkScale;
 const scale=h/a.targetHeight;
 const targetWidth=a.targetWidth*scale,toolWidth=a.toolWidth*scale,toolHeight=a.toolHeight*scale;
 const hitHeight=Math.max(44,toolHeight);
 // Extra vertical space in the dock lowers the tool; its bottom is still
 // above the safe area. Corner controls float outside the central dock.
 const dockSlack=Math.max(20,rowHeight*.30);
 const dockHeight=hitHeight+dockSlack;
 const bottomClearance=Math.max(8,screen.height*.025);
 const requestedGap=rowHeight*rowSpacing;
 // Keep a meaningful maneuvering corridor on short screens. Use scrolling
 // instead of shrinking the text or overlapping rows when space is limited.
 const available=(field.height-dockHeight-bottomClearance-count*Math.max(rowHeight,h)-18)/Math.max(1,count-1);
 // In particular, enlarged locks must not have overlapping tolerant
 // contact rectangles; keep at least a small genuine gap between them.
 const minimumGap=Math.max(rowHeight*.2,h*(1+2*contactTolerance)-Math.max(rowHeight,h)+rowHeight*.06);
 const gap=Math.max(minimumGap,Math.min(requestedGap,available));
 return {scale,targetWidth,targetHeight:h,toolWidth,toolHeight,rowHeight,gap,
  plateWidth:Math.max(44,mode==='plug'?targetWidth/.72:targetWidth,rowHeight*.82),columnGap:Math.max(8,rowHeight*.19),
  dockHeight,hitHeight,bottomClearance,dockOffset:dockSlack*toolStart};
}
// Tip contact, not the pointer or body. Ignore clipped rows and prefer the
// nearest target if inflated hit areas overlap.
export function connectionTarget(tip,targets,viewport,tolerance){
 let best=null,distance=Infinity;
 for(const t of targets){
  const r=t.rect,pad=r.height*tolerance,c=center(r);
  if(r.width<=0||r.height<=0||tip.x<viewport.left||tip.x>viewport.right||tip.y<viewport.top||tip.y>viewport.bottom)continue;
  if(tip.x<r.left-pad||tip.x>r.right+pad||tip.y<r.top-pad||tip.y>r.bottom+pad)continue;
  if(c.y<viewport.top||c.y>viewport.bottom)continue;
  const d=Math.hypot(c.x-tip.x,c.y-tip.y);
  if(d<distance){best=t.id;distance=d}
 }
 return best;
}
export function cordPath(anchor,end,curvature){
 const bend=Math.max(8,Math.abs(anchor.y-end.y)*curvature);
 return 'M '+anchor.x+' '+anchor.y+' C '+anchor.x+' '+(anchor.y-bend)+' '+end.x+' '+(end.y+bend)+' '+end.x+' '+end.y;
}
export function lockPose(age,result,config,reduced=false){
 if(reduced)return {travel:1,lift:result==='correct'?config.liftFraction:0,shake:0,done:age>=Math.min(350,config.holdMs)};
 if(age<config.moveMs)return {travel:ease(fraction(age,config.moveMs)),lift:0,shake:0,done:false};
 const t=age-config.moveMs;
 if(result==='correct')return {travel:1,lift:config.liftFraction*ease(fraction(t,config.liftMs)),shake:0,done:t>=config.liftMs+config.holdMs};
 if(t<config.shakeMs){const f=fraction(t,config.shakeMs);return {travel:1,lift:0,shake:config.shakeFraction*Math.sin(f*6*Math.PI)*Math.sin(f*Math.PI),done:false}}
 return {travel:1-ease(fraction(t-config.shakeMs,config.moveMs)),lift:0,shake:0,done:t>=config.shakeMs+config.moveMs};
}

export function createConnectionGame({root,animationRoot=root,options,answer,mode,config,preferences={}}){
 const plug=mode==='plug',art=CONNECTION_ART[mode],verb=plug?'Plug into':'Unlock';
 const node=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n};
 const svg=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
 const field=node('div','connection-game connection-'+mode),stage=node('div','connection-answers'),dock=node('div','connection-dock'),homeAnchor=node('span','connection-home');
 homeAnchor.setAttribute('aria-hidden','true');dock.append(homeAnchor);field.append(stage,dock);root.append(field);
 const layer=node('div','microgame-animation-layer connection-layer');animationRoot.append(layer);
 const cord=plug?svg('svg'):null,path=plug?svg('path'):null;
 if(cord){cord.setAttribute('class','connection-cord');cord.setAttribute('aria-hidden','true');path.setAttribute('fill','none');path.setAttribute('stroke','#ffa351');path.setAttribute('stroke-linecap','round');cord.append(path);layer.append(cord)}
 const tool=node('button','connection-tool');tool.type='button';tool.setAttribute('aria-label',plug?'Drag the plug to an outlet, or select an answer with the keyboard':'Drag the key to a lock, or select an answer with the keyboard');
 const toolArt=artworkImage(art.tool);tool.append(toolArt);layer.append(tool);
 // The tool is a pointer target, not a keyboard command: answer rows provide
 // native keyboard/assistive activation without requiring a drag.
 tool.tabIndex=-1;tool.setAttribute('aria-hidden','true');
 const large=plug?null:animatedLock();
 if(large){large.node.classList.add('connection-large-lock');large.node.setAttribute('aria-hidden','true');layer.append(large.node)}
 const media=matchMedia('(prefers-reduced-motion: reduce)'),effects=createEffects(layer);
 if(plug)layer.style.setProperty('--answer-burst-duration',config.burstMs+'ms');
 let running=false,blocked=false,disposed=false,settled=false,submitting=false,awaiting=false;
 let dragging=null,selected=null,reaction=null,raf=null,last=null,position=null,geometry=null;
 const colors=['orange','yellow','green','blue','purple'];
 const targets=options.map((option,i)=>{
  const b=node('button','connection-target'),plate=node('span','connection-plate'),icon=node('span','connection-socket'),visual=node('span','pill question-choice answer-action-art');
  b.type='button';b.dataset.answer=option.id;b.setAttribute('aria-label',verb+' '+option.label);
  const normal=artworkImage(art.target);icon.append(normal);
  const connected=plug?artworkImage(art.connected):null;
  if(connected){connected.style.visibility='hidden';icon.append(connected)}
  visual.dataset.color=colors[i%colors.length];visual.textContent=option.label;
  plate.append(icon);b.append(plate,visual);stage.append(b);
  const t={id:option.id,b,plate,icon,normal,connected,visual};
  b.addEventListener('click',e=>{if(e.detail===0||preferences.singleTap)submitTarget(t)});
  return t;
 });
 function available(){return running&&!blocked&&!disposed&&!settled&&!submitting&&!awaiting&&!reaction}
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){if(disposed||blocked||!reaction){stop();return}if(raf===null)raf=requestAnimationFrame(frame)}
 function releaseDrag(){
  const old=dragging;dragging=null;position=null;
  if(old){try{if(tool.hasPointerCapture(old.id))tool.releasePointerCapture(old.id)}catch{}}
 }
 function submitTarget(t){
  if(!available()||!t)return;
  selected=t;submitting=true;releaseDrag();
  // Host pauses synchronously before starting the reaction. Keep selection.
  if(!answer(t.id)){submitting=false;selected=null;draw()}
 }
 function draw(){
  if(disposed)return;
  const screen=layer.getBoundingClientRect(),fieldRect=field.getBoundingClientRect();
  geometry=connectionSize(mode,screen,fieldRect,config,targets.length);
  const {targetWidth,targetHeight,toolWidth,toolHeight,scale}=geometry;
  field.style.setProperty('--socket-width',targetWidth+'px');field.style.setProperty('--socket-height',targetHeight+'px');
  field.style.setProperty('--row-height',geometry.rowHeight+'px');
  field.style.setProperty('--row-gap',geometry.gap+'px');
  field.style.setProperty('--plate-width',geometry.plateWidth+'px');
  field.style.setProperty('--column-gap',geometry.columnGap+'px');
  field.style.setProperty('--dock-height',geometry.dockHeight+'px');
  field.style.setProperty('--dock-bottom-clearance',geometry.bottomClearance+'px');
  field.style.setProperty('--tool-hit-height',geometry.hitHeight+'px');
  field.style.setProperty('--dock-offset',geometry.dockOffset+'px');
  const home=center(homeAnchor.getBoundingClientRect());
  const pos=position??home;
  const connected=plug&&selected&&(reaction||awaiting);
  const burst=plug&&selected&&(reaction?.burst||awaiting&&reaction===null&&selected.result==='retry');
  for(const t of targets){
   const active=t===selected,hide=settled||active&&burst;
   t.b.disabled=!available();t.b.style.visibility=hide?'hidden':'';
   t.b.classList.toggle('connection-glow',Boolean(active&&connected&&!burst&&selected.result==='correct'&&(awaiting&&!reaction||reaction?.age>=config.connectedMs)));
   t.normal.style.visibility=hide||active&&(connected||(!plug&&(reaction||awaiting&&selected.result==='correct')))?'hidden':'';
   if(t.connected)t.connected.style.visibility=active&&connected&&!hide?'visible':'hidden';
  }
  const showTool=!settled&&!submitting&&!reaction&&(!awaiting||!plug&&selected?.result==='retry');
  tool.style.visibility=showTool?'visible':'hidden';tool.disabled=!available();
  tool.style.width=Math.max(44,toolWidth)+'px';tool.style.height=Math.max(44,toolHeight)+'px';
  toolArt.style.width=toolWidth+'px';toolArt.style.height=toolHeight+'px';
  tool.style.left=(pos.x-screen.left)+'px';tool.style.top=(pos.y-screen.top)+'px';
  if(cord){
   cord.style.visibility=showTool||connected&&!burst?'visible':'hidden';
   cord.setAttribute('viewBox','0 0 '+Math.max(1,screen.width)+' '+Math.max(1,screen.height));
   const end=connected?center(selected.icon.getBoundingClientRect()):{x:pos.x,y:pos.y+toolHeight/2-3*scale};
   path.setAttribute('stroke-width',String(config.cordWidth*scale));
   path.setAttribute('d',cordPath({x:screen.width/2,y:screen.height+config.cordWidth*scale},{x:end.x-screen.left,y:end.y-screen.top},config.cordCurve));
  }
  if(large){
   large.node.style.visibility=reaction&&selected?'visible':'hidden';
   if(reaction&&selected){
    const pose=lockPose(reaction.age,reaction.result,config,media.matches),origin=center(selected.icon.getBoundingClientRect()),dest=feedbackCenter(screen,null,'challenge');
    const h=lerp(targetHeight,dest.diameter*config.enlargedScale,pose.travel);
    large.node.style.width=h*art.targetWidth/art.targetHeight+'px';large.node.style.height=h+'px';
    large.node.style.left=lerp(origin.x-screen.left,dest.x,pose.travel)+'px';
    large.node.style.top=lerp(origin.y-screen.top,dest.y,pose.travel)+'px';
    large.moveShackle(pose.lift,pose.shake);
   }
  }
  layer.dataset.gamePaused=String(blocked||!running&&!reaction);
 }
 tool.addEventListener('pointerdown',e=>{
  if(!available()||dragging||e.button!==0||!e.isPrimary)return;
  e.preventDefault();const p=center(tool.getBoundingClientRect());
  dragging={id:e.pointerId,dx:p.x-e.clientX,dy:p.y-e.clientY};position=p;
  try{tool.setPointerCapture(e.pointerId)}catch{}
 });
 function move(e){
  if(!dragging||dragging.id!==e.pointerId||!available())return;
  e.preventDefault();position={x:e.clientX+dragging.dx,y:e.clientY+dragging.dy};draw();
  const tip={x:position.x,y:position.y-geometry.toolHeight/2};
  const id=connectionTarget(tip,targets.map(t=>({id:t.id,rect:t.icon.getBoundingClientRect()})),stage.getBoundingClientRect(),config.contactTolerance);
  if(id!==null)submitTarget(targets.find(t=>t.id===id));
 }
 tool.addEventListener('pointermove',move);
 tool.addEventListener('pointerup',e=>{if(dragging?.id!==e.pointerId)return;move(e);if(dragging){releaseDrag();draw()}});
 for(const type of ['pointercancel','lostpointercapture'])tool.addEventListener(type,e=>{if(dragging?.id===e.pointerId){releaseDrag();draw()}});
 function finishReaction(){
  const done=reaction?.done;if(!done)return;
  reaction=null;awaiting=true;effects.clear();draw();stop();done();
 }
 function frame(ts){
  raf=null;if(disposed||blocked||!reaction)return;
  const dt=last===null?0:clamp(ts-last,0,50);last=ts;reaction.age+=dt;
  if(plug){
   const wrong=reaction.result==='retry';
   if(wrong&&reaction.age>=config.connectedMs&&!reaction.burst){
    reaction.burst=true;
    const a=selected.visual.getBoundingClientRect(),b=layer.getBoundingClientRect(),c=center(a);
    effects.play('burst',{variant:'answer',x:(c.x-b.left)/Math.max(1,b.width),y:(c.y-b.top)/Math.max(1,b.height),geometry:{width:a.width,height:a.height,color:getComputedStyle(selected.visual).backgroundColor}});
   }
   draw();
   if(reaction.age>=config.connectedMs+(wrong?config.burstMs:config.glowMs)){finishReaction();return}
  }else{
   draw();if(lockPose(reaction.age,reaction.result,config,media.matches).done){finishReaction();return}
  }
  sync();
 }
 const observer=new ResizeObserver(()=>{if(dragging)releaseDrag();draw()});observer.observe(field);observer.observe(animationRoot);
 stage.addEventListener('scroll',draw,{passive:true});
 const motionChange=()=>{draw()};media.addEventListener?.('change',motionChange);
 draw();
 return {
  start(){draw()},
  resume(){if(disposed||settled)return;running=true;draw();sync()},
  pause(){running=false;releaseDrag();draw();sync()},
  setBlocked(value){blocked=value;if(value)releaseDrag();draw();sync()},
  settings(){return [{type:'toggle',label:'Single tap answers',value:preferences.singleTap===true,setValue:value=>{preferences.singleTap=value;releaseDrag();draw()},description:'Tap an answer instead of dragging. Keyboard activation also answers directly.'}]},
  react(id,result,done){
   if(disposed)return;
   selected=targets.find(t=>t.id===id);submitting=false;
   if(!selected){done();return}
   selected.result=result;reaction={age:0,result,done,burst:false};draw();sync();
  },
  settle(result){settled=result==='correct';awaiting=false;reaction=null;selected=null;effects.clear();draw();stop()},
  destroy(){disposed=true;running=false;releaseDrag();stop();observer.disconnect();media.removeEventListener?.('change',motionChange);effects.destroy();field.remove();layer.remove();reaction=null}
 };
}
