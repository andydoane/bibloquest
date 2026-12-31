import {el} from '../../ui-shell.mjs';
import {COLORS} from '../../layout.mjs';
import {createEffects} from '../../effects/effects.mjs';
import {artworkImage} from './connection-art.mjs';
import {balloonArtwork,flameArtwork} from './elimination-art.mjs';
import {createElimination} from './delivery-geometry.mjs';
import {eliminationLayout,balloonPose,eliminationZone,eliminationTarget,toolContact,center,ease,clamp01} from './elimination-geometry.mjs';

const colors=['orange','yellow','green','blue','purple'];
export function createEliminationGame({root,animationRoot=root,options,answer,mode,config,preferences={},controls={}}){
 const poke=mode==='poke',motion=matchMedia('(prefers-reduced-motion: reduce)');
 const field=el('div','elimination-game elimination-'+mode),stage=el('div','elimination-answers'),dock=el('div','elimination-dock');
 const home=el('span','elimination-home');dock.append(home);field.append(stage,dock);root.append(field);
 const layer=el('div','microgame-animation-layer elimination-layer');animationRoot.append(layer);
 const tool=el('button','elimination-tool');tool.type='button';tool.tabIndex=-1;tool.setAttribute('aria-hidden','true');
 const stick=artworkImage(poke?'thumbtack.png':'matchstick-no-tip.png'),flame=poke?null:flameArtwork();
 stick.className='elimination-stick';tool.append(stick);if(flame)tool.append(flame);
 layer.append(tool);
 const edge=poke?null:el('span','elimination-burn-edge');if(edge){edge.hidden=true;layer.append(edge)}
 const effects=createEffects(layer),elimination=createElimination(options.map(o=>o.id));
 let flamePaused=null;
 let running=false,blocked=false,disposed=false,settled=false,awaiting=false,dragging=null,position=null,returning=null,reaction=null,raf=null,last=null,age=0,geometry=null;
 const targets=options.map((o,i)=>{
  const button=el('button','elimination-row'),visual=el('span','elimination-visual'),plate=el('span','elimination-plate'),slot=el('span','elimination-target-slot'),moving=el('span','elimination-target-art');
  const name=colors[i%colors.length],color=COLORS[name];
  const label=el('span','pill elimination-label',o.label);label.dataset.color=name;
  const artwork=poke?balloonArtwork(color):el('span','elimination-ignition');
  moving.append(artwork);slot.append(moving);plate.append(slot);visual.append(plate,label);button.append(visual);stage.append(button);
  button.type='button';button.dataset.answer=o.id;button.setAttribute('aria-label',(poke?'Pop ':'Burn ')+o.label);
  const marker=controls.playground?el('span','elimination-contact-zone'):null;if(marker){marker.hidden=true;moving.append(marker)}
  const t={id:o.id,i,button,visual,slot,moving,marker,label,color};
  button.addEventListener('click',e=>{if(!dragging&&(e.detail===0||preferences.singleTap))eliminate(t)});
  return t;
 });
 function available(){return running&&!blocked&&!disposed&&!settled&&!awaiting&&!reaction&&!returning}
 function setFlamePaused(paused){if(!flame||flamePaused===paused)return;flamePaused=paused;if(paused)flame.pauseAnimations?.();else flame.unpauseAnimations?.()}
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){
  const active=!disposed&&!blocked&&(reaction||running&&(returning||poke&&!motion.matches));
  if(!active){stop();return}if(raf===null)raf=requestAnimationFrame(frame);
 }
 function release(){
  const old=dragging;dragging=null;if(old)try{if(tool.hasPointerCapture(old.id))tool.releasePointerCapture(old.id)}catch{}
 }
 function cancelDrag(){release();if(!reaction)position=null;returning=null}
 function layout(){
  const screen=layer.getBoundingClientRect(),f=field.getBoundingClientRect();
  geometry=eliminationLayout(mode,screen,f,config,targets.length);
  for(const [key,val] of Object.entries({row:geometry.row,gap:geometry.gap,plate:geometry.plateW,targetW:geometry.targetW,targetH:geometry.targetH,dock:geometry.dockH,clearance:geometry.clearance,toolH:geometry.toolH}))field.style.setProperty('--elim-'+key,val+'px');
  tool.style.width=Math.max(44,geometry.toolW)+'px';tool.style.height=Math.max(44,geometry.toolH)+'px';
  stick.style.width=(poke?geometry.toolW:geometry.stickH*99/740)+'px';stick.style.height=geometry.stickH+'px';stick.style.bottom=((Math.max(44,geometry.toolH)-geometry.toolH)/2)+'px';
  if(flame){flame.style.width=geometry.flameH+'px';flame.style.height=geometry.flameH+'px';flame.style.top=((Math.max(44,geometry.toolH)-geometry.toolH)/2)+'px'}
  layer.style.setProperty('--answer-burst-duration',(poke?config.popMs:400)+'ms');
 }
 function draw(){
  if(disposed)return;
  const screen=layer.getBoundingClientRect(),p=position??center(home.getBoundingClientRect());
  tool.style.left=(p.x-screen.left)+'px';tool.style.top=(p.y-screen.top)+'px';
  tool.style.visibility=settled||awaiting&&!reaction?'hidden':'';
  tool.disabled=!available();
  field.dataset.gamePaused=String(blocked||!running&&!reaction);layer.dataset.gamePaused=field.dataset.gamePaused;
  setFlamePaused(blocked||motion.matches||!running&&!reaction||settled||awaiting&&!reaction);
  for(const t of targets){
   const live=elimination.has(t.id),burning=!poke&&reaction?.target===t;
   t.button.disabled=!available()||!elimination.canEliminate(t.id);
   t.button.style.visibility=settled||!live&&!burning?'hidden':'';
   const pose=poke?balloonPose(age,t.i,config,motion.matches):{dx:0,dy:0,angle:0};
   t.pose=pose;
   const r=t.slot.getBoundingClientRect();
   t.moving.style.transform='translate('+pose.dx*r.width+'px,'+pose.dy*r.height+'px) rotate('+pose.angle+'deg)';
   if(t.marker){
    const z=eliminationZone(r,{dx:0,dy:0,angle:0},config,poke);
    t.marker.style.width=2*z.rx+'px';t.marker.style.height=2*z.ry+'px';t.marker.style.left=(z.x-r.left-z.rx)+'px';t.marker.style.top=(z.y-r.top-z.ry)+'px';
    t.marker.hidden=!config.showZone||!live;
   }
  }
 }
 function emitAnswerBurst(t){
  const r=t.visual.getBoundingClientRect(),b=layer.getBoundingClientRect(),c=center(r);
  effects.play('burst',{variant:'answer',x:(c.x-b.left)/Math.max(1,b.width),y:(c.y-b.top)/Math.max(1,b.height),geometry:{width:r.width,height:r.height,color:t.color},count:config.particles});
 }
 function eliminate(t){
  if(!available()||!t||!elimination.canEliminate(t.id))return;
  release();const from=position??center(home.getBoundingClientRect());elimination.eliminate(t.id);
  reaction={target:t,age:0,from,duration:motion.matches?0:poke?config.popMs:config.burnMs,returnMs:motion.matches?0:config.returnMs,emitted:0,done:null};
  const survivor=elimination.survivor;
  // Final survivor is persisted by the host before the visual reaction starts.
  if(survivor!==null){if(!answer(survivor)){elimination.reset();reaction=null;position=null;draw();sync()}return}
  beginReaction();
 }
 function beginReaction(){
  if(poke&&!motion.matches)emitAnswerBurst(reaction.target);
  draw();
  if(!reaction.duration&&!reaction.returnMs&&!blocked)finishReaction();else sync();
 }
 function finishReaction(){
  const r=reaction;if(!r)return;
  r.target.visual.style.clipPath='';reaction=null;position=null;
  if(edge)edge.hidden=true;effects.clear();if(r.done)awaiting=true;draw();sync();r.done?.();
 }
 function burnFrame(r,f){
  const rect=r.target.visual.getBoundingClientRect(),b=layer.getBoundingClientRect(),x=rect.left+rect.width*f;
  r.target.visual.style.clipPath='inset(0 0 0 '+(f*100)+'%)';
  const viewport=stage.getBoundingClientRect(),top=Math.max(rect.top,viewport.top),bottom=Math.min(rect.bottom,viewport.bottom);
  edge.hidden=f>=1||bottom<=top;
  edge.style.left=(x-b.left)+'px';edge.style.top=(top-b.top)+'px';edge.style.height=Math.max(0,bottom-top)+'px';
  const count=Math.floor(f*config.particles)-r.emitted;
  if(count>0&&!edge.hidden){
   effects.play('burst',{variant:'ember',x:(x-b.left)/Math.max(1,b.width),y:((top+bottom)/2-b.top)/Math.max(1,b.height),count:Math.min(count,config.particles),geometry:{width:rect.width,height:rect.height,color:'#ffa351',emberStart:r.emitted}});
   r.emitted+=count;
  }
 }
 function frame(ts){
  raf=null;if(disposed||blocked)return;
  const dt=last===null?0:Math.min(50,ts-last);last=ts;
  if(running&&!motion.matches)age+=dt;
  if(reaction){
   const r=reaction;r.age+=dt;
   const f=r.duration?clamp01(r.age/r.duration):1,t=r.returnMs?ease(r.age/r.returnMs):1,h=center(home.getBoundingClientRect());
   position={x:r.from.x+(h.x-r.from.x)*t,y:r.from.y+(h.y-r.from.y)*t};
   if(!poke){if(motion.matches){r.target.visual.style.clipPath='inset(0 0 0 100%)';edge.hidden=true}else burnFrame(r,f)}
   if(r.age>=Math.max(r.duration,r.returnMs)||motion.matches){finishReaction();return}
  }else if(returning){
   returning.age+=dt;const t=motion.matches?1:ease(returning.age/Math.max(1,config.returnMs)),h=center(home.getBoundingClientRect());
   position={x:returning.from.x+(h.x-returning.from.x)*t,y:returning.from.y+(h.y-returning.from.y)*t};if(t===1){returning=null;position=null}
  }
  draw();if(dragging?.moved)checkContact();sync();
 }
 function checkContact(){
  if(!dragging?.moved||!available())return;
  const tip=toolContact(position,geometry,poke);
  const id=eliminationTarget(tip,targets.filter(t=>elimination.canEliminate(t.id)).map(t=>({id:t.id,zone:eliminationZone(t.slot.getBoundingClientRect(),t.pose,config,poke)})),stage.getBoundingClientRect());
  if(id!==null)eliminate(targets.find(t=>t.id===id));
 }
 tool.addEventListener('pointerdown',e=>{
  if(!available()||dragging||e.button!==0||!e.isPrimary)return;
  e.preventDefault();const anchor=poke?.79:.82;
  // Hold the base, leaving the sharp tip / flame visible above the finger.
  const dy=(.5-anchor)*geometry.toolH;
  dragging={id:e.pointerId,dx:0,dy,x:e.clientX,y:e.clientY,moved:false};
  position={x:e.clientX,y:e.clientY+dy};draw();try{tool.setPointerCapture(e.pointerId)}catch{}
 });
 tool.addEventListener('pointermove',e=>{
  if(!dragging||dragging.id!==e.pointerId||!available())return;
  e.preventDefault();dragging.moved||=Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)>5;
  position={x:e.clientX+dragging.dx,y:e.clientY+dragging.dy};draw();checkContact();
 });
 function miss(e){
  if(dragging?.id!==e.pointerId)return;
  release();
  if(motion.matches||!config.returnMs){position=null;draw();return}
  returning={from:position,age:0};draw();sync();
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])tool.addEventListener(type,miss);
 const resize=new ResizeObserver(()=>{cancelDrag();layout();draw();sync()});resize.observe(field);resize.observe(animationRoot);
 stage.addEventListener('scroll',()=>{draw();checkContact()},{passive:true});
 const motionChange=()=>{cancelDrag();if(motion.matches){effects.clear();if(reaction&&!blocked)finishReaction()}draw();sync()};motion.addEventListener?.('change',motionChange);
 layout();draw();
 return {
  start(){layout();draw()},
  resume(){if(disposed||settled)return;running=true;draw();sync()},
  pause(){running=false;cancelDrag();draw();sync()},
  setBlocked(value){blocked=value;if(value)cancelDrag();draw();sync()},
  configure(next){cancelDrag();Object.assign(config,next);layout();draw();sync()},
  settings(){return [{type:'toggle',label:'Single tap answers',value:preferences.singleTap===true,setValue:value=>{preferences.singleTap=value;cancelDrag();draw();sync()},description:'Tap an answer to eliminate it. Keyboard activation works the same way.'}]},
  react(id,result,done){if(!reaction){done();return}reaction.done=done;beginReaction()},
  settle(result){settled=result==='correct';awaiting=false;reaction=null;elimination.reset();cancelDrag();effects.clear();for(const t of targets)t.visual.style.clipPath='';if(edge)edge.hidden=true;draw();sync()},
  destroy(){disposed=true;running=false;cancelDrag();stop();resize.disconnect();motion.removeEventListener?.('change',motionChange);setFlamePaused(true);effects.destroy();field.remove();layer.remove();reaction=null}
 };
}
