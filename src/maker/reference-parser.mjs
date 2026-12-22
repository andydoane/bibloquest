import {BOOKS} from '../scripture/bsb.mjs';

const SINGLE_CHAPTER_BOOKS = new Set(['OBA', 'PHM', '2JN', '3JN', 'JUD']);
const BOOK_NAME_BY_ID = new Map(BOOKS.map(b => [b.id, b.name]));

const EXTRA_ALIASES = {
  GEN: ['gen', 'ge', 'gn'],
  EXO: ['exo', 'exod', 'ex'],
  LEV: ['lev', 'le', 'lv'],
  NUM: ['num', 'nu', 'nm', 'nb'],
  DEU: ['deu', 'deut', 'dt'],
  JOS: ['jos', 'josh'],
  JDG: ['jdg', 'judg', 'jg', 'jgs'],
  RUT: ['rut', 'ruth', 'ru'],
  '1SA': ['1sa', '1sam', '1 sm', '1 sa', '1 sam', 'i sam', 'i samuel', 'first samuel'],
  '2SA': ['2sa', '2sam', '2 sm', '2 sa', '2 sam', 'ii sam', 'ii samuel', 'second samuel'],
  '1KI': ['1ki', '1kgs', '1kg', '1 ki', '1 kgs', '1 kg', '1 king', 'i kgs', 'i kings', 'first kings'],
  '2KI': ['2ki', '2kgs', '2kg', '2 ki', '2 kgs', '2 kg', '2 king', 'ii kgs', 'ii kings', 'second kings'],
  '1CH': ['1ch', '1chr', '1chron', '1 ch', '1 chr', '1 chron', 'i chr', 'i chronicles', 'first chronicles'],
  '2CH': ['2ch', '2chr', '2chron', '2 ch', '2 chr', '2 chron', 'ii chr', 'ii chronicles', 'second chronicles'],
  EZR: ['ezr', 'ezra'],
  NEH: ['neh', 'ne'],
  EST: ['est', 'esth', 'es'],
  JOB: ['job', 'jb'],
  PSA: ['psa', 'ps', 'pss', 'psm', 'psalm', 'psalms'],
  PRO: ['pro', 'prov', 'pr', 'prv'],
  ECC: ['ecc', 'eccl', 'eccles', 'qoh'],
  SNG: ['sng', 'song', 'sos', 'so', 'cant', 'canticles', 'song of songs', 'song of solomon'],
  ISA: ['isa', 'is'],
  JER: ['jer', 'je', 'jr'],
  LAM: ['lam', 'la'],
  EZK: ['ezk', 'ezek', 'eze'],
  DAN: ['dan', 'da', 'dn'],
  HOS: ['hos', 'ho'],
  JOL: ['jol', 'joel', 'jl'],
  AMO: ['amo', 'amos', 'am'],
  OBA: ['oba', 'obad', 'ob'],
  JON: ['jon', 'jonah', 'jnh'],
  MIC: ['mic', 'mi'],
  NAM: ['nam', 'nah', 'na'],
  HAB: ['hab', 'hb'],
  ZEP: ['zep', 'zeph', 'zp'],
  HAG: ['hag', 'hg'],
  ZEC: ['zec', 'zech', 'zc'],
  MAL: ['mal', 'ml'],
  MAT: ['mat', 'matt', 'mt'],
  MRK: ['mrk', 'mark', 'mk', 'mr'],
  LUK: ['luk', 'luke', 'lk'],
  JHN: ['jhn', 'john', 'jn', 'joh'],
  ACT: ['act', 'acts', 'ac'],
  ROM: ['rom', 'ro', 'rm'],
  '1CO': ['1co', '1cor', '1 co', '1 cor', 'i cor', 'i corinthians', 'first corinthians'],
  '2CO': ['2co', '2cor', '2 co', '2 cor', 'ii cor', 'ii corinthians', 'second corinthians'],
  GAL: ['gal', 'ga'],
  EPH: ['eph', 'ep'],
  PHP: ['php', 'phil', 'pp'],
  COL: ['col', 'co'],
  '1TH': ['1th', '1thess', '1thes', '1 th', '1 thess', '1 thes', 'i thess', 'i thessalonians', 'first thessalonians'],
  '2TH': ['2th', '2thess', '2thes', '2 th', '2 thess', '2 thes', 'ii thess', 'ii thessalonians', 'second thessalonians'],
  '1TI': ['1ti', '1tim', '1 ti', '1 tim', 'i tim', 'i timothy', 'first timothy'],
  '2TI': ['2ti', '2tim', '2 ti', '2 tim', 'ii tim', 'ii timothy', 'second timothy'],
  TIT: ['tit', 'titus', 'ti'],
  PHM: ['phm', 'phlm', 'philem', 'pm'],
  HEB: ['heb', 'he'],
  JAS: ['jas', 'james', 'jm', 'jam'],
  '1PE': ['1pe', '1pet', '1pt', '1 pe', '1 pet', '1 pt', 'i pet', 'i peter', 'first peter'],
  '2PE': ['2pe', '2pet', '2pt', '2 pe', '2 pet', '2 pt', 'ii pet', 'ii peter', 'second peter'],
  '1JN': ['1jn', '1john', '1jhn', '1 jn', '1 john', '1 jhn', 'i john', 'i jn', 'first john'],
  '2JN': ['2jn', '2john', '2jhn', '2 jn', '2 john', '2 jhn', 'ii john', 'ii jn', 'second john'],
  '3JN': ['3jn', '3john', '3jhn', '3 jn', '3 john', '3 jhn', 'iii john', 'iii jn', 'third john'],
  JUD: ['jud', 'jude'],
  REV: ['rev', 're', 'rv', 'apoc']
};

