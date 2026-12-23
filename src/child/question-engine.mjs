// Pure question logic shared by recap, fallback presentations and future games.
const choiceKinds=new Set(['recap','multipleChoice','singleWordChoice','fillBlank']);
const ids=a=>a.map(x=>x.id);
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const setEqual=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
export function shuffle(a,random=Math.random){
 const out=[...a];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out;
}
function orders(q){
 if(choiceKinds.has(q.kind))return [ids(q.choices),[]];
 if(q.kind==='trueFalse')return [['true','false'],[]];
 if(q.kind==='matching')return [ids(q.pairs),ids(q.pairs)];
 if(q.kind==='categorization')return [ids(q.items),ids(q.categories)];
 if(['sequence','multipleSelect'].includes(q.kind))return [ids(q.items),[]];
 throw Error('Unsupported question format: '+q.kind);
}
export const pairColors=Object.freeze(['red','orange','yellow','green','blue','purple']);
const mapping=q=>['matching','categorization'].includes(q.kind);
export function newPresentation(q,random=Math.random){
 const [first,second]=orders(q);
 const state={order:q.kind==='trueFalse'?first:shuffle(first,random),secondary:shuffle(second,random),answer:mapping(q)?first.map(()=>null):[],result:'unanswered',acknowledged:false};
 return mapping(q)?{...state,colors:shuffle(pairColors,random).slice(0,q.kind==='matching'?first.length:second.length),locked:[]}:state;
}
export function validAnswer(q,s,a){
 if(!Array.isArray(a))return false;
 if(mapping(q))return a.length===s.order.length&&a.every(x=>x===null||s.secondary.includes(x));
 return a.length<=(choiceKinds.has(q.kind)||q.kind==='trueFalse'?1:s.order.length)&&new Set(a).size===a.length&&a.every(x=>s.order.includes(x));
}
export function completeAnswer(q,s){
 if(mapping(q))return s.answer.every(x=>x!==null);
 if(q.kind==='sequence')return s.answer.length===s.order.length;
 return s.answer.length>0;
}
export function isCorrect(q,s,a=s.answer){
 if(!validAnswer(q,s,a))return false;
 if(choiceKinds.has(q.kind))return same(a,[q.correctChoiceId]);
 if(q.kind==='trueFalse')return same(a,[String(q.correct)]);
 if(q.kind==='multipleSelect')return setEqual(a,ids(q.items.filter(x=>x.correct)));
 if(q.kind==='sequence')return same(a,ids(q.items));
 if(q.kind==='matching')return same(a,s.order);
 if(q.kind==='categorization')return same(a,s.order.map(id=>q.items.find(x=>x.id===id).categoryId));
 return false;
}
export function validPresentation(q,s){
 if(!s||!Array.isArray(s.order)||!Array.isArray(s.secondary)||!['unanswered','retry','correct'].includes(s.result)||typeof s.acknowledged!=='boolean'||(s.acknowledged&&s.result!=='correct'))return false;
 const [first,second]=orders(q);
 if(!setEqual(s.order,first)||!setEqual(s.secondary,second)||(q.kind==='trueFalse'&&!same(s.order,first))||!validAnswer(q,s,s.answer))return false;
 // Old dropdown saves have neither field; accept them unchanged until the view upgrades them.
 if(s.colors!==undefined||s.locked!==undefined){
  if(!mapping(q)||!Array.isArray(s.colors)||s.colors.length!==(q.kind==='matching'?first.length:second.length)||new Set(s.colors).size!==s.colors.length||!s.colors.every(c=>pairColors.includes(c))||!Array.isArray(s.locked)||new Set(s.locked).size!==s.locked.length||!s.locked.every(id=>s.order.includes(id)&&rowCorrect(q,s,s.order.indexOf(id))))return false;
  if(q.kind==='matching'&&s.answer.some((id,i)=>id!==null&&id!==s.secondary[i]))return false;
 }
 return s.result==='unanswered'||(completeAnswer(q,s)&&(s.result==='correct')===isCorrect(q,s));
}
export function choose(q,s,answer){
 if(s.result==='correct'||!validAnswer(q,s,answer))return s;
 if(s.locked?.some(id=>answer[s.order.indexOf(id)]!==s.answer[s.order.indexOf(id)]))return s;
 if(q.kind==='matching'&&s.colors){
  const assigned=answer.filter(id=>id!==null);
  if(new Set(assigned).size!==assigned.length)return s;
  return {...s,secondary:arrange(s.secondary,answer),answer:[...answer],result:'unanswered'};
 }
 return {...s,answer:[...answer],result:'unanswered'};
}
export function submit(q,s){
 if(s.result==='correct'||!completeAnswer(q,s))return s;
 return {...s,result:isCorrect(q,s)?'correct':'retry'};
}
// Move explicitly assigned right-hand IDs into their rows, retaining all others.
function arrange(secondary,answer){
 const rest=secondary.filter(id=>!answer.includes(id));
 return answer.map(id=>id??rest.shift());
}
export function rowCorrect(q,s,i){
 return s.answer[i]===(q.kind==='matching'?s.order[i]:q.items.find(x=>x.id===s.order[i]).categoryId);
}
// Upgrade the former dropdown presentation without discarding a valid journey.
// Duplicate legacy dropdown selections cannot represent a one-to-one pair:
// retain a correct occurrence first, then the first remaining occurrence.
export function restorePresentation(q,s,random=Math.random){
 let next=s;
 if(mapping(q)&&!s.colors){
  let answer=[...s.answer];
  if(q.kind==='matching'){
   const used=new Set();
   for(const [i,id] of answer.entries())if(id===s.order[i])used.add(id);
   answer=answer.map((id,i)=>{if(id===null||id===s.order[i])return id;if(used.has(id))return null;used.add(id);return id});
  }
  next={...s,answer,secondary:q.kind==='matching'?arrange(s.secondary,answer):s.secondary,
   colors:shuffle(pairColors,random).slice(0,q.kind==='matching'?s.order.length:s.secondary.length),locked:[]};
 }
 return finishRetry(q,next);
}
// Save the resolved retry before the child can interact again. On interrupted
// feedback, restoration performs the identical transition without replaying it.
export function finishRetry(q,s){
 if(s.result!=='retry')return s;
 if(q.kind==='sequence')return {...s,answer:[],result:'unanswered'};
 if(!mapping(q))return s;
 const locked=s.order.filter((id,i)=>rowCorrect(q,s,i));
 return {...s,locked,answer:q.kind==='categorization'?s.answer.map((id,i)=>locked.includes(s.order[i])?id:null):s.answer,result:'unanswered'};
}
export function matchPair(q,s,left,right){
 if(q.kind!=='matching'||s.result==='correct'||!s.colors)return s;
 const i=s.order.indexOf(left),j=s.secondary.indexOf(right);
 if(i<0||j<0||s.locked.includes(left)||s.locked.includes(s.order[j]))return s;
 const answer=[...s.answer],secondary=[...s.secondary];
 if(i!==j){[secondary[i],secondary[j]]=[secondary[j],secondary[i]];answer[j]=null}
 answer[i]=right;
 return {...s,secondary,answer,result:'unanswered'};
}
export function assignCategory(q,s,item,category){
 if(q.kind!=='categorization'||s.result==='correct'||!s.colors)return s;
 const i=s.order.indexOf(item);
 if(i<0||s.locked.includes(item)||(category!==null&&!s.secondary.includes(category))||s.answer[i]===category)return s;
 const answer=[...s.answer];answer[i]=category;return choose(q,s,answer);
}
export function displayPrompt(q,s){
 const prompt=filledPrompt(q,s),instruction='Tap a selected item to remove it.';
 return q.kind==='sequence'&&!prompt.toLowerCase().includes(instruction.toLowerCase().slice(0,-1))?prompt+' '+instruction:prompt;
}
export function filledPrompt(q,s){
 if(s?.result!=='correct'||!['recap','fillBlank'].includes(q.kind))return q.prompt;
 return q.prompt.replace(/_+/,()=>q.choices.find(c=>c.id===q.correctChoiceId).text);
}
export const recapKey='recap';
export function validateQuestionSessions(day,sessions){
 const map=Object.fromEntries([...(day.intro.kind==='recap'?[[recapKey,day.intro]]:[]),...(day.day<6?day.questions.map(q=>[q.id,q]):[])]);
 return Object.entries(sessions).every(([key,s])=>Object.hasOwn(map,key)&&validPresentation(map[key],s));
}
export function nextQuestion(questions,sessions){return questions.find(q=>!sessions[q.id]?.acknowledged)??null}
