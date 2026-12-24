import test from 'node:test';
import assert from 'node:assert/strict';
import {parseReference, formatSpans} from '../src/maker/reference-parser.mjs';
import {
  parseHtmlToBlocks,
  parsePlainTextToBlocks,
  toggleItalicRange,
  normalizeItalics
} from '../src/maker/paste-italics.mjs';
import {
  createEmptyDraft,
  syncLessonIds,
  prepareLessonForExport,
  loadDraftFromJson,
  importEatYourBibleQuiz,
  fetchEatYourBibleQuiz,
  makerIssueLocation,
  computeSectionStatuses,
  nextUniqueId
} from '../src/maker/state.mjs';

test('GitHub quiz import loads the matching lesson and all ten zero-based answer keys', async () => {
  const source = {lessonId: 'ot20', questions: Array.from({length: 10}, (_, i) => ({
    text: 'Question ' + (i + 1), answers: ['One', 'Two', 'Three', 'Four'], correctIndex: i % 4
  }))};
  const result = await fetchEatYourBibleQuiz('ot20', async (url, options) => {
    assert.equal(url, 'https://raw.githubusercontent.com/andydoane/eatyourbible/main/pwa/quiz/quiz_data/ot20.json');
    assert.equal(options.method, 'GET');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(options.body, undefined);
    return {ok: true, json: async () => source};
  });
  assert.equal(result.importedCount, 10);
  assert.deepEqual(result.warnings, []);
  assert.equal(result.quiz.questions[9].id, 'ot20-fq10');
  assert.deepEqual(result.quiz.questions.map(q => q.correctChoiceId), ['a','b','c','d','a','b','c','d','a','b']);
  assert.deepEqual(result.quiz.questions[0].choices.map(c => c.text), source.questions[0].answers);
  assert.equal(result.quiz.questions[0].prompt, source.questions[0].text);
  assert.deepEqual(result.quiz.questions[0].checkBible, {spans: []});
});

test('GitHub quiz import rejects unavailable, malformed and mismatched files before replacement', async () => {
  await assert.rejects(fetchEatYourBibleQuiz('../ot20', () => assert.fail('Unexpected request')), /Lesson ID/);
  await assert.rejects(fetchEatYourBibleQuiz('ot20', async () => {throw Error('offline');}), /connect to GitHub/);
  await assert.rejects(fetchEatYourBibleQuiz('ot20', async () => ({status: 404, ok: false})), /No quiz found/);
  await assert.rejects(fetchEatYourBibleQuiz('ot20', async () => ({status: 503, ok: false})), /503/);
  await assert.rejects(fetchEatYourBibleQuiz('ot20', async () => ({ok: true, json: async () => {throw Error('bad JSON');}})), /valid quiz JSON/);
  const question = {text: 'Question', answers: ['A','B','C','D'], correctIndex: 0};
  const questions = Array.from({length: 10}, () => ({...question}));
  const response = data => async () => ({ok: true, json: async () => data});
  await assert.rejects(fetchEatYourBibleQuiz('ot20', response({lessonId: 'ot21', questions})), /match the Lesson ID/);
  await assert.rejects(fetchEatYourBibleQuiz('ot20', response({lessonId: 'ot20', questions: questions.slice(1)})), /exactly 10/);
  questions[9].correctIndex = 4;
  await assert.rejects(fetchEatYourBibleQuiz('ot20', response({lessonId: 'ot20', questions})), /question 10/);
  questions[9] = {...question, answers: ['A','B','C','']};
  await assert.rejects(fetchEatYourBibleQuiz('ot20', response({lessonId: 'ot20', questions})), /question 10/);
});

