export function bombPlacement({x,y,w,h}){
 const bh=Math.min(h*1.5,w*.24*1360/696);
 return {x:x+w/2,y:y+h/2-bh/2,w:bh*696/1360,h:bh};
}
// All targets share a viewport-relative terminal speed. Start fully offscreen,
// accelerate briefly, then travel at that speed until contact.
export function bombFlight(p,height){
 const distance=p.y+p.h,speed=Math.max(1,height)*1.45/1000;
 const ramp=Math.min(120,distance/speed),rampDistance=speed*ramp/2;
 const duration=ramp+(distance-rampDistance)/speed;
 const transform=dy=>'translate(-50%,-50%) translateY('+dy+'px)';
 return {distance,speed,ramp,duration,frames:[{transform:transform(-distance),offset:0,easing:'cubic-bezier(.333333,0,.666667,.333333)'},{transform:transform(-distance+rampDistance),offset:ramp/duration,easing:'linear'},{transform:transform(0),offset:1}]};
}
export async function bombDrop(ctx,card){
 const {x,y,w,h}=ctx.rect(card),cx=x+w/2,cy=y+h/2,p=bombPlacement({x,y,w,h});
 const bomb=ctx.sprite('bomb.png',p.x,p.y,p.w,p.h);
 const flight=bombFlight(p,ctx.height);
 await ctx.animate(bomb,flight.frames,flight.duration,{easing:'linear'});
 const color=getComputedStyle(card).backgroundColor;ctx.hide(card);bomb.remove();
 await burstCard(ctx,{x,y,w,h},color);
}
export async function burstCard(ctx,{x,y,w,h},color){
 const cx=x+w/2,cy=y+h/2;
 const fragments=Array.from({length:22},(_,i)=>{
  const a=i*Math.PI*2/22,p=ctx.square(cx+(i%5-2)*w*.13,cy+(i%3-1)*h*.24,Math.max(10,h*.18),color);
  return ctx.animate(p,[{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(-50%,-50%) translate('+Math.cos(a)*w*.48+'px,'+(Math.sin(a)*h*1.4)+'px) rotate('+i*17+'deg)',opacity:1,offset:.48},{transform:'translate(-50%,-50%) translate('+Math.cos(a)*w*.9+'px,'+(Math.sin(a)*h*2+h*2.2)+'px) rotate('+i*31+'deg)',opacity:0}],650,{easing:'linear'}).then(()=>p.remove());
 });
 await Promise.all(fragments);
}
