import {requestReview} from '../review/transport.mjs';
import {renderReading} from '../scripture/reading.mjs';
import {QUESTION_LIMITS, QUESTION_KINDS, charCount} from '../curriculum/question-limits.mjs';
import {questionWithKind, moveQuestion} from '../curriculum/questions.mjs';
import {parseReference, formatSpans} from './reference-parser.mjs';
import {
  parseHtmlToBlocks,
  parsePlainTextToBlocks,
  toggleItalicRange,
  renderBlockSegments
} from './paste-italics.mjs';
import {
  MAKER_STORAGE_KEY,
  PETITION_ORDER,
  LESSON_ID_PATTERN,
  createEmptyDraft,
  syncLessonIds,
  addDailyQuestionToDraft,
  prepareLessonForExport,
  loadDraftFromJson,
  importEatYourBibleQuiz,
  fetchEatYourBibleQuiz,
  computeSectionStatuses,
  makerIssueLocation
} from './state.mjs';

const SECTIONS = [
  {id: 'overview', label: 'Lesson Overview'},
  {id: 'day1', label: 'Day 1'},
  {id: 'day2', label: 'Day 2'},
  {id: 'day3', label: 'Day 3'},
  {id: 'day4', label: 'Day 4'},
  {id: 'day5', label: 'Day 5'},
  {id: 'day6', label: 'Day 6'},
  {id: 'quiz', label: 'Finale Quiz (10)'},
  {id: 'export', label: 'Validate & Export'}
];

const EXPLANATION_KINDS = [
  ['paragraph', 'Paragraph'],
  ['poetry', 'Poetry / line'],
  ['quotation', 'Quotation'],
  ['listItem', 'List item'],
  ['heading', 'Subheading']
];

const SOURCE_KINDS = [
  ['manuscript', 'Manuscript (.odt / .docx)'],
  ['pdf', 'PDF document'],
  ['web', 'Web page'],
  ['other', 'Other']
];

const IDEA_ORIGINS = [
  ['devotional', 'Devotional manuscript'],
  ['classroom', 'Classroom lesson'],
  ['new', 'Authored directly in Lesson Maker']
];

const PETITION_LABELS = {
  praise: 'Praise (Our Father in heaven, hallowed be Your name)',
  kingdom: 'Kingdom (Your kingdom come)',
  obedience: 'Obedience (Your will be done)',
  needs: 'Daily needs (Give us this day our daily bread)',
  forgiveness: 'Forgiveness (Forgive us our debts)',
  protection: 'Protection (Lead us not into temptation)'
};

let draft = restoreSavedDraft();
let activeSection = 'overview';
let lastValidation = null;
const readingCache = new Map();

const $ = id => document.getElementById(id);

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else node.setAttribute(k, String(v));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function setStatus(message) {
  const node = $('maker-status');
  if (node) node.textContent = message;
}

function restoreSavedDraft() {
  try {
    const raw = localStorage.getItem(MAKER_STORAGE_KEY);
    if (!raw) return createEmptyDraft('ot01');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.schemaVersion === 1 && Array.isArray(parsed.days) && parsed.days.length === 6) {
      return parsed;
    }
  } catch {
    // Fall back to empty draft if localStorage is unavailable or corrupt.
  }
  return createEmptyDraft('ot01');
}