test('parseReference parses complex multi-segment references and single-chapter books', () => {
  const r1 = parseReference('1 Samuel 17:1-11 and 16');
  assert.equal(r1.error, null);
  assert.deepEqual(r1.spans, [
    {book: '1SA', chapter: 17, startVerse: 1, endVerse: 11},
    {book: '1SA', chapter: 17, startVerse: 16, endVerse: 16}
  ]);

  const r2 = parseReference('Exodus 28:1-11; 40:1-5, 34-38');
  assert.equal(r2.error, null);
  assert.deepEqual(r2.spans, [
    {book: 'EXO', chapter: 28, startVerse: 1, endVerse: 11},
    {book: 'EXO', chapter: 40, startVerse: 1, endVerse: 5},
    {book: 'EXO', chapter: 40, startVerse: 34, endVerse: 38}
  ]);

  const r3 = parseReference('Jude 3-4');
  assert.equal(r3.error, null);
  assert.deepEqual(r3.spans, [{book: 'JUD', chapter: 1, startVerse: 3, endVerse: 4}]);

  assert.equal(formatSpans(r1.spans), '1 Samuel 17:1–11, 16');
});

test('parseReference supports context shorthand and rejects cross-chapter ranges', () => {
  const ctx = [{book: '1SA', chapter: 17, startVerse: 1, endVerse: 11}];
  const short = parseReference('4-6', ctx);
  assert.equal(short.error, null);
  assert.deepEqual(short.spans, [{book: '1SA', chapter: 17, startVerse: 4, endVerse: 6}]);

  const cross = parseReference('1 Samuel 17:50-18:4');
  assert.ok(cross.error);
  assert.equal(cross.spans.length, 0);
});

test('parseHtmlToBlocks preserves inline and LibreOffice CSS-class italics with valid UTF-16 offsets', () => {
  const html = `
    <style>.T1 { font-style: italic; }</style>
    <p>King Josiah tore his robes because God&rsquo;s <span class="T1">Book of the Law</span> had been forgotten.</p>
    <p>He read <em>every word</em> aloud.</p>
  `;
  const blocks = parseHtmlToBlocks(html);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].kind, 'paragraph');
  assert.equal(blocks[0].italics.length, 1);
  assert.equal(
    blocks[0].text.slice(blocks[0].italics[0].start, blocks[0].italics[0].end),
    'Book of the Law'
  );
  assert.equal(
    blocks[1].text.slice(blocks[1].italics[0].start, blocks[1].italics[0].end),
    'every word'
  );
});

test('toggleItalicRange applies, merges, and removes italics cleanly', () => {
  const plain = parsePlainTextToBlocks('Listen carefully to God.')[0];
  const added = toggleItalicRange(plain, 7, 16);
  assert.equal(added.text.slice(added.italics[0].start, added.italics[0].end), 'carefully');
  const removed = toggleItalicRange(added, 7, 16);
  assert.equal(removed.italics, undefined);
  assert.equal(normalizeItalics('abc', []), undefined);
});

test('state helpers cascade lesson IDs, import eatyourbible quizzes, and reopen approved lessons as drafts', () => {
  const draft = createEmptyDraft('ot01');
  syncLessonIds(draft, 'ot71');
  assert.equal(draft.id, 'ot71');
  assert.equal(draft.treasure.id, 'ot71-treasure');
  assert.equal(draft.days[0].challenge.questions[0].id, 'ot71-d01-q01');
  assert.equal(draft.days[0].lookFor.questionId, undefined);
  assert.equal(draft.quiz.questions[0].id, 'ot71-fq01');

  const sampleQuiz = {
    questions: Array.from({length: 10}, (_, i) => ({
      question: `Quiz prompt ${i + 1}?`,
      choices: ['First', 'Second', 'Third', 'Fourth'],
      correctIndex: 1
    }))
  };
  const imported = importEatYourBibleQuiz(JSON.stringify(sampleQuiz), draft, 'ot71-quiz.json');
  assert.equal(imported.importedCount, 10);
  assert.equal(draft.quiz.questions[0].correctChoiceId, 'b');

  const exported = prepareLessonForExport(draft);
  assert.equal(exported.editorial.status, 'draft');
  assert.equal(exported.trail.theme, 'unassigned');

  const approved = structuredClone(exported);
  approved.editorial.status = 'approved';
  approved.editorial.approval = {releaseReady:false};

  const reopened = loadDraftFromJson(JSON.stringify(approved));
  assert.equal(reopened.editorial.status, 'draft');
  assert.equal(reopened.editorial.approval, undefined);
  assert.equal(reopened.id, approved.id);
  assert.deepEqual(prepareLessonForExport(reopened), exported);
  assert.equal(approved.editorial.status, 'approved');

  const reloaded = loadDraftFromJson(JSON.stringify(exported));
  assert.equal(reloaded.id, 'ot71');
});

