import {ellipseContact} from './delivery-geometry.mjs';
export const clamp01=v=>Math.max(0,Math.min(1,v));
export const ease=v=>{const t=clamp01(v);return t*t*(3-2*t)};
export const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
// Same double-height and gap policy as Plug; protect the moving target's
// envelope and use scrolling rather than compressing the maneuvering gap.
export function eliminationLayout(mode,screen,field,config,count){
 const u=Math.min(screen.height/100,screen.width*.025);
 const font=Math.max(16,Math.min(32,3.2*u,.041*screen.height));
 const row=Math.max(44,font*1.1+2*Math.max(5,Math.min(12,u))+4)*config.rowHeight;
 const poke=mode==='poke';
 const targetH=Math.max(24,Math.min(row*.72,field.width*.18,screen.height*.12))*config.targetScale;
 const targetW=targetH*(poke?400/492:1);
 const h=Math.max(44,Math.min(screen.height*.145,field.width*.28))*config.toolScale;
 const flameH=poke?0:h*config.flameScale;
 const overlap=poke?0:flameH*config.flameOverlap;
 const toolH=h+flameH-overlap,toolW=poke?h*556/969:Math.max(h*99/740,flameH);
 const dockH=Math.max(44,toolH)+Math.max(14,row*.23);
 const clearance=Math.max(8,screen.height*.025);
 const envelope=targetH*(1+2*(config.contactTolerance+(poke?config.driftY:0)))+(poke?targetW*Math.sin(config.rotation*Math.PI/180):0);
 const minGap=Math.max(row*.2,envelope-row+row*.1);
 const requested=row*config.rowSpacing;
 const room=(field.height-dockH-clearance-count*row-16)/Math.max(1,count-1);
 return {row,gap:Math.max(minGap,Math.min(requested,room)),targetH,targetW,plateW:Math.max(44,targetW*(poke?1+2*config.driftX+.16:1),row*.75),dockH,clearance,toolH,toolW,stickH:h,flameH,overlap};
}
export function balloonPose(age,index,config,reduced=false){
 if(reduced)return {dx:0,dy:0,angle:0};
 const a=age/config.floatMs*Math.PI*2+index*2.399963;
 return {dx:Math.sin(a)*config.driftX,dy:Math.cos(a)*config.driftY,angle:Math.sin(a+.7)*config.rotation};
}
// A conservative ellipse follows the balloon body, not the tied bottom.
// Rotate the ellipse around the artwork center along with its float motion.
export function eliminationZone(rect,pose,config,poke){
 const c=center(rect),a=pose.angle*Math.PI/180;
 const offset=poke?-rect.height*.055:0,pad=rect.height*config.contactTolerance;
 return {x:c.x+pose.dx*rect.width-Math.sin(a)*offset,y:c.y+pose.dy*rect.height+Math.cos(a)*offset,rx:rect.width*(poke?.46:.5)+pad,ry:rect.height*(poke?.43:.5)+pad,angle:pose.angle};
}
export function eliminationTarget(point,targets,viewport){
 if(point.x<viewport.left||point.x>viewport.right||point.y<viewport.top||point.y>viewport.bottom)return null;
 let best=null,distance=Infinity;
 for(const {id,zone} of targets){
  if(zone.rx<=0||zone.ry<=0||zone.y<viewport.top||zone.y>viewport.bottom||!ellipseContact(point,zone,zone.angle))continue;
  const d=Math.hypot(point.x-zone.x,point.y-zone.y);if(d<distance){distance=d;best=id}
 }
 return best;
}
export function toolContact(point,g,poke){
 return {x:point.x,y:point.y-g.toolH/2+(poke?0:g.flameH*.52)};
}
