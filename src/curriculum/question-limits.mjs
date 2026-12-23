// Proposed phone-friendly limits: edit this file, not individual lessons.
// Count Unicode code points, including punctuation and spaces.
export const QUESTION_LIMITS=Object.freeze({
 dailyQuestions:{min:1,max:5},
 multipleChoice:{prompt:150,answer:90,minDecoys:2,maxDecoys:4},
 singleWordChoice:{prompt:150,answer:24,minDecoys:2,maxDecoys:4},
 trueFalse:{prompt:120},
 matching:{prompt:150,item:44,min:2,max:5},
 sequence:{prompt:150,item:60,min:2,max:5},
 fillBlank:{prompt:120,answer:32,minDecoys:2,maxDecoys:4},
 multipleSelect:{prompt:150,item:40,min:4,max:8,minCorrect:2,minDecoys:1},
 categorization:{prompt:150,category:24,item:40,min:4,max:8}
});
export const QUESTION_KINDS=Object.freeze({
 multipleChoice:'Multiple choice — phrase answers',singleWordChoice:'Multiple choice — one-word answers',
 trueFalse:'True / false',matching:'Matching',sequence:'Sequence',fillBlank:'Fill in the blank',
 multipleSelect:'Multiple select',categorization:'Categorization (two groups)'
});
export const singleWord=text=>typeof text==='string'&&/^(?:\p{L}[\p{L}\p{M}]*(?:[-'’][\p{L}\p{M}]+)*|[0-9]+)$/u.test(text.trim());
export const charCount=text=>Array.from(text??'').length;
export function questionLimitIssues(q,path){
 const l=QUESTION_LIMITS[q.kind],issues=[];
 if(!l)return issues;
 const add=(p,m)=>issues.push({code:'question.limit',path:path+p,message:m,severity:'error'});
 const length=(t,max,p)=>{if(charCount(t)>max)add(p,'Use at most '+max+' characters (currently '+charCount(t)+').')};
 const size=(a,min,max,p)=>{if(a.length<min||a.length>max)add(p,'Use '+min+'–'+max+' entries (currently '+a.length+').')};
 length(q.prompt,l.prompt,'/prompt');
 if(q.choices){
  size(q.choices,l.minDecoys+1,l.maxDecoys+1,'/choices');
  q.choices.forEach((c,i)=>{length(c.text,l.answer,'/choices/'+i+'/text');if(q.kind==='singleWordChoice'&&!singleWord(c.text))add('/choices/'+i+'/text','Use one word or a whole number, without spaces.')});
 }
 if(q.pairs){size(q.pairs,l.min,l.max,'/pairs');q.pairs.forEach((p,i)=>{length(p.left,l.item,'/pairs/'+i+'/left');length(p.right,l.item,'/pairs/'+i+'/right')})}
 if(q.items){size(q.items,l.min,l.max,'/items');q.items.forEach((p,i)=>length(p.text,l.item,'/items/'+i+'/text'))}
 if(q.kind==='multipleSelect'){
  const right=q.items.filter(i=>i.correct).length;
  if(right<l.minCorrect||q.items.length-right<l.minDecoys)add('/items','Include at least '+l.minCorrect+' correct items and '+l.minDecoys+' decoy(s).');
 }
 if(q.kind==='categorization'){
  q.categories.forEach((c,i)=>length(c.text,l.category,'/categories/'+i+'/text'));
  if(q.categories.some(c=>!q.items.some(i=>i.categoryId===c.id)))add('/items','Both categories must contain at least one item.');
 }
 return issues;
}
