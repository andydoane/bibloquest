# Technical architecture

## Confirmed direction
Shared web implementation + Capacitor; iOS first, Android and web later. Stable main with focused feature branches. Native testing early, not a late migration. Keep curriculum separate from runtime. No app framework installed yet. F1e introduces one development dependency, Ajv 2020-12, for shared schema validation; lockfile pins transitive dependencies. F1c introduces dependency-free shared JavaScript Scripture lookup and Node verification/tests.

## Proposed stack (review before initialization)
TypeScript, HTML/CSS, Vite, minimal dependencies; CSS/SVG/Canvas for gestures and art; Vitest for logic, Playwright for browser flows, GitHub Actions for checks; Capacitor native wrappers. Consider IndexedDB behind persistence interface and native-backed persistence based on actual platform tests. Do not assume WebView storage is immune to eviction. Decide minimum OS and package versions with current requirements. Do not copy entire BibloZoo app.

## Boundaries
- Content catalog/schema and validator: immutable stable IDs, versioned content; source attribution and asset manifest. F1b merged contract: [lesson contract](LESSON-SCHEMA.md), one JSON per lesson, private editorial review sidecar, shared official BSB dataset and pinned manifest, no Bible text duplicated in lesson JSON. Common prayer pools, scoring, game renderers and calendar remain application/shared data responsibilities.
- Quest flow: finite state machine (start/resume, eight steps, complete, next-day availability); day 6 substitutes cumulative quiz. Completion is transactional/idempotent, independent of animation.
- Calendar service: injectable clock, local date semantics, tested midnight/timezone changes. Persist daily completion and in-progress state per profile. No missed-day backlog; no server just to prevent clock manipulation. Resolve travel/clock edge policy before production.
- Microgame engine: separate educational question data and interaction renderer, compatible types, common accessible fallback, untimed daily flow. Corrective feedback; no scoring based on prayer or motor dexterity.
- Trail engine: stable quest seed/layout, segment state, gesture/tap alternative. Trail interaction must not cause loss of progress.
- Quiz and treasure service: cumulative quiz, exactly-once reward, replay unlocked completed stories only, accuracy and points separately; no data loss on app termination during reward reveal.
- Profiles/persistence: versioned data, isolation, migration, recovery, export/import with explicit consent. Sensitive prayer data isolated; determine encryption, backup inclusion and parent access before implementation. No sensitive fixture/log data.
- Platform adapter: web/native lifecycle, safe areas, audio, notifications, storage, accessibility; local bundled content with optional future updates. Offline start/resume. Service worker only where appropriate; avoid stale native bundles.

## Scripture and review tooling
The [Scripture library](SCRIPTURE-LIBRARY.md) selects the pinned USJ-derived BSB corpus via active.json (PR #7 owner merge); historical Worksheet Studio TSV retained only for audit, not runtime. Shared USFM span lookup, paragraph/poetry runs and explicit omitted records. Both child reader and [Review Studio](REVIEW-STUDIO.md) use the same corpus and shared curriculum validator (F1e; runtime integration later). F1f provides separate local review.html entry point, served by a loopback-only Node HTTP server using the shared validator; plain HTML/CSS/ES modules, no additional dependency or child stack decision. Only allowlisted Studio assets are served; private notes remain browser-local, and the validator writes no files. A versioned browser-local working session with explicit backups is separate from lesson data and approval. Exclude editor, private source/review sessions and drafts from child bundle. Review Studio import/export, owner signoff and publication are separate actions. No publisher fetch at runtime; future packaging must verify corpus before bundling.

Both interfaces use the same [reading presentation contract](READING-PRESENTATION.md) and selected-span projection; no hidden full-chapter content. Superscript verse numbers, visible gap markers, separate omitted-number records. USJ selection and full comparison documented in the audit; CI verifies generated data on Windows and Linux. Package only canonical derived books and required manifests; omit original ZIP, TSV and comparison. F1g integrates the shared renderer through an explicit selected-span preview endpoint and working-copy editor; formatted notes remain inert DOM text. No child runtime/build yet. GitHub Pages is not enabled by this work; a future static build would need an explicit privacy allowlist and browser-side validator.

## BibloZoo reuse audit
Reference https://github.com/andydoane/biblozoo/tree/ios-prep (owner project). Inspect module boundaries, tests, licenses and dependencies before reuse. Candidate areas: build, Capacitor configuration, audio/silent mode/interruptions, safe areas, profiles, backup, privacy and PWA cache. Adapt narrowly; do not import memorization game state or platform assumptions. No audit yet beyond README and handoff.

## Security and release
Private repository, no secrets or production prayer entries, no tracking/ads/accounts as proposed baseline. Check Kids category requirements, parental gates, third-party SDK privacy, required-reason APIs and licenses before distribution. Build only generated artifacts from validated source. Owner controls release.
