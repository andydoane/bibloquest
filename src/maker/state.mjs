import {QUESTION_LIMITS} from '../curriculum/question-limits.mjs';
import {newDailyQuestion} from '../curriculum/questions.mjs';
import {parseReference} from './reference-parser.mjs';

export const MAKER_STORAGE_KEY = 'bibloquest.maker.draft.v1';
export const PETITION_ORDER = Object.freeze(['praise', 'kingdom', 'obedience', 'needs', 'forgiveness', 'protection']);
export const LESSON_ID_PATTERN = /^(?:ot(?:0[1-9]|[1-6][0-9]|7[0-9])|nt(?:0[1-9]|[1-3][0-9]|4[0-4]))$/;

const clone = value => JSON.parse(JSON.stringify(value));
const hasText = value => typeof value === 'string' && value.trim().length > 0;

export function makeStarterQuizQuestion(lessonId, index) {
  const num = String(index + 1).padStart(2, '0');
  const defaultDay = Math.min(6, Math.floor((index * 6) / 10) + 1);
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
    origin: {kind: 'adapted-quiz', locator: ''},
    evidence: [{kind: 'reading', day: defaultDay, spans: []}],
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
    origin: {kind: 'adapted-devotional', locator: ''},
    evidence: [{kind: 'reading', day: dayNumber, spans: []}],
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
    const starterQuestion = isDay6 ? null : makeStarterDailyQuestion(safeId, day, 0);
    return {
      day,
      sourceLocator: '',
      intro,
      reading: {sourceReference: '', spans: []},
      lookFor: {
        prompt: '',
        questionId: starterQuestion ? starterQuestion.id : `${safeId}-fq09`
      },
      explanation: [{kind: 'paragraph', text: ''}],
      challenge: isDay6 ? {kind: 'finale'} : {kind: 'microgames', questions: [starterQuestion]},
      nugget: {truth: '', reflection: ''},
      prayer: {readingPrompt: '', petition: PETITION_ORDER[idx]}
    };
  });

  return {
    schemaVersion: 1,
    id: safeId,
    title: '',
    source: {kind: 'manuscript', locator: '', revision: 'draft-1'},
    classroomSource: {kind: 'manuscript', locator: '', revision: 'draft-1'},
    includeClassroomSource: false,
    importantIdea: {text: '', origin: 'devotional', locator: ''},
    translation: 'BSB',
    memoryVerse: {sourceReference: '', spans: []},
    days,
    quiz: {
      source: {kind: 'adapted-quiz', locator: ''},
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
  q.origin = {kind: 'adapted-devotional', locator: ''};
  if (Array.isArray(day.reading?.spans) && day.reading.spans.length) {
    q.evidence = [{kind: 'reading', day: dayNumber, spans: clone(day.reading.spans)}];
    q.checkBible = {spans: clone(day.reading.spans)};
  } else {
    q.evidence = [{kind: 'reading', day: dayNumber, spans: []}];
    q.checkBible = {spans: []};
  }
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

function cleanQuestion(q, defaultOriginLocator, isQuiz) {
  const out = clone(q);
  out.prompt = (out.prompt ?? '').trim();
  cleanOptionalText(out, 'feedback');
  cleanOptionalText(out, 'hint');

  out.origin = {
    kind: out.origin?.kind || (isQuiz ? 'adapted-quiz' : 'adapted-devotional'),
    locator: hasText(out.origin?.locator) ? out.origin.locator.trim() : defaultOriginLocator
  };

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

  if (Array.isArray(out.evidence)) {
    out.evidence = out.evidence.map(e => {
      if (e.kind === 'explanation') {
        return {kind: 'explanation', day: Number(e.day), locator: (e.locator ?? '').trim()};
      }
      if (e.kind === 'scripture') {
        return {kind: 'scripture', day: Number(e.day), spans: clone(e.spans ?? [])};
      }
      return {kind: 'reading', day: Number(e.day), spans: clone(e.spans ?? [])};
    });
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
  const sourceLocator = hasText(draft.source?.locator) ? draft.source.locator.trim() : '';
  const classroomNeeded = draft.importantIdea?.origin === 'classroom' || Boolean(draft.includeClassroomSource) || hasText(draft.classroomSource?.locator);
  const classroomLocator = hasText(draft.classroomSource?.locator) ? draft.classroomSource.locator.trim() : '';

  const out = {
    schemaVersion: 1,
    id: (draft.id ?? '').trim().toLowerCase(),
    title: (draft.title ?? '').trim(),
    source: {
      kind: draft.source?.kind || 'manuscript',
      locator: sourceLocator,
      revision: hasText(draft.source?.revision) ? draft.source.revision.trim() : 'draft-1'
    }
  };

  if (classroomNeeded && (classroomLocator || draft.importantIdea?.origin === 'classroom')) {
    out.classroomSource = {
      kind: draft.classroomSource?.kind || 'manuscript',
      locator: classroomLocator,
      revision: hasText(draft.classroomSource?.revision) ? draft.classroomSource.revision.trim() : 'draft-1'
    };
  }

  const defaultIdeaLocator = draft.importantIdea?.origin === 'classroom'
    ? (classroomLocator ? `${classroomLocator}, Important Idea` : 'Classroom lesson, Important Idea')
    : draft.importantIdea?.origin === 'devotional'
      ? (sourceLocator ? `${sourceLocator}, Important Idea` : 'Devotional manuscript, Important Idea')
      : 'Owner-authored in Lesson Maker';

  out.importantIdea = {
    text: (draft.importantIdea?.text ?? '').trim(),
    origin: draft.importantIdea?.origin || 'devotional',
    locator: hasText(draft.importantIdea?.locator) ? draft.importantIdea.locator.trim() : defaultIdeaLocator
  };

  out.translation = 'BSB';

  if (draft.memoryVerse && (hasText(draft.memoryVerse.sourceReference) || (draft.memoryVerse.spans?.length ?? 0) > 0)) {
    out.memoryVerse = {
      sourceReference: (draft.memoryVerse.sourceReference ?? '').trim(),
      spans: clone(draft.memoryVerse.spans ?? [])
    };
  }

  out.days = (draft.days ?? []).map((d, idx) => {
    const dayNum = idx + 1;
    const dayLocator = hasText(d.sourceLocator)
      ? d.sourceLocator.trim()
      : (sourceLocator ? `${sourceLocator}, Day ${dayNum}` : `Day ${dayNum} manuscript`);

    let intro;
    if (dayNum === 1) {
      intro = {kind: 'intro', text: (d.intro?.text ?? '').trim()};
    } else {
      intro = {
        kind: 'recap',
        prompt: (d.intro?.prompt ?? '').trim(),
        choices: (d.intro?.choices ?? []).map(c => ({id: c.id, text: (c.text ?? '').trim()})),
        correctChoiceId: d.intro?.correctChoiceId || 'a',
        checkBible: {spans: clone(d.intro?.checkBible?.spans ?? [])}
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
      const blk = {kind: b.kind || 'paragraph', text: (b.text ?? '').trim()};
      if (Array.isArray(b.italics) && b.italics.length) blk.italics = clone(b.italics);
      return blk;
    });

    const challenge = dayNum === 6
      ? {kind: 'finale'}
      : {
          kind: 'microgames',
          questions: (d.challenge?.questions ?? []).map((q, qi) =>
            cleanQuestion(q, `${dayLocator}, question ${qi + 1}`, false)
          )
        };

    const nugget = {truth: (d.nugget?.truth ?? '').trim()};
    if (hasText(d.nugget?.reflection)) nugget.reflection = d.nugget.reflection.trim();

    return {
      day: dayNum,
      sourceLocator: dayLocator,
      intro,
      reading,
      lookFor: {
        prompt: (d.lookFor?.prompt ?? '').trim(),
        questionId: (d.lookFor?.questionId ?? '').trim()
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

  const quizSourceLocator = hasText(draft.quiz?.source?.locator)
    ? draft.quiz.source.locator.trim()
    : `Lesson Maker finale quiz for ${out.id || 'lesson'}`;

  out.quiz = {
    source: {
      kind: draft.quiz?.source?.kind || 'adapted-quiz',
      locator: quizSourceLocator
    },
    questions: (draft.quiz?.questions ?? []).map((q, qi) =>
      cleanQuestion(q, `${quizSourceLocator}, question ${qi + 1}`, true)
    )
  };

  out.treasure = {
    id: `${out.id}-treasure`,
    name: (draft.treasure?.name ?? '').trim(),
    description: (draft.treasure?.description ?? '').trim(),
    reference: (draft.treasure?.reference ?? '').trim()
  };
  if (hasText(draft.treasure?.assetId)) out.treasure.assetId = draft.treasure.assetId.trim();

  out.trail = {theme: 'unassigned'};
  out.editorial = {
    status: 'draft',
    blockers: Array.isArray(draft.editorial?.blockers) ? clone(draft.editorial.blockers) : [],
    notes: Array.isArray(draft.editorial?.notes) ? clone(draft.editorial.notes) : []
  };

  return out;
}

/**
 * Load an existing unapproved BibloQuest draft JSON into the Lesson Maker state.
 * Rejects approved lessons and Review Studio working sessions so responsibilities stay clean.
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
  if (parsed.editorial?.status === 'approved' || parsed.editorial?.approval) {
    throw new Error('This lesson is already approved. Approved lessons should be opened in Review Studio (review.html), not Lesson Maker.');
  }
  if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.days) || parsed.days.length !== 6) {
    throw new Error('Expected a BibloQuest schemaVersion 1 lesson draft with 6 days.');
  }

  const base = createEmptyDraft(LESSON_ID_PATTERN.test(parsed.id ?? '') ? parsed.id : 'ot01');
  base.id = typeof parsed.id === 'string' ? parsed.id : base.id;
  base.title = parsed.title ?? '';
  base.source = {
    kind: parsed.source?.kind ?? 'manuscript',
    locator: parsed.source?.locator ?? '',
    revision: parsed.source?.revision ?? 'draft-1'
  };
  if (parsed.classroomSource) {
    base.includeClassroomSource = true;
    base.classroomSource = {
      kind: parsed.classroomSource.kind ?? 'manuscript',
      locator: parsed.classroomSource.locator ?? '',
      revision: parsed.classroomSource.revision ?? 'draft-1'
    };
  }
  base.importantIdea = {
    text: parsed.importantIdea?.text ?? '',
    origin: parsed.importantIdea?.origin ?? 'devotional',
    locator: parsed.importantIdea?.locator ?? ''
  };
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
      sourceLocator: d.sourceLocator ?? '',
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
            checkBible: {spans: clone(d.intro?.checkBible?.spans ?? [])}
          },
      reading: {
        sourceReference: d.reading?.sourceReference ?? '',
        spans: clone(d.reading?.spans ?? []),
        ...(Array.isArray(d.reading?.wordHelps) && d.reading.wordHelps.length ? {wordHelps: clone(d.reading.wordHelps)} : {})
      },
      lookFor: {
        prompt: d.lookFor?.prompt ?? '',
        questionId: d.lookFor?.questionId ?? starter.lookFor.questionId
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
    base.quiz.source = {
      kind: parsed.quiz.source?.kind ?? 'adapted-quiz',
      locator: parsed.quiz.source?.locator ?? ''
    };
    const qs = Array.isArray(parsed.quiz.questions) ? parsed.quiz.questions : [];
    base.quiz.questions = Array.from({length: 10}, (_, i) => {
      if (!qs[i]) return makeStarterQuizQuestion(base.id, i);
      const q = clone(qs[i]);
      if (!q.checkBible) q.checkBible = {spans: []};
      if (!Array.isArray(q.evidence) || !q.evidence.length) {
        q.evidence = [{kind: 'reading', day: Math.min(6, Math.floor((i * 6) / 10) + 1), spans: []}];
      }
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
    target.origin = {kind: 'adapted-quiz', locator: `${sourceLocator}, question ${i + 1}`};

    // Optional reference field if present in source JSON
    const refText = src.reference ?? src.verse ?? src.scripture;
    if (hasText(refText)) {
      const parsedRef = parseReference(String(refText));
      if (parsedRef.spans.length && !parsedRef.error) {
        const dayNum = target.evidence?.[0]?.day ?? Math.min(6, Math.floor((i * 6) / 10) + 1);
        target.evidence = [{kind: 'reading', day: dayNum, spans: parsedRef.spans}];
        target.checkBible = {spans: clone(parsedRef.spans)};
      }
    }
    draft.quiz.questions[i] = target;
  }

  return {importedCount: count, warnings};
}

/**
 * Compute lightweight completion badges for the 9 sidebar navigation steps.
 */
export function computeSectionStatuses(draft) {
  const overviewReady = LESSON_ID_PATTERN.test(draft.id ?? '')
    && hasText(draft.title)
    && hasText(draft.source?.locator)
    && hasText(draft.importantIdea?.text)
    && hasText(draft.treasure?.name)
    && hasText(draft.treasure?.description)
    && hasText(draft.treasure?.reference)
    && (draft.importantIdea?.origin !== 'classroom' || hasText(draft.classroomSource?.locator));
  const overviewTouched = hasText(draft.title) || hasText(draft.source?.locator) || hasText(draft.importantIdea?.text) || hasText(draft.treasure?.name);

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
    const lookForOk = hasText(d.lookFor?.prompt) && hasText(d.lookFor?.questionId);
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
