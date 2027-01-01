# Testing and acceptance

## Owner-editable artwork policy

Owner-editable artwork: the owner may replace, optimize or resize existing images without updating hashes or exact pixel dimensions. Keep filenames, formats, required SVG IDs, proportions and alignment compatible with runtime use. Agents must not alter supplied artwork without owner authorization. The legacy `docs/prototype-assets.sha256` file is a path inventory; its hashes are historical provenance, not validation requirements. New artwork still requires registration where applicable. Scripture and curriculum integrity checks remain unchanged.


## Current-state validation reference

Use this section for routine development validation.
PROJECT-MAP.md identifies task-specific source files and tests.

The historical records below preserve earlier acceptance
requirements, test results and development milestones.
They do not establish current CI or deployment status.

### Select validation according to impact

| Scope | Typical validation |
| --- | --- |
| Localized visual adjustment | Relevant targeted tests and owner-device checks |
| Shared UI change | Preview regression tests and representative screen checks |
| Activity mechanics | Activity-specific tests, host integration and Playground checks |
| Progression or persistence | Journey, App Testing and preview regression tests |
| Curriculum or Scripture | Relevant validation and canonical content checks |
| Runtime registration or build | Integration tests, site tests and static build |
| Foundational architecture | Coordinated targeted, regression, restoration and device acceptance |

These are investigation starting points, not fixed test matrices.
Expand validation when actual dependencies require it.

### Development commands

Run commands from the repository root.

| Purpose | Command |
| --- | --- |
| Targeted trail tests | node --test tests/trail.test.mjs |
| Targeted progression tests | node --test tests/journey.test.mjs |
| Targeted QA isolation tests | node --test tests/app-testing.test.mjs |
| Child application regression | npm run test:preview |
| Curriculum validation | npm run validate:curriculum |
| Curriculum tests | npm run test:curriculum |
| Review Studio tests | npm run test:review |
| Static site tests | npm run test:site |
| Static child application build | npm run build:preview |
| Complete workspace build | npm run build:site |
| Artwork integrity | node scripts/verify-prototype-assets.mjs |
| BSB integrity | node scripts/verify-bsb.mjs |
| USJ archive verification | node scripts/audit-bsb-usj.mjs content/scripture/usj-candidate/source.zip --verify |
| Local Child Preview | npm run preview |
| Local Review Studio | npm run review |

Use other targeted test files identified by PROJECT-MAP.md.

The package configuration does not currently define a generic
npm test command.

When dependencies need installation, use the repository lockfile
and the established CI installation command:

    npm ci --ignore-scripts --no-audit --no-fund

Report dependency or environment failures accurately.
Do not describe blocked tests as passing.

### Developer testing environments

| Environment | Appropriate use |
| --- | --- |
| Visual Preview | Screen appearance, text fitting and responsive layout |
| Developer Playground | Individual games, effects and activity mechanics |
| Developer test clock | Day-specific guided behavior using temporary state |
| Trail Designer | Phone/tablet coordinate calibration and export |
| Actual App Testing | Persistent isolated six-day acceptance and restoration |
| Normal application | Real calendar behavior and actual child experience |
| Review Studio | Curriculum editing, validation and approval |

Actual App Testing uses app.html?testing=1.

Guided Preview shares normal journey storage on the same browser
origin. Do not assume every developer environment is isolated.

### Owner-device acceptance

Choose relevant checks for the affected behavior:

- Phone and tablet layout, including long text.
- Touch targets, keyboard interaction and accessibility.
- Animation and reduced-motion behavior.
- Modal pause, resume and navigation cleanup.
- Refresh and interrupted-activity restoration.
- Calendar restrictions and QA isolation.
- Duplicate completion and reward prevention.

Use Actual App Testing for complete accelerated devotional
acceptance without skipping required activities.

Use the normal application for real local-calendar checks.

Consult PROJECT-HANDOFF.md for outstanding acceptance work.

### Evidence and deployment

Distinguish:

- Static source inspection.
- Executed local tests and builds.
- GitHub Actions results.
- Successful deployment.
- Owner-device acceptance.
- Explicit release authorization.

Record exact commands, results and limitations.

The Pages workflow performs its own validation and build.
A successful local test does not establish successful CI,
deployment or owner acceptance.

Documentation-only changes normally require document review
and git diff --check rather than application regression tests.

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

## F1h acceptance

Node regressions: Day 5 misordered portions, grouped moves/insertion, exact multi-portion replacement, intentional sequence transition, section review persistence/invalidation, blocker decisions, server approval gate, approved digest/answer-support validation and private-data exclusion. Run existing Scripture, curriculum and Studio suites on both OS in CI. Browser: back up session, restart npm run review; move verse 46 suffix above 47, open grouped retained portions, remove/add portions, insert/move a span, check intended order and preview. Review notes and mark each of nine sections, inspect progress, edit one day and confirm review resets; run preflight and resolve answer-support issues; review every outstanding blocker, deferring only release-only issues. Enter name and explicitly approve, download ID.json, check private notes/snapshots absent and releaseReady false. Keep session backup; edits invalidate download; reapprove after changes. Do not overwrite repo draft until owner sends final approved lesson. Real browser tests not run by connector; no release or deployment.

## F1h.2 acceptance

CI validates updated OT55/fixture and all eight formats, limits, mapping/decoy constraints, link anchors/targets/explicit evidence, Look For containment, migration and exact prompt renderer. Browser: backup old session; pull/restart; verify edited questions/readings/notes preserved; switch Day 1 matching to chosen format, fill fields, test character counters/preflight, add/move/delete questions, reassign Look For if needed. Try multiple select with correct/decoy mix and exactly two categories; check one-word choices and limits. Highlight 'verse 4' in first question, add a Scripture link and select 1SA17:4; tap preview, close, edit/re-anchor, add another link in a different book and choose exact partial text. Verify no assigned reading expansion; explicitly set linked evidence if appropriate. Check related review invalidation and final approve/export. No actual child microgames, scored-finale policy or real browser acceptance yet.

## F1h.3 acceptance

Regression: acknowledgment persistence with section invalidation; exact 7/9 completion tasks; no repeated generic signoff; specific blocker still gates; source references all ten daily OT55 questions, migration of outside-book links and exact evidence, partial Day 5 retained spans, explicit empty selection and popup validation; question wording does not affect passage. Existing server approval tests remain. Browser: back up session, pull/restart npm run review; verify notes stay acknowledged after editing, now beside section review; inspect each migrated Check Bible passage, especially Day 5, use preview and Word Helps; edit/add/remove references and verify other-book/partial selections; confirm two Day 1 answers and Day 3 Q2; review missing/changed sections and any stale evidence; click exact outstanding tasks; enter name and Approve & download; keep private session. Browser interactions/download not tested by connector; no lesson approval or release.

## F2a visual preview acceptance

Run `npm ci`, `node scripts/verify-prototype-assets.mjs`, `npm run test:preview`, `npm run preview` (127.0.0.1:4174). Exact approved bytes, validator, reading selection, layout tokens, and read-only HTTP allowlist checked by Node tests; existing curriculum/Scripture/Studio regressions run in CI. Open preview; select phone and iPad, then each screen and six days. Hide/show tools, change progress, checklist and vault states, theme, reading size; scroll Bible/Think and confirm header fixed and fade clears, tap both Day 1 Word Helps, inspect Day 5 partial omissions and Day 6 skipped verse, open Check Bible and instruction modal, close and verify scroll position. Compare against mockups; test small phone and iPad portrait proportions, check title banner wrapping and all text readable, check trail alignment and chest for each variant. Actual browser rendering and device acceptance not covered by Node tests. Challenge is a static visual, not answer evaluation; preview doesn't save real progress. No audio, gems, native build or release.

## F2a.2 polish acceptance

On branch, run `npm run test:preview`, existing curriculum/Scripture/Studio tests and `node scripts/verify-prototype-assets.mjs` in CI. Preview regressions additionally verify theme wordmark/completion color mapping, all six prayer petition keys and text, phone coordinate preservation and smaller tablet overlays. Shared renderer defaults unchanged for Studio; child opts into wrap-capable inline keyboard-operable Word Helps. JavaScript syntax and Node tests do not prove visual fit.

Owner: restart `npm run preview`, reload browser, check yellow and charcoal backgrounds on reading/challenge/trail, welcome stays blue; checklist/Think/Bible Bite/treasure banners single line where possible, long phone references wrap and tablet expands; Bible/Think spacing and fixed header; tap and keyboard-activate a Word Help that wraps, close and verify reading position. Get Ready order and icon, both Prayer sections on all six days, Continue anchored at bottom for short text and at end for scrolling text. Check Bible charcoal pill with theme-colored popup; default challenge instruction red retained. Compare both trail maps (phone coordinates unchanged, tablet moved upward and smaller; check numeric centering and group spacing); vault cards consistent spacing and unclipped treasure, detail off-white square, hidden scrollbars with scroll still working. No visual browser execution by connector; report owner results before further polish. No progress persistence, games, scoring or new assets in this packet.

## F2a.3 follow-up acceptance
Run npm run test:preview and node scripts/verify-prototype-assets.mjs. Verify all 28 assets, theme colors and static export contents/relative paths. In phone/iPad preview inspect Look For and long references for seamless caps and padding; top fade appears after scrolling and disappears at top; Story Intro vs Last Time and Look For separated; Continue dimensions consistent on Think/Bite/Trail; Check Bible no border; owner artwork fits controls and checklist overlays align; treasure frame contains full art; Prayer first prompt has no duplicate banner. Trail positions unchanged. Owner can run npm run build:preview and manually publish only generated files per PUBLIC-PREVIEW.md; test real Safari, Window layout, text size, scrolling and modal. No browser or real-device test by connector.

