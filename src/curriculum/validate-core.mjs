import {QUESTION_LIMITS,questionLimitIssues} from './question-limits.mjs';
import {approvalDigest} from './approval.mjs';
import {validItalics} from './explanation.mjs';
import {resolveSpans,excerptBounds} from '../scripture/bsb.mjs';

const norm = text => text.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
const verseKey = record => [record.book, record.chapter, record.verse].join(':');
const pointer = (base, key) => base + '/' + String(key).replace(/~/g, '~0').replace(/\//g, '~1');

/** Compile only the trusted repository schema. Return path-addressed issues
 * without mutating data or accessing filesystem/network. Draft validity is
 * not editorial or release approval. */
export function createValidatorFromStructural(structural, scripture) {
  if (typeof structural !== 'function') throw new Error('Compiled structural validator required');
  if (typeof scripture?.getVerse !== 'function' || scripture.translation !== 'BSB') throw new Error('Canonical BSB index required');

  return function validateLesson(lesson, {fileName, allowFixture=false, reviewMode=false} = {}) {
    const issues = [];
    const add = (code, path, message, severity='error') => issues.push({code,path,message,severity});
    const result = () => ({valid:!issues.some(issue=>issue.severity==='error'),issues});
    if (!structural(lesson)) {
      // AJV tests each oneOf branch. Keep only the error from the selected
      // question/intro/challenge kind rather than unrelated branch failures.
      const errors=structural.errors??[];
      const valueAt=path=>path.split('/').slice(1).reduce((v,k)=>v?.[k.replace(/~1/g,'/').replace(/~0/g,'~')],lesson);
      const branches=new Set(['multipleChoice','singleWordChoice','fillBlank','trueFalse','matching','sequence','multipleSelect','categorization','microgames','finale','intro','recap']);
      const selected=errors.filter(e=>{
        const branch=e.schemaPath.match(/^#\/\$defs\/([^/]+)\//)?.[1];
        if(!branches.has(branch))return true;
        // Day positions prescribe intro and challenge kinds independently of the supplied kind.
        const fixed=e.instancePath.match(/^\/days\/([0-5])\/(intro|challenge)(?:\/|$)/);
        if(fixed){
          const expected=fixed[2]==='intro'?(fixed[1]==='0'?'intro':'recap'):(fixed[1]==='5'?'finale':'microgames');
          if(['intro','recap','microgames','finale'].includes(branch))return branch===expected;
        }
        const parts=e.instancePath.split('/');
        for(let i=parts.length;i>0;i--){
          const kind=valueAt(parts.slice(0,i).join('/'))?.kind;
          if(branches.has(kind))return kind===branch;
        }
        return true;
      });
      for (const e of selected) {
        if(e.keyword==='oneOf'&&selected.some(other=>other!==e&&other.keyword!=='oneOf'&&(other.instancePath===e.instancePath||other.instancePath.startsWith(e.instancePath+'/'))))continue;
        const key = e.keyword === 'required' ? e.params.missingProperty : e.keyword === 'additionalProperties' ? e.params.additionalProperty : null;
        const path=key===null?e.instancePath:pointer(e.instancePath,key);
        const message=e.keyword==='required'?'Required field is missing: '+key:e.keyword==='minLength'||e.keyword==='pattern'&&e.params.pattern==='\\S'?'Enter a nonblank value.':e.message??'Invalid schema value';
        if(!issues.some(i=>i.path===path&&i.message===message))add('schema.'+e.keyword,path,message);
      }
      if(!issues.length)add('schema.invalid','/','Lesson structure is invalid. Check the required fields.');
      return result();
    }
    const fixture = lesson.source?.kind === 'fixture';
    if (fixture && !allowFixture) add('fixture.notAllowed','/source/kind','Fixture not allowed in real curriculum');
    if (lesson.classroomSource?.kind === 'fixture' && !fixture) add('fixture.notAllowed','/classroomSource/kind','Fixture classroom source not allowed in real curriculum');
    if (fixture && lesson.editorial.status !== 'draft') add('fixture.approved','/editorial/status','Fixture cannot be approved');
    if (!reviewMode && fileName !== undefined && fileName !== (fixture && allowFixture ? lesson.id+'-fixture.json' : lesson.id+'.json')) add('lesson.filename','/id','Lesson ID must match filename');
    const approved=lesson.editorial.status==='approved',approval=lesson.editorial.approval;
    if(!approved&&approval)add('editorial.draft','/editorial','Draft must not contain an approval record');
    if(approved){
      if(!approval)add('editorial.approval','/editorial/approval','Explicit approval record required');
      else if(approval.scriptureArchiveSha256!==scripture.archiveSha256||!Number.isFinite(Date.parse(approval.approvedAt))||approval.contentSha256!==approvalDigest(lesson))add('editorial.integrity','/editorial/approval','Approval does not match this content or canonical Scripture dataset');
      if(Object.hasOwn(lesson.editorial,'notes'))add('editorial.notes','/editorial/notes','Approved artifact must exclude private editorial notes');
    }
    if (lesson.editorial.status === 'approved' && lesson.editorial.blockers.length) add('editorial.blockers','/editorial/blockers','Approved lesson cannot have unresolved blockers');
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
      const spans=q.checkBible?.spans??[],p=path+'/checkBible/spans';
      if(spans.reduce((n,s)=>n+s.endVerse-s.startVerse+1,0)>100)add('scriptureHelp.range',p,'Keep Check Bible to at most 100 selected verses.');
      resolve(spans,p,true);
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
    };
    lesson.days.forEach((d,i)=>{
      const path='/days/'+i;
      d.explanation.forEach((block,j)=>{if(!validItalics(block))add('explanation.italics',path+'/explanation/'+j+'/italics','Italic selections must be ordered, nonoverlapping and within the explanation text');});
      if(d.intro.kind==='recap'){checkLinks(d.intro,path+'/intro');checkChoices(d.intro,path+'/intro');blank(d.intro.prompt,path+'/intro/prompt');}
      const questions=d.challenge.kind==='microgames'?d.challenge.questions:lesson.quiz.questions;
      if(d.challenge.kind==='microgames'&&(questions.length<QUESTION_LIMITS.dailyQuestions.min||questions.length>QUESTION_LIMITS.dailyQuestions.max))add('question.limit',path+'/challenge/questions','Use '+QUESTION_LIMITS.dailyQuestions.min+'–'+QUESTION_LIMITS.dailyQuestions.max+' daily questions.');
      if(d.challenge.kind==='microgames')questions.forEach((q,k)=>checkQuestion(q,path+'/challenge/questions/'+k,d.day));
    });
    lesson.quiz.questions.forEach((q,i)=>checkQuestion(q,'/quiz/questions/'+i));
    return result();
  };
}
