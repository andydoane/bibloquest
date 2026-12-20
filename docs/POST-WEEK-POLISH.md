# Post-week polish — owner playthrough roadmap

**Status:** Proposed implementation order; owner completed a full OT55 week in the actual web app with #44 testing controls and supplied 23 numbered observations on 2026-12-18. This document captures the requested outcomes, proposed defaults and acceptance checks. PR #45 is documentation only; future PR numbers are planning slots, not commitments. Each implementation packet requires owner authorization and review. Preserve the real daily journey, approved curriculum and one-day limit; no additional testing skips. No launch or native build authorization.

## Milestone closure - December 20, 2026

**Current status: Complete; owner accepted.**

The owner confirmed completion of two full six-day
playthroughs and reported no remaining issues requiring
a third full-week playthrough.

- All 23 original observations have recorded implementations.
- All five additional refinements are accepted on physical iPhone.
- The latest local preview regression suite passed 247/247 tests.
- No known owner-reported playthrough defects remain.
- The owner explicitly concluded full-week acceptance testing.

Overall milestone acceptance does not establish that every
individual device, accessibility or recovery scenario was tested.
Unconfirmed supplementary checks remain on the pre-release
validation backlog rather than blocking further development.

The next development milestone is coordinated multi-story
and child-profile persistence architecture planning.

No production release or native build is authorized.

## Living completion tracker

Last updated: 2026-12-20.

This tracker is the current status reference for the owner's original
23 observations. The implementation packets below preserve the
original requirements, follow-up decisions and acceptance criteria.
Their proposed PR numbers are historical planning references.

Status definitions:

- Implemented: implementation is recorded in project history.
- Accepted: owner testing and acceptance are recorded.
- Pending: specific acceptance or verification remains outstanding.

Automated validation: the latest local preview regression suite
passed all 247 tests following Packet C. Earlier trail calibration
validation passed 241 tests and the owner confirmed green
Curriculum verification and Publish development workspace actions
at that milestone. Suite-level results do not establish individual
device acceptance for every item.

The owner has accepted the overall polish milestone.
The table retains individual acceptance evidence where recorded;
missing individual records are not outstanding known defects.

| # | Requested improvement | Implementation | Owner acceptance |
|---:|---|---|---|
| 1 | Upright BSB text in child-facing reading | Implemented | Not recorded |
| 2 | Charcoal Think About It background | Implemented | Not recorded |
| 3 | Expanded opening prayer bank | Implemented: 42 prompts | Wording approved; runtime acceptance not recorded |
| 4 | Story-path reading colors | Implemented | Not recorded |
| 5 | Gem pop, enlargement and shake | Implemented | Not recorded |
| 6 | Gentle reading and prayer pacing reminders | Implemented | Not recorded |
| 7 | Bible Bite cascading words | Implemented | Not recorded |
| 8 | Automatic advance after correct answers | Implemented | Not recorded |
| 9 | Small corner Check Bible button | Implemented | Not recorded |
| 10 | Lord's Prayer artwork and explanation | Implemented | Not recorded |
| 11 | Brown Footsteps particles | Implemented | Accepted |
| 12 | Vertically aligned corner controls | Implemented | Not recorded |
| 13 | Trail alignment tool and calibration | Implemented | Accepted |
| 14 | Daily completion screen | Implemented | Accepted on iPhone; iPad pending |
| 15 | Improved shared spacing | Implemented | Not recorded |
| 16 | Last Time artwork | Implemented | Not recorded |
| 17 | Drawn lines instead of underscores | Implemented | Not recorded |
| 18 | Think About It introduction wording | Implemented | Not recorded |
| 19 | Centered Check Answer button | Implemented | Not recorded |
| 20 | Correct/incorrect artwork shadows | Implemented | Not recorded |
| 21 | Revised Lord's Prayer entries | Implemented: 36 prompts | Wording approved; runtime acceptance not recorded |
| 22 | Day 6 prayer before final quiz | Implemented | Pending |
| 23 | Scrolling Scripture reference in rereading | Implemented | Not recorded |

### Implementation summary

