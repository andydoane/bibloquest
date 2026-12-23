# BibloQuest lesson data contract — v1 candidate

F1b defines the machine-readable authoring contract in [schemas/lesson-v1.schema.json](../schemas/lesson-v1.schema.json) (JSON Schema draft 2020-12). The F1b contract was merged in PR #3. F1c.2 extends v1 before any real content exists (required Important Idea, optional classroomSource, adapted-classroom origin; synthetic fixture updated). F1d exercised it on a real OT55 draft; F1e adds maintained structural/semantic validation and the owner-confirmed exact-ten finale contract. F1h will deliberately evolve editorial signoff for Review Studio. The [complete synthetic example](../examples/ot55-fixture.json) is not imported curriculum or an approved devotional.

## Current authoring policy (D067)

Maker authors drafts; Review Studio edits them and records nine current section reviews plus explicit approval. The owner is the editorial authority. Technical validation does not decide whether an answer is supported by a particular day.

- Required playable fields remain strict, including the six days, ten four-choice finale items, stable IDs, answer mappings, selected canonical BSB ranges and exact excerpt/Word Help anchors.
- Manuscript/classroom source, origin, evidence, day sourceLocator and Look For questionId are optional legacy metadata. Do not generate them merely to satisfy validation. Look For requires only an independent observation prompt.
- Optional Check Bible spans are author-selected independently for each recap, daily question or finale question: any canonical passage, including multiple books/chapters. No button or fallback when absent/empty; no evidence seeding, clipping or reading-dependent validation. Explicit legacy links migrate without clipping.
- Browser imports may have a duplicate-download suffix; canonical exports use the internal ID and repository filenames remain strict.
- Draft notes and reviewer name are optional. Explicit approval and current section reviews, specific blocker decisions and canonical integrity checks remain mandatory; approved artifacts exclude notes and private session data. Legacy approval records retain their original hashes and metadata.

Historical milestones below describe the contract at their respective dates; D067 supersedes conflicting evidence, linking, filename and review policies.

## File boundaries

- One UTF-8 JSON file per lesson at `content/lessons/ot55.json` (example path). Source ID is stable: ot01–ot79 or nt01–nt44. File name matches ID. Preserve curriculum order; catalog/index and availability are separate, not invented by authoring chats.
- Each lesson contains six days, all lesson-specific educational text and game question data, a finale quiz, treasure metadata and trail theme. Use plain text, not HTML or executable code. Common UI, opening prayer pool, six-petition prompt library, scoring, calendar, trail interactions, profile data and asset loaders live outside lesson files.
- Scripture resides in a separate shared official BSB dataset and manifest (see [pinned Scripture library](SCRIPTURE-LIBRARY.md); exact printing/date not independently established). Lesson JSON contains exact reading references and ordered verse spans, not copied Bible text. No live network required at runtime. Do not generate Scripture from memory, change its wording or insert omitted verses.
- Private draft editorial notes live in `editorial.notes`, not a required sidecar. Keep original source locations and relevant proposed changes with the lesson; exclude private notes from eventual child runtime/export. Historical Markdown is optional archival material.
- Fixture is in examples, never in the lesson catalog or build. A source.kind of fixture must always be rejected for runtime inclusion. Draft content is not publishable.

## Top-level fields

| Field | Meaning |
|---|---|
| schemaVersion | Integer 1; incompatible contract changes need explicit migration/version decision. |
| id, title | Stable original ID; actual source title, not a newly invented title. |
| storySummary | Brief, spoiler-free story teaser for the child app's Story Summary page. Independent of the Day 1 introduction. Nonblank when supplied; optional during the transition for existing curriculum. |
| storyReference | Owner-authored plain display text for the story's primary Scripture reference (e.g. Genesis 6-7). Optional in legacy artifacts and incomplete drafts; nonblank when supplied and required for new approval. Independent of exact daily reading/Check Bible spans. Legacy display falls back to unique ordered assigned chapters. |
| source | Optional archival provenance; kind fixture remains prohibited for real content. |
| classroomSource | Optional supplementary classroom manuscript provenance; does not override source or reading spans. |
| importantIdea | Required object: text; optional archival origin and locator. Preserve classroom Important Idea verbatim when present; otherwise derive from devotional, flag new wording for review. |
| translation | BSB only. Actual edition is resolved through the shared manifest. |
| days | Exactly six ordered day records, numbered 1–6. |
| quiz | Exactly ten cumulative multiple-choice questions, each with one correct answer and three decoys, with stable IDs; optional archival provenance/evidence. |
| treasure | ID, name, description, Bible reference; optional assetId until artwork is prepared. |
| trail | Reusable catalog theme key (currently `unassigned`); stable map seed derived by app from lesson identity. |
| memoryVerse | Optional original weekly verse reference, resolved to BSB; no separate required exercise. |
| editorial | draft/approved, embedded notes and outstanding blockers. Only owner can approve. |

