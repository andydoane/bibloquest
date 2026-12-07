# BibloQuest — living project handoff

> Read this first after AGENTS.md. This is the current snapshot, not an append-only journal. Update it in every PR; historical changes live in PRs and Git history.

## CURRENT — F1c local BSB library and Review Studio plan (2026-12-07 US Eastern)
- F1b [PR #3](https://github.com/andydoane/bibloquest/pull/3) verified merged at a4444961c7a4f2f14f4b048343e886766855f536; no open PRs at start. Stable main, private repo.
- Owner approved local BSB library and Review Studio roadmap. Candidate branch feat/f1c-bsb-library adds [corpus and manifest](../content/scripture/bsb/manifest.json), [shared lookup](../src/scripture/bsb.mjs), verification/test files, [Scripture documentation](SCRIPTURE-LIBRARY.md) and [Review Studio plan](REVIEW-STUDIO.md). Owner review/merge pending.
- Exact Worksheet Studio pinned publisher text snapshot (Git blob 26b94b86c0a6f32b23f32de945aef5c457ac2cef), 4,331,393 bytes, SHA-256 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96. 66 books, 31,102 numbered rows, 16 omitted. 18 ordered parts (connector size limit); all re-fetched and matched source. Not a fresh publisher download; precise printing/date unverified. Plain text lacks structured poetry/paragraphs; future richer-format comparison separate.
- F1c verification: independent in-session SHA-256 matched original checksum; actual lookup module and all six checked-in test bodies passed in an in-session JS harness against byte-equivalent source (6/6). Standard Node commands, CI, browser/iOS build NOT RUN. Owner can run `node scripts/verify-bsb.mjs` and `node --test tests/bsb.test.mjs` after pulling, no dependencies needed. No child app, Review Studio implementation, or curriculum import.
- F1b merged [lesson schema](LESSON-SCHEMA.md), [conversion guide](LESSON-CONVERSION.md), synthetic fixture only; not production. F1a [audit](SOURCE-AUDIT.md): 123 listed studies, 738 projected days, 119 quiz menu IDs + 3 verified unlisted banks, ot34 expected file missing, 36 prayer prompts. Full manuscript and bank verification pending.
- Canonical references: [design bible](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content guide](CONTENT-GUIDE.md), [decision log](DECISION-LOG.md), [testing](TESTING.md).

## Next authorized step
Owner reviews and merges F1c if accepted, fetch/pull main, optionally runs two Node checks above and reports actual results. Revised F1d: choose first real six-day lesson (David and Goliath / OT55 recommended, not yet explicitly confirmed), obtain authoritative original and matching quiz, use pinned BSB and conversion guide to produce draft JSON plus review. F1e shared validator; F1f–h local Review Studio, editing and signoff/export; F1i owner editorial acceptance; F2 child vertical slice. No bulk conversion or release yet.

## Open decisions / blockers
- Verify actual lesson references, partial/omitted verses, translation-linked explanations, legacy quotations and other asset rights. Exact publisher printing/date and USJ/USFM text-equivalence/formatting comparison pending.
- Full curriculum and quiz audit, OT21 link anomaly, OT34 source/replacement; launch quantity. Confirm prototype, age range, art, scoring/timing, prayer privacy/backups, stack and minimum OS, Kids category and name clearance. Full BibloZoo reuse audit pending.
- Structured approval export and schema evolution, maintained validator, runtime asset packaging, CI and device tests pending. No public deployment, signing or App Store release authorized.

## Session restart
Fresh development chat: read AGENTS.md and this file on latest main, inspect open PRs and resume next authorized packet. Dedicated content chat: follow [LESSON-CONVERSION.md](LESSON-CONVERSION.md), current schema and pinned BSB, do only assigned lesson.
