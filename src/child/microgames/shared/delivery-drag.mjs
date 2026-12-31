import {deliveryBodyCenter} from './delivery-geometry.mjs';
// Screen coordinates, a stationary source and one transient moving visual.
// The caller owns which destinations are eligible; this helper never grades.
export const rectCenter=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
export function deliveryContact(point,rect,tolerance,viewport){
 const pad=rect.height*tolerance;
 return rect.width>0&&rect.height>0&&point.x>=viewport.left&&point.x<=viewport.right&&point.y>=viewport.top&&point.y<=viewport.bottom&&
  point.x>=rect.left-pad&&point.x<=rect.right+pad&&point.y>=rect.top-pad&&point.y<=rect.bottom+pad;
}
export function createDeliveryDrag({layer,available,contact,view,onDeliver,onReturn,onStart,singleTap,returnMs,reduced}){
 let active=null,returning=null,raf=null,disposed=false;
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null}
 function draw(item,point,scale=1){
  const screen=layer.getBoundingClientRect();
  item.node.style.left=(point.x-screen.left)+'px';item.node.style.top=(point.y-screen.top)+'px';
  item.node.style.transform='translate(-50%,-'+((item.anchorY??.5)*100)+'%) scale('+scale+')';
 }
 function orient(item,angle){
  item.angle=angle;
  if(item.wiggle)item.wiggle.node.style.transform='rotate('+angle+'deg)';
 }
 function checkContact(item){
  if(item.moved&&available(item.id)&&contact(item.id,deliveryBodyCenter(item.point,item.height,item.anchorY,item.angle??0)))deliver(item);
 }
 function wiggleFrame(ts){
  raf=null;const item=active;if(!item||disposed)return;
  item.wiggleStart??=ts;
  orient(item,reduced()?0:item.wiggle.degrees*Math.sin((ts-item.wiggleStart)*2*Math.PI/item.wiggle.cycleMs));
  checkContact(item);
  if(active===item)raf=requestAnimationFrame(wiggleFrame);
 }
 function release(item){
  try{if(item.source.hasPointerCapture(item.pointer))item.source.releasePointerCapture(item.pointer)}catch{}
 }
 function clear(item){item.node.remove();item.source.style.visibility='';item.source.style.opacity='';onReturn?.(item.id)}
 function cancel(){
  stop();const a=active,r=returning;active=null;returning=null;
  if(a){release(a);clear(a)}if(r)clear(r.item);
 }
 function returnHome(item){
  stop();orient(item,0);
  const ms=typeof returnMs==='function'?returnMs():returnMs;
  if(reduced()||!ms){clear(item);return}
  returning={item,from:item.point,age:0,last:null};
  function frame(ts){
   raf=null;if(!returning||disposed)return;
   const r=returning;r.age+=r.last===null?0:Math.min(50,ts-r.last);r.last=ts;
   const f=Math.min(1,r.age/ms),e=f*f*(3-2*f),dest=rectCenter(item.source.getBoundingClientRect());
   draw(item,{x:r.from.x+(dest.x-r.from.x)*e,y:r.from.y+(dest.y-r.from.y)*e});
   if(f===1){returning=null;clear(item)}else raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
 }
 function deliver(item){
  stop();active=null;release(item);
  // Ownership of the visual passes to the game for its reaction.
  onDeliver(item);
 }
 function bind(source,id){
  let suppressClick=false;
  source.addEventListener('pointerdown',e=>{
   if(disposed||active||returning||!available(id)||e.button!==0||!e.isPrimary)return;
   e.preventDefault();suppressClick=true;
   const rect=source.getBoundingClientRect(),home=rectCenter(rect),visual=view(id,rect);
   const point=visual.followPointer?{x:e.clientX,y:e.clientY}:home;
   active={...visual,source,id,pointer:e.pointerId,point,dx:point.x-e.clientX,dy:point.y-e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
   visual.node.style.width=visual.width+'px';visual.node.style.height=visual.height+'px';
   layer.append(visual.node);draw(active,point);
   // Keep the captured source hit-testable even though its visual is hidden.
   source.style.opacity='0';onStart?.(id);
   try{source.setPointerCapture(e.pointerId)}catch{}
   if(visual.wiggle&&!reduced())raf=requestAnimationFrame(wiggleFrame);
  });
  function move(e){
   const item=active;if(!item||item.source!==source||item.pointer!==e.pointerId||!available(id))return;
   e.preventDefault();item.moved ||= Math.hypot(e.clientX-item.startX,e.clientY-item.startY)>5;
   item.point={x:e.clientX+item.dx,y:e.clientY+item.dy};draw(item,item.point);
   checkContact(item);
  }
  source.addEventListener('pointermove',move);
  source.addEventListener('pointerup',e=>{
   if(active?.source!==source||active.pointer!==e.pointerId)return;
   move(e);if(!active)return;
   const item=active;stop();active=null;release(item);
   if(!item.moved&&singleTap()){onDeliver(item);return}
   returnHome(item);
  });
  for(const type of ['pointercancel','lostpointercapture'])source.addEventListener(type,e=>{
   if(active?.source===source&&active.pointer===e.pointerId)cancel();
  });
  source.addEventListener('click',e=>{
   if(e.detail!==0&&suppressClick){suppressClick=false;return}
   if(disposed||active||returning||!available(id)||e.detail!==0&&!singleTap())return;
   const rect=source.getBoundingClientRect(),visual=view(id,rect),item={...visual,source,id,point:rectCenter(rect)};
   item.node.style.width=visual.width+'px';item.node.style.height=visual.height+'px';layer.append(item.node);draw(item,item.point);
   source.style.opacity='0';onDeliver(item);
  });
 }
 return {bind,cancel,draw,get busy(){return !!(active||returning)},destroy(){disposed=true;cancel()}};
}
