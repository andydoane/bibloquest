import {el} from '../../ui-shell.mjs';
import {COLORS} from '../../layout.mjs';
import {createEffects} from '../../effects/effects.mjs';
import {artworkImage} from '../shared/connection-art.mjs';
import {FOOT_FILES} from '../shared/elimination-art.mjs';
import {STEP} from './config.mjs';

const colors=['orange','yellow','green','blue','purple'];
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{const t=clamp(v);return t*t*(3-2*t)};
export function nextFoot(preferences,override=0,random=Math.random){
 if(override)return FOOT_FILES[override-1];
 // Session-only shuffled bag; alternate skin tones, with both footwear
 // choices per bag. Prefer a different asset at the bag boundary.
 if(!preferences.footBag?.length){
  const light=[FOOT_FILES[0],FOOT_FILES[2]],dark=[FOOT_FILES[1],FOOT_FILES[3]];
  if(random()<.5)light.reverse();if(random()<.5)dark.reverse();
  const darkFirst=preferences.lastFoot?light.includes(preferences.lastFoot):random()<.5;
  preferences.footBag=darkFirst?[dark[0],light[0],dark[1],light[1]]:[light[0],dark[0],light[1],dark[1]];
 }
 const file=preferences.footBag.shift();preferences.lastFoot=file;return file;
}
export function stompPose(age,config,reduced=false){
 if(reduced)return {travel:0,squash:1,impact:false,done:age>=150};
 const {descentMs:d,squashMs:s,holdMs:h,retractMs:r,squash}=config;
 if(age<d)return {travel:ease(age/d),squash:1,impact:false,done:false};
 if(age<d+s)return {travel:1,squash:1-(1-squash)*ease((age-d)/s),impact:true,done:false};
 if(age<d+s+h)return {travel:1,squash,impact:true,done:false};
 return {travel:1-ease((age-d-s-h)/r),squash,impact:true,done:age>=d+s+h+r};
}
export function createStepAnswer({root,animationRoot=root,options,answer,config:overrides,preferences={},controls={}}){
 const config=STEP.configure(overrides),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const field=el('div','step-game'),stage=el('div','step-answers');field.append(stage);root.append(field);
 const layer=el('div','microgame-animation-layer step-layer');animationRoot.append(layer);
 const effects=createEffects(layer);
 let running=false,blocked=false,disposed=false,awaiting=false,settled=false,submitting=false,reaction=null,selected=null,raf=null,last=null,foot=null;
 const targets=options.map((o,i)=>{
  const b=el('button','step-target'),art=el('span','pill step-label',o.label);
  const color=colors[i%colors.length];art.dataset.color=color;b.dataset.answer=o.id;b.type='button';b.append(art);stage.append(b);
  const t={id:o.id,b,art,color:COLORS[color]};b.addEventListener('click',()=>select(t));return t;
 });
 function available(){return running&&!blocked&&!disposed&&!awaiting&&!settled&&!submitting&&!reaction}
 function select(t){
  if(!available())return;
  selected=t;submitting=true;
  if(!answer(t.id)){selected=null;submitting=false;draw()}
 }
 function layout(){
  const screen=layer.getBoundingClientRect(),u=Math.min(screen.height/100,screen.width*.025);
  const row=Math.max(44,Math.min(32,Math.max(16,3.2*u))*1.1+2*Math.max(5,Math.min(12,u))+4)*config.rowHeight;
  field.style.setProperty('--step-row',row+'px');field.style.setProperty('--step-gap',row*config.rowSpacing+'px');
 }
 function draw(){
  if(disposed)return;
  layer.dataset.gamePaused=String(blocked||!running&&!reaction);
  for(const t of targets){
   t.b.disabled=!available();t.b.style.visibility=settled?'hidden':'';
   t.art.style.transform=awaiting&&selected===t&&!motion.matches?'scaleY('+config.squash+')':'';
   t.art.classList.toggle('step-reduced',motion.matches&&selected===t&&(!!reaction||awaiting));
  }
  if(!reaction||!selected||!foot)return;
  const pose=stompPose(reaction.age,reaction.config,motion.matches),a=selected.b.getBoundingClientRect(),b=layer.getBoundingClientRect();
  const width=a.width*reaction.config.footScale,height=width*2141/884;
  const x=a.left+a.width/2-b.left;
  const impactBottom=a.bottom-a.height*pose.squash-b.top;
  const y=-height+(impactBottom+height)*pose.travel;
  foot.style.width=width+'px';foot.style.height=height+'px';foot.style.left=x+'px';foot.style.top=y+'px';foot.hidden=motion.matches;
  // Top is the moving foot's bottom coordinate; its image is translated
  // up by its own height. Restrict squashing to the inner visual.
  selected.art.style.transform='scaleY('+pose.squash+')';
  if(pose.impact&&!reaction.burst){
   reaction.burst=true;effects.play('burst',{variant:'answer',x:x/Math.max(1,b.width),y:(a.bottom-b.top-a.height/2)/Math.max(1,b.height),geometry:{width:a.width,height:a.height,color:selected.color},count:reaction.config.particles});
  }
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){if(disposed||blocked||!reaction){stop();return}if(raf===null)raf=requestAnimationFrame(frame)}
 function finish(){
  const done=reaction?.done;if(!done)return;
  reaction=null;awaiting=true;foot?.remove();foot=null;effects.clear();stop();draw();done();
 }
 function frame(ts){raf=null;if(disposed||blocked||!reaction)return;reaction.age+=last===null?0:Math.min(50,ts-last);last=ts;draw();if(stompPose(reaction.age,reaction.config,motion.matches).done)finish();else sync()}
 const resize=new ResizeObserver(()=>{layout();draw()});resize.observe(field);resize.observe(animationRoot);stage.addEventListener('scroll',draw,{passive:true});
 const motionChange=()=>{if(motion.matches)effects.clear();draw();sync()};motion.addEventListener?.('change',motionChange);
 layout();draw();
 return {
  start(){layout();draw()},
  resume(){if(disposed||settled)return;running=true;draw();sync()},
  pause(){running=false;draw();sync()},
  setBlocked(value){blocked=value;draw();sync()},
  configure(next){Object.assign(config,next);layout();draw()},
  react(id,result,done){
   if(disposed)return;
   selected=targets.find(t=>t.id===id);submitting=false;if(!selected){done();return}
   const file=nextFoot(preferences,controls.playground?config.footVariant:0);
   foot=artworkImage(file);foot.className='step-foot';layer.append(foot);
   reaction={age:0,config:{...config},done,burst:false};draw();sync();
  },
  settle(result){settled=result==='correct';awaiting=false;submitting=false;reaction=null;selected=null;foot?.remove();foot=null;effects.clear();stop();draw()},
  destroy(){disposed=true;running=false;stop();resize.disconnect();motion.removeEventListener?.('change',motionChange);effects.destroy();field.remove();layer.remove();reaction=null;foot=null}
 };
}
