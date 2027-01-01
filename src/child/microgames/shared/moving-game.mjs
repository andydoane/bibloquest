import {el,assets} from '../../ui-shell.mjs';
import {COLORS,clamp} from '../../layout.mjs';
import {balancedLines,entryHeight,swimDistance,bounceStep,caughtRotation,blobRadii,legendRows,hookGeometry,carBodyWidth,retrievalTip} from './moving-geometry.mjs';
import {createEffects} from '../../effects/effects.mjs';
import {fishArtAvailable,fishPart,createHook,hookAnchors,blobAspect} from './moving-art.mjs';
const colors=[COLORS.yellow,COLORS.blue,COLORS.green,COLORS.orange];
const letters='ABCD';
const folder=assets+'challenge-microgames/';
const px=n=>n+'px';
function svg(tag,attrs={}){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,v] of Object.entries(attrs))n.setAttribute(key,String(v));return n}
function image(src){const n=el('img');n.src=src;n.alt='';n.draggable=false;return n}
function mask(node,file){node.style.maskImage=node.style.webkitMaskImage='url("'+folder+file+'")'}
function colorFor(options,id){return colors[options.findIndex(o=>o.id===id)%colors.length]}
export function createMovingGame({root,animationRoot=root,options,chooseOptions=()=>options,questionKind,answer,mode,config,preferences={}}){
 const fish=mode==='fish',car=mode==='car',bounce=mode==='bounce',tf=questionKind==='trueFalse';
 const field=el('div','moving-game moving-'+mode),legend=el('div','moving-legend'),scene=el('div','moving-scene'),water=svg('svg',{'aria-hidden':'true',class:'moving-water'}),waterPath=svg('path',{fill:COLORS.blue});
 water.append(waterPath);if(fish)field.append(water);
 field.append(legend,scene);root.append(field);
 const effects=createEffects(scene);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 let items=[],running=false,blocked=false,disposed=false,settled=false,staticMode=false,raf=null,last=null,clock=0,reaction=null,width=0,height=0,previousHeight=null,pendingLayout=false,pendingConfig=null,signature='',retiring=false,keptSplat=null;
 let legendHeight=0;
 const measure=(s,f)=>{if(!ctx)return s.length*f*.56;ctx.font='900 '+f+'px '+(getComputedStyle(field).fontFamily||'Nunito,sans-serif');return ctx.measureText(s).width};
 function clearFrame(){if(raf!==null)cancelAnimationFrame(raf);raf=null;last=null}
 function sync(){if(!disposed&&!blocked&&(reaction||retiring||!settled&&running&&!staticMode)){if(raf===null)raf=requestAnimationFrame(frame)}else clearFrame()}
 function setButtons(){for(const o of items)o.node.disabled=!running||blocked||settled||!!reaction}
 function cleanReaction(){if(reaction){const r=reaction;if(r.lifted){scene.append(r.o.node);r.o.node.style.transform='';r.o.node.style.visibility='hidden'}r.layer?.remove();r.art?.remove();r.line?.remove();for(const p of r.poofs??[])p.node.remove()}reaction=null}
 function layout(force=false){
  if(disposed||settled||retiring||keptSplat)return;if(reaction){pendingLayout=true;return}
  const bounds=field.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  const clearance=parseFloat(getComputedStyle(root).getPropertyValue('--game-control-clearance'))||0;
  const w=bounds.width,h=Math.max(0,bounds.height-clearance);
  const font=Math.max(18,Math.min(26,Math.round(w*.057*config.size))),normalHeight=Math.max(48,font*1.18+16);
  let chosen=null,rows=[],specs=[],diameter=0,movementHeight=h;
  // Use measured words, not character counts. Static choice mode retains all
  // requested options and permits scrolling when the play field is tiny.
  const alternative=reduced.matches||preferences.staticSelection===true||fish&&!fishArtAvailable();
  for(let count=Math.min(config.maxCount,options.length);count>=2;count--){
   const candidate=chooseOptions(count);if(candidate.length<2)continue;
   if(bounce){
    rows=tf?[[{label:'True or False?'}]]:legendRows(candidate,w,s=>measure(s,font));
    if(!rows)continue;
    legendHeight=rows.reduce((sum,r)=>sum+Math.max(48,...r.map(c=>(c.lines?.length??1)*font*1.16+14))+6,0)+4;
    movementHeight=h-legendHeight;
    diameter=Math.max(48,Math.min(104*config.size,w*.25*config.size,movementHeight*.32));
    const radius=blobRadii(diameter,tf,0,blobAspect());
    if(movementHeight<config.minArea||w<4*radius.rx*(1+config.wobble)+8||movementHeight<Math.ceil(candidate.length/2)*2*radius.ry*(1+config.wobble)+8)continue;
    specs=candidate.map(o=>({o,w:diameter,h:diameter,...radius}));
   }else{
    const bodyHeight=car?normalHeight*2:normalHeight;
    const top=fish?bodyHeight*.50:config.bounce, bottom=fish?bodyHeight*.57:bodyHeight*config.wheelSize/2+config.bounce;
    const fullHeight=bodyHeight+2*Math.max(top,bottom);
    const head=fish?bodyHeight*1.107:0,tail=fish?bodyHeight*1.165:0;
    const padding=car?40:16;const maxText=w*.94-head-tail-padding;
    specs=candidate.map(o=>{const lines=balancedLines(o.label,maxText,s=>measure(s,font));if(!lines)return null;
     const bh=fish?Math.max(bodyHeight,lines.length*font*1.16+12):bodyHeight;
     const textWidth=Math.max(...lines.map(s=>measure(s,font)));
     const bodyWidth=car?carBodyWidth(bh,config.wheelSize,config.minWheelWidths,textWidth,padding):Math.max(48,textWidth+padding);
     const hw=fish?bh*1.107:0,tw=fish?bh*1.165:0;
     const fh=fish?bh*2.1:fullHeight;
     return {o,lines,w:bodyWidth+hw+tw-(fish?4:0),h:bh,bodyWidth,head:hw,tail:tw,half:fh/2};
    });
    if(specs.some(s=>!s)||specs.some(s=>s.w>w*.98)||specs.reduce((sum,s)=>sum+2*s.half+6,0)-6>h*(1-2*config.margin))continue;
   }
   chosen=candidate;break;
  }
  staticMode=alternative||!chosen;
  if(staticMode){chosen=chooseOptions(Math.min(config.maxCount,options.length));specs=chosen.map(o=>({o}));rows=[];legendHeight=0;movementHeight=h}
  const nextSignature=JSON.stringify([w,h,font,staticMode,chosen.map(o=>o.id),specs.map(s=>[s.w,s.h,s.lines]),rows,config.size,config.maxCount,config.margin,config.wheelSize,config.minWheelWidths,config.wheelInset,config.bounce,config.wobble,config.minArea]);
  if(!force&&signature===nextSignature){setButtons();sync();return}
  signature=nextSignature;field.dataset.static=String(staticMode);field.style.setProperty('--moving-font',px(font));
  width=w;height=bounce&&!staticMode?movementHeight:h;
  legend.replaceChildren();scene.replaceChildren();items=[];previousHeight=null;pendingLayout=false;
  legend.hidden=!bounce||staticMode;scene.style.height=px(height);
  if(bounce&&!staticMode){
   for(const row of rows){const line=el('div','moving-legend-row');for(const c of row){const pill=el('div','moving-legend-pill',c.lines?.join('\n')??c.label);if(c.id)pill.style.background=colorFor(options,c.id);if(c.half)pill.classList.add('moving-legend-half');line.append(pill)}legend.append(line)}
   legend.style.height=px(legendHeight);
  }
  for(const s of specs){
   const node=el('button',staticMode?'pill moving-static-choice':'moving-target');node.type='button';node.dataset.answer=s.o.id;node.setAttribute('aria-label',s.o.label);
   const color=bounce&&tf?(s.o.id==='true'?COLORS.green:COLORS.red):colorFor(options,s.o.id),art=el('div','moving-target-art'),label=el('span','moving-label',staticMode?s.o.label:bounce?(tf?'':letters[chosen.findIndex(o=>o.id===s.o.id)]):s.lines.join('\n'));
   const o={...s,node,art,label,color,x:0,y:0,dir:1,progress:0,delay:items.length*250,active:false,rotation:0,wheels:[]};
   node.style.setProperty('--target-color',color);
   if(staticMode){node.textContent=s.o.label;node.style.background=color}
   else{
    node.style.width=px(s.w);node.style.height=px(s.h);
    if(bounce){
     const visual=el('div','moving-blob-visual');if(tf)visual.append(image(assets+'ui/'+(s.o.id==='true'?'correct-answer.png':'incorrect-answer.png')));else mask(visual,'answer-blob.svg');art.append(visual,label);
    }else if(fish){
     const skin=el('div','moving-fish-skin'),body=el('div','moving-fish-body');skin.append(fishPart('head',color),fishPart('tail',color),fishPart('top-fin',color),fishPart('pelvic-fin',color),body);
     skin.style.setProperty('--head-width',px(s.head));skin.style.setProperty('--tail-width',px(s.tail));skin.style.setProperty('--body-width',px(s.bodyWidth));skin.style.setProperty('--body-height',px(s.h));
     const textWidth=Math.max(...s.lines.map(t=>measure(t,font)));skin.style.setProperty('--pelvic-x',px((s.bodyWidth-textWidth)/2));
     label.style.width=px(s.bodyWidth);art.append(skin,label);o.skin=skin;
    }else{
     art.append(label);for(let i=0;i<2;i++){const wheel=image(assets+'quiz/tire.png');wheel.className='moving-wheel';const d=s.h*config.wheelSize;wheel.style.width=wheel.style.height=px(d);wheel.style[i?'right':'left']=px(Math.min(s.w/2-d/2,s.h*config.wheelInset)-d/2);art.append(wheel);o.wheels.push(wheel)}
    }
    node.append(art);
   }
   node.addEventListener('click',()=>{if(running&&!blocked&&!reaction&&!settled&&(staticMode||bounce||o.active))answer(s.o.id)});
   // Offscreen moving choices should remain keyboard-selectable. Focus
   // switches to the same list of static options, without changing identity.
   node.addEventListener('keydown',e=>{if(!staticMode&&(e.key==='Enter'||e.key===' ')){e.preventDefault();answer(s.o.id)}});
   scene.append(node);items.push(o);
  }
  if(bounce&&!staticMode){
   items.forEach((o,i)=>{const columns=2,rowsCount=Math.ceil(items.length/columns),angle=(i*.37+Math.random()*.2)*Math.PI*2;
    o.x=(i%columns+.5)*width/columns;o.y=(Math.floor(i/columns)+.5)*height/rowsCount;o.vx=Math.cos(angle)*78;o.vy=Math.sin(angle)*78;o.active=true;draw(o)});
  }else if(!staticMode){items.forEach(o=>{o.node.style.visibility='hidden'})}
  if(fish)drawWater();setButtons();sync();
 }
 function drawWater(){
  water.style.opacity=String(config.waterOpacity);const w=width,h=field.getBoundingClientRect().height;
  water.setAttribute('viewBox','0 0 '+w+' '+h);
  const amp=config.waveAmplitude,phase=clock*.001*config.waveSpeed,rise=staticMode?0:h*(1-Math.min(1,clock/500));let d='M 0 '+(rise+amp+Math.sin(-phase)*amp);
  for(let x=0;x<=w+12;x+=12)d+=' L '+x+' '+(rise+amp+Math.sin(x/Math.max(30,w)*Math.PI*3-phase)*amp);
  waterPath.setAttribute('d',d+' L '+(w+12)+' '+h+' L 0 '+h+' Z');
 }
 function enter(o){
  const min=height*config.margin+o.half,max=height*(1-config.margin)-o.half;
  const y=entryHeight(min,max,o.half,items.filter(p=>p!==o&&p.active).map(p=>({y:p.y,half:p.half})),previousHeight,config.heightVariation);
  if(y===null){o.delay=120;return}
  previousHeight=y;o.y=y;o.dir=Math.random()<.5?-1:1;o.active=true;o.progress=0;o.rotation=0;
  o.duration=fish?Math.max(4500,Math.min(width<=460?5500:9000,(width+o.w+24)/.105)):Math.max(2600,(width+o.w+24)*8);
  o.node.style.visibility='';positionHorizontal(o);draw(o);
 }
 function positionHorizontal(o){
  const t=fish?swimDistance(o.progress):o.progress;
  o.x=o.dir>0?-o.w/2-12+t*(width+o.w+24):width+o.w/2+12-t*(width+o.w+24);
 }
 function advanceHorizontal(o,dt,exitOnly=false){
  if(!o.active){if(!exitOnly){o.delay-=dt;if(o.delay<=0)enter(o)}return}
  o.progress+=dt*config.speed/o.duration;
  if(o.progress>=1){o.active=false;o.delay=config.entryDelay+Math.random()*150;o.node.style.visibility='hidden';return}
  const before=o.x;positionHorizontal(o);o.rotation+=(o.x-before)/(Math.max(1,o.h*(config.wheelSize??.5)/2))*180/Math.PI;draw(o);
 }
 function draw(o,offsetX=0,offsetY=0){
  if(staticMode)return;
  let y=o.y;if(car&&reaction?.o!==o)y+=Math.sin(clock*2*Math.PI/config.bounceMs+o.progress*3)*config.bounce;
  o.node.style.transform='translate3d('+px(o.x-o.w/2+offsetX)+','+px(y-o.h/2+offsetY)+',0)';
  if(fish){o.skin.style.transform=o.dir>0?'scaleX(-1)':'';o.label.style.left=px((o.dir>0?o.tail:o.head)-2);o.art.style.transformOrigin=(o.dir>0?'100%':'0%')+' 50%'}
  if(car)for(const wheel of o.wheels)wheel.style.transform='rotate('+o.rotation+'deg)';
  if(bounce){const a=Math.sin(clock*2*Math.PI/config.wobbleMs+items.indexOf(o))*config.wobble;Object.assign(o,blobRadii(o.w,tf,a,blobAspect()));o.art.children[0].style.transform='scale('+(1+a)+','+(1-a)+')'}
 }
 function mouth(o){return {x:o.x+o.dir*o.w/2,y:o.y}}
 function sceneOffset(){const a=animationRoot.getBoundingClientRect(),b=scene.getBoundingClientRect();return {x:b.left-a.left,y:b.top-a.top}}
 function drawHook(r,tipX,tipY,angle,sway,taut=false){
  const a=angle*Math.PI/180,dx=(r.anchors.eye.x-r.anchors.tip.x)*r.hookWidth,dy=(r.anchors.eye.y-r.anchors.tip.y)*r.hookHeight;
  const eyeX=tipX+dx*Math.cos(a)-dy*Math.sin(a),eyeY=tipY+dx*Math.sin(a)+dy*Math.cos(a);
  r.art.style.transformOrigin=(r.anchors.tip.x*100)+'% '+(r.anchors.tip.y*100)+'%';
  r.art.style.transform='translate('+px(tipX-r.anchors.tip.x*r.hookWidth)+','+px(tipY-r.anchors.tip.y*r.hookHeight)+') rotate('+angle+'deg)';
  r.path.setAttribute('d','M '+r.origin+' 0 '+(taut?'L '+eyeX+' '+eyeY:'C '+(r.origin+sway)+' '+(eyeY*.3)+' '+(eyeX-sway)+' '+(eyeY*.75)+' '+eyeX+' '+eyeY));
 }
 function react(id,result,done){
  const o=items.find(o=>o.o.id===id);
  if(staticMode||!o||(car||bounce)&&result!=='correct'){done();return}
  reaction={o,done,elapsed:0,result,poofs:[],poofAt:0,startX:o.x,startY:o.y};const r=reaction;
  if(fish){
   const layer=el('div','microgame-animation-layer moving-fish moving-catch-layer'),art=el('div','moving-hook-art'),hook=createHook(),line=svg('svg',{class:'moving-line','aria-hidden':'true'}),path=svg('path',{fill:'none',stroke:COLORS.offWhite,'stroke-linecap':'round'});line.append(path);art.append(hook);layer.append(line,art);animationRoot.append(layer);layer.setAttribute('aria-hidden','true');layer.style.setProperty('--moving-font',getComputedStyle(field).getPropertyValue('--moving-font'));
   try{const anchors=hookGeometry(hookAnchors(hook),o.h,config.hookHeightRatio,o.dir),offset=sceneOffset(),bounds=animationRoot.getBoundingClientRect();Object.assign(r,{layer,art,line,path,anchors,hookWidth:anchors.width,hookHeight:anchors.height,origin:clamp(mouth(o).x+offset.x,0,bounds.width)});
    art.style.width=px(r.hookWidth);art.style.height=px(r.hookHeight);hook.style.width=hook.style.height='100%';hook.style.transform=anchors.mirror?'scaleX(-1)':'';path.setAttribute('stroke-width',Math.max(1,r.hookWidth*anchors.eye.diameter*config.lineThickness));drawHook(r,r.origin,-r.hookHeight,0,0);
   }catch{layer.remove();reaction=null;done();return}
  }else if(bounce){
   o.node.style.visibility='hidden';const art=el('div','moving-splat');mask(art,'answer-impact-splat.svg');r.splatAngle=Math.random()*36-18;art.style.background=o.color;art.style.left=px(o.x);art.style.top=px(o.y);art.style.width=art.style.height=px(o.w*config.splatSize);scene.append(art);r.art=art;
   effects.play('burst',{variant:'splat',x:o.x/width,y:o.y/height,geometry:{width:o.w,height:o.h,color:o.color,spread:o.w*config.splatSize}});
  }
  if(car||fish&&result==='correct'){retiring=true;for(const p of items)if(p!==o&&(!p.active||p.x+p.w/2<=0||p.x-p.w/2>=width)){p.active=false;p.node.style.visibility='hidden'}}
  setButtons();sync();
 }
 function reactionFrame(dt){
  const r=reaction,o=r.o;r.elapsed+=dt;
  if(bounce){const t=Math.min(1,r.elapsed/config.splatMs);const pop=t<.58?.22+.9*t/.58:1.12-.12*(t-.58)/.42;r.art.style.transform='translate(-50%,-50%) rotate('+r.splatAngle+'deg) scale('+pop+')';r.art.style.opacity=String(Math.min(1,t/.18));if(t>=1)finish();return}
  if(car){
   const t=Math.min(1,r.elapsed/config.zoomMs),distance=o.dir>0?width+o.w/2+24-r.startX:r.startX+o.w/2+24,old=o.x;
   o.x=r.startX+o.dir*distance*(.15*t+.85*t*t);o.rotation+=(o.x-old)/Math.max(1,o.h*config.wheelSize/2)*180/Math.PI;draw(o);
   if(r.elapsed>=r.poofAt){r.poofAt=r.elapsed+36;const n=el('span','moving-poof'),size=config.poofSize*(.65+Math.random()*.65);n.style.width=n.style.height=px(size);n.style.left=px(o.x-o.dir*o.w/2);n.style.top=px(o.y+o.h*.35);scene.append(n);r.poofs.push({node:n,born:r.elapsed,dir:o.dir})}
   for(const p of r.poofs){const age=(r.elapsed-p.born)/280;p.node.style.transform='translate('+px(-p.dir*age*22)+',-50%) scale('+(1+age)+')';p.node.style.opacity=String(Math.max(0,1-age))}
   if(t>=1)finish();return;
  }
  const phase=r.elapsed/config.swayMs*Math.PI*2;
  if(r.elapsed<config.dropMs){
   o.progress=Math.min(.999,o.progress+dt*config.speed/o.duration);positionHorizontal(o);
   // Keep the mouth reachable during the catch even when the initial tap
   // occurred near a screen edge.
   const t=r.elapsed/config.dropMs,m=mouth(o);o.x+=(clamp(m.x,6,width-6)-m.x)*t;draw(o);
   const p=mouth(o),offset=sceneOffset(),x=p.x+offset.x,y=p.y+offset.y;drawHook(r,r.origin+(x-r.origin)*t,-r.hookHeight+(y+r.hookHeight)*t,Math.sin(phase)*config.hookSwing*(1-t),Math.sin(phase)*r.hookWidth*config.lineSway*(1-t));return;
  }
  if(!r.caught){const offset=sceneOffset(),p=mouth(o);r.caught={x:p.x+offset.x,y:p.y+offset.y};r.layer.append(o.node);r.lifted=true}
  const t=Math.min(1,(r.elapsed-config.dropMs)/config.liftMs),settle=Math.min(1,(r.elapsed-config.dropMs)/config.settlingMs);
  const eyeOffsetX=(r.anchors.eye.x-r.anchors.tip.x)*r.hookWidth;
  const {x:tipX,y:tipY}=retrievalTip(r.caught,r.origin,t,o.w+r.hookHeight+24,eyeOffsetX);
  o.y=tipY;o.x=tipX-o.dir*o.w/2;draw(o);
  o.art.style.transform='rotate('+caughtRotation(o.dir,config.caughtAngle*(1-(1-settle)**2)+Math.sin(phase)*config.caughtSwing*(1-t)*settle)+'deg)';
  drawHook(r,tipX,tipY,0,0,true);
  if(t>=1)finish();
 }
 function finish(){const r=reaction;if(!r)return;r.o.node.style.visibility='hidden';if(bounce&&r.result==='correct'){keptSplat=r.art;r.art=null}if(car)r.o.active=false;if(fish){r.o.active=false;r.o.delay=0;r.o.art.style.transform=''}cleanReaction();r.done()}
 function frame(ts){
  raf=null;if(disposed||blocked||settled&&!retiring)return;const dt=last===null?0:Math.min(50,ts-last);last=ts;clock+=dt;
  if(retiring){for(const o of items)if(o!==reaction?.o&&o.active)advanceHorizontal(o,dt,true);if(!reaction&&!items.some(o=>o.active))retiring=false}
  if(reaction){if(fish&&!retiring)for(const o of items)if(o!==reaction.o&&o.active)advanceHorizontal(o,dt,true);reactionFrame(dt)}
  else if(running&&!staticMode&&!retiring){if(bounce){bounceStep(items,width,height,dt/1000*config.speed);items.forEach(o=>draw(o))}else items.forEach(o=>advanceHorizontal(o,dt))}
  if(fish)drawWater();sync();
 }
 const observer=new ResizeObserver(()=>layout());observer.observe(field);
 const motionChange=()=>layout(true);reduced.addEventListener?.('change',motionChange);
 document.fonts?.ready.then(()=>{if(!disposed)layout()});
 return {
  start(){layout(true)},resume(){running=true;setButtons();sync()},pause(){running=false;setButtons();sync()},
  setBlocked(value){blocked=value;field.dataset.gamePaused=String(value);setButtons();sync()},
  configure(next){if(reaction){pendingConfig=next;return}const basic=['speed','entryDelay','heightVariation','waterOpacity','waveAmplitude','waveSpeed','hookHeightRatio','dropMs','liftMs','lineThickness','lineSway','swayMs','hookSwing','caughtAngle','settlingMs','caughtSwing','bounceMs','zoomMs','poofSize','wobbleMs','splatSize','splatMs'];const geometry=Object.keys(next).some(key=>config[key]!==next[key]&&!basic.includes(key));Object.assign(config,next);if(geometry)layout(true);else if(fish)drawWater()},
  settings(){return [{type:'toggle',label:'Choose answers without movement',value:preferences.staticSelection===true,setValue:value=>{preferences.staticSelection=value;layout(true)}}]},
  react,settle(result){settled=result==='correct';if(!settled){for(const o of items){o.art.style.transform='';o.node.style.visibility=!bounce&&!staticMode&&!o.active?'hidden':''}if(pendingConfig){Object.assign(config,pendingConfig);pendingConfig=null;pendingLayout=true}if(pendingLayout)layout(true)}setButtons();sync()},
  destroy(){disposed=true;clearFrame();cleanReaction();keptSplat?.remove();effects.destroy();observer.disconnect();reduced.removeEventListener?.('change',motionChange);field.remove()}
 };
}
