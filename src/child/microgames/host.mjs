import {choose,submit,validAnswer,isCorrect} from '../question-engine.mjs';
// Use the already persisted, randomly shuffled full order. Picking its
// first decoys gives a random subset without reshuffling on retries/reload
// or altering the authoritative question session.
export function displayedChoiceIds(question,state,maxChoices){
 if(maxChoices===undefined||state.order.length<=maxChoices)return state.order;
 const correct=state.order.find(id=>isCorrect(question,state,[id]));
 if(correct===undefined)return state.order;
 const decoys=state.order.filter(id=>id!==correct).slice(0,maxChoices-1);
 return state.order.filter(id=>id===correct||decoys.includes(id));
}
// Host owns answer evaluation and lifecycle. A game receives only display options
// and a guarded submit callback; it cannot write progress or navigate.
export function createMicrogameHost({question,initial,maxChoices,wordAssembly=false,makeGame,onUpdate,onFeedback,onSolved,onBusy=()=>{},onAnnounce=()=>{}}){
 let state=initial,game=null,disposed=false,busy=false,started=false,running=false,generation=0;
 const displayed=displayedChoiceIds(question,initial,maxChoices);
 const pauses=new Set();let pendingFeedback=null;
 function reconcile(){
  if(disposed||!game||!started)return;
  const next=pauses.size===0&&!busy&&state.result!=='correct';
  if(next===running)return;running=next;if(next)game.resume();else game.pause();
 }
 function flushFeedback(){if(disposed||pauses.size||!pendingFeedback)return;const start=pendingFeedback;pendingFeedback=null;start()}
 function available(){return !disposed&&started&&running&&!busy&&state.result!=='correct'}
 function feedback(id,result,{recorded=false}={}){
  const token=++generation;busy=true;reconcile();
  if(recorded)onUpdate(state);onAnnounce(result);onBusy(true);
  let reacted=false;
  const reactionDone=()=>{
   if(disposed||!busy||token!==generation||reacted)return;reacted=true;
   pendingFeedback=()=>{
    if(disposed||!busy||token!==generation)return;
    onFeedback(result,()=>{
     if(disposed||!busy||token!==generation)return;
     busy=false;game.settle(result);onBusy(false);onSolved(result==='correct');reconcile();
    });
   };
   flushFeedback();
  };
  if(recorded&&game.react)game.react(id,result,reactionDone);else{if(recorded)game.accept?.(id,result);reactionDone()}
  return true;
 }
 function answer(id){
  if(!available()||!displayed.includes(id)||!validAnswer(question,state,[id]))return false;
  state=submit(question,choose(question,state,[id]));
  return feedback(id,state.result,{recorded:true});
 }
 // A wrong letter is not an authored decoy choice or a completed answer.
 // Use the same guarded retry feedback without fabricating a saved answer.
 function retryStep(){return wordAssembly&&available()?feedback(null,'retry'):false}
 const asOptions=ids=>ids.map(id=>({id,label:question.kind==='trueFalse'?(id==='true'?'True':'False'):question.choices.find(c=>c.id===id).text}));
 game=makeGame({options:asOptions(displayed),chooseOptions:count=>asOptions(displayedChoiceIds(question,initial,Math.min(count,maxChoices??displayed.length))),questionKind:question.kind,answer,...(wordAssembly?{word:asOptions(displayed.filter(id=>isCorrect(question,initial,[id])))[0],retryStep}:{})});
 return {
  start(){if(disposed||started)return;started=true;game.start();game.setBlocked?.(pauses.size>0);if(state.result==='correct')game.settle('correct');reconcile()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);game.setBlocked?.(pauses.size>0);reconcile();flushFeedback()},
  settings(){return disposed?[]:game.settings?.()??[]},
  configure(config){if(disposed||!game.configure)return false;game.configure(config);return true},
  destroy(){if(disposed)return;disposed=true;running=false;pendingFeedback=null;game.destroy();game=null},
  get state(){return state},get running(){return running}
 };
}
