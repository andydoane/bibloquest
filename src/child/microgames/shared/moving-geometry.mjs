// Owner's BibloZoo fish spurts and glides, normalized to a full crossing.
export const SWIM_PATH=[[0,0],[.16,.10],[.30,.31],[.54,.50],[.68,.71],[.85,.83],[1,1]];
export function swimDistance(t){
 t=Math.max(0,Math.min(1,t));
 for(let i=1;i<SWIM_PATH.length;i++){const [end,v]=SWIM_PATH[i], [start,u]=SWIM_PATH[i-1];if(t<=end)return u+(v-u)*(t-start)/(end-start)}
 return 1;
}
export function balancedLines(label,maxWidth,measure){
 if(measure(label)<=maxWidth)return [label];
 const words=label.trim().split(/\s+/);let best=null,difference=Infinity;
 for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),w=measure(a),v=measure(b);
  if(Math.max(w,v)<=maxWidth&&Math.abs(w-v)<difference){best=[a,b];difference=Math.abs(w-v)}}
 return best;
}
// Full envelopes (including fins, wheels and bob) must stay apart.
export function entryHeight(min,max,half,occupied,previous,variation,random=Math.random){
 if(max<min)return null;
 const points=[min,max,...Array.from({length:24},()=>min+(max-min)*random())].filter(y=>occupied.every(o=>Math.abs(y-o.y)>=half+o.half+6));
 if(!points.length)return null;
 const varied=points.filter(y=>previous==null||Math.abs(y-previous)>=(max-min)*variation);
 const pool=varied.length?varied:points;return pool[Math.floor(random()*pool.length)];
}
// The compact blob's native viewBox is 163.31248 × 93.13333.
// Its painted path nearly fills the viewBox; contain-fit in a square
// leaves transparent vertical space, unlike the circular T/F icons.
export function blobRadii(diameter,tf,wobble=0,aspect=93.133333/163.31248){
 const scale=tf?1:.996;if(tf)aspect=1;
 return {rx:diameter/2*scale*Math.min(1,1/aspect)*(1+wobble),ry:diameter/2*scale*Math.min(1,aspect)*(1-wobble)};
}
// Try every contiguous row break; each row fits one or two measured,
// balanced labels. Preserve the shuffled order and never exceed two rows.
export function legendRows(options,width,measure){
 const cells=options.map((o,i)=>({...o,label:'ABCD'[i]+' - '+o.label}));
 const row=cells=>{if(cells.length>2||!cells.length)return null;
  const max=(width-16-(cells.length-1)*8)/cells.length-16;
  const measured=cells.map(c=>({...c,lines:balancedLines(c.label,max,measure)}));
  return measured.every(c=>c.lines)?measured:null};
 if(cells.length>=3){
  const widthPer=(width-24)/2-16;
  const measured=cells.map(c=>({...c,lines:balancedLines(c.label,widthPer,measure)}));
  if(measured.some(c=>!c.lines))return null;
  const last=measured.slice(2);if(last.length===1)last[0].half=true;
  return [measured.slice(0,2),last];
 }
 const paired=row(cells);if(paired)return [paired];
 if(cells.length===2){const a=row(cells.slice(0,1)),b=row(cells.slice(1));if(a&&b)return [a,b]}
 return null;
}
export function bounceStep(items,width,height,dt){
 const speeds=items.map(o=>Math.hypot(o.vx,o.vy));
 const rx=o=>o.rx??o.r,ry=o=>o.ry??o.r;
 function walls(o){
  if(o.x<rx(o)||o.x>width-rx(o)){o.x=Math.max(rx(o),Math.min(width-rx(o),o.x));o.vx=o.x===rx(o)?Math.abs(o.vx):-Math.abs(o.vx)}
  if(o.y<ry(o)||o.y>height-ry(o)){o.y=Math.max(ry(o),Math.min(height-ry(o),o.y));o.vy=o.y===ry(o)?Math.abs(o.vy):-Math.abs(o.vy)}
 }
 for(const o of items){o.x+=o.vx*dt;o.y+=o.vy*dt;walls(o)}
 for(let pass=0;pass<5;pass++){
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
   const a=items[i],b=items[j],dx=b.x-a.x,dy=b.y-a.y,ax=rx(a)+rx(b),ay=ry(a)+ry(b);
   const q=Math.hypot(dx/ax,dy/ay);if(q>=1)continue;
   const cx=q?dx/q:ax,cy=q?dy/q:0;
   const nx0=cx/(ax*ax),ny0=cy/(ay*ay),norm=Math.hypot(nx0,ny0),nx=nx0/norm,ny=ny0/norm;
   a.x-=(cx-dx)/2+nx*.02;a.y-=(cy-dy)/2+ny*.02;
   b.x+=(cx-dx)/2+nx*.02;b.y+=(cy-dy)/2+ny*.02;
   const relative=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
   if(relative>0){a.vx-=relative*nx;a.vy-=relative*ny;b.vx+=relative*nx;b.vy+=relative*ny}
   walls(a);walls(b);
  }
 }
 items.forEach((o,i)=>{const v=Math.hypot(o.vx,o.vy);if(v>0){o.vx*=speeds[i]/v;o.vy*=speeds[i]/v}else{o.vx=speeds[i];o.vy=0}});
}
export function hookGeometry(anchors,bodyHeight,ratio,direction){
 const height=bodyHeight*ratio,width=height/anchors.ratio,mirror=direction<0;
 const point=p=>({...p,x:mirror?1-p.x:p.x});
 return {width,height,mirror,eye:point(anchors.eye),tip:point(anchors.tip)};
}
export const caughtRotation=(direction,degrees)=>-direction*degrees;

export const carBodyWidth=(height,wheelSize,minWheels,textWidth,padding=40)=>Math.max(height*wheelSize*minWheels,textWidth+padding);
export function retrievalTip(caught,origin,travel,exitHeight,eyeOffsetX=0){return {x:caught.x+(origin-eyeOffsetX-caught.x)*travel,y:caught.y-(caught.y+exitHeight)*travel}}
