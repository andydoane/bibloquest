import {img,el} from '../../ui-shell.mjs';
import {handGrab} from './hand-grab.mjs';
import {bombDrop} from './bomb-drop.mjs';
import {swordSlice} from './sword-slice.mjs';
export const registry=Object.freeze({'hand-grab':handGrab,'bomb-drop':bombDrop,'sword-slice':swordSlice});
export function createEliminationHost(root){
 const layer=el('div','finale-effects-layer');layer.setAttribute('aria-hidden','true');root.append(layer);
 const animations=new Set(),pauses=new Set();let disposed=false;
 const canceled=()=>{if(disposed)throw Error('Elimination canceled')};
 function animate(node,frames,duration){
  canceled();if(!node.animate){Object.assign(node.style,frames.at(-1));return Promise.resolve()}
  const a=node.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'});animations.add(a);if(pauses.size)a.pause();
  return a.finished.then(()=>{canceled();const last=frames.at(-1);for(const [k,v] of Object.entries(last))if(k!=='offset')node.style[k]=v;a.cancel();animations.delete(a)},e=>{animations.delete(a);throw e});
 }
 const rect=node=>{const a=root.getBoundingClientRect(),b=node.getBoundingClientRect();return {x:b.left-a.left,y:b.top-a.top,w:b.width,h:b.height}};
 const position=(node,x,y,w,h)=>{Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});layer.append(node);return node};
 const ctx={rect,animate,get width(){return root.clientWidth},get height(){return root.clientHeight},
  sprite:(name,x,y,w,h)=>position(img('quiz/'+name,'finale-sprite'),x,y,w,h),
  square:(x,y,size,color)=>{const p=position(el('span','finale-square'),x,y,size,size);p.style.background=color;return p},
  clone:(card,side)=>{const {x,y,w,h}=rect(card),p=el('div','finale-card finale-card-copy');p.style.background=getComputedStyle(card).backgroundColor;p.style.color=getComputedStyle(card).color;p.style.borderRadius=getComputedStyle(card).borderRadius;p.append(card.firstElementChild.cloneNode(true));p.style.clipPath=side==='left'?'inset(0 50% 0 0)':'inset(0 0 0 50%)';return position(p,x,y,w,h)},
  hide:card=>{card.style.visibility='hidden';card.setAttribute('aria-hidden','true')}
 };
 return {async run(name,cards,correct,{quick=false}={}){
  try{
   if(!quick)await animate(correct,[{opacity:1},{opacity:1}],180);
   for(let i=0;i<cards.length;i++){canceled();if(quick)ctx.hide(cards[i]);else await registry[name](ctx,cards[i],i)}
   canceled();correct.classList.add('finale-survivor');await animate(correct,[{opacity:1},{opacity:1}],quick?650:1100);canceled();
   if(!quick)await animate(correct,[{opacity:1},{opacity:0}],200);
   return !disposed;
  }catch(e){if(!disposed){for(const card of cards)ctx.hide(card);return true}return false}
 },animate,setPaused(reason,value){if(value)pauses.add(reason);else pauses.delete(reason);for(const a of animations){if(pauses.size)a.pause();else a.play()}},
 destroy(){disposed=true;for(const a of animations)a.cancel();animations.clear();layer.remove()}};
}
