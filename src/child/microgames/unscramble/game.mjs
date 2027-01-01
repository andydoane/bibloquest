import {el} from '../../ui-shell.mjs';
import {COLORS} from '../../layout.mjs';
import {shuffle} from '../../question-engine.mjs';
import {UNSCRAMBLE} from './config.mjs';
import {wordLetters,scrambleLayout} from './geometry.mjs';
const palette=[COLORS.red,COLORS.orange,COLORS.yellow,COLORS.green,COLORS.blue,COLORS.purple];
const px=n=>n+'px';
export function createUnscramble({root,word,options,answer,retryStep,config:overrides}){
 const config=UNSCRAMBLE.configure(overrides),letters=wordLetters(word?.label)??[];
 const field=el('div','unscramble-game'),progress=el('div','unscramble-progress'),scene=el('div','unscramble-letters'),fallback=el('div','unscramble-fallback');
 progress.setAttribute('aria-label','Word progress');progress.setAttribute('aria-live','polite');
 field.append(progress,scene,fallback);root.append(field);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const colors=shuffle(palette),order=shuffle(letters.map((_,i)=>i));
 const tiles=letters.map((letter,i)=>{
  const node=el('button','unscramble-letter'),glyph=el('span','unscramble-glyph',letter);
  node.type='button';node.dataset.letter=letter;node.setAttribute('aria-label',letter);const color=colors[i%colors.length];node.style.setProperty('--tile-color',color);node.style.color=color===COLORS.yellow?COLORS.charcoal:'#ffffff';const art=el('span','unscramble-tile');art.append(glyph);node.append(art);scene.append(node);
  const t={node,glyph,art,letter,used:false,delay:order.indexOf(i)};node.addEventListener('click',()=>select(t));return t
 });
 const slots=letters.map(()=>{const n=el('span','unscramble-slot');progress.append(n);return n});
 const alternatives=options.map((o,i)=>{const b=el('button','pill question-choice',o.label);b.type='button';b.style.background=palette[i%palette.length];b.addEventListener('click',()=>{if(ready())answer(o.id)});fallback.append(b);return b});
 let running=false,blocked=false,disposed=false,settled=false,age=0,raf=null,last=null,completed=0,transfer=null,finalTile=null,useFallback=false,plan=null,signature='',pendingLayout=false;
 function ready(){return running&&!blocked&&!disposed&&!settled&&!transfer&&(useFallback||entranceDone())}
 function entranceDone(){return motion.matches||age>=Math.max(0,letters.length-1)*config.staggerMs+config.popMs}
 function sync(){if(!disposed&&!blocked&&!settled&&!useFallback&&(transfer?.done||running&&(transfer||!entranceDone()))){if(raf===null)raf=requestAnimationFrame(frame)}else{if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}}
 function draw(){
  field.dataset.fallback=String(useFallback);progress.hidden=scene.hidden=useFallback;fallback.hidden=!useFallback;
  slots.forEach((n,i)=>{n.textContent=i<completed?letters[i]:''});
  progress.setAttribute('aria-label','Word progress: '+completed+' of '+letters.length+' letters');
  tiles.forEach(t=>{
   const elapsed=age-t.delay*config.staggerMs,p=motion.matches?1:config.popMs?Math.max(0,Math.min(1,elapsed/config.popMs)):Number(elapsed>=0);
   const scale=p<.65?1.15*p/.65:1.15-.15*(p-.65)/.35;
   t.node.hidden=t.used||transfer?.tile===t;t.node.disabled=!ready()||t.node.hidden;
   t.art.style.transform='scale('+(scale/1.15)+')';t.art.style.opacity=p>0?'1':'0';
  });
  alternatives.forEach(b=>b.disabled=!ready());
 }
 function layout(force=false){
  if(disposed||settled)return;if(transfer){pendingLayout=true;return}
  const {width,height}=field.getBoundingClientRect();if(!width||!height)return;
  const sig=[width,height,config.letterSize,config.squareSize,config.separation].join(':');if(!force&&sig===signature)return;signature=sig;
  plan=letters.length?scrambleLayout(letters.length,width,height,config):null;useFallback=!plan;
  if(plan){field.style.setProperty('--unscramble-square',px(plan.square));field.style.setProperty('--unscramble-gap',px(plan.gap));field.style.setProperty('--unscramble-font',px(plan.size));scene.style.height=px(plan.fieldHeight);
   tiles.forEach((t,i)=>{const p=plan.points[i];t.node.style.left=px(p.x);t.node.style.top=px(p.y);t.node.style.width=t.node.style.height=px(plan.tile)})
  }
  draw();sync();
 }
 function finishTransfer(){
  const t=transfer;if(!t)return;transfer=null;t.node?.remove();t.tile.used=true;completed++;
  if(pendingLayout){pendingLayout=false;layout(true)}draw();t.done?.();sync();
 }
 function beginTransfer(tile,done){
  if(motion.matches||!config.transferMs){tile.used=true;completed++;draw();done?.();return}
  const a=field.getBoundingClientRect(),from=tile.node.getBoundingClientRect(),to=slots[completed].getBoundingClientRect();
  const node=el('span','unscramble-transfer',tile.letter);node.setAttribute('aria-hidden','true');node.style.color=tile.node.style['--tile-color']||tile.node.style.getPropertyValue?.('--tile-color')||COLORS.charcoal;field.append(node);
  transfer={tile,node,done,age:0,from:{x:from.left+from.width/2-a.left,y:from.top+from.height/2-a.top},to:{x:to.left+to.width/2-a.left,y:to.top+to.height/2-a.top}};
  drawTransfer(0);draw();sync();
 }
 function drawTransfer(p){
  const t=transfer,ease=p*p*(3-2*p),x=t.from.x+(t.to.x-t.from.x)*ease,y=t.from.y+(t.to.y-t.from.y)*ease;
  t.node.style.left=px(x);t.node.style.top=px(y);t.node.style.fontSize=px(plan.size+(plan.square*.66-plan.size)*ease);
  if(p>=.8)t.node.style.color=COLORS.charcoal;
 }
 function select(tile){
  if(!ready()||useFallback||tile.used)return;
  if(tile.letter!==letters[completed]){retryStep?.();return}
  if(completed===letters.length-1){finalTile=tile;if(!answer(word.id))finalTile=null}
  else beginTransfer(tile);
 }
 function frame(ts){
  raf=null;if(disposed||blocked||settled)return;
  const dt=last===null?0:Math.min(50,Math.max(0,ts-last));last=ts;
  if(transfer){transfer.age+=dt;const p=Math.min(1,transfer.age/Math.max(1,config.transferMs));drawTransfer(p);if(p===1)finishTransfer()}
  else if(running){age+=dt;draw()}
  sync();
 }
 const resize=new ResizeObserver(()=>layout());resize.observe(field);
 const motionChange=()=>{if(motion.matches&&transfer)finishTransfer();draw();sync()};motion.addEventListener?.('change',motionChange);
 return {
  start(){layout(true);draw()},resume(){running=true;draw();sync()},pause(){running=false;draw();sync()},
  setBlocked(v){blocked=v;draw();sync()},
  react(id,result,done){if(finalTile&&result==='correct'){const tile=finalTile;finalTile=null;beginTransfer(tile,done)}else done()},
  settle(result){settled=result==='correct';draw();sync()},
  configure(next){Object.assign(config,next);layout(false);draw();sync()},
  destroy(){disposed=true;if(raf!==null)cancelAnimationFrame(raf);raf=null;resize.disconnect();motion.removeEventListener?.('change',motionChange);transfer?.node.remove();transfer=null;field.remove()}
 };
}
