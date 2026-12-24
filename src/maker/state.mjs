import {QUESTION_LIMITS} from '../curriculum/question-limits.mjs';
import {newDailyQuestion} from '../curriculum/questions.mjs';
import {parseReference} from './reference-parser.mjs';
import {migrateBibleHelp} from '../curriculum/scripture-links.mjs';

export const MAKER_STORAGE_KEY = 'bibloquest.maker.draft.v1';
export const PETITION_ORDER = Object.freeze(['praise', 'kingdom', 'obedience', 'needs', 'forgiveness', 'protection']);
export const LESSON_ID_PATTERN = /^(?:ot(?:0[1-9]|[1-6][0-9]|7[0-9])|nt(?:0[1-9]|[1-3][0-9]|4[0-4]))$/;

const clone = value => JSON.parse(JSON.stringify(value));
const hasText = value => typeof value === 'string' && value.trim().length > 0;

export function nextUniqueId(entries, prefix = 'entry-') {
  const used = new Set(entries.map(entry => entry.id));
  let n = 1;
  while (used.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

export function makeStarterQuizQuestion(lessonId, index) {
  const num = String(index + 1).padStart(2, '0');
  return {
    id: `${lessonId}-fq${num}`,
    kind: 'multipleChoice',
    prompt: '',
    choices: [
      {id: 'a', text: ''},
      {id: 'b', text: ''},
      {id: 'c', text: ''},
      {id: 'd', text: ''}
    ],
    correctChoiceId: 'a',
    feedback: '',
    hint: '',
    checkBible: {spans: []}
  };
}

export function makeStarterDailyQuestion(lessonId, dayNumber, index = 0) {
  const num = String(index + 1).padStart(2, '0');
  return {
    id: `${lessonId}-d${String(dayNumber).padStart(2, '0')}-q${num}`,
    kind: 'multipleChoice',
    prompt: '',
    choices: [
      {id: 'a', text: ''},
      {id: 'b', text: ''},
      {id: 'c', text: ''}
    ],
    correctChoiceId: 'a',
    feedback: '',
    hint: '',
    checkBible: {spans: []}
  };
}

export function createEmptyDraft(id = 'ot01') {
  const safeId = LESSON_ID_PATTERN.test(id) ? id : 'ot01';
  const days = Array.from({length: 6}, (_, idx) => {
    const day = idx + 1;
    const isDay1 = day === 1;
    const isDay6 = day === 6;
    const intro = isDay1
      ? {kind: 'intro', text: ''}
      : {
          kind: 'recap',
          prompt: '',
          choices: [{id: 'a', text: ''}, {id: 'b', text: ''}, {id: 'c', text: ''}],
          correctChoiceId: 'a',
          feedback: '',
          checkBible: {spans: []}
        };
    const starterQuestions = isDay6 ? [] : [
  makeStarterDailyQuestion(safeId, day, 0),
  makeStarterDailyQuestion(safeId, day, 1)
];
    return {
      day,
      intro,
      reading: {sourceReference: '', spans: []},
      lookFor: {
        prompt: ''
      },
      explanation: [{kind: 'paragraph', text: ''}],
      challenge: isDay6 ? {kind: 'finale'} : {kind: 'microgames', questions: starterQuestions},
      nugget: {truth: '', reflection: ''},
      prayer: {readingPrompt: '', petition: PETITION_ORDER[idx]}
    };
  });

  return {
    schemaVersion: 1,
    id: safeId,
    title: '',
    storySummary: '',
    storyReference: '',
    importantIdea: {text: ''},
    translation: 'BSB',
    memoryVerse: {sourceReference: '', spans: []},
    days,
    quiz: {
      questions: Array.from({length: 10}, (_, i) => makeStarterQuizQuestion(safeId, i))
    },
    treasure: {id: `${safeId}-treasure`, name: '', description: '', reference: ''},
    trail: {theme: 'unassigned'},
    editorial: {status: 'draft', blockers: [], notes: []}
  };
}

/**
 * Rename lesson ID and cascade the new prefix into treasure ID, daily question IDs,
 * finale quiz IDs, and lookFor.questionId references.
 */
export function syncLessonIds(draft, nextId) {
  const oldId = draft.id;
  const trimmed = String(nextId ?? '').trim().toLowerCase();
  draft.id = trimmed;
  if (draft.treasure) {
    draft.treasure.id = trimmed ? `${trimmed}-treasure` : '';
  }
  const renameQuestionId = qid => {
    if (typeof qid !== 'string') return qid;
    if (oldId && qid.startsWith(`${oldId}-`)) return `${trimmed}-${qid.slice(oldId.length + 1)}`;
    const m = /^([a-z]{2}\d{2})-(.+)$/.exec(qid);
    if (m) return `${trimmed}-${m[2]}`;
    return qid;
  };
  for (const day of (draft.days ?? [])) {
    if (day.lookFor?.questionId) {
      day.lookFor.questionId = renameQuestionId(day.lookFor.questionId);
    }
    if (day.challenge?.kind === 'microgames' && Array.isArray(day.challenge.questions)) {
      for (const q of day.challenge.questions) q.id = renameQuestionId(q.id);
    }
  }
  for (const q of (draft.quiz?.questions ?? [])) {
    q.id = renameQuestionId(q.id);
  }
  return draft;
}

export function addDailyQuestionToDraft(draft, dayNumber, kind = 'multipleChoice') {
  const day = draft.days[dayNumber - 1];
  if (!day || day.challenge?.kind !== 'microgames') return null;
  if (day.challenge.questions.length >= QUESTION_LIMITS.dailyQuestions.max) return null;
  const q = newDailyQuestion(draft, dayNumber, kind);
  day.challenge.questions.push(q);
  return q;
}

function cleanOptionalText(obj, key) {
  if (Object.hasOwn(obj, key) && !hasText(obj[key])) {
    delete obj[key];
  } else if (typeof obj[key] === 'string') {
    obj[key] = obj[key].trim();
  }
}

function cleanQuestion(q) {
  const out = clone(q);
  out.prompt = (out.prompt ?? '').trim();
  cleanOptionalText(out, 'feedback');
  cleanOptionalText(out, 'hint');

  if (Array.isArray(out.choices)) {
    out.choices = out.choices.map(c => ({id: c.id, text: (c.text ?? '').trim()}));
  }
  if (Array.isArray(out.pairs)) {
    out.pairs = out.pairs.map(p => ({id: p.id, left: (p.left ?? '').trim(), right: (p.right ?? '').trim()}));
  }
  if (Array.isArray(out.items)) {
    out.items = out.items.map(item => {
      const cleaned = {id: item.id, text: (item.text ?? '').trim()};
      if (out.kind === 'multipleSelect') cleaned.correct = Boolean(item.correct);
      if (out.kind === 'categorization') cleaned.categoryId = item.categoryId;
      return cleaned;
    });
  }
  if (Array.isArray(out.categories)) {
    out.categories = out.categories.map(c => ({id: c.id, text: (c.text ?? '').trim()}));
  }

  if (out.checkBible && Array.isArray(out.checkBible.spans)) {
    out.checkBible = {spans: clone(out.checkBible.spans)};
  } else {
    out.checkBible = {spans: []};
  }

  delete out._mirrorCheckBible;
  return out;
}

/**
 * Produce a clean, schema-ready BibloQuest draft JSON object without mutating the editor state.
 */
export function prepareLessonForExport(draft) {
  const questions=(draft.days??[]).flatMap(d=>[d.intro,...(d.challenge?.questions??[])]).concat(draft.quiz?.questions??[]);
  for(const q of questions)if(q?.checkBible?._referenceInput!==undefined)throw Error('Correct the invalid Check Bible reference before exporting: '+q.checkBible._referenceInput);
  const out={schemaVersion:1,id:(draft.id??'').trim().toLowerCase(),title:(draft.title??'').trim()};
  if(hasText(draft.storySummary))out.storySummary=draft.storySummary.trim();
  if(hasText(draft.storyReference))out.storyReference=draft.storyReference;
  if(draft.source)out.source=clone(draft.source);
  if(draft.classroomSource)out.classroomSource=clone(draft.classroomSource);
  out.importantIdea={...clone(draft.importantIdea??{}),text:(draft.importantIdea?.text??'').trim()};
  out.translation = 'BSB';

  if (draft.memoryVerse && (hasText(draft.memoryVerse.sourceReference) || (draft.memoryVerse.spans?.length ?? 0) > 0)) {
    out.memoryVerse = {
      sourceReference: (draft.memoryVerse.sourceReference ?? '').trim(),
      spans: clone(draft.memoryVerse.spans ?? [])
    };
  }

  out.days = (draft.days ?? []).map((d, idx) => {
    const dayNum = idx + 1;
    let intro;
    if (dayNum === 1) {
      intro = {kind: 'intro', text: (d.intro?.text ?? '').trim()};
    } else {
      intro = {
        kind: 'recap',
        prompt: (d.intro?.prompt ?? '').trim(),
        choices: (d.intro?.choices ?? []).map(c => ({id: c.id, text: (c.text ?? '').trim()})),
        correctChoiceId: d.intro?.correctChoiceId || 'a',
        checkBible: clone(d.intro?.checkBible??{spans:[]})
      };
      if (hasText(d.intro?.feedback)) intro.feedback = d.intro.feedback.trim();
    }

    const reading = {
      sourceReference: (d.reading?.sourceReference ?? '').trim(),
      spans: clone(d.reading?.spans ?? [])
    };
    if (Array.isArray(d.reading?.wordHelps) && d.reading.wordHelps.length) {
      reading.wordHelps = clone(d.reading.wordHelps);
    }

    const explanation = (d.explanation ?? []).map(b => {
      const blk = {kind: b.kind || 'paragraph', text: b.italics?.length?(b.text??''):(b.text??'').trim()};
      if (Array.isArray(b.italics) && b.italics.length) blk.italics = clone(b.italics);
      return blk;
    });

    const challenge = dayNum === 6
      ? {kind: 'finale'}
      : {
          kind: 'microgames',
          questions: (d.challenge?.questions ?? []).map((q, qi) =>
            cleanQuestion(q)
          )
        };

    const nugget = {truth: (d.nugget?.truth ?? '').trim()};
    if (hasText(d.nugget?.reflection)) nugget.reflection = d.nugget.reflection.trim();

    return {
      day: dayNum,
      ...(d.sourceLocator!==undefined?{sourceLocator:d.sourceLocator}:{}),
      intro,
      reading,
      lookFor: {
        ...clone(d.lookFor??{}),prompt: (d.lookFor?.prompt ?? '').trim()
      },
      explanation,
      challenge,
      nugget,
      prayer: {
        readingPrompt: (d.prayer?.readingPrompt ?? '').trim(),
        petition: d.prayer?.petition || PETITION_ORDER[idx]
      }
    };
  });

  out.quiz={...(draft.quiz?.source?{source:clone(draft.quiz.source)}:{}),questions:(draft.quiz?.questions??[]).map(q=>cleanQuestion(q))};

  out.treasure = {
    id: `${out.id}-treasure`,
    name: (draft.treasure?.name ?? '').trim(),
    description: (draft.treasure?.description ?? '').trim(),
    reference: (draft.treasure?.reference ?? '').trim()
  };
  if (hasText(draft.treasure?.assetId)) out.treasure.assetId = draft.treasure.assetId.trim();

  out.trail = clone(draft.trail??{theme:'unassigned'});
  out.editorial = {
    status: 'draft',
    blockers: Array.isArray(draft.editorial?.blockers) ? clone(draft.editorial.blockers) : [],
    notes: Array.isArray(draft.editorial?.notes) ? clone(draft.editorial.notes) : []
  };

  return out;
}

/**
 * Load an existing draft or approved BibloQuest lesson into Lesson Maker.
 * Approved lessons become editable drafts requiring fresh approval.
 * Review Studio working sessions must still be opened in Review Studio.
 */
export function loadDraftFromJson(rawText) {
  let parsed;
  try {
    parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Expected a BibloQuest lesson JSON object.');
  }
  if (parsed.format === 'bibloquest-review-session' || (Object.hasOwn(parsed, 'working') && Object.hasOwn(parsed, 'original'))) {
    throw new Error('This is a Review Studio working session file. Open it in Review Studio (review.html) instead.');
  }
  if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.days) || parsed.days.length !== 6) {
    throw new Error('Expected a BibloQuest schemaVersion 1 lesson draft with 6 days.');
  }

  parsed=clone(parsed);migrateBibleHelp(parsed);
  const base = createEmptyDraft(LESSON_ID_PATTERN.test(parsed.id ?? '') ? parsed.id : 'ot01');
  base.id = typeof parsed.id === 'string' ? parsed.id : base.id;
  base.title = parsed.title ?? '';
  base.storySummary = parsed.storySummary ?? '';
  base.storyReference = parsed.storyReference ?? '';
  if(parsed.source)base.source=clone(parsed.source);
  if(parsed.classroomSource)base.classroomSource=clone(parsed.classroomSource);
  base.importantIdea={...clone(parsed.importantIdea??{}),text:parsed.importantIdea?.text??''};
  if (parsed.memoryVerse) {
    base.memoryVerse = {
      sourceReference: parsed.memoryVerse.sourceReference ?? '',
      spans: clone(parsed.memoryVerse.spans ?? [])
    };
  }

  base.days = parsed.days.map((d, idx) => {
    const dayNum = idx + 1;
    const starter = base.days[idx];
    return {
      day: dayNum,
      ...(d.sourceLocator!==undefined?{sourceLocator:d.sourceLocator}:{}),
      intro: dayNum === 1
        ? {kind: 'intro', text: d.intro?.text ?? ''}
        : {
            kind: 'recap',
            prompt: d.intro?.prompt ?? '',
            choices: Array.isArray(d.intro?.choices) && d.intro.choices.length === 3
              ? clone(d.intro.choices)
              : starter.intro.choices,
            correctChoiceId: d.intro?.correctChoiceId ?? 'a',
            feedback: d.intro?.feedback ?? '',
            checkBible: clone(d.intro?.checkBible??{spans:[]})
          },
      reading: {
        sourceReference: d.reading?.sourceReference ?? '',
        spans: clone(d.reading?.spans ?? []),
        ...(Array.isArray(d.reading?.wordHelps) && d.reading.wordHelps.length ? {wordHelps: clone(d.reading.wordHelps)} : {})
      },
      lookFor: {
        ...clone(d.lookFor??{}),prompt: d.lookFor?.prompt ?? ''
      },
      explanation: Array.isArray(d.explanation) && d.explanation.length
        ? clone(d.explanation)
        : [{kind: 'paragraph', text: ''}],
      challenge: dayNum === 6
        ? {kind: 'finale'}
        : {
            kind: 'microgames',
            questions: Array.isArray(d.challenge?.questions) && d.challenge.questions.length
              ? clone(d.challenge.questions)
              : starter.challenge.questions
          },
      nugget: {
        truth: d.nugget?.truth ?? '',
        reflection: d.nugget?.reflection ?? ''
      },
      prayer: {
        readingPrompt: d.prayer?.readingPrompt ?? '',
        petition: d.prayer?.petition ?? PETITION_ORDER[idx]
      }
    };
  });

  if (parsed.quiz) {
    if(parsed.quiz.source)base.quiz.source=clone(parsed.quiz.source);
    const qs = Array.isArray(parsed.quiz.questions) ? parsed.quiz.questions : [];
    base.quiz.questions = Array.from({length: 10}, (_, i) => {
      if (!qs[i]) return makeStarterQuizQuestion(base.id, i);
      const q = clone(qs[i]);
      if (!q.checkBible) q.checkBible = {spans: []};
      return q;
    });
  }

  base.treasure = {
    id: `${base.id}-treasure`,
    name: parsed.treasure?.name ?? '',
    description: parsed.treasure?.description ?? '',
    reference: parsed.treasure?.reference ?? '',
    ...(parsed.treasure?.assetId ? {assetId: parsed.treasure.assetId} : {})
  };
  base.trail=clone(parsed.trail??{theme:'unassigned'});
  base.editorial = {
    status: 'draft',
    blockers: Array.isArray(parsed.editorial?.blockers) ? clone(parsed.editorial.blockers) : [],
    notes: Array.isArray(parsed.editorial?.notes) ? clone(parsed.editorial.notes) : []
  };

  return base;
}

