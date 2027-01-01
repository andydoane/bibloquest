# BibloQuest — Living Project Handoff

## Owner-editable artwork policy

Owner-editable artwork: the owner may replace, optimize or resize existing images without updating hashes or exact pixel dimensions. Keep filenames, formats, required SVG IDs, proportions and alignment compatible with runtime use. Agents must not alter supplied artwork without owner authorization. The legacy `docs/prototype-assets.sha256` file is a path inventory; its hashes are historical provenance, not validation requirements. New artwork still requires registration where applicable. Scripture and curriculum integrity checks remain unchanged.


## Current status — January 1, 2027

### D093 — Door knock and D092 refinements (candidate PR)

Main at start: `acc0a07e5ed9`; D092 merged and owner-tested. D093 adds CM19
using the owner’s GLB and unmodified local Three.js r188. Responsive two to four
doors; three timely same-door taps; no visible count; labels are not targets.
Correct opens once and stays open before the shared popup; incorrect closed
door wobbles. Single renderer, pause/cleanup, accessible static fallback.

Bouncing: equal third half-width legend, correct-only 200 ms splat and colored
circle burst. Fish: taut retrieval, other fish keep moving. Cars: minimum five
wheel widths. Food Slice: two-line corners match single-line radius. Unscramble:
owner squircle tiles with white/charcoal glyphs.

68 microgame tests and 126 total locally runnable preview tests passed.
Full integration/build/asset inventory cannot run from incomplete snapshot;
see TESTING.md. Normal guided-device playthrough, WebGL/browser appearance and
exact-head CI remain pending. No new curriculum, reward or storage fields.
19 single-answer games have candidate implementations; four multi-answer
defaults unchanged; Trail Jump polish still deferred.

### D092 — Final planned single-answer microgames and D091 polish (candidate PR)

Verified main `9cafd14dc7e0`: D091 PR #75 merged and owner tested.
D092 implements the last two planned games/features plus the owner's
three moving-game refinements.

- CM17 Food Slice: all four single-answer formats, up to three stable
  authored choices, one airborne pill and a shuffled nonrepeating bag;
  retains True/False alternating lanes and original split behavior.
- CM18 Unscramble: single alphabetic correct word in One Word, Phrase
  and Fill Blank, no decoy letters, staggered rainbow upper-case
  scattering, yellow progress squares, interchangeable duplicate
  letters, preserved progress on wrong tap, save once on completion.
- CM16 Bouncing: two legend rows maximum, visible elliptical collision
  envelope, exact owner Verse Splat impact mask; retain correct splat,
  fade wrong. CM09 Fish: 1.5x body-height hook, mirrored left catch and
  screen-level foreground hook, living line and fish lift. CM10 Cars:
  greater text padding, scoped compositor mitigation for thin trails,
  already-visible other cars keep moving until offscreen.
- Focused Node tests: 123 passing. Full preview suite: 123 passed,
  integration file blocked by missing local Scripture module. Preview/site
  builds and full asset verification blocked by incomplete local snapshot;
  real browser/device checks and exact-head CI pending. See TESTING.md.
- All 18 planned single-answer microgames now implemented as candidates;
  normal guided-device playthrough and final owner acceptance remain.
  Existing four multi-answer default presentations stay unchanged.
  No new curriculum fields, game-specific rewards or storage migration.
  Trail Jump polish remains deferred.

### D082 — Trail Jump and activity rotation (owner-tested)

Verified main `91e6e7621079` and no open PRs at start. Owner confirms
D081 thirteen Story Path covers are working; D080 paths and D079 Finale
finishing touches remain owner-accepted. Earlier outstanding focused
checks remain below.

- Second trail game: automatic walking and tap-to-jump, three owner pit
  variants under grass, mirrored shoe, shared dirt particles (double on
  jump landing), forgiving fall/blinking recovery, 30 seconds of travel.
  Progress pauses during fall, recovery and modal/background time.
