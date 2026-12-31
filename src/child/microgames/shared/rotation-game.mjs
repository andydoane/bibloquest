import {el} from '../../ui-shell.mjs';
import {COLORS} from '../../layout.mjs';
import {artworkImage} from './connection-art.mjs';
import {alignment,normalize,arcPath,sectorPath,wheelLayout} from './rotation-geometry.mjs';
let instance=0;
function svg(tag,attrs={},content){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,value] of Object.entries(attrs))n.setAttribute(key,String(value));if(content!==undefined)n.textContent=content;return n}
export function createRotationGame({root,options,answer,mode,config,preferences={},controls={}}){
 const arrow=mode==='arrow',motion=matchMedia('(prefers-reduced-motion: reduce)'),prefix='rotation-'+(++instance);
 const field=el('div','rotation-game rotation-'+mode),center=el('div','rotation-center'),wheel=svg('svg',{'aria-hidden':'true'}),rotor=svg('g');
 wheel.append(rotor);center.append(wheel);
 const tool=el('button','rotation-control'),art=artworkImage(arrow?'rotation-arrow.png':'rotation-ball.png');
 tool.type='button';tool.append(art);center.append(tool);if(!arrow){const marker=el('div','rotation-alignment-arrow');marker.setAttribute('aria-hidden','true');center.append(marker);const overlay=artworkImage('rotation-ball-overlay.png');overlay.className='rotation-overlay';center.append(overlay)}
 const pills=options.map((o,i)=>{const p=el('button','pill rotation-choice',o.label);p.type='button';p.dataset.color=i?'blue':'yellow';p.dataset.answer=o.id;p.addEventListener('click',e=>{if(running&&!blocked&&!settled&&(alternative()||e.detail===0)){stopMotion();angle=arrow?(i?90:270):i*180;selected=i;draw()}});return p});
 field.append(pills[0],center,pills[1]);root.append(field);
 let running=false,blocked=false,disposed=false,settled=false,spinning=false,selected=null,angle=arrow?0:90,snap=null,raf=null,last=null,held=null,fit=null;
 let autoStarted=false;
 const alternative=()=>motion.matches||preferences.staticSelection===true||!arrow&&!fit;
 const ready=()=>running&&!blocked&&!settled&&!disposed;
 function stopFrame(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){if(ready()&&!alternative()&&(spinning||snap)){if(raf===null)raf=requestAnimationFrame(frame)}else stopFrame()}
 function stopMotion(){spinning=false;snap=null;stopFrame()}
 function release(){const id=held;held=null;if(id!==null)try{if(tool.hasPointerCapture(id))tool.releasePointerCapture(id)}catch{}}
 function startSpin(){if(!ready()||alternative())return;selected=null;snap=null;spinning=true;draw();sync()}
 function stopSpin(){if(!spinning)return;spinning=false;const a=alignment(angle,mode,config.snapTolerance);selected=null;
  if(a){if(config.snapMs&&Math.abs(a.delta)>.001)snap={from:angle,delta:a.delta,index:a.index,elapsed:0};else{angle=normalize(angle+a.delta);selected=a.index}}
  draw();sync();
 }
 function submit(){if(ready()&&!spinning&&!snap&&selected!==null)answer(options[selected].id)}
 function draw(){
  const alt=alternative();field.dataset.static=String(alt);field.dataset.spinning=String(spinning);field.dataset.selected=selected===null?'':String(selected);
  rotor.setAttribute('transform','rotate('+angle+')');art.style.transform='rotate('+angle+'deg)';
  tool.disabled=!ready()||alt;tool.setAttribute('aria-label',arrow?(spinning?'Stop arrow':'Start arrow'):'Hold to rotate answers');tool.setAttribute('aria-pressed',String(spinning));
  pills.forEach((p,i)=>{p.disabled=!ready();p.setAttribute('aria-pressed',String(selected===i));p.classList.toggle('rotation-selected',selected===i);p.tabIndex=ready()?0:-1});
  controls.updateAction?.(settled?null:'Check Answer',submit,{enabled:ready()&&!spinning&&!snap&&selected!==null});
 }
 function frame(ts){raf=null;if(!ready()||alternative())return;const dt=last===null?0:Math.min(50,ts-last);last=ts;
  if(spinning)angle=normalize(angle+dt*360/config.cycleMs);
  else if(snap){snap.elapsed+=dt;const t=Math.min(1,snap.elapsed/config.snapMs);angle=normalize(snap.from+snap.delta*(1-(1-t)**3));if(t===1){selected=snap.index;snap=null}}
  draw();sync();
 }
 const canvas=document.createElement('canvas'),ctx=canvas.getContext?.('2d');
 function layout(){
  const {width,height}=field.getBoundingClientRect();
  if(arrow){const d=Math.max(44,Math.min(width*config.arrowScale,height*.36));tool.style.width=tool.style.height=d+'px';field.style.gap=Math.max(8,Math.min(config.answerGap,height*.09))+'px'}
  else{
   const fontFamily=getComputedStyle(field).fontFamily||'Nunito, sans-serif';
   fit=wheelLayout(width,height,options.map(o=>o.label),config,(s,f)=>{if(!ctx)return s.length*f*.56;ctx.font='900 '+f+'px '+fontFamily;return ctx.measureText(s).width});
   while(rotor.firstChild)rotor.firstChild.remove();
   if(fit){
    const {R,r,span,ball,font,lines,outer,inner,center:mid}=fit;
    wheel.setAttribute('viewBox',[-R,-R,2*R,2*R].join(' '));wheel.style.width=wheel.style.height=2*R+'px';
    tool.style.width=tool.style.height=2*ball+'px';center.style.setProperty('--rotation-ball-size',2*ball+'px');center.style.setProperty('--rotation-marker-height',Math.max(12,Math.min(r-ball*.62,R*.43))+'px');
    for(let i=0;i<2;i++){
     const group=svg('g',{transform:'rotate('+(i*180)+')'});rotor.append(group);
     const path=svg('path',{d:sectorPath(R,r,span,config.cornerRadius),fill:i?COLORS.blue:COLORS.yellow,stroke:'none'});group.append(path);
     const radii=lines[i].length===1?[mid]:[outer,inner];
     for(let j=0;j<lines[i].length;j++){
      const id=prefix+'-'+i+'-'+j;
      group.append(svg('path',{id,d:arcPath(radii[j],-90-span/2,-90+span/2),fill:'none'}));
      const text=svg('text',{'font-size':font,'font-weight':900,fill:COLORS.charcoal,'text-anchor':'middle'});
      text.append(svg('textPath',{href:'#'+id,startOffset:'50%'},lines[i][j]));group.append(text)
     }
    }
   }
  }
  if(alternative()){release();stopMotion()}draw();sync();
 }
 tool.addEventListener('click',e=>{if(!ready()||alternative())return;if(arrow||e.detail===0){if(spinning)stopSpin();else startSpin()}});
 if(!arrow){
  tool.addEventListener('pointerdown',e=>{if(!ready()||alternative()||held!==null||e.button!==0||!e.isPrimary)return;e.preventDefault();held=e.pointerId;try{tool.setPointerCapture(held)}catch{}startSpin()});
  const end=e=>{if(held!==e.pointerId)return;release();stopSpin()};tool.addEventListener('pointerup',end);
  for(const type of ['pointercancel','lostpointercapture'])tool.addEventListener(type,e=>{if(held===e.pointerId)interrupt()});
 }
 function interrupt(){release();if(spinning||snap){stopMotion();selected=null}draw()}
 const observer=new ResizeObserver(()=>{if(!disposed)layout()});observer.observe(field);
 const changed=()=>{interrupt();layout()};motion.addEventListener?.('change',changed);
 document.fonts?.ready.then(()=>{if(!disposed)layout()});
 layout();
 return {
  start(){layout()},
  resume(){if(disposed||settled)return;running=true;if(arrow&&!autoStarted&&!alternative()){autoStarted=true;startSpin()}draw();sync()},
  pause(){running=false;interrupt()},
  setBlocked(value){blocked=value;if(value)interrupt();else draw();sync()},
  configure(next){interrupt();Object.assign(config,next);layout()},
  settings(){return [{type:'toggle',label:'Choose answers without rotation',value:preferences.staticSelection===true,setValue:value=>{preferences.staticSelection=value;interrupt();layout()},description:'Select an answer directly, then press Check Answer.'}]},
  settle(result){stopMotion();settled=result==='correct';if(arrow){selected=null;angle=0;autoStarted=false}draw()},
  destroy(){disposed=true;release();stopFrame();observer.disconnect();motion.removeEventListener?.('change',changed);controls.updateAction?.(null,null);field.remove()}
 };
}