const CHOICE_IDS = ['a', 'b', 'c', 'd'];

function extractRawQuizList(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.questions)) return parsed.questions;
    if (Array.isArray(parsed.quiz)) return parsed.quiz;
    if (Array.isArray(parsed.quiz?.questions)) return parsed.quiz.questions;
    if (Array.isArray(parsed.items)) return parsed.items;
    if (Array.isArray(parsed.data)) return parsed.data;
  }
  return null;
}

function normalizeImportedChoices(item) {
  let rawChoices = item.choices ?? item.options ?? item.answers;
  if (!Array.isArray(rawChoices) && typeof item.a === 'string') {
    rawChoices = [item.a, item.b, item.c, item.d].filter(v => v !== undefined);
  }
  if (!Array.isArray(rawChoices) || !rawChoices.length) return null;

  const choices = [];
  let flaggedCorrectId = null;
  for (let i = 0; i < 4; i++) {
    const entry = rawChoices[i];
    const id = CHOICE_IDS[i];
    if (typeof entry === 'string') {
      choices.push({id, text: entry.trim()});
    } else if (entry && typeof entry === 'object') {
      const text = String(entry.text ?? entry.label ?? entry.answer ?? entry.value ?? '').trim();
      choices.push({id, text});
      if (entry.correct === true || entry.isCorrect === true) flaggedCorrectId = id;
    } else {
      choices.push({id, text: ''});
    }
  }

  let correctChoiceId = flaggedCorrectId;
  const rawAns = item.correctChoiceId ?? item.correctAnswer ?? item.correct ?? item.answer ?? item.correctIndex ?? item.answerIndex;
  if (!correctChoiceId && rawAns !== undefined && rawAns !== null) {
    if (typeof rawAns === 'number' && Number.isInteger(rawAns)) {
      if (rawAns >= 0 && rawAns < 4) correctChoiceId = CHOICE_IDS[rawAns];
      else if (rawAns >= 1 && rawAns <= 4) correctChoiceId = CHOICE_IDS[rawAns - 1];
    } else if (typeof rawAns === 'string') {
      const trimmed = rawAns.trim();
      const lower = trimmed.toLowerCase();
      if (CHOICE_IDS.includes(lower)) {
        correctChoiceId = lower;
      } else if (/^[1-4]$/.test(lower)) {
        correctChoiceId = CHOICE_IDS[Number(lower) - 1];
      } else {
        const byText = choices.find(c => c.text.toLowerCase() === lower);
        if (byText) correctChoiceId = byText.id;
      }
    }
  }

  return {choices, correctChoiceId: correctChoiceId ?? 'a'};
}

