export async function swordSlice(ctx,card,index){
 const {x,y,w,h}=ctx.rect(card),cx=x+w/2,cy=y+h/2;
 const sword=ctx.sprite('sword.png',cx,cy,w*.8,h*.9);
 const sign=index%2?-1:1,orient=sign<0?' scaleX(-1)':'';
 await ctx.animate(sword,[{transform:'translate(-50%,-50%) translateX('+sign*ctx.width+'px) rotate(-28deg)'+orient},{transform:'translate(-50%,-50%) rotate(-65deg)'+orient},{transform:'translate(-50%,-50%) translateX('+(-sign*ctx.width)+'px) rotate(-100deg)'+orient}],300);
 sword.remove();const halves=[ctx.clone(card,'left'),ctx.clone(card,'right')];ctx.hide(card);
 await Promise.all(halves.map((p,i)=>{const d=i?1:-1,fall=ctx.height-y+h*2;return ctx.animate(p,[{transform:'translate(0,0) rotate(0deg)'},{transform:'translate('+d*w*.12+'px,-'+h*.22+'px) rotate('+d*12+'deg)',offset:.22},{transform:'translate('+d*w*.42+'px,'+fall+'px) rotate('+d*65+'deg)'}],720).then(()=>p.remove())}));
}
