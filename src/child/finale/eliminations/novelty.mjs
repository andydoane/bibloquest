// Owner-supplied sprite art. Coordinates are in the existing clipped effects
// layer, based on live card bounds; never change the layout or the answer state.
import {burstCard} from './bomb-drop.mjs';
const ease='ease-in-out',linear={easing:'linear'};
const center=({x,y,w,h})=>({x:x+w/2,y:y+h/2});
const translate=(x=0,y=0)=>`translate(${x}px,${y}px)`;
const anchored=(x=0,y=0)=>`translate(-50%,-50%) ${translate(x,y)}`;
const motion=(ctx,node,a,b,ms,easing=ease)=>ctx.animate(node,[{transform:a},{transform:b}],ms,{easing});
const direction=(i,state)=>state.direction*(i%2?-1:1);
const colorOf=card=>getComputedStyle(card).backgroundColor;
const moveTo=(a,b)=>translate(b.x-a.x,b.y-a.y);
// Particles are hosted by WAAPI so delayed bursts pause and cancel with the
// moving prop. Put crumbs in front of the sprite instead of underneath it.
async function crumbs(ctx,x,y,h,color,sign,count=4,{delay=0,duration=240,foreground=false}={}){
 await Promise.all(Array.from({length:count},(_,i)=>{
  const p=ctx.square(x,y+(i%3-1)*h*.11,Math.max(4,h*(.075+.02*(i%3))),color);
  if(foreground)p.style.zIndex='5';
  // Fill both is used by the host; a transparent starting keyframe keeps
  // particles hidden during their scheduled delay.
  return ctx.animate(p,[
   {transform:anchored(),opacity:0},
   {transform:anchored(sign*h*.10,(i%3-1)*h*.12),opacity:1,offset:.12},
   {transform:anchored(sign*h*(.23+i*.08),(i%2?1:-1)*h*(.35+i*.07))+' rotate('+((i+1)*35)+'deg)',opacity:1,offset:.58},
   {transform:anchored(sign*h*(.38+i*.11),h*((i%2?1:-1)*.48+i*.12))+' rotate('+((i+1)*70)+'deg)',opacity:0}
  ],duration,{easing:'linear',delay}).then(()=>p.remove());
 }));
}

// D078: a deliberately readable full-width collapse, then the familiar
// Verse Invaders bright line and point. All three share a 500 ms timeline.
export const CRT_MS=500,CRT_EASE='linear';
export const CRT_FRAMES=[
 {offset:0,transform:'scale(1,1)',opacity:1,filter:'brightness(1)'},
 {offset:.25,transform:'scale(1,.52)',opacity:1,filter:'brightness(1.15)'},
 {offset:.48,transform:'scale(1,.075)',opacity:1,filter:'brightness(1.8)'},
 {offset:.52,transform:'scale(1,.04)',opacity:0,filter:'brightness(2.1)'},
 {offset:1,transform:'scale(1,.04)',opacity:0,filter:'brightness(2.1)'}
];
const glowFrames=(points,axis)=>points.map(([offset,opacity,scale])=>({offset,opacity,transform:anchored()+' '+axis+'('+scale+')'}));
export function remotePlacement(slot,height,width){
 const top=slot.y+slot.h/2,h=height-top,w=h*1642/2006;
 return {x:width/2,y:top+h/2,w,h};
}
export async function tvRemote(ctx,card,index,state){
 const r=ctx.rect(card),c=center(r),remote=state.remote;
 const turn=a=>anchored()+' rotate('+a+'deg)';
 await ctx.animate(remote,[{transform:turn(0)},{transform:turn(-9),offset:.32},{transform:turn(5),offset:.66},{transform:turn(0)}],290,{easing:'ease-in-out'});
 // Animate a complete visual copy beneath the foreground remote. Live grid geometry,
 // including the selected outline and the survivor, never changes.
 const copy=ctx.clone(card);copy.style.zIndex='5';ctx.hide(card);
 const line=ctx.shape('finale-crt-line',c.x,c.y,r.w,Math.max(5,r.h*.075)),dot=ctx.shape('finale-crt-dot',c.x,c.y,r.h*.13,r.h*.13);
 line.style.zIndex=dot.style.zIndex='6';
 line.style.background='rgba(255,255,255,.94)';line.style.boxShadow=`0 0 ${r.h*.08}px rgba(255,255,255,.62),0 0 ${r.h*.18}px rgba(64,185,197,.34)`;
 dot.style.background='rgba(255,255,255,.98)';dot.style.boxShadow=`0 0 ${r.h*.09}px rgba(255,255,255,.76),0 0 ${r.h*.2}px rgba(64,185,197,.42)`;
 const options={easing:CRT_EASE},dotWidth=r.h*.13/r.w;
 await Promise.all([
  ctx.animate(copy,CRT_FRAMES,CRT_MS,options),
  ctx.animate(line,glowFrames([[0,0,1],[.42,0,1],[.48,1,1],[.52,1,1],[.76,1,dotWidth],[.82,0,dotWidth],[1,0,0]],'scaleX'),CRT_MS,options),
  ctx.animate(dot,glowFrames([[0,0,0],[.76,0,1],[.82,1,1],[1,0,.12]],'scale'),CRT_MS,options)
 ]);
 copy.remove();line.remove();dot.remove();
}
tvRemote.begin=async(ctx,cards,state)=>{
 const slot=state.slots[2]??cards[1],p=remotePlacement(ctx.rect(slot),ctx.height,ctx.width);
 state.remote=ctx.sprite('tv-remote.png',p.x,p.y,p.w,p.h);state.remote.style.transformOrigin='100% 100%';state.remoteTravel=p.h+16;
 // Keep above the shutter effects; the remote remains mounted for all three.
 state.remote.style.zIndex='7';
 await motion(ctx,state.remote,anchored(0,state.remoteTravel),anchored(),420,'ease-out');
};
tvRemote.end=async(ctx,state)=>{await motion(ctx,state.remote,anchored(),anchored(0,state.remoteTravel),380,'ease-in');state.remote.remove()};

