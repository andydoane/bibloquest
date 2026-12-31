import {img,el} from '../../ui-shell.mjs';
import {createDeliveryDrag,deliveryContact,rectCenter} from './delivery-drag.mjs';
import {createElimination,lidGeometry,trashDestination,TRASH_LID,deliveryDockGeometry,FISH_ANCHOR_Y,feedingZone,ellipseContact,lidWiggleAngle} from './delivery-geometry.mjs';

const art=(name,cls='')=>{const n=img('challenge-microgames/'+name,cls);n.draggable=false;return n};
const colors=['orange','yellow','green','blue','purple'];
const ease=t=>t*t*(3-2*t);
const LID=Symbol('lid');

export function createDeliveryGame({root,animationRoot=root,options,answer,mode,config,preferences={},controls={}}){
 const trash=mode==='trash',dog=mode==='dog';
 const field=el('div','delivery-game delivery-'+mode),stage=el('div','delivery-answers'),dock=el('div','delivery-dock');
 const target=art(trash?'trash-can.png':mode+'.png','delivery-target');
 target.setAttribute('aria-hidden','true');dock.append(target);field.append(stage,dock);root.append(field);
 const layer=el('div','microgame-animation-layer delivery-layer');animationRoot.append(layer);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const elimination=createElimination(options.map(o=>o.id));
 let running=false,blocked=false,disposed=false,settled=false,submitting=false,awaiting=false,closed=false;
 let animation=null,raf=null,latest=null,delivered=null;
 const zone=!trash&&controls.playground?el('span','delivery-contact-zone'):null;
 if(zone){zone.setAttribute('aria-hidden','true');dock.append(zone)}
 let cueFrame=null,cueAge=0,cueLast=null;
 const lid=trash?el('button','delivery-lid'):null;
 if(lid){lid.type='button';lid.setAttribute('aria-label','Close trash can to submit remaining answer');lid.append(art('trash-can-lid.png'));dock.append(lid)}
 function visual(option,i){
  const v=el('span','delivery-visual delivery-pill');
  v.dataset.color=colors[i%colors.length];v.textContent=option.label;
  return v;
 }
 const rows=options.map((option,i)=>{
  const source=el('button','delivery-answer');source.type='button';source.dataset.answer=option.id;
  source.setAttribute('aria-label',(trash?'Discard ':dog?'Feed dog: ':'Feed cat: ')+option.label);
  source.append(visual(option,i));stage.append(source);return {option,i,source};
 });
 function available(id){
  return running&&!blocked&&!disposed&&!settled&&!submitting&&!awaiting&&!animation&&
   (id===LID?trash&&elimination.survivor!==null&&!closed:!trash||elimination.canEliminate(id));
 }
 function stopCue(){
  if(cueFrame!==null)cancelAnimationFrame(cueFrame);cueFrame=null;cueAge=0;cueLast=null;
  if(lid)lid.children[0].style.transform='';
 }
 function cueReady(){return !!lid&&available(LID)&&!drag.busy&&!motion.matches}
 function cueTick(ts){
  cueFrame=null;if(!cueReady()){stopCue();return}
  cueAge+=cueLast===null?0:Math.min(50,ts-cueLast);cueLast=ts;
  const art=lid.children[0];art.style.transform='rotate('+lidWiggleAngle(cueAge,config.wiggleMs,config.wigglePauseMs)+'deg)';
  cueFrame=requestAnimationFrame(cueTick);
 }
 function syncCue(){if(!cueReady()){stopCue();return}if(cueFrame===null)cueFrame=requestAnimationFrame(cueTick)}
 function update(){
  if(disposed)return;
  const screen=layer.getBoundingClientRect(),f=field.getBoundingClientRect();
  const u=Math.min(screen.height/100,screen.width*.025);
  const row=Math.max(44,Math.min(32,Math.max(16,3.2*u))*1.15+18)*config.rowHeight;
  const ratio=trash?643/803:857/1192;
  // Reserve room to the right of the centered can for the open lid.
  const wLimit=trash?f.width/(1+2*(TRASH_LID.width+.08)) : f.width*.64;
  const h=Math.max(1,Math.min(screen.height*.24*config.targetScale,wLimit/ratio));
  const slack=Math.max(10,screen.height*.035);
  const cornerBottom=controls.cornerBounds?.().bottom??f.bottom;
  const layout=deliveryDockGeometry(f.bottom,cornerBottom,h,slack,config.targetPosition);
  for(const n of [field,layer]){
   n.style.setProperty('--delivery-row',row+'px');n.style.setProperty('--delivery-gap',row*config.rowSpacing+'px');
  }
  field.style.setProperty('--delivery-dock',layout.height+'px');field.style.setProperty('--delivery-target-width',h*ratio+'px');
  field.style.setProperty('--delivery-target-height',h+'px');field.style.setProperty('--delivery-bottom',layout.bottom+'px');
  field.dataset.blocked=String(blocked||!running);
  for(const r of rows){
   const eliminated=trash&&!elimination.has(r.option.id);
   r.source.disabled=!available(r.option.id);
   r.source.style.visibility=settled||eliminated||delivered?.id===r.option.id?'hidden':'';
  }
  if(zone){
   const z=feedingZone(target.getBoundingClientRect(),config),d=dock.getBoundingClientRect();
   zone.style.left=(z.x-d.left-z.rx)+'px';zone.style.top=(z.y-d.top-z.ry)+'px';
   zone.style.width=2*z.rx+'px';zone.style.height=2*z.ry+'px';zone.hidden=!config.showZone||settled;
  }
  if(lid){
   const g=lidGeometry(target.getBoundingClientRect()),dr=dock.getBoundingClientRect(),pos=closed?g.closed:g.home;
   lid.style.width=g.width+'px';lid.style.height=g.height+'px';lid.style.left=(pos.x-dr.left-g.width/2)+'px';lid.style.top=(pos.y-dr.top-g.height/2)+'px';
   lid.disabled=!available(LID);lid.classList.toggle('delivery-ready',elimination.survivor!==null&&!animation&&!awaiting&&!closed);
   lid.style.visibility=settled?'hidden':'';
   controls.setInfoVisible?.(!settled&&(elimination.survivor===null||!!animation&&!awaiting&&!submitting&&!closed));syncCue();
  }
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;latest=null}
 function sync(){if(disposed||blocked||!animation){stop();return}if(raf===null)raf=requestAnimationFrame(frame)}
 function animate(item,duration,destination,shrink,done){
  animation={item,from:item.point,duration:motion.matches?0:duration,age:0,destination,shrink,done};latest=null;update();
  if(animation.duration===0&&!blocked)finishAnimation();else sync();
 }
 function finishAnimation(){
  const a=animation;if(!a)return;animation=null;stop();a.item.node.remove();a.item.source.style.opacity='';a.done();update();
 }
 function frame(ts){
  raf=null;if(disposed||blocked||!animation)return;
  const a=animation;a.age+=latest===null?0:Math.min(50,ts-latest);latest=ts;
  const f=a.duration?Math.min(1,a.age/a.duration):1,t=ease(f),dest=a.destination();
  drag.draw(a.item,{x:a.from.x+(dest.x-a.from.x)*t,y:a.from.y+(dest.y-a.from.y)*t},a.shrink?1-t:1);
  if(f===1)finishAnimation();else sync();
 }
 function deliveredItem(item){
  stopCue();
  if(!available(item.id)){item.node.remove();item.source.style.opacity='';update();return}
  if(trash&&item.id!==LID){
   if(!elimination.eliminate(item.id)){item.node.remove();item.source.style.opacity='';update();return}
   animate(item,config.eliminateMs,()=>trashDestination(target.getBoundingClientRect()),true,()=>{});
   return;
  }
  // Save through host before snap or feedback; host synchronously pauses us.
  delivered=item;submitting=true;
  if(!answer(trash?elimination.survivor:item.id)){
   item.node.remove();item.source.style.opacity='';delivered=null;submitting=false;update();
  }
 }
 const drag=createDeliveryDrag({layer,available,singleTap:()=>preferences.singleTap===true,reduced:()=>motion.matches,returnMs:()=>config.returnMs,
  contact:(id,point)=>{
   // Delivery is recognized by the moving visual's center reaching the
   // visible target (with forgiving tolerance); trash then shrinks to its opening.
   const r=target.getBoundingClientRect(),v=layer.getBoundingClientRect();
   return trash?deliveryContact(point,r,config.contactTolerance,v):
    point.x>=v.left&&point.x<=v.right&&point.y>=v.top&&point.y<=v.bottom&&ellipseContact(point,feedingZone(r,config));
  },
  view(id,rect){
   const n=el('div','delivery-moving');n.setAttribute('aria-hidden','true');
   if(id===LID){n.append(art('trash-can-lid.png'));return {node:n,width:rect.width,height:rect.height}}
   if(!trash){
    const height=Math.max(44,Math.min(rect.height*1.45,layer.getBoundingClientRect().height*.16))*(dog?config.boneScale:config.fishScale);
    if(dog){n.append(art('dog-bone.png'));return {node:n,height,width:height*1461/689,followPointer:true}}
    const rotatedHeight=height*1160/818;
    const pivot=el('div','delivery-fish-pivot'),fish=art('fish.png','delivery-fish-art');
    fish.style.width=rotatedHeight+'px';fish.style.height=height+'px';
    pivot.append(fish);n.append(pivot);
    return {node:n,width:height,height:rotatedHeight,followPointer:true,anchorY:FISH_ANCHOR_Y,
     wiggle:{node:pivot,degrees:config.wiggleDegrees,cycleMs:config.wiggleCycleMs}};
   }
   const r=rows.find(r=>r.option.id===id);n.append(visual(r.option,r.i));return {node:n,width:rect.width,height:rect.height}
  },onDeliver:deliveredItem,onReturn:update,onStart:stopCue});
 for(const row of rows)drag.bind(row.source,row.option.id);
 if(lid)drag.bind(lid,LID);
 const resize=new ResizeObserver(()=>{drag.cancel();update()});resize.observe(field);resize.observe(animationRoot);
 const motionChange=()=>{drag.cancel();if(motion.matches&&animation&&!blocked)finishAnimation();update()};motion.addEventListener?.('change',motionChange);
 return {
  start(){update()},
  configure(next){drag.cancel();Object.assign(config,next);stopCue();update()},
  resume(){if(disposed||settled)return;running=true;update();sync()},
  pause(){running=false;drag.cancel();update();sync()},
  setBlocked(value){blocked=value;if(value)drag.cancel();update();sync()},
  settings(){return [{type:'toggle',label:'Single tap answers',value:preferences.singleTap===true,setValue:value=>{preferences.singleTap=value;drag.cancel();update()},description:trash?'Tap answers to discard them, then tap the lid. Keyboard activation works the same way.':'Tap an answer to feed the animal. Keyboard activation also answers directly.'}]},
  react(id,result,done){
   if(disposed)return;
   submitting=false;awaiting=true;
   if(trash&&delivered){
    animate(delivered,config.snapMs,()=>lidGeometry(target.getBoundingClientRect()).closed,false,()=>{closed=true;delivered=null;update();done()});
   }else{
    if(delivered){delivered.node.remove();delivered.source.style.opacity='';}
    update();done();
   }
  },
  settle(result){settled=result==='correct';awaiting=false;submitting=false;closed=false;delivered=null;elimination.reset();for(const r of rows)r.source.style.opacity='';if(lid)lid.style.opacity='';update();stop()},
  destroy(){disposed=true;running=false;if(trash)controls.setInfoVisible?.(true);drag.destroy();stop();stopCue();resize.disconnect();motion.removeEventListener?.('change',motionChange);field.remove();layer.remove();animation=null;delivered=null}
 };
}