- Registry-driven six-day shuffled bag, saved on first trail entry;
  exhaust games before repeating and avoid consecutive repeats. With
  two games, they alternate from a random start. Future registered
  games participate in new quests automatically. No special migration
  or reshuffling of prior-version test saves.
- Existing Footsteps and shared day 1–5 map/checkoff, day 6 final key,
  calendar gate, rewards and QA isolation retained. Timed progress
  persists in batches and on pause/exit; resume starts with safe scenery.
- Playground selects either activity, with Trail Jump timing/geometry
  controls, forced pit and collision display. Tune defaults in
  `src/child/trail/trail-jump/config.mjs`; effects use shared shell.
  Shoe cosmetics are a future idea only (IDEAS.md).
- Local: 130/130 targeted child tests, 18/18 trail artwork hashes,
  changed module syntax and HTML entry/selector checks pass. Full
  static/HTTP and curriculum integration were deferred to repository CI.
  See TESTING.md D082.
- PR #66: owner confirms Trail Jump is working and sufficiently
  functional for now. Additional gameplay polish is deferred.
  Specific physical-device acceptance remains unconfirmed.
  Challenge microgame development is the next priority.

### Recent authoring refinements — D072–D075

- D075: Maker assigns the first available unique item/answer ID
  after deletion for seven formats. Sequence checks array order,
  not ID numbering. Existing assignments, validation and approved
  content are unchanged. Owner reports 16/16 Maker tests passed.
  Manual delete/re-add passed for Sequence and Multiple Select;
  remaining five checks intentionally deferred until encountered
  during authoring (TESTING.md D075). No automatic repair of old duplicates.
- D074: two default Daily Challenge questions (Days 1–5);
  13/13 Maker tests passed locally and owner verified the UI.
- D073: direct GitHub quiz import by Lesson ID with confirmation,
  validation and manual-file fallback; authoring-only network access.
- D072: merged Story Reference field in Maker and Review Studio;
  child story-level display prefers authored text with legacy chapter
  fallback. Existing approved lessons can be reapproved with their
  desired reference; exact daily readings and progress are unchanged.
- Later authoring-related CI and any outstanding device/UI checks
  remain distinct from the local owner-reported results above.

D070 Challenge refinements merged in PR #58 after passing Windows/Ubuntu curriculum, preview and static workspace checks and Scripture verification. Owner reports the Actions finished; physical iPhone acceptance remains pending (TESTING.md D070). D071 authoring refinements are on main, tested and owner-accepted. Owner renamed OT05 story artwork and reports that it is selectable; OT05 joins OT55 and NT03.

D067 and D069 authoring changes are owner-accepted. D068 multi-story support is working. D066 device acceptance remains unconfirmed. Post-week polish and two full six-day playthroughs are owner-accepted; no third OT55 full-week test needed.

## Latest accepted local implementation — D069

- Independent, brief, spoiler-free Story Summary, separate from the Day 1 introduction.
- Optional top-level `storySummary` in schema v1 preserves compatibility with existing curriculum. New approvals require a nonblank summary.
- Lesson Maker includes Story Summary in Lesson Overview above Important Idea.
- Review Studio includes Story Summary in Lesson details below Lesson title. Editing it invalidates only the Lesson details section review.
- Shared local/static child projection includes the authored summary. Older lessons without one temporarily fall back to the Day 1 introduction.
- Both authoring tools can reopen approved curriculum as editable drafts. Review Studio preserves the imported original independently. Working drafts discard previous approval metadata and require fresh review and approval.
- OT55 and NT03 have been reapproved with independently authored summaries. Owner confirmed both summaries display correctly in the local child app.
- No changes to gameplay, navigation, visual design, Scripture content or progress storage were required.
- Final owner-local validation: 4/4 curriculum artifacts valid; Maker 8/8, curriculum 88/88, Review Studio 51/51, preview 262/262 and site 2/2 tests passed. Static site build successful. Total 411 passing automated test executions, including repeated tests within the preview suite.
- Implementation completed entirely in Instant through incremental owner-applied edits and testing, without an automated PR.
- D069 documentation is on main. Local acceptance does not establish physical-device acceptance or production release authorization.

