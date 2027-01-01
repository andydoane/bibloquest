import {el} from '../../ui-shell.mjs';
import {COLORS} from '../../layout.mjs';
import {DOOR} from './config.mjs';
import {doorLayout,registerKnock,knockPose,wrongPose} from './geometry.mjs';
const palette=[COLORS.yellow,COLORS.blue,COLORS.green,COLORS.orange],px=n=>n+'px';
const defaultLoad=options=>import('./renderer.mjs').then(m=>m.loadDoorRenderer(options));
export function createKnockDoor({root,options,chooseOptions=()=>options,questionKind,answer,preferences={},config:overrides,loadRenderer=defaultLoad,now=()=>performance.now()}){
 const config=DOOR.configure(overrides),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const field=el('div','door-game'),status=el('p','door-status','Loading doors…'),board=el('div','door-board'),fallback=el('div','door-fallback');
 status.setAttribute('role','status');board.hidden=fallback.hidden=true;field.append(status,board,fallback);root.append(field);
 const measuring=document.createElement('canvas'),ctx=measuring.getContext?.('2d');
 const measure=(s,f)=>{if(!ctx)return s.length*f*.56;ctx.font='900 '+f+'px '+(getComputedStyle(field).fontFamily||'Nunito,sans-serif');return ctx.measureText(s).width};
 const color=o=>questionKind==='trueFalse'?(o.id==='true'?COLORS.green:COLORS.red):palette[options.findIndex(p=>p.id===o.id)%palette.length];
 let renderer=null,loading=true,failed=false,disposed=false,running=false,blocked=false,settled=false,raf=null,last=null,loadTimer=null,sequence=null,knock=null,reaction=null,plan=null,chosen=null,signature='',buttons=[],alternatives=[],pendingLayout=false;
 const controller=new AbortController();
 function ready(){return running&&!blocked&&!disposed&&!settled&&!loading&&!reaction}
 function resetKnock(){sequence=null;if(knock){renderer?.transform(knock.id);knock=null;renderer?.render()}}
 function refresh(){for(const b of [...buttons,...alternatives])b.disabled=!ready();status.hidden=!loading}
 function showFallback(){
  const opts=chosen??options;board.hidden=true;fallback.hidden=false;fallback.replaceChildren();alternatives=[];
  for(const o of opts){const b=el('button','pill door-static-choice',o.label);b.type='button';b.dataset.answer=o.id;b.style.background=color(o);b.addEventListener('click',()=>{if(ready())answer(o.id)});fallback.append(b);alternatives.push(b)}
  refresh();
 }
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){if(!disposed&&!blocked&&(reaction||running&&knock)){if(raf===null)raf=requestAnimationFrame(frame)}else stop()}
 function setRect(n,r){n.style.left=px(r.x);n.style.top=px(r.y);n.style.width=px(r.w);n.style.height=px(r.h)}
 function layout(force=false){
  if(disposed||settled||loading)return;
  if(reaction){pendingLayout=true;return}
  if(failed||!renderer){showFallback();return}
  const {width,height}=field.getBoundingClientRect();if(!width||!height){showFallback();return}
  const sig=JSON.stringify([width,height,config.scale,config.labelGap,config.columnGap,config.rowGap]);if(!force&&sig===signature)return;signature=sig;
  resetKnock();
  plan=null;
  if(chosen)plan=doorLayout(chosen,width,height,renderer.aspect,config,measure);
  else for(let count=Math.min(4,options.length);count>=2;count--){const set=chooseOptions(count),fit=doorLayout(set,width,height,renderer.aspect,config,measure);if(fit){chosen=set;plan=fit;break}}
  if(!plan){showFallback();return}
  board.hidden=false;fallback.hidden=true;board.replaceChildren(renderer.canvas);buttons=[];alternatives=[];
  field.style.setProperty('--door-font',px(plan.font));
  for(const spec of plan.items){
   const {o,label,door,lines}=spec,tag=el('div','door-label',lines.join('\n')),b=el('button','door-hit');
   tag.style.background=color(o);setRect(tag,label);setRect(b,door);
   b.type='button';b.dataset.answer=o.id;b.setAttribute('aria-label','Knock on the door for '+o.label);
   b.addEventListener('click',e=>tap(o.id,e.detail===0));board.append(tag,b);buttons.push(b);
  }
  renderer.layout(width,height,plan.items);renderer.render();refresh();sync();
 }
 function tap(id,keyboard=false){
  if(!ready()||!plan)return;
  if(keyboard||preferences.singleTap){answer(id);return}
  const step=registerKnock(sequence,id,now(),config);sequence=step.next;
  if(knock&&knock.id!==id)renderer.transform(knock.id);
  knock={id,age:0};if(!motion.matches){renderer.transform(id,knockPose(.35,config.knockIntensity));renderer.render()}else knock=null;
  if(step.complete){answer(id);return}sync();
 }
 function finishReaction(){
  const r=reaction;if(!r)return;reaction=null;
  if(renderer){renderer.transform(r.id);if(r.result==='correct')renderer.pose(r.id,renderer.duration);renderer.render()}
  r.done();sync();
 }
 function frame(ts){
  raf=null;if(disposed||blocked)return;
  const dt=last===null?0:Math.min(50,Math.max(0,ts-last));last=ts;
  if(reaction){
   const r=reaction;r.age+=dt;
   if(!renderer){finishReaction();return}
   if(r.result==='correct'){const time=Math.min(renderer.duration,r.age*config.openingSpeed/1000);renderer.pose(r.id,time);if(time>=renderer.duration){finishReaction();return}}
   else{const p=Math.min(1,r.age/config.wobbleMs);renderer.transform(r.id,wrongPose(p,config.wobbleIntensity));if(p>=1){finishReaction();return}}
   renderer.render();
  }else if(knock&&running){knock.age+=dt;const p=Math.min(1,knock.age/config.knockMs);renderer.transform(knock.id,knockPose(p,config.knockIntensity));renderer.render();if(p>=1)knock=null}
  sync();
 }
 function fail(){
  if(disposed||failed)return;failed=true;loading=false;clearTimeout(loadTimer);controller.abort();resetKnock();renderer?.destroy();renderer=null;plan=null;showFallback();
  if(reaction)finishReaction();refresh();sync();
 }
 function start(){
  loadTimer=setTimeout(fail,10000);
  Promise.resolve().then(()=>loadRenderer({signal:controller.signal,onLost:fail})).then(value=>{
   if(disposed||failed){value.destroy();return}
   clearTimeout(loadTimer);renderer=value;loading=false;layout(true);refresh();
  }).catch(fail);
 }
 const resize=new ResizeObserver(()=>layout());resize.observe(field);
 const motionChanged=()=>{if(motion.matches){resetKnock();if(reaction)finishReaction()}sync()};motion.addEventListener?.('change',motionChanged);
 document.fonts?.ready.then(()=>{if(!disposed)layout(true)});
 return {
  start,resume(){running=true;refresh();sync()},pause(){running=false;resetKnock();refresh();sync()},
  setBlocked(value){blocked=value;if(value)resetKnock();refresh();sync()},
  react(id,result,done){
   if(!renderer||!plan||!chosen?.some(o=>o.id===id)){done();return}
   reaction={id,result,done,age:0};refresh();
   if(motion.matches){finishReaction();return}sync();
  },
  settle(result){settled=result==='correct';resetKnock();if(!settled&&pendingLayout){pendingLayout=false;layout(true)}refresh();sync()},
  settings(){return [{type:'toggle',label:'Single-tap answers (no rhythm)',value:preferences.singleTap===true,setValue:v=>{preferences.singleTap=v;resetKnock();sync()}}]},
  configure(next){Object.assign(config,next);resetKnock();layout(true);sync()},
  destroy(){if(disposed)return;disposed=true;clearTimeout(loadTimer);controller.abort();stop();resize.disconnect();motion.removeEventListener?.('change',motionChanged);renderer?.destroy();renderer=null;reaction=null;field.remove()}
 };
}