## Daily fields

| Field | Instruction |
|---|---|
| day, sourceLocator | Day number; optional archival source section locator. |
| intro | Day 1: short intro. Days 2–6: recap with exactly one blank, three distinct choices, correctChoiceId; custom feedback optional. Answer based on preceding day, not future content. |
| reading | sourceReference is the source's original reference label; spans is the ordered list used to render BSB. |
| lookFor | Brief purpose for reading and questionId of the corresponding daily question (Day 6: finale question). |
| explanation | Ordered text blocks, preserving author wording, order, paragraph/poetry/list structure and inline italic emphasis; substantive or translation-linked changes must be recorded for owner review. |
| challenge | Days 1–5: microgames with question objects; Day 6: finale marker, no extra daily game. |
| nugget | One concise truth and optional reflection/application question. |
| prayer | Reading-related prompt and one of six shared petition keys; proposed standard sequence praise, kingdom, obedience, needs, forgiveness, protection. |

Opening prayer, trail advancement and completion home are app-level steps, not repeated strings in every file. Lesson does not contain dates, scores, game code, timers, private prayer records or actual unlock state.

### Verse spans

Use USFM 66-book identifiers (e.g. 1SA, JHN, PSA), integer chapter, startVerse and endVerse (inclusive; within a single chapter). Expand cross-chapter references into separate spans. Preserve order, gaps and repeated readings as assigned. Example: 1 Samuel 17:1–11, 16 becomes two spans with 1–11 and 16–16. Do not sort or merge spans if that changes what the child reads. The shared [reading presentation](READING-PRESENTATION.md) inserts visual gap markers without adding verse text.

For a partial verse, optional excerpt contains exact inclusive BSB substrings from and through, both resolved against the same verse. Optional paired fromOffset/throughOffset are zero-based UTF-16 indices into the exact pinned verse, checked against the corresponding anchor strings; use them to disambiguate repeated words. Older unique anchors without offsets remain supported. Use the pinned BSB lookup to resolve both anchors and have the owner confirm any translation-dependent boundary. Explicitly omitted verse records must be surfaced for review; never insert replacement text. Missing/ambiguous anchors are blockers, not permission to render extra verses or guess. No partial selector across multiple verses. Cross-verse partial endpoints are represented by separate single-verse spans. Retain paragraph/poetry formatting from the official dataset where available. Original references must be cross-checked with resolved spans and manuscript.

### Question contract

All challenge/quiz questions require stable id, kind, prompt and format-specific answer data. Optional origin/evidence are retained for archival compatibility; no required locator, evidence day, or answer support confirmation. Feedback and hint remain optional. The owner reviews theological and factual correctness.

| kind | Answer structure |
|---|---|
| multipleChoice | Phrase answers: choices with stable id/text; correctChoiceId |
| singleWordChoice | One-word answers, same choice structure; each answer/decoy one word |
| trueFalse | correct boolean |
| matching | pairs with id, left, right |
| sequence | items with id/text in correct order |
| fillBlank | exactly one ___; choices and correctChoiceId |
| multipleSelect | items with id/text/correct boolean, multiple correct entries and at least one decoy |
| categorization | exactly two categories with id/text; items with id/text/categoryId; both categories nonempty |

