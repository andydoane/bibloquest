# Testing and acceptance

## Baseline
No test infrastructure or runtime exists yet. Add checks as code is introduced; this document is a proposed policy, not evidence of passing tests.

## Every PR
Record exact base/branch/head and relevant checks. Include scope, rationale, automated results (PASS/FAIL/NOT RUN), limitations, owner-device acceptance instructions and data-safety notes. Update handoff. Do not equate source review with execution, CI green with device verification, or owner scoped acceptance with full regression. Confirm exact-head CI after it exists. Owner merges.

## Automated targets
- Content schema, stable IDs, source references, complete six-day records, answer validity, Look For target linkage, asset existence and rights flags.
- Flow transitions, per-profile isolation, persistence/resume, idempotent completion/treasure reward, Day 6 quiz substitution, lock/replay rules.
- Injected clock tests: midnight during session, missed days, time-zone and clock shifts, concurrent/duplicate completion, restart, new profile.
- Quiz scoring and independent best accuracy; replay cannot change new-day status or duplicate treasure.
- Optional prayer records, deletion, export/import, migration and corrupt data handling. Use synthetic entries.
- Web interaction, responsive reading, keyboard/tap alternatives, reduced motion, offline boot, service worker/cache and build output.
- Native adapter/lifecycle, audio, app background/resume and interruption; native build and package validation where tooling permits.

## Manual device acceptance
Test iPhone and iPad, portrait/landscape as supported, safe areas, large text, VoiceOver, reduced motion, motor accessibility, sound/mute/Silent mode, interruptions, no network, force quit, battery loss simulation via safe restart, update/restore on disposable profiles. Test daily flow and full six-day quest without exposing development controls in release builds.

## Family beta
Observe children completing a real routine across two or more quests, independently and with parents. Evaluate understanding, ease, duration and return habit; avoid collecting unnecessary personal data. Obtain appropriate parent consent. No release without owner acceptance and rights/privacy review.