/**
 * Import questions from an eatyourbible quiz JSON file into draft.quiz.
 * Handles common JSON shapes (array or {questions}, string or object choices, letter/index/text answer keys).
 */
export function importEatYourBibleQuiz(rawText, draft, fileName = '') {
  let parsed;
  try {
    parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
  } catch {
    throw new Error('Quiz file is not valid JSON.');
  }

  const list = extractRawQuizList(parsed);
  if (!list || !list.length) {
    throw new Error('Could not find a questions array in this quiz JSON.');
  }

  const warnings = [];
  if (list.length !== 10) {
    warnings.push(`Imported file has ${list.length} question(s); BibloQuest Finale Quiz requires exactly 10.`);
  }

  const sourceLocator = fileName
    ? `eatyourbible quiz import (${fileName})`
    : `eatyourbible quiz import (${draft.id || 'lesson'}.json)`;

  draft.quiz.source = {kind: 'adapted-quiz', locator: sourceLocator};

  const count = Math.min(10, list.length);
  for (let i = 0; i < count; i++) {
    const src = list[i] ?? {};
    const target = draft.quiz.questions[i] ?? makeStarterQuizQuestion(draft.id, i);
    const prompt = String(src.prompt ?? src.question ?? src.q ?? src.text ?? '').trim();
    const norm = normalizeImportedChoices(src);
    if (!norm) {
      warnings.push(`Question ${i + 1} had no readable answer choices.`);
    } else {
      target.choices = norm.choices;
      target.correctChoiceId = norm.correctChoiceId;
    }
    target.prompt = prompt;
    if (hasText(src.feedback ?? src.explanation)) target.feedback = String(src.feedback ?? src.explanation).trim();
    if (hasText(src.hint)) target.hint = String(src.hint).trim();
    

    // Optional reference field if present in source JSON
    const refText = src.reference ?? src.verse ?? src.scripture;
    if (hasText(refText)) {
      const parsedRef = parseReference(String(refText));
      if (parsedRef.spans.length && !parsedRef.error) {
        target.checkBible = {spans: clone(parsedRef.spans)};
      } else {target.checkBible={spans:[],_referenceInput:String(refText)};warnings.push('Question '+(i+1)+' has an invalid Bible reference.');}
    }
    draft.quiz.questions[i] = target;
  }

  return {importedCount: count, warnings};
}