Microgames are NOT question formats or assigned in lesson files. The app's future microgame registry declares compatible formats and narrower length/count constraints, plus accessible fallback. Word Hunt is one possible game for singleWordChoice; it may impose alphabetic-only restrictions beyond the general word format. No presentations or wordHunt fields. Multiple Select stores which items are correct, independent of choosing correct items or eliminating decoys. Two categories only for phone layout. `src/curriculum/question-limits.mjs` is the single editable source of provisional daily question length/count limits; shared semantic validator and Studio enforce/display them. Character counts use Unicode code points, including spaces/punctuation. One word may include internal apostrophes or hyphens; standalone whole numbers are also accepted. Spaces are not permitted. Recaps and finale are exempt from these provisional limits and retain their fixed counts. Never silently truncate or rewrite text.

Stable IDs: daily question `ot55-d04-q01`, finale `ot55-fq01`, treasure `ot55-treasure`. Choice/pair/item IDs unique within question (e.g. a, b, c). Do not renumber published IDs when reordering or editing. Quiz question IDs must differ from daily IDs. Source quiz correctIndex is zero-based and must be present and valid; convert to correctChoiceId, never default to first answer.

### Finale

Day 6 refers to the top-level quiz. Exactly ten questions: reuse the matching Eat Your Bible bank, preserving prompts, correct answers and distractors unless a compelling documented reason (BSB discrepancy, factual error, unavailable evidence) requires a proposed change for owner review. Add stable IDs. Exactly four choices per question. Do not author custom quiz hints or feedback by default. Do not add items to cover each day; coverage across all six days is not mandatory. Day 6 Look For is an independent observation prompt. Missing/invalid bank requires owner decision, not invention. No presentation/scoring/timing in quiz data. Replay uses same bank; app controls score, timer and reward policy. Day 6 replacement and exact scoring remain proposed design decisions.

## Validation layers (F1e)

1. Structural: strict JSON, schema version, allowed fields/types, six ordered days, intro/recap and challenge/finale constraints, supported question formats, BSB only. Use a standards-compliant draft 2020-12 validator.
2. Semantic: file/lesson ID match, unique IDs, correct choice references, distinct choices/pairs/items, one blank, configurable question limits and correct multiple-selection/category mappings, verse start/end validity, BSB dataset existence and exact excerpt resolution, nonblank Look For prompts, exactly ten finale items, independently resolved Check Bible passages, unique editorial note IDs and exact Word Help anchors inside assigned reading. No unverified fallback or auto-correction.
3. Editorial: source text preserved, BSB adaptations tracked, correct answers and theological implications verified, language age-appropriate, all content coherent with passage; owner approval required. Automated checks cannot guarantee this.
4. Runtime/release: approved non-fixture only, no unresolved blockers, verified rights and actual asset IDs, pinned dataset with all reading references resolved, no private source snapshots or review notes in runtime bundle. Release approval separate from content approval.

The schema alone does not enforce cross-record semantics, exact textual fidelity, verse existence or rights. Shared `src/curriculum/validate.mjs` compiles the trusted v1 schema with Ajv 2020-12 and returns path-addressed issues; it accepts injected canonical Scripture and filesystem-independent context. The CLI enforces canonical filenames; Studio accepts browser-renamed files; no separate sidecar existence check. Warnings for omitted verses require editorial review; omitted verses cannot be selected as Check Bible help. Editorial fidelity, factual correctness, provenance accuracy and asset rights remain human checks. See [testing](TESTING.md).

### Explanation emphasis (F1g.3)
Each block retains `kind` and plain `text`. Optional `italics` is an ordered, nonoverlapping array of `{start,end}` half-open UTF-16 offsets within that block's text (nonempty, in bounds, no split surrogate pair); omit if no italics. Preserve source emphasis, including inherited ODT styles; do not invent emphasis or embed HTML/Markdown delimiters. Shared `src/curriculum/explanation.mjs` validates and renders text with semantic `em` elements; future child UI must use it. Existing plain blocks remain valid. Source reference text remains provenance; generated display reference comes from spans, never parsed from the source label. Owner edits do not fabricate provenance; original imported data stays available.

### F1g.4 — editorial notes, Word Helps, art/trail separation

The authoring contract allows optional `editorial.notes` (may be empty): each note has stable id, section (overview/day1–day6/quiz/treasure), human-readable location, concise message, optional before/after, and acknowledged boolean (false in new conversions). Use only consequential changes, ambiguities and review decisions; not checksums, routine IDs or test histories. Marking a note reviewed is not signoff; related edits reset acknowledgment. Keep blockers until addressed by the owner. Eventual approved runtime export must exclude private editorial notes (F1h to implement deliberately). Old Markdown remains archival only.

