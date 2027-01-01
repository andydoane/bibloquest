# BibloQuest Project Map

A task-oriented index for focused development sessions.

Use this document to identify relevant source files,
documentation, dependencies and tests without repeatedly
investigating the entire repository.

This is a navigation reference, not a substitute for
inspecting the source before proposing or implementing changes.

## Start here

| Document | Responsibility |
| --- | --- |
| ../AGENTS.md | Agent instructions and safeguards |
| PROJECT-MAP.md | Where to look |
| PROJECT-HANDOFF.md | Current status and outstanding work |
| ARCHITECTURE.md | How the application works |
| DESIGN-BIBLE.md | Product and visual requirements |
| DEVELOPMENT-WORKFLOW.md | Collaboration and implementation |
| TESTING.md | Validation and acceptance |
| DECISION-LOG.md | Historical decision rationale |
| INSTANT-READINESS-AUDIT.md | Supporting investigation |

Read AGENTS.md first.

Consult the relevant project map entries and current handoff.
Read only the architecture, design and testing sections
necessary for the task.

Collect the primary source files first.
Expand collection when actual dependencies require it.

Do not assume this index is exhaustive.

## Application entry points

| Entry point | Purpose |
| --- | --- |
| app.html | Actual child application |
| preview.html | Child Preview and Developer Playground |
| review.html | Review Studio |
| maker.html | Lesson Maker (draft authoring) |
| site-index.html | Developer Workspace |
| src/child/preview.mjs | Shared child application controller |
| scripts/preview-server.mjs | Local preview and runtime preparation |
| scripts/review-server.mjs | Local curriculum services |
| scripts/build-preview.mjs | Static child application export |
| scripts/build-site.mjs | Complete workspace export |

## Task-to-source lookup

In the following tables:

- Child paths are relative to src/child/.
- Curriculum paths are relative to src/curriculum/.
- Scripture paths are relative to src/scripture/.
- Review paths are relative to src/review/.
- Test names refer to tests/NAME.test.mjs.

Primary files are starting points.
Related files are conditional investigation targets.

### Shared UI and navigation

| Task | Primary child files | Related child files | Tests |
| --- | --- | --- | --- |
| Buttons, banners, menus | ui-shell.mjs, preview.css | layout.mjs | preview |
| Dialogs and reading panels | ui-shell.mjs, preview.css | active-time.mjs | preview |
| Palette and themes | layout.mjs, preview.css | story-catalog.mjs | preview |
| Phone/tablet layout | layout.mjs, preview.css | ui-shell.mjs | preview |
| Question sizing | question-area.mjs, preview.css | question-view.mjs | preview, question-engine |
| Shared animations | effects/effects.mjs, effects/effects.css | preview.css, ui-shell.mjs | preview |
| Back and Continue behavior | preview.mjs | journey.mjs, ui-shell.mjs | preview, journey |
| Daily completion screen | story-review.mjs, preview.mjs, preview.css | journey.mjs | preview, journey |

Reference: ARCHITECTURE.md, Shared presentation and
Navigation and activity lifecycle.

Use DESIGN-BIBLE.md for appearance and product behavior.

### Progression and persistence

| Task | Primary child files | Related child files | Tests |
| --- | --- | --- | --- |
| Daily activity order | journey.mjs | preview.mjs | journey, preview |
| Calendar restrictions | profile-store.mjs, journey.mjs | preview.mjs | profile-store, journey, app-testing |
| Checklist completion | journey.mjs, preview.mjs | ui-shell.mjs | journey, preview |
| Save and restore | profile-store.mjs, journey.mjs, preview.mjs | Activity state engines | profile-store, journey, preview |
| QA isolation | profile-store.mjs, app-testing.mjs, preview.mjs | journey.mjs | profile-store, app-testing, journey |
| Pause-aware timing | active-time.mjs | Relevant activity host | reading-engagement, affected activity |
| Instruction preferences | journey.mjs, preview.mjs | Activity instructions | journey, preview |

Reference: ARCHITECTURE.md, Devotional progression
and Persistence and restoration.

Navigation, progression and persistence are separate
responsibilities. Inspect their integration when changing
activity completion or saved state.

### Stories, Scripture and reading