## F2a.4 Pages workspace
`npm run test:site` runs static export boundary checks, compiled schema and shared semantic validation parity against Node for valid/invalid/tampered lessons, selected Scripture reading parity, approval refusal and identical valid approval export, UTF-8 SHA-256 compatibility, and asserts browser transport fetches only static canonical Scripture. `npm run build:site` generates static files. CI checks both OSes; main deployment builds only after validation and tests. Node module tests are not real Safari execution. Owner sets Pages source GitHub Actions; verify build/deploy success, load both pages under /bibloquest/, use an exported disposable session in hosted Studio, check selected verses, preflight and approval/download, and compare device layout. Existing local commands remain tested. No production release.

## F2b guided journey
`npm run test:preview` includes pure journey state tests (order, pending checkoff/reload, duplicate prevention, substeps, calendar boundaries, missed days, review eligibility, six-day completion, instruction opt-out, invalid storage); existing HTTP/static export and site tests retained. Node tests do not exercise browser event/animation/storage integration. Owner: open Guided Journey on hosted workspace or select Guided journey (saved) in preview; begin Day 1, dismiss popup, finish Get Ready, tap only pending checkbox; verify check + particles and automatic Bible transition. Close/reopen before checkoff and midway through Bible, return via Story Title. Finish Think/Bite before single checkoff. Navigate Back, revisit completed reading, verify Challenge non-tappable and future activities locked. Test placeholder Challenge and Trail, map then final checkoff; See You Tomorrow blocks another day. Use Guided journey (test clock) to advance dates, test missed days and all six days; reset test journey only, verify saved guided unaffected; test reopening and reduced motion. Check first-story instruction menu preference after six test days. No actual score, reward or game functionality yet. Use one tab at a time; storage per origin/device. Compare visual mode and shared controls against prior mockups. Mobile Safari validation pending; no production release.

## F2c question engine and guided refinements

`npm run test:preview` adds pure engine regressions for recap and all eight formats, correct/incorrect answers, stable order, resume, invalid state, approved projection and module serving. Owner: in hosted Guided Journey test clock, verify checklist remains stationary during wiggle/particles; completed labels review without underline/arrow, Challenge still not replayable. On iPhone open instruction/Word Help/Check Bible popups: no clipped automatic ring; desktop keyboard Tab still visibly focuses actions. Advance to day 2, answer recap wrong then right, check filled blank and Continue gate; reload before/after correct, verify order/state, revisit without answering again. Play daily challenges including multi-select and True/False (True left); use Check Bible and return without losing selections; reload before/after correct answer and Continue. Verify old guided progress survives; test reset does not affect saved journey. Day 6 and trail remain placeholders. Browser/device tests and exact-head CI pending.

## F2c.2 shared UI acceptance
Run npm run test:preview, node scripts/verify-prototype-assets.mjs, npm run test:site and existing curriculum/Scripture/Review Studio suites. New regressions for mandatory daily Look For with instructions off, child reference merging/gaps/reorder and actual OT55 references, shared action colors, checklist states, bounded fitting and Look For module/asset serving. Owner iPhone: tap wrapping Word Help, dismiss, verify no blue outline, scroll unchanged; desktop keyboard focus restored visibly. Compare all checklist boxes on phone/tablet, future rows faded, current highlighted, celebrate without shifting. Change Aa on Bible/Think; Get Ready/Prayer/Bite remain large independently with menu; all six Bite lengths fit/readable, long fallback scroll and resize. Recap buttons equal longest width and no decorative red/green borders. Get Ready has prayer+intro/recap only; Bible popup uses magnifier and daily prompt, manual Look For via Aa, review no auto popup. On first Challenge instructions only nav/blob behind; dismissal reveals questions; Check Bible yellow on charcoal and charcoal elsewhere, same slot as Continue, absent if no help; final Continue directly to pending checklist. Resume old saved fully acknowledged challenge safely. Day 5 header 41–47 with exact omitted text and Day 6 gap unchanged. Verify new art, exact-head CI and Pages on merge. Browser/device not executed by connector.

## F2c.3 answer feedback and popup navigation
Owner confirms all F2c.2 iPhone checklist items passed. Run npm run test:preview, node scripts/verify-prototype-assets.mjs and npm run test:site; new regression checks exact feedback asset names, duration/particle count/reduced-motion policy, and local/static PNG serving. Owner device checks: day-one Begin with Prayer and circular story artwork above intro only, days 2–6 recap unchanged. In Day 1 Challenge open Check Bible, scroll to cubits, tap Word Help; one overlay, Back to Reading restores scroll, Close returns to unchanged question; repeat with another word and regular Bible Word Help. Keyboard Escape returns to reading before closing; Tab remains inside modal. On recap and Challenge answer wrong/right: icon pop/shake/out with particles behind and no layout shift/dim/visible text, wrong retry after animation, correct Continue after animation, rapid taps cannot submit twice, reload/resume solved result without repeated animation. Multiple select submit and final Continue direct checklist; check checklist particles still intact. Test reduced-motion static feedback, screen-reader announcement, phone/tablet viewport. Connector did not run browser/device/full Node suite; exact-head CI pending.

## F2c.4 microgames acceptance
`npm run test:preview` now includes registry, separate-lane physics, host lifecycle/duplicate/stale callback tests, question presets/effect names, and explicit local/static module serving. Owner: Visual preview → Screen → Developer Playground. Microgames: select Food Slice, actual Day 1/3/4 False questions and labeled True fixture, restart; check taps, split/slash, large centered feedback, no penalty when missed, retry, Continue, still food, reduced motion, phone/iPad. Switch Standard answers then Food Slice, restart/leave repeatedly, no ghost animation or stale state. Question Area: short/medium/long and compact/standard/expanded, check no clipping or overlap, scroll long fallback. Visual Effects: try named effects and correct/incorrect demos. Guided test clock: standard and Food Slice share card/action/feedback; initial game instruction hides play, menu/Check Bible/internal Word Help freeze motion and resume same positions; background/foreground, back, reload after correct, no duplicate progress, final Continue pending checklist. Get Ready feedback remains anchored; checklist effect still intact. Verify saved journey untouched by Playground. Full Node suite/CI and real browser/device testing pending; no native/audio claims.

## F2c.5 microgame shell and slicing polish
Owner reports PR #30 tested without bugs. Seven microgame framework test bodies passed in import-stripped V8 harness (not full Node suite); new regressions: alternating lanes and offscreen flight endpoints, independent split trajectories, persist-before-reaction, feedback deferred while blocked, duplicate/stale reaction and teardown suppression. Owner: Playground wordmark Dev Playground, actual-style counter, game default and all question presets. Compare guided and playground game area. In moving mode watch TRUE then FALSE enter and leave actual bottom behind floating buttons; no emojis or miss penalty. Tap each pill near apex/on descent: two matching opaque halves rotate/fall entirely offscreen, slash brief, no thumbs overlay until both gone; wrong restarts, correct Continue. Check i popup How to Play/Stationary answers, motion pauses and resumes, both still choices accessible above controls, system reduced motion honored. During reaction background/foreground, menu/back/resize/reload: no stuck or duplicated progress, no ghost effects. Check standard fallback remains reserved, Check Bible/Word Help and Get Ready/checklist unchanged. Full Node suite/exact-head CI and browser/device acceptance pending.

## F2d.1 Footsteps and trail map
New test:preview coverage for alternating/no-op taps, exact fifty cap, host pause/teardown and idempotent continue, normalized dots, saved step progress and old map compatibility, module/static assets. Six journey and three trail test bodies executed in lightweight V8 harness; full Node suite and actual device acceptance pending. Owner: verify centered Check Bible/Continue and padded right info. Visual preview → Developer Playground → Trail Activities: test rapid L/R, wrong tap unchanged, scenery/footprints move only on valid steps, fixed background and no obvious tile seams, progress bar, starting 45/49, destination arrival and celebration, continue. Test info single walking button, reduced motion, keyboard and leaving/reopening. Trail Designer: choose phone/iPad and segment, add dots in order, undo, clear/reset, preview, export JSON (clipboard or selectable text); inspect dot paths and export refinements. Guided test clock: complete prayer, walk 50, exit/reopen midwalk, map animation once, prior dots remain, Continue then check off Trail, day unlock unchanged; review map no replay. Day 6 reaches chest without award yet. Check older saved map and completed days. No claim of Safari/iPad acceptance until owner tests.

## F2d.2 Footsteps polish
Seven journey and five trail test bodies passed in lightweight V8 harness (12 total, fake clock supplied for timed cases; not full Node suite). Owner device: choose R first and L first on fresh walks; subsequent wrong-side press no advancement; rapid alternating press on touch-down not release, no double count, hold button without selection/callout or repeat, keyboard activation/arrow keys still work. Single unlettered round button stays left and leaves center clear. Instruction popup before walking in guided and Playground, timer not started before first step; modal/hidden time excluded and saved resume preserves first side/count/elapsed. Finish full 50 and compare time pill (two decimals, below checkmark) to an independent stopwatch; no increase during celebration, no jump of checkmark. Seeded partial Playground or older saved partial runs show Time unavailable. No score gate; continue/checkoff/calendar unaffected. Check Scripture text remains selectable and developer coordinate export editable/selectable, game text not selectable. Exact-head CI and real Safari/device tests pending.