// Fetch the owner's canonical quiz without sending any draft content.
export async function fetchEatYourBibleQuiz(lessonId, fetchImpl = globalThis.fetch) {
  if (typeof lessonId !== 'string' || !LESSON_ID_PATTERN.test(lessonId)) {
    throw new Error('Enter a valid Lesson ID first.');
  }
  const fileName = lessonId + '.json';
  const url = 'https://raw.githubusercontent.com/andydoane/eatyourbible/main/pwa/quiz/quiz_data/' + fileName;
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'GET', credentials: 'omit', referrerPolicy: 'no-referrer',
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000)
    });
  } catch {
    throw new Error('Could not connect to GitHub. Check your internet connection or use the JSON file import.');
  }
  if (response.status === 404) throw new Error('No quiz found for ' + lessonId.toUpperCase() + ' on GitHub.');
  if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status + '. Try again or use the JSON file import.');
  let data;
  try { data = await response.json(); }
  catch { throw new Error('GitHub did not return valid quiz JSON.'); }
  if (data?.lessonId !== lessonId || !Array.isArray(data.questions) || data.questions.length !== 10) {
    throw new Error('The GitHub file must match the Lesson ID and contain exactly 10 questions.');
  }
  const questions = data.questions.map((q, i) => {
    if (!hasText(q?.text) || !Array.isArray(q.answers) || q.answers.length !== 4 ||
        !q.answers.every(hasText) || !Number.isInteger(q.correctIndex) ||
        q.correctIndex < 0 || q.correctIndex > 3) {
      throw new Error('Invalid GitHub quiz question ' + (i + 1) + '.');
    }
    return {text: q.text, answers: q.answers, correctIndex: q.correctIndex};
  });
  const temporary = createEmptyDraft(lessonId);
  const result = importEatYourBibleQuiz({questions}, temporary, fileName);
  return {...result, quiz: temporary.quiz};
}

