# BibloQuest — living project handoff

> Read this first after AGENTS.md. Current snapshot, not an append-only journal.

## CURRENT — F1c.2 reading contract and curriculum sources (2026-12-07 US Eastern)
- [PR #4](https://github.com/andydoane/bibloquest/pull/4) verified merged at 9e893e55d229d1c0c764b95b7437e3e876382c3d; no open PRs at start. Candidate branch feat/f1c2-reading-contract, owner review pending.
- Owner supplied OT55 printed devotional (New HTEYB OT 55.odt) and classroom lesson (OT 55 Lesson (David and Goliath)(1).odt) in conversation; not committed or converted yet. Printed devotional authoritative for assigned six days/explanations, classroom supplementary for style, Story Notes, Important Idea and questions. Day 6 excludes 1 Samuel 17:51 despite classroom source including it. Source files must be supplied again if not available in fresh chat. Updated schema v1 before real content: required importantIdea, optional classroomSource, adapted-classroom provenance; synthetic fixture updated, no production lessons.
- Owner requires small, lighter superscript verse numbers and separate . . . . line for deliberately skipped verses. Added shared reading model/DOM renderer/CSS with explicit gaps, separate omitted records, preserved order and no unassigned verse text in reading output. No actual app screen yet. See [reading contract](READING-PRESENTATION.md).
- Official BSB USJ URL https://bereanbible.com/bsb_usj.zip listed as current third printing at https://berean.bible/downloads.htm; archive download failed in environment. No USJ corpus imported, compared or verified. Current verified TSV stays unchanged (66 books, 31,102 rows, 16 omitted; SHA-256 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96). See [Scripture library](SCRIPTURE-LIBRARY.md).
- Validation: six actual checked-in reading test bodies passed in in-session JS harness with synthetic index and DOM double. Schema/fixture JSON edited and parsed; no standards-compliant validation or real browser/device execution. Node tests not run. No dependencies, build, CI or actual lesson import.
- F1a catalog: 123 studies, 738 projected days; 119 quiz menu IDs plus 3 verified unlisted, ot34 expected file missing; 36 prayer prompts. Full audit pending. See [source audit](SOURCE-AUDIT.md).
- Canonical references: [design](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content guide](CONTENT-GUIDE.md), [schema](LESSON-SCHEMA.md), [conversion](LESSON-CONVERSION.md), [Review Studio](REVIEW-STUDIO.md), [decision log](DECISION-LOG.md), [testing](TESTING.md).

## Next authorized step
Owner review/merge this candidate and pull. Optional local checks: node scripts/verify-bsb.mjs; node --test tests/bsb.test.mjs tests/reading.test.mjs. Owner downloads official USJ ZIP and attaches unchanged archive (no manual conversion). F1c.3 inspect actual data, compare every verse with pinned TSV, report differences, preserve formatting and exact curated spans; owner accepts canonical edition before F1d real OT55 conversion. Then F1e validator; F1f–h Review Studio; F1i first approval; F2 child vertical slice. No bulk conversion or release yet.

## Open decisions / blockers
- Actual USJ archive, printing/wording comparison, importer and structured paragraph/poetry reader; real passage/excerpt checks and legacy quote/asset rights. Full manuscript/day/quiz audit, OT21 link anomaly, OT34 quiz source/replacement, launch quantity.
- Confirm age range, art, scoring/timing, prayer privacy/backups, app stack/minimum OS, Kids category, name clearance; full BibloZoo reuse audit.
- Structured approval export, maintained validator, real browser/device tests, runtime asset packaging and CI pending. No public deployment or release.

## Session restart
Read AGENTS.md and this file on latest main, inspect open PRs, resume next authorized packet. Dedicated curriculum chat uses latest conversion guide and schema, original documents and pinned BSB; only assigned lesson.