## F2d.3 finale candidate
Five finale and seven journey test bodies passed in import-stripped V8 assertion harness (clock tests use fake monotonic time/interval); runtime syntax compilation, seven PNG byte hashes checked. Added Node tests for max/zero, timeout bonus, shuffle, duplicate selection/ack, pause, saved validation, day-six gate and allowlisted export. Full Node and real browser pending. Owner: Visual preview > Developer Playground > Finale Quiz; verify first Bible tutorial, fixed colored cards/text fit, 30s countdown, pause in Bible/Word Help/menu/background, wrong earns 0, correct after zero earns 100, correct at 5s elapsed earns approx 350, continue; compare points and accuracy independently. Quiz Eliminations select each variant and correct slot, choose correct/wrong, verify exactly three wrong cards removed and survivor holds, replay, rotation/resizing/exit and reduced motion. Quiz Results select 0,5,8,10 and check totals/stars. Guided test clock Day 6: resume mid-question or after selection, no repeat award, finish all ten then results Continue -> Challenge checkoff -> Prayer; no unlock schedule change. Verify daily Challenge remains unchanged, no duplicate treasure award or Vault replay yet.

## F2d.4 finale polish
Twelve finale test bodies passed in lightweight import-stripped V8 harness (fake monotonic clock and mock animation context; not Node/browser): original scoring/resume tests, exact 60%/25% thresholds, phone/tablet hand tip and wrist geometry, bomb contact, mirrored sword geometry, staggered overlapping five-card completion, hand retreat, sword contact and bomb impact ordering. Runtime syntax checked. Owner device: Playground Finale Quiz: tutorial shows only blob background/header, no question/cards or duplicate Bible icon; Got it flies to header; all five cards pop top-to-bottom with overlap; same cascade after Continue; timer begins only after last settles, pauses in menus, correct numbers charcoal and Incorrect! red plus charcoal message. Countdown color thresholds 18s and 7.5s (no scoring changes). Quiz Eliminations: all three variants with each correct slot, both sides and bottom hand contact, no floating wrist on tablet; bomb accelerates without pause, explodes at nose/card midpoint; sword stops/rotates/splits/recovers and exits same side; opaque halves fall completely; survivor pop and fade before feedback. Check quick/reduced motion, exit during entrance/elimination, hidden/resume, orientation changes, no duplicate score, correct Day 6 checkoff. Actual Safari/iPhone/iPad and exact-head CI pending.

## F2d.5 finale finishing polish
Fifteen finale test bodies passed via import-stripped V8 assertion harness with fake clock and mock animation context (not full Node/browser). Added cases for each correct slot and lowest wrong hand target, same terminal bomb speed and distance-based time across targets/viewport heights, mirrored sword edge alignment and reveal timing/count at 0/8/10 correct; existing contact/scoring/resume tests retained. Syntax compiled changed runtime modules. Owner: Finale Quiz timer hides immediately after selection and remains hidden through elimination, feedback and summary, restores next question; Quiz Eliminations test all four correct slots for Hand Grab (bottom 4 except if correct 4 then 3), raised sword stops at right/left card edge, compare bomb travel to top/bottom answers; Quiz Results 0/5/8/10: blank number values, three gray stars, accuracy then points then earned stars and Continue; no reflow, quick/reduced-motion immediate, modal/hidden and exit during reveal, resumed completed guided summary static, unchanged score. Full Node/exact-head CI and real device tests pending.

## F2d.6 treasure discovery
Local Node: `node --test tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs` (50 passed), `node scripts/verify-prototype-assets.mjs` (55 exact hashes passed), `node --check src/child/preview.mjs` and `node --check src/child/treasure/view.mjs` (passed). New tests cover day-six-only key collection, no early/duplicate awards, legacy completed days, persisted award/resume, zero-score entitlement, exact alignment and horizontal insertion at four sizes, mock WAAPI save-before-motion/pause/teardown/reduced motion, and local/static allowlists. Full `npm run test:preview`, curriculum/review/site/Scripture suites and builds not run locally: workspace lacks full canonical Scripture and offline npm ci cannot install uncached require-from-string; local Chromium executable missing. Exact-head CI and real device acceptance pending.

Owner: Visual preview → Developer Playground → Treasure Discovery; tap key, verify it wiggles in lower third, smooth rightward sweep, settles horizontally at lock height, slides left under top mask, clean poof/particles, floating David's Sling on white squircle with rays and correct text, Continue restarts demo. Check phone/iPad, orientation, reduced motion, keyboard and menu pause, rapid taps, leaving during motion. Trail Activities → start 49 steps → Destination Final key: finish one step, tap key at goal, discovery opens directly; regular checkmark unchanged. Guided test clock day six: finish first five days, final quiz (including zero score), prayer, walk, tap key; Trail complete, no extra map/checklist; exit/reopen before unlock; tap and exit/reload during motion, resume prize without duplicate, Continue Quest Complete and View Treasure Vault; review day-six map via checklist and verify no another award. Older completed progress offered chest, legacy pending map continues normally. Playground restart/test reset never affect saved journey. No actual mobile/Safari acceptance claimed.

## F2d.7 guided starting-day selection
Local Node: `node --test tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs` (53 passed). Three new tests cover every selected day 1–6, clean state and normal availability/instruction, prior dates across month/year/leap/DST boundaries, validation, and seeded Day 6 full normal state transitions through final key and one-time award/restart. Changed module syntax and diff checks passed. Full suites/build and browser/device integration not run locally (partial checkout, unavailable dependencies/browser); CI pending.

Owner: open Guided Journey, show Preview tools if hidden, choose Guided journey (test clock), choose Day 6 under Start test on day and tap Start selected day. Dismiss the usual Get Ready instruction; perform Day 6 recap, Bible, Think/Bible Bite, quiz, prayer, Footsteps, key and chest through Quest Complete. Back to Story shows five earlier days complete initially; no earned treasure before unlock. Select another day or retry Day 6 using the button; changing selection alone must not reset. Try Reset test journey, then confirm in Guided journey (saved) that existing real saved progress and treasure state did not change. Test control absent in saved and visual modes; simulated date continues to govern next day on days 1–5. Test is in-memory only, not reload persistence. No change to actual reward or animation.


## F2d.8 — treasure detail and quiz replay
Local: `node --test tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs` (56 passed). New tests cover original score, independent maxima from different attempts, saved round-trip, worse/duplicate/invalid/partial replay, locked entitlement, legacy no score vs actual zero, invalid records, original state invariance, static shared score panel and earned stars. Syntax checks for changed runtime modules passed. Full validated preview/build/device tests pending exact-head CI; local snapshot lacks canonical Scriptures/dependencies and a working Chromium binary. No claim of mobile verification.

Owner: Guided test clock Day 6 → finish normal quest including chest unlock → Quest Complete → View Treasure Vault → tap David's Sling. Confirm purple header, approved description, white squircle, gold Play the Quiz and Best Score reflects original finale and stars. Play the Quiz; same ten questions, fresh answer locations, Bible available every question (last question can open the story readings); pause while Bible/menu open. Continue through results, Back to Treasure, verify independently better correct count/points and no drop after worse run. Exit an unfinished replay via Menu → Back to Treasure; no record update and next replay fresh. Reopen Vault; no second key, dates unchanged. For saved completed profile, reload and verify persisted records; test clock/visual mode don't modify saved mode. In legacy completed profile with no saved finale, Best Score invites playing rather than showing 0/10; genuine 0/10 shows 0 and one star. Check scrolling/panel contrast on phone/iPad; Story Info intentionally next PR.


## F2d.9 — Story Info and completed-story review
Local: `node --test tests/story-review.test.mjs tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs tests/reading.test.mjs` (72 passed). New tests cover reading navigation boundaries and validation, frame geometry, earned/pending entitlement, day buttons and callbacks, exact rendered selected Scripture/gap/Word Help/italics/BSB attribution, Think About It text and read-only navigation including hidden arrow placeholders. The full preview integration tests assert derived story chapter reference and new module/frame on local and static allowlists. `node scripts/verify-prototype-assets.mjs` (56 hashes passed); changed runtime/build syntax checks passed. Inspected full frame/art composite at supplied proportions. `npm run test:preview` attempted locally but blocked by missing `ajv` and canonical Scripture data in snapshot; actual browser/device rendering not verified (Chromium binary missing). Initial #41 exact-head Scripture CI passed. Both Curriculum CI jobs passed artwork verification, then failed only the static-preview hardcoded UI count (15 actual vs 14 expected). Follow-up replaces the old count with an exact 15-name allowlist, verified against the SHA-256 manifest; full rerun and owner acceptance pending.

Owner: Go to an earned treasure in Guided Journey saved or test clock; tap Story Info. Check heading, frame with empty settings, David and Goliath, 1 Samuel 17, six day buttons. Open Day 1; check exact Scripture reference (including verse 16), Word Help, selected reading and cream/charcoal transition, Think About It and Aa for both; scroll to bottom, Day 1 of 6 has no left arrow, right opens Day 2 at top, middle days have both, Day 6 no right. Header back returns to Story Info; header back again returns to treasure. Exit Story goes directly to treasure. Check phone/iPad, enlarged text and keyboard focus, no clipping, no forced Look For or Continue/checklist. Reopen or reload, verify best scores, quest dates and treasure are unchanged. Locked/incomplete journey should not open Story Info. No gems appear or move yet.

## F2d.10 — Optional reading gems
Local: `node --test tests/reading-gems.test.mjs tests/story-review.test.mjs tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs tests/reading.test.mjs` (81 passing); `node scripts/verify-prototype-assets.mjs` (68 hashes); syntax checks. Covers twelve slots/geometry, malformed/future data, award/no-dup/reload and day/key/treasure preservation, legacy/test isolation, word selection and original text, pause/teardown/stale events, keyboard and source restoration with deterministic fake DOM and clocks, only actual saved gem image overlays. HTTP/static tests explicitly assert the new module and exact twelve PNGs; full `npm run test:preview` blocked locally by missing ajv/canonical data, CI pending; Chromium binary missing, no claim of device rendering.
Owner quick test: Visual preview, Day 1, bible; close any modal and wait ~10s in visible text. Tap the gently wavy word or its dotted underline; a gem pops and the word returns to normal. Change to think, repeat, then story or Story Info to see the two actual slots. Reopen bible; no further cue. Reset visual gems to repeat without touching guided progress. On an earned Guided profile, Story Info → a day with missed gems, collect one in Scripture and one after scrolling to Think, return to frame, reload and verify persistence and no duplicate. Check actual Guided story title after any daily reading award, Word Help, keyboard/reduced motion, Aa, scrolling/dark section, interruption/navigation, phone/tablet, and ordinary day/checklist Continue without collecting. No changes to score, completion dates or treasure.