/** Human-readable Maker validation location and navigation target. */
export function makerIssueLocation(path = '') {
  const parts = String(path ?? '').split('/').filter(Boolean).map(p => p.replace(/~1/g, '/').replace(/~0/g, '~'));
  const labels = [];
  let section = 'overview', target = 'overview';
  const number = p => /^(0|[1-9]\d*)$/.test(p ?? '') && Number.isSafeInteger(Number(p)+1) ? Number(p)+1 : null;
  const fields = {
    id:'Lesson ID', title:'Lesson title', storySummary:'Story Summary', storyReference:'Story Reference',
    importantIdea:'Important Idea', memoryVerse:'Memory Verse', treasure:'Lesson Treasure',
    intro:'Last Time', reading:'Bible Reading', lookFor:'Look For',
    explanation:'Think About It', challenge:'Challenge', nugget:'Nugget of Truth', prayer:'Prayer',
    prompt:'Question prompt', checkBible:'Check Bible', correctChoiceId:'Correct answer',
    feedback:'Feedback', hint:'Hint', sourceReference:'Scripture reference', readingPrompt:'Prayer prompt',
    text:'Text', kind:'Format', reflection:'Reflection', truth:'Truth statement', petition:"Lord's Prayer petition",
    spans:'Scripture passage', wordHelps:'Word Help', choices:'Answer Choice',
    pairs:'Matching Pair', items:'Item', categories:'Category', questions:'Question'
  };
  const collections = new Set(['spans','wordHelps','choices','pairs','items','categories','questions']);
  const day = parts[0] === 'days' ? number(parts[1]) : null;
  if (day && day <= 6) {
    section = 'day'+day;
    const kind = parts[2];
    labels.push('Day '+day);
    parts.splice(0,2);
    target = kind ?? 'day';
    if (kind === 'challenge' && parts[1] === 'questions' && number(parts[2])) {
      const n = number(parts[2]);
      labels.push('Challenge Question '+n); target = 'question-'+n; parts.splice(0,3);
    } else if (kind === 'intro') {
      labels.push(day === 1 ? 'Introduction' : 'Last Time'); parts.shift();
    } else if (kind === 'explanation') {
      labels.push('Think About It'); parts.shift();
      if (number(parts[0])) labels.push('Paragraph '+number(parts.shift()));
    }
  } else if (parts[0] === 'quiz') {
    section = 'quiz'; target = 'quiz'; labels.push('Finale Quiz'); parts.shift();
    if (parts[0] === 'questions' && number(parts[1])) {
      const n = number(parts[1]);
      labels.push('Question '+n); target = 'question-'+n; parts.splice(0,2);
    }
  } else {
    labels.push('Lesson Overview');
    const root = parts[0];
    if (root === 'id' || root === 'title') target = 'identity';
    else if (['storySummary','storyReference','importantIdea','memoryVerse','treasure'].includes(root)) target = root;
  }
  for (let i=0; i<parts.length; i++) {
    const field = parts[i], n = number(parts[i+1]);
    if (collections.has(field) && n) { labels.push(fields[field]+' '+n); i++; }
    else if (number(field)) labels.push('Entry '+number(field));
    else labels.push((Object.hasOwn(fields,field) ? fields[field] : null) ?? field.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase()));
  }
  return {section, target, label:labels.join(' · ')};
}