function saveDraft() {
  lastValidation=null;
  try {
    localStorage.setItem(MAKER_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    setStatus('Could not auto-save to browser storage. Download your draft JSON to back it up.');
  }
  updateSidebarMeta();
}

function updateSidebarMeta() {
  const idEl = $('sidebar-lesson-id');
  const titleEl = $('sidebar-lesson-title');
  if (idEl) idEl.textContent = draft.id || '(no ID)';
  if (titleEl) titleEl.textContent = draft.title?.trim() || 'Untitled lesson';

  const statuses = computeSectionStatuses(draft);
  const nav = $('maker-nav');
  if (!nav) return;
  for (const btn of nav.querySelectorAll('.maker-nav-btn')) {
    const secId = btn.dataset.section;
    const dot = btn.querySelector('.maker-dot');
    if (dot) dot.className = `maker-dot ${statuses[secId] ?? 'empty'}`;
    if (secId === activeSection) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
}

function buildNav() {
  const nav = $('maker-nav');
  nav.replaceChildren();
  for (const sec of SECTIONS) {
    const btn = el(
      'button',
      {
        type: 'button',
        class: 'maker-nav-btn',
        'data-section': sec.id,
        onclick: () => {
          activeSection = sec.id;
          renderStage();
        }
      },
      el('span', {text: sec.label}),
      el('span', {class: 'maker-dot', 'aria-hidden': 'true'})
    );
    nav.append(btn);
  }
  updateSidebarMeta();
}

function makeCounter(text, max) {
  const count = charCount(text);
  return el('span', {
    class: `maker-counter${count > max ? ' over' : ''}`,
    text: `${count}/${max}`
  });
}

function textField(labelText, value, onChange, {placeholder = '', maxLen = null, multiline = false, rows = 3, readonly = false} = {}) {
  let counter = null;
  const labelNode = el('label', {class: 'editor-field'}, el('span', {text: labelText}));
  if (maxLen) {
    counter = makeCounter(value ?? '', maxLen);
    labelNode.querySelector('span').append(counter);
  }
  const input = multiline
    ? el('textarea', {rows, placeholder, readonly})
    : el('input', {type: 'text', placeholder, readonly});
  input.value = value ?? '';
  input.addEventListener('input', () => {
    if (counter) {
      const c = charCount(input.value);
      counter.textContent = `${c}/${maxLen}`;
      counter.className = `maker-counter${c > maxLen ? ' over' : ''}`;
    }
    onChange(input.value);
    saveDraft();
  });
  labelNode.append(input);
  return labelNode;
}

function selectField(labelText, value, options, onChange) {
  const select = el('select');
  for (const [val, label] of options) {
    const opt = el('option', {value: val, text: label});
    if (val === value) opt.selected = true;
    select.append(opt);
  }
  select.addEventListener('change', () => {
    onChange(select.value);
    saveDraft();
  });
  return el('label', {class: 'editor-field'}, el('span', {text: labelText}), select);
}

async function fetchBsbReading(spans) {
  const key = JSON.stringify(spans);
  if (readingCache.has(key)) return readingCache.get(key);
  const res = await requestReview('reading', {spans});
  const payload = await res.json();
  if (!res.ok) throw new Error(payload?.error || 'Could not resolve BSB reading.');
  readingCache.set(key, payload.blocks);
  return payload.blocks;
}

function createScriptureRefControl({label, referenceText, spans, contextSpans = null, showPreview = true, optional=false, onUpdate}) {
  const wrapper = el('div', {class: 'maker-ref-wrap'});
  const statusLine = el('p', {class: 'maker-ref-status'});
  const previewBox = showPreview ? el('div', {class: 'scripture-preview'}) : null;

  const input = el('input', {
    type: 'text',
    placeholder: contextSpans ? 'e.g. 4-7 or 1 Samuel 17:4-7' : 'e.g. 1 Samuel 17:1-11, 16'
  });
  input.value = referenceText || formatSpans(spans);
  let appliedText=input.value,appliedSpans=spans??[],appliedError=null;

  const updateStatus = (currentSpans, errorMsg) => {
    if (errorMsg) {
      statusLine.textContent = errorMsg;
      statusLine.className = 'maker-ref-status error';
    } else if (currentSpans.length) {
      statusLine.textContent = `Parsed BSB spans: ${formatSpans(currentSpans)}`;
      statusLine.className = 'maker-ref-status ok';
    } else {
      statusLine.textContent = 'Enter a Scripture reference (whole verses).';
      statusLine.className = 'maker-ref-status';
    }
  };

  const loadPreview = async currentSpans => {
    if (!previewBox) return;
    previewBox.replaceChildren();
    if (!currentSpans.length) return;
    try {
      const blocks = await fetchBsbReading(currentSpans);
      renderReading(previewBox, blocks);
    } catch (err) {
      statusLine.textContent = err.message;
      statusLine.className = 'maker-ref-status error';
    }
  };

  const applyInput = async (runPreview = false) => {
    const raw = input.value;
    if(runPreview && raw===appliedText && appliedSpans.length&&!appliedError){await loadPreview(appliedSpans);return;}
    const {spans: parsedSpans,error:parseError}=parseReference(raw,contextSpans);
    const error=parseError||(raw.trim()&&!parsedSpans.length?'Enter a valid Bible reference.':null);
    appliedText=raw;appliedSpans=parsedSpans;appliedError=error;
    updateStatus(parsedSpans, error);
    onUpdate(raw, error ? [] : parsedSpans,error);
    saveDraft();
    if (runPreview && !error && parsedSpans.length) {
      await loadPreview(parsedSpans);
    }
  };

  input.addEventListener(optional?'input':'change', () => applyInput(showPreview));

  const field = el('label', {class: 'editor-field'}, el('span', {text: label}), input);
  const row = el('div', {class: 'maker-ref-row'}, field);

  if (showPreview) {
    const previewBtn = el('button', {
      type: 'button',
      class: 'secondary',
      text: 'Preview BSB',
      onclick: () => applyInput(true)
    });
    row.append(previewBtn);
  }

  wrapper.append(row, statusLine);
  if (previewBox) wrapper.append(previewBox);

  updateStatus(spans ?? [], optional&&referenceText&&parseReference(referenceText,contextSpans).error||null);
  if (showPreview && spans?.length) {
    loadPreview(spans);
  }
  return wrapper;
}

function renderOverview() {
  const stage = el('div');
  stage.append(
    el('div', {class: 'maker-section-header'},
      el('h2', {text: 'Lesson Overview'}),
      el('span', {class: 'maker-badge', text: 'Draft · BSB'})
    )
  );

  // Core metadata
  const idInput = el('input', {type: 'text', placeholder: 'ot01 – ot79 or nt01 – nt44'});
  idInput.value = draft.id ?? '';
  const idHint = el('p', {class: 'maker-ref-status'});
  const updateIdHint = val => {
    const ok = LESSON_ID_PATTERN.test(val.trim().toLowerCase());
    idHint.textContent = ok
      ? `Valid ID. Treasure ID will be ${val.trim().toLowerCase()}-treasure.`
      : 'Use ot01–ot79 (Old Testament) or nt01–nt44 (New Testament).';
    idHint.className = `maker-ref-status ${ok ? 'ok' : 'error'}`;
  };
  updateIdHint(draft.id ?? '');
  idInput.addEventListener('change', () => {
    syncLessonIds(draft, idInput.value);
    idInput.value = draft.id;
    updateIdHint(draft.id);
    saveDraft();
  });

  const idField = el('label', {class: 'editor-field'}, el('span', {text: 'Lesson ID'}), idInput, idHint);
  const titleField = textField('Lesson title', draft.title, v => { draft.title = v; }, {placeholder: 'e.g. Josiah Finds the Scroll of the Law'});

  stage.append(el('div', {class: 'maker-card', 'data-issue-target':'identity'},
    el('div', {class: 'maker-card-head'}, el('h3', {text: 'Identity & Title'})),
    el('div', {class: 'maker-grid-2'}, idField, titleField)
  ));

  stage.append(el('div',{class:'maker-card','data-issue-target':'storySummary'},
    el('div',{class:'maker-card-head'},el('h3',{text:'Story Summary'})),
    textField('Story Summary',draft.storySummary??'',v=>{draft.storySummary=v;},{multiline:true,rows:3,placeholder:'A brief, spoiler-free teaser introducing the Bible story.'})
  ));

  stage.append(el('div',{class:'maker-card','data-issue-target':'storyReference'},
    el('div',{class:'maker-card-head'},el('h3',{text:'Story Reference'})),
    textField('Story Reference',draft.storyReference??'',v=>{draft.storyReference=v;},{placeholder:'e.g. Genesis 6-7'})
  ));

  stage.append(el('div',{class:'maker-card','data-issue-target':'importantIdea'},
    el('div',{class:'maker-card-head'},el('h3',{text:'Important Idea'})),
    textField('Important Idea statement',draft.importantIdea.text,v=>{draft.importantIdea.text=v;},{multiline:true,rows:2,placeholder:'One clear, child-friendly sentence summarizing the week.'})
  ));

  // Memory Verse
  const mvCard = el('div', {class: 'maker-card', 'data-issue-target':'memoryVerse'},
    el('div', {class: 'maker-card-head'}, el('h3', {text: 'Memory Verse (optional)'})),
    createScriptureRefControl({
      label: 'Memory verse reference',
      referenceText: draft.memoryVerse?.sourceReference ?? '',
      spans: draft.memoryVerse?.spans ?? [],
      showPreview: true,
      onUpdate: (refText, spans) => {
        draft.memoryVerse = {sourceReference: refText, spans};
      }
    })
  );
  stage.append(mvCard);

  // Treasure
  const treasureCard = el('div', {class: 'maker-card', 'data-issue-target':'treasure'},
    el('div', {class: 'maker-card-head'}, el('h3', {text: 'Lesson Treasure'})),
    el('div', {class: 'maker-grid-2'},
      textField('Treasure name', draft.treasure.name, v => { draft.treasure.name = v; }, {placeholder: 'e.g. Scroll of the Law'}),
      textField('Treasure Scripture reference', draft.treasure.reference, v => { draft.treasure.reference = v; }, {placeholder: 'e.g. 2 Kings 22:8'})
    ),
    textField('Treasure description (child-facing)', draft.treasure.description, v => { draft.treasure.description = v; }, {multiline: true, rows: 2, placeholder: 'Short description shown when the child discovers this treasure.'})
  );
  stage.append(treasureCard);

  stage.append(renderFooterNav('overview'));
  return stage;
}

function renderExplanationEditor(dayObj) {
  const container = el('div', {class: 'maker-card', 'data-issue-target':'explanation'});
  container.append(
    el('div', {class: 'maker-card-head'},
      el('h3', {text: 'Explanation ("Think About It")'}),
      el('div', {class: 'maker-inline-actions'},
        el('button', {
          type: 'button',
          class: 'secondary',
          text: '+ Add paragraph',
          onclick: () => {
            dayObj.explanation.push({kind: 'paragraph', text: ''});
            saveDraft();
            renderStage();
          }
        })
      )
    )
  );

  // Rich paste zone for LibreOffice / .odt copy-paste with italics preservation
  const pasteArea = el('div', {
    class: 'maker-paste-input',
    contenteditable: 'true',
    role: 'textbox',
    'aria-label': 'Paste formatted devotional text here to preserve italics'
  });
  pasteArea.addEventListener('paste', event => {
    event.preventDefault();
    const html = event.clipboardData?.getData('text/html') ?? '';
    const plain = event.clipboardData?.getData('text/plain') ?? '';
    const parsed = html.trim() ? parseHtmlToBlocks(html) : parsePlainTextToBlocks(plain);
    if (!parsed.length) {
      setStatus('Nothing pasteable found in clipboard.');
      return;
    }
    const isBlankDefault = dayObj.explanation.length === 1 && !dayObj.explanation[0].text.trim();
    if (isBlankDefault) dayObj.explanation = parsed;
    else dayObj.explanation.push(...parsed);
    pasteArea.textContent = '';
    saveDraft();
    setStatus(`Imported ${parsed.length} explanation block(s) with italics preserved.`);
    renderStage();
  });

  container.append(
    el('div', {class: 'maker-paste-box'},
      el('strong', {text: 'Paste from LibreOffice Writer / Word (preserves italics)'}),
      el('p', {class: 'small', text: 'Copy paragraphs from your .odt devotional and paste into the box below. Italics and paragraph breaks are automatically converted to exact UTF-16 offsets.'}),
      pasteArea
    )
  );

  dayObj.explanation.forEach((block, idx) => {
    const blockWrap = el('div', {class: 'maker-exp-block'});
    const preview = el('div', {class: 'maker-exp-preview'});

    const updatePreview = () => {
      preview.replaceChildren();
      const segs = renderBlockSegments(block);
      for (const seg of segs) {
        preview.append(seg.italic ? el('em', {text: seg.text}) : document.createTextNode(seg.text));
      }
      if (!block.text?.trim()) preview.append(el('span', {class: 'muted', text: 'Preview appears here…'}));
    };

    const textarea = el('textarea', {rows: 3, placeholder: 'Explanation text…'});
    textarea.value = block.text ?? '';
    textarea.addEventListener('input', () => {
      if (block.italics?.length) delete block.italics;
      block.text = textarea.value;
      updatePreview();
      saveDraft();
    });

    const italicBtn = el('button', {
      type: 'button',
      class: 'secondary',
      text: 'Toggle Italic on Selection',
      onclick: () => {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        if (start === end) {
          setStatus('Select a word or phrase inside the text box first, then click Toggle Italic.');
          return;
        }
        const updated = toggleItalicRange(block, start, end);
        block.italics = updated.italics;
        if (!block.italics) delete block.italics;
        updatePreview();
        saveDraft();
        setStatus('Updated italic emphasis.');
      }
    });

    const clearItalicBtn = el('button', {
      type: 'button',
      class: 'secondary',
      text: 'Clear italics',
      onclick: () => {
        delete block.italics;
        updatePreview();
        saveDraft();
      }
    });

    const kindSelect = selectField(`Block ${idx + 1} style`, block.kind || 'paragraph', EXPLANATION_KINDS, v => {
      block.kind = v;
    });

    const controls = el('div', {class: 'maker-inline-actions'},
      italicBtn,
      clearItalicBtn,
      el('button', {
        type: 'button',
        class: 'secondary',
        text: 'Up',
        disabled: idx === 0,
        onclick: () => {
          [dayObj.explanation[idx - 1], dayObj.explanation[idx]] = [dayObj.explanation[idx], dayObj.explanation[idx - 1]];
          saveDraft();
          renderStage();
        }
      }),
      el('button', {
        type: 'button',
        class: 'secondary',
        text: 'Down',
        disabled: idx === dayObj.explanation.length - 1,
        onclick: () => {
          [dayObj.explanation[idx + 1], dayObj.explanation[idx]] = [dayObj.explanation[idx], dayObj.explanation[idx + 1]];
          saveDraft();
          renderStage();
        }
      }),
      el('button', {
        type: 'button',
        class: 'secondary',
        text: 'Remove',
        disabled: dayObj.explanation.length <= 1,
        onclick: () => {
          dayObj.explanation.splice(idx, 1);
          saveDraft();
          renderStage();
        }
      })
    );

    updatePreview();
    blockWrap.append(
      el('div', {class: 'maker-card-head'}, kindSelect, controls),
      el('label', {class: 'editor-field'}, el('span', {text: 'Text'}), textarea),
      preview
    );
    container.append(blockWrap);
  });

  return container;
}

function renderQuestionEditor(q, {index, total, isQuiz, contextSpans, onMove, onRemove, onReplace}) {
  const limits = QUESTION_LIMITS[q.kind] ?? QUESTION_LIMITS.multipleChoice;
  const card = el('div', {class: 'maker-card', 'data-issue-target': 'question-'+(index+1)});

  const headerActions = el('div', {class: 'maker-inline-actions'});
  if (!isQuiz) {
    headerActions.append(
      el('button', {type: 'button', class: 'secondary', text: 'Up', disabled: index === 0, onclick: () => onMove(-1)}),
      el('button', {type: 'button', class: 'secondary', text: 'Down', disabled: index === total - 1, onclick: () => onMove(1)}),
      el('button', {type: 'button', class: 'secondary', text: 'Remove', disabled: total <= 1, onclick: onRemove})
    );
  }

  card.append(
    el('div', {class: 'maker-card-head'},
      el('h3', {text: isQuiz ? `Finale Question ${index + 1} (${q.id})` : `Question ${index + 1} (${q.id})`}),
      headerActions
    )
  );

  if (!isQuiz) {
    const kindOptions = Object.entries(QUESTION_KINDS);
    card.append(selectField('Question format', q.kind, kindOptions, nextKind => {
      const converted = questionWithKind(q, nextKind);
      onReplace(converted);
    }));
  }

  card.append(
    textField('Question prompt', q.prompt, v => { q.prompt = v; }, {
      multiline: true,
      rows: 2,
      maxLen: limits.prompt,
      placeholder: q.kind === 'fillBlank' ? 'Use ___ for the blank.' : 'Write a clear question grounded in the reading.'
    })
  );

  // Format-specific answer inputs
  if (['multipleChoice', 'singleWordChoice', 'fillBlank'].includes(q.kind)) {
    const choicesBox = el('div');
    const maxChoices = isQuiz ? 4 : limits.maxDecoys + 1;
    const minChoices = isQuiz ? 4 : limits.minDecoys + 1;

    (q.choices ?? []).forEach((choice, ci) => {
      const radio = el('input', {
        type: 'radio',
        name: `correct-${q.id}`,
        checked: q.correctChoiceId === choice.id,
        'aria-label': `Mark choice ${choice.id} correct`
      });
      radio.addEventListener('change', () => {
        q.correctChoiceId = choice.id;
        saveDraft();
      });

      const input = el('input', {
        type: 'text',
        placeholder: q.kind === 'singleWordChoice' ? 'One word or number' : `Choice ${choice.id.toUpperCase()}`
      });
      input.value = choice.text ?? '';
      const counter = makeCounter(choice.text ?? '', limits.answer);
      input.addEventListener('input', () => {
        choice.text = input.value;
        const c = charCount(choice.text);
        counter.textContent = `${c}/${limits.answer}`;
        counter.className = `maker-counter${c > limits.answer ? ' over' : ''}`;
        saveDraft();
      });

      const removeBtn = !isQuiz
        ? el('button', {
            type: 'button',
            class: 'secondary',
            text: '×',
            disabled: q.choices.length <= minChoices,
            onclick: () => {
              q.choices.splice(ci, 1);
              if (q.correctChoiceId === choice.id && q.choices[0]) q.correctChoiceId = q.choices[0].id;
              saveDraft();
              renderStage();
            }
          })
        : counter;

      choicesBox.append(el('div', {class: 'maker-choice-row'}, radio, input, removeBtn));
    });

    if (!isQuiz && q.choices.length < maxChoices) {
      choicesBox.append(el('button', {
        type: 'button',
        class: 'secondary',
        text: '+ Add choice',
        onclick: () => {
          const nextId = `c${q.choices.length + 1}`;
          q.choices.push({id: nextId, text: ''});
          saveDraft();
          renderStage();
        }
      }));
    }
    card.append(el('p', {class: 'small', text: 'Select the radio button beside the correct answer.'}), choicesBox);
  } else if (q.kind === 'trueFalse') {
    card.append(selectField('Correct answer', String(Boolean(q.correct)), [['true', 'True'], ['false', 'False']], v => {
      q.correct = v === 'true';
    }));
  } else if (q.kind === 'matching') {
    const box = el('div');
    (q.pairs ?? []).forEach((pair, pi) => {
      const leftIn = el('input', {type: 'text', placeholder: 'Left item'});
      leftIn.value = pair.left ?? '';
      leftIn.addEventListener('input', () => { pair.left = leftIn.value; saveDraft(); });

      const rightIn = el('input', {type: 'text', placeholder: 'Matching right item'});
      rightIn.value = pair.right ?? '';
      rightIn.addEventListener('input', () => { pair.right = rightIn.value; saveDraft(); });

      const rm = el('button', {
        type: 'button',
        class: 'secondary',
        text: '×',
        disabled: q.pairs.length <= limits.min,
        onclick: () => { q.pairs.splice(pi, 1); saveDraft(); renderStage(); }
      });
      box.append(el('div', {class: 'maker-pair-row'}, leftIn, rightIn, rm));
    });
    if (q.pairs.length < limits.max) {
      box.append(el('button', {
        type: 'button',
        class: 'secondary',
        text: '+ Add pair',
        onclick: () => {
          q.pairs.push({id: `entry-${q.pairs.length + 1}`, left: '', right: ''});
          saveDraft();
          renderStage();
        }
      }));
    }
    card.append(box);
  } else if (q.kind === 'sequence') {
    const box = el('div');
    (q.items ?? []).forEach((item, ii) => {
      const input = el('input', {type: 'text', placeholder: `Step ${ii + 1} (in correct order)`});
      input.value = item.text ?? '';
      input.addEventListener('input', () => { item.text = input.value; saveDraft(); });
      const rm = el('button', {
        type: 'button',
        class: 'secondary',
        text: '×',
        disabled: q.items.length <= limits.min,
        onclick: () => { q.items.splice(ii, 1); saveDraft(); renderStage(); }
      });
      box.append(el('div', {class: 'maker-choice-row'}, el('span', {class: 'small', text: `${ii + 1}.`}), input, rm));
    });
    if (q.items.length < limits.max) {
      box.append(el('button', {
        type: 'button',
        class: 'secondary',
        text: '+ Add step',
        onclick: () => {
          q.items.push({id: `entry-${q.items.length + 1}`, text: ''});
          saveDraft();
          renderStage();
        }
      }));
    }
    card.append(box);
  } else if (q.kind === 'multipleSelect') {
    const box = el('div');
    (q.items ?? []).forEach((item, ii) => {
      const cb = el('input', {type: 'checkbox', checked: Boolean(item.correct), 'aria-label': 'Correct item'});
      cb.addEventListener('change', () => { item.correct = cb.checked; saveDraft(); });
      const input = el('input', {type: 'text', placeholder: `Item ${ii + 1}`});
      input.value = item.text ?? '';
      input.addEventListener('input', () => { item.text = input.value; saveDraft(); });
      const rm = el('button', {
        type: 'button',
        class: 'secondary',
        text: '×',
        disabled: q.items.length <= limits.min,
        onclick: () => { q.items.splice(ii, 1); saveDraft(); renderStage(); }
      });
      box.append(el('div', {class: 'maker-choice-row'}, cb, input, rm));
    });
    if (q.items.length < limits.max) {
      box.append(el('button', {
        type: 'button',
        class: 'secondary',
        text: '+ Add item',
        onclick: () => {
          q.items.push({id: `entry-${q.items.length + 1}`, text: '', correct: false});
          saveDraft();
          renderStage();
        }
      }));
    }
    card.append(el('p', {class: 'small', text: 'Check at least 2 correct items and leave at least 1 unchecked decoy.'}), box);
  } else if (q.kind === 'categorization') {
    const cats = q.categories ?? [{id: 'entry-1', text: ''}, {id: 'entry-2', text: ''}];
    q.categories = cats;
    card.append(el('div', {class: 'maker-grid-2'},
      textField('Group 1 label', cats[0].text, v => { cats[0].text = v; }, {maxLen: limits.category}),
      textField('Group 2 label', cats[1].text, v => { cats[1].text = v; }, {maxLen: limits.category})
    ));
    const box = el('div');
    (q.items ?? []).forEach((item, ii) => {
      const catSel = el('select');
      cats.forEach((c, ci) => {
        const opt = el('option', {value: c.id, text: c.text || `Group ${ci + 1}`});
        if (item.categoryId === c.id) opt.selected = true;
        catSel.append(opt);
      });
      catSel.addEventListener('change', () => { item.categoryId = catSel.value; saveDraft(); });

      const input = el('input', {type: 'text', placeholder: `Item ${ii + 1}`});
      input.value = item.text ?? '';
      input.addEventListener('input', () => { item.text = input.value; saveDraft(); });

      const rm = el('button', {
        type: 'button',
        class: 'secondary',
        text: '×',
        disabled: q.items.length <= limits.min,
        onclick: () => { q.items.splice(ii, 1); saveDraft(); renderStage(); }
      });
      box.append(el('div', {class: 'maker-pair-row'}, input, catSel, rm));
    });
    if (q.items.length < limits.max) {
      box.append(el('button', {
        type: 'button',
        class: 'secondary',
        text: '+ Add item',
        onclick: () => {
          q.items.push({id: `entry-${q.items.length + 1}`, text: '', categoryId: cats[0].id});
          saveDraft();
          renderStage();
        }
      }));
    }
    card.append(box);
  }

  card.append(createScriptureRefControl({
    label:'Check Bible (optional; any passage)',
    referenceText:q.checkBible?._referenceInput??formatSpans(q.checkBible?.spans??[]),
    spans:q.checkBible?.spans??[],showPreview:false,optional:true,
    onUpdate:(raw,spans,error)=>{q.checkBible=error?{spans:q.checkBible?.spans??[],_referenceInput:raw}:{spans};}
  }));
  card.append(el('details',{class:'span-controls'},
    el('summary',{text:'Optional feedback & hint'}),
    textField('Feedback (optional)',q.feedback??'',v=>{q.feedback=v;}),
    textField('Hint (optional)',q.hint??'',v=>{q.hint=v;})
  ));

  return card;
}

function renderDay(dayNumber) {
  const d = draft.days[dayNumber - 1];
  const stage = el('div');

  stage.append(
    el('div', {class: 'maker-section-header'},
      el('h2', {text: `Day ${dayNumber}`}),
      el('span', {class: 'maker-badge', text: dayNumber === 6 ? 'Finale Day' : 'Daily Microgames'})
    )
  );

  // 1. Intro (Day 1) or Recap (Days 2–6)
  const introCard = el('div', {class: 'maker-card', 'data-issue-target':'intro'});
  if (dayNumber === 1) {
    introCard.append(
      el('div', {class: 'maker-card-head'}, el('h3', {text: 'Day 1 Introduction'})),
      textField('Intro paragraph', d.intro.text, v => { d.intro.text = v; }, {multiline: true, rows: 3, placeholder: 'Warm opening that sets up the week.'})
    );
  } else {
    const prevReadingSpans = draft.days[dayNumber - 2]?.reading?.spans ?? null;
    introCard.append(
      el('div', {class: 'maker-card-head'}, el('h3', {text: `Recap of Day ${dayNumber - 1}`})),
      textField('Recap question prompt', d.intro.prompt, v => { d.intro.prompt = v; }, {multiline: true, rows: 2, placeholder: `Quick recall question from Day ${dayNumber - 1}.`})
    );
    (d.intro.choices ?? []).forEach(c => {
      const radio = el('input', {
        type: 'radio',
        name: `recap-d${dayNumber}`,
        checked: d.intro.correctChoiceId === c.id
      });
      radio.addEventListener('change', () => { d.intro.correctChoiceId = c.id; saveDraft(); });
      const inp = el('input', {type: 'text', placeholder: `Choice ${c.id.toUpperCase()}`});
      inp.value = c.text ?? '';
      inp.addEventListener('input', () => { c.text = inp.value; saveDraft(); });
      introCard.append(el('div', {class: 'maker-choice-row'}, radio, inp, el('span', {class: 'small', text: c.id.toUpperCase()})));
    });
    introCard.append(
      createScriptureRefControl({
        label: 'Recap Check Bible (optional; any passage)',
        referenceText: d.intro.checkBible?._referenceInput??formatSpans(d.intro.checkBible?.spans ?? []),
        spans: d.intro.checkBible?.spans ?? [],
        optional:true,
        showPreview: false,
        onUpdate: (raw, spans,error) => { d.intro.checkBible = error?{spans:d.intro.checkBible?.spans??[],_referenceInput:raw}:{spans}; }
      }),
      textField('Recap feedback (optional)', d.intro.feedback ?? '', v => { d.intro.feedback = v; })
    );
  }
  stage.append(introCard);

  // 2. Bible Reading
  const readingCard = el('div', {class: 'maker-card', 'data-issue-target':'reading'},
    el('div', {class: 'maker-card-head'}, el('h3', {text: 'Bible Reading (BSB)'})),
    createScriptureRefControl({
      label: 'Reading reference',
      referenceText: d.reading.sourceReference,
      spans: d.reading.spans,
      showPreview: true,
      onUpdate: (refText, spans) => {
        d.reading.sourceReference = refText;
        d.reading.spans = spans;
      }
    })
  );
  stage.append(readingCard);

  // 3. Look For
  stage.append(
    el('div', {class: 'maker-card', 'data-issue-target':'lookFor'},
      el('div', {class: 'maker-card-head'}, el('h3', {text: 'Look For (Before Reading)'})),
      textField('Look For prompt', d.lookFor.prompt, v => { d.lookFor.prompt = v; }, {multiline: true, rows: 2, placeholder: 'What should the child watch for while reading today?'})
    )
  );

  // 4. Explanation
  stage.append(renderExplanationEditor(d));

  // 5. Daily Challenge (Days 1–5) or Finale pointer (Day 6)
  if (dayNumber < 6) {
    const qSection = el('div', {'data-issue-target':'challenge'});
    const qHead = el('div', {class: 'maker-card-head'},
      el('h3', {text: `Daily Questions (${d.challenge.questions.length} of ${QUESTION_LIMITS.dailyQuestions.max})`}),
      el('button', {
        type: 'button',
        class: 'secondary',
        text: '+ Add question',
        disabled: d.challenge.questions.length >= QUESTION_LIMITS.dailyQuestions.max,
        onclick: () => {
          addDailyQuestionToDraft(draft, dayNumber, 'multipleChoice');
          saveDraft();
          renderStage();
        }
      })
    );
    qSection.append(qHead);

    d.challenge.questions.forEach((q, qi) => {
      qSection.append(renderQuestionEditor(q, {
        index: qi,
        total: d.challenge.questions.length,
        isQuiz: false,
        contextSpans: d.reading.spans,
        onMove: delta => {
          d.challenge.questions = moveQuestion(d.challenge.questions, qi, delta);
          saveDraft();
          renderStage();
        },
        onRemove: () => {
          d.challenge.questions.splice(qi, 1);
          saveDraft();
          renderStage();
        },
        onReplace: nextQ => {
          d.challenge.questions[qi] = nextQ;
          saveDraft();
          renderStage();
        }
      }));
    });
    stage.append(qSection);
  } else {
    stage.append(
      el('div', {class: 'maker-card', 'data-issue-target':'challenge'},
        el('div', {class: 'maker-card-head'}, el('h3', {text: 'Day 6 Challenge: Finale Quiz'})),
        el('p', {class: 'small', text: 'Day 6 runs the 10-question Finale Quiz instead of daily microgames. Edit the 10 questions in the "Finale Quiz (10)" tab.'}),
        el('button', {
          type: 'button',
          class: 'secondary',
          text: 'Go to Finale Quiz',
          onclick: () => { activeSection = 'quiz'; renderStage(); }
        })
      )
    );
  }

  // 6. Nugget of Truth
  stage.append(
    el('div', {class: 'maker-card', 'data-issue-target':'nugget'},
      el('div', {class: 'maker-card-head'}, el('h3', {text: 'Nugget of Truth'})),
      textField('Truth statement', d.nugget.truth, v => { d.nugget.truth = v; }, {multiline: true, rows: 2, placeholder: 'Core takeaway from today’s reading.'}),
      textField('Reflection question (optional)', d.nugget.reflection ?? '', v => { d.nugget.reflection = v; }, {multiline: true, rows: 2})
    )
  );

  // 7. Prayer
  const petitionOpts = PETITION_ORDER.map(p => [p, PETITION_LABELS[p]]);
  stage.append(
    el('div', {class: 'maker-card', 'data-issue-target':'prayer'},
      el('div', {class: 'maker-card-head'}, el('h3', {text: 'Prayer'})),
      textField('Reading-based prayer prompt', d.prayer.readingPrompt, v => { d.prayer.readingPrompt = v; }, {multiline: true, rows: 2, placeholder: 'How can the child respond to God based on today’s passage?'}),
      selectField("Lord's Prayer petition", d.prayer.petition, petitionOpts, v => { d.prayer.petition = v; })
    )
  );

  stage.append(renderFooterNav(`day${dayNumber}`));
  return stage;
}

function renderQuiz() {
  const stage = el('div');
  stage.append(
    el('div', {class: 'maker-section-header'},
      el('h2', {text: 'Finale Quiz (10 Multiple-Choice Questions)'}),
      el('span', {class: 'maker-badge', text: '4 choices each'})
    )
  );

  // eatyourbible JSON import box
  const fileInput = el('input', {type: 'file', accept: '.json,application/json'});
  const importMsg = el('p', {class: 'small', id: 'maker-quiz-import-status', role: 'status'});
  const githubButton = el('button', {
    type: 'button',
    text: 'Import ' + (draft.id || '').toUpperCase() + ' Quiz from GitHub',
    disabled: !LESSON_ID_PATTERN.test(draft.id || '')
  });
  githubButton.addEventListener('click', async () => {
    const target = draft;
    const id = target.id;
    const snapshot = JSON.stringify(target.quiz);
    if (snapshot !== JSON.stringify(createEmptyDraft(id).quiz) &&
        !window.confirm('Replace all 10 current quiz questions, including Check Bible passages, hints and feedback?')) return;
    githubButton.disabled = true;
    fileInput.disabled = true;
    importMsg.textContent = 'Downloading quiz from GitHub...';
    try {
      const result = await fetchEatYourBibleQuiz(id);
      if (!githubButton.isConnected || draft !== target || draft.id !== id ||
          JSON.stringify(draft.quiz) !== snapshot) {
        if (githubButton.isConnected) importMsg.textContent = 'Import canceled because the lesson changed. Try again.';
        return;
      }
      draft.quiz = result.quiz;
      saveDraft();
      renderStage();
      const message = 'Imported ' + result.importedCount + ' questions from GitHub. Add any Check Bible passages below.';
      $('maker-quiz-import-status').textContent = message;
      setStatus(message);
    } catch (err) {
      if (githubButton.isConnected) importMsg.textContent = err.message;
    } finally {
      if (githubButton.isConnected) {
        githubButton.disabled = !LESSON_ID_PATTERN.test(draft.id || '');
        fileInput.disabled = false;
      }
    }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const {importedCount, warnings} = importEatYourBibleQuiz(text, draft, file.name);
      saveDraft();
      setStatus(`Imported ${importedCount} quiz question(s) from ${file.name}.`);
      importMsg.textContent = warnings.length ? warnings.join(' ') : `Imported ${importedCount} questions cleanly.`;
      renderStage();
    } catch (err) {
      importMsg.textContent = err.message;
      setStatus(`Quiz import failed: ${err.message}`);
    }
  });

  stage.append(
    el('div', {class: 'maker-quiz-import'},
      el('strong', {text: 'Import existing quiz JSON (eatyourbible)'}),
      el('p', {class: 'small', text: 'Load the quiz for this Lesson ID to pre-fill prompts, choices and answer keys, then optionally choose Check Bible passages below.'}),
      githubButton,
      el('p', {class: 'small', text: 'Or import a downloaded quiz JSON file:'}),
      fileInput,
      importMsg
    )
  );

  draft.quiz.questions.forEach((q, qi) => {
    stage.append(renderQuestionEditor(q, {
      index: qi,
      total: 10,
      isQuiz: true,
      contextSpans: null,
      onMove: () => {},
      onRemove: () => {},
      onReplace: () => {}
    }));
  });

  stage.append(renderFooterNav('quiz'));
  return stage;
}

async function runValidationCheck() {
  let prepared;
  try{prepared=prepareLessonForExport(draft)}catch(err){lastValidation={error:err.message};setStatus(err.message);if(activeSection==='export')renderStage();return null}
  const snapshot=JSON.stringify(draft),fileName=`${prepared.id || 'draft'}.json`;
  setStatus('Validating draft against shared schema and canonical BSB…');
  try {
    const res = await requestReview('validate', {lesson: prepared, fileName});
    const result = await res.json();
    if (!res.ok) throw new Error(result?.error || 'Validation service error.');
    if(snapshot!==JSON.stringify(draft)){setStatus('Draft changed during validation. Please validate again.');return null}
    lastValidation = {result, fileName, checkedAt: new Date().toLocaleTimeString()};
    const errors = (result.issues ?? []).filter(i => i.severity === 'error').length;
    setStatus(errors === 0
      ? `Preflight passed with 0 errors (${fileName}).`
      : `Preflight found ${errors} error(s) in ${fileName}.`);
  } catch (err) {
    lastValidation = {error: err.message};
    setStatus(`Validation failed: ${err.message}`);
  }
  if (activeSection === 'export') renderStage();
  return lastValidation?.result?.valid?prepared:null;
}

async function downloadDraftJson() {
  const prepared = await runValidationCheck();
  if(!prepared){setStatus('Draft not exported: resolve preflight issues or download a private backup.');return}
  const fileName = `${prepared.id || 'draft'}.json`;
  const blob = new Blob([JSON.stringify(prepared, null, 2) + '\n'], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setStatus(`Downloaded ${fileName}. Open it in Review Studio to review and approve.`);
}

function downloadBackup(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+'\n'],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=(draft.id||'draft')+'-maker-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  setStatus('Private Maker backup downloaded (may be incomplete).');
}
function openIssueSection(location) {
  activeSection = location.section;
  renderStage();
  const stage = $('maker-stage');
  const target = [...stage.querySelectorAll('[data-issue-target]')].find(node => node.dataset.issueTarget === location.target) ?? stage;
  target.tabIndex = -1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
}

function renderExport() {
  const stage = el('div');
  stage.append(
    el('div', {class: 'maker-section-header'},
      el('h2', {text: 'Validate & Export Draft'}),
      el('span', {class: 'maker-badge', text: 'editorial.status: draft'})
    ),
    el('p', {text: 'Run the same canonical BSB and JSON schema validator used by Review Studio and CI, then download your draft JSON file.'}),
    el('div', {class: 'maker-inline-actions'},
      el('button', {type: 'button', text: 'Run validation check', onclick: () => runValidationCheck()}),
      el('button', {type: 'button', class: 'secondary', text: 'Download draft JSON', onclick: () => downloadDraftJson()}),
      el('button',{type:'button',class:'secondary',text:'Download private backup',onclick:downloadBackup})
    )
  );

  if (lastValidation?.error) {
    stage.append(el('div', {class: 'issue error'}, el('strong', {text: lastValidation.error})));
  } else if (lastValidation?.result) {
    const issues = lastValidation.result.issues ?? [];
    const errors = issues.filter(i => i.severity === 'error');
    const warnings = issues.filter(i => i.severity !== 'error');

    stage.append(
      el('div', {class: 'stats'},
        el('div', {class: 'stat'}, el('span', {class: 'small', text: 'Errors'}), el('span', {class: 'stat-value', text: String(errors.length)})),
        el('div', {class: 'stat'}, el('span', {class: 'small', text: 'Warnings'}), el('span', {class: 'stat-value', text: String(warnings.length)})),
        el('div', {class: 'stat'}, el('span', {class: 'small', text: 'Checked'}), el('span', {class: 'stat-value', text: lastValidation.checkedAt}))
      )
    );

    if (!issues.length) {
      stage.append(el('p', {class: 'maker-ref-status ok', text: 'No schema or Scripture issues found. Ready to download and import into Review Studio.'}));
    } else {
      const list = el('ul', {class: 'maker-issue-list'});
      for (const issue of issues) {
        const location = makerIssueLocation(issue.path);
        list.append(
          el('li', {class: `issue${issue.severity === 'error' ? ' error' : ''}`},
            el('strong', {text: location.label}),
            el('span', {text: issue.message}),
            el('button', {type:'button', class:'secondary', text:'Open affected section', onclick:()=>openIssueSection(location)}),
            el('details', {}, el('summary',{text:'Technical details'}),
              el('code', {text: `${issue.code || 'issue'} · ${issue.path || '/'}`}))
          )
        );
      }
      stage.append(list);
    }
  } else {
    stage.append(el('p', {class: 'small', text: 'Click "Run validation check" to check every field and Scripture reference.'}));
  }

  stage.append(renderFooterNav('export'));
  return stage;
}

function renderFooterNav(currentId) {
  const idx = SECTIONS.findIndex(s => s.id === currentId);
  const prev = SECTIONS[idx - 1];
  const next = SECTIONS[idx + 1];
  return el('div', {class: 'maker-footer-nav'},
    prev
      ? el('button', {type: 'button', class: 'secondary', text: `← ${prev.label}`, onclick: () => { activeSection = prev.id; renderStage(); window.scrollTo({top: 0, behavior: 'smooth'}); }})
      : el('span'),
    next
      ? el('button', {type: 'button', text: `${next.label} →`, onclick: () => { activeSection = next.id; renderStage(); window.scrollTo({top: 0, behavior: 'smooth'}); }})
      : el('button', {type: 'button', text: 'Download draft JSON', onclick: () => downloadDraftJson()})
  );
}

function renderStage() {
  const stage = $('maker-stage');
  stage.replaceChildren();
  if (activeSection === 'overview') stage.append(renderOverview());
  else if (activeSection.startsWith('day')) stage.append(renderDay(Number(activeSection.slice(3))));
  else if (activeSection === 'quiz') stage.append(renderQuiz());
  else stage.append(renderExport());
  updateSidebarMeta();
}

function init() {
  buildNav();
  renderStage();

  $('draft-file').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const loaded = loadDraftFromJson(await file.text());
      draft = loaded;
      lastValidation = null;
      saveDraft();
      activeSection = 'overview';
      renderStage();
      setStatus(`Loaded draft ${draft.id} from ${file.name}.`);
    } catch (err) {
      setStatus(err.message);
    }
    event.target.value = '';
  });

  $('download-draft').addEventListener('click', downloadDraftJson);
  $('run-preflight').addEventListener('click', () => {
    activeSection = 'export';
    renderStage();
    runValidationCheck();
  });
  $('new-draft').addEventListener('click', () => {
    if (!confirm('Start a fresh empty draft? Any unsaved changes in browser storage will be replaced.')) return;
    draft = createEmptyDraft('ot01');
    lastValidation = null;
    saveDraft();
    activeSection = 'overview';
    renderStage();
    setStatus('Started a new empty draft.');
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}