| Task | Primary files | Related files | Tests |
| --- | --- | --- | --- |
| Story paths and availability | Child: story-catalog.mjs | Child: story-selection.mjs | story-catalog |
| Story selection screens | Child: story-selection.mjs | Child: preview.mjs | story-catalog, preview |
| Completed-story review | Child: story-review.mjs | Child: journey.mjs, preview.mjs | story-review, journey |
| Scripture rendering and child passage grouping | Scripture: reading.mjs, reading.css | Child: story-review.mjs, ui-shell.mjs; scripts/preview-server.mjs | reading, story-review, preview |
| Word Helps | Scripture: word-helps.mjs | Curriculum: scripture-links.mjs | reading, curriculum |
| Scripture resolution | Scripture: structured.mjs, bsb.mjs | Scripture: usj.mjs | structured, bsb, usj |
| Reading reminders | Child: reading-engagement.mjs | Child: active-time.mjs, preview.mjs | reading-engagement |
| Hidden gems | Child: reading-gems.mjs | Child: journey.mjs, preview.css | reading-gems, journey |
| Gem arrangement | Child: reading-gems.mjs, story-review.mjs | Child: preview.css | reading-gems, story-review |

References: READING-PRESENTATION.md, SCRIPTURE-LIBRARY.md,
and the Curriculum and Scripture and Rewards architecture sections.

Reading engagement and hidden-gem timing are separate systems.

### Questions, Challenge and prayer

| Task | Primary files | Related files | Tests |
| --- | --- | --- | --- |
| Answer evaluation | Child: question-engine.mjs | Curriculum: questions.mjs | question-engine, curriculum |
| Question presentation | Child: question-view.mjs, question-area.mjs | Child: preview.css | preview, question-engine |
| Answer feedback | Child: ui-shell.mjs, layout.mjs | Child: effects/ | preview |
| Question format limits | Curriculum: question-limits.mjs | Curriculum: questions.mjs, schema | curriculum |
| Challenge game selection | Child: microgames/registry.mjs, journey.mjs | Child: preview.mjs, profile-store.mjs | microgames, journey, profile-store |
| Food Slice mechanics | Child: microgames/food-slice/ (config.mjs, physics.mjs, game.mjs) | Child: microgames/host.mjs | microgames |
| Inflate, Tap, Spin | Child: microgames/inflate-answer/, tap-answer/, spin-answer/ | Child: microgames/shared/answer-action.mjs, configs | microgames |
| Plug and Key | Child: microgames/plug-answer/, insert-key/ | Child: microgames/shared/connection-game.mjs, connection-art.mjs, connection-game.css | microgames, preview |
| Dog, Cat and Trash | Child: microgames/feed-dog/, microgames/feed-cat/, microgames/trash-answers/, microgames/shared/delivery-* | Child: ui-shell.mjs, layout.mjs, microgames/registry.mjs | microgames, preview |
| Poke and Burn | Child: microgames/poke-answers/, burn-answers/, shared/elimination-* | Child: effects/effects.mjs, registry.mjs | microgames, preview |
| Rotate Arrow / Rotating Answers | Child: microgames/rotate-arrow/, rotating-answers/, shared/rotation-* | Child: ui-shell.mjs, preview.mjs, registry.mjs | microgames, preview |
| Unscramble word assembly | Child: microgames/unscramble/ (game.mjs, geometry.mjs, config.mjs, game.css) | Child: microgames/host.mjs, registry.mjs, preview.mjs | microgames, preview |
| Moving answers (Fish, Cars, Bouncing) | Child: microgames/fish-answer/, car-answers/, bouncing-answers/, shared/moving-* | Child: host.mjs, registry.mjs, preview.mjs, SVG parts | microgames, preview |
| Step on Answer | Child: microgames/step-answer/ | Child: shared/elimination-art.mjs, effects/effects.mjs | microgames, preview |
| New Challenge game | Child: microgames/registry.mjs, host.mjs | Child: preview.mjs, build registration | microgames, preview, site |
| Prayer presentation | Child: prayer-view.mjs | Child: preview.mjs, ui-shell.mjs | prayer |
| Shared prayer content | Curriculum: prayer-preview.mjs | Child: prayer-view.mjs | prayer, curriculum |

Reference: ARCHITECTURE.md, Questions and interactive
activities.

CHALLENGE-MICROGAMES.md — authoritative living planning and
development tracker for Challenge microgames. Consult before
planning, implementing or refining any Challenge microgame.

Preserve host lifecycle and accepted-answer safeguards.

### Trails and maps