All 23 original requests have recorded implementations.
No additional implementation is currently identified from the
original list unless acceptance testing reveals a defect.

Owner acceptance is tracked separately from implementation.
Do not interpret missing acceptance records as known defects.

### Accepted follow-up adjustments

- Footsteps particles: 1.125 u diameter and 3 u travel.
- Phone trail: 32 calibrated dots across six segments.
- Tablet trail: 36 calibrated dots across six segments.
- Existing checkpoint and chest positions retained.
- Trail regression test derives the drag starting position from
  current coordinates instead of assuming the original calibration.
- Owner visually accepted the calibrated trail.

### Acceptance refinements

The owner reported five refinements during acceptance testing
and indicated that everything else encountered was working as designed.

| ID | Refinement | Status |
|---|---|---|
| R01 | Prevent gem-word activation from shifting reading position | Accepted; owner reports PR #54 working on iPhone |
| R02 | Preserve Last Time question text after correct answers | Accepted locally and on iPhone |
| R03 | Set Challenge Check Bible button color to #ffc751 | Accepted locally and on iPhone |
| R04 | Simplify Fruit of the Spirit helper list | Accepted locally and on iPhone |
| R05 | Display only the current day's trail dot segment | Accepted locally and on iPhone |

#### R01 - Gem-word scroll stability

- Initial gem-word activation caused a small shift at the bottom of the
  reading panel, but not halfway down or during subsequent pulses.
- Inheriting white-space passed Brave simulation but did not resolve the
  physical iPhone behavior. Temporary diagnostics then failed preview CI
  because of assumptions about the test DOM; they are removed in this
  candidate.
- PR #54 correction: prepare neutral inline words and decorative
  letter overlays at mount, select a currently visible single-line word
  at cue time, and toggle paint/interaction without replacing text during
  cue or collection. Preserve eligibility, Word Help, reduced motion,
  gem persistence and teardown. The exact iPhone mechanism is unconfirmed.
- Targeted gem, journey, reading-engagement and story-review Node suites:
  40 passed. Owner subsequently confirmed PR #54 working on iPhone.
- Owner: open uncollected Bible and Think About It readings in isolated
  testing mode on iPhone; immediately scroll to the bottom and release,
  wait for first and repeated cues, then collect. Repeat at mid-scroll
  and with enlarged reading size. Content and Continue must not shift;
  verify Word Help, normal text selection, keyboard/reduced motion and
  completed-story review where available. These remain useful
  regression checks; individual results are not all recorded.
- R01 accepted on 2026-12-20. Development workflow lessons
  are recorded in D065.

#### Accepted refinement requirements

- R02: Keep Last Time question text unchanged after a correct answer.
  Preserve validation, progress and automatic advancement.
- R03: Use #ffc751 for the Challenge Check Bible corner button.
- R04: Fruit of the Spirit list must contain only Loving, Joyful,
  Peaceful, Patient, Kind, Good, Faithful, Gentle and Self-controlled.
- R05: Show only the current day's animated trail dot segment.
  Preserve checkpoint indicators, chest and calibrated coordinates.

#### Packet C - R05 trail progress map

- Only the current day's dot segment is displayed.
- Earlier segments remain hidden before, during and after animation.
- Static and reduced-motion maps show only the reached day's segment.
- Checkpoint completion indicators, chest and calibrated coordinates
  remain unchanged.
- No changes to saved journey progress or Footsteps mechanics.
- All 11 targeted trail tests and 247 preview tests passed.
- Owner confirmed successful local visual testing on Day 4.
- Owner confirmed successful physical iPhone verification.

All five acceptance refinements are implemented and accepted.
On 2026-12-20 the owner confirmed R02-R05 passed the
combined physical iPhone acceptance session.
R01 was previously accepted on iPhone.
Overall full-week acceptance is complete by owner decision.

### Milestone acceptance

- [x] Owner completed two full six-day playthroughs.
- [x] Implement all 23 original observations.
- [x] Implement and accept R01-R05 on physical iPhone.
- [x] Pass the latest 247-test preview regression suite.
- [x] Obtain owner approval to conclude full-week testing.
- [x] Close the post-week polish milestone.

