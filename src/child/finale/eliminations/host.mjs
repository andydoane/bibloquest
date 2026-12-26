import {img,el} from '../../ui-shell.mjs';
import {POP_FRAMES} from '../../effects/effects.mjs';
import {handGrab,pawGrab} from './hand-grab.mjs';
import {bombDrop} from './bomb-drop.mjs';
import {swordSlice} from './sword-slice.mjs';
import {tvRemote,vacuum,eraser,plunger,snackman,boxing,cars} from './novelty.mjs';
export const registry=Object.freeze({'hand-grab':handGrab,'bomb-drop':bombDrop,'sword-slice':swordSlice,'paw-grab':pawGrab,'tv-remote':tvRemote,eraser,vacuum,plunger,snackman,boxing,cars});
const artwork={
 'hand-grab':['hand-grab-light.png','hand-grab-dark.png'],'bomb-drop':['bomb.png'],'sword-slice':['sword.png'],
 'paw-grab':['paw-grab-light.png','paw-grab-dark.png'],'tv-remote':['tv-remote.png'],eraser:['pencil.png'],vacuum:['vacuum-back.png','vacuum-front.png'],
 plunger:['plunger.png'],snackman:['snackman.gif'],boxing:['boxing-glove.png'],cars:['tire.png']
};
export function createEliminationHost(root){
 const layer=el('div','finale-effects-layer');layer.setAttribute('aria-hidden','true');root.append(layer);
 const animations=new Set(),pauses=new Set(),preloaded=new Map();let disposed=false;
 const canceled=()=>{if(disposed)throw Error('Elimination canceled')};
 function animate(node,frames,duration,{easing='ease-in-out',delay=0,commit=true}={}){
  canceled();if(!node.animate){if(commit)for(const [k,v] of Object.entries(frames.at(-1)))if(k!=='offset'&&k!=='easing')node.style[k]=v;return Promise.resolve()}
  const a=node.animate(frames,{duration,easing,delay,fill:'both'});animations.add(a);if(pauses.size)a.pause();
  return a.finished.then(()=>{canceled();const last=frames.at(-1);if(commit)for(const [k,v] of Object.entries(last))if(k!=='offset'&&k!=='easing')node.style[k]=v;a.cancel();animations.delete(a)},e=>{animations.delete(a);throw e});
 }
 const rect=node=>{const a=root.getBoundingClientRect(),b=node.getBoundingClientRect();return {x:b.left-a.left,y:b.top-a.top,w:b.width,h:b.height}};
 const position=(node,x,y,w,h)=>{Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});layer.append(node);return node};
 const ctx={rect,animate,get width(){return root.clientWidth},get height(){return root.clientHeight},
  sprite:(name,x,y,w,h)=>position(img('quiz/'+name,'finale-sprite'),x,y,w,h),
  shape:(cls,x,y,w,h)=>position(el('span',cls),x,y,w,h),
  square:(x,y,size,color)=>{const p=position(el('span','finale-square'),x,y,size,size);p.style.background=color;return p},
  clone:(card,side)=>{const {x,y,w,h}=rect(card),p=el('div','finale-card finale-card-copy');p.style.background=getComputedStyle(card).backgroundColor;p.style.color=getComputedStyle(card).color;p.style.borderRadius=getComputedStyle(card).borderRadius;p.append(card.firstElementChild.cloneNode(true));if(side)p.style.clipPath=side==='left'?'inset(0 50% 0 0)':'inset(0 0 0 50%)';if(card.classList.contains('selected'))p.classList.add('selected');return position(p,x,y,w,h)},
  hide:card=>{card.style.visibility='hidden';card.setAttribute('aria-hidden','true')}
 };
 const wait=(node,ms)=>animate(node,[{opacity:1},{opacity:1}],ms,{commit:false});
 const pop=(node,delay=0)=>animate(node,POP_FRAMES,450,{delay,easing:'ease-out',commit:false});
 return {pop,preload(name){for(const filename of artwork[name]??[])if(!preloaded.has(filename))preloaded.set(filename,img('quiz/'+filename))},async run(name,cards,correct,{quick=false,question=null,slots=[]}={}){
  try{
   if(!quick)await wait(correct,250);
   const effect=registry[name],state={slots,direction:Math.random()<.5?1:-1};
   if(!quick&&effect.begin)await effect.begin(ctx,cards,state);
   for(let i=0;i<cards.length;i++){canceled();if(quick)ctx.hide(cards[i]);else{await effect(ctx,cards[i],i,state);if(i<cards.length-1)await wait(correct,120)}}
   if(!quick&&effect.end)await effect.end(ctx,state);
   layer.replaceChildren();
   canceled();correct.classList.add('finale-survivor');
   if(!quick)await animate(correct,[{transform:'scale(1)'},{transform:'scale(1.055)',offset:.48},{transform:'scale(1)'}],450,{easing:'ease-out',commit:false});
   await wait(correct,quick?650:1000);canceled();
   if(!quick)await Promise.all([correct,question].filter(Boolean).map(node=>animate(node,[{opacity:1},{opacity:0}],240)));
   return !disposed;
  }catch(e){if(!disposed){for(const a of animations)a.cancel();animations.clear();layer.replaceChildren();for(const card of cards)ctx.hide(card);return true}return false}
 },animate,setPaused(reason,value){if(value)pauses.add(reason);else pauses.delete(reason);for(const a of animations){if(pauses.size)a.pause();else a.play()}},
 destroy(){disposed=true;for(const a of animations)a.cancel();animations.clear();preloaded.clear();layer.remove()}};
}
