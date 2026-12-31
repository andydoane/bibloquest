export const normalize=a=>((a%360)+360)%360;
export const distance=(a,b)=>normalize(b-a+180)-180;
// Arrow points right at zero. Wheel answer zero lies at top at zero.
export function alignment(angle,mode,tolerance){
 const targets=mode==='arrow'?[-90,90]:[0,180];
 const candidates=targets.map((target,index)=>({index,delta:distance(angle,target)})).sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta));
 return Math.abs(candidates[0].delta)<=tolerance?candidates[0]:null;
}
const point=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)].join(' ');
export function arcPath(r,start,end){return 'M '+point(r,start)+' A '+r+' '+r+' 0 0 1 '+point(r,end)}
export function sectorPath(R,r,span,corner){
 const a=-90-span/2,b=-90+span/2;
 const c=Math.min(corner,(R-r)/2,r*span*Math.PI/720);
 const u=c/R*180/Math.PI,v=c/r*180/Math.PI;
 return `M ${point(R,a+u)} A ${R} ${R} 0 0 1 ${point(R,b-u)} Q ${point(R,b)} ${point(R-c,b)} L ${point(r+c,b)} Q ${point(r,b)} ${point(r,b-v)} A ${r} ${r} 0 0 0 ${point(r,a+v)} Q ${point(r,a)} ${point(r+c,a)} L ${point(R-c,a)} Q ${point(R,a)} ${point(R,a+u)} Z`;
}
function wrap(label,limits,measure){
 if(measure(label)<=limits[0])return [label];
 const words=label.split(/\s+/);let best=null,score=Infinity;
 for(let i=1;i<words.length;i++){
  const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),wa=measure(a),wb=measure(b);
  if(wa<=limits[1]&&wb<=limits[2]&&Math.abs(wa-wb)<score){best=[a,b];score=Math.abs(wa-wb)}
 }
 return best;
}
// Fit the vertical pose only. The full wheel may extend out of the app
// during rotation; neither center nor radius changes with rotation angle.
export function wheelLayout(width,height,labels,config,measureText){
 const manual=config.arcAngle===0?null:Math.max(90,config.arcAngle);
 const spans=manual?[manual]:[140,...Array.from({length:5},(_,i)=>145+i*5),135,130,125,120,115,110,105,100,95,90];
 for(const span of spans){
  const R=Math.min((height-8)/2,(width-12)/2/Math.sin(span*Math.PI/360));
  const r=R*(1-config.arcThickness),ball=Math.min(R*config.ballScale,r-R*config.arcGap);
  if(R<40||ball<22)continue;
  for(let font=Math.min(30,Math.max(18,width*.062));font>=18;font--){
   const mid=(R+r)/2,center=mid-font*.32,outer=mid+font*.28,inner=mid-font*.92;
   const usable=(radius)=>Math.max(0,radius*(span*Math.PI/180)-2*(config.cornerRadius+font*.5));
   if(R-r<font*1.25)continue;
   const measure=s=>measureText(s,font);
   const lines=labels.map(label=>wrap(label,[usable(center),usable(outer),usable(inner)],measure));
   if(lines.every(Boolean)&&lines.every(l=>l.length===1||R-r>=font*2.25&&outer+font*.8<=R&&inner-font*.25>=r))return {span,R,r,ball,font,center,outer,inner,lines};
  }
 }
 return null;
}