## Multi-story foundation — D068

- Multi-story and profile-ready storage foundation implemented through PR #57 and reported working by the owner.
- Preserves 123 stable stories (thirteen paths in D080), independent journeys, profile-wide gems and Vault, and completed-content review. No multiple-profile UI yet.
- Automatic registration from validated approved JSON and two same-ID PNGs using shared local/static preparation. OT55 and NT03 are available locally. No manual registry changes are required for additional stories.
- Child-facing availability states are Coming Soon, Available and Completed.
- New normal and QA versioned profile keys preserve legacy saved state. Daily reservation prevents same-day quest switching from bypassing the daily allowance.
- One active quest per child; paused story progress and earned rewards are retained. The existing calibrated trail is reused for all stories.
- Initial targeted implementation tests passed 53/53. Subsequent owner-local D069 regression testing also passed, including profile storage and automatic story discovery.
- Remaining focused device acceptance should follow TESTING.md D068.
- Owner intends to add and test another one or two lessons before implementing multiple child profiles.

## Previous candidate implementation — D066

- Automated PR based on verified main commit `717ded2bf182`; owner review,
  CI, Pages publication and iPhone acceptance remain pending.
- Bible Time and Story Reading use one shared fixed Bible/navigation header
  and scrolling path-themed reference banners. Bible Time remains tan;
  combined review retains the charcoal Think section. CSS supplies paper
  and charcoal elastic-scroll edge colors; actual Safari verification is
  required.
- Child Scripture projection groups selected spans using canonical verse
  adjacency. Same-chapter omissions retain dot dividers; consecutive
  chapters have no divider; disjoint chapters/books get another banner.
  Shared Bible help uses the same groups. Review Studio, Lord's Prayer,
  approved content, gem slots and saved progress are unchanged.
- Visual Preview → Developer Playground → Scripture Reading has five
  isolated canonical specimens, including Check Bible. No lesson or
  normal-app progress changes are needed to test these examples.
- Local Node: 90/90 targeted child tests passed. An additional direct
  projection check using the repository's canonical GEN, EXO, ROM, MAT and
  1SA records passed all five examples and confirmed all six OT55 daily
  blocks and labels. Changed runtime modules passed syntax checks.
- Full integration/Review Studio/curriculum/site/Scripture builds and tests
  were unavailable in the selective source workspace: offline npm
  dependency installation failed (uncached require-from-string); full
  corpus/artwork was not collected. GitHub Actions must verify these checks.
- Device acceptance: follow TESTING.md D066 (no third full-week playthrough).
  Multi-story support and further curriculum development have since
  proceeded under D068 and D069. Focused device acceptance remains
  outstanding unless separately confirmed by the owner.

## Latest accepted implementation — R01 reading-gem scroll stability

- Owner observed an initial cue shift on physical iPhone even after the
  white-space CSS correction passed Brave simulation.
- PR #54 removed temporary diagnostics and prepares neutral whole-word wrappers
  at mount. First/repeated cues and collection leave the inline DOM
  intact; teardown restores the original text. Only currently visible
  single-line words can be chosen; Word Help, awards, keyboard, and
  reduced motion remain supported.
- Local Node validation for PR #54: 40 targeted tests passed.
  Chromium smoke testing was unavailable in the implementation
  environment.
- Owner subsequently confirmed PR #54 working on iPhone.
  R01 is accepted; the precise browser layout mechanism remains
  unconfirmed. No broader device acceptance is inferred.
- R01 requires no further implementation.
- R02-R05 are accepted locally and on physical iPhone.

## Latest accepted implementation - Packet C (R05)

