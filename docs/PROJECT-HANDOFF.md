# BibloQuest — living project handoff

> Read this first after AGENTS.md. This is the current snapshot, not an append-only journal. Update it in every PR; historical changes live in PRs and Git history.

## CURRENT — F1b lesson contract (2026-12-07 US Eastern)
- F1a [PR #2](https://github.com/andydoane/bibloquest/pull/2) verified merged at 16442ef222b15eba7663f6e3cf63a41687aa63ca; no open PRs at initial inspection. Stable main, private repo.
- Owner wants a standardized lesson data file and dedicated-chat conversion workflow. Candidate branch docs/f1b-lesson-contract supplies [JSON Schema v1](../schemas/lesson-v1.schema.json), [field/validation guide](LESSON-SCHEMA.md), [conversion prompt and workflow](LESSON-CONVERSION.md), [six-day synthetic fixture](../examples/ot55-fixture.json) and [fixture review](../examples/ot55-fixture-review.md). Owner review/merge pending.
- Proposed one JSON per lesson, separate editorial review, BSB references into shared pinned dataset, stable question/choice IDs, compatible microgame presentations, Day 6 cumulative quiz, treasure and trail metadata. Fixture is NOT the actual OT55 curriculum, not eligible for catalog inclusion. No actual manuscript or quiz bank converted.
- Validation: final schema/fixture re-fetched, both JSON parsed; limited in-session keyword checker accepted fixture, rejected 7 structural mutations. Targeted semantic checks accepted fixture, rejected 6 cross-field mutations; example covers five question kinds and word-hunt. Not a standards-compliant maintained validator, BSB verse resolution, CI or runtime/device test. F1d implements durable validation.
- F1a findings remain in [SOURCE-AUDIT.md](SOURCE-AUDIT.md): 123 listed studies (738 days projected), 119 quiz menu IDs + 3 verified unlisted banks, ot34 expected file missing, 36 prayer prompts. Full inventory not yet checked. BSB confirmed public domain text, dataset not pinned.
- References: [design bible](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content guide](CONTENT-GUIDE.md), [decision log](DECISION-LOG.md), [testing](TESTING.md). No application code, dependencies, CI, native builds, imported curriculum or public release.

## Next authorized step
Owner reviews and merges F1b if accepted, then fetch/pull main. Next F1c: choose one real six-day lesson (David and Goliath / OT55 recommended, not yet confirmed), obtain authoritative manuscript or verify website source, pin official BSB dataset/edition/checksum, adapt existing matching quiz and prepare draft lesson JSON + editorial review using conversion guide. Resolve contract issues in focused PR if necessary. F1d executable validator; F1e owner approval. No bulk conversion before prototype acceptance.

## Open decisions / blockers
- Pin BSB dataset and verify actual verse spans/partial boundaries; review legacy quotations and wording; other asset rights remain open.
- Full manuscript/day and quiz-bank inventory, OT21 link anomaly and OT34 quiz source/replacement; launch quantity.
- Confirm prototype, audience, art, exact quiz timing/points, prayer privacy/backups, stack/minimum OS, Kids category and name clearance. Full BibloZoo reuse audit pending. Release NOT STARTED.

## Session restart
Fresh development chat: read AGENTS.md and this file on latest main, inspect open PRs and resume next authorized task. Dedicated content chat: use [LESSON-CONVERSION.md](LESSON-CONVERSION.md) prompt; read latest schema, do only assigned lesson, no changes outside authorized scope.
