# Development roadmap

Use scoped, owner-reviewed development increments and evidence-based
phase gates; no date promises. Follow DEVELOPMENT-WORKFLOW.md.
Content production, artwork and licensing may proceed in parallel
after schema stabilization.

## Current development direction

BibloQuest has an implemented single-story browser application.
OT55 is the approved playable story. Post-week polish is complete
and owner-accepted as of December 20, 2026.

Completed milestones include Trail Designer usability and export,
calibration of both trail artwork variants, two full six-day
playthroughs, all 23 original improvements and acceptance of
all five additional refinements.

The immediate focus is coordinated multi-story and child-profile
persistence architecture planning.

| Priority | Milestone |
| --- | --- |
| 1 | Coordinate multi-story and profile persistence architecture |
| 2 | Resolve product decisions and establish a safe migration plan |
| 3 | Implement approved foundational changes in manageable increments |
| 4 | Introduce a second approved playable story |
| 5 | Continue PWA installation and offline readiness |
| 6 | Complete broader accessibility, device and release validation |
| 7 | Consider native platform development after web/PWA acceptance |

Unconfirmed supplementary checks from post-week polish remain
on the validation backlog. They do not block architecture planning.

PROJECT-HANDOFF.md is the authoritative current status and next-task
reference. POST-WEEK-POLISH.md provides detailed polish requirements.

### Coordinated persistence planning

Plan multi-story and child-profile ownership together before
implementing either foundational persistence change.

The planning milestone should consider:

- Stable story and profile identities.
- Ownership of journeys, gems, quiz records and treasures.
- Calendar restrictions across stories and profiles.
- Whether multiple unfinished stories are permitted.
- Profile-specific versus application-wide preferences.
- Non-destructive migration of existing progress.
- Safe profile and story switching.
- Actual App Testing isolation.
- Storage validation and failure recovery.

This is a planning recommendation, not an approved storage schema
or authorization to implement these features.

Resolve outstanding product decisions with the owner before
implementation. Prefer coordinated increments that avoid
unnecessary repeated storage migrations.

## Historical phase and packet roadmap

The following records preserve the original development phases,
implementation packets and planning milestones.

Historical candidate statuses and anticipated PR numbers may have
been superseded. They are not commitments or current task assignments.
Consult the current handoff before resuming development.

| Phase | Deliverable / exit gate |
|---|---|
| F0 Foundations | Owner accepts documentation, architecture direction and prototype scope. |
| F1 Content model | Audit sources, pin BSB, define schema/validator and build local Review Studio; owner reviews and approves one complete six-day quest. |
| F2 Vertical slice | One quest end-to-end in browser: daily checklist, resume, recap, reading, explanation, 2–3 microgame presentations, nugget, prayer, two trail interactions, finale, unlock, vault and replay. Developer-only clock controls. |
| F3 Native foundation (after web/PWA milestone) | Capacitor integrated after actual app/PWA acceptance; same shared codebase, iPhone/iPad real-device smoke, offline assets, safe areas, audio lifecycle and persistent state tested. |
| F4 Core systems | Multi-profile state, one-day gating, robust persistence and migrations, optional prayer records, settings, accessible reading, backup and recovery. |
| F5 Launch experience | Reusable microgames and trail variants, quiz scoring, consistent art/sound and unique treasure assets; complete launch feature acceptance. |
| F6 Curriculum | Import in reviewed batches. Validate content, answers, Look For linkage, artwork, references, rights and theological accuracy. Confirm launch quantity and reliable expansion plan. |
| F7 Alpha/beta | Owner device checks, family alpha then TestFlight as authorized, at least two full quests of real use; fix defects. |
| F8 Release preparation | Name/rights review, privacy policy, age rating/Kids category choice, parent gates, accessibility, offline, exact SDK requirements, signing, screenshots, App Store review notes, release candidate. |
| F9 Launch | Owner approves submission and release; monitor feedback and stabilize. Expand to Android/PWA after platform-specific checks. |