- The Trail Progress Map displays only the current day's dot segment.
- Earlier segments remain hidden throughout the animation.
- Static and reduced-motion maps show only the reached day's segment.
- Checkpoints, chest, calibrated coordinates and saved progress
  remain unchanged.
- Targeted trail tests: 11/11 passed.
- Full preview regression suite: 247/247 passed.
- Owner confirmed successful Day 4 local visual acceptance.
- Owner confirmed successful physical iPhone verification.

## Accepted implementation - Packet B (R02-R04)

- R02 preserves the original Last Time prompt nodes during
  answer feedback, while retaining validation, saved progress
  and automatic advancement.
- Ordinary fill-blank questions and completed-story review
  retain their existing behavior.
- R03 applies canonical yellow (#ffc751) to the Challenge
  Check Bible corner button.
- R04 displays only the nine approved descriptive qualities
  in the Fruit of the Spirit helper.
- Regression coverage verifies stable Last Time prompt nodes
  and the exact nine-item helper list.
- Owner reports 243/243 preview tests passed.
- Owner locally accepted all three refinements, including
  the Fruit of the Spirit helper on OT55 Day 3.
- Owner confirmed all three refinements passed on physical iPhone.

## Previous implementation — Trail interaction and calibration (D063)

PR #53 implemented the focused D056 items 11/13.
The owner subsequently tested the functionality locally.
This does not establish production release authorization.

- Footsteps emits five short circular brown particles at each accepted new
  footprint, in the moving world using shared effects. No change to the
  walking count, timing, resume, key or arrival celebration. Bounded to
  four bursts, cleared on pause/exit, suppressed for reduced motion.
- Developer Playground → Trail Designer now edits checkpoints and chest,
  as well as ordered dots: tap, drag, numeric coordinates, .001 nudges,
  undo/delete/clear/reset, runtime preview and copy/selectable JSON export.
  Separate in-memory drafts; no journey or committed coordinate changes.
- Historical PR #53 validation: 9 trail tests and 122 executable preview
  tests passed; all 70 asset hashes passed. Integration and site tests
  were blocked in the implementation environment by unavailable Ajv
  dependencies. These are historical results and limitations, not
  confirmed current blockers in the owner's environment.
- Owner confirmed green GitHub Actions after the trail regression fix.
- D062: owner verified daily completion layout/navigation on iPhone.
  Overall full-week acceptance is now complete by owner decision.
  Individual sequencing verification remains on the supplementary
  validation backlog where not explicitly recorded.

## Current development workflow (D064 and D065)

- Default to Instant and Scripted Local Development.
- Discuss scope, collect source files using PowerShell ZIP commands,
  plan manageable steps, apply validated scripts, test and review.
- Owner-managed incremental changes may occur directly on main.
- Owner controls commits and pushes; scripts never perform these actions.
- Recommend escalation only for a specific obstacle that smaller tasks cannot reasonably resolve, and obtain owner approval.
- Follow DEVELOPMENT-WORKFLOW.md for script safety and rollback.
- Investigate relevant execution paths before proposing corrections.
- Reassess the underlying cause after an unsuccessful fix.
- Group compatible changes, reuse verified source and validate
  temporary diagnostics before requesting commits.
- Choose implementation method independently of reasoning effort.
- D087 was planned in Instant, then explicitly authorized for Medium PR
  implementation; owner retains approval and merge authority.
- Evaluate D065 through actual Instant development tasks rather
  than another extensive readiness audit.

## Latest owner feedback

- PR #53 trail functionality was tested in the owner's local clone.
- Footsteps dirt particles increased from .45 u to 1.125 u diameter
  and from 2 u to 3 u travel. Owner tested and accepted the adjustment.
- Trail Designer calibration and export workflow completed successfully.
- Phone trail calibrated with 32 dots across six daily segments.
- Tablet trail calibrated with 36 dots across six daily segments.
- Existing checkpoint and chest positions retained.
- Owner visually tested and accepted the calibrated trail.
- Initial CI failures were caused by a regression test assuming the
  previous first-dot position. The test now derives its starting
  position from the current coordinates.
- All 241 local preview tests passed after the test correction.
- Owner confirmed both Curriculum verification and Publish development workspace passed.

## Documentation readiness

The Instant Readiness Audit established current-state architecture,
task-specific source lookup, dependency guidance, documentation
maintenance rules and proportional validation procedures.

A fresh Instant chat passed the documentation-assisted planning
test across six development scenarios of increasing complexity.

Use PROJECT-MAP.md to identify relevant source files and tests.
The audit is a historical investigation record, not required
routine reading. Final documentation review and commit remain
owner-managed.

## Next tasks

1. Review D088 CI and complete owner testing, then agree Phase 4
   (Poke, Burn, Step) using CHALLENGE-MICROGAMES.md. Continue curriculum
   authoring in parallel. Defer further Trail Jump polish.
2. Perform focused D070 physical iPhone acceptance; continue adding and
   testing approved lessons using the Instant curriculum workflow.
3. Complete outstanding focused D066 and D068 device acceptance.
4. Design and implement multiple local child profiles when authorized.
   Consult BibloZoo's ios-prep branch for profile-screen design consistency.
5. Continue toward PWA installation and offline readiness; revisit
   deferred supplementary validation.

Post-week polish and full-week owner acceptance are complete.
No third full-week playthrough is required at this milestone.
See POST-WEEK-POLISH.md for retained supplementary checks.

The Footsteps particle adjustment is owner-accepted and does not
require another implementation packet unless new feedback arises.

See POST-WEEK-POLISH.md for scope. Each implementation packet requires
owner authorization. Follow DEVELOPMENT-WORKFLOW.md.

## Important constraints

- Shared child UI shell and existing design tokens.
- Preserve approved curriculum, canonical BSB and saved progress.
- One new day per local calendar date.
- app.html?testing=1 uses isolated QA progress and test clock.
- Normal app progress must remain untouched by testing tools.
- No new tracking, prayer records, parent access or authentication
  without separately approved design and privacy review.
- Owner controls editorial approval, merging and release.

## Canonical references

- DESIGN-BIBLE.md — confirmed product and visual decisions.
- ARCHITECTURE.md — modules, state and technical boundaries.
- PROJECT-MAP.md — task-specific source and test lookup.
- ROADMAP.md — development milestones.
- POST-WEEK-POLISH.md — living tracker for all 23 original observations, acceptance checklist and historical implementation requirements.
- TESTING.md — validation and owner acceptance.
- DECISION-LOG.md — significant historical decisions.
- IDEAS.md — future features.
- CHALLENGE-MICROGAMES.md — living Challenge microgame specifications,
  compatibility matrix, development tracker, artwork requirements,
  implementation priorities and outstanding design decisions.
- PROTOTYPE-ASSETS.md — verified owner assets.
- CONTENT-GUIDE.md, LESSON-SCHEMA.md, LESSON-CONVERSION.md,
  SCRIPTURE-LIBRARY.md, REVIEW-STUDIO.md — curriculum workflow.

## Outstanding decisions

- Complete curriculum audit, missing quizzes, OT21 link anomaly,
  OT34 missing quiz, BSB edition verification and content/asset rights.
- Mobile and accessibility acceptance,
  profile persistence, treasure polish, star ratings, audio,
  onboarding, native platform decisions and launch requirements.
- Prayer privacy, backups, child safety, parent features, name clearance
  and BibloZoo reuse audit.

No production distribution is authorized.

## Restarting development

Read AGENTS.md, DEVELOPMENT-WORKFLOW.md and this handoff.
Use PROJECT-MAP.md to identify relevant implementation files.
For Challenge microgame work, read CHALLENGE-MICROGAMES.md for
current specifications, implementation status and unresolved decisions
before proposing or implementing changes.
Consult architecture, design and testing references selectively.

Verify current repository state when implementing. Continue only
the owner-authorized task. Prefer Instant and manageable increments.
