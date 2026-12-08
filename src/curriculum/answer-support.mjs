// Private review state, separate from curriculum. Exact snapshots are compared
// at validation time, not trusted as approval of correctness.
export function supportQuestion(lesson,path){
 const parts=typeof path==='string'?path.split('/').slice(1):[];
 let q;
 if(parts.length===3&&parts[0]==='quiz'&&parts[1]==='questions'&&/^\d+$/.test(parts[2]))q=lesson.quiz?.questions?.[Number(parts[2])];
 else if(parts.length===5&&parts[0]==='days'&&/^[0-5]$/.test(parts[1])&&parts[2]==='challenge'&&parts[3]==='questions'&&/^\d+$/.test(parts[4]))q=lesson.days?.[Number(parts[1])]?.challenge?.questions?.[Number(parts[4])];
 return q;
}
export function supportSnapshot(lesson,path){
 const q=supportQuestion(lesson,path);
 if(!q||!Array.isArray(q.evidence))return null;
 const days=[...new Set(q.evidence.map(e=>e.day))].sort((a,b)=>a-b);
 return JSON.stringify({lesson:lesson.id,question:q,days:days.map(day=>({day,spans:lesson.days?.[day-1]?.reading?.spans,explanation:lesson.days?.[day-1]?.explanation}))});
}
export function validSupportReviews(reviews){
 return Array.isArray(reviews)&&reviews.length<=100&&reviews.every(r=>r&&typeof r==='object'&&Object.keys(r).length===2&&typeof r.path==='string'&&typeof r.snapshot==='string'&&r.snapshot.length<=262144)&&new Set(reviews.map(r=>r.path)).size===reviews.length;
}
export function reviewSupport(session,path){
 const snapshot=supportSnapshot(session.working,path);
 if(!snapshot)throw Error('Question no longer exists. Run preflight again.');
 const reviews=(session.supportReviews??[]).filter(r=>r.path!==path);
 return {...session,supportReviews:[...reviews,{path,snapshot}]};
}
export function retainCurrentReviews(session){
 if(!session.supportReviews)return session;
 return {...session,supportReviews:session.supportReviews.filter(r=>r.snapshot===supportSnapshot(session.working,r.path))};
}
export function answerSummary(q){
 if(q?.choices)return q.choices.find(c=>c.id===q.correctChoiceId)?.text??'Correct answer not set';
 if(q?.kind==='trueFalse')return q.correct?'True':'False';
 if(q?.pairs)return q.pairs.map(p=>p.left+' — '+p.right).join('; ');
 if(q?.kind==='multipleSelect')return q.items.filter(i=>i.correct).map(i=>i.text).join('; ');
 if(q?.kind==='categorization')return q.items.map(i=>i.text+' — '+(q.categories.find(c=>c.id===i.categoryId)?.text??'Unassigned')).join('; ');
 if(q?.items)return q.items.map(p=>p.text).join(' → ');
 return 'Review this question in its editor.';
}