## F2e — Real app and Story Paths

Historical six-path checks: use D080 for the current thirteen-path navigation and colors.
Local: `node --test tests/story-catalog.test.mjs tests/reading-gems.test.mjs tests/story-review.test.mjs tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs tests/reading.test.mjs` (87 passed); `node scripts/verify-prototype-assets.mjs` (68 hashes); changed module syntax checks. New tests cover exact 123 unique stable IDs/path ranges, wrapping and flexible path sets, swipe threshold, one available lesson, unapproved placeholders with disabled Begin and honest summary, DOM callbacks, same saved state/read-only browsing, app entry HTML without dev controls, one-second gem clock. HTTP/static/Pages tests assert app entry, catalog modules, exact export filenames, workspace link and CSP. Full `npm run test:preview` attempted locally but blocked by missing ajv; Chromium executable missing, actual rendering and full week not verified locally; CI pending at commit.

Owner: after candidate merge and Pages checks, open app.html (not Preview) from workspace Play BibloQuest or URL. Home has no preview sidebar, clock, fake child name or mode control. Select a Story → swipe/arrows through green/yellow/orange/red/blue/purple path cards, wrap and return; tap placeholder cover. Browse all lists (19/19/22/19/22/22), select placeholder and Summary, Coming Soon cannot start progress; back returns to scroll position. Path 3 → OT55 David and Goliath → Summary and Begin Story → Get Ready. Complete a day, close/reopen app in same browser, Continue Story returns to saved current activity or waiting state; cannot advance same date, next date opens next quest. Use a new normal browser profile/device for a fresh week if existing real Guided progress is already present; do not clear saved data. After six dates/day-six activities, chest and Vault, replay/Story Info still work. Gems wiggle after ~1 active second, no duplicate, pause on scroll/dialog. Test phone/iPad, keyboard, reduced motion and browser text sizing; Preview remains separate for clock/Playground. Offline/install not promised. One tab and same browser origin for saved progress.

## F2e.1 — Actual app full-week QA controls
Local: `node --test tests/app-testing.test.mjs tests/story-catalog.test.mjs tests/reading-gems.test.mjs tests/story-review.test.mjs tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs tests/reading.test.mjs` (94 passed), 68 artwork hashes and changed module syntax passed. Tests verify explicit flag/entry, first copy, fixed clock, year boundary, sequential six-day gates, no mid-day advances, no award bypass, reload, reset, storage corruption/failure and exact normal data preservation. HTTP/static allowlist checks include the new module and opt-in URL. Full preview integration blocked locally by missing ajv; exact-head CI pending and owner device UI not yet verified.

Owner: in regular app, note current day; in same browser open app.html?testing=1. Test label and existing story appear. Settings → Reset Test Journey → Cancel (unchanged); repeat and confirm (fresh Welcome with no test gems/treasure). Select Path 3 / OT55, play each activity; advance not available during activity or pending checkoff. After fully completing Day 1, Advance to Next Day starts Day 2 Get Ready and is no longer available; refresh after advance and mid-activity to verify state. Repeat through Day 6 final key, unlock and Vault; no advance beyond six. Remove query and verify normal saved day, gems and real date gate unchanged. Check smaller phone/tablet and keyboard controls. One tab, same browser origin; preview controls remain unchanged.

## F2e.2 — Reading identity and review polish (#46)
Local: `node --test tests/app-testing.test.mjs tests/story-catalog.test.mjs tests/reading-gems.test.mjs tests/story-review.test.mjs tests/journey.test.mjs tests/trail.test.mjs tests/treasure.test.mjs tests/finale.test.mjs tests/microgames.test.mjs tests/question-engine.test.mjs tests/reading.test.mjs` (97 passed); `node scripts/verify-prototype-assets.mjs` (68 passed), syntax checks. Covers all path colors and contrast, developer override and unknown story fallback, shared DOM reading exact text/Word Help offsets and default Studio italic markup, upright child supplied spans, author emphasis, scroll-contained Bible art/reference, read-only navigation/gems and QA journey. Exact real approved Day 1 BSB supply “he had” is additionally checked in full preview test; remote canonical 1SA 17:5–6 confirmed. Full local preview suite blocked by unavailable pinned ajv and canonical books; Chromium wrapper has no binary, no browser rendering claim. CI pending at commit.
Owner: in actual test app OT55, check orange accents on Get Ready, Bible, Think, Bite, Prayer, and Story Info; daily Bible cream, supplied “he had” upright, Word Help and gaps/size intact, Think charcoal/off-white and no duplicated instructions. Check Bible in daily and finale quiz (including selected-reading fallback). Earned Vault → Story Info → Readings, Day 1; scroll reference/Bible art above compact fixed nav into Think, verify Think banner only, arrow boundaries, reset to top on new day, Aa, back/Exit and existing gems. Compare original Studio BSB italic display. Test phone/iPad, enlarged type, six path theme overrides in preview; normal calendar/QA progress unchanged. No other feedback packet implemented.

## F2e.3 — Daily question controls and two owner follow-ups (#47)
Local: 103 targeted child tests pass, including deterministic active-time pause/resume/disposal, stale callbacks, drawn blank DOM/punctuation, saved-first recap and fill-blank feedback, shared explicit-submit controls, retry/lock, rereading reference-only scroll body, existing journey/quiz/trail/gem regressions. 68 asset hashes checked and changed modules syntax checked. The test:preview command now also runs the targeted child suites in CI. Full local integration remains blocked by absent pinned Ajv and canonical Bible files; actual browser/device rendering unavailable locally. CI pending at commit.

