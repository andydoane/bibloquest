import {choose,submit,validAnswer} from '../question-engine.mjs';
// Host owns answer evaluation and lifecycle. A game receives only display options
// and a guarded submit callback; it cannot write progress or navigate.
export function createMicrogameHost({question,initial,makeGame,onUpdate,onFeedback,onSolved,onBusy=()=>{},onAnnounce=()=>{}}){
 let state=initial,game=null,disposed=false,busy=false,started=false,running=false,generation=0;
 const pauses=new Set();
 function reconcile(){
  if(disposed||!game||!started)return;
  const next=pauses.size===0&&!busy&&state.result!=='correct';
  if(next===running)return;running=next;if(next)game.resume();else game.pause();
 }
 function answer(id){
  if(disposed||!started||!running||busy||state.result==='correct'||!validAnswer(question,state,[id]))return false;
  state=submit(question,choose(question,state,[id]));const token=++generation;busy=true;reconcile();
  onUpdate(state);onAnnounce(state.result);onBusy(true);
  game.accept(id,state.result);
  onFeedback(state.result,()=>{
   if(disposed||!busy||token!==generation)return;
   busy=false;game.settle(state.result);onBusy(false);onSolved(state.result==='correct');reconcile();
  });return true;
 }
 game=makeGame({options:initial.order.map(id=>({id,label:id==='true'?'True':id==='false'?'False':id})),answer});
 return {
  start(){if(disposed||started)return;started=true;game.start();game.setBlocked?.(pauses.size>0);if(state.result==='correct')game.settle('correct');reconcile()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);game.setBlocked?.(pauses.size>0);reconcile()},
  destroy(){if(disposed)return;disposed=true;running=false;game.destroy();game=null},
  get state(){return state},get running(){return running}
 };
}
