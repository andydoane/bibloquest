// Owner's SVG: viewBox 176.2125 x 141.00307, key 80.324249 x
// 36.061409 at (75.870171, 56.869526). Both chest PNGs share one canvas.
export const KEY_ALIGNMENT=Object.freeze({width:80.324249/176.2125,height:36.061409/141.00307,x:75.870171/176.2125,y:56.869526/141.00307});
export function keyPath(scene,chest,key){
 const {width,height,x,y}=KEY_ALIGNMENT;
 const left=chest.left-scene.left,top=chest.top-scene.top;
 const kw=chest.width*width,kh=chest.height*height;
 const start={x:key.left-scene.left+key.width/2,y:key.top-scene.top+key.height/2};
 const inserted={x:left+(x+width/2)*chest.width,y:top+(y+height/2)*chest.height};
 const approach={x:Math.min(scene.width-kw/2-4,left+(.82+width/2)*chest.width),y:inserted.y};
 const loop={x:Math.min(scene.width-kw/2-4,approach.x+kw*.22),y:Math.min(start.y,inserted.y+(start.y-inserted.y)*.58)};
 return {start,loop,approach,inserted};
}
export const UNLOCK_TIMING=Object.freeze({swoop:900,insert:350});

// Sample a smooth cubic from the bottom-right sweep to a horizontal
// approach. The final insertion is a separate straight motion.
export function swoopPoints(path,steps=16){
 const {start,loop,approach}=path;
 const p1={x:loop.x,y:start.y},p2={x:loop.x,y:approach.y};
 return Array.from({length:steps+1},(_,i)=>{
  const t=i/steps,u=1-t;
  const blend=k=>u**3*start[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t**3*approach[k];
  return {x:blend('x'),y:blend('y'),rotation:-25*Math.sin(2*Math.PI*t),offset:t};
 });
}
