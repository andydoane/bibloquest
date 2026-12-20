# BibloQuest — Living Project Handoff

## Current status — December 20, 2026

PRs #50 through #53 are reported merged. Subsequent Local Edits
refine daily completion layout, navigation and Footsteps particles.
Current candidate base: main at 73646582b2bc3c6267195211ac36c6bf35d54956.
The last two diagnostic commits caused preview CI to fail; the
publication workflow for the latter skipped deployment. The R01
correction is an Automated PR candidate, not merged or device-accepted.

The project is in post-week polish and acceptance. Full six-day
acceptance of the current implementation remains pending.

BibloQuest has one approved playable story, OT55 (David and Goliath),
and a browsable catalog of 123 stories across six configurable paths.

The actual browser app supports six-day guided devotional progression,
daily calendar gating, saved progress, reading gems, questions, microgames,
Footsteps, final quiz, treasure discovery, Vault and completed-story review.

PR #50 activated 42 opening prayers, 36 Lord's Prayer prompts, stable
prompt rotation, separate hints, Scripture and prayer helper popups,
and the owner-supplied Last Time and Lord's Prayer artwork.

## Latest implementation candidate — R01 reading-gem scroll stability

- Owner observed an initial cue shift on physical iPhone even after the
  white-space CSS correction passed Brave simulation.
- Remove temporary diagnostics and prepare neutral whole-word wrappers
  at mount. First/repeated cues and collection leave the inline DOM
  intact; teardown restores the original text. Only currently visible
  single-line words can be chosen; Word Help, awards, keyboard, and
  reduced motion remain supported.
- Local Node validation: 40 passed across reading-gems, journey,
  reading-engagement and story-review. Full preview/site CI pending;
  local Chromium smoke test could not start (browser binary unavailable).
  No actual iPhone verification; the precise layout mechanism remains
  unconfirmed.
- Owner reviews PR and waits for green CI before merging. After Pages
  deployment, follow the R01 checks in POST-WEEK-POLISH.md on iPhone.
  Keep R01 open until device acceptance; R02–R05 remain pending.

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
  Remaining Day 5/6 sequencing and full six-day acceptance still pending.

## Current development workflow (D064)

- Default to Instant and Scripted Local Development.
- Discuss scope, collect source files using PowerShell ZIP commands,
  plan manageable steps, apply validated scripts, test and review.
- Owner-managed incremental changes may occur directly on main.
- Owner controls commits and pushes; scripts never perform these actions.
- Recommend escalation only for a specific obstacle that smaller tasks cannot reasonably resolve, and obtain owner approval.
- Follow DEVELOPMENT-WORKFLOW.md for script safety and rollback.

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

1. Verify R01 on physical iPhone after the candidate PR passes CI and
   deploys; then address R02–R05 in POST-WEEK-POLISH.md. Record
   acceptance of the original 23 observations separately.
2. Complete remaining D062 acceptance checks: Day 5/6 order,
   refresh around prayer and quiz checkoff, QA versus normal
   calendar gating, key/chest and Vault, iPad and reduced motion.
3. Complete a fresh six-day Actual App Testing acceptance pass
   without skipping required activities. Address discovered defects
   and close the post-week polish milestone.
4. Coordinate multi-story and child-profile persistence planning
   before implementing either foundational storage change.
5. Introduce another playable story through approved curriculum,
   runtime registration, artwork and persistence work.
6. Continue toward PWA installation and offline readiness.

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
