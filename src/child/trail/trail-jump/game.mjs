import {el,img,button} from '../../ui-shell.mjs';
import {createEffects} from '../../effects/effects.mjs';
import {progressBar} from '../controls.mjs';
import {createJumpEngine} from './engine.mjs';
import {jumpConfig} from './config.mjs';

export function createTrailJump({root,initial,total,report,continueTrail,makeActionSlot,destination='checkmark',config={},showOverlay=true,debug=false,
 requestFrame=fn=>requestAnimationFrame(fn),cancelFrame=id=>cancelAnimationFrame(id)}){
 const c=jumpConfig({...config,goalMs:total});
 const field=el('div','trail-jump-game'),world=el('div','trail-jump-world');
 field.append(world);root.append(field);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const asset=(name,cls)=>img('trail-games/'+name+'.png',cls);
 const place=(node,x,y)=>{node.style.left=x*100+'%';node.style.top=y*100+'%';return node};
 const scenery=[];
 for(let i=0;i<Math.ceil(2/c.scenerySpacing);i++){
  const rock=i%3!==0,node=asset((rock?'rocks-'+(i%6+1):'dirt-'+(i%4+1)),'footsteps-scenery '+(rock?'rock':'dirt'));
  scenery.push(node);world.append(node);
 }
 const pitLayer=el('div','trail-jump-pits');world.append(pitLayer);
 const borders=[];
 for(let i=0;i<2;i++)for(const side of ['left','right']){
  const node=asset('border-'+side,'footsteps-border '+side);world.append(node);borders.push({node,tile:i});
 }
 const shoes=[0,1].map(i=>{
  const node=el('div','trail-jump-shoe');node.style.height=c.shoeHeight*100+'%';
  node.append(asset(c.shoe,i===0?'trail-jump-left':'trail-jump-right'));world.append(node);return node;
 });
 const ground=el('div','trail-jump-debug');ground.style.top=(c.playerY-c.contactHalfHeight)*100+'%';ground.style.height=c.contactHalfHeight*200+'%';ground.hidden=!debug;world.append(ground);
 const tap=button('',()=>{},'trail-jump-input');tap.setAttribute('aria-label','Jump over the pit');field.append(tap);
 const overlay=el('div','trail-jump-overlay','Tap to Jump');field.append(overlay);
 const meter=progressBar(total,{label:'Trail Jump progress',describe:n=>Math.floor(n/1000)+' of '+total/1000+' seconds'});field.append(meter.node);
 const key=destination==='key',goal=button('',()=>continueTrail(),'footsteps-goal footsteps-key trail-jump-goal');
 goal.setAttribute('aria-label',key?'Collect key':'Trail destination');
 const art=img(key?'activities/key.png':destination==='chest'?'activities/treasure.png':'trails/progress-checkmark.png','footsteps-goal-art');
 goal.append(art);field.append(goal);goal.hidden=true;goal.disabled=true;
 const slot=makeActionSlot();root.append(slot.node);
 const effects=createEffects(world),celebration=createEffects(field),lands=[];
 const engine=createJumpEngine({initial,config:c,onLand:(kind,side)=>lands.push({kind,side})});
 let paused=false,disposed=false,started=false,frame=null,last=null,overlayDismissed=!showOverlay,arrived=false;
 const pitNodes=new Map();
 function render(s){
  const tile=s.distance%c.borderTileHeight;
  for(const {node,tile:i} of borders)node.style.top=(tile-i*c.borderTileHeight)*100+'%';
  scenery.forEach((node,i)=>place(node,.20+((i*37)%61)/100,((i*c.scenerySpacing+s.distance)%2)-.5));
  for(const [id,node] of pitNodes)if(!s.pits.some(p=>p.id===id)){node.remove();pitNodes.delete(id)}
  for(const p of s.pits){
   let node=pitNodes.get(p.id);
   if(!node){
    node=el('div','trail-jump-pit');node.append(asset(p.art,'trail-jump-pit-art'));
    node.style.width=c.pitWidth*100+'%';node.style.height=c.pitHeight*100+'%';node.style.minWidth=c.pitHeight*1500/719*100+'cqh';
    if(debug){const hit=el('span','trail-jump-hit');hit.style.inset=(c.collisionInset/c.pitHeight*100)+'% 0';node.append(hit)}
    pitLayer.append(node);pitNodes.set(p.id,node);
   }
   place(node,.5,p.y);
  }
  shoes.forEach((node,i)=>{
   const p=s.shoes[i];
   place(node,.5+(i===0?-1:1)*c.shoeSpacing/2,p.y);
   node.style.transform='translate(-50%,-50%) scale('+((reduced.matches&&s.phase!=='fall')?1:p.scale)+')';
   node.hidden=!s.visible;
  });
  for(const land of lands.splice(0)){
   if(land.kind==='jump'){for(let i=0;i<c.landingBursts;i++)effects.play('burst',{variant:'dirt',anchor:shoes[i%2]})}
   else effects.play('burst',{variant:'dirt',anchor:shoes[land.side]});
  }
  field.dataset.phase=s.phase;overlay.classList.toggle('trail-jump-overlay-gone',overlayDismissed||s.elapsed>=c.overlayMs||s.phase==='complete');
  meter.update(s.progress);
  tap.disabled=paused||disposed||s.phase==='complete';
  if(s.phase==='complete'&&!arrived){
   arrived=true;goal.hidden=false;goal.disabled=!key||paused;goal.classList.toggle('trail-jump-check',!key);
   slot.update(key?null:'Continue',continueTrail);celebration.play('burst',{x:.5,y:.43});if(!key)celebration.animate(art,'pop');
  }
  goal.disabled=!key||paused||!arrived;slot.setBusy(paused||disposed);
 }
 function schedule(){if(started&&!paused&&!disposed&&frame===null&&!arrived)frame=requestFrame(tick)}
 function tick(now){
  frame=null;if(paused||disposed)return;
  if(last!==null)engine.advance(Math.min(c.maxFrameMs,Math.max(0,now-last)));
  last=now;
  const s=engine.snapshot();report(s.progress);render(s);schedule();
 }
 function jump(){if(!started||paused||disposed)return;if(engine.jump()){overlayDismissed=true;overlay.classList.add('trail-jump-overlay-gone')}}
 function pointer(e){if(e.button!==0||e.isPrimary===false||tap.disabled)return;e.preventDefault();jump()}
 function click(e){if(e.detail===0&&!e.pointerType)jump()}
 function keydown(e){if(e.repeat&&(e.key===' '||e.key==='Enter'))e.preventDefault()}
 function motion(){if(reduced.matches)effects.clear();render(engine.snapshot())}
 tap.addEventListener('pointerdown',pointer);tap.addEventListener('click',click);tap.addEventListener('keydown',keydown);
 reduced.addEventListener?.('change',motion);
 slot.update(null,continueTrail);render(engine.snapshot());
 return {start(){started=true;schedule()},setPaused(value){
  paused=value;last=null;if(frame!==null){cancelFrame(frame);frame=null}
  if(value)effects.clear();render(engine.snapshot());schedule();
 },forcePit(){return engine.forcePit()},settings(){return []},
 destroy(){disposed=true;if(frame!==null)cancelFrame(frame);tap.removeEventListener('pointerdown',pointer);tap.removeEventListener('click',click);tap.removeEventListener('keydown',keydown);reduced.removeEventListener?.('change',motion);effects.destroy();celebration.destroy();slot.node.remove();field.remove()}};
}
