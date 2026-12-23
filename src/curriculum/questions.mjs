import {QUESTION_LIMITS,QUESTION_KINDS,singleWord} from './question-limits.mjs';
export function migrateQuestions(lesson){
 const retired=Object.create(null);
 for(const day of (Array.isArray(lesson.days)?lesson.days:[])){
  for(const q of (Array.isArray(day?.challenge?.questions)?day.challenge.questions:[])){
   if(!q||typeof q!=='object')continue;
   if(Object.hasOwn(q,'presentations')||Object.hasOwn(q,'wordHunt')){
    if(typeof q.id==='string')retired[q.id]={...(Object.hasOwn(q,'presentations')?{presentations:q.presentations}:{}),...(Object.hasOwn(q,'wordHunt')?{wordHunt:q.wordHunt}:{})};
    if(q.kind==='multipleChoice'&&Array.isArray(q.choices)&&q.choices.length&&q.choices.every(c=>singleWord(c?.text)))q.kind='singleWordChoice';
    delete q.presentations;delete q.wordHunt;
   }
  }
 }
 return retired;
}
const entry=(i,text='')=>({id:'entry-'+(i+1),text});
export const DEFAULT_QUESTION_PROMPTS=Object.freeze({
 sequence:'Tap the events in the order they happened.',
 matching:'Tap an item on the left, then tap its match on the right.',
 categorization:'Drag each item into the group where it belongs.'
});
export function questionWithKind(q,kind){
 if(!Object.hasOwn(QUESTION_KINDS,kind))throw Error('Unknown question format');
 if(q.kind===kind)return structuredClone(q);
 const next={id:q.id,kind,prompt:DEFAULT_QUESTION_PROMPTS[kind]??q.prompt,...(q.origin?{origin:structuredClone(q.origin)}:{}),...(q.evidence?{evidence:structuredClone(q.evidence)}:{})};
 if(q.checkBible)next.checkBible=structuredClone(q.checkBible);
 const choiceKinds=['multipleChoice','singleWordChoice','fillBlank'];
 if(choiceKinds.includes(kind)){
  if(choiceKinds.includes(q.kind)){next.choices=structuredClone(q.choices);next.correctChoiceId=q.correctChoiceId}
  else{next.choices=Array.from({length:QUESTION_LIMITS[kind].minDecoys+1},(_,i)=>entry(i));next.correctChoiceId=next.choices[0].id}
 }else if(kind==='trueFalse')next.correct=true;
 else if(kind==='matching')next.pairs=Array.from({length:QUESTION_LIMITS.matching.min},(_,i)=>({id:entry(i).id,left:'',right:''}));
 else if(kind==='sequence')next.items=Array.from({length:QUESTION_LIMITS.sequence.min},(_,i)=>entry(i));
 else if(kind==='multipleSelect')next.items=Array.from({length:QUESTION_LIMITS.multipleSelect.min},(_,i)=>({...entry(i),correct:i<QUESTION_LIMITS.multipleSelect.minCorrect}));
 else if(kind==='categorization'){
  next.categories=[entry(0),entry(1)];
  next.items=Array.from({length:QUESTION_LIMITS.categorization.min},(_,i)=>({...entry(i),categoryId:next.categories[i%2].id}));
 }
 return next;
}
export function newDailyQuestion(lesson,day,kind='multipleChoice',reservedIds=[]){
 const d=lesson.days[day-1],prefix=lesson.id+'-d'+String(day).padStart(2,'0')+'-q';
 const ids=new Set([...d.challenge.questions.map(q=>q.id),...reservedIds]);
 let n=1;while(ids.has(prefix+String(n).padStart(2,'0')))n++;
 return questionWithKind({id:prefix+String(n).padStart(2,'0'),prompt:'',checkBible:{spans:[]}},kind);
}
export function moveQuestion(questions,index,delta){
 const next=questions.slice(),to=index+delta;if(![-1,1].includes(delta)||!next[index]||!next[to])return next;
 [next[index],next[to]]=[next[to],next[index]];return next;
}