const normBookKey = raw => raw.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();

const ALIAS_MAP = new Map();
for (const book of BOOKS) {
  ALIAS_MAP.set(normBookKey(book.name), book.id);
  ALIAS_MAP.set(normBookKey(book.id), book.id);
  for (const alias of (EXTRA_ALIASES[book.id] ?? [])) {
    ALIAS_MAP.set(normBookKey(alias), book.id);
  }
}

export function resolveBookId(raw) {
  if (typeof raw !== 'string') return null;
  const key = normBookKey(raw);
  return ALIAS_MAP.get(key) ?? null;
}

function parsePositiveInt(text) {
  if (!/^\d+$/.test(text)) return null;
  const n = Number(text);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/**
 * Parse human-typed Scripture references into canonical BSB whole-verse spans.
 * Supports multi-segment references ("1 Samuel 17:1-11 and 16", "Exodus 28:1-11; 40:1-5, 34-38"),
 * single-chapter books ("Jude 3-4"), and shorthand verse inputs ("4", "5-7", "17:4")
 * when contextSpans from a day's reading are supplied.
 */
export function parseReference(input, contextSpans = null) {
  if (typeof input !== 'string' || !input.trim()) {
    return {spans: [], error: null};
  }

  let currentBook = null;
  let currentChapter = null;
  if (Array.isArray(contextSpans) && contextSpans.length) {
    const first = contextSpans[0];
    if (first && typeof first.book === 'string') {
      const books = new Set(contextSpans.map(s => s?.book).filter(Boolean));
      if (books.size === 1) currentBook = first.book;
      const chapters = new Set(contextSpans.map(s => `${s?.book}:${s?.chapter}`));
      if (chapters.size === 1 && Number.isSafeInteger(first.chapter)) {
        currentChapter = first.chapter;
      }
    }
  }

  // Normalize dashes and conjunctions ("and", "&") into comma-separated tokens, preserving semicolons.
  const cleaned = input
    .replace(/[–—−]/g, '-')
    .replace(/\s+(?:and|&)\s+/gi, ', ')
    .replace(/\s*&\s*/g, ', ')
    .trim();

  const majorParts = cleaned.split(';').map(s => s.trim()).filter(Boolean);
  if (!majorParts.length) return {spans: [], error: null};

  const spans = [];

  for (const major of majorParts) {
    // Check if this segment begins with a book name followed by a chapter/verse spec.
    let remainder = major;
    const bookMatch = /^((?:(?:[1-3]|I{1,3}|first|second|third)\s+)?[A-Za-z][A-Za-z.\s]*?)\s+(\d.*)$/i.exec(major);
    if (bookMatch) {
      const candidate = resolveBookId(bookMatch[1]);
      if (candidate) {
        currentBook = candidate;
        currentChapter = SINGLE_CHAPTER_BOOKS.has(candidate) ? 1 : null;
        remainder = bookMatch[2].trim();
      } else {
        return {spans: [], error: `Unknown Bible book "${bookMatch[1].trim()}".`};
      }
    } else if (/^[A-Za-z]/.test(major)) {
      return {spans: [], error: `Could not read reference "${major}". Include chapter and verse (for example, Psalm 118:6).`};
    }

    if (!currentBook) {
      return {spans: [], error: `Include a Bible book name before "${major}" (for example, 1 Samuel 17:1-11).`};
    }

    const subParts = remainder.split(',').map(s => s.trim()).filter(Boolean);
    for (const part of subParts) {
      // Allow a new book name inside a comma-separated clause (e.g. "Psalm 23:1, John 10:11")
      let token = part;
      const inlineBook = /^((?:(?:[1-3]|I{1,3}|first|second|third)\s+)?[A-Za-z][A-Za-z.\s]*?)\s+(\d.*)$/i.exec(part);
      if (inlineBook) {
        const candidate = resolveBookId(inlineBook[1]);
        if (!candidate) return {spans: [], error: `Unknown Bible book "${inlineBook[1].trim()}".`};
        currentBook = candidate;
        currentChapter = SINGLE_CHAPTER_BOOKS.has(candidate) ? 1 : null;
        token = inlineBook[2].trim();
      }

      // Cross-chapter range like "17:50-18:4" is explicitly rejected (whole-verse spans are single-chapter).
      if (/^\d+:\d+\s*-\s*\d+:\d+$/.test(token)) {
        return {spans: [], error: `Split cross-chapter range "${token}" into separate chapters using a semicolon (for example, 17:50-58; 18:1-4).`};
      }

      // Explicit chapter:verse or chapter:start-end
      const cvMatch = /^(\d+)\s*:\s*(\d+)(?:\s*-\s*(\d+))?$/.exec(token);
      if (cvMatch) {
        const chapter = parsePositiveInt(cvMatch[1]);
        const startVerse = parsePositiveInt(cvMatch[2]);
        const endVerse = cvMatch[3] ? parsePositiveInt(cvMatch[3]) : startVerse;
        if (!chapter || !startVerse || !endVerse) {
          return {spans: [], error: `Invalid chapter or verse number in "${token}".`};
        }
        if (endVerse < startVerse) {
          return {spans: [], error: `End verse cannot be before start verse in "${token}".`};
        }
        currentChapter = chapter;
        spans.push({book: currentBook, chapter, startVerse, endVerse});
        continue;
      }

      // Verse or verse-range inheriting currentChapter (or chapter 1 for single-chapter books)
      const vMatch = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(token);
      if (vMatch) {
        if (!currentChapter) {
          return {spans: [], error: `Specify a chapter before verse "${token}" (for example, ${BOOK_NAME_BY_ID.get(currentBook)} 1:${token}).`};
        }
        const startVerse = parsePositiveInt(vMatch[1]);
        const endVerse = vMatch[2] ? parsePositiveInt(vMatch[2]) : startVerse;
        if (!startVerse || !endVerse) {
          return {spans: [], error: `Invalid verse number in "${token}".`};
        }
        if (endVerse < startVerse) {
          return {spans: [], error: `End verse cannot be before start verse in "${token}".`};
        }
        spans.push({book: currentBook, chapter: currentChapter, startVerse, endVerse});
        continue;
      }

      return {spans: [], error: `Could not parse "${token}". Use formats like "1 Samuel 17:1-11, 16" or "Exodus 28:1-11; 40:1-5".`};
    }
  }

  return {spans, error: null};
}

/**
 * Format an array of canonical verse spans into a readable reference string.
 */
export function formatSpans(spans) {
  if (!Array.isArray(spans) || !spans.length) return '';
  const groups = [];
  for (const span of spans) {
    if (!span || !span.book || !span.chapter || !span.startVerse || !span.endVerse) continue;
    const versePart = span.startVerse === span.endVerse
      ? String(span.startVerse)
      : `${span.startVerse}–${span.endVerse}`;
    const last = groups[groups.length - 1];
    if (last && last.book === span.book && last.chapter === span.chapter) {
      last.verses.push(versePart);
    } else {
      groups.push({book: span.book, chapter: span.chapter, verses: [versePart]});
    }
  }
  let prevBook = null;
  const parts = [];
  for (const g of groups) {
    const bookName = BOOK_NAME_BY_ID.get(g.book) ?? g.book;
    const prefix = g.book === prevBook ? '' : `${bookName} `;
    parts.push(`${prefix}${g.chapter}:${g.verses.join(', ')}`);
    prevBook = g.book;
  }
  return parts.join('; ');
}
