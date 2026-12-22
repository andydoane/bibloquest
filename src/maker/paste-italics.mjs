/**
 * Convert pasted HTML (including LibreOffice Writer / .odt clipboard HTML) or plain text
 * into BibloQuest explanation blocks with exact, valid UTF-16 italic offsets.
 * Pure JS (works identically in browser and Node tests, zero external dependencies).
 */

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201D', ldquo: '\u201C',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026', copy: '\u00A9',
  reg: '\u00AE', trade: '\u2122', middot: '\u00B7', bull: '\u2022'
};

export function decodeHtmlEntities(str) {
  return str.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, code) => {
    if (code[0] === '#') {
      const cp = code[1] === 'x' || code[1] === 'X'
        ? parseInt(code.slice(2), 16)
        : parseInt(code.slice(1), 10);
      if (Number.isInteger(cp) && cp >= 0 && cp <= 0x10FFFF) {
        return cp === 0x00A0 ? ' ' : String.fromCodePoint(cp);
      }
      return match;
    }
    return Object.hasOwn(NAMED_ENTITIES, code) ? NAMED_ENTITIES[code] : match;
  });
}

function isLowSurrogate(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= 0xDC00 && code <= 0xDFFF;
}

function isHighSurrogate(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= 0xD800 && code <= 0xDBFF;
}

function snapStart(text, idx) {
  let i = Math.max(0, Math.min(text.length, idx));
  if (i > 0 && i < text.length && isHighSurrogate(text[i - 1]) && isLowSurrogate(text[i])) i--;
  return i;
}

function snapEnd(text, idx) {
  let i = Math.max(0, Math.min(text.length, idx));
  if (i > 0 && i < text.length && isHighSurrogate(text[i - 1]) && isLowSurrogate(text[i])) i++;
  return i;
}

/**
 * Clamp, sort, and merge UTF-16 italic intervals for a block's plain text.
 * Returns undefined when no valid non-empty italic spans remain (schema forbids empty array).
 */
export function normalizeItalics(text, ranges) {
  if (typeof text !== 'string' || !text.length || !Array.isArray(ranges) || !ranges.length) {
    return undefined;
  }
  const clean = [];
  for (const r of ranges) {
    if (!r || !Number.isSafeInteger(r.start) || !Number.isSafeInteger(r.end)) continue;
    const start = snapStart(text, r.start);
    const end = snapEnd(text, r.end);
    if (end <= start) continue;
    if (!text.slice(start, end).trim()) continue;
    clean.push({start, end});
  }
  if (!clean.length) return undefined;
  clean.sort((a, b) => a.start - b.start || a.end - b.end);
  const merged = [clean[0]];
  for (let i = 1; i < clean.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = clean[i];
    if (curr.start <= prev.end) {
      if (curr.end > prev.end) prev.end = curr.end;
    } else {
      merged.push(curr);
    }
  }
  return merged.length ? merged : undefined;
}

function extractCssItalicClasses(html) {
  const italicClasses = new Set();
  const normalClasses = new Set();
  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = styleRegex.exec(html)) !== null) {
    const css = m[1];
    const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
    let r;
    while ((r = ruleRegex.exec(css)) !== null) {
      const selectors = r[1];
      const body = r[2];
      const fsMatch = /font-style\s*:\s*(italic|oblique|normal)\b/i.exec(body);
      if (!fsMatch) continue;
      const value = fsMatch[1].toLowerCase();
      for (const sel of selectors.split(',')) {
        const clsMatch = /\.([A-Za-z0-9_-]+)/.exec(sel.trim());
        if (!clsMatch) continue;
        if (value === 'italic' || value === 'oblique') italicClasses.add(clsMatch[1]);
        else if (value === 'normal') normalClasses.add(clsMatch[1]);
      }
    }
  }
  return {italicClasses, normalClasses};
}