A third full-week playthrough is not required unless a
subsequent defect or foundational change warrants one.

### Deferred supplementary validation

The following checks are retained where individual verification
has not been explicitly recorded. They are not known defects
or blockers to the next development milestone.

- [ ] Explicit Day 5 and Day 6 activity sequence verification.
- [ ] Refresh and resume around prayer and quiz checkoff.
- [ ] Normal calendar gating and isolated QA progression.
- [ ] Final key, chest discovery and Vault restoration.
- [ ] Completed-story review.
- [ ] iPad layout.
- [ ] Reduced-motion behavior.
- [ ] Individual regression checks where appropriate.

Revisit relevant checks during future development and
pre-release validation. Record only checks actually performed.

## Implementation packets

| Proposed PR | Focus | Owner feedback numbers |
|---|---|---|
| #46 | Reading identity, theme and review navigation | 1, 2, 4, 18, 23 |
| #47 | Shared question controls, spacing and typography | 8, 9, 12, 15, 17, 19, 20 |
| #48 | Reading engagement, motion and gentle pacing | 5, 6, 7 |
| #49 | Prayer prompts, explanations and owner artwork | 3, 10, 16, 21 |
| #50 | Day 6 sequencing and daily completion screen | 14, 22 |
| #51 | Trail interaction and calibration tools | 11, 13 |

