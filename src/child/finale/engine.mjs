import {shuffle} from '../question-engine.mjs';
export const BONUS_MS=30000;
export const bonusBand=ms=>1-ms/BONUS_MS>=.60?'green':1-ms/BONUS_MS>=.25?'yellow':'red';
export const ELIMINATIONS=Object.freeze(['hand-grab','bomb-drop','sword-slice','paw-grab','tv-remote','eraser','vacuum','plunger','snackman','boxing','cars']);
export const remainingSeconds=ms=>Math.max(0,Math.floor((BONUS_MS-Math.max(0,ms))/1000));
export const quizPoints=(correct,ms)=>correct?100+10*remainingSeconds(ms):0;
export const quizStars=correct=>correct===10?3:correct>=8?2:1;
export function newFinale(questions,random=Math.random){
 const deck=[];while(deck.length<questions.length){const group=shuffle(ELIMINATIONS,random);if(deck.at(-1)===group[0])group.push(group.shift());deck.push(...group)}
 return {orders:questions.map(q=>shuffle(q.choices.map(c=>c.id),random)),deck:deck.slice(0,questions.length),answers:[],index:0,elapsedMs:0,tutorialSeen:false};
}
export function validFinale(questions,s){
 if(!s||!Array.isArray(s.orders)||s.orders.length!==questions.length||!Array.isArray(s.deck)||s.deck.length!==questions.length||!s.deck.every(x=>ELIMINATIONS.includes(x))||!Array.isArray(s.answers)||!Number.isInteger(s.index)||s.index<0||s.index>questions.length||![s.index,s.index+1].includes(s.answers.length)||s.answers.length>questions.length||!Number.isFinite(s.elapsedMs)||s.elapsedMs<0||s.elapsedMs>BONUS_MS||typeof s.tutorialSeen!=='boolean')return false;
 if(s.answers.length&&!s.tutorialSeen||s.answers.length>s.index&&s.elapsedMs!==s.answers[s.index]?.elapsedMs||s.index===questions.length&&s.elapsedMs!==0)return false;
 return questions.every((q,i)=>Array.isArray(s.orders[i])&&s.orders[i].length===q.choices.length&&new Set(s.orders[i]).size===q.choices.length&&s.orders[i].every(id=>q.choices.some(c=>c.id===id)))&&s.answers.every((a,i)=>a&&s.orders[i].includes(a.id)&&Number.isFinite(a.elapsedMs)&&a.elapsedMs>=0&&a.elapsedMs<=BONUS_MS&&a.correct===(a.id===questions[i].correctChoiceId)&&a.points===quizPoints(a.correct,a.elapsedMs));
}
export function saveElapsed(s,ms){
 if(s.index>=s.orders.length||s.answers.length!==s.index||!Number.isFinite(ms))return s;
 const elapsedMs=Math.min(BONUS_MS,Math.max(s.elapsedMs,ms));return elapsedMs===s.elapsedMs?s:{...s,elapsedMs};
}
export function answerFinale(questions,s,id,ms){
 if(s.index>=questions.length||s.answers.length!==s.index||!s.orders[s.index].includes(id)||!s.tutorialSeen)return s;
 const next=saveElapsed(s,ms),correct=id===questions[s.index].correctChoiceId;
 return {...next,answers:[...next.answers,{id,elapsedMs:next.elapsedMs,correct,points:quizPoints(correct,next.elapsedMs)}]};
}
export function acknowledgeFinale(s){
 if(s.answers.length!==s.index+1)return s;
 return {...s,index:s.index+1,elapsedMs:0};
}
export const finaleComplete=s=>!!s&&s.index===s.orders.length&&s.answers.length===s.orders.length;
export function finaleTotals(s){return {correct:s.answers.filter(a=>a.correct).length,points:s.answers.reduce((n,a)=>n+a.points,0)}}
export function wrongOrder(q,order,random=Math.random,elimination=null){
 const wrong=order.filter(id=>id!==q.correctChoiceId);
 if(elimination==='hand-grab'||elimination==='paw-grab'){const bottom=wrong.pop();return [...shuffle(wrong,random),bottom]}
 return shuffle(wrong,random);
}
// One presentation plan for every score, independent of the scoring formula.
export function summaryRevealPlan(correct){return {count:300,points:900,stars:Array.from({length:quizStars(correct)},(_,i)=>1500+i*400)}}
// Monotonic active bonus clock, saturating at zero; pauses never consume time.
export function createBonusClock({initial=0,now=()=>performance.now(),onTick=()=>{},onSave=()=>{}}={}){
 let elapsed=Math.min(BONUS_MS,Math.max(0,initial)),start=null,interval=null,disposed=false,lastSaved=elapsed;
 const pauses=new Set();let enabled=false;
 const value=()=>Math.min(BONUS_MS,elapsed+(start===null?0:Math.max(0,now()-start)));
 function save(v){if(v!==lastSaved){lastSaved=v;onSave(v)}}
 function stop(){elapsed=value();start=null;if(interval!==null)clearInterval(interval);interval=null;save(elapsed);return elapsed}
 function reconcile(){if(disposed||!enabled||pauses.size||elapsed>=BONUS_MS){stop();return}if(start!==null)return;start=now();interval=setInterval(()=>{const v=value();onTick(v);if(v-lastSaved>=1000||v===BONUS_MS)save(v);if(v===BONUS_MS)stop()},80)}
 return {start(){enabled=true;reconcile()},pause(reason,yes){if(disposed)return;if(yes)pauses.add(reason);else pauses.delete(reason);reconcile()},freeze(){enabled=false;return stop()},destroy(){if(disposed)return;enabled=false;stop();disposed=true},value};
}
