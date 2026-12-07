# BibloQuest — living project handoff

> Read this first after AGENTS.md. Current snapshot, not an append-only journal.

## CURRENT — F1e shared curriculum validator (2026-12-07 US Eastern)
- [PR #8](https://github.com/andydoane/bibloquest/pull/8) merged at `c5e77f1dcf3cb966e4ec1e69674af1125a4707a6`; no open PRs at start; [main Scripture CI](https://github.com/andydoane/bibloquest/actions/runs/47890249057) succeeded. This branch is F1e candidate, owner review/merge pending.
- Owner confirmed exactly ten final quiz questions, faithful reuse of matching Eat Your Bible bank, only compelling justified changes documented for approval, no forced all-six-day coverage. D022. OT55 draft retains original ten prompts, distractors and answer mappings; fq07 factual correction only, restores fq08/fq09 wording, removes fq11–13 supplements. Day 6 Look For remains fq09. Day 3 reinforced by daily challenge; original Day 6 devotional questions remain in review notes and teaching, not extra finale items. Fixture now ten synthetic questions. Schema requires exactly ten; no runtime or editorial approval.
- [OT55 draft](../content/lessons/ot55.json) / [review](../content/reviews/ot55.md): original ODTs owner-supplied, source hashes recorded and rechecked, raw ODTs not committed; 50 assigned verse occurrences, 12 explanation paragraphs, Important Idea verbatim. Day 6 excludes 17:51; explicit wording in 17:46 etc flagged for editorial review. Original reading spans and prose unchanged by F1e.
- Canonical structured BSB via active.json: USJ archive SHA-256 f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f, 66 books, 31,086 nonblank verses, 16 omissions; historical TSV audit only; HAB 3:19 unnumbered metadata preserved in archive. Prior PR #7 Linux/Windows Scripture CI green; see [audit](BSB-USJ-AUDIT.md), [Scripture](SCRIPTURE-LIBRARY.md), [reading](READING-PRESENTATION.md).
- F1e shared `src/curriculum/validate.mjs`: trusted draft 2020-12 schema (Ajv 8.20.0 pinned development dependency), path-addressed semantic issues, actual BSB projection, exact excerpt containment, IDs, answers, evidence, Look For, sidecar context; authoring-only, not release approval. CLI `npm run validate:curriculum`, 42 tests `npm run test:curriculum`, new Linux/Windows curriculum CI; existing Scripture CI unchanged. Lock entries drawn from existing npm lock metadata; npm install in session failed EAI_AGAIN, so exact-head CI must verify installation and execution. Source bank re-fetched and exact original ten prompts/indices checked; no local standard Node suite, browser or device test claims.
- F1a inventory: 123 listed studies, 738 projected days, 119 quiz menu IDs + 3 verified unlisted, ot34 expected file missing, 36 prayer prompts; full audit pending.
- Canonical refs: [design](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content](CONTENT-GUIDE.md), [schema](LESSON-SCHEMA.md), [conversion](LESSON-CONVERSION.md), [Scripture](SCRIPTURE-LIBRARY.md), [Review Studio](REVIEW-STUDIO.md), [decisions](DECISION-LOG.md), [testing](TESTING.md).

## Next authorized step
Owner checks exact-head Scripture and curriculum CI (both OS), reviews scope, merges and pulls main if accepted. F1f: local Review Studio shell, draft import and working-session export; reuse shared validator and canonical BSB, no direct publishing. F1g editors, F1h preflight/signoff/approved export, F1i owner approval of first lesson, F2 playable child vertical slice. No bulk conversion or release.

## Open decisions / blockers
- OT55 editorial/theological/age review, proposed prose adaptations, fq07 correction and any missing quiz source decisions; exact USJ printing/date, legacy quotation and asset rights; full manuscript/day/quiz audit, OT21 link anomaly, OT34 missing quiz, launch quantity.
- Real browser/device/accessibility checks and native packaging; age range, art, scoring/timing, prayer privacy/backups, stack/minimum OS, Kids category, name clearance, BibloZoo reuse audit.
- Structured approval export, release/asset gating, and real app tests pending. No public deployment or release.

## Session restart
Read AGENTS.md and this file on latest main, inspect open PRs and exact-head CI, resume next authorized packet. Dedicated conversion chat uses current schema, original documents, canonical BSB and conversion guide; only assigned lesson.