These assignments cover all 23 observations exactly once. Keep each packet narrowly reviewable; avoid blocking unrelated code while waiting for owner art or editorial review. Shared UI changes should benefit future stories and trail/game variants rather than hard-code OT55. Art/color tokens follow [DESIGN-BIBLE.md](DESIGN-BIBLE.md#canonical-color-palette).

## #46 — Reading identity, theme and review navigation

**Implementation candidate:** D057 in PR #46; 97 targeted tests passed, exact-head CI and owner device acceptance pending at commit.

- **1 — BSB italics:** make publisher-supplied italicized words upright in child-facing Scripture (daily Bible, Check Bible/help, completed-story rereading). Do not remove words or modify the canonical USJ corpus, span selection, excerpt boundaries, omission markers, verse numbers, attribution, or offsets/Word Help anchors. Preserve the original formatting in the editorial Studio and deliberate italics in author-written Think About It/explanations. Implement a shared presentation-only option rather than normalizing all content.
- **2 — Think About It:** change daily Think page to charcoal like the combined review's Think section; off-white reading text and appropriately contrasting path-colored accents/header/banner. Maintain Bible's light reading panel and existing adjustable type.
- **4 — Story path palette:** derive the devotional reading-related surfaces and accents from the story's configured path, rather than a hardcoded green. OT55 is Path 3 orange (`#ffa351`); account for all six path colors and contrast. Apply consistently to Bible, Think accents, Get Ready, Bible Bite, Prayer Time, Story Info and combined rereading as appropriate; preserve intentional charcoal, cream, quiz, trail and treasure surface identities. Keep developer theme inspection usable.
- **18 — Instruction wording:** replace the duplicate “Think About It” in its introductory modal with a useful invitation, e.g. “Read the explanation and consider what God is teaching you through this passage.” Exact copy for owner review; no change to approved explanation text.
- **23 — Combined rereading:** recommendation: keep a compact shared navigation header (back, wordmark, Aa) fixed, but move the Bible art/reference banner into the scrollable Scripture section. As Scripture scrolls out of view, its reference and Bible art leave with it; the existing charcoal Think About It section and its own heading/icon then identify the content. Do not show a sticky Bible reference over the explanation. Keep Day X of 6 arrows, Exit Story, Word Help, Aa, collected/missed gems, and read-only completion semantics. Keep fixed daily activity headers where not misleading.

**Acceptance:** compare OT55 day-one “he had” in child reading and Studio; verify exact projected text, gaps, partial selections and author italic emphasis; check Word Help and both reading modes. Test path-derived contrast for all themes, 390px phone and iPad, normal and enlarged reading type, scroll from Scripture into Think and back, day boundaries and navigation. No source or progress changes.

## #47 — Shared question controls, spacing and typography

- **8 — Automatic next question:** on correct popup completion plus a brief beat (proposed ~0.5s after feedback), acknowledge once and advance daily Challenge (standard or microgame) to next question or its normal checklist. For solved interactive Last Time, auto-advance to its normal checkoff only when Get Ready is otherwise complete; do not bypass any reading/prompt or checklist acknowledgment. No new Continue tap after a correct-answer popup. Incorrect answers remain gentle retries. The finale's distinct full-screen point/result feedback and final summary Continue remain deliberate for now (confirm if owner also wants those automated). Save answers before feedback, guard stale callbacks, repeated taps, backgrounding/modal pause and resume of an answered-but-unacknowledged question.
- **9 — Check Bible:** use the existing finale Bible art in a small, accessible corner control at bottom left, same dimensions as the shared info control. Keep question help passage, Word Help and return-to-question behavior; no button when help is unavailable.
- **19 — Check Answer:** move multiple-select submission to the centered primary action slot; other explicit-submit formats use the same shared slot when appropriate. Keep select/deselect and retry semantics. Avoid duplicate or obscured primary actions, and retain existing microgame play clearance.
- **12 — Shared footer alignment:** align left Bible/info and right info buttons on the primary action's vertical centerline (including Trail/Footsteps); keep primary pill independently centered and ensure usable hit targets on phone/tablet, landscape and safe-area layouts. Reuse shell, not per-screen offsets.
- **15 — Spacing:** introduce shared height/typography-relative layout spacing tokens and apply consistent paragraph/section/action separation, particularly more breathing space after Last Time answer pills before Continue (including visual preview or any retained manual action). Avoid fixed pixel gaps or redundant blank margins.
- **17 — Drawn blanks:** replace visible underscore runs in Last Time, fill-in-the-blank questions and prayer/petition prompts with a rendered line; audit other child-facing placeholders. Match the apparent stroke of lowercase “l” in the actual Nunito size/weight using a font-relative stroke token, responsive length/line wrapping and `currentColor`. Keep source wording and answer engine's underscore tokens unchanged; reveal filled answer normally and give accessible “blank” wording. These are not required text fields or stored prayers.
- **20 — Feedback artwork:** add consistent subtle drop shadow to standard correct/incorrect images, not a second outline or whole-screen dimming; preserve the shared particle/feedback behavior and reduced-motion policy.

**Owner follow-up additions (2026-12-19):** temporarily link the workspace Play BibloQuest button to the explicit QA URL; keep the normal app URL and separate production progress untouched. Combined rereading must reuse the daily Bible rounded patterned header and overlapping Bible icon, fixed above the single scroll region. The exact reference banner and all Scripture/Think/navigation content scroll; this supersedes #46's compact header and scrolling Bible icon, not its reference fix.

**Acceptance:** test Last Time days 2–6, all eight question formats including multiple-select and microgame, correct/wrong, quick taps, interruption and reload, help/modal lifecycle and return, no residual timer from prior question, accurate progress/checkoff, contrast and text fit. Inspect shared centered controls with left/right corner controls on phone/iPad, Trail and challenge; verify drawn blanks at several text sizes/weights.

## #48 — Reading engagement, motion and gentle pacing

- **5 — Gem reward:** keep the current subtle one-second word cue and optional, persistent once-per-slot award. Start the actual gem image at its selected word, pop/travel to a visible position and scale up to the size of the shared correct-answer popup, then give it a short shake before clearing. Use the shared effect/feedback size and viewport positioning, save before motion, avoid clipping as the user scrolls, keep reading accessible. No change to gem assets, slot geometry, reward rules or text.
- **7 — Bible Bite:** reveal the words in a short first-to-last cascade, each word popping in at its final layout position. Reserve the text layout from the start (no word/line jump or altered wrapping); keep exact text, readable automatic sizing and scroll fallback. Replay only on a new entry as appropriate, not on resize. A reduced-motion setting shows all words immediately.
- **6 — Gentle reading/prayer reminders:** measure only active foreground time on the current new daily Bible and Think reading surfaces; exclude background/hidden time, instruction/Word Help modals and other inactive time. Base the threshold on visible assigned text word count, excluding headings, verse numbers, attribution and buttons. **Proposed initial tuning, not a literacy standard:** a deliberately lenient 300 words/minute (5 words/sec), bounded to 5–45 seconds, so 100 words suggests 20s; a separate short Prayer Time threshold (e.g. 10 active seconds) rather than timing a prayer by its printed word count. Prompt only on a too-early Continue tap, never interrupt while reading/praying. Example reading copy: “Take a little time to read and think about what God is saying.” Prayer copy: “Take a moment to talk to God before you move on.” Offer **Keep Reading / Continue Anyway** or **Keep Praying / Continue Anyway**, with at most one reminder per activity visit (avoid repeated nagging on reattempt/resume). Keep actual checkoff and all timing non-blocking; do not judge prayer/literacy, require waiting, track speed/score, collect private responses or gate gems/treasure. Exclude completed-story rereading, checklist review, Check Bible and Bible Bite from the reminder. Exact thresholds, copy and whether opening prayer needs a separate reminder are owner-tuning choices. Implement a shared, storage-free active-time helper with deterministic test clock rather than adding telemetry or a new service.

**#48 candidate tuning (2026-12-19):** the gem lands at the larger shared daily Challenge correct-answer size, centered on the app, with 1.2s pop/shake/fade (450ms static in reduced motion). Bible Bite word stagger is 55ms up to a total 900ms onset spread, with 310ms pops; redraws do not replay. Pacing uses 5 words/sec, 5–45s bounds, 10s dedicated Prayer Time, one encouragement per visit with immediate Continue Anyway or Keep Reading/Praying. Count selected verse blocks and explanation non-heading blocks, omit metadata, and suspend on modal, background, pagehide or loss of window focus. These are owner-review tuning defaults, not required reading or prayer times; opening prayer and Last Time remain unchanged. Visit state is in-memory only; a truly new visit/reload starts fresh.

**Acceptance:** short/long Bible and Think passages, rapid scroll/Continue and normal reading, Prayer Time quick/normal Continue, hidden/modal time and continued progress, review exempt; confirm no lockout or new score. Verify gem origin, size, shake, restored reading layout, once-only persistence and reduced motion. Verify Bible Bite cascade at narrow/wide widths, no text reflow, back/resizing/teardown and readable static accessibility.

## #49 — Prayer prompts, explanations and owner artwork

- **3 — Opening prayer bank:** research trusted pastor/church/ministry resources for recommended Scripture-based prayers before devotional reading. Capture a concise source list (author, title, link and relevant scriptural theme), synthesize in original child-friendly wording rather than copying a published prayer bank. Suggested first bank ~30–50 short, varied prompts (understanding, teachability, attention, love of God's Word, obedience/application, gratitude, dependence on God); number/themes are proposed, not editorial decisions. Submit draft prompts and sources for owner theological/wording review before using them. Use a single shared approved data bank, stable prompt within the current day across redraw/resume and avoid unnecessary repetition through a quest; no fabricated personal prayers or new response storage. Keep opening prompts distinct from the passage-specific Prayer Time and Lord's Prayer petitions.
- **10 — Lord's Prayer art and info:** owner will provide the icon PNG above the Lord's Prayer prompt. Make the Lord's Prayer banner an accessible button (same visual style) opening a shared explanatory modal describing that Jesus taught his disciples to pray and that BibloQuest uses one of six parts each day to guide prayer; wording/scripture reference (e.g. Matthew 6:9–13) subject to owner approval. Include six categories in a child-friendly explanation if desired; no mandatory prayer input. Preserve prompt order.
- **16 — Last Time art:** owner will provide a separate Last Time icon PNG above the recap section (days 2–6); retain Story Intro image on day one. Use shared art sizing, register asset in manifest, local/static/site allowlists and docs.
- **21 — Lord's Prayer entries:** owner edits the existing six representative petition entries and ideally reviews the full bank from the original prayer guide separately. Provide a clear editable source/format and side-by-side preview of the six category labels and prompts, preserving stable petition keys. Only use owner-approved wording; keep passage-specific prayer and approved OT55 export unchanged unless a separate approved content export is provided. Retain #47's drawn blanks. Research, theological review and supplied artwork are dependencies; do not invent replacement icons or quietly rewrite curriculum.

**Acceptance:** owner reviews prompt source notes and exact text, all six days show distinct stable opening prompts and correct approved Lord's Prayer category, day-one intro vs Last Time art, banner accessible by touch/keyboard, explanation dismisses back to same content, responsive icon/spacing, assets verified. No new analytics, prayer journal or prayer gating. If editorial/art inputs are delayed, agree a split or defer that portion; do not delay unrelated scoped packets.

**#49 owner follow-up (2026-12-19):** simplify the early-Continue dialog to just Keep Reading or Keep Praying. Dismissal stays on the current activity; a second Continue tap proceeds immediately, even below the threshold. Same once-per-visit policy, no waiting gate. Add the parent-only activity-time/first-answer stats proposal to [Ideas I006](IDEAS.md); this packet does not implement tracking or parent access.

**#49 review-first packet:** owner requests the researched bank and editable six-petition review before activation. See [Prayer prompts review](PRAYER-PROMPTS-REVIEW.md) for 42 original draft prompts, source themes, current six entries and replacement columns, explanation copy, proposed shared-bank selection, and recommended icon paths. The new Lord's Prayer banner opens the shared explanatory dialog now; existing opening and petition prompts remain unchanged. The two owner PNGs are not present at the base, so integrate them separately when supplied, with approved prompt rotation and wording after editorial review. No art substitutes or draft bank in the child build.

## #50 — Authorized prayer follow-up (owner review completed)
Owner supplied exact revised 42 opening prompts, approved expanded 36 petition prompts and separate hints, and supplied both PNGs. Activate the banks with deterministic catalog/day selection; preserve approved reading-specific prayers and current journey state. Matthew 6:9–13 remains in the shared explanatory modal with a tappable reference and return page. Drawn blanks remain spoken invitations, singular/plural hints are below the prayer (no parentheses except owner-approved persecution definition). Commands and fruit helpers are optional; parent list, journaling, stats and all data collection remain ideas. Register the exact two owner assets. This additional packet moves the remaining PR numbers to #51 (day six/completion) and #52 (trail); no change to their scopes.

## #51 — Day 6 sequencing and daily completion screen

- **22 — Prayer before finale:** days 1–5 keep Get Ready → Bible → Think/Bible Bite → Challenge → Prayer → Trail. Day 6: Get Ready → Bible → Think/Bible Bite → Prayer → final Quiz (Challenge) → Trail → final key → treasure. Checklist rows, active labels, icons, pending checkoff, reviewable activities and resume/instruction logic all use the same day-aware activity order; retain final quiz scoring/Bible help, exactly-once key/award and Vault. `journey.mjs` currently stores positional steps and assumes a fixed order; do not just swap rendered labels. Use a shared day-aware order for state validation and UI. **Owner decision (2026-12-19):** Backward compatibility with existing test journeys is not required. The owner is the only user and resets progress before testing. Implement one day-aware activity order without legacy sequencing or migration logic. Preserve normal save/resume behavior within the new version. Do not automatically reset progress.
- **14 — See You Tomorrow (owner-approved design, 2026-12-19):** Reuse the story title screen's framed story artwork, current collected jewels, path-colored patterned background, and shared back/menu controls. Below the artwork, display a charcoal circle with an off-white checkmark using the existing shared pop animation, followed by large off-white "Day X Complete!" text with shadow. Use a single charcoal "See You Tomorrow" pill with off-white text that returns to the main screen. No separate Main Screen button, additional progress indicators, explanatory text or new artwork assets. Retain Advance to Next Day in testing mode only. Preserve calendar gating and the distinct Day 6 treasure celebration. Honor reduced-motion behavior.

**Owner-approved navigation refinement (2026-12-19):** Treat the Day X Complete screen as a celebration shown immediately after daily completion, not as a regular navigation destination. Its See You Tomorrow button returns to Welcome. During the daily waiting period, the Story Title screen displays noninteractive "Day X Complete!" text using shared story-title typography instead of a See You Tomorrow button. Summary and completed day review remain available. Continue Story returns when the next day becomes available. Preserve calendar gating, saved progress and final treasure access.

**Acceptance:** test Day 5 and new Day 6 checklist order and reload at every boundary (before/after prayer, during quiz, solved/awaiting checkoff, trail, pending/earned/revealed treasure). Use fresh test journeys. Verify save/resume at every activity boundary using the new sequence. Legacy snapshot compatibility and migration testing are not required. Test actual-app normal gate and waiting screen in both actual and testing URLs, day rollover, no advance from unfinished day or past Day 6, phone/iPad, Vault and final reward resume.

## #52 — Trail interaction and calibration tools

- **11 — Footsteps particles:** on each accepted new footprint, emit a small burst of circular brown particles from the footprint's actual position, using five solid circles alternating #965b35 and #df9758, .45 u diameter, 2 u travel and a 350 ms fade via shared effects. At most four bursts are live (oldest replaced). Keep footprint, movement and accepted-count timing independent of visual effect. Bound effects for rapid taps, no burst for wrong/duplicate inputs or restored steps, reduced-motion/static behavior, no leak on exit.
- **13 — Trail alignment tool:** existing Developer Playground → Trail Designer already taps to add/edit dot segments, but checkpoints are fixed in layout. Extend/clarify it into a practical calibration tool: select phone/tablet art and day/segment, edit both normalized checkpoint centers (including final chest destination as appropriate) and ordered dot positions, with visible markers, drag/tap and coordinate/nudge controls, undo/reset segment, preview actual runtime overlay/animation, and copy/export both checkpoint and dot coordinates (keep previous dot export compatibility if useful). Separate drafts for aspect variants; no writes to saved journey or committed art until owner sends/approves coordinates. Use `normalizedPoint` and production `mapScene` geometry, preserving current coordinates by default. Supply short access instructions to owner and explain how to hand back exports.

**Candidate implementation (D063):** Developer Playground → Trail Designer: select Artwork and Segment, then Dots or Checkpoint. Tap blank path to append or move the selected checkpoint, drag an existing point without reordering, or select and edit X/Y (0–1) and use arrow nudges (.001). Undo, Delete dot, Clear dots and Reset segment (both checkpoint and dots) affect only the selected segment. Preview uses the runtime map; Edit returns to calibration. Export copies the selected variant as JSON containing `variant`, all six `points` in day order (sixth is chest), and six ordered `segments`. Copy the selectable export if the clipboard is unavailable. Export both variants before refreshing; drafts are memory-only. Supply both JSON exports for the next calibration implementation task; committed coordinates remain unchanged.

**Acceptance:** verify particles spawn only on successful new prints, not on resume, no changes to 50 steps or timing, no stale effects in other views. On each map variant, calibrate at different viewport sizes; click/drag/nudge boundaries, correct travel order, undo/reset, validate JSON round-trip and overlay preview; no modification of normal/test progress. Owner supplies/approves final coordinates, including independent phone and tablet positioning.

## Validation and release gate

For each packet, start from latest merged main, update the living handoff and affected design/architecture/testing decisions; run relevant Node regressions, full `npm run test:preview` and `npm run test:site`, curriculum/Scripture/Studio CI, and artwork hash checks when applicable. Include exact owner-device test instructions; local Node tests do not prove responsive browser rendering. Use the isolated `app.html?testing=1` for the next real-app full-week playthrough and developer Playground for targeted cases, then verify normal URL still has unchanged one-day gating and progress. Merge only after owner review.

After the six packets, a fresh real-app six-day acceptance pass with no activity skips is the exit gate; note residual polish separately. Then resume owner-led story-specific/profile persistence, second playable story and actual PWA installation/offline/browser testing before native integration. No bulk conversion, production release, new accounts, journal, or analytics are in this polish roadmap.
