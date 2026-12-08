import {QUESTION_LIMITS,questionLimitIssues} from './question-limits.mjs';
import {validLinkAnchor} from './scripture-links.mjs';
import {approvalDigest} from './approval.mjs';
import {supportSnapshot,validSupportReviews,answerSummary} from './answer-support.mjs';
import Ajv2020 from 'ajv/dist/2020.js';
import {validItalics} from './explanation.mjs';
import {resolveSpans,excerptBounds} from '../scripture/bsb.mjs';

const norm = text => text.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
const verseKey = record => [record.book, record.chapter, record.verse].join(':');
const pointer = (base, key) => base + '/' + String(key).replace(/~/g, '~0').replace(/\//g, '~1');

/** Compile only the trusted repository schema. Return path-addressed issues
 * without mutating data or accessing filesystem/network. Draft validity is
 * not editorial or release approval. */
export function createLessonValidator(schema, scripture) {
  if (schema?.$schema !== 'https://json-schema.org/draft/2020-12/schema') throw new Error('Expected trusted draft 2020-12 schema');
  if (typeof scripture?.getVerse !== 'function' || scripture.translation !== 'BSB') throw new Error('Canonical BSB index required');
  const structural = new Ajv2020({allErrors:true, strict:true, strictTypes:false, strictTuples:false}).compile(schema);

  return function validateLesson(lesson, {fileName, allowFixture=false, reviewMode=false, supportReviews=[]} = {}) {
    const issues = [];
    const add = (code, path, message, severity='error') => issues.push({code,path,message,severity});
    const result = () => ({valid:!issues.some(issue=>issue.severity==='error'||issue.code==='evidence.reviewPending'),issues});
    if (!structural(lesson)) {
      for (const e of structural.errors ?? []) {
        const key = e.keyword === 'required' ? e.params.missingProperty : e.keyword === 'additionalProperties' ? e.params.additionalProperty : null;
        add('schema.'+e.keyword, key === null ? e.instancePath : pointer(e.instancePath,key), e.message ?? 'Invalid schema value');
      }
      return result();
    }
    if(reviewMode&&!validSupportReviews(supportReviews)){add('review.support','/','Invalid answer-support review state');return result()}
    const fixture = lesson.source.kind === 'fixture';
    if (fixture && !allowFixture) add('fixture.notAllowed','/source/kind','Fixture not allowed in real curriculum');
    if (lesson.classroomSource?.kind === 'fixture' && !fixture) add('fixture.notAllowed','/classroomSource/kind','Fixture classroom source not allowed in real curriculum');
    if (fixture && lesson.editorial.status !== 'draft') add('fixture.approved','/editorial/status','Fixture cannot be approved');
    if (fileName !== undefined && fileName !== (fixture && allowFixture ? lesson.id+'-fixture.json' : lesson.id+'.json')) add('lesson.filename','/id','Lesson ID must match filename');
    const approved=lesson.editorial.status==='approved',approval=lesson.editorial.approval,approvedSupport=new Set(approval?.answerSupportQuestionIds??[]),usedSupport=new Set();
    if(!approved&&(!Array.isArray(lesson.editorial.notes)||approval))add('editorial.draft','/editorial','Draft requires notes and must not contain an approval record');
    if(approved){
      if(!approval)add('editorial.approval','/editorial/approval','Explicit approval record required');
      else if(approval.scriptureArchiveSha256!==scripture.archiveSha256||!Number.isFinite(Date.parse(approval.approvedAt))||approval.contentSha256!==approvalDigest(lesson))add('editorial.integrity','/editorial/approval','Approval does not match this content or canonical Scripture dataset');
      if(Object.hasOwn(lesson.editorial,'notes'))add('editorial.notes','/editorial/notes','Approved artifact must exclude private editorial notes');
    }
    if (lesson.editorial.status === 'approved' && lesson.editorial.blockers.length) add('editorial.blockers','/editorial/blockers','Approved lesson cannot have unresolved blockers');
    if (lesson.importantIdea.origin === 'classroom' && !lesson.classroomSource) add('origin.classroom','/importantIdea/origin','Classroom provenance required');
    if (lesson.treasure.id !== lesson.id+'-treasure') add('id.treasure','/treasure/id','Treasure ID must belong to lesson');
    const unique = (items,path,normalize=x=>x) => {
      const seen=new Set();
      items.forEach((item,i)=>{
        const key=normalize(item);
        if(seen.has(key))add('value.duplicate',pointer(path,i),'Duplicate value');
        seen.add(key);
      });
    };
    unique((lesson.editorial.notes??[]).map(n=>n.id),'/editorial/notes');
    if(lesson.editorial.status==='approved'&&(lesson.editorial.notes??[]).some(n=>!n.acknowledged))add('editorial.notes','/editorial/notes','Approved lesson cannot have unacknowledged editorial notes');
    const checkChoices = (q,path) => {
      unique(q.choices.map(c=>c.id),path+'/choices');
      unique(q.choices.map(c=>c.text),path+'/choices',norm);
      if(q.choices.filter(c=>c.id===q.correctChoiceId).length!==1) add('answer.choice',path+'/correctChoiceId','Correct choice ID must identify exactly one option');
    };
    const blank=(prompt,path)=>{if((prompt.match(/_+/g)??[]).filter(s=>s.length>=3).join(',')!=='___')add('answer.blank',path,'Expected exactly one three-underscore blank');};
    // Resolve through shared BSB projection. Intervals are half-open;
    // adjacent excerpts can jointly cover an evidence interval.
    const resolve = (spans,path,evidence=false) => {
      const map=new Map();
      spans.forEach((span,i)=>{
        const p=pointer(path,i);
        if(![span.chapter,span.startVerse,span.endVerse].every(Number.isSafeInteger)||span.endVerse-span.startVerse>200||span.endVerse<span.startVerse) {
          add('scripture.range',p,'Invalid verse range'); return;
        }
        let records;
        try {records=resolveSpans(scripture,[span])[0].records;}
        catch {add('scripture.unresolved',p,'Verse range or exact excerpt cannot be resolved in canonical BSB');return;}
        for(const rec of records){
          if(rec.omitted){add('scripture.omitted',p,'BSB omits this numbered verse',evidence?'error':'warning');continue;}
          const full=scripture.getVerse(rec.book,rec.chapter,rec.verse).text;
          const start=span.excerpt ? excerptBounds(full,span.excerpt).start : 0;
          const interval=[start,start+rec.text.length];
          const key=verseKey(rec);
          if(!map.has(key))map.set(key,[]);
          map.get(key).push(interval);
        }
      });
      return map;
    };
    const covers = (ranges, target) => {
      let end=target[0];
      for(const [a,b] of [...(ranges??[])].sort((x,y)=>x[0]-y[0])){
        if(a>end)break;
        if(b>end)end=b;
        if(end>=target[1])return true;
      }
      return false;
    };
    const assigned = lesson.days.map((d,i)=>resolve(d.reading.spans,'/days/'+i+'/reading/spans'));
    lesson.days.forEach((d,i)=>{
      const seen=new Map();
      for(const [j,h] of (d.reading.wordHelps??[]).entries()){
        const path='/days/'+i+'/reading/wordHelps/'+j,record=scripture.getVerse(h.book,h.chapter,h.verse),key=verseKey(h);
        const split=n=>n>0&&n<(record?.text?.length??0)&&/[\uD800-\uDBFF]/.test(record.text[n-1])&&/[\uDC00-\uDFFF]/.test(record.text[n]);
        if(!record||record.omitted||!Number.isSafeInteger(h.start)||!Number.isSafeInteger(h.end)||h.start<0||h.end<=h.start||h.end>record.text.length||split(h.start)||split(h.end)||record.text.slice(h.start,h.end)!==h.text){add('wordHelp.anchor',path,'Word Help must match the exact canonical BSB text');continue}
        if(!assigned[i].get(key)?.some(([a,b])=>a<=h.start&&b>=h.end))add('wordHelp.outside',path,'Word Help must be inside this day’s selected reading');
        const prior=seen.get(key)??[];
        if(prior.some(([a,b])=>h.start<b&&h.end>a))add('wordHelp.overlap',path,'Word Helps in the same verse must not overlap');
        prior.push([h.start,h.end]);seen.set(key,prior);
      }
    });
    if(lesson.memoryVerse)resolve(lesson.memoryVerse.spans,'/memoryVerse/spans');
    const checkLinks=(q,path)=>{
      const links=q.scriptureLinks??[];
      unique(links.map(l=>l.id),path+'/scriptureLinks');
      let last=0;
      for(const [i,l] of [...links].entries()){
        const p=path+'/scriptureLinks/'+i;
        if(!validLinkAnchor(q.prompt,l))add('scriptureLink.anchor',p,'Linked words no longer match the question. Remove and reselect them.');
        if(l.start<last)add('scriptureLink.overlap',p,'Scripture links must be ordered and nonoverlapping.');
        last=Math.max(last,l.end);
        const count=l.spans.reduce((n,s)=>n+s.endVerse-s.startVerse+1,0);
        if(count>100)add('scriptureLink.range',p,'Keep a popup to at most 100 selected verses.');
        resolve(l.spans,p+'/spans',true);
      }
    };
    const seenIds=new Set();
    const checkQuestion=(q,path,day=null)=>{
      const prefix=day===null?lesson.id+'-fq':lesson.id+'-d'+String(day).padStart(2,'0')+'-q';
      if(!q.id.startsWith(prefix)||!/^\d{2,}$/.test(q.id.slice(prefix.length)))add('id.question',path+'/id','Question ID must match lesson and challenge');
      if(seenIds.has(q.id))add('id.duplicate',path+'/id','Duplicate question ID');
      seenIds.add(q.id);
      checkLinks(q,path);
      if(day!==null)issues.push(...questionLimitIssues(q,path));
      if(q.choices)checkChoices(q,path);
      if(q.kind==='fillBlank')blank(q.prompt,path+'/prompt');
      if(q.kind==='matching')for(const key of ['id','left','right'])unique(q.pairs.map(x=>x[key]),path+'/pairs',key==='id'?x=>x:norm);
      if(q.kind==='sequence')for(const key of ['id','text'])unique(q.items.map(x=>x[key]),path+'/items',key==='id'?x=>x:norm);
      if(q.kind==='multipleSelect'||q.kind==='categorization'){
        unique(q.items.map(x=>x.id),path+'/items');unique(q.items.map(x=>x.text),path+'/items',norm);
        if(q.kind==='categorization'){
          unique(q.categories.map(x=>x.id),path+'/categories');unique(q.categories.map(x=>x.text),path+'/categories',norm);
          q.items.forEach((item,i)=>{if(!q.categories.some(c=>c.id===item.categoryId))add('answer.category',path+'/items/'+i+'/categoryId','Choose one of the two categories.')});
        }
      }
      if(q.origin.kind==='adapted-classroom'&&!lesson.classroomSource)add('origin.classroom',path+'/origin','Classroom provenance required');
      const outsideDays=new Set();
      q.evidence.forEach((e,i)=>{
        const p=pointer(path+'/evidence',i);
        if(day!==null&&e.day!==day)add('evidence.day',p+'/day','Daily question evidence must come from its own day');
        if(e.kind==='reading'){
          const map=resolve(e.spans,p+'/spans',true);
          for(const [key,ranges] of map)for(const range of ranges)if(!covers(assigned[e.day-1].get(key),range)){if(reviewMode&&!approved)outsideDays.add(e.day);else if(approved&&approval&&approvedSupport.has(q.id))usedSupport.add(q.id);else add('evidence.outside',p+'/spans','Evidence includes unassigned Scripture: '+key);}
        }else if(e.kind==='scriptureLink'){
          if(!q.scriptureLinks?.some(l=>l.id===e.linkId))add('evidence.link',p+'/linkId','Answer evidence must identify an existing Scripture link in this question.');
        }else{
          const m=/^Day ([1-6]) explanation (paragraph|block) ([1-9]\d*)$/.exec(e.locator);
          const block=m&&lesson.days[e.day-1].explanation[Number(m[3])-1];
          if(!m||Number(m[1])!==e.day||!block||(m[2]==='paragraph'&&block.kind!=='paragraph'))add('evidence.locator',p+'/locator','Identify an existing explanation block in the stated day');
        }
      });
      if(outsideDays.size){
        const reviewed=supportReviews.some(r=>r.path===path&&r.snapshot===supportSnapshot(lesson,path));
        issues.push({code:reviewed?'evidence.reviewed':'evidence.reviewPending',path,severity:reviewed?'info':'warning',message:reviewed?'You confirmed this question remains appropriate for the current reading.':'The selected reading no longer contains all of the original answer evidence. Review the question and answer against the reading and explanation.',question:q.prompt,answer:answerSummary(q),days:[...outsideDays].sort((a,b)=>a-b)});
      }
    };
    lesson.days.forEach((d,i)=>{
      const path='/days/'+i;
      d.explanation.forEach((block,j)=>{if(!validItalics(block))add('explanation.italics',path+'/explanation/'+j+'/italics','Italic selections must be ordered, nonoverlapping and within the explanation text');});
      if(d.intro.kind==='recap'){checkLinks(d.intro,path+'/intro');checkChoices(d.intro,path+'/intro');blank(d.intro.prompt,path+'/intro/prompt');}
      const questions=d.challenge.kind==='microgames'?d.challenge.questions:lesson.quiz.questions;
      if(d.challenge.kind==='microgames'&&(questions.length<QUESTION_LIMITS.dailyQuestions.min||questions.length>QUESTION_LIMITS.dailyQuestions.max))add('question.limit',path+'/challenge/questions','Use '+QUESTION_LIMITS.dailyQuestions.min+'–'+QUESTION_LIMITS.dailyQuestions.max+' daily questions.');
      if(d.challenge.kind==='microgames')questions.forEach((q,k)=>checkQuestion(q,path+'/challenge/questions/'+k,d.day));
      const matches=questions.filter(q=>q.id===d.lookFor.questionId);
      if(matches.length!==1||!matches[0].evidence.some(e=>e.kind==='reading'&&e.day===d.day))add('lookFor.target',path+'/lookFor/questionId','Look For must link uniquely to reading evidence from its own day in the correct challenge');
    });
    lesson.quiz.questions.forEach((q,i)=>checkQuestion(q,'/quiz/questions/'+i));
    if(approved&&[...approvedSupport].some(id=>!usedSupport.has(id)))add('editorial.support','/editorial/approval/answerSupportQuestionIds','Approval includes unused or unknown answer-support confirmations');
    if(lesson.quiz.source.kind==='adapted-classroom'&&!lesson.classroomSource)add('origin.classroom','/quiz/source','Classroom provenance required');
    return result();
  };
}
