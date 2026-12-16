export async function bombDrop(ctx,card){
 const {x,y,w,h}=ctx.rect(card),cx=x+w/2,cy=y+h/2;
 const bomb=ctx.sprite('bomb.png',cx,cy,Math.min(w*.24,h*.85),h*1.4);
 await ctx.animate(bomb,[{transform:'translate(-50%,-50%) translateY('+(-cy-h*2)+'px)'},{transform:'translate(-50%,-50%)'}],350);
 const color=getComputedStyle(card).backgroundColor;ctx.hide(card);bomb.remove();
 const fragments=Array.from({length:18},(_,i)=>{
  const a=i*Math.PI*2/18,p=ctx.square(cx+(i%3-1)*w*.15,cy+(i%2-.5)*h*.5,Math.max(10,h*.18),color);
  return ctx.animate(p,[{transform:'translate(-50%,-50%)'},{transform:'translate(-50%,-50%) translate('+Math.cos(a)*w*.7+'px,'+(Math.sin(a)*h*2+h*.9)+'px) rotate('+i*31+'deg)',opacity:0}],460).then(()=>p.remove());
 });
 await Promise.all(fragments);
}
