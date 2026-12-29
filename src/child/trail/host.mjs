// Independent trail state. The monotonic clock excludes pauses.
export const nextFoot=(count,first='left')=>count%2===0?first:first==='left'?'right':'left';
export function nextStep(count,side,total=50,first='left'){
 return count<total&&(side==='either'||(['left','right'].includes(side)&&(count===0||side===nextFoot(count,first))))?count+1:count;
}
export const formatTrailTime=ms=>ms===null?'Time unavailable':(ms/1000).toFixed(2)+' s';
export function createTrailHost({initial=0,total=50,firstFoot=initial?'left':null,elapsedMs=initial?null:0,now=()=>performance.now(),makeGame,onStep,onTiming=()=>{},onContinue}){
 let count=initial,game,disposed=false,started=false,continued=false,clockStart=null;const pauses=new Set();
 const timing=()=>({firstFoot,elapsedMs});
 function stopClock(at=now()){
  if(clockStart===null)return false;
  elapsedMs+=Math.max(0,at-clockStart);clockStart=null;return true;
 }
 function runClock(at=now()){
  if(started&&!disposed&&!pauses.size&&count>0&&count<total&&elapsedMs!==null&&clockStart===null)clockStart=at;
 }
 function step(side){
  if(disposed||!started||pauses.size)return false;
  const next=nextStep(count,side,total,firstFoot??'left');if(next===count)return false;
  const at=now();
  if(count===0){firstFoot=side==='right'?'right':'left';elapsedMs=0}
  else stopClock(at);
  count=next;onStep(count,timing());game.update(count,timing());runClock(at);return true;
 }
 game=makeGame({initial,total,firstFoot,elapsedMs,step,continueTrail:()=>{if(!disposed&&started&&!continued&&!pauses.size&&count===total){continued=true;onContinue()}}});
 return {start(){if(disposed||started)return;started=true;game.setPaused(pauses.size>0);game.start();runClock()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);
   if(pauses.size){if(stopClock())onTiming(count,timing())}else runClock();game.setPaused(pauses.size>0)},
  settings(){return disposed?[]:game.settings?.()??[]},
  destroy(){if(disposed)return;if(stopClock())onTiming(count,timing());disposed=true;game.destroy()},
  get count(){return count}};
}

// Timed games own their simulation, but the host owns persistence, completion,
// pause aggregation and stale callback rejection, just as for walking.
export function createTimedTrailHost({initial=0,total,makeGame,onProgress,onContinue,saveIntervalMs=500}){
 let count=initial,saved=initial,started=false,disposed=false,continued=false;const pauses=new Set();
 function flush(){if(count!==saved){onProgress(count);saved=count}}
 function report(n){
  if(!started||disposed||pauses.size||!Number.isInteger(n)||n<count||n>total)return false;
  count=n;if(count===total||count-saved>=saveIntervalMs)flush();return true;
 }
 const game=makeGame({initial,total,report,continueTrail:()=>{
  if(started&&!disposed&&!continued&&!pauses.size&&count===total){flush();continued=true;onContinue()}
 }});
 return {start(){if(started||disposed)return;started=true;game.setPaused(pauses.size>0);game.start()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);game.setPaused(pauses.size>0);if(pauses.size)flush()},
  settings(){return disposed?[]:game.settings?.()??[]},forcePit(){return !disposed&&!pauses.size&&game.forcePit?.()},
  destroy(){if(disposed)return;flush();disposed=true;game.destroy()},get count(){return count}};
}
