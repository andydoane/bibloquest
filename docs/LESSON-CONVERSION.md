# Dedicated curriculum chat — one lesson at a time

This is the repeatable workflow for a fresh chat converting an existing Bite by Bite lesson into BibloQuest data. Use it after the owner accepts the schema and prototype. During F1d the first real lesson is a test of the contract; no bulk conversion until approved.

## Start a fresh chat

Copy this prompt and replace the bracketed fields:

> I'm preparing one BibloQuest lesson for the private repository https://github.com/andydoane/bibloquest.
> 
> Read AGENTS.md, docs/PROJECT-HANDOFF.md, docs/DESIGN-BIBLE.md, docs/CONTENT-GUIDE.md, docs/LESSON-SCHEMA.md and docs/LESSON-CONVERSION.md on current main, plus schemas/lesson-v1.schema.json and examples/ot55-fixture.json. Treat the schema as the machine-readable contract; example is synthetic, not source content.
>
> Convert lesson [OT/NT number and title]. Primary source: [printed devotional attached or precise source URL]. Supplementary source: [classroom lesson attached, if available]. Use classroom Story Notes, Important Idea and question style without introducing unassigned Scripture or unsupported questions. Use its six daily readings, explanations, and questions, plus exactly ten questions from the existing matching quiz, preserving prompts, answers and distractors unless a necessary documented change is proposed for my review. Use BSB for Bible references/wording and preserve my original explanations except clearly flagged necessary adaptations. Follow the conversion procedure and return one complete lesson JSON with concise embedded editorial notes and blockers; report actual validation results in the chat. Do not change app code, schema, other lessons, or repository files unless I specifically authorize a PR. Do not claim editorial approval or invent missing source material.

The owner may provide manuscript text directly. If it conflicts with the website, report the discrepancy; the owner decides which version is authoritative. Read the current schema, not an old chat summary. If a source cannot be accessed, say exactly which and stop short of inventing material. A partial draft/review is acceptable, but not a falsely complete lesson.

## Conversion procedure

### 1. Gather sources and verify identity
- Record normalized ID, exact source title, six-day order, source URL/file and revision/snapshot identifier.
- If supplied, read the classroom lesson as a supplementary source; record classroomSource, exact Story Notes/Important Idea locations, and question style. If unavailable, do not invent it. Use short conversational prompts, purposeful humor, brief concrete questions and the author's theological emphasis. Questions must be answerable from the assigned day reading, explanation, or deliberately linked canonical BSB passage; classroom-only information is not evidence. Look For remains tied to actual assigned reading. Mark adapted-classroom origin and precise locator for borrowed items.
- Read all six days, not only excerpts. Capture original reference labels, selected verse spans including gaps, commentary blocks, original questions/activities, memory verse and any cross references.
- Fetch matching source quiz at https://github.com/andydoane/eatyourbible/blob/main/pwa/quiz/quiz_data/ID.json (replace ID with lowercase lesson ID). Verify lessonId and subject, exactly ten questions with four answers each, source revision/blob when available and valid original correctIndex. Missing or invalid bank: report, draft proposed replacement only if owner authorizes. Do not assume menu omission means missing file.
- Use the repository's [pinned BSB corpus and lookup](SCRIPTURE-LIBRARY.md); if inaccessible, preserve structured references and mark unresolved BSB checks. Read content/scripture/active.json and use loadCanonicalBsbLibrary after PR #7 acceptance; record USJ archive hash and actual checks, not presumed verification. Never use historical TSV as fallback. Verify exact excerpts against the selected USJ text. Never invent verse text or call another translation BSB.

### 2. Preserve and adapt
- Preserve each original reading reference and exact assigned verse selection. Do not import skipped verses even if classroom source includes them (OT55 Day 6 excludes 1 Samuel 17:51). The app handles visible gap markers; no added full chapter text. Translate labels to USFM spans; separate across chapters; retain partial-verse issues for review.
- Preserve the author's explanation wording, paragraph order, italic emphasis and theological connections. Inspect actual document styles (including inherited styles), not only extracted plain text; encode verified emphasis using per-block `italics` ranges per schema, omit if none, and flag inaccessible formatting rather than guessing. Do not summarize, simplify or rewrite wholesale. Where it quotes or relies on legacy translation wording, compare to official BSB and propose the smallest necessary change. Record a concise section-linked editorial note with location, original wording if permissible, proposed wording and reason. Preserve the original source separately. No silent changes; ambiguous references or rights are blockers.
- For each original question or activity, retain its intended learning objective. Record mapping to new items or explain omission. Existing drawing/writing tasks need thoughtful conversion, not arbitrary deletion.

