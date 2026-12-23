import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLessonValidator} from '../src/curriculum/validate.mjs';
import {loadCanonicalBsbLibrary} from '../src/scripture/structured.mjs';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const schema=JSON.parse(await read('schemas/lesson-v1.schema.json'));
const bsb=await loadCanonicalBsbLibrary(path=>read('content/scripture/'+path));
const validate=createLessonValidator(schema,bsb);
const real=JSON.parse(await read('content/lessons/ot55.json'));
const fixture=JSON.parse(await read('examples/ot55-fixture.json'));
const options={fileName:'ot55.json'};
const fixtureOptions={fileName:'ot55-fixture.json',allowFixture:true};
const check=(lesson,opts=options)=>validate(lesson,opts);
const q=d=>d.days[0].challenge.questions[0];
const span=(startVerse,endVerse=startVerse,book='1SA',chapter=17)=>({book,chapter,startVerse,endVerse});
const mutate=(name,edit,code,source=real,opts=options)=>test(name,()=>{
  const data=structuredClone(source);edit(data);
  const before=structuredClone(data);
  const result=check(data,opts);
  assert.equal(result.valid,false,JSON.stringify(result.issues));
  assert.ok(result.issues.some(i=>i.code===code),JSON.stringify(result.issues));
  assert.deepEqual(data,before);
});
test('real OT55 valid with exactly ten original items and no Day 3 finale evidence',()=>{
 assert.equal(real.quiz.questions.length,10);
 assert.equal(real.quiz.questions.some(q=>q.evidence.some(e=>e.day===3)),false);
 assert.deepEqual(check(real),{valid:true,issues:[]});
 assert.deepEqual(real.days[5].reading.spans,[span(48,50),span(52,53)]);
});
test('synthetic fixture passes only in explicit fixture mode',()=>{
 assert.deepEqual(check(fixture,fixtureOptions),{valid:true,issues:[]});
 assert.ok(check(fixture).issues.some(i=>i.code==='fixture.notAllowed'));
});
mutate('reject nine finale questions',d=>d.quiz.questions.pop(),'schema.minItems');
mutate('reject eleven finale questions',d=>d.quiz.questions.push(structuredClone(d.quiz.questions[0])),'schema.maxItems');
mutate('reject missing day',d=>d.days.pop(),'schema.minItems');
mutate('reject wrong day order',d=>[d.days[0],d.days[1]]=[d.days[1],d.days[0]],'schema.const');
mutate('reject unknown field',d=>d.unexpected=true,'schema.additionalProperties');

test('story summary is accepted independently of Day 1 introduction',()=>{
 const d=structuredClone(real);
 d.storySummary='The story of David and Goliath.';
 assert.deepEqual(check(d),{valid:true,issues:[]});
 assert.deepEqual(d.days[0].intro,real.days[0].intro);
});

