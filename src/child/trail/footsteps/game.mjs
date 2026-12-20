import {el,img,button} from '../../ui-shell.mjs';
import {createEffects} from '../../effects/effects.mjs';
import {nextFoot,formatTrailTime} from '../host.mjs';
import {arcadeButton,progressBar} from '../controls.mjs';
export function createFootsteps({root,initial,total,firstFoot,elapsedMs,step,continueTrail,makeActionSlot,distance=.076,speed=160,destination='checkmark'}){
 const field=el('div','footsteps-game'),world=el('div','footsteps-world');field.append(world);root.append(field);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let count=initial,disposed=false,paused=false,single=false,arrived=initial===total,arrivalTimer=null;
 const asset=(name,cls='')=>img('trail-games/'+name+'.png',cls);
 function place(node,x,y){node.style.left=x*100+'%';node.style.top=y*100+'%';world.append(node);return node}
 // Full 200%-height strips, 0.6% overlap. All translate with the same distance.
 for(let tile=-Math.ceil((total*distance+1)/1.994);tile<=0;tile++)for(const side of ['left','right']){
  const border=asset('border-'+side,'footsteps-border '+side);border.style.top=tile*199.4+'%';world.append(border);
 }
 // Deterministic scenery, separate from footprints and fixed dirt background.
 for(let i=0;i<Math.ceil((total*distance+1.3)/.11);i++){
  const y=1.05-i*.11,x=.20+((i*37)%61)/100;
  const rock=i%3!==0,node=asset((rock?'rocks-'+(i%6+1):'dirt-'+(i%4+1)),'footsteps-scenery '+(rock?'rock':'dirt'));
  place(node,x,y);
 }
 const goal=place(el('div','footsteps-goal'),.5,.43-total*distance);
 const keyDestination=destination==='key';
 const goalArt=keyDestination?img('activities/key.png','footsteps-goal-art'):destination==='chest'?img('activities/treasure.png','footsteps-goal-art','Treasure destination'):img('trails/progress-checkmark.png','footsteps-goal-art','Trail destination');goal.append(goalArt);
 // A separate fixed hit target sits exactly over the arrived world sprite.
 // The world itself stays noninteractive during the walk.
 const keyButton=button('',()=>continueTrail(),'footsteps-goal footsteps-key');keyButton.setAttribute('aria-label','Collect key');
 keyButton.append(img('activities/key.png','footsteps-goal-art'));field.append(keyButton);
 const time=el('div','footsteps-time');time.setAttribute('role','status');time.hidden=true;field.append(time);
 function showTime(){time.textContent=formatTrailTime(elapsedMs);time.hidden=false}
 function print(n){const side=nextFoot(n-1,firstFoot??'left');return place(asset('footprint-'+side,'footsteps-print'),side==='left'?.41:.59,.66-n*distance)}
 for(let n=1;n<=initial;n++)print(n);
 const meter=progressBar(total);field.append(meter.node);
 const left=arcadeButton('L','Left step',()=>step('left')),right=arcadeButton('R','Right step',()=>step('right')),one=arcadeButton('','Take next step',()=>step('either'));
 left.classList.add('footsteps-left');right.classList.add('footsteps-right');one.classList.add('footsteps-single');
 const slot=makeActionSlot();field.append(left,right,one);root.append(slot.node);
 const effects=createEffects(field),dirtEffects=createEffects(world);
 function motion(){if(reduced.matches)dirtEffects.clear();world.style.transitionDuration=reduced.matches?'0ms':speed+'ms'}
 function transform(){world.style.transform='translateY('+count*distance*100+'%)';meter.update(count)}
 function controls(){
  left.hidden=right.hidden=single||arrived;one.hidden=!single||arrived;slot.update(arrived&&!keyDestination?'Continue':null,continueTrail);keyButton.hidden=!arrived||!keyDestination;goal.hidden=arrived&&keyDestination;
  left.disabled=right.disabled=one.disabled=keyButton.disabled=paused||disposed;slot.setBusy(paused||disposed);
  left.dataset.expected=String((count===0||nextFoot(count,firstFoot??'left')==='left'));right.dataset.expected=String((count===0||nextFoot(count,firstFoot??'left')==='right'));
 }
 function complete(){
  if(disposed||arrived||paused)return;
  arrived=true;arrivalTimer=null;controls();effects.play('burst',{x:.5,y:.43});if(!keyDestination)effects.animate(goalArt,'pop');showTime();
 }
 function schedule(){if(arrivalTimer!==null)clearTimeout(arrivalTimer);arrivalTimer=null;if(count===total&&!arrived&&!paused)arrivalTimer=setTimeout(complete,reduced.matches?0:speed+30)}
 function key(e){
  if(e.repeat||paused||disposed||e.target.closest('dialog'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?'left':'right')}
 }
 root.addEventListener('keydown',key);reduced.addEventListener?.('change',motion);transform();controls();if(arrived)showTime();
 return {start(){motion()},update(n,timing){if(disposed||n<=count)return;count=n;firstFoot=timing.firstFoot;elapsedMs=timing.elapsedMs;const footprint=print(n);dirtEffects.play('burst',{variant:'dirt',anchor:footprint});transform();schedule()},
  setPaused(value){paused=value;if(value)dirtEffects.clear();field.dataset.gamePaused=String(value);controls();schedule()},
  settings(){return [{type:'toggle',label:'Single walking button',value:single,description:'Take one step with each tap.',setValue:v=>{single=!!v;controls()}}]},
  destroy(){disposed=true;if(arrivalTimer!==null)clearTimeout(arrivalTimer);root.removeEventListener('keydown',key);reduced.removeEventListener?.('change',motion);effects.destroy();dirtEffects.destroy();slot.node.remove();field.remove()}};
}
