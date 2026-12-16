export async function handGrab(ctx,card,index){
 const {x,y,w,h}=ctx.rect(card),side=['right','left','bottom'][index],horizontal=side!=='bottom';
 const dx=side==='right'?ctx.width:side==='left'?-ctx.width:0,dy=horizontal?0:ctx.height;
 const hand=ctx.sprite('hand-grab-'+(index%2?'dark':'light')+'.png',x+w/2,y+h/2,w*.68,h*1.6);
 const orient=side==='left'?' scaleX(-1)':side==='bottom'?' rotate(-90deg)':'';
 const move=(a,b)=>'translate(-50%,-50%) translate('+a+'px,'+b+'px)'+orient;
 await ctx.animate(hand,[{transform:move(dx,dy)},{transform:move(0,0)}],300);
 await Promise.all([ctx.animate(hand,[{transform:move(0,0)},{transform:move(dx,dy)}],400),ctx.animate(card,[{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],400)]);
 ctx.hide(card);hand.remove();
}
