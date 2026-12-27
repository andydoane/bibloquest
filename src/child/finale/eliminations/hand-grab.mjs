// Both owner PNGs naturally point right. Keep their aspect ratio and ensure
// the visible wrist never ends inside the viewport, including on wider iPads.
export function handPlacement({x,y,w,h},width,height,side){
 const horizontal=side!=='bottom',cx=x+w/2,cy=y+h/2,bleed=Math.max(12,h*.12),ratio=1468/664;
 const tipY=y-h*.08;
 const reach=side==='left'?cx:side==='right'?width-cx:height-tipY;
 const length=Math.max(h*1.24*ratio,reach+bleed),thickness=length/ratio;
 return {x:side==='left'?cx-length/2:side==='right'?cx+length/2:cx,
  y:horizontal?cy:tipY+length/2,length,thickness,
  dx:side==='left'?-(cx+w+bleed):side==='right'?width-cx+w+bleed:0,
  dy:horizontal?0:height-tipY+h+bleed,
  orient:side==='right'?' scaleX(-1)':side==='bottom'?' rotate(-90deg)':''};
}
async function grab(ctx,card,index,prefix){
 const side=['right','left','bottom'][index],p=handPlacement(ctx.rect(card),ctx.width,ctx.height,side);
 const hand=ctx.sprite(prefix+'-'+(index%2?'dark':'light')+'.png',p.x,p.y,p.length,p.thickness);
 const move=(a,b)=>'translate(-50%,-50%) translate('+a+'px,'+b+'px)'+p.orient;
 await ctx.animate(hand,[{transform:move(p.dx,p.dy)},{transform:move(0,0)}],440,{easing:'ease-out'});
 await ctx.animate(hand,[{transform:move(0,0)},{transform:move(0,0)}],120);
 await Promise.all([ctx.animate(hand,[{transform:move(0,0)},{transform:move(p.dx,p.dy)}],560,{easing:'ease-in'}),ctx.animate(card,[{transform:'translate(0,0)'},{transform:'translate('+p.dx+'px,'+p.dy+'px)'}],560,{easing:'ease-in'})]);
 ctx.hide(card);hand.remove();
}

export const handGrab=(ctx,card,index)=>grab(ctx,card,index,'hand-grab');
export const pawGrab=(ctx,card,index)=>grab(ctx,card,index,'paw-grab');
