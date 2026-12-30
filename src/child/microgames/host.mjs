import {choose,submit,validAnswer} from '../question-engine.mjs';
// Host owns answer evaluation and lifecycle. A game receives only display options
// and a guarded submit callback; it cannot write progress or navigate.
export function createMicrogameHost({question,initial,makeGame,onUpdate,onFeedback,onSolved,onBusy=()=>{},onAnnounce=()=>{}}){
 let state=initial,game=null,disposed=false,busy=false,started=false,running=false,generation=0;
 const pauses=new Set();let pendingFeedback=null;
 function reconcile(){
  if(disposed||!game||!started)return;
  const next=pauses.size===0&&!busy&&state.result!=='correct';
  if(next===running)return;running=next;if(next)game.resume();else game.pause();
 }
 function flushFeedback(){if(disposed||pauses.size||!pendingFeedback)return;const start=pendingFeedback;pendingFeedback=null;start()}
 function answer(id){
  if(disposed||!started||!running||busy||state.result==='correct'||!validAnswer(question,state,[id]))return false;
  state=submit(question,choose(question,state,[id]));const token=++generation;busy=true;reconcile();
  onUpdate(state);onAnnounce(state.result);onBusy(true);
  let reacted=false;
  const reactionDone=()=>{
   if(disposed||!busy||token!==generation||reacted)return;reacted=true;
   pendingFeedback=()=>{
    if(disposed||!busy||token!==generation)return;
    onFeedback(state.result,()=>{
     if(disposed||!busy||token!==generation)return;
     busy=false;game.settle(state.result);onBusy(false);onSolved(state.result==='correct');reconcile();
    });
   };
   flushFeedback();
  };
  if(game.react)game.react(id,state.result,reactionDone);else{game.accept?.(id,state.result);reactionDone()}
  return true;
 }
 game=makeGame({options:initial.order.map(id=>({id,label:question.kind==='trueFalse'?(id==='true'?'True':'False'):question.choices.find(c=>c.id===id).text})),answer});
 return {
  start(){if(disposed||started)return;started=true;game.start();game.setBlocked?.(pauses.size>0);if(state.result==='correct')game.settle('correct');reconcile()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);game.setBlocked?.(pauses.size>0);reconcile();flushFeedback()},
  settings(){return disposed?[]:game.settings?.()??[]},
  destroy(){if(disposed)return;disposed=true;running=false;pendingFeedback=null;game.destroy();game=null},
  get state(){return state},get running(){return running}
 };
}