export function vacuumPlacement(r,width){
 const w=r.h*1.49,h=w*1007/648;
 return {x:width/2,y:r.y-r.h*.25-h/2,w,h,bottom:r.y-r.h*.25};
}
// Derive a common speed from the physical fourth slot (even when correct).
// Place the mouth keyframe at its actual distance along the suction path.
export function suctionPlan(r,p,speed){
 const c=center(r),mouth={x:p.x,y:p.bottom},inside={x:p.x,y:p.bottom-p.h/3};
 const first=Math.hypot(mouth.x-c.x,mouth.y-c.y),last=Math.hypot(inside.x-mouth.x,inside.y-mouth.y),distance=first+last;
 return {distance,duration:distance/speed,frames:[
  {transform:translate()+' scale(1)',offset:0},
  {transform:moveTo(c,mouth)+' scale('+(.765*p.w/r.w)+')',offset:first/distance},
  {transform:moveTo(c,inside)+' scale(0)',offset:1}
 ]};
}
export async function vacuum(ctx,card,index,state){
 const r=ctx.rect(card),p=state.vacuum;
 await ctx.animate(card,[{transform:'rotate(0deg)'},{transform:'rotate(-3deg)',offset:.18},{transform:'rotate(3deg)',offset:.36},{transform:'rotate(-3deg)',offset:.54},{transform:'rotate(3deg)',offset:.72},{transform:'rotate(0deg)'}],330);
 const copy=ctx.clone(card);copy.style.zIndex='2';ctx.hide(card);
 const plan=suctionPlan(r,p,state.suctionSpeed);
 await ctx.animate(copy,plan.frames,plan.duration,linear);
 copy.remove();
}
vacuum.begin=async(ctx,cards,state)=>{
 const top=state.slots[0]??cards.reduce((a,b)=>ctx.rect(a).y<ctx.rect(b).y?a:b),p=vacuumPlacement(ctx.rect(top),ctx.width);state.vacuum=p;
 const bottom=state.slots[3]??cards.reduce((a,b)=>ctx.rect(a).y>ctx.rect(b).y?a:b);
 state.suctionSpeed=suctionPlan(ctx.rect(bottom),p,1).distance/650;
 state.vacuumLayers=['vacuum-back.png','vacuum-front.png'].map((name,i)=>{
  const n=ctx.sprite(name,p.x,p.y,p.w,p.h);n.style.zIndex=String(i?3:1);return n;
 });
 state.vacuumTravel=p.bottom+16;
 await Promise.all(state.vacuumLayers.map(n=>motion(ctx,n,anchored(0,-state.vacuumTravel),anchored(),420,'ease-out')));
};
vacuum.end=async(ctx,state)=>{await Promise.all(state.vacuumLayers.map(async n=>{await motion(ctx,n,anchored(),anchored(0,-state.vacuumTravel),420,'ease-in');n.remove()}))};

export async function plunger(ctx,card){
 const r=ctx.rect(card),c=center(r),w=r.h,h=w*1084/536,tip=r.y+r.h*.01;
 const sprite=ctx.sprite('plunger.png',c.x,tip,w,h);sprite.style.transformOrigin='50% 100%';
 const pose=(dy=0,sx=1,sy=1)=>`translate(-50%,-100%) translateY(${dy}px) scale(${sx},${sy})`;
 await motion(ctx,sprite,pose(-tip-16),pose(),420,'ease-in');
 await ctx.animate(sprite,[{transform:pose()},{transform:pose(0,1.14,.8),offset:.45},{transform:pose()}],190);
 const dy=-(r.y+r.h+16),copy=ctx.clone(card);ctx.hide(card);sprite.style.zIndex='3';
 await Promise.all([motion(ctx,sprite,pose(),pose(dy),480,'ease-in'),motion(ctx,copy,translate(),translate(0,dy),480,'ease-in')]);
 copy.remove();sprite.remove();
}

