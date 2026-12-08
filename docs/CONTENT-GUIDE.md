# Curriculum and content authoring guide

## Source materials
- Author's original Bite by Bite devotionals: https://www.eatyourbible.com/devotionals
- Prayer guide: https://andydoane.github.io/eatyourbible/pwa/prayer/ (source repository andydoane/eatyourbible, pwa/prayer/index.html).
- Quiz: https://andydoane.github.io/eatyourbible/pwa/quiz/ (pwa/quiz/index.html).
[F1a source audit](SOURCE-AUDIT.md) verifies 123 listed studies (79 OT, 44 NT), with 738 days projected pending full manuscript checks. Quiz registry has 119 IDs, three additional unlisted banks verified, one expected file missing; prayer guide has 36 petition prompts. Preserve original explanations, paragraph structure and inline italic emphasis, and source reference; do not silently rewrite.

## Source hierarchy (confirmed)
Use the owner-provided printed devotional as authority for six-day readings, explanation, original comprehension questions, and memory verse reference. If a classroom lesson is also provided, use it as supplementary authority for teaching voice, Story Notes, Important Idea, question ideas and gospel emphasis; never use classroom-only details to expand daily readings. Existing matching online quiz supplies exactly ten finale questions; preserve prompts, correct answers and distractors, check against assigned readings/explanations and BSB, and document only necessary proposed changes for owner review. Do not add questions for day coverage. Missing/invalid banks require owner decision. Resolve conflicts with owner, not by silently combining sources. For OT55, the devotional has Day 6 1 Samuel 17:48–50, 52–53; the classroom text includes verse 51, which must not be inserted. Preserve the classroom Important Idea when available, with precise source location. Author a draft from devotional when classroom source is absent; label provenance. No original ODTs committed in this PR.

## Scripture translation (confirmed)
Use the Berean Standard Bible (BSB), selected by owner on 2026-12-06. The [official terms](https://berean.bible/terms.htm) dedicate the text to the public domain as of April 30, 2023; attribution is appreciated but not required. Use the [pinned shared BSB snapshot](SCRIPTURE-LIBRARY.md), with source URL, exact checksum and attribution; after PR #7 owner merge use active.json and the USJ-derived verse index, not the historical TSV. Exact printing/date not independently established. Generate ordered verse spans from original references (including gaps, repeats, cross-book and partial references). Do not import NIrV/ESV Scripture text as BSB. Compare all wording-dependent explanations, embedded quotations, questions, prayers and memory verses to BSB; flag adaptations for owner review. Separate asset rights still require verification. See [source audit](SOURCE-AUDIT.md).

## Lesson contract (v1 candidate)
The machine-readable [schema](../schemas/lesson-v1.schema.json), [field/validation guide](LESSON-SCHEMA.md), [conversion chat instructions](LESSON-CONVERSION.md) and [synthetic example](../examples/ot55-fixture.json) are the authoritative merged F1b contract. The following is a high-level summary; follow the exact schema when authoring. One JSON per lesson plus separate editorial review; BSB passages resolved from shared official dataset. First real OT55 draft exists; F1e adds maintained structural/semantic validation. Editorial approval and runtime remain pending. Review Studio is planned; see [editorial workflow](REVIEW-STUDIO.md).

## Quest record (overview)
Stable quest ID, sequence/order, title, required Important Idea with provenance, primary source citation/version, optional classroom source, passage range, six day records, quiz bank, treasure (ID/name/art brief/reference/theological takeaway), trail theme (app derives seed), and editorial status with separate review/rights provenance.

## Day record
- Day number and original reading reference (ordered verse spans), original explanation and reviewed adaptation/provenance if needed; BSB edition/attribution are shared dataset metadata.
- Day 1 one-sentence story intro; Days 2–6 one-sentence recap of prior reading with blank, 3 choices, correct answer and feedback.
- Look For prompt and stable target question ID. Answer must be found in the actual passage, not only explanation.
- Question items: prompt, answer choices/pairs/order/word, correct answer(s), evidence/reference, explanation, compatible microgame presentations. Day 6 target is in finale quiz. For word search require substantive question first.
- Today's Nugget: concise truth grounded in passage, optional meditation/application question.
- Reading-related prayer prompt and shared Lord's Prayer petition key. Opening prayer pool independent of story.
- Treasure art brief and optional asset ID at quest level. Narration and other asset mappings are future contract decisions.
- Editorial approval status; provenance for original vs newly adapted content.

## Editorial standards
Owner has final theological authority. Avoid moralizing every story; consider context, God's character, gospel, faith, worship, repentance and obedience as appropriate. Avoid unsupported typology or invented historical details. Use age-appropriate language, one clear correct answer, plausible but fair distractors (humorous easy recap choices are fine), supportive feedback. Keep prayer private and optional. No automated generation is approved until reviewed.

## Workflow
1. Inventory and import from authoritative original, preserve provenance and exact text.
2. Draft recap/Look For/game items/nugget/prayer/quiz/treasure mapping.
3. Validate structure, references, IDs, answers, Look For linkage and asset existence.
4. Human theological and editorial review; record revisions and approval.
5. Preview all six days, including finale and replay, with isolated test profile.
6. Approve rights and artwork before inclusion in distribution build.

## Prototype
David and Goliath (OT55) is the first prototype, with both ODTs supplied by the owner in chat. Do not create bulk content until one quest has passed schema and experience review. Establish content authoring tools only when needed.

F1g.4: optional Bible Word Helps explain unfamiliar terms without altering Scripture. Embed only concise actionable conversion notes in lesson editorial.notes; separate Markdown no longer required. Owner creates artwork; no art/trail briefs. Trail environment chosen from shared catalog, unassigned valid during curriculum review.

F1h.2: Eight independent question formats; no game assignments in curriculum. Use current question-limits.mjs and exact answer structure. Two categories only, multiple select includes correct items and decoys. Optional inline BSB Scripture links can point outside assigned reading; explicitly linked evidence is allowed, never automatically expand assigned reading or Look For. Owner may switch format, edit question/evidence, add/remove/reorder daily questions. Recap and finale fixed counts remain. Daily questions should be educationally purposeful, not fit a particular microgame.

F1h.3: Preserve printed question verse references in question-level checkBible.spans, not prompt text anchors. Standard Check Bible supports learning; selected partial verses and matching Word Helps honored. Notes remain acknowledged while ordinary content edits reopen section reviews. Separate release rights/artwork from educational approval.