mutate('reject empty story summary',d=>d.storySummary='','schema.minLength');
mutate('reject whitespace-only story summary',d=>d.storySummary='   ','schema.pattern');
mutate('reject nontext story summary',d=>d.storySummary=123,'schema.type');
test('Story Reference is optional on existing lessons and accepts authored text',()=>{
 const d=structuredClone(real);delete d.storyReference;
 assert.deepEqual(check(d),{valid:true,issues:[]});
 d.storyReference='1 Samuel 17; Psalm 23';
 assert.deepEqual(check(d),{valid:true,issues:[]});assert.deepEqual(d.days,real.days);
});
mutate('reject empty Story Reference',d=>d.storyReference='','schema.minLength');
mutate('reject whitespace-only Story Reference',d=>d.storyReference='   ','schema.pattern');
mutate('reject nontext Story Reference',d=>d.storyReference=123,'schema.type');
mutate('reject wrong translation',d=>d.translation='ESV','schema.const');
mutate('reject Day 6 microgames',d=>d.days[5].challenge=structuredClone(d.days[0].challenge),'schema.const');
mutate('reject early finale',d=>d.days[0].challenge={kind:'finale'},'schema.const');
mutate('reject recap on Day 1',d=>d.days[0].intro=structuredClone(d.days[1].intro),'schema.const');
mutate('reject introduction on Day 2',d=>d.days[1].intro=structuredClone(d.days[0].intro),'schema.const');
mutate('reject game-specific assignment',d=>q(d).presentations=['match-pairs'],'schema.additionalProperties');
mutate('reject wrong answer ID',d=>q(d).correctChoiceId='z','answer.choice');
mutate('reject duplicate choice text',d=>q(d).choices[1].text=q(d).choices[0].text.toUpperCase(),'value.duplicate');
mutate('reject duplicate choice IDs',d=>q(d).choices[1].id=q(d).choices[0].id,'value.duplicate');
mutate('reject duplicate question ID',d=>d.days[0].challenge.questions[1].id=q(d).id,'id.duplicate');
mutate('reject mismatched day ID',d=>q(d).id='ot55-d02-q01','id.question');
test('legacy metadata or independent reading: wrong Look For challenge',()=>{const d=structuredClone(real);(d=>d.days[0].lookFor.questionId=d.quiz.questions[0].id)(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('legacy metadata or independent reading: Day 6 Look For without day six reading',()=>{const d=structuredClone(real);(d=>d.days[5].lookFor.questionId=d.quiz.questions[0].id)(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
mutate('reject recap without blank',d=>d.days[1].intro.prompt='No blank','answer.blank');
mutate('reject extra blank',d=>d.days[1].intro.prompt='___ and ___','answer.blank');
mutate('reject reversed range',d=>d.days[0].reading.spans=[span(10,1)],'scripture.range');
mutate('reject missing verse',d=>d.days[0].reading.spans=[span(999)],'scripture.unresolved');
mutate('reject oversized range',d=>d.days[0].reading.spans=[span(1,1000000)],'scripture.range');
mutate('reject missing memory verse',d=>d.memoryVerse.spans=[span(999)],'scripture.unresolved');
test('legacy metadata or independent reading: evidence from skipped curriculum verse',()=>{const d=structuredClone(real);(d=>d.quiz.questions[8].evidence[0].spans=[span(51)])(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('legacy metadata or independent reading: evidence from other day',()=>{const d=structuredClone(real);(d=>q(d).evidence[0].day=2)(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('legacy metadata or independent reading: nonexistent explanation block',()=>{const d=structuredClone(real);(d=>d.quiz.questions[9].evidence[0].locator='Day 6 explanation paragraph 999')(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('legacy metadata or independent reading: missing classroom source',()=>{const d=structuredClone(real);(d=>delete d.classroomSource)(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
mutate('reject obsolete review file field',d=>d.editorial.reviewFile='../private.md','schema.additionalProperties');
mutate('reject duplicate embedded note IDs',d=>d.editorial.notes.push(structuredClone(d.editorial.notes[0])),'value.duplicate');
mutate('reject filename mismatch',()=>{},'lesson.filename',real,{...options,fileName:'ot54.json'});
mutate('reject approved blocked draft',d=>d.editorial.status='approved','editorial.blockers');
mutate('reject approved fixture',d=>d.editorial.status='approved','fixture.approved',fixture,fixtureOptions);
mutate('reject old word hunt metadata',d=>{d.days[2].challenge.questions[0].wordHunt={word:'Eliab'};},'schema.additionalProperties',fixture,fixtureOptions);
mutate('reject phrase in one-word choice',d=>{d.days[2].challenge.questions[0].choices[0].text='Eliab and Saul';},'question.limit',fixture,fixtureOptions);
mutate('reject duplicate pair side',d=>{const x=d.days[0].challenge.questions[1];x.pairs[1].left=x.pairs[0].left;},'value.duplicate');
mutate('reject duplicate sequence item',d=>{const x=d.days[2].challenge.questions.find(q=>q.kind==='sequence');x.items[1].text=x.items[0].text;},'value.duplicate',fixture,fixtureOptions);
test('omitted BSB number surfaces as warning, not invented text',()=>{
 const d=structuredClone(real);d.days[0].reading.spans.push(span(21,21,'MAT',17));
 const result=check(d);
 assert.equal(result.valid,true);assert.ok(result.issues.some(i=>i.code==='scripture.omitted'&&i.severity==='warning'));
});
mutate('omitted number cannot be Check Bible',d=>{const s=span(21,21,'MAT',17);d.days[0].reading.spans.push(s);q(d).checkBible={spans:[s]};},'scripture.omitted');
test('exact partial evidence inside assigned excerpt passes',()=>{
 const d=structuredClone(real);
 const s={...span(4),excerpt:{from:'He was',through:'in height,'}};
 d.days[0].reading.spans=[span(1,3),s,span(5,11),span(16)];
 q(d).evidence[0].spans=[{...span(4),excerpt:{from:'six cubits',through:'a span'}}];
 d.quiz.questions[0].evidence[0].spans=[structuredClone(s)];
 q(d).checkBible={spans:[s]};d.quiz.questions[0].checkBible={spans:[s]};
 assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));
});
test('legacy metadata or independent reading: full verse evidence allowed when reading only excerpt',()=>{const d=structuredClone(real);(d=>{d.days[0].reading.spans=[span(1,3),{...span(4),excerpt:{from:'He was',through:'in height,'}},span(5,11),span(16)];})(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
mutate('reject missing excerpt anchor',d=>{d.days[0].reading.spans=[{...span(4),excerpt:{from:'not a real anchor',through:'in height,'}}];},'scripture.unresolved');
test('draft validates without any sidecar context',()=>assert.deepEqual(check(real,{fileName:'ot55.json'}),{valid:true,issues:[]}));

test('custom feedback and hints are optional, including recaps and finale',()=>{
 const d=structuredClone(real);
 for(const day of d.days){delete day.intro.feedback;for(const q of day.challenge.questions??[]){delete q.feedback;delete q.hint}}
 for(const q of d.quiz.questions){delete q.feedback;delete q.hint}
 assert.deepEqual(check(d),{valid:true,issues:[]});
});
mutate('reject final quiz item with only three answers',d=>d.quiz.questions[0].choices.pop(),'schema.minItems');
mutate('reject final quiz item with five answers',d=>d.quiz.questions[0].choices.push({id:'extra',text:'Extra decoy'}),'schema.maxItems');

test('evidence containment distinguishes repeated anchor occurrences',()=>{
 const d=structuredClone(real);
 const text=bsb.getVerse('1SA',17,4).text;
 const occurrences=Array.from(text.matchAll(/\bfrom\b/g),m=>m.index);
 assert.ok(occurrences.length>=2);
 const e=i=>({...span(4),excerpt:{from:'from',through:'from',fromOffset:i,throughOffset:i}});
 d.days[0].reading.spans=[span(1,3),e(occurrences[1]),span(5,11),span(16)];
 q(d).evidence[0].spans=[e(occurrences[1])];
 d.quiz.questions[0].evidence[0].spans=[e(occurrences[1])];
 q(d).checkBible={spans:[e(occurrences[1])]};d.quiz.questions[0].checkBible={spans:[e(occurrences[1])]};
 assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));
 q(d).evidence[0].spans=[e(occurrences[0])];
 assert.equal(check(d).valid,true);
});

test('valid italic offsets are backward-compatible optional explanation metadata',()=>{
 const d=structuredClone(real);d.days[0].explanation[0].italics=[{start:0,end:5}];
 assert.deepEqual(check(d),{valid:true,issues:[]});
});
mutate('reject italic ranges outside paragraph text',d=>d.days[0].explanation[0].italics=[{start:0,end:100000}],'explanation.italics');
mutate('reject overlapping italic ranges',d=>d.days[0].explanation[0].italics=[{start:0,end:10},{start:5,end:9}],'explanation.italics');

import {TRAIL_THEMES} from '../src/curriculum/trails.mjs';
const help=(verse,text,explanation='A short explanation.')=>{
 const full=bsb.getVerse('1SA',17,verse).text,start=full.indexOf(text);
 assert.ok(start>=0,text);return {book:'1SA',chapter:17,verse,start,end:start+text.length,text,explanation};
};
test('optional exact Word Help validates without artwork or assigned trail',()=>{
 const d=structuredClone(real);d.days[0].reading.wordHelps=[help(4,'six cubits and a span')];
 assert.deepEqual(check(d),{valid:true,issues:[]});
 assert.deepEqual(schema.properties.trail.properties.theme.enum,TRAIL_THEMES.map(t=>t.id));
 assert.equal(Object.hasOwn(d.treasure,'artBrief'),false);assert.equal(d.trail.theme,'unassigned');
});
mutate('reject Word Help with wrong anchor text',d=>{d.days[0].reading.wordHelps=[{...help(4,'six cubits'),text:'wrong'}]},'wordHelp.anchor');
mutate('reject Word Help on unassigned verse',d=>{const text=bsb.getVerse('1SA',17,51).text.split(' ')[0];d.days[5].reading.wordHelps=[help(51,text)]},'wordHelp.outside');
mutate('reject overlapping Word Helps',d=>{d.days[0].reading.wordHelps=[help(4,'six cubits'),help(4,'cubits and a span')]},'wordHelp.overlap');
mutate('reject a help clipped by partial reading',d=>{d.days[0].reading.spans=[span(1,3),{...span(4),excerpt:{from:'six cubits',through:'six cubits'}},span(5,11),span(16)];d.days[0].reading.wordHelps=[help(4,'six cubits and a span')]},'wordHelp.outside');
mutate('reject arbitrary trail theme',d=>d.trail.theme='invented','schema.enum');
mutate('reject obsolete art brief',d=>d.treasure.artBrief='legacy','schema.additionalProperties');
mutate('reject approved flag with unacknowledged notes',d=>{d.editorial.status='approved';d.editorial.blockers=[]},'editorial.notes');

const day5Partial=()=>{const d=structuredClone(real);d.days[4].reading.spans=[span(41,45),{...span(46),excerpt:{from:'This day the LORD',through:'strike you down,'}},span(47)];for(const q of [d.days[4].challenge.questions[1],d.quiz.questions[7]])q.checkBible={spans:readingHelpSpans(d,q)};return d};
test('changed reading and legacy support never block draft validation',()=>{
 const d=day5Partial();
 assert.deepEqual(check(d),{valid:true,issues:[]});
 assert.deepEqual(check(d,{...options,reviewMode:true}),{valid:true,issues:[]});
 d.days[4].challenge.questions[1].correctChoiceId='bad';
 assert.ok(check(d).issues.some(i=>i.code==='answer.choice'));
 d.days[4].challenge.questions[1].checkBible={spans:[span(999)]};
 assert.ok(check(d).issues.some(i=>i.code==='scripture.unresolved'));
});
test('restored ending of verse supports exact revised evidence while conversion remains strict',()=>{
 const d=day5Partial(),tail={...span(46),excerpt:{from:'Then the whole world',through:'a God in Israel.'}};
 d.days[4].reading.spans.splice(2,0,tail);
 for(const question of [d.days[4].challenge.questions[1],d.quiz.questions[7]])question.evidence[0].spans=[tail,span(47)];
 assert.deepEqual(check(d),{valid:true,issues:[]});
});

import {approveLesson,approvalDigest} from '../src/curriculum/approval.mjs';
import {REVIEW_SECTIONS,markSection,decideBlocker} from '../src/review/review-state.mjs';
function ready(d) {
  d.storySummary = 'The story of a giant Philistine champion who challenged Israel and a young shepherd who trusted the LORD.';
  d.storyReference = '1 Samuel 17';
  d.editorial.notes = d.editorial.notes.map(n => ({ ...n, acknowledged: true }));
  let s = { working: d, fileName: 'ot55.json' };

  for (const section of REVIEW_SECTIONS) s = markSection(s, section);
  for (const [i] of d.editorial.blockers.entries()) s = decideBlocker(s, i, i === 3 ? 'release-only' : 'resolved');
  return s;
}

test('approved partial reading needs no support IDs or private snapshots',()=>{
 const s=ready(day5Partial()),a=approveLesson(validate,s,'Test reviewer',true,new Date('2026-12-07T00:00:00.000Z'));
 assert.equal(a.storyReference,'1 Samuel 17');
 const changed=structuredClone(a);changed.storyReference='1 Samuel 18';assert.ok(check(changed).issues.some(i=>i.code==='editorial.integrity'));
 assert.ok(!Object.hasOwn(a.editorial.approval,'answerSupportQuestionIds'));
 assert.equal(a.editorial.approval.contentSha256,approvalDigest(a));assert.equal(a.editorial.approval.scriptureArchiveSha256,bsb.archiveSha256);
 assert.deepEqual(check(a),{valid:true,issues:[]});assert.equal(check(s.working).valid,true);
 assert.ok(!Object.hasOwn(a.editorial,'notes'));assert.ok(!Object.hasOwn(a,'supportReviews'));assert.equal(s.working.editorial.status,'draft');
 a.days[4].reading.spans.reverse();assert.ok(check(a).issues.some(i=>i.code==='editorial.integrity'));
});
test('approval refuses stale section reviews and accepts legacy support IDs with valid integrity',()=>{
 const s=ready(day5Partial());s.working.quiz.questions[7].choices[0].text='Changed answer';
 assert.throws(()=>approveLesson(validate,s,'Test reviewer',true),/quiz/);
 const valid=ready(day5Partial()),a=approveLesson(validate,valid,'',true);
 assert.ok(!Object.hasOwn(a.editorial.approval,'reviewer'));
 a.editorial.approval.answerSupportQuestionIds=['legacy-id'];a.editorial.approval.contentSha256=approvalDigest(a);
 assert.equal(check(a).valid,true);
});
test('owner-authored lesson requires no origin, evidence or Look For links; browser filename suffix is allowed',()=>{
 const d=structuredClone(real);
 delete d.source;delete d.classroomSource;delete d.quiz.source;delete d.importantIdea.origin;delete d.importantIdea.locator;
 for(const day of d.days){delete day.sourceLocator;delete day.lookFor.questionId;for(const q of day.challenge.questions??[]){delete q.origin;delete q.evidence;delete q.checkBible}}
 for(const q of d.quiz.questions){delete q.origin;delete q.evidence;delete q.checkBible}
 assert.deepEqual(check(d),{valid:true,issues:[]});
 assert.equal(check(d,{fileName:'ot55 (2).json',reviewMode:true}).valid,true);
 assert.equal(check(d,{fileName:'ot55 (2).json'}).valid,false);
 d.days[0].lookFor.prompt='';assert.equal(check(d).valid,false);
});
test('legacy empty evidence and locators are accepted, independently selected Bible help is checked',()=>{
 const d=structuredClone(real);d.source.locator='';d.classroomSource.locator='';d.quiz.questions[7].evidence=[];d.quiz.questions[7].origin.locator='';
 d.days[1].intro.checkBible={spans:[span(1,1,'GEN',1),span(6,6,'PSA',118)]};
 assert.equal(check(d).valid,true);d.days[1].intro.checkBible.spans[1].startVerse=999;assert.equal(check(d).valid,false);
});

import {QUESTION_LIMITS,QUESTION_KINDS,questionLimitIssues,singleWord} from '../src/curriculum/question-limits.mjs';
import {questionWithKind} from '../src/curriculum/questions.mjs';
import {readingHelpSpans} from '../src/curriculum/scripture-links.mjs';
const replaceQ=(d,kind,fields)=>{const old=d.days[0].challenge.questions[1];d.days[0].challenge.questions[1]={...questionWithKind(old,kind),...fields}};
const items=(words)=>words.map((text,i)=>({id:'item-'+i,text}));
test('all eight question formats validate and no game names are necessary',()=>{
 const variants={
 multipleChoice:{prompt:'Choose the right answer.',choices:items(['A bronze helmet','A golden crown','A bow']),correctChoiceId:'item-0'},
 singleWordChoice:{prompt:'What metal?',choices:items(['Bronze','Gold','Iron']),correctChoiceId:'item-0'},
 trueFalse:{prompt:'Goliath wore a bronze helmet.',correct:true},
 matching:{prompt:'Match each item.',pairs:[{id:'a',left:'Helmet',right:'Bronze'},{id:'b',left:'Spear',right:'Iron'}]},
 sequence:{prompt:'Arrange the items.',items:items(['First','Second'])},
 fillBlank:{prompt:'The helmet was made of ___.',choices:items(['bronze','gold','stone']),correctChoiceId:'item-0'},
 multipleSelect:{prompt:'Which items belonged to Goliath?',items:items(['Helmet','Spear','Crown','Harp']).map((x,i)=>({...x,correct:i<2}))},
 categorization:{prompt:'Sort the items.',categories:items(['Armor','Weapons']),items:items(['Helmet','Coat of mail','Spear','Javelin']).map((x,i)=>({...x,categoryId:'item-'+Number(i>=2)}))}
 };
 assert.deepEqual(Object.keys(variants).sort(),Object.keys(QUESTION_KINDS).sort());
 for(const [kind,fields] of Object.entries(variants)){const d=structuredClone(real);replaceQ(d,kind,fields);assert.deepEqual(check(d),{valid:true,issues:[]},kind)}
});
mutate('enforce phrase answer character limit',d=>q(d).choices[0].text='X'.repeat(QUESTION_LIMITS.multipleChoice.answer+1),'question.limit');
mutate('enforce minimum decoys',d=>q(d).choices.pop(),'question.limit');
mutate('enforce true false statement limit',d=>d.days[3].challenge.questions[1].prompt='X'.repeat(QUESTION_LIMITS.trueFalse.prompt+1),'question.limit');
mutate('enforce matching item limit',d=>d.days[0].challenge.questions[1].pairs[0].left='X'.repeat(QUESTION_LIMITS.matching.item+1),'question.limit');
mutate('enforce multiple select correctness mix',d=>replaceQ(d,'multipleSelect',{items:items(['A','B','C','D']).map(x=>({...x,correct:true}))}),'question.limit');
mutate('enforce exactly two categories',d=>replaceQ(d,'categorization',{categories:items(['A','B','C']),items:items(['One','Two','Three','Four']).map(x=>({...x,categoryId:'item-0'}))}),'schema.maxItems');
mutate('reject unknown category assignment',d=>replaceQ(d,'categorization',{categories:items(['A','B']),items:items(['One','Two','Three','Four']).map((x,i)=>({...x,categoryId:'item-'+i}))}),'answer.category');
mutate('reject empty second category',d=>replaceQ(d,'categorization',{categories:items(['A','B']),items:items(['One','Two','Three','Four']).map(x=>({...x,categoryId:'item-0'}))}),'question.limit');
test('outside-reading Scripture links may be explicit evidence without modifying the assigned reading',()=>{
 const d=structuredClone(real),x=d.days[0].challenge.questions[1],reading=structuredClone(d.days[0].reading);
 x.prompt='Read Psalm 118:6.';
 x.checkBible={spans:[span(6,6,'PSA',118)]};
 x.evidence=[{kind:'scripture',day:1,spans:[span(6,6,'PSA',118)]}];
 assert.deepEqual(check(d),{valid:true,issues:[]});assert.deepEqual(d.days[0].reading,reading);
});
test('editing question wording never breaks Check Bible',()=>{const d=structuredClone(real);q(d).prompt='How tall was Goliath?';assert.deepEqual(check(d),{valid:true,issues:[]})});
mutate('reject unknown linked verse',d=>q(d).checkBible.spans=[span(999)],'scripture.unresolved');
test('legacy metadata or independent reading: missing linked evidence',()=>{const d=structuredClone(real);(d=>d.days[0].challenge.questions[1].evidence=[{kind:'scripture',day:1,spans:[span(6,6,'PSA',118)]}])(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('Look For is independent of legacy evidence',()=>{const d=structuredClone(real);(d=>q(d).evidence=[{kind:'scripture',day:1,spans:q(d).checkBible.spans}])(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('numerical single-word choices validate',()=>{
 const d=structuredClone(real);
 replaceQ(d,'singleWordChoice',{prompt:'How many?',choices:items(['40','4','14','400']),correctChoiceId:'item-0'});
 assert.deepEqual(check(d),{valid:true,issues:[]});
});
test('limit helpers handle Unicode words and all boundary lengths',()=>{
 assert.ok(singleWord('Abinadab'));assert.ok(singleWord('Beth-el'));assert.ok(!singleWord('King Saul'));assert.ok(singleWord('123'));assert.ok(singleWord('40'));assert.ok(singleWord('4'));assert.ok(singleWord('14'));assert.ok(singleWord('400'));assert.ok(!singleWord('40 days'));assert.ok(!singleWord('4.5'));
 for(const [kind,l] of Object.entries(QUESTION_LIMITS)){
  if(kind==='dailyQuestions')continue;
  const q=questionWithKind({id:'x',prompt:'',evidence:[]},kind);
  q.prompt='a'.repeat(l.prompt);
  assert.ok(!questionLimitIssues(q,'/q').some(i=>i.path==='/q/prompt'));
  q.prompt+='a';assert.ok(questionLimitIssues(q,'/q').some(i=>i.path==='/q/prompt'));
 }
});

test('source verse references are prepopulated for all ten daily OT55 questions',()=>{
 const expected=[[4,4],[5,7],[13,13],[17,18],[25,25],[28,28],[37,37],[39,39],[44,44],[46,47]];
 const daily=real.days.flatMap(d=>d.challenge.questions??[]);
 assert.deepEqual(daily.map(q=>[q.checkBible.spans[0].startVerse,q.checkBible.spans.at(-1).endVerse]),expected);
});
test('legacy metadata or independent reading: popup that restores omitted partial verse text',()=>{const d=structuredClone(real);(d=>{d.days[4].reading.spans=day5Partial().days[4].reading.spans})(d);assert.equal(check(d).valid,true,JSON.stringify(check(d).issues));});
test('empty Check Bible means no passage and is valid for ordinary reading evidence',()=>{
 const d=structuredClone(real);q(d).checkBible={spans:[]};assert.deepEqual(check(d),{valid:true,issues:[]});
});
