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
export function bounceStep(items,width,height,dt){
 const speeds=items.map(o=>Math.hypot(o.vx,o.vy));
 function walls(o){
  if(o.x<o.r||o.x>width-o.r){o.x=Math.max(o.r,Math.min(width-o.r,o.x));o.vx=o.x===o.r?Math.abs(o.vx):-Math.abs(o.vx)}
  if(o.y<o.r||o.y>height-o.r){o.y=Math.max(o.r,Math.min(height-o.r,o.y));o.vy=o.y===o.r?Math.abs(o.vy):-Math.abs(o.vy)}
 }
 for(const o of items){o.x+=o.vx*dt;o.y+=o.vy*dt;walls(o)}
 // A few contact passes resolve wall/pair chains rather than allowing
 // the wall clamp to push a separated pair back through one another.
 for(let pass=0;pass<5;pass++){
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
   const a=items[i],b=items[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.r+b.r;
   if(d>=min)continue;const nx=d?dx/d:1,ny=d?dy/d:0,push=(min-d)/2+.05;
   a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
   const relative=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
   if(relative>0){a.vx-=relative*nx;a.vy-=relative*ny;b.vx+=relative*nx;b.vy+=relative*ny}
   walls(a);walls(b);
  }
 }
 items.forEach((o,i)=>{const v=Math.hypot(o.vx,o.vy);if(v>0){o.vx*=speeds[i]/v;o.vy*=speeds[i]/v}else{o.vx=speeds[i];o.vy=0}});
}
export const caughtRotation=(direction,degrees)=>-direction*degrees;
