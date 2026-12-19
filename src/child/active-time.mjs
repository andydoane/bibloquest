// Single-use active-time delay: independent pause reasons, cancellation and stale callback guard.
export function activeDelay(onDone,{now=()=>performance.now(),setTimer=setTimeout,clearTimer=clearTimeout}={}){
 let remaining=null,startedAt=0,timer=null,disposed=false,generation=0;const pauses=new Set();
 function stop(){
  if(timer===null)return;
  clearTimer(timer);timer=null;generation++;remaining=Math.max(0,remaining-(now()-startedAt));
 }
 function reconcile(){
  if(disposed||remaining===null||pauses.size||timer!==null)return;
  startedAt=now();const token=++generation;
  timer=setTimer(()=>{if(disposed||token!==generation)return;timer=null;remaining=null;disposed=true;onDone()},remaining);
 }
 return {
  start(ms){if(disposed||remaining!==null)return;remaining=Math.max(0,ms);reconcile()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);if(pauses.size)stop();else reconcile()},
  destroy(){stop();disposed=true;remaining=null}
 };
}

// Monotonic active stopwatch for invitations that never schedule or gate
// an action. Multiple pause reasons are counted as a single inactive span.
export function activeClock({now=()=>performance.now(),initialPauses=[]}={}){
 const pauses=new Set(initialPauses);let accumulated=0,activeAt=pauses.size?null:now(),disposed=false;
 function elapsed(){return accumulated+(activeAt===null?0:Math.max(0,now()-activeAt))}
 function stop(){accumulated=elapsed();activeAt=null}
 return {
  get elapsedMs(){return elapsed()},
  get inactive(){return disposed||pauses.size>0},
  setPaused(reason,value){
   if(disposed)return;
   if(value)pauses.add(reason);else pauses.delete(reason);
   if(pauses.size)stop();else if(activeAt===null)activeAt=now();
  },
  destroy(){if(!disposed){stop();disposed=true}}
 };
}