function tagItalicChange(tagName, attrText, cssInfo) {
  const lower = tagName.toLowerCase();
  if (lower === 'i' || lower === 'em' || lower === 'cite') return true;
  if (attrText) {
    const styleMatch = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrText);
    const styleVal = styleMatch ? (styleMatch[1] ?? styleMatch[2] ?? '') : '';
    const fs = /font-style\s*:\s*(italic|oblique|normal)\b/i.exec(styleVal);
    if (fs) return fs[1].toLowerCase() !== 'normal';

    const classMatch = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrText);
    const classVal = classMatch ? (classMatch[1] ?? classMatch[2] ?? '') : '';
    if (classVal) {
      const classes = classVal.split(/\s+/).filter(Boolean);
      for (const c of classes) {
        if (cssInfo.italicClasses.has(c)) return true;
        if (cssInfo.normalClasses.has(c)) return false;
      }
    }
  }
  return null; // inherit parent italic state
}

const BLOCK_TAGS = new Map([
  ['p', 'paragraph'],
  ['div', 'paragraph'],
  ['li', 'listItem'],
  ['blockquote', 'quotation'],
  ['h1', 'heading'],
  ['h2', 'heading'],
  ['h3', 'heading'],
  ['h4', 'heading'],
  ['h5', 'heading'],
  ['h6', 'heading'],
  ['pre', 'poetry']
]);

function finalizeRuns(runs, kind) {
  // Collapse consecutive ASCII whitespace across runs while preserving exact UTF-16 offsets.
  let rawText = '';
  const rawItalics = [];
  let pendingSpace = false;
  let pendingSpaceItalic = false;

  for (const run of runs) {
    const decoded = run.text.replace(/\u00A0/g, ' ').replace(/[\r\n\t]+/g, ' ');
    let i = 0;
    while (i < decoded.length) {
      if (decoded[i] === ' ') {
        while (i < decoded.length && decoded[i] === ' ') i++;
        if (rawText.length > 0) {
          pendingSpace = true;
          pendingSpaceItalic = pendingSpaceItalic || run.italic;
        }
        continue;
      }
      let j = i;
      while (j < decoded.length && decoded[j] !== ' ') j++;
      const word = decoded.slice(i, j);
      if (pendingSpace) {
        const spaceStart = rawText.length;
        rawText += ' ';
        // Only mark the space italic if both neighboring words are italic; handled smoothly by merging adjacent spans
        if (pendingSpaceItalic && run.italic && rawItalics.length && rawItalics[rawItalics.length - 1].end === spaceStart) {
          rawItalics[rawItalics.length - 1].end = spaceStart + 1;
        }
        pendingSpace = false;
        pendingSpaceItalic = false;
      }
      const start = rawText.length;
      rawText += word;
      if (run.italic) rawItalics.push({start, end: rawText.length});
      i = j;
    }
  }

  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const leadingTrim = rawText.length - rawText.trimStart().length;
  const shifted = rawItalics.map(r => ({start: r.start - leadingTrim, end: r.end - leadingTrim}));
  const italics = normalizeItalics(trimmed, shifted);
  const block = {kind, text: trimmed};
  if (italics) block.italics = italics;
  return block;
}

/**
 * Parse clipboard HTML into BibloQuest explanation blocks.
 */
