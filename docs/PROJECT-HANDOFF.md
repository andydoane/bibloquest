# BibloQuest — Living Project Handoff

## Current status — December 21, 2026

PRs #50 through #53 are reported merged. Subsequent Local Edits
refine daily completion layout, navigation and Footsteps particles.
The owner reports PR #54 working on iPhone. R01 is accepted.
The earlier diagnostic failures are superseded by the correction.
D065 refines the Instant-first development workflow.
Packet B (R02-R04) passed all 243 preview tests and
owner local acceptance. Packet C (R05) passed all 247
preview tests and owner Day 4 local visual acceptance.
All five refinements are implemented and accepted on physical
iPhone. The owner confirmed R02-R05 passed on 2026-12-20.
No known playthrough refinement defects remain.

Post-week polish is complete and owner-accepted as of
December 20, 2026. The owner completed two full six-day
playthroughs and concluded that a third is unnecessary.
All 23 original observations are implemented and all five
additional refinements are accepted on physical iPhone.
No known owner-reported playthrough defects remain.

Unconfirmed supplementary validation remains on the
pre-release backlog, not as a blocker to development.

The owner prioritized an Instant-friendly curriculum conversion workflow
before multi-story and child-profile persistence planning. A Medium OT08
conversion was edited and validated in Review Studio; the owner retained
the result for later use. The owner combined the ten formerly two-part
Day 6 devotional sources into single explanations. Additional approved
stories still require runtime registration and persistence work.

D066 is merged on main; physical-device acceptance remains unconfirmed. D067 is the current owner-authorized curriculum authoring candidate. No foundational persistence implementation is authorized.

BibloQuest has one approved playable story, OT55 (David and Goliath),
and a browsable catalog of 123 stories across six configurable paths.

The actual browser app supports six-day guided devotional progression,
daily calendar gating, saved progress, reading gems, questions, microgames,
Footsteps, final quiz, treasure discovery, Vault and completed-story review.

PR #50 activated 42 opening prayers, 36 Lord's Prayer prompts, stable
prompt rotation, separate hints, Scripture and prayer helper popups,
and the owner-supplied Last Time and Lord's Prayer artwork.

## Current candidate implementation — D067

- PR #56 initial curriculum CI: 80/81 tests passed on Windows and Ubuntu; Scripture verification passed. Follow-up preserves fixed day-kind diagnostics and adds three regression cases. Full rerun and owner acceptance pending; no merge authorized.

- Verified base `dc16f97d8debb8708999da4c6d89acfa600485e3` includes Maker and the owner’s site-test correction; no open PR at inspection.
- Maker authors drafts without mandatory source/evidence fields; Look For is independent and Check Bible is optional, exact and independent for recap, daily and finale items. Draft download requires fresh passing technical preflight; incomplete private backups remain available.
- Review Studio keeps nine section reviews, explicit signoff, real blocker decisions and approval integrity; own-section edits reopen only that section. Legacy metadata/backups remain compatible. Browser download suffixes no longer block; export uses internal ID. No private lesson draft, approved OT55 data, corpus, or progress changed.
- Local: Maker tests 6/6 passed; changed modules syntax-checked; Python Draft202012 schema check and structural checks on existing draft, fixture and approved OT55 passed. Full JS integration currently unavailable (offline npm cache misses require-from-string and full corpus/assets not collected); CI and owner browser checks pending.
- Owner acceptance: reopen private NT03 Maker backup and Studio session; confirm no old evidence/source/Look For errors, edit a daily question and check other review marks stay; choose a valid Check Bible reference in another book, clear another, confirm invalid reference still blocks export; review nine sections and approve using canonical filename. Verify finale help appears only on explicit selections. Keep private originals/backups.
- Next: after CI and acceptance, resume Instant-friendly conversion workflow. Additional stories still require approved content and registration; retain earlier D066 device test.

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
  After acceptance, resume the staged Instant curriculum conversion workflow
  before coordinated multi-story/profile architecture planning.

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

1. Review D066, verify PR checks, then perform focused iPhone acceptance.
2. Develop and test the staged Instant curriculum conversion workflow.
3. Inspect the current story, journey and persistence architecture.
   Coordinate multi-story and child-profile requirements before implementing
   either foundational storage change; establish non-destructive migration.
4. Implement approved foundational changes in manageable increments.
5. Introduce another playable story through approved curriculum, runtime
   registration, artwork and persistence work.
6. Continue toward PWA installation and offline readiness; revisit deferred
   supplementary validation during relevant development and pre-release tests.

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
