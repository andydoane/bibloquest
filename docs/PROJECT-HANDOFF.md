# BibloQuest — Living Project Handoff

## Current status — December 23, 2026

D071 authoring refinements are implemented through Instant-first scripted local development.

- VAL-01: Maker displays readable, one-based validation locations, expandable technical details and navigation to affected editors.
- VAL-02: Single-word answer formats accept standalone whole numbers.
- Owner-local numerical validation: 89 curriculum and 51 Review Studio tests passed.
- Maker location regression tests passed in the selective implementation workspace. Owner reports the presentation looks good.
- No curriculum schema or approved lesson changes are required.
- Committed to main; Scripture verification, curriculum verification and Pages publish passed.

D070 coordinated Challenge refinement candidate in open PR #58 incorporates D071 and the latest main,
including the approved OT05 curriculum and assets.
Owner authorized one PR for SEQ-01–04, MAT-01–06 and CAT-01–07.
No multiple-profile UI, curriculum schema or approved lesson changes.

- Sequence uses compact instructions, balanced wrapping and resets a failed
  selection after feedback (including interrupted feedback recovery).
- Matching uses fixed colored left buttons, visible right answers, explicit
  pair links and animated swaps. Correct pairs lock; displaced unconfirmed
  pairs become unpaired. Saved arrangement, colors and locks are validated.
- Categorization uses two colored drop targets, stable letter buttons,
  pointer drag or tap selection, individual undo, and retry that returns
  only wrong assignments while fading/locking confirmed circles.
- Maker and Review Studio share editable default prompts for these formats.
  Importing or reopening authored prompts leaves them unchanged.
- Old dropdown saves are upgraded at presentation time. Duplicate legacy
  matching selections retain the correct occurrence first, then the first
  remaining occurrence; all other journey progress remains unchanged.
- Isolated Playground specimens cover all three formats, including an
  eight-item categorization question. The existing linked PNG is verified
  and registered in the shared asset manifest.
- Local Node: 47/47 focused question-engine, journey and profile-store
  tests passed; changed runtime modules passed syntax checks. Mock DOM
  tests are not browser tests. Full curriculum/preview/site/build and CI
  verification are left to repository Actions (selective workspace).
- The original CI curriculum failure was a stale test setup for default
  prompts. The corrected boundary test passes locally with D071's numeric
  validation retained. Subsequent CI passed curriculum (89/89), Review
  Studio (51/51), Maker (9/9) and artwork verification on both platforms;
  preview passed 279/280, failing only an outdated exact UI asset list.
  The list now includes matching-link.png and matches the CI export and
  the manifest. Full updated CI and device acceptance remain pending.
  CI also warns that OT05 is Coming Soon because its expected story PNG
  is missing or invalid; artwork naming remains a separate owner task.
- Owner acceptance: follow TESTING.md D070 on desktop and physical
  iPhone, plus guided QA resume when a lesson uses these formats.
  No merge, deploy or device acceptance is claimed.

D067 and D069 authoring changes are owner-accepted. D068 multi-story support is working locally.

D066 device acceptance remains unconfirmed. Post-week polish and two full six-day playthroughs are owner-accepted; no third OT55 full-week test needed.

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
- Preserves 123 stories across six paths, independent journeys, profile-wide gems and Vault, and completed-content review. No multiple-profile UI yet.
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

1. Review D070 PR #58 and its Actions; perform focused physical iPhone acceptance.
2. Add and test another one or two approved lessons using the Instant
   curriculum workflow to confirm multi-story versatility.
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
Consult architecture, design and testing references selectively.

Verify current repository state when implementing. Continue only
the owner-authorized task. Prefer Instant and manageable increments.
