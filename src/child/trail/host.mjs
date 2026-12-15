// Independent trail activities use a count, not the question engine.
export const nextFoot=count=>count%2===0?'left':'right';
export function nextStep(count,side,total=50){
 return count<total&&(side===nextFoot(count)||side==='either')?count+1:count;
}
export function createTrailHost({initial=0,total=50,makeGame,onStep,onContinue}){
 let count=initial,game,disposed=false,started=false,continued=false;const pauses=new Set();
 function step(side){
  if(disposed||!started||pauses.size)return false;
  const next=nextStep(count,side,total);if(next===count)return false;
  count=next;onStep(count);game.update(count);return true;
 }
 game=makeGame({initial,total,step,continueTrail:()=>{if(!disposed&&started&&!continued&&!pauses.size&&count===total){continued=true;onContinue()}}});
 return {start(){if(disposed||started)return;started=true;game.setPaused(pauses.size>0);game.start()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);game.setPaused(pauses.size>0)},
  settings(){return disposed?[]:game.settings?.()??[]},
  destroy(){if(disposed)return;disposed=true;game.destroy()},
  get count(){return count}};
}