## F1 development packets
- F1a: source audit and translation decision ([findings](SOURCE-AUDIT.md)); catalog-level audit merged in PR #2, full import remains pending.
- F1b: [versioned lesson schema](LESSON-SCHEMA.md), complete synthetic example, [dedicated conversion chat instructions](LESSON-CONVERSION.md) and validation contract. Merged in PR #3; no real curriculum imported.
- F1c: [local BSB corpus and shared lookup](SCRIPTURE-LIBRARY.md), verify integrity and establish [Review Studio plan](REVIEW-STUDIO.md) (merged PR #4).
- F1c.2: [reading presentation contract](READING-PRESENTATION.md), selected-span renderer and dual-source curriculum schema (merged PR #5).
- F1c.3: [USJ audit](BSB-USJ-AUDIT.md) tooling merged PR #6; owner generated/pushed candidate. PR #7 merged canonical USJ selection, structured lookup/rendering, full reproducible data audit and Windows/Linux CI.
- F1d: first real six-day OT55 conversion using owner-provided printed devotional and classroom lesson plus matching quiz (PR #8 merged; draft only).
- F1e: executable shared structural/semantic validator and CI checks; exactly ten source quiz items per owner decision (PR #9 merged).
- F1f: local Review Studio shell, import and working-session export; local preflight and overview. PR #10 merged; owner smoke test passed.
- F1g: day-by-day, BSB reference, question and finale editing tools; formatted private notes and shared selected-span preview (PR #11 merged; owner reports editor works).
- F1g.2: compact editorial-first controls, optional feedback/hints, exact four-choice finale, visual word selection, hidden technical metadata (PR #12 merged; owner reports improved usability).
- F1g.3: explanation single-box editing and italic fidelity, generated reading references, preview diagnostics and top-level editing (PR #13 merged; owner smoke test passed).
- F1g.4: Word Helps, embedded editorial notes/acknowledgments, simplified treasure and trail catalog, legacy session migration (PR #14 merged; owner tested and requested reading refinements).
- F1g.5: inline partial-verse ellipses, multi-portion verse selection, open reading controls, explicit answer-support review (PR #15 merged; owner smoke test passed).
- F1h: grouped retained portions and selection ordering; shared preflight, section review tracking, blocker decisions, explicit signoff and approved one-file export (PR #16 merged; owner reports working).
- F1h.2: eight game-independent question formats, centralized phone-friendly limits, daily question editing, inline Scripture links and answer-support editing (PR #17 merged; owner tested).
- F1h.3: question-level Check Bible, automatic source references, persistent note acknowledgments and simplified completion (PR #18 merged; owner exported and corrected first approved lesson).
- F1i: owner approved revised OT55; exact export is integrated separately as content/approved/ot55.json in F2a (PR #22 merged). SHA-256 pin and full validator gate in preview-server and CI; original draft remains intact.
- F2 visual foundation preparation: PR #19 merged prior palette; owner later superseded it (D031), supplied mockups and initial artwork. PR #20 merged; 21 artwork files present on main including Think and corrected bible-bite filename. Asset manifest updated for 21 artwork files in F2a; see PROTOTYPE-ASSETS. D032 confirms activity instruction and Word Help modal designs. F2a: responsive visual shell and developer preview (PR #22 merged; owner reports preview looks great and supplied polish feedback). No gameplay or progression implemented in F2a.

## First prototype scope (proposed)
David and Goliath: six original readings/explanations, recap/intro, Look For prompts, a few reusable question presentations, nuggets, opening/closing prayer prompts, two simple trail actions, one full quiz and David's Sling. Use official BSB text once the edition is pinned; flag other rights issues and legacy quotations. Do not generate the whole library or final art before prototype acceptance.

Future optional features, including proposed hidden reading gems, are recorded in [IDEAS.md](IDEAS.md), not required for the first prototype.

## Initial launch scope
One daily quest, profiles, offline reading, microgames, trail, prayer prompts/optional records, finale, vault and replay. Launch quantity open (25 quests was a suggestion, not a commitment); no public promise of full curriculum until audited. No cloud accounts, shops, arcade, avatar system or global rankings.

## Release holds
No paid enrollment solely for early local development if not needed. Verify current Apple requirements and permissions at release time. No App Store upload, public deployment or release without owner authorization.

## F2 next development packets (proposed)

- F2a.2 / PR #23 (merged; owner reports looks great): implement owner feedback on shared banners, theme colors, reading, prayer and trail/vault layout; preserve approved OT55 and preview-only state. Review revised screens on phone/iPad; no requirement to finalize optional artwork first.
- F2a.3 / PR #24 (merged): small follow-up visual polish, new owner SVG controls, and allowlisted static preview export for owner-operated GitHub Pages device testing. No gameplay or deployment. Remaining reading-style and prayer refinements are I003/I004.
- F2a.4 / PR #25 (merged; owner reports hosted site working on mobile): owner made source public; automated same-repository Pages workspace with static preview and browser Review Studio, shared validation parity tests; owner sets Pages source to GitHub Actions and verifies deployment. No gameplay or production release.
- F2b / PR #26 (merged; owner reports guided flow working well): shared UI shell and six-activity guided journey, manual celebratory checkoff after each activity group, back/review/resume, calendar day gate, instruction preference and separate saved/test/visual modes. Clearly labeled temporary challenge/trail completion; no scoring or treasure award. Owner tests connected six-day prototype. Next F2c shared question engine and interactive recap; then first microgame, trail interaction, finale and vault.
- F2c / PR #27 (merged; owner tested): checklist/popup refinements, interactive recap and shared question engine, answer validation, stable shuffled presentation and Check Bible, gentle retry, untimed daily activities, playable fallback for eight formats. Owner reviews actual questions via preview. 
- F2c.2 / PR #28 (merged; owner iPhone acceptance passed): shared UI and devotional presentation refinements from owner iPhone testing, artwork registration/build repair. 
- F2c.3 / PR #29 (merged; owner checklist passed): final devotional refinements, single-dialog Check Bible navigation and shared answer feedback animation/particles, register new owner PNGs. 
- F2c.4 / PR #30 (merged; owner tested, no bugs observed): modular microgame host/registry, shared Question Area and effects, centered Challenge feedback, Food Slice-inspired True/False, isolated Developer Playground. 
- F2c.5 / PR #31 (merged; owner reports great): floating shared microgame controls/info, accurate Playground, alternating word-pill slicing and reaction-before-feedback. 
- F2d.1 / PR #32 (merged; owner reports working well): Footsteps, centered shared action, animated trail map, isolated trail playground/designer, owner art. 
- F2d.2 / PR #33 (merged; owner reports working): Footsteps input, instruction and timing polish. Final polish deferred.
- PR #34 documentation handoff merged; see [FINALE-PLAN.md](FINALE-PLAN.md).
- F2d.3 / PR #35 (merged; owner tested, good start): approved scoring, finale quiz and results, first three eliminations, guided integration and isolated Playground.
- F2d.4 / PR #36 (merged; owner tested, working great): presentation and elimination polish, staggered entrance.
- F2d.5 / PR #37 (merged): final timer visibility, hand targeting, sword entry, consistent bomb speed and animated results.
- F2d.6 / PR #38 (merged; owner likes key/chest animation, comprehensive guided feedback pending): owner-supplied final key, layered chest unlock, reveal, exactly-once award and minimal guided Vault entitlement.
- F2d.7 / PR #39 (merged; owner played all Day 6 through treasure unlock successfully): choose any fresh starting day in isolated guided test-clock mode. Defer expanded eliminations and audio until the full quest is playable.
- F2d.8 / PR #40 (merged; owner tested, working): owner-mockup treasure detail, one always-Bible-available quiz replay mode, one independent personal-best record; first finale counts, later completed replays improve it without changing the journey.
- F2d.9 / PR #41 merged, owner tested: Story Info and combined six-day Scripture/Think About It review with Day X of 6 navigation.
- F2d.10 / PR #42 merged, owner tested: I001 optional collectible reading gems and shared frame; owner PNGs and SVG coordinates, missed gems discoverable in review. One-second cadence requested by owner, bundled in #43.
- F2d: forgiving trail interaction and progress map, final quiz, exactly-once treasure, Vault detail/replay and read-only completed-story review. One playable six-day OT55 accepted before more curriculum.
- F2e / PR #43 merged, owner tested Day 1: real child web app entry, six configurable Story Paths and full 123-title catalog, approved OT55 playable, other stories browseable Coming Soon, Summary and existing daily/Vault flow; one-second gem cue.
- F2e.1 / PR #44 merged, owner completed the whole actual-app OT55 week: opt-in reset/advance controls, persistent isolated test copy, no activity skipping; normal app unchanged.
- F2e.2 / PR #45 merged: [Post-week polish roadmap](POST-WEEK-POLISH.md), grouping all 23 owner observations into six proposed implementation packets (#46 reading, #47 questions/shared controls, #48 engagement/pacing, #49 prayer content/art, #50 Day 6 and completion, #51 trail effects/designer). Each packet individually authorized/reviewed; repeat actual-app full week after the series. Then profiles/durable story-specific state, multiple playable stories/Vault, actual PWA installation/offline and acceptance. No bulk curriculum, native build or production release until owner approval.
- F2e.3 / PR #46 candidate: D057, feedback 1/2/4/18/23 (upright child BSB, path accents, charcoal Think, fixed compact review nav with scrolling Bible art/reference, new Think instructions). Owner reports #46 working; see post-week plan.
- F3 native foundation follows actual browser/PWA milestone (owner changed priority); shared codebase continues to support Capacitor later. Decide native foundation and licensing before distributing anything.

Optional prayer acknowledgement (I002) and journals remain separate future ideas; D056 includes optional gems/motion, prayer-prompt research and shared presentation refinements. Additional lesson artwork and bulk conversion remain separately reviewed. See the post-week plan for owner-supplied icons and prayer wording dependencies.

- F2e.4 / PR #47 candidate: D058, feedback 8/9/12/15/17/19/20 plus owner QA link and fixed rounded rereading Bible header; owner accepted and authorized #48; checks passed on merged main. #49–51 remain separate per post-week plan.
- F2e.5 / PR #48 merged, owner tested successfully: D059, reading engagement (feedback 5/6/7): enlarged gem reward from word, Bible Bite cascade and optional foreground-time reading/prayer invitations. Owner requests a simpler single-button reminder in #49.

- F2e.6 / PR #49 merged: D060, review-first prayer packet (feedback 3/10/16/21), single-action pacing invitation, Lord's Prayer explanation, 42 draft opening prompts and editable six-petition review, I006 parent stats idea. Existing live prompts stay unchanged. Owner-supplied PNGs and approved bank/wording/rotation remain a follow-up; #50 Day 6 and completion and #51 trail remain separately authorized.

- F2e.7 / PR #50 candidate: owner-approved prayer follow-up D061, 42 revised opening prompts, expanded 36-petition bank and separate hints, stable catalog/day rotation, tappable canonical Matthew 6:9–13, command/fruit helper dialogs and both owner PNGs. I007 and remaining I008 future concepts unimplemented. Scheduled day-six reordering/waiting becomes #51, trail #52 (scope unchanged; separate owner authorization).