test('new Maker drafts never invent source, evidence, links or help; preserve explicit help and invalid backup input',()=>{
 const d=createEmptyDraft('nt03'),q=d.days[2].challenge.questions[0];
 const raw=prepareLessonForExport(d);assert.equal(raw.source,undefined);assert.equal(raw.quiz.source,undefined);
 assert.equal(raw.days[2].challenge.questions[0].evidence,undefined);assert.deepEqual(q.checkBible,{spans:[]});
 const spans=parseReference('Matthew 22:34-40; Romans 3:23').spans;
 q.checkBible={spans};q.evidence=[];d.days[2].lookFor.prompt='Observe the story.';
 const reloaded=loadDraftFromJson(prepareLessonForExport(d));assert.deepEqual(reloaded.days[2].challenge.questions[0].checkBible,{spans});
 q.checkBible._referenceInput='not a verse';assert.throws(()=>prepareLessonForExport(d),/invalid Check Bible/);
 assert.equal(loadDraftFromJson(d).days[2].challenge.questions[0].checkBible._referenceInput,'not a verse');
});

test('story summary survives Maker import and export independently of Day 1 intro', () => {
  const draft = createEmptyDraft('ot55');
  assert.equal(draft.storySummary, '');

  draft.storySummary = '  The story of David and Goliath.  ';
  draft.days[0].intro.text = 'Today we begin the story of David and Goliath.';

  const exported = prepareLessonForExport(draft);
  assert.equal(exported.storySummary, 'The story of David and Goliath.');
  assert.equal(exported.days[0].intro.text, draft.days[0].intro.text);

  const reopened = loadDraftFromJson(JSON.stringify(exported));
  assert.equal(reopened.storySummary, exported.storySummary);
  assert.equal(reopened.days[0].intro.text, draft.days[0].intro.text);
  assert.equal(prepareLessonForExport(reopened).storySummary, exported.storySummary);
});

test('Maker supports older lessons without a story summary', () => {
  const draft = createEmptyDraft('ot55');
  const exported = prepareLessonForExport(draft);
  assert.equal(Object.hasOwn(exported, 'storySummary'), false);

  const reopened = loadDraftFromJson(JSON.stringify(exported));
  assert.equal(reopened.storySummary, '');

  reopened.storySummary = '   ';
  assert.equal(Object.hasOwn(prepareLessonForExport(reopened), 'storySummary'), false);
});
test('validation locations use one-based labels and the relevant Maker editor',()=>{
  assert.deepEqual(makerIssueLocation('/days/0/challenge/questions/0/choices/2'),{section:'day1',target:'question-1',label:'Day 1 · Challenge Question 1 · Answer Choice 3'});
  assert.deepEqual(makerIssueLocation('/days/1/intro/choices/0'),{section:'day2',target:'intro',label:'Day 2 · Last Time · Answer Choice 1'});
  assert.deepEqual(makerIssueLocation('/quiz/questions/9/prompt'),{section:'quiz',target:'question-10',label:'Finale Quiz · Question 10 · Question prompt'});
  assert.deepEqual(makerIssueLocation('/storySummary'),{section:'overview',target:'storySummary',label:'Lesson Overview · Story Summary'});
  assert.equal(makerIssueLocation('/days/5/reading/spans/1/startVerse').label,'Day 6 · Bible Reading · Scripture passage 2 · Start Verse');
  assert.equal(makerIssueLocation('/days/0/explanation/1/text').label,'Day 1 · Think About It · Paragraph 2 · Text');
  assert.equal(makerIssueLocation('/').section,'overview');
});