### 3. Author the daily additions
- Day 1 one-sentence story intro. Days 2–6 one-sentence recap with exactly one blank and 3 choices; answer from previous day, easy distractors; no custom feedback required.
- One Look For per day, concise and answerable from actual day's Bible passage. Write the linked question at the same time. On Day 6 link to an actual finale quiz question.
- Days 1–5 aim for two or three short educational questions (configurable 1–5). Choose the best of the eight formats in LESSON-SCHEMA.md; read src/curriculum/question-limits.mjs for current limits. Do not assign microgames, presentations or wordHunt data. Multiple Choice phrase/one-word, True/False, Matching, Sequence, Fill in the Blank, Multiple Select, and exactly-two-category Categorization. All choices in the one-word format are single words. Use correct IDs, distinct items, correct set or category assignment and exact evidence. Carry over each printed question's verse reference (including parenthetical vs./vv. references) into checkBible.spans, using exact book/chapter and retained portions. This enables the standard Check Bible button. Do not require prompt anchors or repeat references in question wording. Additional passages permitted when source supports them; explicitly mark scripture evidence when needed. If source lacks a reference, propose a precise relevant passage from evidence when appropriate; leave empty when none is useful. Flag ambiguous references for review. Never automatically expand assigned readings. Preserve source questions and document adaptations. No timing, motor-skill scoring or game code.
- Preserve the classroom Important Idea verbatim with provenance when available; otherwise derive from the devotional and identify new wording as draft. Use it to guide daily nuggets, finale and treasure without forcing uniform applications.
- One short nugget (truth and optionally one reflection/application question). Do not force a moral lesson or speculative gospel connection; preserve the original teaching.
- One short reading-specific prayer prompt, grounded in passage or explanation. Assign one of six shared petition keys; do not invent new global prompt bank. No personal prayer records or scoring.
- Day 6 finale replaces daily microgames in v1. Use exactly ten questions from the matching existing quiz. Preserve prompts, correct answers and distractors; only propose changes for a compelling reason (BSB wording, factual error or unavailable evidence), record them for owner review. Do not add or substitute questions to force coverage of all six days. Link Day 6 Look For to an original finale item supported by Day 6 reading; if none works, flag for owner decision. Use four choices (one correct, three decoys), exact evidence and stable IDs; no custom feedback or hints required.
- Propose one distinctive biblical treasure directly related to lesson, with short meaning and reference. Check existing treasure IDs and potential duplicate objects; if catalog not available flag uniqueness review. Do not create artwork or claim asset exists. Set trail.theme to unassigned unless owner explicitly selects an existing catalog theme. No art or trail brief.

### 4. Produce one deliverable
- `content/lessons/ID.json`: valid complete JSON in current v1 contract, draft status, blockers and concise embedded `editorial.notes` (section, location, message, optional before/after, stable id, acknowledged:false). Do not mark approved.
- Do not create a separate Markdown file. Use embedded notes only for consequential source adaptations, changed quiz wording, interpretation/age concerns and genuine owner decisions. Keep technical provenance/evidence in existing structured fields; report actual checks and NOT RUN in chat, not in notes. Optional Word Helps may be proposed for unfamiliar terms; anchor exact text/offsets to selected BSB only, explain simply, and flag for owner review. Do not invent definitions or add unassigned verses.

If asked to commit, use a single focused branch/PR, preserve existing reviewed lessons and stable IDs, update living handoff as required by AGENTS.md. Do not merge or publish. Otherwise return the one lesson JSON for owner review. Never put copyrighted legacy Bible passages, personal data or credentials in public output.

## Future Review Studio
The [local editor](REVIEW-STUDIO.md) imports draft JSON with embedded editorial notes, edits day-by-day with pinned BSB and runs shared preflight. F1h will implement explicit signoff and approved export without private notes. Do not invent approval fields.

## Owner acceptance checklist
- Six days match original sequence; no missing or added verses, paragraphs or activities without documented approval.
- BSB rendering and references verified against pinned dataset, embedded quotations reviewed.
- Recaps really follow preceding day; Look For linked to correct item and reading evidence; microgames reinforce meaning.
- Every correct answer and distractor checked; finale has exactly ten original questions; any necessary adaptations explained; no mandatory all-six-day coverage.
- Nugget and prayer faithful, short and child-appropriate; treasure is a suitable reminder rather than invented biblical artifact.
- Specific editorial blockers resolved; generic signoff covered by section reviews, distribution rights and assets separate; validation actual PASS/FAIL/NOT RUN recorded. Owner alone changes status to approved. App testing and release readiness are separate.

## Scope guard
No UI implementation, narration generation, final artwork, global scoring changes, new question formats, accounts, publication or release in a conversion chat. If the contract cannot represent a genuine source exception, report it with evidence; request a focused schema change in the development chat instead of inventing fields.

F1g.5: do not invent or waive answer evidence. All conversion drafts must pass the strict validator with exact evidence contained in assigned spans. Owner-only Studio answer-support confirmation is a separate private session review of changed readings, not a conversion workaround. Use multiple exact excerpt spans where the original manuscript intentionally retains nonconsecutive portions of a verse; do not insert omission punctuation into canonical anchors.

F1h: conversion chats still produce draft JSON with embedded notes; never generate editorial.approval, approved status or owner confirmations. Owner completes review and downloads approved JSON using local Studio. Preserve the separate private working session for future revisions. No release authority inferred.

F1h.3: no scriptureLinks fields. Use checkBible.spans for original source references and exact retained text; do not reintroduce age-sensitive omissions. Explicit scripture evidence uses exact spans covered by Check Bible. Do not create generic repeated signoff blockers; use concise actionable section notes and genuinely unresolved specific blockers. The owner reviews content and approves; no release-ready claims.