// Clip along an angled contact line; always keep the unerased side of the card.
export function eraseClip(r,contactX,contactY,sign,slanted=true){
 const slope=slanted?Math.tan(Math.PI/6)*sign:0;
 const at=y=>Math.max(0,Math.min(r.w,contactX-r.x+(y-contactY)*slope))/r.w*100;
 const top=at(r.y),bottom=at(r.y+r.h);
 return sign===1?`polygon(${top}% 0,100% 0,100% 100%,${bottom}% 100%)`:`polygon(0 0,${top}% 0,${bottom}% 100%,0 100%)`;
}
// Sample the tilted pencil's entire bounding box, not just its eraser.
// The horizontal position advances linearly from first entry through full
// exit. Up/down direction changes never interrupt the shared timeline.
export function pencilPlan(r,width,sign){
 const w=r.h*.5,h=w*1177/154,lead=w*Math.cos(Math.PI/6)/2,trail=lead+h*Math.sin(Math.PI/6),bleed=12;
 const from=sign===1?-lead-bleed:width+lead+bleed,to=sign===1?width+trail+bleed:-trail-bleed;
 const distance=Math.abs(to-from),pad=r.h*.7,oldSteps=Math.max(2,2*Math.floor((r.w+2*pad)/(1.3*r.h)));
 const speed=(r.w+2*pad)/(oldSteps*115),duration=distance/speed;
 // Each half stroke must advance at least the horizontal slant of a full
 // vertical stroke to prevent erased portions from growing back.
 const steps=Math.max(2,2*Math.floor(distance/(1.3*r.h)));
 const points=Array.from({length:steps+1},(_,i)=>({x:from+(to-from)*i/steps,y:i%2?r.y:r.y+r.h,offset:i/steps}));
 const pose=({x,y})=>`translate(-50%,-100%) translate(${x}px,${y}px) rotate(${-sign*30}deg)`;
 const spriteFrames=points.map(p=>({transform:pose(p),offset:p.offset}));
 // Add boundary-crossing keyframes: clipping a slanted line at 0/100%
 // is piecewise linear, and must stay in sync even near the card edges.
 const maskFrames=[];
 for(let i=0;i<steps;i++){
  const a=points[i],b=points[i+1],times=[0,1],slope=Math.tan(Math.PI/6)*sign;
  for(const y of [r.y,r.y+r.h]){
   const x0=a.x-r.x+(y-a.y)*slope,x1=b.x-r.x+(y-b.y)*slope;
   for(const edge of [0,r.w]){const t=(edge-x0)/(x1-x0);if(t>0&&t<1)times.push(t)}
  }
  for(const t of [...new Set(times)].sort((a,b)=>a-b)){
   if(i&&t===0)continue;
   maskFrames.push({clipPath:eraseClip(r,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,sign),offset:(i+t)/steps});
  }
 }
 return {w,h,lead,trail,from,to,duration,speed,points,spriteFrames,maskFrames};
}
// A clipped rectangle cannot retain the outside selection ring. Only clear
// the individual wrong target immediately before clipping or cloning it;
// the selected answer's aria-pressed state and the survivor remain intact.
function clearClipOutline(card){
 card.classList.remove('selected');
 card.style.boxShadow='none';
 card.style.outline='none';
}
export async function eraser(ctx,card,index,state){
 clearClipOutline(card);
 const r=ctx.rect(card),sign=direction(index,state),plan=pencilPlan(r,ctx.width,sign);
 const sprite=ctx.sprite('pencil.png',0,0,plan.w,plan.h);sprite.style.transformOrigin='50% 100%';sprite.style.zIndex='4';
 const color=colorOf(card);
 await Promise.all([
  ctx.animate(sprite,plan.spriteFrames,plan.duration,linear),
  ctx.animate(card,plan.maskFrames,plan.duration,linear),
  ...plan.points.filter(p=>p.x>=r.x&&p.x<=r.x+r.w).map(p=>crumbs(ctx,p.x,p.y,r.h,color,sign,3,{delay:p.offset*plan.duration,duration:180}))
 ]);
 ctx.hide(card);sprite.remove();
}