Optional `days[N].reading.wordHelps` entries contain USFM book, chapter, verse, start/end half-open UTF-16 offsets into the exact full pinned BSB verse, exact selected text and short child-friendly explanation (max 600 characters). Anchors must be fully inside a single selected reading interval, including partial verses; repeated occurrences use offsets; no overlaps, skipped/omitted verses, HTML or external links. Never replace or expand Scripture. Renderer preserves selected verse text and shows accessible tap/keyboard popups. Word Helps are not required; no automatic glossary or extra definitions are injected. Future child UI reuses renderer.

Treasure no longer has artBrief; trail contains only theme, from shared catalog `src/curriculum/trails.mjs` (initially only unassigned). Artwork and trail assignments are separate release checks, not curriculum approval blockers. Existing v1 Studio sessions migrate working copies only; retired working values archived in private session, original untouched. New lesson JSON must use current contract. No additional approved export fields yet.

F1g.5: multiple contiguous forward nonoverlapping excerpt spans may refer to the same verse; each still uses exact anchors/offsets. Render as one numbered verse with inline omission ellipses, retaining original data. Strict conversion evidence rules unchanged. Studio-only draft answer-support confirmations live in the version-1 private session envelope (optional supportReviews), never as AI-authored lesson fields. F1h must resolve the approved contract and gate explicitly; no approved artifact yet.

### F1h — approved lesson contract
Draft requires editorial.notes and no approval record; approved artifact requires editorial.status approved, blockers empty, notes absent and editorial.approval with reviewer, UTC approvedAt, scriptureArchiveSha256, answerSupportQuestionIds, releaseReady:false and contentSha256. The SHA-256 covers canonical key-sorted JSON of the approved lesson excluding only contentSha256; it detects edits, not authentication. Approved answer-support IDs must match actual out-of-reading evidence and are only generated from current explicit owner confirmations after draft preflight; unresolved Scripture, other evidence errors and structural errors remain strict. No private snapshots or note text exported. The local server requires all current section reviews and explicit blocker decisions; release-only items retained in private session and releaseReady:false. Strict draft conversion remains unchanged and must never supply approval. Approved artifact validation is separate from deployment readiness.

### F1h.2 — question Scripture links
Optional scriptureLinks on any daily question, recap or finale item: ordered nonoverlapping objects with id, start/end half-open UTF-16 prompt offsets, exact text and spans (same canonical USFM range/excerpt representation as assigned readings). Max ten links/question, 20 spans and 100 verses/link. Resolve exact BSB text; no HTML, URLs or arbitrary external Bible content. A link may refer to any canonical book/passage, independent of assigned reading. It is not automatically evidence. Explicit evidence kind scriptureLink with day and linkId resolves within the same question, not a separate text copy; Look For still requires actual assigned reading evidence. Validate stale anchors, overlaps, missing targets, omitted and unresolved verses. Popups use shared selected-reading renderer; only the chosen text appears. Daily challenges can use these as learning support; availability during scored finale is an unresolved runtime policy (editor previews all links). Legacy sessions migrate working question formats and archive old presentation metadata privately; exact original remains unchanged; related approvals/reviews invalidate. New conversions never write game-specific fields.

### F1h.3 — Check Bible supersedes scriptureLinks

Replace question/recap/finale prompt-offset scriptureLinks with optional checkBible: {spans: [...]}; empty spans means no button. Spans use canonical range/excerpt schema, max 100 selected verses/spans, exact BSB validation. Other books/passages permitted. For verses included in assigned reading, popup spans must be covered by retained portions. Explicit evidence kind scripture with day and spans must be covered by the question's Check Bible spans. Assigned reading evidence and Look For rules unchanged. Migration archives old links privately, preserves exact evidence spans, and seeds absent Check Bible selections once using explicit links or safe intersection of reading evidence and assigned spans. No prompt anchors, no automatic expansion. Existing Word Helps are reused by exact verse/text offsets in previews. The ten printed OT55 daily references are preserved in fresh draft. Conversion must populate source references directly rather than require editor to highlight words. Notes acknowledged independently; section reviews still bind exact content. Approved export unchanged except new question fields; releaseReady remains false.
