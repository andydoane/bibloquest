# BibloQuest — Living Project Handoff

## Current status — December 19, 2026

PRs #50, #51 and #52 are merged. Subsequent Local Edits refine the
daily completion layout and navigation. Full six-day acceptance is pending.

BibloQuest has one approved playable story, OT55 (David and Goliath),
and a browsable catalog of 123 stories across six configurable paths.

The actual browser app supports six-day guided devotional progression,
daily calendar gating, saved progress, reading gems, questions, microgames,
Footsteps, final quiz, treasure discovery, Vault and completed-story review.

PR #50 activated 42 opening prayers, 36 Lord's Prayer prompts, stable
prompt rotation, separate hints, Scripture and prayer helper popups,
and the owner-supplied Last Time and Lord's Prayer artwork.

## Latest implementation — Day 6 and daily completion (D062)

- Days 1–5 unchanged; Day 6 Prayer Time before Final Quiz, using one day-aware
  order for state transitions, saves, instructions, checklist and review.
- See You Tomorrow uses the story path background, actual framed story/gems,
  shared checkmark pop on completion, and a single farewell action to Welcome.
  Shared heading typography uses off-white without outline or shadow.
  The screen fits without scrolling. QA-only Advance to Next Day is
  available through the hamburger menu. Quest Complete remains separate.
- Daily completion is a celebration, not a regular navigation destination.
  During the waiting period, the Story Title screen displays noninteractive
  "Day X Complete!" text using shared story-title typography. Summary and
  completed day review remain available. Continue Story returns when the
  next day becomes available. Calendar gating and treasure access remain unchanged.
- Owner waived legacy test journey compatibility; use fresh QA progress.
  No automatic reset; ordinary progress and new-version resume stay protected.
- Local: all 233 preview regression tests passed. Earlier verification
  passed all 70 artwork hashes.
- Owner verified the revised daily completion layout and navigation on iPhone.
  Remaining device and full six-day acceptance checks are pending.

## Next tasks

- Complete remaining D062 acceptance checks: Day 5/6 order, refresh around
  prayer and quiz checkoff, QA vs normal calendar gate, key/chest and Vault,
  iPad layout and reduced motion (see TESTING.md).
- Trail footprint particles and checkpoint/dot calibration tools.
- Repeat the complete six-day actual-app acceptance test.
- Then address multiple stories, profile persistence and PWA installation
  and offline support.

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
- ROADMAP.md — development milestones.
- POST-WEEK-POLISH.md — remaining polish packets.
- TESTING.md — validation and owner acceptance.
- DECISION-LOG.md — significant historical decisions.
- IDEAS.md — future features.
- PROTOTYPE-ASSETS.md — verified owner assets.
- CONTENT-GUIDE.md, LESSON-SCHEMA.md, LESSON-CONVERSION.md,
  SCRIPTURE-LIBRARY.md, REVIEW-STUDIO.md — curriculum workflow.

## Outstanding decisions

- Complete curriculum audit, missing quizzes, OT21 link anomaly,
  OT34 missing quiz, BSB edition verification and content/asset rights.
- Mobile and accessibility acceptance, tablet trail calibration,
  profile persistence, treasure polish, star ratings, audio,
  onboarding, native platform decisions and launch requirements.
- Prayer privacy, backups, child safety, parent features, name clearance
  and BibloZoo reuse audit.

No production distribution is authorized.

## Restarting development

Read AGENTS.md, DEVELOPMENT-WORKFLOW.md and this handoff.
Verify current repository state when implementing. Continue only the
owner-authorized task, consulting other documents as necessary.