/**
 * Compute lightweight completion badges for the 9 sidebar navigation steps.
 */
export function computeSectionStatuses(draft) {
  const overviewReady = LESSON_ID_PATTERN.test(draft.id ?? '')
    && hasText(draft.title)
    && hasText(draft.storySummary)
    && hasText(draft.storyReference)
    && hasText(draft.importantIdea?.text)
    && hasText(draft.treasure?.name)
    && hasText(draft.treasure?.description)
    && hasText(draft.treasure?.reference);
  const overviewTouched = hasText(draft.title) || hasText(draft.storySummary) || hasText(draft.storyReference) || hasText(draft.source?.locator) || hasText(draft.importantIdea?.text) || hasText(draft.treasure?.name);

  const statuses = {
    overview: overviewReady ? 'ready' : overviewTouched ? 'partial' : 'empty'
  };

  for (let i = 0; i < 6; i++) {
    const d = draft.days[i];
    const introOk = i === 0
      ? hasText(d.intro?.text)
      : hasText(d.intro?.prompt) && (d.intro?.choices ?? []).every(c => hasText(c.text));
    const readingOk = hasText(d.reading?.sourceReference) && (d.reading?.spans?.length ?? 0) > 0;
    const expOk = (d.explanation ?? []).some(b => hasText(b.text));
    const lookForOk = hasText(d.lookFor?.prompt);
    const nuggetOk = hasText(d.nugget?.truth);
    const prayerOk = hasText(d.prayer?.readingPrompt);
    const qOk = i === 5
      ? true
      : (d.challenge?.questions?.length ?? 0) >= 1 && d.challenge.questions.every(q => hasText(q.prompt));
    const ready = introOk && readingOk && expOk && lookForOk && nuggetOk && prayerOk && qOk;
    const touched = introOk || readingOk || expOk || lookForOk || nuggetOk || prayerOk;
    statuses[`day${i + 1}`] = ready ? 'ready' : touched ? 'partial' : 'empty';
  }

  const quizQs = draft.quiz?.questions ?? [];
  const quizFilled = quizQs.filter(q => hasText(q.prompt) && (q.choices ?? []).every(c => hasText(c.text))).length;
  statuses.quiz = quizFilled === 10 ? 'ready' : quizFilled > 0 ? 'partial' : 'empty';
  statuses.export = Object.values(statuses).every(v => v === 'ready') ? 'ready' : 'partial';

  return statuses;
}
