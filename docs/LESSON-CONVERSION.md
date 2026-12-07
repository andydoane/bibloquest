# Dedicated curriculum chat — one lesson at a time

This is the repeatable workflow for a fresh chat converting an existing Bite by Bite lesson into BibloQuest data. Use it after the owner accepts the schema and prototype. During F1d the first real lesson is a test of the contract; no bulk conversion until approved.

## Start a fresh chat

Copy this prompt and replace the bracketed fields:

> I'm preparing one BibloQuest lesson for the private repository https://github.com/andydoane/bibloquest.
> 
> Read AGENTS.md, docs/PROJECT-HANDOFF.md, docs/DESIGN-BIBLE.md, docs/CONTENT-GUIDE.md, docs/LESSON-SCHEMA.md and docs/LESSON-CONVERSION.md on current main, plus schemas/lesson-v1.schema.json and examples/ot55-fixture.json. Treat the schema as the machine-readable contract; example is synthetic, not source content.
>
> Convert lesson [OT/NT number and title]. Primary source: [printed devotional attached or precise source URL]. Supplementary source: [classroom lesson attached, if available]. Use classroom Story Notes, Important Idea and question style without introducing unassigned Scripture or unsupported questions. Use its six daily readings, explanations, and questions, plus exactly ten questions from the existing matching quiz, preserving prompts, answers and distractors unless a necessary documented change is proposed for my review. Use BSB for Bible references/wording and preserve my original explanations except clearly flagged necessary adaptations. Follow the conversion procedure and return the complete lesson JSON and a separate editorial review Markdown file, with any blockers and validation results. Do not change app code, schema, other lessons, or repository files unless I specifically authorize a PR. Do not claim editorial approval or invent missing source material.

The owner may provide manuscript text directly. If it conflicts with the website, report the discrepancy; the owner decides which version is authoritative. Read the current schema, not an old chat summary. If a source cannot be accessed, say exactly which and stop short of inventing material. A partial draft/review is acceptable, but not a falsely complete lesson.

## Conversion procedure

### 1. Gather sources and verify identity
- Record normalized ID, exact source title, six-day order, source URL/file and revision/snapshot identifier.
- If supplied, read the classroom lesson as a supplementary source; record classroomSource, exact Story Notes/Important Idea locations, and question style. If unavailable, do not invent it. Use short conversational prompts, purposeful humor, brief concrete questions and the author's theological emphasis. Questions must be answerable from the assigned day reading or explanation; classroom-only information is not evidence. Mark adapted-classroom origin and precise locator for borrowed items.
- Read all six days, not only excerpts. Capture original reference labels, selected verse spans including gaps, commentary blocks, original questions/activities, memory verse and any cross references.
- Fetch matching source quiz at https://github.com/andydoane/eatyourbible/blob/main/pwa/quiz/quiz_data/ID.json (replace ID with lowercase lesson ID). Verify lessonId and subject, exactly ten questions with four answers each, source revision/blob when available and valid original correctIndex. Missing or invalid bank: report, draft proposed replacement only if owner authorizes. Do not assume menu omission means missing file.
- Use the repository's [pinned BSB corpus and lookup](SCRIPTURE-LIBRARY.md); if inaccessible, preserve structured references and mark unresolved BSB checks. Read content/scripture/active.json and use loadCanonicalBsbLibrary after PR #7 acceptance; record USJ archive hash and actual checks, not presumed verification. Never use historical TSV as fallback. Verify exact excerpts against the selected USJ text. Never invent verse text or call another translation BSB.

### 2. Preserve and adapt
- Preserve each original reading reference and exact assigned verse selection. Do not import skipped verses even if classroom source includes them (OT55 Day 6 excludes 1 Samuel 17:51). The app handles visible gap markers; no added full chapter text. Translate labels to USFM spans; separate across chapters; retain partial-verse issues for review.
- Preserve the author's explanation wording, paragraph order, italic emphasis and theological connections. Inspect actual document styles (including inherited styles), not only extracted plain text; encode verified emphasis using per-block `italics` ranges per schema, omit if none, and flag inaccessible formatting rather than guessing. Do not summarize, simplify or rewrite wholesale. Where it quotes or relies on legacy translation wording, compare to official BSB and propose the smallest necessary change. Record location, original wording if permissible in private review, proposed wording, reason and evidence. Preserve the original source separately. No silent changes; ambiguous references or rights are blockers.
- For each original question or activity, retain its intended learning objective. Record mapping to new items or explain omission. Existing drawing/writing tasks need thoughtful conversion, not arbitrary deletion.