| Task | Primary child files | Related child files | Tests |
| --- | --- | --- | --- |
| Accepted steps and timed progress | trail/host.mjs | journey.mjs | trail, journey |
| Trail game rotation | trail/registry.mjs, trail/schedule.mjs | journey.mjs, preview.mjs | trail, journey |
| Trail Jump gameplay and tuning | trail/trail-jump/config.mjs, trail/trail-jump/engine.mjs | trail/trail-jump/game.mjs, trail/trail-jump/game.css | trail |
| Footsteps movement | trail/footsteps/game.mjs | trail/footsteps/game.css | trail |
| Footsteps controls | trail/controls.mjs | trail/footsteps/game.mjs | trail |
| Dirt particles | effects/effects.css, effects/effects.mjs | trail/footsteps/game.mjs | trail |
| Checkpoint positions | layout.mjs | trail/progress-map.mjs | trail |
| Ordered map dots | trail/coordinates.mjs | trail/progress-map.mjs | trail |
| Map animation | trail/progress-map.mjs | effects/ | trail |
| Trail Designer | trail/designer.mjs | layout.mjs, trail/coordinates.mjs | trail |
| New trail activity | trail/registry.mjs, trail/host.mjs | preview.mjs, journey.mjs | trail, journey, preview |

Reference: ARCHITECTURE.md, Trail system.

Use Trail Designer for temporary calibration drafts.
Apply owner-approved coordinates separately.

Phone and tablet artwork have separate geometry.

### Finale and treasure

| Task | Primary child files | Related child files | Tests |
| --- | --- | --- | --- |
| Quiz scoring and stars | finale/engine.mjs | journey.mjs | finale, journey |
| Quiz layout and results | finale/view.mjs, finale/finale.css | layout.mjs, ui-shell.mjs | finale, preview |
| Quiz elimination mechanics (11 variants) | finale/eliminations/host.mjs, novelty.mjs and original modules | finale/engine.mjs | finale |
| Quiz personal bests | journey.mjs | finale/engine.mjs, preview.mjs | journey, finale |
| Final key entitlement | journey.mjs | trail/host.mjs, preview.mjs | journey, trail |
| Treasure unlocking | treasure/view.mjs | treasure/geometry.mjs, discovery.css | treasure |
| Treasure ownership | journey.mjs | preview.mjs | journey, treasure |
| Treasure Vault | preview.mjs, preview.css | story-review.mjs, journey.mjs | preview, journey |
| Vault quiz replay | preview.mjs | finale/, journey.mjs | finale, journey |

References: ARCHITECTURE.md, Rewards; FINALE-PLAN.md
for relevant historical planning.

Preserve the original finale session during quiz replay.
Reward ownership must not depend on animation completion.

## Curriculum and Review Studio

| Task | Primary files | Tests |
| --- | --- | --- |
| Lesson structure | schemas/lesson-v1.schema.json | curriculum |
| Semantic validation | src/curriculum/validate-core.mjs, validate.mjs | curriculum |
| Editorial review | src/curriculum/editorial.mjs | curriculum, review |
| Legacy evidence/session compatibility | src/curriculum/answer-support.mjs | review |
| Maker authoring and draft export | src/maker/maker.mjs, state.mjs, reference-parser.mjs | maker |
| Approval integrity | src/curriculum/approval.mjs, sha256.mjs | curriculum, review |
| Explanation content | src/curriculum/explanation.mjs | curriculum |
| Trail theme definitions | src/curriculum/trails.mjs | curriculum |
| Studio workflow | src/review/studio.mjs | review |
| Structured editing | src/review/editor.mjs | review |
| Session import/export | src/review/session.mjs | review |
| Review decisions | src/review/review-state.mjs | review |
| Scripture previews | src/review/reading-service.mjs | review, reading |
| Local services | src/review/transport.mjs, scripts/review-server.mjs | review |
| Static services | src/review/browser-transport.mjs | site, curriculum |
| Studio styling | src/review/studio.css | review, manual |

References: CONTENT-GUIDE.md, LESSON-SCHEMA.md,
LESSON-CONVERSION.md and REVIEW-STUDIO.md.

Preserve explicit owner approval and canonical Scripture.
Consider both Node.js and browser validation environments.

## Content and artwork

| Location | Responsibility |
| --- | --- |
| content/lessons/ | Authored lesson drafts |
| content/reviews/ | Editorial review material |
| content/approved/ | Approved lesson artifacts |
| content/scripture/active.json | Active Scripture configuration |
| content/scripture/bsb/ | Historical BSB snapshot |
| content/scripture/usj-candidate/ | USJ source and structured books |
| examples/ | Synthetic lesson fixture |
| public/assets/activities/ | Activity icons and chest artwork |
| public/assets/backgrounds/ | Responsive background patterns |
| public/assets/branding/ | Logo and welcome artwork |
| public/assets/fonts/ | Font assets and license |
| public/assets/gems/ | Gem artwork |
| public/assets/challenge-microgames/ | Shared Challenge game artwork |
| public/assets/quiz/ | Quiz elimination artwork |
| public/assets/stories/ | Story artwork |
| public/assets/story-path/ | Numbered Story Path covers |
| public/assets/trail-games/ | Shared scenery, footprints, shoe and pits |
| public/assets/trails/ | Trail maps and markers |
| public/assets/treasures/ | Collectible artwork |
| public/assets/ui/ | Shared interface artwork |
| docs/prototype-assets.sha256 | Registered artwork path inventory (historical hashes) |