// The center of the open mouth is slightly ahead of the GIF's center.
// One shared linear traversal and exact edge-crossing offsets prevent the
// mask from lagging at the start/end or between separate chewing segments.
export function snackPlan(r,width,sign){
 const h=r.h*1.15,w=h*388/404,mouth=w*.16,near=sign===1?r.x:r.x+r.w,far=sign===1?r.x+r.w:r.x;
 const start=sign===1?-w/2:width+w/2,end=sign===1?width+w/2:-w/2;
 const distance=Math.abs(end-start),speed=r.w/630,duration=distance/speed;
 const timeAt=x=>(x-start)/(end-start),centerAt=x=>x-sign*mouth;
 const pose=x=>anchored(x,0)+' scaleX('+sign+')';
 const spriteFrames=[{transform:pose(start),offset:0},{transform:pose(end),offset:1}];
 const full='inset(0% 0% 0% 0%)',empty=sign===1?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)';
 const maskFrames=[{clipPath:full,offset:0},{clipPath:full,offset:timeAt(centerAt(near))},
  {clipPath:empty,offset:timeAt(centerAt(far))},{clipPath:empty,offset:1}];
 const bursts=Array.from({length:8},(_,i)=>{const x=near+(far-near)*(i+.5)/8;return {x,delay:timeAt(centerAt(x))*duration}});
 return {w,h,mouth,start,end,duration,spriteFrames,maskFrames,bursts};
}
export async function snackman(ctx,card,index,state){
 clearClipOutline(card);
 const r=ctx.rect(card),sign=direction(index,state),c=center(r),plan=snackPlan(r,ctx.width,sign);
 const copy=ctx.clone(card);copy.style.zIndex='2';const color=colorOf(card);ctx.hide(card);
 const sprite=ctx.sprite('snackman.gif',0,c.y,plan.w,plan.h);sprite.style.zIndex='4';
 await Promise.all([
  ctx.animate(sprite,plan.spriteFrames,plan.duration,linear),
  ctx.animate(copy,plan.maskFrames,plan.duration,linear),
  ...plan.bursts.map(p=>crumbs(ctx,p.x,c.y,plan.h,color,sign,5,{delay:p.delay,duration:280,foreground:true}))
 ]);
 copy.remove();sprite.remove();
}

export async function boxing(ctx,card,index,state){
 const r=ctx.rect(card),sign=direction(index,state),c=center(r),ratio=1468/664;
 const reach=sign===1?r.x:ctx.width-r.x-r.w,thickness=Math.max(r.h*1.24,(reach+r.w/2+16)/ratio),length=thickness*ratio;
 const edge=sign===1?r.x:r.x+r.w,contact=edge-sign*length/2;
 const sprite=ctx.sprite('boxing-glove.png',contact,c.y,length,thickness);
 const pose=dx=>anchored(dx,0)+' scaleX('+sign+')',off=sign===1?-(edge+length+16):ctx.width-edge+length+16;
 await motion(ctx,sprite,pose(off),pose(0),360,'ease-in');
 card.style.transformOrigin=sign===1?'100% 50%':'0% 50%';
 await Promise.all([motion(ctx,sprite,pose(0),pose(sign*r.w/2),125,'linear'),motion(ctx,card,'scaleX(1)','scaleX(.5)',125,'linear')]);
 const color=colorOf(card);ctx.hide(card);
 const compressed={...r,x:sign===1?r.x+r.w/2:r.x,w:r.w/2};
 await Promise.all([burstCard(ctx,compressed,color),(async()=>{
  await motion(ctx,sprite,pose(sign*r.w/2),pose(sign*r.w/2),250,'linear');
  await motion(ctx,sprite,pose(sign*r.w/2),pose(off),400,'ease-out');sprite.remove();
 })()]);
}

export async function cars(ctx,card,index,state){
 const r=ctx.rect(card),sign=direction(index,state),d=r.h*.5;
 const copy=ctx.clone(card);ctx.hide(card);
 const wheels=[r.x+d,r.x+r.w-d].map(x=>ctx.sprite('tire.png',x,r.y+r.h,d,d));
 await Promise.all(wheels.map(n=>ctx.animate(n,[{transform:anchored()+' scale(0)',opacity:0},{transform:anchored()+' scale(1.2)',opacity:1,offset:.65},{transform:anchored()+' scale(1)',opacity:1}],230,{easing:'ease-out'})));
 const anticipation=-sign*r.h*.12;
 await Promise.all([motion(ctx,copy,translate(),translate(anticipation,0),120),...wheels.map(n=>motion(ctx,n,anchored(),anchored(anticipation,0),120))]);
 const dx=sign===1?ctx.width-r.x+d:-r.x-r.w-d,turn=(dx-anticipation)/(Math.PI*d)*360;
 await Promise.all([motion(ctx,copy,translate(anticipation,0),translate(dx,0),510,'ease-in'),...wheels.map(n=>motion(ctx,n,anchored(anticipation,0)+' rotate(0deg)',anchored(dx,0)+' rotate('+turn+'deg)',510,'ease-in'))]);
 copy.remove();wheels.forEach(n=>n.remove());
}
