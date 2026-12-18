import {el,img,button} from '../ui-shell.mjs';
import {createEffects} from '../effects/effects.mjs';
import {KEY_ALIGNMENT,keyPath,swoopPoints,UNLOCK_TIMING} from './geometry.mjs';

// A single-use, scoped presentation. Award persistence is the caller's
// responsibility; the view never writes journey storage or awards on a timer.
export function createTreasureView({root,ui,storyId,treasure,earned=false,onAward,onFinish}){
 const scene=el('div','treasure-discovery-scene'),effects=createEffects(scene);
 const back=img('activities/treasure-back.png','discovery-chest-back','Treasure chest');
 const front=img('activities/treasure-top.png','discovery-chest-front');
 for(const layer of [back,front]){layer.width=1066;layer.height=853}
 const key=button('',unlock,'discovery-key');key.setAttribute('aria-label','Unlock treasure chest');key.append(img('activities/key.png','discovery-key-art'));
 scene.style.setProperty('--key-ratio',KEY_ALIGNMENT.width);
 // Both chest layers have identical geometry; the key sits between them.
 scene.append(back,key,front);root.append(scene);
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),pauses=new Set(),animations=new Set();
 let disposed=false,phase=earned?'earned':'waiting',revealed=false,motionBounds=null;
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
  if(phase!=='unlocking'||!motionBounds)return;const bounds=scene.getBoundingClientRect();
  if(Math.abs(bounds.width-motionBounds.width)>1||Math.abs(bounds.height-motionBounds.height)>1)settle();
 }):null;resize?.observe(scene);
 function animate(node,frames,options){
  if(disposed||motion.matches||!node.animate)return Promise.resolve();
  const animation=node.animate(frames,options);animations.add(animation);
  if(pauses.size)animation.pause();
  return animation.finished.catch(()=>{}).then(()=>{animations.delete(animation);animation.cancel()});
 }
 function showPrize(){
  if(disposed||revealed)return;
  revealed=true;phase='revealed';back.remove();front.remove();key.remove();
  const prize=el('div','discovery-prize'),rays=el('div','discovery-rays'),squircle=el('div','discovery-squircle');
  rays.setAttribute('aria-hidden','true');squircle.append(img('treasures/'+storyId+'.png','treasure-art',treasure.name));
  prize.append(rays,squircle);const heading=el('h1','discovery-heading');
  heading.append(el('span','discovery-earned',"You've earned"),el('strong','discovery-name',treasure.name.toUpperCase()+'!'));
  heading.setAttribute('role','status');prize.append(heading);
  const next=ui.footer('Continue',()=>{if(!disposed&&!pauses.size&&phase==='revealed'){phase='done';onFinish()}},true);next.classList.add('discovery-continue');next.disabled=pauses.size>0;
  scene.append(prize,next);
  if(!earned&&!motion.matches)effects.animate(squircle.firstElementChild,'pop');
 }
 function poof(){
  if(disposed||revealed)return;
  effects.play('poof',{x:.5,y:.43});effects.play('firework',{x:.5,y:.43});showPrize();
 }
 function positioned(point,rotation=0){
  return {left:point.x+'px',top:point.y+'px',transform:'translate(-50%, -50%) rotate('+rotation+'deg)'};
 }
 async function unlock(){
  if(disposed||phase!=='waiting'||pauses.size)return;
  phase='unlocking';key.disabled=true;key.classList.add('inserting');
  if(onAward()===false){phase='waiting';key.disabled=false;key.classList.remove('inserting');return}
  if(motion.matches||!key.animate){showPrize();return}
  motionBounds=scene.getBoundingClientRect();
  const path=keyPath(motionBounds,back.getBoundingClientRect(),key.getBoundingClientRect());
  // Keep key art horizontal during the final straight insertion.
  const place=point=>{key.style.left=point.x+'px';key.style.top=point.y+'px'};
  const {approach,inserted}=path;
  place(approach);
  await animate(key,swoopPoints(path).map(point=>({...positioned(point,point.rotation),offset:point.offset})),{duration:UNLOCK_TIMING.swoop,easing:'ease-in-out'});
  if(disposed||revealed)return;
  place(inserted);await animate(key,[positioned(approach),positioned(inserted)],{duration:UNLOCK_TIMING.insert,easing:'ease-in-out'});
  if(disposed||revealed)return;
  // The key is fully aligned before the shared celebration effects.
  poof();
 }
 function settle(){if(disposed||revealed)return;for(const a of animations)a.cancel();showPrize()}
 function reduce(){if(motion.matches&&phase==='unlocking')settle()}
 motion.addEventListener?.('change',reduce);
 if(earned)showPrize();
 return {setPaused(reason,value){
  if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);
  scene.dataset.gamePaused=String(pauses.size>0);key.disabled=phase!=='waiting'||pauses.size>0;
  const next=scene.querySelector('.discovery-continue');if(next)next.disabled=pauses.size>0;
  for(const a of animations){if(pauses.size)a.pause();else if(a.playState==='paused')a.play()}
 },destroy(){disposed=true;resize?.disconnect();motion.removeEventListener?.('change',reduce);for(const a of animations)a.cancel();animations.clear();effects.destroy();scene.remove()}};
}