Consult PROTOTYPE-ASSETS.md for artwork requirements.

Do not regenerate integrity manifests merely to bypass
unexpected verification failures.

## Developer tool selection

| Task | Preferred environment |
| --- | --- |
| Screen layout and typography | Visual Preview |
| Question text fitting | Question Playground |
| Multiple Scripture passages | Scripture Reading Playground |
| Challenge mechanics | Microgame Playground |
| Shared animations | Effects Playground |
| Footsteps and Trail Jump mechanics | Trail Activity Playground |
| Map calibration | Trail Designer |
| Quiz eliminations | Quiz Elimination Playground |
| Score presentation | Quiz Results Playground |
| Chest unlocking | Treasure Discovery Playground |
| Specific devotional day | Developer test clock |
| Complete journey | app.html?testing=1 |
| Persistent QA restoration | app.html?testing=1 |
| Real calendar restrictions | Normal app |
| Curriculum authoring and editing | Lesson Maker, then Review Studio |
| Explicit lesson approval | Review Studio |
| Deployed experience | Normal deployed app |

Normal app and preview.html?journey=1 share normal journey
storage on the same origin.

Actual App Testing uses separate persistent QA storage.
Playground and developer test-clock state are temporary.

## Build and deployment lookup

| Task | Files |
| --- | --- |
| Runtime content preparation | scripts/preview-server.mjs |
| Local runtime registration | scripts/preview-server.mjs |
| Static runtime registration | scripts/build-preview.mjs |
| Complete workspace export | scripts/build-site.mjs |
| Workspace layout | site-index.html, src/child/workspace.css |
| Curriculum verification | scripts/validate-curriculum.mjs |
| Artwork verification | scripts/verify-prototype-assets.mjs |
| Scripture verification | scripts/verify-bsb.mjs |
| USJ verification | scripts/audit-bsb-usj.mjs |
| Curriculum CI | .github/workflows/curriculum.yml |
| Scripture CI | .github/workflows/scripture.yml |
| Pages deployment | .github/workflows/pages.yml |
| Development commands | package.json |

New runtime modules may require both local server and
static build registration.

Runtime preparation uses loadStories() in scripts/preview-server.mjs:
approved content/approved/ID.json + public/assets/stories/ID.png +
public/assets/treasures/ID.png. The catalog IDs are already defined.
Both server and build generate api/stories.json; no manual registry or
per-story hash edits. loadPreview() remains the OT55 developer specimen.
See ARCHITECTURE.md and PROTOTYPE-ASSETS.md for validation details.

## Testing quick reference

Individual tests:
node --test tests/NAME.test.mjs

Grouped checks:

| Command | Scope |
| --- | --- |
| npm run test:preview | Child application regression |
| npm run test:curriculum | Curriculum regression |
| node --test tests/maker.test.mjs | Maker regression |
| npm run test:review | Review Studio regression |
| npm run test:site | Static workspace regression |
| npm run validate:curriculum | Authored lesson validation |
| npm run build:preview | Static preview export |
| npm run build:site | Complete workspace export |

Choose tests according to affected behavior and dependencies.
Consult TESTING.md for detailed requirements.

Automated tests do not replace relevant device acceptance.

## Development use

1. Establish the requested change and acceptance criteria.
2. Locate primary files using this map.
3. Inspect relevant source and documentation.
4. Expand investigation only as necessary.
5. Agree on a manageable implementation scope.
6. Follow DEVELOPMENT-WORKFLOW.md.
7. Execute appropriate validation and report actual results.

Do not implement changes solely from this map.

If a module is moved, renamed or assigned a different
responsibility, update the affected map entries.

D093 Door Knock: `src/child/microgames/knock-door/` (controller, geometry, config, renderer and CSS), `vendor/three/` (owner-supplied r188), `public/assets/challenge-microgames/door_opening.glb` and `squircle.svg`. Local/static entry HTML includes the CSP-hashed import map; export and allowlist in preview scripts.