test('Story Reference is optional in legacy drafts and survives Maker import/export',()=>{
 const draft=createEmptyDraft('ot55');
 assert.equal(draft.storyReference,'');
 const legacy=prepareLessonForExport(draft);
 assert.ok(!Object.hasOwn(legacy,'storyReference'));
 assert.equal(loadDraftFromJson(legacy).storyReference,'');
 Object.assign(draft,{title:'David and Goliath',storySummary:'The story of a shepherd.',importantIdea:{text:'Trust the LORD.'}});
 Object.assign(draft.treasure,{name:'Sling',description:'A sling',reference:'1 Samuel 17'});
 assert.equal(computeSectionStatuses(draft).overview,'partial');
 const reference='1 Samuel 17;  Psalm 23';
 draft.storyReference=reference;
 assert.equal(computeSectionStatuses(draft).overview,'ready');
 const exported=prepareLessonForExport(draft);
 assert.equal(exported.storyReference,reference);
 assert.deepEqual(exported.days,legacy.days);
 const approved={...exported,editorial:{status:'approved',blockers:[],approval:{releaseReady:false}}};
 const reopened=loadDraftFromJson(JSON.stringify(approved));
 assert.equal(reopened.storyReference,reference);
 assert.equal(reopened.editorial.status,'draft');
 assert.equal(prepareLessonForExport(reopened).storyReference,reference);
 reopened.storyReference='   ';
 assert.ok(!Object.hasOwn(prepareLessonForExport(reopened),'storyReference'));
 assert.deepEqual(makerIssueLocation('/storyReference'),{section:'overview',target:'storyReference',label:'Lesson Overview · Story Reference'});
});

test('new Maker drafts default to two daily challenge questions', () => {
  const draft = createEmptyDraft('ot20');

  for (let i = 0; i < 5; i++) {
    const questions = draft.days[i].challenge.questions;
    const prefix = `ot20-d0${i + 1}`;

    assert.equal(questions.length, 2);
    assert.equal(questions[0].id, `${prefix}-q01`);
    assert.equal(questions[1].id, `${prefix}-q02`);

    for (const q of questions) {
      assert.equal(q.kind, 'multipleChoice');
      assert.equal(q.prompt, '');
    }
  }

  assert.deepEqual(draft.days[5].challenge, { kind: 'finale' });
  assert.equal(draft.quiz.questions.length, 10);

  draft.days[0].challenge.questions.pop();
  const reopened = loadDraftFromJson(prepareLessonForExport(draft));
  assert.equal(reopened.days[0].challenge.questions.length, 1);
});

test('Maker generates unique item IDs after deletion', () => {
  const entries = [1, 2, 3, 4, 5].map(n => ({
    id: `entry-${n}`
  }));

  entries.splice(2, 1);

  const newId = nextUniqueId(entries);
  assert.equal(newId, 'entry-3');

  entries.push({ id: newId });

  assert.equal(new Set(entries.map(e => e.id)).size, 5);
  assert.equal(nextUniqueId(entries), 'entry-6');

  assert.deepEqual(entries.map(e => e.id), [
    'entry-1',
    'entry-2',
    'entry-4',
    'entry-5',
    'entry-3'
  ]);
});

test('Maker generates unique choice IDs after deletion', () => {
  const choices = ['a', 'b', 'c', 'c4', 'c5'].map(id => ({
    id
  }));

  choices.splice(3, 1);

  const newId = nextUniqueId(choices, 'c');

  assert.equal(newId, 'c1');
  assert.ok(!choices.some(choice => choice.id === newId));

  choices.push({ id: newId });

  assert.equal(new Set(choices.map(c => c.id)).size, 5);
});

test('Maker generates unique IDs for empty collections', () => {
  assert.equal(nextUniqueId([]), 'entry-1');
  assert.equal(nextUniqueId([], 'c'), 'c1');
});