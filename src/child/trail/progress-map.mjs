import {el,img,icon} from '../ui-shell.mjs';
import {TRAILS} from '../layout.mjs';
import {TRAIL_DOTS} from './coordinates.mjs';
import {createEffects,emitBurst} from '../effects/effects.mjs';
export function mapScene(variant,segments=TRAIL_DOTS[variant],points=TRAILS[variant].points){
 const t=TRAILS[variant],scene=el('div','trail-scene');scene.style.setProperty('--ratio',t.ratio);scene.style.setProperty('--marker-width',t.markerWidth+'%');scene.style.setProperty('--chest-width',t.chestWidth+'%');
 scene.append(img('trails/'+t.file,'trail-image','Countryside trail'));
 function at(node,[x,y]){node.style.left=x*100+'%';node.style.top=y*100+'%';scene.append(node);return node}
 const dots=segments.map(segment=>segment.map(point=>at(el('span','trail-dot'),point)));
 const markers=points.map((point,i)=>at(el('div','trail-marker'+(i===5?' chest':'')),point));
 function marker(i,complete){
  const m=markers[i];m.replaceChildren();m.setAttribute('aria-label',i===5?'Treasure destination':'Day '+(i+1)+(complete?' complete':' incomplete'));
  if(i===5){m.append(icon('treasure'));if(complete)m.classList.add('reached');else m.classList.remove('reached')}
  else{m.append(img('trails/progress-'+(complete?'checkmark':'number')+'.png'));if(!complete)m.append(el('span','marker-number',String(i+1)))}
 }
 return {scene,dots,markers,marker};
}
export function createProgressMap({variant,previous,reached,animate=false,onDone=()=>{},segments=TRAIL_DOTS[variant],points=TRAILS[variant].points}){
 const {scene,dots,markers,marker}=mapScene(variant,segments,points);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const shouldAnimate=animate&&!motion.matches&&reached>previous;
 let disposed=false,paused=false,timer=null,index=0,finished=false,started=false;
 const effects=createEffects(scene),reasons=new Set();
 const currentSegment=reached-1;
 dots.forEach((group,i)=>group.forEach(d=>{d.hidden=shouldAnimate||i!==currentSegment}));
 markers.forEach((_,i)=>marker(i,i<(shouldAnimate?previous:reached)));
 const queue=shouldAnimate?(dots[currentSegment]??[]):[];
 function finish(){
  if(disposed||finished)return;finished=true;dots.forEach((group,i)=>group.forEach(d=>{d.hidden=i!==currentSegment}));
  markers.forEach((_,i)=>marker(i,i<reached));
  if(shouldAnimate&&!motion.matches&&reached>0){const m=markers[reached-1];emitBurst(m);effects.animate(m.firstElementChild,'pop')}
  onDone();
 }
 function tick(){
  timer=null;if(disposed||paused)return;
  if(index<queue.length){queue[index++].hidden=false;timer=setTimeout(tick,115)}
  else finish();
 }
 return {scene,start(){if(disposed||started)return;started=true;if(!shouldAnimate){finish();return}if(!paused)timer=setTimeout(tick,250)},setPaused(reason,value){
  if(disposed||finished)return; // use reason aggregation below
  if(value)reasons.add(reason);else reasons.delete(reason);paused=reasons.size>0;
  if(timer!==null)clearTimeout(timer);timer=null;if(!paused&&started)timer=setTimeout(tick,115);
 },destroy(){disposed=true;if(timer!==null)clearTimeout(timer);effects.destroy();scene.remove()}};
}