### 3. Author the daily additions
- Day 1 one-sentence story intro. Days 2–6 one-sentence recap with exactly one blank and 3 choices; answer from previous day, easy distractors; no custom feedback required.
- One Look For per day, concise and answerable from actual day's Bible passage. Write the linked question at the same time. On Day 6 link to an actual finale quiz question.
- Days 1–5 aim for two or three short educational microgames from original questions, with a range of compatible interactions. Do not choose games for entertainment alone. Use correct ID and exact source evidence. Standard correction/retry is app behavior; custom feedback/hint optional. Word-hunt requires first answering a question whose answer is the searched word. No timing, motor-skill scoring or game code.
- Preserve the classroom Important Idea verbatim with provenance when available; otherwise derive from the devotional and identify new wording as draft. Use it to guide daily nuggets, finale and treasure without forcing uniform applications.
- One short nugget (truth and optionally one reflection/application question). Do not force a moral lesson or speculative gospel connection; preserve the original teaching.
- One short reading-specific prayer prompt, grounded in passage or explanation. Assign one of six shared petition keys; do not invent new global prompt bank. No personal prayer records or scoring.
- Day 6 finale replaces daily microgames in v1. Use exactly ten questions from the matching existing quiz. Preserve prompts, correct answers and distractors; only propose changes for a compelling reason (BSB wording, factual error or unavailable evidence), record them for owner review. Do not add or substitute questions to force coverage of all six days. Link Day 6 Look For to an original finale item supported by Day 6 reading; if none works, flag for owner decision. Use four choices (one correct, three decoys), exact evidence and stable IDs; no custom feedback or hints required.
- Propose one distinctive biblical treasure directly related to lesson, with short meaning, reference and consistent art brief. Check existing treasure IDs and potential duplicate objects; if catalog not available flag uniqueness review. Do not create artwork or claim asset exists. Suggest trail theme/brief only.

### 4. Produce two deliverables
- `content/lessons/ID.json`: valid JSON, all fields specified in v1 schema, status draft, reviewFile path and blockers. Return a complete file rather than fragments. Do not mark approved.
- `content/reviews/ID.md`: concise private editorial review, with source inventory and version (both documents if provided), Important Idea and classroom-derived mappings, per-day source reference/BSB mapping, original question-to-game mapping, adaptation log, quiz source/count/changes and day coverage, Look For target IDs/evidence, treasure rationale/duplicate risk, unresolved questions, rights/asset status, structural/semantic validation results, and owner approval pending. Record exact checks performed and NOT RUN; don't claim validation merely because JSON parses.

If asked to commit, use a single focused branch/PR, preserve existing reviewed lessons and stable IDs, update living handoff as required by AGENTS.md. Do not merge or publish. Otherwise return both files for owner review. Never put copyrighted legacy Bible passages, personal data or credentials in public output.

## Future Review Studio
The [planned local editor](REVIEW-STUDIO.md) will import draft JSON and optional review notes, edit day-by-day with the pinned BSB, run shared preflight, and export an approved file after explicit owner signoff. Until F1h updates the contract, continue delivering the current JSON and private review sidecar. Do not invent approval fields.

## Owner acceptance checklist
- Six days match original sequence; no missing or added verses, paragraphs or activities without documented approval.
- BSB rendering and references verified against pinned dataset, embedded quotations reviewed.
- Recaps really follow preceding day; Look For linked to correct item and reading evidence; microgames reinforce meaning.
- Every correct answer and distractor checked; finale has exactly ten original questions; any necessary adaptations explained; no mandatory all-six-day coverage.
- Nugget and prayer faithful, short and child-appropriate; treasure is a suitable reminder rather than invented biblical artifact.
- All blockers resolved or explicitly deferred outside release; validation actual PASS/FAIL/NOT RUN recorded. Owner alone changes status to approved. App testing and release readiness are separate.

## Scope guard
No UI implementation, narration generation, final artwork, global scoring changes, new lesson types, accounts, publication or release in a conversion chat. If the contract cannot represent a genuine source exception, report it with evidence; request a focused schema change in the development chat instead of inventing fields.
