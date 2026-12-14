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
const mapping=q=>['matching','categorization'].includes(q.kind);
export function newPresentation(q,random=Math.random){
 const [first,second]=orders(q);
 return {order:q.kind==='trueFalse'?first:shuffle(first,random),secondary:shuffle(second,random),answer:mapping(q)?first.map(()=>null):[],result:'unanswered',acknowledged:false};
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
 return s.result==='unanswered'||(completeAnswer(q,s)&&(s.result==='correct')===isCorrect(q,s));
}
export function choose(q,s,answer){
 if(s.result==='correct'||!validAnswer(q,s,answer))return s;
 return {...s,answer:[...answer],result:'unanswered'};
}
export function submit(q,s){
 if(s.result==='correct'||!completeAnswer(q,s))return s;
 return {...s,result:isCorrect(q,s)?'correct':'retry'};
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
