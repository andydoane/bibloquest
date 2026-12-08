# Testing and acceptance

## Baseline
Scripture Node tests and initial GitHub Actions workflow in PR #7: .github/workflows/scripture.yml runs historical TSV verification, reproducible USJ archive/66-book/comparison verification and 22 Node test cases on ubuntu-latest and windows-latest. Trigger pull_request, main push, workflow_dispatch; read-only contents permission; no deployment. Check exact head on PR Checks tab before merging; no runtime app yet. F1e adds curriculum validation CI on Linux and Windows.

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

## Curriculum validation (F1e)
Use Node 22 and npm from the repository root. `npm ci --ignore-scripts` installs the lock-pinned development-only Ajv 8.20.0 and its four transitive dependencies. The dependency is justified by standards-compliant draft 2020-12 checking instead of a custom partial schema interpreter; MIT/BSD-3-Clause licenses, no runtime service, no browser app dependency yet. `npm run validate:curriculum` validates every JSON file in content/lessons and the explicitly identified synthetic fixture against the canonical BSB loader; `npm run test:curriculum` runs 42 positive/negative Node tests. CI runs both. Warnings do not equal approval; errors fail the CLI. Review-file checks use a confined relative path and actual file existence. No full source-text or theological verification, approval, release/asset audit or browser tests are implied by green CI. Runtime release gate remains F1h/later; authoring validation accepts drafts and explicit fixture only.

## Review Studio foundation (F1f)

`npm run test:review` checks session import/export, independent original/working copies, invalid and oversized imports, approved import rejection, notes context, reset, storage recovery, actual loopback HTTP routes and shared canonical BSB validation. It runs in existing curriculum CI on Windows/Linux. These are Node tests, not browser automation. Owner desktop smoke test (disposable working session):

1. Pull branch, run npm ci --ignore-scripts and npm run review in the repo root. Open http://127.0.0.1:4173/review.html (not the HTML file directly).
2. Import content/lessons/ot55.json. Expect six days, ten finale questions, Important Idea, David's Sling and blockers. Run validation; without notes expect review.unchecked warning, no errors. Attach content/reviews/ot55.md and run again; expect no structural/semantic issues, still draft.
3. Download working session; refresh; confirm restored overview/notes and stale validation cleared. Restore the downloaded session and confirm replacement when prompted. Try importing a deliberately invalid JSON file; current session should remain. Cancel replacing a valid lesson; no change. Download original, confirm reset only affects working copy, notes retained. No repository change or approval.
4. Check keyboard focus, zoom and narrow layout on the desktop browsers you use; record browser/OS and issues. Stop server with Ctrl+C. Keep private session downloads separate from repository and use a disposable browser profile if testing corrupt storage. Actual browser/device acceptance is not established by CI.

## Review Studio editor (F1g)

Run npm run test:review (19 Node cases, including real HTTP integration, immutable editing/session round-trip, canonical selected-span/partial preview and safe formatted notes). CI also syntax-checks the browser entry point. Node DOM stubs verify Markdown tag construction, not visual rendering or browser behavior.

Owner smoke test after pulling the PR: stop the old server, npm run review, open the same address. Back up the existing workspace. Check formatted OT55 notes (headings, table, lists, bold), toggle raw and back. Edit Day 1 Look For or explanation in a disposable copy; navigate away and back, refresh and confirm saved changes. Open Day 6 Bible Reading and preview assigned spans: expect verses 48–50 then a gap then 52–53, never 51. Check superscripts and formatting. Add a span and undo it by removing that span; validate and confirm invalid evidence is caught when appropriate. Edit a finale question and select its original correct choice; verify ten items remain. Check Advanced JSON only with a backup; un-applied text is not saved. Download session, restore, and use restore original to discard test edits (notes remain). Re-run preflight. Verify keyboard focus/zoom and layout; report any actual browser issues. No approval, release or device acceptance inferred.

## Compact editor (F1g.2)

New Node regressions cover correct-first visual ordering without ID changes, repeated words, span splitting, word-hunt sync, exactly four finale answers and optional custom feedback/hints. Browser smoke: restart local server, restore previous working session, open Day 1 and Day 6; check automatic formatted reading and skipped verse gap. Open Edit reading selection, Choose words in a verse, select a repeated word occurrence and apply; confirm selected reading only and neighboring spans unchanged; restore original on a disposable copy. Check compact recap/matching/true-false/finale fields, edits survive refresh, technical details collapsed and preflight catches evidence mismatch. Verify exactly ten finale items with four answers, no visible custom hints/feedback; use fixture for sequence/word-hunt if desired (fixture cannot pass real preflight). Backup then restore original after test edits. No real-browser automation or approval implied by CI.

## F1g.3 explanation and reading refinements

Node regressions: real OT55 Day 1 and Day 6 preview through HTTP, invalid span 2 diagnostic, generated references, reading-only restore, immutable top-level edits, italic range validity and DOM-model round-trip (seven paragraphs, nonparagraph kinds, malicious markup ignored). Actual browser rendering, keyboard shortcuts, formatting selection, paste/undo/redo are owner smoke tests, not established by Node stubs. Back up working session before test, restart npm run review, check Day 1 shows 1–11, gap, 16; if not, note exact error and inspect/restore imported reading only. Check Day 6 explanation in one box, select text, italic toolbar and Ctrl+I, undo/redo, plain text paste, paragraph breaks; refresh and verify emphasis/edits persist. Edit Important Idea and treasure name at top, leave fields, verify saved and stable treasure ID. Run preflight, restore disposable edits if desired. Verify no source text or other reading changes. No approval or deployment.

## F1g.4 embedded notes and Word Helps

Current CI validates lesson files without sidecar context. Older F1f/F1g smoke steps mentioning missing-sidecar warnings are superseded. Node regressions cover legacy session migration, source-matched note merge, persistent acknowledgment/invalidation, exact Word Help offsets and assigned-span containment, overlap, safe accessible renderer, and catalog/schema match. Browser smoke: back up current session, restart npm run review; check existing edits survive migration, open Older sessions and optional files → Bring editorial notes from updated lesson JSON, select current content/lessons/ot55.json (not a whole lesson replacement); check Day 4/6 and quiz note locations, acknowledge, refresh, edit related field and verify acknowledgment resets. Run preflight with no Markdown attachment, expect zero issues for unchanged valid draft. Highlight 'six cubits and a span' in Day 1 verse 4 or use word picker, add short explanation, click underlined phrase, close/Escape, edit explanation, refresh and remove. Check partial/skipped verse boundaries and validate. Treasure has no art brief; trail dropdown only Not assigned yet. Download session backup. Actual browser keyboard/touch/popups still need owner testing; no approval implied.

## F1g.5 reading and answer-support checks

New Node regressions: actual OT55 17:46 prefix and retained final sentence, inline punctuation rules, single number for multiple portions, no omitted text leakage, Word Help anchor stability, strict conversion vs Studio pending/confirmed reviews, stale confirmation invalidation and private session round-trip. Existing HTTP integration covers both answer-support states. Owner smoke: backup working session; restart npm run review; open existing Day 5 partial reading; verify 'strike you down...' before verse 47. Add/remove a span and verify controls stay expanded and new span focused; choose another portion of verse 46 and retain its final sentence if desired (omit the intervening graphic text). Run preflight and verify the two affected questions appear with actual answers and reading links, not technical red evidence errors. Confirm only if supported by current reading/explanation, otherwise edit; check refresh persists confirmation, change related reading/question and re-run to see review requested again. Check Day 6 whole verse gap unchanged. Browser/scroll/focus/visual selection not covered by Node DOM stubs; no approval or release implied.
