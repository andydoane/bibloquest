# BibloQuest — living project handoff

> Read this first after AGENTS.md. Current snapshot, not an append-only journal.

## CURRENT — F1g Review Studio editors (2026-12-07 US Eastern)
- [PR #10](https://github.com/andydoane/bibloquest/pull/10) verified merged at 6ae7127fb4fb071b643c7e61230bbf500ef0218b; no open PRs at start. Post-merge [curriculum CI](https://github.com/andydoane/bibloquest/actions/runs/47898058213) and [Scripture CI](https://github.com/andydoane/bibloquest/actions/runs/47898058274) succeeded. Owner reported all F1f tests passed and Studio looking good. This is F1g candidate; exact-head CI and owner acceptance pending.
- D022: exactly ten original Eat Your Bible finale questions, only necessary documented changes for owner approval, no forced all-six-day coverage. OT55 retains ten original prompts, distractors and answer mappings, one proposed fq07 factual correction, Day 6 Look For fq09. No lesson or schema changes in F1g.
- [OT55 draft](../content/lessons/ot55.json) / [review](../content/reviews/ot55.md): original ODTs supplied by owner, hashes recorded, originals not committed. 50 assigned verses, 12 explanation paragraphs, classroom Important Idea verbatim, Day 6 excludes 17:51. Graphic wording in original readings flagged for owner review. Draft only.
- Canonical USJ BSB via active.json, archive SHA-256 f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f; 66 books, 31,086 nonblank verses, 16 omissions; historical TSV audit only; HAB 3:19 unnumbered metadata retained. See [audit](BSB-USJ-AUDIT.md), [Scripture](SCRIPTURE-LIBRARY.md), [reading](READING-PRESENTATION.md).
- F1e validator uses pinned Ajv, canonical BSB, path-addressed structural/semantic issues, 42 tests. F1f local Review Studio on 127.0.0.1:4173, independent original/working JSON, optional private notes, versioned browser storage and explicit backup/restore, no repository writes. F1g adds lesson details, day/quiz/reference/treasure working-copy form fields, add/remove spans and exact excerpt controls, selected-span preview via shared reader, formatted Markdown subset plus raw toggle, Advanced JSON for structure repairs (explicit apply, no autosave), stale preflight/preview invalidation. No new dependencies; same session format. New tests extend Studio suite to 19 cases; browser syntax check in CI. No local real browser test or Node suite execution in this session; verify exact-head CI. Owner smoke test in TESTING.md.
- Owner asked about GitHub Pages convenience. Current local Node server is not static-host compatible. Pages can publish publicly even from private repo; do not turn on root publishing or change visibility. Future isolated browser-side static build or local workflow is a proposed decision, not authorization. Keep private drafts/notes/session exports/audit materials out of publication. See REVIEW-STUDIO.md.
- F1a inventory: 123 listed studies, 738 projected days, 119 quiz menu IDs + 3 verified unlisted, ot34 expected file missing, 36 prayer prompts; full audit pending.
- Canonical refs: [design](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content](CONTENT-GUIDE.md), [schema](LESSON-SCHEMA.md), [conversion](LESSON-CONVERSION.md), [Scripture](SCRIPTURE-LIBRARY.md), [Review Studio](REVIEW-STUDIO.md), [decisions](DECISION-LOG.md), [testing](TESTING.md).

## Next authorized step
Check exact-head Scripture and curriculum CI both OS. Owner reviews, merges and pulls if accepted, then runs local F1g smoke test per TESTING.md (restart npm run review; backup working session). F1h: clickable preflight issue routing, section review state and invalidation, explicit signoff and approved one-file export; deliberately evolve schema. F1i: owner approves first real lesson; F2 playable child vertical slice. No bulk conversion or release.

## Open decisions / blockers
- OT55 editorial/theological/age review, proposed prose adaptations, fq07 correction and missing quiz source decisions; exact USJ printing/date, legacy quotation and asset rights; full manuscript/day/quiz audit, OT21 link anomaly, OT34 missing quiz, launch quantity.
- Hosting/access control for any future static Studio; actual browser/device/accessibility tests and native packaging; age range, art, scoring/timing, prayer privacy/backups, stack/minimum OS, Kids category, name clearance, BibloZoo reuse audit.
- Structured approval export, release/asset gating and real app tests pending. No public deployment or release.

## Session restart
Read AGENTS.md and this file on latest main, inspect open PRs and exact-head CI, resume next authorized packet. Dedicated conversion chat uses current schema, original documents, canonical BSB and conversion guide; only assigned lesson.
