import {jumpConfig} from './config.mjs';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
// Pure, fixed-world geometry: pit and shoe Y coordinates share field-height units.
// Rendering adapts width separately; timing is identical on phone and tablet.
export function createJumpEngine({initial=0,config={},random=Math.random,onLand=()=>{}}={}){
 const c=jumpConfig(config);
 let phase=initial>=c.goalMs?'complete':'walk',elapsed=0,travel=clamp(initial,0,c.goalMs),distance=0,stepTime=0,side=0,
  phaseTime=0,nextPit=c.openingSafeMs,lastPit=null,pits=[],serial=0,fallPit=null,fallStart=null,takeoff=null,landing=null;
 const stride=c.scrollPerSecond*c.stepMs/1000;
 const walkPose=()=>{
  const t=stepTime/c.stepMs;
  return [0,1].map(i=>({y:c.playerY+(i===side?mix(-stride/2,stride/2,t):mix(stride/2,-stride/2,t)),scale:i===side?1:1+(c.stepLift-1)*Math.sin(Math.PI*t)}));
 };
 const standing=()=>[{y:c.playerY,scale:1},{y:c.playerY,scale:1}];
 function pose(){
  if(phase==='walk')return walkPose();
  if(phase==='jump'){
   const t=clamp(phaseTime/c.jumpMs,0,1),lift=Math.sin(Math.PI*t);
   return takeoff.map((p,i)=>({y:t<.25?mix(p.y,c.playerY,t/.25):t>.75?mix(c.playerY,landing[i].y,(t-.75)/.25):c.playerY,
    scale:1+(c.jumpLift-1)*lift}));
  }
  if(phase==='fall'){const t=clamp(phaseTime/c.fallMs,0,1);return fallStart.map(offset=>({y:fallPit.y+offset*(1-t),scale:mix(1,c.fallScale,t)}))}
  return standing();
 }
 function spawn(){
  const options=c.pits.filter(p=>p!==lastPit),art=options[Math.floor(random()*options.length)]??c.pits[0];
  lastPit=art;pits.push({id:++serial,art,y:-c.pitHeight/2});
  nextPit=c.pitMinMs+random()*(c.pitMaxMs-c.pitMinMs);
 }
 function collision(){
  const half=c.pitHeight/2-c.collisionInset+c.contactHalfHeight;
  return pits.find(p=>Math.abs(p.y-c.playerY)<=half);
 }
 function fall(pit){fallStart=pose().map(p=>p.y-pit.y);phase='fall';phaseTime=0;fallPit=pit}
 function complete(){phase='complete';phaseTime=0;travel=c.goalMs}
 function tick(dt){
  if(phase==='complete')return;
  elapsed+=dt;phaseTime+=dt;distance+=dt*c.scrollPerSecond/1000;
  pits.forEach(p=>p.y+=dt*c.scrollPerSecond/1000);
  pits=pits.filter(p=>p.y-c.pitHeight/2<1||p===fallPit);
  if(phase==='fall'){
   if(phaseTime>=c.fallMs+c.respawnDelayMs){phase='respawn';phaseTime=0;fallPit=null;pits=pits.filter(p=>p.y>c.playerY+c.pitHeight/2)}
   return;
  }
  if(phase==='respawn'){
   if(phaseTime>=c.blinkMs){phase='walk';phaseTime=0;stepTime=0;nextPit=c.recoverySafeMs}
   return;
  }
  nextPit-=dt;if(nextPit<=0)spawn();
  if(phase==='jump'){
   if(phaseTime>=c.jumpMs){
    const pit=collision();if(pit){fall(pit);return}
    phase='walk';phaseTime=0;stepTime=0;
    onLand('jump',side);if(travel+dt>=c.goalMs){complete();return}
   }
  }else{
   const pit=collision();if(pit){fall(pit);return}
   stepTime+=dt;if(stepTime>=c.stepMs){stepTime-=c.stepMs;side=1-side;onLand('step',side)}
  }
  travel=Math.min(c.goalMs,travel+dt);
  if(travel>=c.goalMs&&phase==='walk')complete();
 }
 return {
  advance(ms){if(!Number.isFinite(ms)||ms<=0)return;for(let remain=ms;remain>0&&phase!=='complete';){const dt=Math.min(remain,c.maxStepMs);tick(dt);remain-=dt}},
  jump(){if(phase!=='walk')return false;takeoff=walkPose();stepTime=0;landing=walkPose();phase='jump';phaseTime=0;return true},
  forcePit(){if(!['walk','jump'].includes(phase))return false;const last=pits.at(-1);if(last&&last.y<c.playerY+c.pitHeight){nextPit=Math.min(nextPit,(c.playerY+c.pitHeight-last.y)/c.scrollPerSecond*1000);return true}spawn();return true},
  snapshot(){return {phase,elapsed,distance,progress:phase==='complete'?c.goalMs:Math.min(c.goalMs-1,Math.floor(travel)),pits:pits.map(p=>({...p})),shoes:pose(),
   visible:phase==='fall'?phaseTime<c.fallMs:phase==='respawn'?Math.floor(phaseTime/c.blinkIntervalMs)%2===0:phase!=='complete',side}}
 };
}
