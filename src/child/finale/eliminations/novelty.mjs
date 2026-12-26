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
async function crumbs(ctx,x,y,h,color,sign,count=4){
 await Promise.all(Array.from({length:count},(_,i)=>{
  const p=ctx.square(x,y+(i%3-1)*h*.08,Math.max(3,h*(.05+.015*(i%3))),color);
  return ctx.animate(p,[{transform:anchored(),opacity:1},{transform:anchored(-sign*h*(.14+i*.07),h*((i%2?1:-1)*.2+i*.12))+' rotate('+((i+1)*35)+'deg)',opacity:0}],105,{easing:'ease-out'}).then(()=>p.remove());
 }));
}

// Verse Invaders CRT off: the collapse, bright line and final point share the
// original 380 ms timing, offsets and easing, scaled to card geometry.
export const CRT_MS=380,CRT_EASE='cubic-bezier(.2,.86,.18,1)';
export const CRT_FRAMES=[
 {offset:0,transform:'scale(1,1)',opacity:1,filter:'brightness(1)'},
 {offset:.38,transform:'scale(1.04,.16)',opacity:.94,filter:'brightness(1.65)'},
 {offset:.58,transform:'scale(.84,.055)',opacity:.42,filter:'brightness(2)'},
 {offset:.74,transform:'scale(.18,.035)',opacity:0,filter:'brightness(2.1)'},
 {offset:1,transform:'scale(0,0)',opacity:0,filter:'brightness(1)'}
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
 const line=ctx.shape('finale-crt-line',c.x,c.y,r.w*.9,Math.max(5,r.h*.075)),dot=ctx.shape('finale-crt-dot',c.x,c.y,r.h*.13,r.h*.13);
 line.style.background='rgba(255,255,255,.94)';line.style.boxShadow=`0 0 ${r.h*.08}px rgba(255,255,255,.62),0 0 ${r.h*.18}px rgba(64,185,197,.34)`;
 dot.style.background='rgba(255,255,255,.98)';dot.style.boxShadow=`0 0 ${r.h*.09}px rgba(255,255,255,.76),0 0 ${r.h*.2}px rgba(64,185,197,.42)`;
 const options={easing:CRT_EASE};
 await Promise.all([
  ctx.animate(card,CRT_FRAMES,CRT_MS,options),
  ctx.animate(card.firstElementChild,[{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(-4px) scale(.92)'}],260,{easing:'ease'}),
  ctx.animate(line,glowFrames([[0,0,.98],[.24,0,.98],[.38,.94,1],[.58,.82,.58],[.76,.35,.12],[1,0,0]],'scaleX'),CRT_MS,options),
  ctx.animate(dot,glowFrames([[0,0,0],[.66,0,0],[.78,.95,1],[1,0,.12]],'scale'),CRT_MS,options)
 ]);
 ctx.hide(card);line.remove();dot.remove();
}
tvRemote.begin=async(ctx,cards,state)=>{
 const slot=state.slots[2]??cards[1],p=remotePlacement(ctx.rect(slot),ctx.height,ctx.width);
 state.remote=ctx.sprite('tv-remote.png',p.x,p.y,p.w,p.h);state.remote.style.transformOrigin='100% 100%';state.remoteTravel=p.h+16;
 // Keep above the shutter effects; the remote remains mounted for all three.
 state.remote.style.zIndex='4';
 await motion(ctx,state.remote,anchored(0,state.remoteTravel),anchored(),420,'ease-out');
};
tvRemote.end=async(ctx,state)=>{await motion(ctx,state.remote,anchored(),anchored(0,state.remoteTravel),380,'ease-in');state.remote.remove()};

export function vacuumPlacement(r,width){
 const w=r.h*1.49,h=w*1007/648;
 return {x:width/2,y:r.y-r.h*.25-h/2,w,h,bottom:r.y-r.h*.25};
}
export async function vacuum(ctx,card,index,state){
 const r=ctx.rect(card),c=center(r),p=state.vacuum;
 await ctx.animate(card,[{transform:'rotate(0deg)'},{transform:'rotate(-3deg)',offset:.18},{transform:'rotate(3deg)',offset:.36},{transform:'rotate(-3deg)',offset:.54},{transform:'rotate(3deg)',offset:.72},{transform:'rotate(0deg)'}],330);
 const copy=ctx.clone(card);copy.style.zIndex='2';ctx.hide(card);
 const mouth={x:p.x,y:p.bottom},inside={x:p.x,y:p.bottom-p.h/3},scale=.765*p.w/r.w;
 await ctx.animate(copy,[{transform:translate()+' scale(1)'},{transform:moveTo(c,mouth)+' scale('+scale+')',offset:.76},{transform:moveTo(c,inside)+' scale(0)'}],650,{easing:'ease-in'});
 copy.remove();
}
vacuum.begin=async(ctx,cards,state)=>{
 const top=state.slots[0]??cards.reduce((a,b)=>ctx.rect(a).y<ctx.rect(b).y?a:b),p=vacuumPlacement(ctx.rect(top),ctx.width);state.vacuum=p;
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
export async function eraser(ctx,card,index,state){
 const r=ctx.rect(card),sign=direction(index,state),w=r.h*.5,h=w*1177/154;
 const start=sign===1?r.x:r.x+r.w,end=sign===1?r.x+r.w:r.x;
 const sprite=ctx.sprite('pencil.png',0,0,w,h);sprite.style.transformOrigin='50% 100%';sprite.style.zIndex='4';
 const pose=(x,y)=>`translate(-50%,-100%) translate(${x}px,${y}px) rotate(${-sign*30}deg)`;
 const pad=r.h*.7,from=sign===1?-pad:ctx.width+pad,to=sign===1?ctx.width+pad:-pad;
 const y0=r.y+r.h,entry=start-sign*pad,exit=end+sign*pad;
 await motion(ctx,sprite,pose(from,y0),pose(entry,y0),220,'ease-out');
 const color=colorOf(card),steps=Math.max(2,2*Math.floor((r.w+2*pad)/(1.3*r.h)));
 for(let i=0;i<steps;i++){
  const a=i/steps,b=(i+1)/steps,x1=entry+(exit-entry)*a,x2=entry+(exit-entry)*b,y1=i%2?r.y:y0,y2=i%2?y0:r.y;
  // The slanted mask is sampled with the eraser's contact point, not a
  // separate timer. Never remove a whole row or recalculate layout.
  await Promise.all([
   motion(ctx,sprite,pose(x1,y1),pose(x2,y2),115,'linear'),
   ctx.animate(card,[{clipPath:eraseClip(r,x1,y1,sign)},{clipPath:eraseClip(r,x2,y2,sign)}],115,linear),
   ...(x2>=r.x&&x2<=r.x+r.w?[crumbs(ctx,x2,y2,r.h,color,sign,3)]:[])
  ]);
 }
 ctx.hide(card);await motion(ctx,sprite,pose(exit,y0),pose(to,y0),220,'ease-in');sprite.remove();
}

export async function snackman(ctx,card,index,state){
 const r=ctx.rect(card),sign=direction(index,state),h=r.h,w=h*388/404,c=center(r);
 const start=sign===1?-w/2:ctx.width+w/2,end=sign===1?ctx.width+w/2:-w/2;
 const near=sign===1?r.x:r.x+r.w,far=sign===1?r.x+r.w:r.x;
 const sprite=ctx.sprite('snackman.gif',0,c.y,w,h);sprite.style.zIndex='4';
 const pose=x=>anchored(x,0)+' scaleX('+sign+')';
 await motion(ctx,sprite,pose(start),pose(near),240,'linear');
 const color=colorOf(card);
 for(let i=0;i<6;i++){
  const x1=near+(far-near)*i/6,x2=near+(far-near)*(i+1)/6;
  await Promise.all([
   motion(ctx,sprite,pose(x1),pose(x2),105,'linear'),
   ctx.animate(card,[{clipPath:eraseClip(r,x1,c.y,sign,false)},{clipPath:eraseClip(r,x2,c.y,sign,false)}],105,linear),
   crumbs(ctx,x2+sign*w*.34,c.y,h,color,sign,4)
  ]);
 }
 ctx.hide(card);await motion(ctx,sprite,pose(far),pose(end),240,'linear');sprite.remove();
}

export async function boxing(ctx,card,index,state){
 const r=ctx.rect(card),sign=direction(index,state),c=center(r),ratio=1468/664;
 const reach=sign===1?r.x:ctx.width-r.x-r.w,thickness=Math.max(r.h*1.24,(reach+r.w/2+16)/ratio),length=thickness*ratio;
 const edge=sign===1?r.x:r.x+r.w,contact=edge-sign*length/2;
 const sprite=ctx.sprite('boxing-glove.png',contact,c.y,length,thickness);
 const pose=dx=>anchored(dx,0)+' scaleX('+sign+')',off=sign===1?-(edge+length+16):ctx.width-edge+length+16;
 await motion(ctx,sprite,pose(off),pose(0),240,'ease-in');
 card.style.transformOrigin=sign===1?'100% 50%':'0% 50%';
 await Promise.all([motion(ctx,sprite,pose(0),pose(sign*r.w/2),85,'linear'),motion(ctx,card,'scaleX(1)','scaleX(.5)',85,'linear')]);
 const color=colorOf(card);ctx.hide(card);
 const compressed={...r,x:sign===1?r.x+r.w/2:r.x,w:r.w/2};
 await Promise.all([burstCard(ctx,compressed,color),motion(ctx,sprite,pose(sign*r.w/2),pose(off),330,'ease-out').then(()=>sprite.remove())]);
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