export function parseHtmlToBlocks(html) {
  if (typeof html !== 'string' || !html.trim()) return [];
  const cssInfo = extractCssItalicClasses(html);

  // Strip comments, head, style, script, meta, title tags before tokenizing.
  const body = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(head|style|script|title|xml)\b[^>]*>[\s\S]*?<\/\1>/gi, '');

  const blocks = [];
  let currentKind = 'paragraph';
  let currentRuns = [];
  const italicStack = [false];
  const tagStack = [];

  const flush = (nextKind = 'paragraph') => {
    if (currentRuns.length) {
      const built = finalizeRuns(currentRuns, currentKind);
      if (built) blocks.push(built);
      currentRuns = [];
    }
    currentKind = nextKind;
  };

  const tokenRegex = /<\/?([A-Za-z][A-Za-z0-9:-]*)([^>]*?)>|([^<]+)/g;
  let match;
  while ((match = tokenRegex.exec(body)) !== null) {
    if (match[3] !== undefined) {
      const text = decodeHtmlEntities(match[3]);
      if (text) {
        currentRuns.push({text, italic: italicStack[italicStack.length - 1]});
      }
      continue;
    }

    const fullTag = match[0];
    const isClose = fullTag.startsWith('</');
    const isSelfClose = fullTag.endsWith('/>');
    const tagName = match[1].toLowerCase();
    const attrs = match[2] ?? '';

    if (tagName === 'br') {
      flush(currentKind);
      continue;
    }

    if (BLOCK_TAGS.has(tagName)) {
      if (!isClose) {
        flush(BLOCK_TAGS.get(tagName));
        if (!isSelfClose) {
          const change = tagItalicChange(tagName, attrs, cssInfo);
          const nextItalic = change === null ? italicStack[italicStack.length - 1] : change;
          italicStack.push(nextItalic);
          tagStack.push(tagName);
        }
      } else {
        flush('paragraph');
        const idx = tagStack.lastIndexOf(tagName);
        if (idx !== -1) {
          tagStack.splice(idx);
          italicStack.splice(idx + 1);
        }
      }
      continue;
    }

    if (!isClose && !isSelfClose && !['meta', 'link', 'img', 'hr', 'input', 'col'].includes(tagName)) {
      const change = tagItalicChange(tagName, attrs, cssInfo);
      const nextItalic = change === null ? italicStack[italicStack.length - 1] : change;
      italicStack.push(nextItalic);
      tagStack.push(tagName);
    } else if (isClose) {
      const idx = tagStack.lastIndexOf(tagName);
      if (idx !== -1) {
        tagStack.splice(idx);
        italicStack.splice(idx + 1);
      }
    }
  }

  flush('paragraph');
  return blocks;
}

/**
 * Parse plain text into paragraph blocks (splits on blank lines, or single line breaks if none).
 */
export function parsePlainTextToBlocks(text) {
  if (typeof text !== 'string' || !text.trim()) return [];
  const normalized = text.replace(/\r\n?/g, '\n').trim();
  const chunks = /\n\s*\n/.test(normalized)
    ? normalized.split(/\n\s*\n+/)
    : normalized.split(/\n+/);
  return chunks
    .map(p => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map(p => ({kind: 'paragraph', text: p}));
}

/**
 * Toggle italic emphasis on a UTF-16 selection [start, end) inside an explanation block.
 * If the entire selection is already italic, removes italic on that range; otherwise applies italic.
 */
export function toggleItalicRange(block, rawStart, rawEnd) {
  const text = typeof block?.text === 'string' ? block.text : '';
  const start = snapStart(text, Math.min(rawStart, rawEnd));
  const end = snapEnd(text, Math.max(rawStart, rawEnd));
  if (end <= start || !text.slice(start, end).trim()) return block;

  const existing = normalizeItalics(text, block.italics) ?? [];
  const fullyCovered = existing.some(r => r.start <= start && r.end >= end);

  let updated;
  if (fullyCovered) {
    updated = [];
    for (const r of existing) {
      if (r.end <= start || r.start >= end) {
        updated.push(r);
      } else {
        if (r.start < start) updated.push({start: r.start, end: start});
        if (r.end > end) updated.push({start: end, end: r.end});
      }
    }
  } else {
    updated = [...existing, {start, end}];
  }

  const next = {kind: block.kind ?? 'paragraph', text};
  const norm = normalizeItalics(text, updated);
  if (norm) next.italics = norm;
  return next;
}

/**
 * Split a block into ordered plain/italic text segments for safe DOM preview rendering.
 */
export function renderBlockSegments(block) {
  const text = typeof block?.text === 'string' ? block.text : '';
  const italics = normalizeItalics(text, block?.italics) ?? [];
  if (!italics.length) return [{text, italic: false}];
  const segments = [];
  let cursor = 0;
  for (const r of italics) {
    if (r.start > cursor) segments.push({text: text.slice(cursor, r.start), italic: false});
    segments.push({text: text.slice(r.start, r.end), italic: true});
    cursor = r.end;
  }
  if (cursor < text.length) segments.push({text: text.slice(cursor), italic: false});
  return segments;
}
