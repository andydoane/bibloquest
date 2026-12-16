// The blade points left in the owner PNG. Swing about the handle, not the
// image center. The mirrored swing uses exactly the same local angles.
export function swordPlacement({x,y,w,h},width,index){
 const sign=index%2?-1:1,sw=Math.max(w*.8,h*2.2);
 const sh=sw*489/1458,start=75,theta=start*Math.PI/180;
 // Align the raised sprite's outer bounding edge with the card edge, not its pivot.
 const outward=sw*.17*Math.cos(theta)+sh*.5*Math.sin(theta);
 return {sign,x:sign===1?x+w-outward:x+outward,y:y+h/2,w:sw,h:sh,travel:sign*(width+sw),start,contact:0,end:-40,outward};
}
export async function swordSlice(ctx,card,index){
 const {x,y,w,h}=ctx.rect(card),p=swordPlacement({x,y,w,h},ctx.width,index);
 const sword=ctx.sprite('sword.png',p.x,p.y,p.w,p.h);
 sword.style.transformOrigin='83% 50%';
 const move=(dx,angle)=>'translate(-83%,-50%) translateX('+dx+'px) scaleX('+p.sign+') rotate('+angle+'deg)';
 await ctx.animate(sword,[{transform:move(p.travel,p.start)},{transform:move(0,p.start)}],400,{easing:'ease-out'});
 await ctx.animate(sword,[{transform:move(0,p.start)},{transform:move(0,p.start)}],120);
 await ctx.animate(sword,[{transform:move(0,p.start)},{transform:move(0,p.contact)}],170,{easing:'ease-in'});
 // At the horizontal blade crossing, split the card and start both halves.
 const halves=[ctx.clone(card,'left'),ctx.clone(card,'right')];ctx.hide(card);
 const fall=Promise.all(halves.map((piece,i)=>{const d=i?1:-1,dist=ctx.height-y+Math.hypot(w,h);return ctx.animate(piece,[{transform:'translate(0,0) rotate(0deg)'},{transform:'translate('+d*w*.12+'px,-'+h*.22+'px) rotate('+d*12+'deg)',offset:.22},{transform:'translate('+d*w*.42+'px,'+dist+'px) rotate('+d*65+'deg)'}],920,{easing:'linear'}).then(()=>piece.remove())}));
 const swing=(async()=>{
  await ctx.animate(sword,[{transform:move(0,p.contact)},{transform:move(0,p.end)}],100,{easing:'ease-out'});
  await ctx.animate(sword,[{transform:move(0,p.end)},{transform:move(0,p.start)}],270);
  await ctx.animate(sword,[{transform:move(0,p.start)},{transform:move(p.travel,p.start)}],350,{easing:'ease-in'});sword.remove();
 })();
 await Promise.all([fall,swing]);
}
