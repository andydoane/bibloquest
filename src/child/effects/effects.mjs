// Shared named visual effects. Scope owns every transient node and animation.
export const EFFECT_NAMES=Object.freeze(['burst','slash','poof','firework','sparkle','pop','shake','wiggle','pulse']);
export function emitBurst(target,{count=8,gentle=false,geometry=null,ember=false,splat=false}={}){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return [];
 const nodes=[],rand=(a,b)=>a+Math.random()*(b-a),baseAngle=splat?rand(0,Math.PI*2):0;
 for(let i=0;i<count;i++){
  const spark=document.createElement('span');spark.className='shared-spark'+(gentle?' gentle':'');spark.style.setProperty('--angle',i*360/count+'deg');spark.setAttribute('aria-hidden','true');
  if(splat&&geometry){
   // Adapt the owner's Verse Splat wrong-tap radial particles to the selected blob.
   const spread=geometry.spread*rand(.92,1.08),a=baseAngle+i*Math.PI*2/count+rand(-.10,.10),distance=rand(spread*.62,spread*1.08),size=rand(spread*.10,spread*.18);
   spark.style.setProperty('--fragment-size',size+'px');spark.style.setProperty('--fragment-color',geometry.color);
   spark.style.setProperty('--splat-x',Math.cos(a)*distance+'px');spark.style.setProperty('--splat-y',Math.sin(a)*distance+'px');
   spark.style.setProperty('--splat-duration',rand(420,620)+'ms');
  }else if(ember&&geometry){
   const {height:h,emberStart=0}=geometry,index=i+emberStart;
   spark.style.setProperty('--fragment-size',Math.max(3,h*.07)+'px');
   spark.style.setProperty('--ember-x',((index%5)-2)*h*.13+'px');
   spark.style.setProperty('--ember-y',((index%7)/7-.5)*h+'px');
   spark.style.setProperty('--fragment-color',['#ff5a51','#ffa351','#ffc751'][index%3]);
  }else if(geometry){
   const {width:w,height:h,color}=geometry,a=i*Math.PI*2/count;
   // Match the Finale bomb's fragment size/count and spread, with circles.
   const diameter=Math.max(10,h*.18);
   spark.style.setProperty('--fragment-size',diameter+'px');
   spark.style.setProperty('--fragment-color',color);
   spark.style.setProperty('--fragment-start-x',(i%5-2)*w*.13+'px');
   spark.style.setProperty('--fragment-start-y',(i%3-1)*h*.24+'px');
   spark.style.setProperty('--fragment-mid-x',Math.cos(a)*w*.48+'px');
   spark.style.setProperty('--fragment-mid-y',Math.sin(a)*h*1.4+'px');
   spark.style.setProperty('--fragment-end-x',Math.cos(a)*w*.9+'px');
   spark.style.setProperty('--fragment-end-y',(Math.sin(a)*h*2+h*2.2)+'px');
  }
  target.append(spark);
  spark.addEventListener('animationend',()=>spark.remove(),{once:true});nodes.push(spark);
 }return nodes;
}
export function createEffects(root,{reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
 const live=new Set(),cleanups=new Set(),activeMotion=new WeakMap();let disposed=false;
 function remove(node){live.delete(node);node.remove()}
 function play(name,{x=.5,y=.5,intensity='normal',angle=-35,anchor=null,variant='default',geometry=null,count=null}={}){
  if(disposed||reducedMotion()||!['burst','slash','poof','firework','sparkle'].includes(name))return null;
  const dirt=name==='burst'&&variant==='dirt',answer=name==='burst'&&variant==='answer'&&geometry,ember=name==='burst'&&variant==='ember'&&geometry,splat=name==='burst'&&variant==='splat'&&geometry;
  if(dirt){
   if(!anchor||!root.contains(anchor))return null;
   const bursts=[...live].filter(n=>n.classList.contains('effect-dirt'));
   if(bursts.length>=4)remove(bursts[0]);
  }
  const node=document.createElement('span');node.className='effect-instance effect-'+name+(dirt?' effect-dirt':answer?' effect-answer-burst':ember?' effect-ember':splat?' effect-splat-burst':'');node.setAttribute('aria-hidden','true');
  node.style.left=Math.max(0,Math.min(1,x))*100+'%';node.style.top=Math.max(0,Math.min(1,y))*100+'%';
  if(dirt){node.style.left=anchor.style.left;node.style.top=anchor.style.top}
  if(name==='slash')node.style.setProperty('--slash-angle',Number.isFinite(angle)?angle+'deg':'-35deg');
  root.append(node);live.add(node);
  if(name==='burst'||name==='firework')emitBurst(node,{count:count??(splat?7+Math.floor(Math.random()*4):answer?22:dirt||intensity==='small'?5:name==='firework'?12:intensity==='large'?16:8),gentle:intensity==='small',geometry:answer||ember||splat?geometry:null,ember,splat});
  node.addEventListener('animationend',e=>{if(e.target===node)remove(node)});return node;
 }
 function animate(target,name){
  if(disposed||reducedMotion()||!['pop','shake','wiggle','pulse'].includes(name)||!root.contains(target))return;
  activeMotion.get(target)?.();const cls='effect-motion-'+name;target.classList.remove(cls);void target.offsetWidth;target.classList.add(cls);
  const done=e=>{if(e&&e.target!==target)return;target.classList.remove(cls);target.removeEventListener('animationend',done);cleanups.delete(done);activeMotion.delete(target)};
  activeMotion.set(target,done);cleanups.add(done);target.addEventListener('animationend',done);
 }
 function clear(){for(const n of live)n.remove();live.clear();for(const done of [...cleanups])done()}
 return {play,animate,clear,destroy(){disposed=true;clear()}};
}

// Shared pop shape for awaitable, staggered animations. Existing CSS check-pop uses the same scales.
export const POP_FRAMES=Object.freeze([{transform:'scale(.75)',opacity:0,offset:0},{transform:'scale(1.16)',opacity:1,offset:.55},{transform:'scale(1)',opacity:1,offset:1}]);

export function staggeredPop(nodes,pop,interval=120){return Promise.all(nodes.map((node,i)=>pop(node,i*interval)))}
