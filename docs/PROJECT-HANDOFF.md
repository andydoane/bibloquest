# BibloQuest — living project handoff

> Read this first after AGENTS.md. Current snapshot, not an append-only journal.

## CURRENT — F1c.3 USJ candidate audit (2026-12-07 US Eastern)
- [PR #5](https://github.com/andydoane/bibloquest/pull/5) verified merged at 9973047e53cd884fa435be238eaf5337d6598efc; no open PRs at start. Candidate branch feat/f1c3-usj-audit. Draft audit PR requires owner local generation/comparison and review before merge.
- Owner supplied bsb_usj (1).zip; actual archive parsed with Node 22: 66 books, 31,086 nonblank numbered verse records, 16 gaps exactly matching TSV blank rows, 1,189 chapters, USJ 3.0. Archive SHA-256 f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f. 2,272,559 bytes compressed. Per-book normalized text fingerprints: 2 matched (RUT, 3JN), 64 differ; e.g. em-dash spacing in GEN 1:5. No full per-verse comparison yet. Do not assert wording equivalence or adopt edition before report.
- Added candidate `src/scripture/usj.mjs`, `scripts/audit-bsb-usj.mjs`, `tests/usj.test.mjs` and [audit instructions](BSB-USJ-AUDIT.md). Parser retains paragraphs, poetry, numbered Psalm titles, inline markers and excludes publisher metadata/notes. Standard Node runner passed 4/4 tests and actual archive --inspect passed 66 books; Git blob hashes match locally tested copies. Full --write and direct TSV comparison, actual browser/CI/device and structured reader activation NOT RUN. ZIP/candidate JSON not yet committed (attachment sandbox cannot transfer large data directly into private connector).
- Current authoritative TSV remains unchanged, SHA-256 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96, 66 books, 31,102 numbered rows, 16 blank. [Reading contract](READING-PRESENTATION.md) superscript, visible standalone spaced dots for intentional gaps, no skipped verse text in output; plain-text renderer remains active. Future structured reader must clip excerpt segment text, not leak unassigned material.
- OT55 printed devotional (New HTEYB OT 55.odt) and classroom lesson (OT 55 Lesson (David and Goliath)(1).odt) provided in conversation; not committed or converted. Printed devotional authoritative, classroom supplementary; Day 6 excludes 1 Samuel 17:51. v1 importantIdea required, classroomSource optional. Fixture only, no production lessons.
- F1a 123 listed studies, 738 projected days; 119 quiz menu IDs + 3 verified unlisted, ot34 expected file missing, 36 prayer prompts. Full audit pending. [Source audit](SOURCE-AUDIT.md).
- Canonical references: [design](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content guide](CONTENT-GUIDE.md), [schema](LESSON-SCHEMA.md), [conversion](LESSON-CONVERSION.md), [Review Studio](REVIEW-STUDIO.md), [decision log](DECISION-LOG.md), [testing](TESTING.md).

## Next authorized step
Owner fetches/checkout feat/f1c3-usj-audit, runs `node scripts/audit-bsb-usj.mjs "$HOME/Downloads/bsb_usj (1).zip" --write` (adjust path) from repo root, commits/pushes generated content/scripture/usj-candidate directory to same branch. Do NOT merge before full comparison is reviewed. See audit document. Agent reviews exact report and candidate hashes, owner chooses canonical edition, then structured runtime integration with tests. F1d real OT55 conversion after Scripture selection; F1e shared validator; F1f–h Review Studio; F1i first approval; F2 child vertical slice. No bulk conversion/release.

## Open decisions / blockers
- Local candidate generation, direct verse-by-verse report, printing/wording decisions, structured reader/lookup activation, actual excerpt and device checks; legacy quotation and asset rights. Full manuscript/day/quiz audit, OT21 link anomaly, OT34 source/replacement, launch quantity.
- Age range, art, scoring/timing, prayer privacy/backups, app stack/minimum OS, Kids category, name clearance, BibloZoo reuse audit.
- Structured approval export, maintained validator, runtime asset packaging and CI pending. No public deployment or release.

## Session restart
Read AGENTS.md and this file on latest main and inspect open PRs (F1c.3 draft contains latest audit until merged). Dedicated curriculum chat uses latest conversion guide, schema, original documents and approved BSB; only assigned lesson.
