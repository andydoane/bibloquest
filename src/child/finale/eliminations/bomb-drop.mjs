export function bombPlacement({x,y,w,h}){
 const bh=Math.min(h*1.5,w*.24*1360/696);
 return {x:x+w/2,y:y+h/2-bh/2,w:bh*696/1360,h:bh};
}
export async function bombDrop(ctx,card){
 const {x,y,w,h}=ctx.rect(card),cx=x+w/2,cy=y+h/2,p=bombPlacement({x,y,w,h});
 const bomb=ctx.sprite('bomb.png',p.x,p.y,p.w,p.h);
 // Acceleration all the way to contact; impact and burst are in the same turn.
 await ctx.animate(bomb,[{transform:'translate(-50%,-50%) translateY('+(-p.y-p.h)+'px)'},{transform:'translate(-50%,-50%)'}],510,{easing:'cubic-bezier(.42,0,1,1)'});
 const color=getComputedStyle(card).backgroundColor;ctx.hide(card);bomb.remove();
 const fragments=Array.from({length:22},(_,i)=>{
  const a=i*Math.PI*2/22,p=ctx.square(cx+(i%5-2)*w*.13,cy+(i%3-1)*h*.24,Math.max(10,h*.18),color);
  return ctx.animate(p,[{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(-50%,-50%) translate('+Math.cos(a)*w*.48+'px,'+(Math.sin(a)*h*1.4)+'px) rotate('+i*17+'deg)',opacity:1,offset:.48},{transform:'translate(-50%,-50%) translate('+Math.cos(a)*w*.9+'px,'+(Math.sin(a)*h*2+h*2.2)+'px) rotate('+i*31+'deg)',opacity:0}],650,{easing:'linear'}).then(()=>p.remove());
 });
 await Promise.all(fragments);
}