Owner quick test after merge and Pages publication: use **Play BibloQuest** on the [workspace](https://andydoane.github.io/bibloquest/) (should open QA query automatically), retain your completed test save if checking Vault → David's Sling → Story Info → Day 1. Compare the daily Bible header with rereading; rounded patterned top and Bible icon stay fixed while reference, cream Scripture and dark Think scroll away. Verify Aa, Word Help, gems, day arrows, back and Exit. To test daily questions, use existing QA journey or reset only its test progress; Day 2–6 Last Time correct should advance to pending checklist without Continue; wrong stays for retry. Try Day 1+ Challenge standard and Food Slice: Check Bible at bottom left when available, centered Check Answer for explicit-submit questions, right info for game; correct popup then brief pause then next question/checkoff. Background/open menu during feedback or beat, return/reload and verify no skipped or duplicated question. Finale results still use manual Continue; Trail info aligns with centered Continue, final key still collects directly. Inspect lines in Last Time, Day 5 fill-blank and each Lord's Prayer at several sizes, feedback shadow, spacing, reduced motion, narrow phone/landscape/iPad. Normal URL without testing query should continue untouched real-date progress. Do not reset normal saved progress.

## F2e.5 — Reading engagement and pacing (#48)
Local: 112 targeted child tests pass (existing suites plus reading-engagement and extended reading-gems cases), all 68 asset hashes verified, changed modules syntax checked. Coverage: exact word counts/selected excerpts and excluded headings/gaps, threshold bounds, clock overlap/background/focus/teardown, once-per-visit invitation and unchanged completion state, native modal choices, exempt review/ready/Bite, exact poster words/whitespace and static redraw, feedback diameter/viewport geometry, word restoration and award-before-motion, current gem art, paused/resumed/teardown callbacks with normal and reduced motion. Full approved integration asserts all six actual day counts/thresholds and new module allowlists. Full local test:preview integration remains blocked by absent Ajv/canonical data; Chromium wrapper has no executable, actual browser/device visuals not verified. CI pending at commit.

Owner quick test after merge/Pages: use Play BibloQuest (QA), or Guided Journey test clock in Preview to choose a fresh day without resetting an existing earned QA treasure. On a new Bible reading close Look For, scroll to the end quickly and tap Continue: Keep Reading / Continue Anyway. Keep Reading stays at same place; next Continue is never blocked or nagged. On a separate fresh visit wait the approximate threshold and Continue directly. Repeat Think and Prayer Time (10s), including opening Word Help or Aa/settings, backgrounding or switching tabs; inactive time should not count, no waiting requirement. Complete ordinary checklist, visit a completed activity and reread from earned Vault: no reminders. Opening prayer and Bible Bite exempt. On fresh gem cue tap a word, see its own gem grow from word to centered large size, shake, fade; scroll during reward, change screen, return and confirm only one award and restored text/frame. Try reduced motion (static gem) and phone/iPad/landscape. Bible Bite words pop from first to last in place; resize mid-cascade or use reduced motion, verify full text remains readable and no restart/reflow. Check actual device timings/copy and report tuning preferences. Do not reset real saved progress.

## F2e.6 — Prayer UI and owner editorial review (#49)

Local: 113 targeted child tests pass, including the single-action dialog and native banner trigger, unique sequential 42 draft IDs and exact six existing petition strings; all 68 artwork hashes and changed module syntax verified. Preview integration rejects the review document over HTTP; static export retains the existing child-only top-level allowlist and approved projection. Full local `test:preview` and `test:site` blocked by missing Ajv; canonical data not materialized. Chromium executable unavailable, device appearance not verified. Exact-head CI pending at commit.

Owner quick test after merge/Pages: use Play BibloQuest (QA) or Guided Journey test clock to enter a fresh Bible/Think/Prayer activity. Continue early → just Keep Reading or Keep Praying. Dismiss and verify same screen/scroll position; tap Continue again immediately to verify no repeat reminder or enforced wait. Check that enough active time bypasses the reminder. On Prayer Time tap the Lord's Prayer ribbon (or focus it and press Enter/Space): a brief explanation and Matthew 6:9–13 appear. Close and verify no navigation, unchanged prompt, same visible content, normal Continue and checklist behavior. Try phone/iPad and Aa/reduced motion; verify day-one/Last Time existing art remains. Review [draft bank and current six petitions](PRAYER-PROMPTS-REVIEW.md) by ID and provide approved changes; they are not active in the child app. Supply the two proposed PNGs for a subsequent art integration. I006 is documentation only, with no new stats, password or data collection. Do not reset normal progress.

## F2e.7 — Approved shared prayer banks (#50)
Local: 116 targeted child regressions pass (including `node --test tests/prayer.test.mjs`, 4 focused tests). All 70 prototype asset hashes verified using `node scripts/verify-prototype-assets.mjs`. Changed JS syntax checked. Prayer tests compare all 78 rows exactly with the owner-approved review, all 123 story IDs and consecutive windows, stable selection, null hints/prefix exceptions/counts, 10-country cycle, native reference button same-dialog Back and all three helper links with exact hint text. Full preview integration tests actual approved projection and Matthew canonical verse identity, both icon/module HTTP and static export paths. `npm run test:preview` and `npm run test:site` unavailable locally (Ajv/canonical content not present); actual device/browser rendering not verified; CI pending at commit.

Owner quick test: open Play BibloQuest (QA) or Preview → Guided Journey test clock to choose fresh days (no resetting normal save). On Day 1 Get Ready, opening prompt visible, original Story Intro art retained. Day 2 Get Ready has clock icon above Last Time, no scoring/navigation changes. Prayer Time has Jesus praying artwork over Lord’s Prayer banner, a direct prayer with prefix and drawn blank(s), separate readable hint. Tap Lord’s Prayer → Matthew 6:9–13 → five verses with BSB attribution → Back → Close; no change to activity or progress. Day 3 OT55 has fruit of the Spirit link in the hint; opens nine adjective examples and returns without forced input. Commands link is contextual to 3-1/3-2 in other stories (tested with unit fixtures, not playable until more lessons are approved). Day 6 OT55 protection prompt selects Iran; no blank/hint, short inline definition. Reload/revisit and compare same selected text; verify artwork at narrow phone/iPad and reading sizes, normal prayer pacing/checkoff, final quiz, trail and calendar gate remain unchanged. No My Prayer List, answer entry, or parent data added. Only approved OT55 playable.


## D062 — Day 6 and daily completion candidate

Local: `npm run test:preview` executed 118 passing child regressions, with
one integration-file import failure (missing Ajv). `npm run test:site`
also failed at import for missing Ajv; `npm ci --ignore-scripts --no-audit
--no-fund --offline` failed because require-from-string was not cached.
`node scripts/verify-prototype-assets.mjs` verified all 70 hashes.
Focused tests cover Day 5/6 order, instruction/pending checkoff and
save round-trips, prayer review and partial finale, full-week QA clock
and one-time treasure, actual gem overlays and farewell/QA callbacks.
Exact-head CI and actual device rendering pending.

Owner: reset **only QA** progress (older Day 6 saves are not supported).
Play Day 5, then Day 6; after Think/Bible Bite Day 5 enters Challenge
then Prayer; Day 6 enters Prayer then Final Quiz. Reload at each prayer
and quiz boundary (including pending checkoff and mid-quiz); completed
prayer is reviewable, Quiz not replayed here. Finish quiz, Footsteps,
key and chest; verify one treasure and Vault replay. Days 1–5 show correct
completed day, path color, actual gems and shared checkmark pop. See You
Tomorrow returns to Welcome; reopening the waiting screen is static.
QA Advance to Next Day works only after checkoff and never on Day 6.
Normal URL retains real-date gate; test phone/iPad, reduced motion and
short viewport. No normal progress reset is required or performed.

## D063 — Footstep particles and Trail Designer calibration

Local: `node --test tests/trail.test.mjs` (9 passed), `npm run test:preview`
(122 passed, preview integration suite failed to load Ajv),
`npm run test:site` (blocked by missing Ajv), `node scripts/verify-prototype-assets.mjs`
(70 exact hashes passed). Offline npm ci blocked by uncached require-from-string.
CI and owner device acceptance pending.

Owner: Preview → Developer Playground → Trail Activities, Start 0 then 25
and 49. Alternate L/R, deliberately repeat one side, try the single-button
setting and rapid presses. Five tiny brown particles should travel with each
new print, then fade; wrong presses and restored prints remain still. Pause
or leave mid-burst, reopen, and verify no stale sparks. Finish at 50: normal
arrival celebration, time and Continue/key unchanged. Enable reduced motion:
no dirt sparks; steps still count.

Trail Designer: choose Phone / iPad and each Segment (1–6). Dots mode:
append by tapping blank path; drag a numbered dot, verify its index stays
unchanged; select it and edit X/Y or nudge using the arrow buttons/keys
(.001). Try boundaries 0 and 1. Delete, Clear dots, Undo, Reset segment;
reset restores both checkpoint and ordered dots. Checkpoint mode: drag/tap
to move the current marker, including chest on 6. Preview plays runtime dots
in order and reveals the moved checkpoint; Edit returns to draft. Switch
segments and variants to verify independent drafts and undo; export each
variant (six points and six dot arrays), copy/select text and send the two
JSON exports for approval. Refresh discards drafts, original app maps and
normal/QA progress remain unchanged. Test mouse and touch, phone and tablet.

## D066 — Scripture grouping and reading scroll

Automated: `node --test tests/reading.test.mjs tests/story-review.test.mjs
tests/reading-gems.test.mjs tests/reading-engagement.test.mjs`, then
`npm run test:preview`, `npm run test:review`, `npm run test:curriculum`,
`npm run validate:curriculum`, `npm run test:site`, `npm run build:preview`
and the existing Scripture tests. The preview suite verifies canonical
specimens, HTTP/static packaging, exact text, group order, gaps, excerpts,
attribution and compatibility with unchanged OT55. Review checks protect the
default editorial projection.

Owner iPhone checks after reviewed merge and Pages publish:

1. Visual Preview → Developer Playground → Scripture Reading. Try every
   Passage option, including Multiple passages, internal gap. The first
   and subsequent banners scroll; only one fixed Bible image. Compare to
   the examples in READING-PRESENTATION.md. There is one Continue, one BSB
   attribution, no extra dividers or art. Swipe at both ends: tan only.
   Switch View to Check Bible and tap the button; verify compact ordered
   references, Close, and no false gap. No saved progress is touched.
2. Actual App Testing (or normal earned story without resetting): open
   Bible Time on any accessible OT55 day, close Look For, check Aa, Word
   Help, path accent, Continue and checklist; scroll before/during the
   first gem cue, collect if eligible; verify no unexpected scroll shift.
   Existing early Continue invitation should work for a fresh visit.
3. Vault → earned treasure → Story Info → a completed day. At top pull
   the content down and release: tan reveal, no charcoal flash. At bottom
   pull up: charcoal reveal. Confirm header stays fixed, banner scrolls,
   Think About It and day navigation remain intact. Check Aa and Word Help.
4. Check an ordinary question's Bible help, and if available the finale's
   question-specific help or all-days fallback, including Word Help Back.
   Normal single-group passages should look as before in the dialog.
   Check phone and tablet if available; another full week is not required.

Physical Safari behavior cannot be established by DOM tests or desktop
simulation; record actual device results separately.


### D067 owner-authored curriculum acceptance

Run `node --test tests/maker.test.mjs`, `npm run test:curriculum`, `npm run test:review`, `npm run test:preview` and `npm run test:site`. Browser: work on a private copy, check optional provenance and unlinked Look For, cumulative questions, optional/cross-book Check Bible, invalid reference export blocking, backup reload, filename suffix import and approval, and only edited section review reopening. Finale help must appear only for questions with explicit selections. No full week replay is required.


## D068 — Multi-story acceptance

Run npm run test:preview, npm run test:site, npm run validate:curriculum,
and the existing CI checks. profile-store tests exercise legacy migration,
story switching, daily reservations, multiple rewards, profile ownership,
QA isolation, malformed data and conflicting writes. Preview tests cover
discovery and local/static payload and asset parity.

After NT03 artwork is added and Pages deploys, on iPhone:
1. Normal app: verify OT55 existing progress and collected gems remain.
   Do not reset normal progress.
2. Actual App Testing: reset only QA. Start OT55, get partway through a
   day, switch to NT03 (Path 5). Confirm it cannot begin that same day.
   Return to OT55 and confirm the same activity/session.
3. Advance the QA clock, start NT03 and refresh; check title, art,
   Scripture and individual progress. Switch back on another date and
   confirm independent progress and shared gem total.
4. If both stories are completed in QA, ensure both treasures open the
   corresponding Story Info, readings and personal best; replay or
   collect a missed gem without changing active quest/daily allowance.
   Refresh and confirm ownership remains unique.
5. Return to the normal app: QA clock/reset/progress did not affect it.

No third OT55 full-week acceptance is required. Verify NT03's actual
devotional content and artwork as part of its first playthrough.

## D070 — Sequence, Matching and Categorization acceptance

Run `node --test tests/question-engine.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs`
for focused transition, legacy-save, lock, pointer and persistence checks.
Full Actions should run existing curriculum, preview and static site tests
and verify artwork hashes. Test both authoring tools: create/switch to
each format, customize its default text, export/reopen and confirm the
custom prompt survives. No changes to approved lessons are required.

Desktop and physical iPhone after owner-reviewed deployment:
1. Open Visual Preview → Developer Playground → Microgames → Standard
   answers; choose Fixture · Sequence, Matching or Categorization, and
   Game default question area. These specimens do not save journey data.
2. Sequence: compact card, no repeated deselection instruction, balanced
   long text, select/deselect; submit wrong order, see red and popup,
   then all buttons neutral in original shuffled order. Submit correct.
3. Matching: distinct colors, all right buttons visible, equal aligned
   columns and link icon. Select/deselect a left item, pair aligned and
   nonaligned answers; check simultaneous swaps, stable left column and
   displaced link removal. Submit partly correct, verify locked pairs
   cannot move, then correct remaining pairs and automatically advance.
4. Categorization: center names, drag into either whole target (hover
   highlight/pulse), drag outside and cancel; tap alternative, undo a
   circle, verify stable letters and unchanged target/pool/footer layout.
   With eight answers, verify edge scrolling if needed. Submit a mixture;
   only wrong answers return, correct faded letter circles cannot be
   undone. Correct remaining answers and verify success.
5. Enable system Reduce Motion; repeat a swap, collection and return.
   Test desktop keyboard activation and narrow phone/iPad sizing.
6. Guided App Testing only, using a story containing these formats: reload
   during selection, swap, or wrong-answer feedback and verify consistent
   arrangements/letters/colors/locks and correct auto-advance; switch
   stories and resume. Normal saved progress and curriculum stay intact.

Playground state is intentionally disposable on reload; use guided QA for
persistence checks. No third full-week playthrough is required.

## D071 - Authoring validation refinements

Run test:curriculum, test:review, tests/maker.test.mjs and test:site.
Verify numerical single-word choices validate while multiword phrases
remain invalid. In a disposable Maker draft, trigger a duplicate answer
error and confirm one-based locations, correct editor navigation and
expandable technical details. Preserve approved curriculum.

## D072 — Authored Story Reference

Run `node --test tests/maker.test.mjs`, `npm run test:curriculum`,
`npm run test:review`, `npm run test:preview` and `npm run test:site`.
Use a disposable copy of an approved lesson. Confirm both tools show
Story Reference below Story Summary; export/reopen and backup/restore
retain exact wording. Missing reference blocks new approval; marking
Lesson details again after an edit preserves all other section reviews.
Approve via Review Studio (never edit signed JSON directly). Confirm the
story-selection detail, active quest and completed Story Info display the
authored reference, e.g. Genesis 6-7; existing lessons without the field
still show their generated references. Daily Bible/Check Bible references
and saved progression remain unchanged. Use isolated App Testing for
journey checks; physical iPhone acceptance follows owner merge/deployment.

## D075 — Unique Maker answer and item IDs

Run `node --test tests/maker.test.mjs`.

Regression tests cover unique ID generation after deletion,
choice ID generation and empty collections.

Owner-local results: 16/16 Maker tests passed.

Manual delete-and-re-add acceptance:
- [x] Sequence
- [x] Multiple Select
- [ ] Matching
- [ ] Categorization
- [ ] Multiple Choice
- [ ] Single Word Choice
- [ ] Fill in the Blank

True/False is unaffected.

For each remaining format, add several entries, delete an
entry from the middle, and add another. Verify that all IDs
are unique within the question and that existing answer
assignments remain correct.

Remaining manual checks are intentionally deferred until
these formats are encountered during normal lesson authoring.
They do not block the current commit.

Private test backups must not be committed.

## D076 — Story Path title-page slide

Local: `node --test tests/story-catalog.test.mjs` (11/11 passed);
`node --check` passed for story-selection.mjs, preview.mjs and
ui-shell.mjs. Tests exercise both slide directions and wrapping,
per-page colors, fixed header identity, input locking, reduced-motion
swipe/keyboard navigation, focus restoration and teardown/stale callbacks.
Existing catalog and progress-browsing tests still pass. The selective
workspace lacks the complete integration data and Chromium executable;
full repository CI and physical-device acceptance remain pending.

Owner acceptance after merge and Pages publication, on iPhone
(use Actual App Testing, no reset needed):

- Welcome → Select a Story → tap right and left arrows. Both whole
  page bodies, including the colors and arrows, slide together in
  the expected direction, without a fade, gap, bounce or horizontal
  overflow. The header, Back, wordmark and Aa remain stationary.
- Navigate through all thirteen paths (D080), including wrap from 13 to 1 and
  1 to 13. Try rapid taps, horizontal swipes and a vertical scroll.
  No lost page, mismatched title/color or accidental cover selection.
- Tap Back during a slide; reopen the carousel, open a path cover,
  open a story and return to the same list/path. Verify Aa during
  or after a slide, including larger text.
- Repeat on tablet/desktop if available; keyboard arrows and focus
  work, and the system Reduce Motion preference removes the slide.
  Catalog availability, active quest and saved progress stay intact.

No full-week playthrough or normal-progress reset is required.

## D077 — Finale elimination expansion

Local: `node --test tests/finale.test.mjs` (22/22), changed runtime,
test and build script syntax, all ten new SHA-256 hashes. Exercises
all eleven registry entries on phone/tablet geometry, each survivor
slot in the engine, old deck compatibility, one group entry for
TV/Vacuum, correct-card survival, individual cleanup, shared pause/
destroy and quick reveals. HTTP/static integration now asserts all
paths; full suite/build relies on CI (selective source snapshot,
missing full Scripture and dependencies; Chromium executable absent).
No browser or device visual acceptance is claimed.

Owner acceptance: Visual Preview → Developer Playground →
Quiz Eliminations, disable Quick reveals, choose each of the eight
new effects and tap an answer. Use Replay or change Correct slot to
exercise different positions (including third and fourth); test
right/wrong choices. Check specified geometry and direction, CRT
collapse/flash/dot, eraser mask/crumbs, two vacuum layers, plunger squash,
Snack Man clip/chunks, glove compression/burst, tire pop/rotation.
Remote and vacuum enter only once. Verify the survivor stays in place,
no lingering overlay or answer reflow, and normal feedback/replay.
Retest previous three effects; test Quick reveals, Reduce Motion,
exit/restart or background mid-motion, and normal Finale on an existing
testing/completed story. Repeat key geometry checks on iPad/desktop.
No normal-progress reset or full-week playthrough is needed.

## D078 — Finale animation refinement acceptance

Local: `node --test tests/finale.test.mjs` (27/27), syntax checks of
the modified module and test. Geometry and deterministic host tests
cover full-width visible CRT collapse, tilted pencil clearance and
linear speed/monotone mask, common bottom-slot suction speed, continuous
Snack Man mouth/clip and delayed foreground crumbs, and glove hold.
Existing all-eleven, saved deck, quick reveal and lifecycle tests pass.
Full integration/build relies on CI; browser and physical iPhone visuals
are not verified locally.

Owner: use Visual Preview → Developer Playground → Quiz Eliminations
with Quick reveals off. Retest TV Remote (full card visibly collapses over
600 ms), Eraser (constant horizontal travel, no cutoff, both directions),
Vacuum (same suction speed for upper/lower cards, including fourth slot
correct), Snack Man (mouth and mask track each other, colored crumbs visible),
and Boxing (recognizable glove, distinct hold and withdrawal). Check
correct survivor position and normal result, pause/background/exit and
Quick reveals; repeat geometry on tablet if available. Cat's Paw, Plunger
and Cars were owner-accepted in D077; other effects are unchanged.
No full-week playthrough or progress reset required.

## D079 — Finale finishing touches

Local: `node --test tests/finale.test.mjs` (28/28); syntax checks
of the modified module and test. Covers 500 ms CRT and remote z-order,
115% Snack Man size with matching mask/particle geometry and unchanged
travel speed, selected wrong target outline removal at individual clip
start and selected correct survivor retention; prior regressions pass.
Full integration/build relies on CI; physical-device appearance unverified.

Owner: Developer Playground → Quiz Eliminations (Quick reveals off).
Set each of TV Remote, Eraser and Snack Man. For TV Remote, check
500 ms collapse and that the remote overlays lower-button effects.
For Eraser and Snack Man select an incorrect answer, then a correct
one; verify the wrong selection ring is removed just before clipping,
the correct selection remains, and Snack Man is 15% taller and centered.
Other eight effects unchanged. No need to reset or replay a week.


## D080 — Thirteen Story Paths

Local: `node --test tests/story-catalog.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs tests/journey.test.mjs tests/prayer.test.mjs tests/story-review.test.mjs`
(53/53 passed); syntax checks of four changed runtime modules and both
test modules passed. Exact membership/order, themes, stable ID order,
unique coverage of all 123 stories, local numbering, available/saved
story labels, placeholder, carousel wrap and contrast are tested.
Full integration/build and browser/device visuals rely on CI and owner
acceptance (selective local snapshot).

Owner iPhone acceptance after merge and green Pages checks, preferably
Actual App Testing (no reset or full-week replay needed):

- Welcome → Select a Story: browse all 13 covers. Confirm names, colors,
  numbered headings, cover area (see D081 for revised art) and 1 of 13 through 13 of 13.
  Swipe and use arrows in both directions, including 13 ↔ 1; header
  remains fixed and pages slide together (also D076 acceptance).
- Open each list: Story numbering restarts at 1. Confirm counts
  7/12/12/12/9/8/10/9/9/9/8/9/9. Path 10 ends with NT19 (Lazarus);
  Path 11 begins NT22, NT18, NT24, NT23 and ends NT20, NT21.
- Open OT55 (Path 6, Story 3), NT03 (Path 9, Story 3) and another
  available story: check title, summary, new accent in Bible/Think/
  Prayer and completion/review where accessible. Return to the same
  path/list; verify readable text and larger Aa on light/dark paths.
- Resume an existing journey and open an earned treasure if available.
  Verify progress, gems, status, Vault and daily reservation are unchanged.
  Coming Soon remains disabled. Verify tablet layout and Reduce Motion
  if convenient. No old cover should appear (superseded by D081’s revised artwork).


## D081 — Story Path cover artwork

Local: `node --test tests/story-catalog.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs tests/journey.test.mjs tests/prayer.test.mjs tests/story-review.test.mjs` (55/55 passed).
Four changed JS modules pass syntax checks. All 13 PNGs match
the owner-uploaded Git blobs, dimensions and manifest checksums.
DOM tests check each cover, clickable placeholder and image-error
fallback. Preview integration adds exact HTTP PNG delivery and
static export byte comparisons. Full integration/build and full
asset verification rely on CI (selective local source snapshot).

Owner acceptance after merge and green Pages checks: open Actual App
Testing → Select a Story. Browse all thirteen paths and verify
numbered covers, correct artwork/title pairings, unchanged framing
and colors; swipe/tap both directions including 13 ↔ 1. Open a
cover and return; check phone and tablet if available. On a slow
connection verify loading settles without layout shifts. No progress
reset or full-week playthrough needed.


## D082 — Trail Jump and randomized trail days

Local Node: 130/130 targeted tests (trail, journey, profile-store,
app-testing, story-catalog, reading-gems, reading-engagement, prayer,
story-review, question-engine and reading). New cases cover registry
sizes 1–8, bag boundaries, progress throttling/flush, variable frame
sizes, successful and missed jumps, fall/recovery, safe finish, renderer
pause/teardown and final key, and saved timed day/checkoff. All 18
trail asset hashes, modified module syntax and entry/control IDs pass.
Full HTTP/static workspace, complete manifest and broader CI require
the full repository; the uploaded subset lacks canonical corpus and
some other assets/dependencies. Actual browser and iPhone rendering
not verified locally.

Owner acceptance (after green CI and merge):
1. Preview → Developer Playground → Trail Activities → Trail Jump.
   Dismiss instruction. Observe alternating shoes, mirrored art,
   seamless grass/scenery, fixed meter and short Tap to Jump overlay.
   Tap near a pit; shoes align, lift, clear it and land with two bursts.
   Tap too early or let a pit arrive: shoes shrink into it and move
   with the pit, progress pauses, shoes respawn blinking with safe
   space, then progress resumes. No L/R buttons or tap-on-release
   double jump. Repeat phone and iPad.
2. Change speed, duration, pit frequency and geometry in Playground;
   use Force next pit and collision bounds. Restart; Footsteps still
   has original controls and 50-step goal. No guided state changes.
3. Background or open info mid-run; progress and motion stop. Resume,
   exit/re-enter; timed progress retained, fresh safe scenery.
   With reduced motion, gameplay and jump feedback still readable.
4. Reach checkmark at 30 successful seconds; Continue opens ordinary
   map, then checklist. Test a Final key destination: tap key only
   after reaching it. In Actual App Testing, verify days alternate
   between Footsteps/Trail Jump (random first game), day 6 key grants
   chest once, switching story or clock does not bypass daily gate,
   and isolated reset leaves normal saved state untouched.

### D083 — Daily Challenge microgames (candidate)

Local `node --test tests/microgames.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs tests/question-engine.test.mjs`: 71 passing. Covers registry eligibility/exhaustion/adjacency, authored labels including boolean-like IDs, history across day checkoff and legacy saves, profile/QA isolation, Food Slice physics, early release/cancellation, tap switching and count, spin return/takeoff, reduced motion and single-tap access, save-before-reaction, pause and teardown. Changed module syntax and static/HTTP allowlist consistency checked. Full preview/site integration requires canonical data/dependencies, deferred to CI. No automated browser or physical-device verification.

Owner after merge/Pages: Visual Preview → Developer Playground → Microgames.
Select each new game, then each eligible format (including five long
phrase choices and both T/F choices); check readability, stationary hit
targets, correct/incorrect feedback, retries and answer order. Inflate:
release early, then hold until pop. Tap: nine taps should not submit;
switch answers and count resets; ten on one answer pops. Spin: release
early returns upright, then hold until takeoff. Change tuning and restart;
invalid tuning should show defaults/error. Check Food Slice flight and
split speed, stationary mode, and incompatible Standard fallback. Try
Check Bible, info, single-tap setting, background/return during holds
and effects, reduced motion, phone/iPad and text size. In isolated
App Testing play Challenge on multiple days, retry and reload to
verify game and answer order stability, no consecutive repeat when
alternatives exist, normal checkoff/Day 6 finale and no normal-save writes.

### D084 — Challenge animation polish (merged; owner reports working well)

Local `node --test tests/microgames.test.mjs tests/question-engine.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs`: 74 passing. Controlled DOM tests verify external animation parent, uniform scaling beyond field width, stable center, no meter, 22 fragments and bomb-size formula, pause/retry/cleanup, and initial screen-relative question card fit through resize. Changed JS syntax checked. Full curriculum/preview/site CI and physical-device rendering pending. Intermittent first-render iPhone symptom was not reproduced.

Owner after merge/Pages: in Developer Playground → Microgames, hold
Inflate and tap Tap until the answer extends past the screen edge;
confirm proportional enlargement and visible round answer-color fragments.
Spin from top and bottom rows, hold to takeoff, and release early:
rotation should not be clipped by the question/game boundary and
acceleration should be unchanged. No bars. Test five long answer choices,
scrolling, Check Bible, reduced motion/single tap, and retry or navigate away
during an effect. Repeat first load in physical iPhone Private Browsing;
inspect question card corners and size before any interaction. Confirm
Food Slice still slices and finishes normally. Report any recurrence.


### D085 — Plug and Key (merged; owner feedback addressed in D086)

Local `node --test tests/microgames.test.mjs tests/question-engine.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs`: 80 passing. Controlled DOM/RAF regressions cover registry eligibility, asset-scale geometry, exact cord endpoints, nearest visible tip contact, missed/cancelled drag, pause, save before reaction, wrong burst/retry, correct glow, lock travel/lift/shake/hold/return timing, tap/keyboard, reduced motion and stale teardown. Changed module syntax and five new asset SHA-256 values checked. Local/static registration regression cases added; full preview/site integration requires canonical curriculum data and dependencies, deferred to CI. No physical-device or browser rendering verification.

Owner after merge/Pages: Visual Preview → Developer Playground → Microgames.
- Plug: drag from bottom center to a correct and incorrect outlet; verify
  orange cord has no seam, follows drag, then meets plugged outlet center
  above its artwork. Correct glows before popup; wrong bursts with circles,
  then restores plug/cord/answers. Miss/drop outside and retry without
  penalty. Check long phrases, five choices, and all four formats.
- Key: select wrong then correct. Lock grows to center, shakes closed and
  returns on retry; correct shackle lifts by reference distance without
  clipping, pauses, then standard correct popup. Key resets on retry.
- Check iPhone and iPad, scroll long rows, Check Bible and info during play,
  background/return, reduced motion, optional single-tap and keyboard.
  Tune artwork size, contact tolerance, cord and lock reaction timings
  in Playground if needed. In isolated App Testing, verify both new games
  rotate normally, saved presentation/answer order persist, correct advances,
  and no duplicate progress or rewards occur.


### D086 — Plug and Key layout refinement (merged; owner-accepted)

Local `node --test tests/microgames.test.mjs tests/question-engine.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs`: 83 passing. Tests cover stable correct-plus-two decoy subset, order, full-session validation, hidden-ID rejection, two-option True/False, unchanged other games, proportional geometry, row spacing and contact-free gaps, lower dock and actual socket-only/tip-only contact. Existing reaction, retry, pause, teardown and progress tests remain green. Changed JS syntax checked. No new assets or runtime registrations. Full preview/site integration deferred to CI; no browser rendering or physical-device test (local Chromium binary unavailable).

Owner after merge/Pages: Visual Preview → Developer Playground → Microgames.
- Select Plug/Key, especially five-choice phrase and True/False fixtures;
  verify maximum three (two for T/F), correct answer always included,
  stable options after wrong answer, Bible/help, and resumed guided play.
- Compare Plug with mockup: tall buttons, same-size text, gray full-height
  strip around centered small outlet, increased spacing and lower plug.
  Pass alongside lower outlets on the way to upper ones, including over
  the gray strip away from the outlet. Tip contact still snaps correctly.
- Key: larger locks and proportional key, no gray cover, safely spaced
  contacts. Correct and wrong reactions and return remain unchanged.
- Check iPhone/iPad and short/long text fixtures, scrolling if required,
  bottom-left Check Bible and bottom-right info accessible, no clipping
  at rest. Tune row height, gap, artwork scale, tool start and contact
  tolerance in Playground as needed; check single-tap and reduced motion.


### D087 — Dog, Cat and Trash (candidate)

Local `node --test tests/microgames.test.mjs tests/question-engine.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs`: 91 passing. Includes compatibility, stable subsets, feeding drag and feedback, cancellation, elimination and lid gating, normalized Sizer geometry, retry/reset, keyboard/single-tap, reduced motion, modal pause, save-before-snap and stale teardown. New modules and assets added to HTTP/static integration checks; full CI pending. Changed JS syntax and ten artwork SHA-256 values checked. Chromium launch failed (binary unavailable); no browser/device rendering acceptance.

Owner after green CI/merge/Pages, Visual Preview → Developer Playground → Microgames:

- Dog, Cat, Trash with each single-answer format, including five-choice
  phrase and True/False: maximum three (both T/F), stable subset and order.
- Dog: proportional white caps, charcoal text, long labels, whole bone
  moves without moving other rows; miss returns; correct and incorrect
  dog faces appear with green/red backgrounds and normal timing.
- Cat: pill becomes fish under finger; missed/cancelled drag restores
  pill. Correct/wrong cat expressions and retry work as above.
- Trash: miss returns; discards shrink to can center, 17% down from top;
  no per-answer grading, remaining rows stable; lid inactive until final
  shrink completes, wiggles, then snaps closed at reference placement.
  Discard correct answer deliberately and confirm wrong feedback/reset;
  leave correct answer and confirm normal advance. Lid miss returns.
- Check Bible/info, single taps, keyboard, modal/background, reduced
  motion and exit/re-entry. On iPhone/iPad compare sizing, scrollability
  and maneuvering clearance; tune in Playground if needed.
- Actual App Testing: verify rotation, saved ordering, shared progression
  and no normal-progress changes. No new full-week playthrough required.

### D088 — Dog, Cat and Trash refinements (candidate)

Local `node --test tests/microgames.test.mjs tests/question-engine.test.mjs tests/journey.test.mjs tests/profile-store.test.mjs tests/app-testing.test.mjs`: 94 passing.
Changed JS syntax and owner biscuit PNG/blob verified. Includes static
Dog drag, full authored labels, centered/rotated anchors, wiggle/body
contact, Trash info visibility, shared control state, retry, pause and
teardown. Full preview/site/build and inventory validation require
complete assets/runtime/dependencies; delegate to CI. Chromium binary
unavailable; no browser or physical-device acceptance claimed.

Owner after review/green CI/merge/Pages, test on phone and tablet:

- Dog: ordinary colored pills, including multiple wrapped phrases;
  tools shown/hidden and actual App Testing. Drag produces text-free
  horizontal biscuit centered under finger, without wiggle. Miss/cancel
  restores original pill; correct/incorrect dog feedback and retry.
- Dog/Cat/Trash: target bottoms align with corner controls, more room for
  answers/dragging; all choices accessible even on short screens.
- Cat: 90° CW hanging fish, tail anchor fixed 15% from top, natural
  swing, body contact before pointer release; reduced motion static pose,
  missed/cancelled drag restores pill; correct/wrong feedback.
- Trash: info still usable over inactive lid through final shrink; hidden
  and noninteractive once lid activates, without layout shift; missed
  lid drag remains unobstructed. Reference snap, incorrect reset restores
  info, no control state leaks into next question; Check Bible still works.
- Playground tuning and resize, pause/resume, keyboard/single-tap and
  no changes to existing gameplay/progression. D087 segmented bone
  acceptance checks above are superseded by D088.

### D089 — Poke, Burn, Step and delivery polish (candidate)

Local `node --test tests/{microgames,question-engine,journey,profile-store,app-testing}.test.mjs`: 106 passing. Controlled DOM/RAF tests
cover normalized mouth geometry, debug isolation/live tuning, repeat
wiggle & rest, modal/drag suspension, spaced targets, floating hit zones,
flame scale/contact, one elimination per drag, survivor-save ordering,
shared burst/embers, all foot variants, selected pill squash/retraction,
retry, reduced motion and teardown. Syntax/diff and exact new asset
blob/format checks pass. Full inventory/preview/site tests and builds
attempted but missing other registered local art, Scripture runtime and
Ajv in the partial snapshot; exact-head CI required. Chromium binary
unavailable; no browser or physical-device verification.

Owner: D088 accepted. After CI and merge/preview, test all four formats
including T/F, multiline phrases, phone/tablet and tools shown/hidden:
- Poke: balloons match pill colors, subtle independent float, spacious
  target rows, tack tip only, shared 22 circles, no second pop on return;
  survivors stationary, wrong survivor resets, correct advances.
- Burn: composite flame 40% of stick, stationary ignition target only,
  left-to-right parchment/text burn with edge and particles, safe return,
  wrong retry and correct advance.
- Step: all four variants, foot centered on selected answer, squash and
  colored burst, adjacent rows/controls unchanged, retraction before
  feedback, wrong restore. No variant tied to correctness.
- Feeding: centered near mouths, not body/feet; independently tune
  visible Playground-only contact ellipses; no debug in devotional.
- Trash: repeat after 1.5 s rest, drag stops, miss restores, modal/
  background pause, close/feedback/navigation cleanup; info remains hidden
  at correct stage.
- All: tune without reshuffling/clearing active elimination, reduced
  motion, keyboard/single-tap, Check Bible, normal progression, no stale
  overlays after teardown.

### D090 — Rotation games and elimination/impact polish (candidate)

Local: `node --test tests/{microgames,question-engine,journey,profile-store,app-testing}.test.mjs` — 110 passed. Full preview suite attempted: 110 pass, one integration file blocked by missing Scripture source. Preview/site builds and inventory validation blocked by missing local Scripture, Ajv and unrelated art; exact-head CI pending.

Owner checks in Dev Playground and during guided Challenge:
- Arrow: auto clockwise, tap to stop/resume; close stops snap, far stops stay put and disable Check Answer. Check only submits after alignment; retry retains both IDs/order.
- Wheel: hold to turn, release to stop; correct upper arc is graded only on Check Answer. Check long and two-line labels, phone with tools hidden, portrait/tablet, intentional side clipping, stationary overlay, modal interruption and static selection.
- Poke/Burn: hold across two wrong targets without repicking; drag release returns home; final survivor saves once and feedback follows both reactions. Miss/cancel/modal must not trigger another answer. Burn circles/edge/flame/particles and foot slower timing visually checked by owner.
- Guided state and dev tuning remain isolated; artwork remains owner-editable.

### D091 — Moving targets and rotation refinement (candidate)

Focused command: `node --test tests/{microgames,question-engine,journey,profile-store,app-testing}.test.mjs` — 116 passing. Full preview suite attempted: 116 passing; integration file blocked by missing local Scripture module. Preview/site builds and full asset inventory cannot complete in partial workspace (missing Scripture/dependencies/unrelated artwork). Chromium wrapper exists but browser executable is missing. CI and physical device acceptance pending.

Owner checks in Dev Playground and in normal guided Challenge:
- Fish: all four formats, two-line body, seams, colors, mirrored art/upright
  text, moving water, varied entry height and safe spacing. Catch from
  both directions and near edges; line attaches at eye, hook tip catches
  mouth, head leads upward, then feedback and retry.
- Cars: doubled rounded body, mirrored tire rotation and gentle bob,
  correct acceleration/poofs followed by feedback, immediate wrong popup.
- Bouncing: short 4-choice legend 2 by 2, long phrases adapt to full
  rows/three/two; T/F uses two icon targets without indicating correctness;
  collisions avoid overlap; colored splat even on wrong, stable retry.
- All: phone with tools visible/hidden, narrow landscape/tablet, no
  missed-tap penalty, modal and app-background pause, motion-off static
  answers, keyboard selection, tuning limits, no stale reactions.
- Rotation: white marker stays fixed behind ball; incorrect leaves
  stopped angle; Compact by default; longer labels balanced and spacing
  available; Question Area preset changes live without restarting game.

### D092 — Food Slice, Unscramble and moving-answer polish (candidate)

Focused `node --test tests/{microgames,question-engine,journey,profile-store,app-testing}.test.mjs` — 123 passing. Tests cover eligibility, bag/no-repeat, nonoverlapping scatter and fallback, duplicate letters, partial retry and final save, visible blob collision and legend packing, hook geometry/mirror, persistent correct splat and retirement of visible cars. Full preview suite attempted (123 passed, integration file blocked by missing local Scripture module). Full preview/site build and artwork inventory require the complete repository. Physical browser rendering is not verified; the thin slice trail mitigation must be checked on the original phone.

Owner checks in Dev Playground and normal guided Challenge:
- Food Slice: all four formats, stable correct-containing subset, short/long balanced labels, one pill per flight, no adjacent repeat, original T/F colors/alternation, misses, actual slice reaction and stationary preference.
- Unscramble: one-word and phrase-category correct word, fill blank, repeat letters, scattered large upper-case letters, randomized cascade, square progress, wrong popup without lost progress, final transfer and correct popup; resize, small field fallback, reduced motion and tab/keyboard.
- Bouncing: blobs meet at visible edges; T/F and letter blobs; 4/3 fit in two rows or use two; correct impact stays, wrong fades; verify other UI untouched.
- Fish: 1.5 body-height hook, mirrored left/right, eye/line attached; hook drops from above question, fish head leads offscreen over the question; verify water and readably sized text.
- Cars: longer labels have more horizontal space; inspect original vertical thin trail symptom on phone; correct zoom/poofs, other visible cars continue offscreen, no new entries, wrong immediately shows retry.
- All: modal/background pause, resize, restart, exit during result, no duplicate saves or progression. Test normal guided journey without resetting normal saved progress.

### D093 — Door Knock and D092 polish (candidate)

- Focused microgame tests: 68 passed, including three-knock boundary/switch, label exclusion, incorrect wobble, correct clip end before feedback, pause/teardown and failed-renderer fallback; legend, car width, splat particles and retrieval geometry. Full preview attempt: 126 passed, integration test file failed to load because this local snapshot lacks src/scripture/structured.mjs. Preview build fails for the same missing file; site build lacks Ajv; full artwork check lacks pre-existing banner-left.svg. Static/HTTP tests added for shipped model, dependency modules, import-map hash and content types; exact-head repository CI pending.
- Owner check on a physical phone: verify 2/3/4 door fit, front closed view, each knock compression, slow/switch resets, labels inert, correct opening final frame, wrong wobble, pause/return and fallback. Verify Bouncing third legend and particles, fish retrieval over prompt plus independent swim, car wheels spacing, Food Slice two-line corners, Unscramble contrast and transfer. Normal guided flow and real WebGL rendering not locally verified.
