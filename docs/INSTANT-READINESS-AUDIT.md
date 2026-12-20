# Instant Readiness Audit

## Purpose

Make BibloQuest understandable and maintainable through small,
focused Instant development sessions without requiring repeated
whole-project analysis or higher reasoning modes.

This is a documentation audit, not an application refactoring project.

## Audit rules

- Use Instant throughout the audit.
- Break down planning and implementation into manageable tasks.
- Recommend higher reasoning only for a specific obstacle that
  cannot reasonably be resolved through smaller tasks.
- The owner decides whether to escalate reasoning.
- Verify architectural descriptions against actual source code.
- Do not modify application functionality during the audit.
- Use Scripted Local Development for documentation changes.
- Preserve historical documentation where useful.
- Avoid duplicate authoritative requirements.
- Record findings and progress incrementally.
- Distinguish verified facts from assumptions and open questions.

## Progress tracker

### Phase 1 - Existing documentation and source inventory

- [x] 1. Inventory existing documentation.
- [x] 2. Review documentation coverage.
- [x] 3. Inventory source code structure.
- [x] 4. Identify architectural documentation gaps.

### Phase 2 - Subsystem architecture audits

- [x] 5. Application entry points.
- [x] 6. Shared UI and styling.
- [x] 7. Navigation.
- [x] 8. Devotional progression.
- [x] 9. Persistence.
- [x] 10. Story content.
- [x] 11. Activities and games.
- [x] 12. Trail system.
- [x] 13. Rewards.
- [x] 14. Developer tools.
- [x] 15. Testing and deployment.

### Phase 3 - Documentation improvements

- [x] 16. Fill gaps in architecture documentation.
- [x] 17. Create a practical project map.
- [x] 18. Document cross-system dependencies.
- [x] 19. Establish documentation maintenance rules.
- [x] 20. Update agent instructions.

### Phase 4 - Readiness verification

- [x] 21. Check documentation against source code.
- [x] 22. Check for contradictions and duplication.
- [x] 23. Test usefulness in a fresh Instant chat.
- [x] 24. Address remaining gaps.
- [x] 25. Commit and push final documentation.

## Current status

Completed: 25 of 25 steps.
Status: Complete upon owner commit and push.

## Phase 1 findings

### Step 1 - Documentation inventory

The project has 23 existing documentation files, including AGENTS.md.

The documentation covers architecture, design, development workflow,
testing, curriculum, Scripture, artwork, editorial tools, planning,
historical decisions and project handoff.

Several major documents are organized around historical development
milestones rather than current operational responsibilities.

### Step 2 - Documentation coverage

The existing documentation provides a substantial foundation.

Areas identified for improvement:

- Current-state architectural descriptions.
- Explicit module relationships and data flow.
- Task-specific source file lookup.
- Task-specific testing guidance.
- Consolidation of current project handoff information.
- Stronger Instant-first planning instructions.
- Clear identification of superseded historical guidance.

Technical accuracy must still be verified against source code.

### Step 3 - Source inventory

The repository contains the following major areas:

| Location | Responsibility |
| --- | --- |
| src/child/ | Child-facing application |
| src/curriculum/ | Curriculum processing and validation |
| src/scripture/ | Scripture and reading presentation |
| src/review/ | Editorial Review Studio |
| content/ | Lessons, approved content and Scripture |
| public/assets/ | Artwork and visual resources |
| scripts/ | Build and development utilities |
| tests/ | Automated regression tests |
| schemas/ | Lesson data requirements |
| docs/ | Project documentation |
| .github/workflows/ | CI and deployment |

The child application already has identifiable modules for shared UI,
layout, journey, questions, reading, prayer, effects, story selection,
microgames, trails, finale and treasure discovery.

Twenty automated test files were identified.

Exact module responsibilities and dependencies remain subject to
source verification.

### Step 4 - Prioritized documentation gaps

| Priority | Area | Audit step |
| --- | --- | --- |
| Critical | Application initialization | 5 |
| Critical | Navigation | 7 |
| Critical | Journey progression | 8 |
| Critical | Persistence and restoration | 9 |
| High | Shared UI | 6 |
| High | Story loading and content | 10 |
| High | Activity integration | 11 |
| High | Reward dependencies | 13 |
| High | Targeted testing | 15 |
| Medium | Trail system | 12 |
| Medium | Developer tools | 14 |

These priorities represent the consequences of misunderstanding
a subsystem, not confirmed implementation defects.

## Cross-system relationships to investigate

- Navigation and journey progression.
- Journey progression and persistence.
- Journey progression and calendar gating.
- Story content and activity rendering.
- Activity completion and rewards.
- Activities and shared UI.
- Trail completion and finale sequencing.
- Finale completion and treasure discovery.
- Developer tools and persistence isolation.
- Source modules and regression tests.

## Subsystem audit format

For each subsystem, record the following where applicable:

1. Purpose.
2. Source files and responsibilities.
3. Entry points and interfaces.
4. Data flow.
5. Dependencies.
6. Invariants that changes must preserve.
7. Safe extension patterns.
8. Common pitfalls.
9. Automated tests and manual validation.
10. References to canonical documentation.

Keep findings concise. Do not speculate about implementation details
that have not been verified.

## Proposed documentation improvements

These are preliminary recommendations, subject to audit findings.

- AGENTS.md: refine standing instructions.
- DEVELOPMENT-WORKFLOW.md: strengthen Instant-first guidance.
- PROJECT-HANDOFF.md: consolidate current project status.
- PROJECT-MAP.md: create a concise task-oriented source map.
- ARCHITECTURE.md: supplement with current-state architecture.
- TESTING.md: add task-specific validation guidance.
- DESIGN-BIBLE.md: preserve canonical design requirements.
- DECISION-LOG.md: preserve historical decisions.

Prefer improving existing documents over creating redundant ones.

## Resuming the audit

When starting a new conversation:

1. Read AGENTS.md.
2. Read DEVELOPMENT-WORKFLOW.md.
3. Read PROJECT-HANDOFF.md.
4. Read this audit document.
5. Resume the first incomplete audit step.
6. Request only the source files needed for that step.
7. Record findings and update progress before moving on.

Use ready-to-paste PowerShell collection commands when source files
are needed. Preserve directory structure when filenames may collide.

Do not assume access to the complete repository.

The owner can simply say "Continue" to advance the audit.

## Subsystem findings

Source-verified findings from Steps 5-15 will be recorded below.

### Step 5 - Application entry points

Status: Source-verified.

#### Entry points

- app.html: actual child-facing application.
- preview.html: developer preview and Playground.
- site-index.html: published development workspace.
- src/child/preview.mjs: shared central application controller.

Despite its name, preview.mjs controls the actual application as well
as the developer preview.

#### Initialization

1. Load the shared controller and its imported modules.
2. Identify the application entry and testing mode.
3. Fetch prepared lesson data from api/preview.json.
4. Load shared shell assets.
5. For the actual app, initialize guided mode and load saved progress.
6. For the preview, initialize developer controls and preview state.
7. Observe application dimensions and render.
8. Fit text after fonts load.

Initialization failures display an unavailable message.

#### Modes and isolation

- app.html: normal calendar-based saved journey.
- app.html?testing=1: separate saved application testing journey.
- preview.html: isolated visual preview.
- preview.html?journey=1: saved guided developer journey.
- Preview test-clock mode: isolated simulated journey.

The published workspace currently launches application testing mode.
Exact persistence boundaries will be documented in Step 9.

#### Controller responsibilities

preview.mjs coordinates initialization, navigation, journey state,
screen rendering, activity integration, rewards, presentation cleanup,
pause handling, responsive behavior and developer tools.

It delegates specialized functionality to modules including journey,
ui-shell, layout, question-engine, activity hosts, finale, treasure,
reading, prayer, story selection and app-testing.

Preserve these boundaries rather than duplicating subsystem logic
inside the controller.

#### Build and resource loading

scripts/build-preview.mjs loads prepared preview data, verifies artwork
hashes, copies runtime files and exports api/preview.json.

scripts/build-site.mjs extends that export into the full development
workspace, including Review Studio and Scripture resources.

IMPORTANT: build-preview.mjs uses an explicit runtime file list.
New application modules may need to be added to that list.
A local development server can work even when a static export
is missing a required module.

#### Invariants

- Preserve shared app and preview implementation.
- Preserve normal-play and testing-state isolation.
- Preserve presentation cleanup and pause handling.
- Preserve relative resource paths for static deployment.
- Include required runtime files in static exports.

#### Validation

Relevant package commands:

- npm run test:preview
- npm run test:site
- npm run build:preview
- npm run build:site

Detailed test selection will be established in Step 15.

#### Source files inspected

- app.html
- preview.html
- site-index.html
- package.json
- src/child/preview.mjs
- src/child/journey.mjs
- src/child/app-testing.mjs
- scripts/build-preview.mjs
- scripts/build-site.mjs

#### Deferred investigation

Detailed navigation, persistence, content preparation and deployment
behavior will be covered in their respective audit steps.
No application refactoring is recommended as part of this audit.

### Step 6 - Shared UI and styling

Status: Source-verified.

#### Architecture

Shared presentation is divided into UI construction, layout rules
and CSS styling.

- src/child/ui-shell.mjs: reusable components and presentation behavior.
- src/child/layout.mjs: palette, responsive rules and geometry.
- src/child/preview.css: shared application and screen styling.
- src/child/effects/effects.mjs: scoped visual effects.
- src/child/effects/effects.css: effect styling.
- src/child/question-area.mjs: shared question card and text fitting.
- src/child/question-view.mjs: standard question interactions.
- src/child/prayer-view.mjs: prayer presentation and helpers.
- src/child/workspace.css: development workspace styling.

Despite its name, preview.css styles the actual application.

#### Shared shell

createShell() provides:

- nav(): shared navigation.
- mark(): BibloQuest wordmark.
- pattern(): responsive background artwork.
- banner(): shared title banners.
- surface(): screen theme and background.
- footer(): standard footer actions.
- actionSlot(): shared challenge actions and corner controls.
- dialog(): native modal with internal page navigation.
- readPanel(): scrollable reading content and fades.
- contentHeader(): shared devotional content header.
- answerFeedback(): shared answer feedback.
- particles(): shared particle emitter.
- fit(): measured text and banner fitting.
- reposition(): responsive presentation updates.
- clear(): feedback, observer and DOM cleanup.

Exported helpers include el(), button(), img(), icon(),
bannerTrigger(), renderPromptText() and promptText().

loadShellAssets() loads reusable SVG templates and preloads
answer-feedback artwork.

Reuse existing components before introducing alternatives.

#### Responsive layout

The primary CSS sizing unit is:

--u: min(1cqh, 2.5cqw)

The tabletLayout(w,h) rule selects tablet layout when w/h >= .66.

Shared layouts use container-relative sizing, safe-area insets,
minimum control sizes and measured text fitting.

Reading size factors are .82, 1, 1.18 and 1.36.

Reading size adjustment is intentionally separate from automatic
question and poster text fitting.

question-area.mjs provides compact, standard and expanded
question card presets, with fitting and scrolling fallback.

#### Design tokens

layout.mjs defines COLORS and shared presentation calculations.

Palette:
red #ff5a51, orange #ffa351, yellow #ffc751,
green #a7cb6f, blue #40b9c5, purple #7f66c6,
charcoal #333333, off-white #f2f2f2.

devotionalPalette() derives the devotional theme from the story
path through story-catalog.mjs, with preview override support.

Other shared rules include wordmarkColors(), contrastingText(),
completedCircleColor(), challengeActionColors(),
feedbackDiameter(), feedbackCenter() and answerFeedbackSpec().

JavaScript presentation rules and corresponding CSS definitions
must remain coordinated. DESIGN-BIBLE.md remains the canonical
design requirements document.

#### Effects

createEffects(root) provides scoped play(), animate(), clear()
and destroy() operations.

Named effects:
burst, slash, poof, firework, sparkle, pop, shake, wiggle, pulse.

The shared emitter and effect styles support reduced motion.
Activity scopes own transient nodes and animation cleanup.

Footsteps dirt particles use a burst variant anchored to the
footprint within the moving world, with five particles and
a maximum of four live dirt bursts per scope.

The accepted larger dirt particle dimensions are present in
the inspected CSS.

#### Accessibility and interaction

Preserve native buttons and dialogs, accessible labels, input
modality tracking, keyboard focus, live answer announcements,
reduced-motion behavior and readable scrolling fallbacks.

The shared dialog supports internal page navigation with focus
and scroll restoration. Prayer helpers reuse this mechanism
instead of opening a second overlapping modal.

question-view.mjs persists question updates before feedback,
locks controls during feedback and restores appropriate focus.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Standard buttons | preview.css: .pill |
| Navigation controls | ui-shell.mjs: nav(); preview.css |
| Title banners | ui-shell.mjs: banner(); preview.css |
| Global palette | layout.mjs; preview.css |
| Devotional theme | layout.mjs: devotionalPalette() |
| Reading size | layout.mjs; ui-shell.mjs; reading CSS |
| Question card | question-area.mjs; preview.css |
| Answer feedback | layout.mjs; ui-shell.mjs; preview.css |
| Challenge actions | ui-shell.mjs: actionSlot() |
| Modal dialogs | ui-shell.mjs: dialog(); preview.css |
| Particles | effects.mjs; effects.css; shared spark CSS |
| Device layout selection | layout.mjs: tabletLayout() |
| Workspace landing page | site-index.html; workspace.css |

#### Invariants

- Reuse shared components where appropriate.
- Preserve canonical design tokens.
- Keep JavaScript and CSS presentation rules coordinated.
- Preserve reading size independence from question fitting.
- Preserve keyboard focus and accessible controls.
- Respect reduced motion.
- Clean up observers, timers and transient effects.
- Validate changes on both phone and tablet layouts.

#### Validation

Relevant automated tests include preview.test.mjs,
question-engine.test.mjs, prayer.test.mjs and the tests for
any affected activity subsystem.

Manual validation should cover affected screens, phone and tablet
layouts, long text, keyboard interaction and reduced motion
where applicable.

Detailed test selection will be established in Step 15.

#### Source files inspected

- src/child/ui-shell.mjs
- src/child/layout.mjs
- src/child/preview.css
- src/child/workspace.css
- src/child/effects/effects.mjs
- src/child/effects/effects.css
- src/child/question-view.mjs
- src/child/question-area.mjs
- src/child/prayer-view.mjs

No application refactoring is recommended as part of this audit.
Runtime behavior and complete accessibility compliance have not
been independently tested.

### Step 7 - Navigation

Status: Source-verified controller and journey architecture.

#### Architecture

Navigation and devotional progression are separate responsibilities.

- preview.mjs coordinates screen transitions and presentation.
- journey.mjs defines valid progression and resume destinations.
- ui-shell.mjs provides navigation controls and modal interfaces.
- story-selection.mjs provides catalog presentation.
- story-review.mjs provides story review presentation.
- app-testing.mjs supports isolated application testing.

Main application navigation uses explicit destination rules,
not a general-purpose screen history stack.

Shared modal navigation has its own internal page stack.

#### Controller entry points

| Function | Responsibility |
| --- | --- |
| go(screen) | Change displayed screen |
| render() | Reconstruct current presentation |
| sync() | Synchronize presentation with journey |
| back() | Determine back destination |
| resume() | Start or resume available progress |
| advance(target) | Attempt activity screen completion |
| acknowledge() | Process checklist checkoff |
| visit(day,step) | Open eligible activity for review |
| openStory() | Open story screen |
| openChecklist() | Open checklist |
| menu() | Context-specific menu actions |
| continueReading(target) | Reading pacing and progression |
| destroyPresentation() | Clean up presentation resources |

All functions above reside in preview.mjs.

go() and back() do not directly advance saved progress.
resume(), advance() and acknowledge() can persist progression.

Do not interchange these functions based solely on their
visible destinations.

#### Navigation flows

Story selection:
Welcome -> Story Paths -> Story List -> Story Detail or Story Title.

The controller remembers selected paths, catalog scroll positions
and whether the story was opened from the catalog.

Normal activity:
Activity -> Checklist -> Checkoff -> Celebration -> Next Activity.

Think and Trail have intermediate screens. Completing an
intermediate screen does not complete the entire activity.

Days 1-5:
Trail Task -> Progress Map -> Checklist Checkoff ->
Day Complete -> Welcome.

When the calendar gate reports waiting, resume() opens Story
Title rather than starting another day.

Day 6:
Final Trail Key -> Treasure Discovery -> Vault and Review.

The final key uses a special completion transition.
Detailed reward behavior will be covered in Step 13.

#### Back navigation

back() contains explicit destination rules.

- Story Paths returns to Welcome.
- Story List returns to Story Paths.
- Story Detail returns to Story List.
- Story opened from catalog returns to Story List.
- Bible Bite returns to Think.
- Checklist, Tomorrow and Treasure Discovery return to Story.
- Treasure returns to Vault.
- Story Reading returns to Story Information.
- Story Information and Treasure Quiz return to Treasure.
- Most guided activity screens return to Checklist.

Visual preview has separate fallback navigation rules.

When adding screens, consider both forward and back destinations.

#### Progression boundary

advance() uses journey.finishScreen() for normal progression.

It checks question completion before advancing and handles
review navigation and previously completed intermediate screens
without rolling back progress.

acknowledge() calls journey.checkActivity(), persists the result,
then displays the checklist celebration.

The celebration lasts 1000 ms, or 150 ms with reduced motion.
The next screen opens after the celebration.

Persisting before animation protects progress if the presentation
is interrupted.

#### Review navigation

revisiting and reviewDay distinguish review presentation from
normal progression.

visit() checks journey.canReview() before opening an activity.

advance() follows a review-specific path when revisiting,
rather than completing the activity again.

Preserve review eligibility and progression isolation.

#### Screen lifecycle

A logical activity visit is separate from its DOM presentation.

go() ends the previous activity visit, cancels celebration state
and renders the destination.

render() destroys the previous presentation, synchronizes state,
clears the shell and dispatches to the active screen renderer.

enterActivityVisit() identifies visits using mode, story, day,
screen and review state.

Viewport redraws can preserve the existing visit and its pacing
state rather than restarting reminders or Bible Bite.

destroyPresentation() cleans up question advances, reading gems,
treasure, finale, trail, map, microgame, question fitting and
effect instances.

Preserve cleanup and visit identity when changing navigation
or responsive rendering.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Add screen | preview.mjs: render(), go(), back() |
| Continue destination | advance(), continueReading() |
| Back navigation | back() |
| Hamburger menu | menu() |
| Resume | resume(); journey.mjs: resumeScreen() |
| Activity order | journey.mjs: stepsForDay() |
| Checklist | checklist(), acknowledge(), checkActivity() |
| Daily completion | tomorrow(), acknowledge() |
| Story selection | Catalog functions; story-selection.mjs |
| Review navigation | visit(), canReview(), story-review.mjs |
| Presentation cleanup | destroyPresentation() |
| Resize-related resets | render(), enterActivityVisit() |

#### Invariants

- Separate navigation from progression.
- Keep journey.mjs authoritative for progression rules.
- Persist completion before celebration.
- Preserve review eligibility and isolation.
- Preserve calendar gating.
- Preserve catalog return destinations.
- Clean up presentations when leaving screens.
- Preserve logical activity visits across viewport redraws.

#### Validation

Relevant test files:
- tests/preview.test.mjs
- tests/journey.test.mjs
- tests/story-catalog.test.mjs
- tests/story-review.test.mjs
- tests/app-testing.test.mjs

Manual checks should cover forward and back navigation,
interrupted celebrations, resume, waiting-day behavior,
completed activity review, catalog return destinations,
viewport changes and final-day transitions.

Detailed test coverage will be established in Step 15.

#### Source collection

- src/child/preview.mjs
- src/child/journey.mjs
- src/child/ui-shell.mjs
- src/child/story-selection.mjs
- src/child/story-review.mjs
- src/child/app-testing.mjs
- tests/preview.test.mjs
- tests/journey.test.mjs

The controller and journey transition functions were inspected
directly. Detailed regression coverage and persistence behavior
remain deferred to their respective audit steps.

No application refactoring is recommended as part of this audit.

### Step 8 - Devotional progression

Status: Source-verified core progression rules.

#### Architecture

journey.mjs is authoritative for devotional progression.
preview.mjs connects presentation and child interactions to
journey transitions.

Curriculum supplies devotional content, but the six-day activity
sequence is currently defined in journey.mjs.

Related modules:
- app-testing.mjs: simulated dates and testing controls.
- active-time.mjs: pause-aware timing.
- reading-engagement.mjs: reading and prayer invitations.
- reading-gems.mjs: reading gem infrastructure.
- finale/engine.mjs: finale validation and records.

#### Daily sequence

Days 1-5:
ready -> bible -> think -> challenge -> prayer -> trail.

Day 6:
ready -> bible -> think -> prayer -> challenge -> trail.

The Day 6 challenge represents the final quiz.

IMPORTANT: Use stepsForDay(day) rather than assuming STEPS
applies to every day. Instructions, review, checklist and
progression must agree on the day-aware activity order.

#### Journey state

freshProgress() creates a versioned, story-identified state object.

State includes completedDates, started, step, screen, pending,
instruction preferences, question sessions, trail progress and
timing, finale session, treasure state, quiz records and gems.

The active day is derived from completedDates.length + 1,
capped at six.

readProgress() validates saved state and supplies supported
legacy defaults. Detailed persistence is covered in Step 9.

#### Calendar gating

status(p,date) returns available, resume, waiting or finished.

- Six completed dates means finished.
- A date at or before the latest completion date means waiting.
- Otherwise, started progress means resume.
- Otherwise, a new day is available.

startDay() only starts an available day.

Missed dates do not create a catch-up backlog.
Dates are local calendar strings in YYYY-MM-DD format.
Test-date seeding uses UTC calendar arithmetic to avoid DST issues.

#### Activity completion

finishScreen() validates the current screen and advances an
intermediate screen or sets pending completion.

checkActivity() requires started, pending progress and resume
status before advancing the activity or completing the day.

Think consists of think and bite screens.
Trail consists of trail-task and trail screens.

Intermediate screens do not independently earn checklist checks.

Progression safeguards include:
- Current-screen validation.
- Pending-state validation.
- Fifty accepted trail steps before trail-task completion.
- Ten recorded finale answers and completed index before
  final challenge completion.
- Calendar validation before checklist acknowledgment.

Do not recreate progression rules in presentation components.

#### Day completion

completeTrailDay() records the completion date and resets
daily state while preserving story identity, instruction
preference and reading gems.

On the final day it also preserves the finale session and
establishes pending treasure entitlement.

collectFinalKey() is the special Day 6 Trail acknowledgment.
It requires Day 6, resume status, trail-task, no pending
checkoff and fifty accepted steps.

The final key saves the sixth completion date and pending
treasure entitlement in the same state transition.

Preserve the direct transition to treasure discovery.

#### Reading engagement

reading-engagement.mjs provides storage-free pacing invitations.

- READING_WORDS_PER_SECOND = 5.
- Reading thresholds range from 5000 to 45000 ms.
- PRAYER_REMINDER_MS = 10000.
- Eligible screens: bible, think and prayer.
- Only active guided progress is eligible, not review.
- One reminder per eligible logical activity visit.

Word counts use assigned Scripture verse and explanation text,
excluding headings and non-reading material.

Reading and prayer reminders are invitations, not completion gates.

active-time.mjs provides:
- activeClock(): monotonic active elapsed time.
- activeDelay(): cancellable pause-aware callback delay.

Multiple independent pause reasons exclude overlapping inactive
time once. Preserve logical visit timing across viewport redraws.

#### Instructions and review

dismissInstruction() records current instruction dismissal.

shouldInstruct() determines instruction eligibility.
Bible Look For remains eligible even when optional instructions
are disabled.

instructionPreference() permits opting out after the first
completed story and permits re-enabling at any time.

canReview() allows eligible completed activities from prior
days or earlier activities in the current started day.

Reviewable activities: ready, bible, think and prayer.

Review eligibility uses the day-aware sequence.

#### Multiple-story implications

The current journey is explicitly a one-active-story implementation.

storyId already identifies progress, but independent multi-story
persistence and reward ownership require further investigation.

The approved OT55 lesson supplies six days, quiz content,
treasure information, trail theme and editorial metadata.

Do not assume that storyId alone provides multi-story support.
Do not redesign progression or persistence during this audit.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Activity order | journey.mjs: stepsForDay() |
| Intermediate screens | screens(), finishScreen() |
| Calendar gating | status(), startDay() |
| Checklist progression | checkActivity() |
| Day completion | completeTrailDay() |
| Final key | collectFinalKey() |
| Instructions | shouldInstruct(), instructionPreference() |
| Review eligibility | canReview() |
| Reading pace | reading-engagement.mjs |
| Prayer reminder | PRAYER_REMINDER_MS |
| Active timing | active-time.mjs |
| Progress fields | freshProgress(), readProgress() |
| Devotional content | Approved lesson and curriculum modules |

#### Invariants

- One new devotional day per eligible local calendar date.
- No catch-up backlog.
- Preserve day-aware activity order.
- Separate screen completion from checklist acknowledgment.
- Preserve intermediate-screen requirements.
- Preserve trail and finale completion safeguards.
- Preserve final key completion and treasure entitlement.
- Reading reminders must not become mandatory timers.
- Preserve instruction and review eligibility.
- Preserve active-time pause handling.

#### Validation

Relevant tests:
- tests/journey.test.mjs
- tests/reading-engagement.test.mjs
- tests/reading-gems.test.mjs
- tests/preview.test.mjs
- tests/app-testing.test.mjs

Journey test definitions cover calendar gating, intermediate
screens, pending checkoff restoration, trail progress, final key
completion, test dates, treasure eligibility and Day 6 ordering.

Manual acceptance should include an uninterrupted six-day journey,
interrupted activity resume, same-day gating, missed dates,
reading reminders, Day 6 ordering and final key completion.

#### Source collection

- src/child/journey.mjs
- src/child/preview.mjs
- src/child/app-testing.mjs
- src/child/active-time.mjs
- src/child/reading-engagement.mjs
- src/child/reading-gems.mjs
- content/approved/ot55.json
- tests/journey.test.mjs
- tests/reading-engagement.test.mjs
- tests/reading-gems.test.mjs

Core journey implementation and timing modules were inspected,
along with relevant controller references, lesson structure and
journey test definitions.

Detailed storage and reward behavior remain deferred.
Tests have not been executed.
No application refactoring is recommended during this audit.

### Step 9 - Persistence

Status: Source-verified core persistence architecture.

#### Architecture

Browser storage is coordinated centrally by preview.mjs.

- journey.mjs: progress structure, validation and transitions.
- preview.mjs: loading, saving and storage failure handling.
- app-testing.mjs: isolated persistent QA sessions.
- question-engine.mjs: question session state and validation.
- finale/engine.mjs: finale state and validation.
- reading-gems.mjs: gem state and validation.

Individual activity modules should return state updates rather
than independently writing to browser storage.

#### Storage keys

Normal progress:
bibloquest.guided-prototype.v1

Application testing:
bibloquest.app-testing.v1

Both use browser localStorage.

Normal application and guided developer preview share the normal
progress key when served from the same browser origin.

Application testing uses a separate persistent key.
Developer test-clock mode uses an in-memory sandbox.
Visual preview uses temporary presentation state.

Do not confuse guided preview, application testing and the
developer test-clock sandbox.

#### Save flow

persist(p) in preview.mjs is the central saving function.

- Developer test-clock mode updates sandbox and returns.
- Other guided modes update in-memory saved progress.
- Application testing also updates its session wrapper.
- If storage is blocked, no browser write is attempted.
- Otherwise, write to the appropriate storage key.
- Write failures block further writes and display a warning.

Save triggers include day start, instruction dismissal,
question updates, screen completion, checklist acknowledgment,
reading gems, accepted trail steps, trail timing, map-seen state,
finale updates, final key collection, treasure discovery,
quiz replay records and instruction preferences.

Progress is saved at meaningful transitions, not only on exit.

#### Restoration

loadSaved() coordinates restoration.

readProgress() validates the saved journey structure.
validSavedQuestions() validates question and finale sessions
against the currently loaded lesson content.

Missing normal progress initializes fresh progress.

Invalid or inaccessible normal storage creates a temporary
fresh session, preserves the original stored record, blocks
further writes and displays a warning.

Do not silently overwrite invalid saved progress.

#### Validation and compatibility

The journey format is currently version 1.

readProgress() validates:
- Supported version and matching storyId.
- Strictly increasing valid completion dates.
- Activity index and day-aware screen consistency.
- Started, pending and instruction flags.
- Question session container.
- Trail steps, starting foot and elapsed time.
- Finale state eligibility.
- Treasure entitlement.
- Quiz best records.
- Reading gem validity and collection eligibility.

Compatibility defaults support older records with missing
trail fields, finale state, treasure state, quiz records and gems.

Legacy six-day completions receive pending treasure entitlement
even when no original finale session exists.

This is limited backward compatibility within version 1,
not a general-purpose version migration framework.

Changes to approved lesson questions can affect saved-session
validation even when the journey structure remains unchanged.

#### State ownership

Persistent:
- Completed dates and current activity.
- Pending checklist acknowledgment.
- Question sessions.
- Trail steps, map state and timing.
- Original finale session.
- Reading gems.
- Treasure state.
- Personal-best quiz records.
- Instruction preference.

Temporary:
- Catalog selection and scroll position.
- Current dialogs and presentation effects.
- Logical activity visits and pacing state.
- In-progress quiz replay.
- Visual preview controls.
- Game instruction and preference maps.

Do not assume all presentation state survives a refresh.

#### Application testing

app-testing.mjs stores a wrapper containing:
version, date and progress.

The wrapper and nested progress are validated independently.

Relevant functions:
isAppTesting(), openAppTest(), readAppTest(), saveAppTest(),
resetAppTest(), canAdvanceAppTest(), advanceAppTest().

Application testing may read normal progress during initial
session creation, but writes target the separate testing key.

Reset Test Journey creates fresh testing progress and clears
associated temporary controller state.

Normal player progress must remain unchanged.

The supplied app-testing test definitions explicitly check
normal-record preservation during testing writes and resets.

#### Multiple-story and profile implications

The current normal storage key holds one active story record.

storyId identifies the record and must match the expected story
when readProgress() validates it.

Independent multi-story progress and player profiles are not
implemented. Neither are separate global player preferences
or cloud synchronization.

Treasure, gems and quiz records currently belong to the single
active story progress object.

Adding another approved lesson does not automatically provide
independent saved journeys.

Centralized persistence and existing story identity provide
a foundation for future expansion.

Do not design or implement the replacement storage architecture
during this documentation audit.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Saved progress fields | journey.mjs: freshProgress(), readProgress() |
| Save triggers | preview.mjs: persist() and callers |
| Restoration | loadSaved(), readProgress() |
| Saved question validation | validSavedQuestions(), question-engine.mjs |
| Testing storage | app-testing.mjs |
| Testing reset | confirmResetTestJourney(), resetAppTest() |
| Trail persistence | saveTrailStep(), saveTrailTiming() |
| Gem ownership | journey.mjs, reading-gems.mjs |
| Quiz records | journey.mjs, finale/engine.mjs |
| Multiple stories | Story identity, storage keys, controller loading |
| Player profiles | Storage ownership and initialization |

#### Invariants

- Preserve centralized storage coordination.
- Preserve normal and testing storage isolation.
- Preserve developer test-clock sandbox isolation.
- Validate stored state before accepting it.
- Preserve original invalid records rather than overwriting them.
- Warn when persistent storage is unavailable.
- Preserve save-before-animation behavior.
- Validate saved question state against lesson content.
- Consider backward compatibility when changing saved fields.
- Do not treat storyId alone as multi-story support.

#### Validation

Relevant tests:
- tests/journey.test.mjs
- tests/app-testing.test.mjs
- tests/preview.test.mjs
- tests/question-engine.test.mjs
- tests/finale.test.mjs
- tests/reading-gems.test.mjs

Manual acceptance should cover:
- Refresh during an unfinished activity.
- Refresh during pending checklist acknowledgment.
- Restore partial Footsteps and finale progress.
- Restore collected gems and earned treasure.
- Normal versus testing storage isolation.
- Testing reset without normal progress loss.
- Invalid saved data and unavailable storage.

Use isolated test records when testing invalid storage.
Do not deliberately corrupt the owner's normal saved progress.

#### Source collection

- src/child/journey.mjs
- src/child/preview.mjs
- src/child/app-testing.mjs
- src/child/reading-gems.mjs
- src/child/question-engine.mjs
- src/child/finale/engine.mjs
- src/child/story-catalog.mjs
- tests/journey.test.mjs
- tests/app-testing.test.mjs
- tests/preview.test.mjs

Core storage, validation and controller persistence functions
were inspected directly.

Not every supplied module or test assertion was exhaustively
reviewed. Automated tests and browser storage failure scenarios
have not been executed.

No persistence redesign is recommended during this audit.

### Step 10 - Story content

Status: Core content architecture inspected. Runtime preparation
details remain an identified follow-up documentation gap.

#### Architecture

- content/lessons/: authored JSON lesson drafts.
- content/reviews/: editorial review documentation.
- content/approved/: approved lesson artifacts.
- content/scripture/: Scripture datasets.
- schemas/lesson-v1.schema.json: supported lesson structure.
- src/curriculum/: curriculum editing, validation and approval.
- src/scripture/: Scripture loading and presentation.
- src/child/story-catalog.mjs: story identity and availability.
- src/child/story-selection.mjs: story selection presentation.
- src/child/story-review.mjs: story review presentation.

OT55 authored content is content/lessons/ot55.json.
Its review document is content/reviews/ot55.md.
Its approved artifact is content/approved/ot55.json.

#### Story catalog

story-catalog.mjs defines 123 stories across six paths.

| Path | Color | IDs | Count |
| --- | --- | --- | --- |
| 1 | Green | OT01-OT19 | 19 |
| 2 | Yellow | OT20-OT38 | 19 |
| 3 | Orange | OT39-OT60 | 22 |
| 4 | Red | OT61-OT79 | 19 |
| 5 | Blue | NT01-NT22 | 22 |
| 6 | Purple | NT23-NT44 | 22 |

Relevant exports:
STORIES, STORY_PATHS, storyById(), pathById(), pathForStory(),
stepPath(), swipeDirection(), storyStatus(), storySummary().

Story IDs must remain stable across catalog reorganizations.

Potential pitfall: current IDs are generated from group prefixes,
starting numbers and title positions. Simply rearranging titles
could inadvertently reassign identities.

Preserve IDs used by progress, gems and treasure ownership.

#### Availability

storyStatus() returns coming-soon, available, in-progress
or complete.

A matching loaded six-day runtime lesson is required.
Catalog membership alone does not grant playability.

OT55 is currently the only registered story artwork.
Missing artwork is represented explicitly as null.

#### Lesson structure

Schema version 1.

Top-level fields:
schemaVersion, id, title, source, classroomSource,
importantIdea, translation, memoryVerse, days, quiz,
treasure, trail and editorial.

Daily fields:
day, sourceLocator, intro, reading, lookFor, explanation,
challenge, nugget and prayer.

The curriculum supplies content. journey.mjs remains
authoritative for shared activity sequencing.

#### Editorial and approval workflow

Draft JSON -> editorial review -> validation preflight ->
explicit owner signoff -> approved artifact.

approval.mjs provides canonicalJson(), approvalDigest()
and approveLesson().

Approval requires explicit confirmation, reviewer identity,
a genuine draft, successful preflight, resolved approval
gaps and successful final validation.

Approval records include:
- reviewer
- approvedAt
- scriptureArchiveSha256
- answerSupportQuestionIds
- contentSha256
- releaseReady

The digest binds approved content to its integrity record.
The Scripture hash identifies the approved canonical dataset.

Changing approved content can invalidate its digest.

Do not silently modify approved artifacts or manufacture
approval metadata. Editorial and theological decisions
remain under owner authority.

Approval is not release authorization or a digital signature.
The current OT55 approval has releaseReady set to false.

#### Curriculum modules

| Module | Responsibility |
| --- | --- |
| validate.mjs | AJV structural validation setup |
| validate-core.mjs | Semantic curriculum validation |
| approval.mjs | Approval and content integrity |
| editorial.mjs | Editorial notes and review sections |
| answer-support.mjs | Question evidence review |
| questions.mjs | Question editing and migration |
| question-limits.mjs | Question kinds and content limits |
| scripture-links.mjs | Scripture help references |
| explanation.mjs | Structured explanation rendering/editing |
| prayer-preview.mjs | Shared prayer content |
| trails.mjs | Curriculum trail theme definitions |
| sha256.mjs | Shared content hashing |

Structural validity does not guarantee semantic validity,
editorial approval or release readiness.

#### Scripture architecture

- structured.mjs: canonical BSB library loading.
- usj.mjs: USJ parsing and verse-map comparison.
- bsb.mjs: indexing, span resolution and excerpts.
- reading.mjs: reading blocks and rendering.
- word-helps.mjs: word-help anchoring and presentation.
- reading.css: shared Scripture styling.

Relevant functions:
loadCanonicalBsbLibrary(), resolveSpans(), selectExcerpt(),
buildReading(), renderReading(), makeWordHelp(),
wordHelpsForBlock(), openWordHelp().

Lesson references are resolved against the canonical
Scripture library rather than independently programmed
for each story.

Preserve assigned references, canonical text and dataset
identity. Do not silently alter Scripture or editorial content.

#### Shared prayer content

prayer-preview.mjs supplies shared opening prayers,
Lord's Prayer prompts, petition categories, persecution
prayer information and Scripture references.

Relevant functions:
openingPrayer(storyId,day), previewPetition(key,storyId).

Distinguish shared prayer content from lesson-specific prayer.

#### Runtime preparation

build-preview.mjs calls loadPreview() from preview-server.mjs.

The build verifies registered artwork, copies an explicit
runtime file list and writes api/preview.json.

Follow-up gap: preview-server.mjs was not included in this
source collection. Inspect its runtime preparation and
approved-lesson loading before final architecture verification.

Do not assume that every approved lesson is automatically
loaded or playable.

#### Multiple-story implications

Reusable foundations already exist for catalog identity,
lesson structure, Scripture, validation, approval and prayer.

Remaining concerns include runtime lesson loading,
story-specific artwork, independent progress storage
and reward ownership.

Adding an approved lesson alone is not sufficient to
establish independent playable stories.

Use the second playable story to expose remaining shared
architecture assumptions before bulk curriculum production.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Story titles and paths | story-catalog.mjs |
| Story availability | storyStatus(), runtime preparation |
| Author lesson | content/lessons/, lesson schema |
| Correct approved content | Review and approval workflow |
| Question limits | question-limits.mjs |
| Question kinds | Schema, validation, question engine |
| Scripture references | Lesson fields, bsb.mjs |
| Scripture presentation | reading.mjs, reading.css |
| Word helps | Reading annotations, word-helps.mjs |
| Explanation formatting | explanation.mjs |
| Shared prayer prompts | prayer-preview.mjs |
| Approval requirements | approval.mjs, validate-core.mjs |
| Runtime preparation | preview-server.mjs, build-preview.mjs |

#### Invariants

- Preserve stable story identities.
- Separate catalog membership from playable availability.
- Preserve draft and approved artifact separation.
- Preserve owner editorial and theological authority.
- Preserve approval integrity and Scripture dataset binding.
- Distinguish approval from release readiness.
- Preserve shared Scripture rendering.
- Avoid silently modifying assigned Scripture.
- Distinguish lesson-specific and shared content.
- Do not assume approved content alone enables multi-story play.

#### Validation

Relevant commands and tests:
- node scripts/validate-curriculum.mjs
- tests/curriculum.test.mjs
- tests/story-catalog.test.mjs
- tests/story-review.test.mjs
- tests/reading.test.mjs
- tests/structured.test.mjs
- tests/usj.test.mjs
- tests/bsb.test.mjs
- tests/prayer.test.mjs
- npm run build:preview
- npm run build:site

The curriculum validation script checks real lesson JSON files
and the designated fixture against the canonical Scripture
library. Do not assume this script alone checks every approved
runtime artifact.

Changes to content may also require saved-question compatibility
checks described in Step 9.

#### Source collection

Collected draft, approved and review directories, lesson schema,
story catalog and presentation modules, curriculum and Scripture
source directories, curriculum validation and preview build
scripts, and three related test files.

Direct inspection covered catalog definitions, draft and
approved lesson structure, approval logic, validation references,
module exports and static build behavior.

Not every module body or test assertion was exhaustively reviewed.
The full Scripture datasets were not collected.
Runtime preparation requires the follow-up noted above.
Automated tests have not been executed.

No curriculum or application changes are proposed during
this documentation audit.

### Step 11 - Activities and games

Status: Core activity interfaces and controller integration
inspected directly.

#### Architecture

- preview.mjs: activity mounting, navigation and persistence.
- ui-shell.mjs: shared interface controls.
- question-engine.mjs: pure question state and evaluation.
- question-view.mjs: standard question presentation.
- question-area.mjs: responsive question sizing.
- microgames/registry.mjs: game registration and compatibility.
- microgames/host.mjs: game lifecycle and answer handling.
- finale/engine.mjs: quiz state, scoring and timing.
- finale/view.mjs: final quiz presentation.
- finale/eliminations/host.mjs: elimination coordination.
- prayer-view.mjs: prayer information and help.
- effects/: reusable visual effects.
- active-time.mjs: pause-aware timing.

Standard questions, Challenge microgames and the final quiz
are distinct systems with shared infrastructure.

#### Question engine

Supported kinds:
recap, multipleChoice, singleWordChoice, fillBlank, trueFalse,
matching, categorization, sequence and multipleSelect.

Relevant functions:
newPresentation(), validAnswer(), completeAnswer(), isCorrect(),
choose(), submit(), validPresentation(), filledPrompt(),
validateQuestionSessions(), nextQuestion().

Question state preserves presentation order, secondary order,
answer, result and acknowledgment.

Results: unanswered, retry and correct.

Ordinary questions allow retries.
Correct answers are protected against further modification.

The engine is independent of DOM rendering and browser storage.
Do not duplicate answer evaluation inside games.

#### Microgame registry

MICROGAMES currently registers Food Slice.

Registration properties:
id, name, formats, questionPreset, playLayout, instructions,
and create factory.

Food Slice supports trueFalse questions, standard question
sizing and edge-to-edge gameplay.

compatibleGames() filters by question kind.
selectMicrogame() selects the first compatible game.

The controller falls back to standard question presentation
when no compatible game exists.

Adding multiple compatible games does not automatically
provide randomized selection.

#### Microgame host

createMicrogameHost() owns answer evaluation, lifecycle,
interaction guards and feedback coordination.

The individual game receives display options and a guarded
answer callback, not direct persistence or navigation access.

Answer flow:
game answer -> host validation -> question engine evaluation ->
onUpdate -> game reaction -> shared feedback -> settle ->
onSolved -> retry or Continue.

State is reported before feedback finishes.

The host guards duplicate submissions, paused interactions,
completed answers and stale callbacks.

Host interface:
start(), setPaused(reason,value), settings(), destroy(),
state and running getters.

Game interface:
start(), resume(), pause(), settle(), destroy().
react() or alternative accept() handles answer reactions.
settings() and setBlocked() are optional.

Preserve independent pause reasons and disposal guards.

#### Food Slice

- game.mjs: gameplay, presentation and interaction.
- physics.mjs: flight and split-object position calculations.
- game.css: game-specific styling.

FLIGHT_MS is 2400.
Flight lanes alternate.

The game owns mechanics and graphics.
The host owns answer evaluation and progression communication.

Game destruction cleans up animation resources, observers,
media-query listeners, effects and owned presentation nodes.

Separate testable mechanics from presentation where practical.

#### Final quiz

The finale has a separate engine because answers are scored
and recorded once rather than retried until correct.

Relevant functions:
newFinale(), validFinale(), saveElapsed(), answerFinale(),
acknowledgeFinale(), finaleComplete(), finaleTotals(),
quizPoints(), quizStars(), wrongOrder(), createBonusClock(),
summaryRevealPlan().

The session preserves randomized answer orders, elimination
deck, recorded answers, index, elapsed time and tutorial state.

Answer recording and acknowledgment are separate transitions.

Scoring:
- BONUS_MS = 30000.
- Correct answer: 100 + 10 per remaining whole second.
- Incorrect answer: zero.
- Maximum ten-question score: 4000.
- Three stars for ten correct.
- Two stars for eight or nine correct.
- One star otherwise.

Persistent reward records are covered in Step 13.

#### Elimination games

Current IDs:
hand-grab, bomb-drop and sword-slice.

The engine builds shuffled groups of elimination IDs,
avoiding an immediate repeat at group boundaries.

Implementations reside in finale/eliminations/.
The elimination host has its own implementation registry.

Adding an elimination type requires considering the engine
ID list, host registry, implementation, CSS, developer
controls, runtime file registration and tests.

Elimination IDs participate in saved finale validation.
Renaming or removing existing IDs can affect saved sessions.

Challenge microgames and finale eliminations are separate
extension mechanisms.

#### Activity lifecycle

Controller pause reasons include modal, hidden, pagehide
and intro where applicable.

Independent reasons may overlap.
Removing one reason must not resume an otherwise paused game.

destroyPresentation() disposes active game hosts, finale
views, effects and other presentation resources.

Every new game must support reliable pause, resume and
destruction, not merely successful gameplay.

#### Shared effects and prayer

effects.mjs supplies reusable burst, slash, poof, firework,
sparkle, pop, shake, wiggle and pulse animations.

Games can own an effects instance and destroy it with their
other presentation resources.

prayer-view.mjs supplies shared prayer information and help:
showLordsPrayerInfo(), prayerHelpContent(), prayerHint().

Prayer help uses shared modal presentation rather than
the microgame host.

#### Runtime preparation follow-up

Step 10 identified preview-server.mjs as a missing source.
It was included in this collection.

loadPreview() prepares runtime data.
createPreviewServer() serves prepared data and registered files.
build-preview.mjs exports prepared data and runtime files.

api/preview.json is the prepared runtime data endpoint.

The local preview server is read-only and uses an explicit
runtime file allowlist.

New game modules must be registered for both local serving
and static export.

Detailed curriculum transformations within loadPreview()
remain a final architecture verification task.

#### Recommended game development sequence

1. Agree on mechanics and compatible question formats.
2. Define the host interface.
3. Implement and test game-specific mechanics.
4. Implement presentation and interaction.
5. Register the game.
6. Integrate developer preview controls.
7. Verify pause, resume and destruction.
8. Register local and static runtime files.
9. Verify devotional progression integration.
10. Perform phone and tablet acceptance testing.

This is proposed development guidance, not an implemented
change or an approved new game specification.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Add question kind | Schema, curriculum validation, question engine/view |
| Add Challenge game | microgames/registry.mjs and host.mjs |
| Change Food Slice | microgames/food-slice/ |
| Game selection | selectMicrogame() |
| Game instructions | Registry and presentQuestion() |
| Answer evaluation | question-engine.mjs |
| Quiz scoring | finale/engine.mjs |
| Quiz presentation | finale/view.mjs, finale.css |
| Add elimination | Finale engine and elimination registry |
| Pause handling | Controller, hosts, active-time.mjs |
| Shared effects | effects/ and ui-shell.mjs |
| Prayer help | prayer-view.mjs |
| Runtime module registration | preview-server.mjs, build-preview.mjs |

#### Invariants

- Keep games independent of direct storage and navigation.
- Reuse the shared question engine.
- Report answer state before feedback finishes.
- Preserve duplicate-answer and stale-callback guards.
- Preserve independent pause reasons.
- Clean up all owned presentation resources.
- Preserve standard-question fallback.
- Preserve original finale session consistency.
- Distinguish Challenge games from finale eliminations.
- Preserve saved elimination IDs.
- Register new runtime modules in local and static builds.

#### Validation

Relevant tests:
- tests/question-engine.test.mjs
- tests/microgames.test.mjs
- tests/finale.test.mjs
- tests/prayer.test.mjs
- tests/preview.test.mjs
- tests/journey.test.mjs

Manual acceptance should cover correct and incorrect answers,
retries, duplicate input, instructions, overlapping pauses,
navigation cleanup, reduced motion, viewport changes,
interrupted quiz restoration and phone/tablet gameplay.

Build validation should cover local serving and static export.

#### Source collection

Collected the controller, question engine and presentation,
prayer presentation, active-time module, complete microgame,
finale and effects directories, preview-server.mjs and four
related test files.

Core interfaces, registry behavior, scoring, controller
integration and runtime serving were inspected directly.

Not every game implementation, test assertion or curriculum
preparation transformation was exhaustively reviewed.
Automated tests and device checks have not been executed.

No application changes are proposed during this audit.

### Step 12 - Trail system

Status: Core trail game, host, map and calibration interfaces
inspected directly.

#### Architecture

- trail/registry.mjs: game registration and configuration.
- trail/host.mjs: step validation, timing and lifecycle.
- trail/controls.mjs: reusable trail controls.
- trail/footsteps/: game mechanics and presentation.
- trail/progress-map.mjs: map construction and animation.
- trail/coordinates.mjs: production dot coordinates.
- trail/designer.mjs: coordinate calibration.
- layout.mjs: artwork geometry and checkpoint positions.
- journey.mjs: progression and persistence requirements.
- curriculum/trails.mjs: curriculum trail theme definitions.

Trail games are separate from Challenge microgames and
finale elimination games.

#### Registry and host

TRAIL_GAMES currently registers Footsteps with total 50,
registry-defined instructions and createFootsteps factory.

Relevant host functions:
nextFoot(), nextStep(), formatTrailTime(), createTrailHost().

Either foot may start. Subsequent steps must alternate.
Single-button mode accepts either foot.

Incorrect, paused, pre-start and disposed interactions
cannot advance the host.

Progress cannot exceed the configured total.
Completion is guarded against duplicate invocation.

Host interface:
start(), setPaused(reason,value), settings(), destroy(),
count getter.

Game interface:
start(), update(count,timing), setPaused(value), destroy(),
optional settings().

The game receives guarded step() and continueTrail() callbacks.

Changing the registry step total also requires reviewing
journey completion validation.

#### Footsteps mechanics

Default distance is .076 of field height per accepted step.
Default movement duration is 160 ms.
Left and right footprint positions are .41 and .59.
Arrival delay is movement duration plus 30 ms.

The world contains scenery, borders, footprints and goal art.
Walking controls remain stationary.

Destinations support checkmark, chest and key presentations.
The final key has a separate fixed interactive hit target.

Accepted step flow:
host validation -> count/timing update -> onStep ->
game update -> footprint and dirt effect -> world movement.

The host owns accepted progress.
The game owns presentation and mechanics.

#### Timing and restoration

The monotonic clock begins with the first accepted step
and ends with the final accepted step.

Independent pause reasons exclude inactive time.
Timing updates can be reported during pause and destruction.

Restoration uses count, firstFoot and elapsedMs.
Existing footprints are reconstructed without new dirt bursts.
World position is derived from restored count.

Legacy unknown timing displays Time unavailable.

#### Dirt particles

Footsteps update() creates a footprint and calls:
dirtEffects.play('burst',{variant:'dirt',anchor:footprint}).

The effects instance belongs to the moving world.

Dirt effects are cleared on pause and reduced-motion changes.
Owned effects are destroyed with the game.

The owner previously accepted the larger dirt particles.
Do not reopen this design during coordinate calibration.

#### Production coordinates

layout.mjs: TRAILS contains artwork, aspect ratio,
marker sizes, chest sizes and six checkpoint centers.

trail/coordinates.mjs: TRAIL_DOTS contains six ordered
dot segments per artwork.

Coordinates are normalized X/Y pairs in the range 0-1.
The map renderer converts them into percentage positions.

The sixth checkpoint is the final chest.

Relevant functions:
mapScene(), createProgressMap(), validDot(), normalizedPoint().

mapScene() accepts custom segments and points so the
designer can reuse the production map renderer.

Phone and tablet artwork require independent calibration.

#### Progress map animation

createProgressMap() distinguishes previous and reached
segment counts.

Previously completed segments appear immediately.
New dots are revealed in their stored order.

Initial reveal delay: 250 ms.
Dot interval: 115 ms.
Destination celebration: burst and pop.

Reduced motion skips the animated reveal.

The map supports independent pause reasons and destruction.
Destroy cancels outstanding timers and owned effects.

Map presentation does not independently grant progression.

#### Trail Designer

Designer edits draft copies of production coordinates.

trailDraftEditor() manages the selected artwork and segment.

Editing supports:
- Checkpoint and ordered-dot modes.
- Tap placement and pointer dragging.
- Existing dot selection.
- Numeric normalized X/Y coordinates.
- .001 coordinate nudges.
- Undo, delete dot, clear dots and reset segment.
- Production-renderer preview.
- Selectable JSON export with clipboard fallback.

New dots append to the segment order.
Moving existing dots preserves their order.

Export contains variant, points and segments.
It includes all six checkpoints and all six dot segments
for the selected artwork, not only the selected day.

Undo history belongs to the editor instance.
Do not assume global undo across days and artwork.

Export drafts before refreshing or closing the session.
Designer edits must not directly modify production files
or saved devotional progress.

#### Outstanding calibration

Owner accepted the larger dirt particles.

Checkpoint editing, dot editing and export are implemented,
but full designer usability and device acceptance remain pending.

Recommended workflow:
1. Verify artwork and day selection.
2. Calibrate all six phone segments and checkpoints.
3. Preview each segment.
4. Export complete phone coordinates.
5. Repeat for tablet artwork.
6. Review both exports.
7. Apply approved coordinates to production files.
8. Test actual devotional maps.

This is proposed workflow guidance, not completed calibration.

#### Future trail themes and games

The curriculum TRAIL_THEMES registry currently contains
only unassigned.

Unassigned is a valid editorial state, not a release-ready
environment.

Do not confuse existing prototype artwork with a complete
curriculum-driven trail theme system.

Additional trail environments require coordinated curriculum,
artwork, layout, coordinates and runtime integration.

Additional games should reuse the trail registry and host.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Required step count | registry.mjs, host.mjs, journey.mjs |
| Step acceptance | host.mjs: nextStep() |
| Walking speed | footsteps/game.mjs |
| Walking controls | controls.mjs, game presentation |
| Dirt particles | effects/, Footsteps update() |
| Checkpoints | layout.mjs: TRAILS |
| Trail dots | coordinates.mjs: TRAIL_DOTS |
| Map animation | progress-map.mjs |
| Calibration tools | designer.mjs |
| Restored footprints | Footsteps initialization |
| Gameplay timing | host.mjs |
| Additional trail game | Trail registry and host |
| Additional theme | curriculum/trails.mjs, artwork and layout |
| Final key | Footsteps destination and journey integration |

#### Invariants

- Keep accepted progress authoritative in the host.
- Preserve journey completion safeguards.
- Preserve alternating-foot and single-button behavior.
- Preserve independent pause reasons.
- Restore footprints without replaying dirt effects.
- Keep effects independent of progression.
- Preserve normalized coordinate bounds and dot order.
- Maintain separate phone and tablet coordinates.
- Keep designer drafts separate from production coordinates.
- Preserve complete per-artwork export.
- Preserve direct final-key completion behavior.
- Clean up timers, listeners, effects and presentation nodes.

#### Validation

Relevant tests:
- tests/trail.test.mjs
- tests/journey.test.mjs
- tests/preview.test.mjs
- tests/app-testing.test.mjs

Manual checks should cover alternating and single-button
walking, rejected input, rapid taps, pause/resume, restoration,
reduced motion, destination arrival, final key collection,
all six map segments, both artwork variants, coordinate
editing, undo, reset, export and preview.

Complete six-day device acceptance remains outstanding.

#### Source collection

Collected trail source directory, layout, controller,
preview CSS, journey, effects, curriculum trail definitions,
trail and journey tests, and post-week polish documentation.

Direct inspection focused on registry, host, Footsteps,
map rendering, designer editing/export and theme definitions.

Not every supplied file or test assertion was exhaustively
reviewed. Automated tests and device checks were not executed.

No production coordinates or application files were changed.

### Step 13 - Rewards

Status: Core reward identities, ownership transitions,
presentation and controller integration inspected directly.

#### Architecture

- reading-gems.mjs: gem identities and collection presentation.
- reading-engagement.mjs: reading and prayer reminders.
- active-time.mjs: pause-aware timing.
- journey.mjs: reward eligibility and ownership transitions.
- finale/engine.mjs: quiz scoring and stars.
- finale/view.mjs: quiz result presentation.
- treasure/view.mjs: treasure discovery interaction.
- treasure/geometry.mjs: key and chest geometry.
- treasure/discovery.css: discovery styling.
- story-review.mjs: framed artwork, gems and story review.
- preview.mjs: persistence, reward integration and Vault.
- effects/: reusable celebration effects.

Separate eligibility, ownership, presentation and persistence.

#### Reading gems

Each story has twelve stable award slots.

Bible reading: (day - 1) * 2 + 1.
Think About It: (day - 1) * 2 + 2.

The randomly selected word does not determine reward identity.

Relevant functions:
gemSlot(), gemAsset(), validGems(), addGem(), wordMatches(),
cueClock(), createReadingGems(), canCollectReadingGem(),
collectReadingGem().

Collected gems are unique sorted integers from 1 through 12.

The current journey owns one story's collected gems.

#### Hidden gem interaction

Eligible words contain at least four letters.
Candidate selection excludes partial words, verse numbers,
Word Helps and existing interactive elements.

Words must be fully visible and occupy a single client rect.

Timing:
- GEM_CUE_MS: 1000.
- Visibility polling: 250 ms.
- Letter-wave duration: 900 ms.
- Post-scroll quiet period: 300 ms.
- Standard celebration: 1200 ms.
- Reduced-motion celebration: 450 ms.

The hidden word supports touch and keyboard interaction.

Collection flow:
eligible section -> visible word -> cue -> child interaction ->
onCollect -> journey validation and controller persistence ->
restore original text -> celebration.

The view never writes journey storage directly.
It celebrates only after the host accepts the award.

Destroy restores modified text and removes owned timers,
listeners and celebration nodes.

#### Reading engagement distinction

Reading engagement and gem cue timing are separate systems.

Reading engagement uses estimated reading time and a prayer
reminder. Gem cues use their own visible-content timing.

Do not assume that changing reading pacing changes gem timing.
Gem collection is not required for devotional progression.

#### Eligibility and review

canCollectReadingGem() permits eligible current-day sections
and sections from previously completed days.

collectReadingGem() delegates duplicate prevention to addGem().

Missed gems can be collected during eligible story review.
The controller mounts gems on reviewed Scripture and
Think About It content.

Review does not advance devotional progression, but it can
legitimately update gem ownership.

Do not describe all review screens as strictly read-only.

#### Gem presentation

GEM_POSITIONS and GEM_WIDTH define frame-relative geometry
derived from owner artwork.

framedStory() in story-review.mjs provides reusable framed
story artwork with collected gems.

Story title, daily completion and Story Info share this
presentation and collected gem state.

Preserve shared framing rather than duplicating gem layouts.

#### Quiz scoring

finale/engine.mjs is authoritative for quiz scoring.

Correct answer: 100 + 10 per remaining whole bonus second.
Bonus window: 30000 ms.
Incorrect answer: zero.
Maximum score per question: 400.
Maximum ten-question score: 4000.

Stars depend on correct answers:
10 = three stars.
8 or 9 = two stars.
0 through 7 = one star.

Original Day 6 finaleSession remains in journey state.

#### Personal bests

bestQuizRecord() combines the original valid completed finale
with saved quizBest.

recordQuizReplay() accepts only valid completed attempts
when treasureEarned() is true.

Correct-answer best and points best are independent maxima.
Displayed best values need not originate from one attempt.

Original finaleSession is not overwritten by replays.

Unfinished Vault replay state is temporary.
Leaving the replay screen clears the attempt.

Do not confuse original finale restoration with replay
persistence.

Legacy completions without a recorded finale may have no
original quiz record.

#### Final key and treasure ownership

Treasure state is null before final entitlement.

States:
- pending: final key collected, discovery authorized.
- earned: treasure awarded, discovery not yet acknowledged.
- complete: discovery finished.

collectFinalKey() requires Day 6, active eligible journey,
trail-task screen, no pending checklist and 50 accepted steps.

It records the sixth completed date and pending entitlement
in one transition.

awardTreasure() transitions pending to earned.
finishTreasure() transitions earned to complete.

treasureEarned() requires six completed dates and either
earned or complete state.

The controller records ownership before the unlocking
animation finishes.

If interrupted after entitlement, resume discovery.
If interrupted after award, restore the earned prize.
Do not award a second treasure during restoration.

#### Treasure discovery presentation

createTreasureView() receives story identity, treasure data,
earned state, onAward and onFinish callbacks.

It does not write journey storage or award on a timer.

Chest artwork uses front and back layers with shared geometry.
The key is positioned between those layers.

geometry.mjs provides KEY_ALIGNMENT, keyPath(), swoopPoints()
and UNLOCK_TIMING.

Unlock animation:
- Swoop: 900 ms.
- Straight insertion: 350 ms.
- Shared poof and firework celebration.

The view handles reduced motion, viewport changes,
independent pause reasons and destruction.

Previously earned prizes can appear immediately without
repeating the unlocking interaction.

#### Treasure Vault

Relevant controller functions:
vault(), treasure(), treasureQuiz(), treasureDiscovery().

The Vault presents earned collectibles and access to
treasure detail, Story Info, quiz replay and Best Score.

Pending discovery can be resumed through the Vault.

The actual app reflects one available story.
Developer preview may show illustrative locked treasures.

The Vault is not yet an independent multi-story collection
management system.

#### Multiple-story and profile implications

Gem slots, original quiz sessions, personal bests and
treasure ownership currently belong to one journey.

Future multi-story support must distinguish identical
gem slot numbers belonging to different stories.

Reward ownership must eventually distinguish stories
and child profiles.

Do not prematurely select a storage format or implement
a profile system during this audit.

#### Practical source lookup

| Change | Primary location |
| --- | --- |
| Gem frequency | reading-gems.mjs: GEM_CUE_MS |
| Eligible words | wordMatches(), candidate selection |
| Reading reminders | reading-engagement.mjs |
| Gem eligibility | journey.mjs: canCollectReadingGem() |
| Duplicate gems | addGem(), collectReadingGem() |
| Gem arrangement | GEM_POSITIONS, framedStory() |
| Gem celebration | reading-gems.mjs, preview.css |
| Quiz scoring | finale/engine.mjs: quizPoints() |
| Stars | quizStars() |
| Personal bests | bestQuizRecord(), recordQuizReplay() |
| Final entitlement | collectFinalKey() |
| Treasure ownership | awardTreasure(), finishTreasure() |
| Key animation | treasure/geometry.mjs |
| Chest interaction | treasure/view.mjs |
| Vault | preview.mjs: vault() |
| Story review | story-review.mjs, controller |

#### Invariants

- Keep reward eligibility separate from presentation.
- Record accepted rewards before celebration completion.
- Preserve stable per-story gem identities.
- Prevent duplicate gem awards.
- Allow eligible missed gems during review.
- Preserve original Scripture and Word Help interactions.
- Keep gem timing separate from reading engagement.
- Preserve original finale results during replay.
- Preserve independent personal-best calculations.
- Accept only valid completed replay results.
- Preserve atomic final-key entitlement.
- Distinguish pending, earned and complete treasure states.
- Restore earned prizes without duplicate awards.
- Preserve pause, reduced-motion and cleanup behavior.
- Keep normal and QA reward state isolated.

#### Validation

Relevant tests:
- tests/reading-gems.test.mjs
- tests/reading-engagement.test.mjs
- tests/finale.test.mjs
- tests/treasure.test.mjs
- tests/journey.test.mjs
- tests/story-review.test.mjs
- tests/preview.test.mjs
- tests/app-testing.test.mjs

Manual checks should cover:
- Gem collection, missed gems and duplicate prevention.
- Word Help compatibility and reading text restoration.
- Scroll, pause and reduced-motion behavior.
- Original quiz restoration and replay personal bests.
- Final key entitlement and interrupted discovery.
- Earned treasure restoration and Vault access.
- Normal and QA reward isolation.
- Phone and tablet reward presentation.

Complete six-day actual-app acceptance remains outstanding.

#### Source collection

Collected 27 files covering reading gems, engagement,
active timing, journey, controller, layout, styling,
story review, finale, treasure, effects, approved OT55
content and six related test files.

Direct inspection focused on gem collection, journey reward
transitions, quiz scoring, replay integration, treasure
discovery geometry and Vault behavior.

Not every supplied module or test assertion was exhaustively
reviewed. Automated tests and device checks were not executed.

No reward rules, curriculum or application files were changed.

### Step 14 - Developer tools

Status: Developer environments, Review Studio architecture,
transport implementations and runtime loading inspected.

#### Entry points

- site-index.html: Developer Workspace.
- app.html: actual child application.
- preview.html: Child Preview and Developer Playground.
- review.html: Review Studio.
- preview.mjs: shared child and preview controller.
- app-testing.mjs: isolated QA journey and calendar.
- trail/designer.mjs: coordinate calibration.
- src/review/: curriculum development environment.
- preview-server.mjs: local preview and runtime preparation.
- review-server.mjs: local curriculum services.

#### Testing environments

| Environment | Progress behavior |
| --- | --- |
| Normal app | Persistent, real calendar |
| app.html?testing=1 | Separate persistent QA journey |
| Visual Preview | Temporary visual state |
| preview.html?journey=1 | Normal journey storage |
| Developer test clock | Temporary sandbox |
| Developer Playground | Temporary activity state |
| Trail Designer | Temporary coordinate drafts |
| Review Studio | Separate editorial session |

Normal app and Guided Preview share normal journey storage
when running on the same browser origin.

Do not treat Guided Preview as isolated QA.

Actual App Testing uses bibloquest.app-testing.v1.
Its menu exposes conditional Advance to Next Day and
Reset Test Journey controls.

Actual App Testing exercises the actual child application.
Use it for accelerated end-to-end devotional acceptance.

The developer test clock is a separate temporary sandbox.

#### Developer Playground

Supported sections include:
- Question sizing and presentation.
- Standard answers and registered microgames.
- Shared visual effects and answer feedback.
- Trail activity.
- Trail Designer.
- Finale gameplay.
- Quiz eliminations.
- Quiz results.
- Treasure discovery.

Development settings include question length and preset,
game selection, trail total, starting progress, movement
distance, speed, destination, artwork variant, trail day,
elimination type, correct-answer slot, quiz score and
quick-testing controls.

Visual Preview also provides screen, day, progress,
theme and device controls.

Relevant controller functions:
playground(), playgroundQuestions(), changeMode(),
mountTrail(), mountFinale(), render() and init().

New activities should consider appropriate Playground
integration as part of their development plan.

#### Review Studio architecture

| Module | Responsibility |
| --- | --- |
| studio.mjs | Editorial workflow and controller |
| editor.mjs | Structured curriculum editing |
| session.mjs | Import, persistence and restoration |
| review-state.mjs | Reviews, blockers and approval tasks |
| markdown.mjs | Editorial note presentation |
| reading-service.mjs | Canonical Scripture previews |
| transport.mjs | Local server communication |
| browser-transport.mjs | Static browser services |
| studio.css | Studio presentation |

Editor sections:
overview, day1 through day6, quiz and treasure.

These correspond to Lesson details, six devotional days,
Final quiz, and Treasure & trail.

#### Editorial sessions

The session distinguishes original imported lesson content
from the working lesson.

Relevant functions:
parseLesson(), createSession(), parseSession(),
serializeSession(), attachNotes(), mergeEditorialNotes(),
restoreOriginal(), saveSession(), readSession(),
validationRequest().

Review Studio storage:
bibloquest.review.session.v1.

This is separate from normal child and QA storage.

Import limits:
- Session: 4 MiB.
- Lesson: 1 MiB.
- Editorial notes: 512 KiB.

Preserve import limits, original/working separation,
explicit restoration and session export behavior.

#### Editorial review state

Relevant functions:
sectionSnapshot(), reviewedSections(), retainSectionReviews(),
markSection(), decideBlocker(), outstandingBlockers(),
approvalTasks(), approvalGaps().

Review decisions are associated with content snapshots.

Preserve the relationship between reviewed content and
review decisions when changing curriculum editing behavior.

Do not treat a prior review as unconditional approval of
subsequently changed content.

#### Scripture editing

editor.mjs provides:
verseWords(), makeExcerpt(), excerptSpan(), editVersePortion(),
wholeVersePortion(), readingGroups(), moveReadingGroup(),
insertReadingSpan(), replaceVersePortions(), readingReference().

reading-service.mjs resolves selected spans against the
canonical Scripture library.

Preserve canonical Scripture text, references, excerpt
boundaries and shared rendering.

#### Local and static Review Studio

Both environments support Scripture previews, validation
and explicit approval artifact generation.

Local transport sends JSON requests to:
- /api/reading
- /api/validate
- /api/approve

The static build substitutes browser-transport.mjs for
transport.mjs.

The browser transport loads canonical Scripture assets,
uses generated structural validation and shares curriculum
semantic validation and approval logic.

Imported lesson data stays in the browser in static mode.

Neither environment automatically writes approved artifacts
into the repository.

Changes to curriculum validation and approval must consider
both Node.js and browser execution.

#### Local Review Studio safeguards

review-server.mjs binds to 127.0.0.1 on port 4173.

Safeguards include:
- Exact Host and Origin checks.
- Same-origin JSON requests with Studio-specific header.
- Bounded request size.
- Explicit static asset allowlist.
- Restricted API operations.
- Content security and no-store headers.
- No arbitrary caller-supplied filesystem paths.
- No automatic repository writes.
- No inferred approval after validation failure.

Approval returns a generated artifact.
Owner authorization and repository integration remain separate.

Preserve these restrictions when modifying the server.

#### Runtime preparation follow-up

loadPreview() explicitly loads content/approved/ot55.json.

It checks the approved file against an expected SHA-256
export hash before proceeding.

Current runtime preparation is therefore specifically
bound to the OT55 approved artifact.

Adding another approved JSON file alone does not make
another story playable.

The second playable story milestone must address runtime
loading alongside independent story progress, artwork
and reward ownership.

This closes the specific approved-lesson loading question
from Steps 10 and 11.

A complete inventory of runtime content transformations
remains a final architecture verification task.

#### Recommended tool selection

| Task | Preferred tool |
| --- | --- |
| Screen layout and typography | Visual Preview |
| Phone/tablet comparison | Visual Preview |
| Long question text | Question Playground |
| Challenge game mechanics | Microgame Playground |
| Shared animations | Effects Playground |
| Footsteps mechanics | Trail Activity Playground |
| Map calibration | Trail Designer |
| Quiz elimination | Quiz Elimination Playground |
| Score presentation | Quiz Results Playground |
| Chest unlocking | Treasure Discovery Playground |
| Specific devotional day | Developer test clock |
| Complete devotional journey | Actual App Testing |
| Saved journey restoration | Actual App Testing |
| Genuine calendar restrictions | Normal app |
| Curriculum editing | Review Studio |
| Scripture excerpt review | Review Studio |
| Approved artifact generation | Review Studio with owner approval |
| Deployed child experience | Normal deployed app |

Use the smallest appropriate testing environment during
implementation, followed by relevant integration and
actual-device acceptance.

#### Invariants

- Preserve shared child and preview implementations.
- Keep QA progress separate from normal progress.
- Do not treat Guided Preview as isolated storage.
- Keep temporary Playground state separate from journeys.
- Keep designer drafts separate from production coordinates.
- Keep editorial sessions separate from child progress.
- Preserve original and working lesson separation.
- Preserve content-associated editorial review decisions.
- Preserve explicit owner approval requirements.
- Maintain local and static curriculum service compatibility.
- Preserve local server restrictions.
- Do not automatically write approved artifacts to the repo.

#### Validation

Relevant tests:
- tests/app-testing.test.mjs
- tests/preview.test.mjs
- tests/review.test.mjs
- tests/curriculum.test.mjs
- tests/site.test.mjs

Manual acceptance should cover developer mode isolation,
QA calendar controls, reset behavior, Playground controls,
session import/export, restoration, editorial review changes,
Scripture previews, validation and explicit approval.

Test local and static Review Studio separately when changing
curriculum services or transport behavior.

#### Source collection

Collected 24 files including four HTML entry points,
package.json, child controller, QA module, Trail Designer,
Review Studio source directory, both local server scripts,
three related test files and two workflow documents.

Direct inspection focused on developer controller entry
points, Playground controls, Review Studio module interfaces,
local server safeguards, browser transport and approved
runtime lesson loading.

Not every editor implementation, runtime transformation
or test assertion was exhaustively reviewed.

Automated tests and device checks were not executed.
No application or curriculum files were changed.

### Step 15 - Testing and deployment

Status: Package commands, test inventory, verification scripts,
static builds and CI workflow definitions inspected.

#### Environment

CI uses Node.js 22.
Curriculum and Scripture verification run on Windows and Ubuntu.
Pages builds run on Ubuntu.

Direct development dependency: Ajv 8.20.0.
Testing uses the built-in Node.js test runner.

Pinned dependency installation:
npm ci --ignore-scripts --no-audit --no-fund

There is no generic npm test command in package.json.

#### Command reference

| Command | Purpose |
| --- | --- |
| npm run preview | Local Child Preview |
| npm run review | Local Review Studio |
| npm run validate:curriculum | Authored lesson validation |
| npm run test:curriculum | Curriculum regression tests |
| npm run test:review | Review Studio regression tests |
| npm run test:preview | Child application regression suite |
| npm run test:site | Static workspace tests |
| npm run build:preview | Static preview export |
| npm run build:site | Complete workspace export |

Additional verification:

node scripts/verify-prototype-assets.mjs
node scripts/verify-bsb.mjs
node scripts/audit-bsb-usj.mjs content/scripture/usj-candidate/source.zip --verify

Individual tests can be executed with node --test followed
by one or more test file paths.

Example:
node --test tests/trail.test.mjs tests/journey.test.mjs

#### Test inventory

Twenty automated test files reside in tests/.

| Test file | Primary responsibility |
| --- | --- |
| app-testing.test.mjs | QA journey and calendar |
| bsb.test.mjs | Bible indexing and integrity |
| curriculum.test.mjs | Validation and approval |
| finale.test.mjs | Quiz scoring and sessions |
| journey.test.mjs | Progression, persistence and rewards |
| microgames.test.mjs | Game hosts and mechanics |
| prayer.test.mjs | Prayer content and presentation |
| preview.test.mjs | Child application integration |
| question-engine.test.mjs | Answer evaluation |
| reading-engagement.test.mjs | Reading and prayer pacing |
| reading-gems.test.mjs | Gem identities and interactions |
| reading.test.mjs | Scripture presentation |
| review.test.mjs | Review Studio |
| site.test.mjs | Static build and browser compatibility |
| story-catalog.test.mjs | Story identity and availability |
| story-review.test.mjs | Completed-story review |
| structured.test.mjs | Canonical structured Scripture |
| trail.test.mjs | Trail host, coordinates and calibration |
| treasure.test.mjs | Treasure discovery |
| usj.test.mjs | USJ parsing and comparison |

test:preview groups fourteen test files covering child
application behavior and shared reading presentation.

#### Recommended change-to-test reference

Test names below omit the .test.mjs suffix.

| Change | Primary tests | Additional checks |
| --- | --- | --- |
| Shared UI | preview | Device layouts |
| Navigation | preview, journey | app-testing |
| Daily progression | journey, app-testing | preview |
| Persistence | journey, app-testing | Affected activities |
| Story selection | story-catalog | preview |
| Story review | story-review | journey, reading-gems |
| Answer evaluation | question-engine | curriculum |
| Question presentation | preview, question-engine | Device checks |
| Challenge games | microgames | question-engine, preview |
| Prayer content | prayer | curriculum |
| Reading pacing | reading-engagement | journey |
| Gem collection | reading-gems, journey | story-review |
| Quiz scoring | finale | journey |
| Quiz eliminations | finale | preview, site |
| Footsteps | trail | journey |
| Trail coordinates | trail | Phone/tablet maps |
| Trail Designer | trail | Editing and export |
| Treasure discovery | treasure, journey | preview |
| Curriculum schema | curriculum | review, site |
| Review Studio | review | curriculum, site |
| Scripture parsing | bsb, usj, structured | reading |
| Scripture presentation | reading | preview, story-review |
| Runtime modules | preview, site | Static build |
| Deployment | site | Static build and CI |

This is a recommended starting point, not an exhaustive
dependency matrix or proof of complete coverage.

#### Recommended validation levels

1. Targeted checks: verify the specific change.
2. Integration checks: verify affected subsystem relationships.
3. Regression and build: verify broader compatibility.
4. Device acceptance: verify actual user experience.

Choose validation according to change risk and dependencies.

A small visual edit may need focused visual acceptance rather
than a complete regression run.

Persistence, progression, curriculum and shared infrastructure
changes can warrant broader validation.

Always report exact commands, results and limitations.
Never infer unexecuted tests or owner acceptance.

#### Curriculum and Scripture verification

validate-curriculum.mjs validates real JSON lessons in
content/lessons/ and the designated synthetic fixture.

It checks filenames, regular-file status, structural and
semantic validity against canonical Scripture.

It reports issue codes and paths without printing lesson text.

Do not assume this command independently validates every
approved runtime artifact.

verify-bsb.mjs verifies the historical BSB snapshot.

audit-bsb-usj.mjs reproduces and verifies USJ import and
comparison results.

Approved runtime loading provides additional integrity checks.

#### Artwork verification

verify-prototype-assets.mjs reads docs/prototype-assets.sha256.

It rejects malformed entries, duplicate paths, missing assets
and SHA-256 mismatches.

build-preview.mjs also verifies registered artwork hashes
before exporting runtime files.

Investigate unexpected mismatches.
Do not automatically regenerate manifests to bypass integrity
checks.

Intentional artwork replacement requires coordinated manifest
and documentation updates where applicable.

#### Static build architecture

build-preview.mjs:
- Prepares validated runtime data through loadPreview().
- Verifies registered artwork.
- Copies explicitly registered runtime files.
- Writes actual app and Child Preview HTML.
- Writes api/preview.json.
- Adds static security metadata and .nojekyll.
- Creates a fresh output directory.

build-site.mjs:
- Verifies canonical Scripture data and book hashes.
- Compiles the trusted schema using pinned Ajv.
- Calls buildPreview().
- Adds Developer Workspace and Review Studio.
- Substitutes browser transport for local transport.
- Includes generated browser structural validation.
- Copies canonical Scripture assets.
- Includes applicable third-party licenses.
- Reports the output path to GitHub Actions.

New runtime modules must be considered in both local
server allowlists and static build file lists.

Local success does not guarantee static availability.

#### GitHub Actions

.github/workflows/curriculum.yml:
- Pull requests, main pushes and manual dispatch.
- Windows and Ubuntu with Node.js 22.
- Pinned dependency installation.
- Curriculum validation and regression tests.
- Review Studio syntax and regression tests.
- Artwork verification.
- Child controller syntax and preview regression tests.
- Static workspace and browser validation tests.

.github/workflows/scripture.yml:
- Pull requests, main pushes and manual dispatch.
- Windows and Ubuntu with Node.js 22.
- Historical BSB verification.
- USJ import and comparison verification.
- BSB, reading, USJ and structured Scripture tests.

.github/workflows/pages.yml:
- Main pushes and manual dispatch.
- Ubuntu with Node.js 22.
- Build and deployment restricted to main.
- Pinned dependency installation.
- Curriculum, review, preview and site validation.
- USJ import verification.
- Complete static workspace build.
- Upload Pages artifact.
- Deploy only after its build job succeeds.

The Pages workflow runs its own validation.
It does not depend on completion of the separate Curriculum
and Scripture workflows.

Successful deployment does not prove that all separate
Windows and Ubuntu verification jobs passed.

#### Deployment and acceptance distinctions

Keep these statuses separate:
- Local tests passed.
- CI passed.
- Static build passed.
- Deployment succeeded.
- Owner accepted behavior.
- Production release authorized.

Owner controls commits and pushes.
Scripts must not automatically commit, push or deploy.

Review the local diff and perform appropriate acceptance
before pushing owner-managed changes to main.

#### Outstanding acceptance

The supplied handoff records:
- Daily completion layout/navigation accepted on iPhone.
- Larger Footsteps dirt particles accepted.
- Trail Designer dot placement working.
- Day switching and export usability still to verify.
- Final phone and tablet calibration pending.
- Day 5/6 sequencing and refresh behavior pending.
- Normal versus QA calendar restrictions pending.
- Final key, chest and Vault acceptance pending.
- iPad and reduced-motion checks pending.
- Complete six-day actual-app acceptance pending.

Historical PR #53 test limitations include missing Ajv and
an unavailable offline npm dependency.

These describe the earlier execution environment, not
necessarily the owner's current local environment.

Latest live CI status was not established by this audit.

#### Invariants

- Use existing test infrastructure.
- Select validation according to risk and dependencies.
- Preserve content and artwork integrity checks.
- Preserve local and static runtime compatibility.
- Preserve browser and Node curriculum validation parity.
- Preserve Windows and Ubuntu CI coverage.
- Keep normal and QA progress isolated.
- Distinguish automated success from device acceptance.
- Report actual evidence rather than inferred success.
- Preserve owner control of commits, pushes and release.

#### Source collection

Collected 36 files:
20 test files, eight development scripts, three workflow
definitions, package.json and four project documents.

Direct inspection covered package commands, workflow
definitions, static builds, artwork and curriculum
verification, test descriptions and current handoff status.

Not every test assertion or script implementation was
exhaustively reviewed.

No automated tests, builds, deployments or device checks
were executed during this documentation audit.

#### Subsystem investigation milestone

Steps 5 through 15 establish the main subsystem findings.

The next phase should consolidate these findings into
maintainable current-state architecture and task-oriented
references rather than copying the entire audit into
permanent documentation.

Preserve unresolved gaps for final source verification,
including detailed runtime content preparation.

No application or curriculum files were changed.

### Step 16 - Fill gaps in architecture documentation

Reviewed eight current project documents and confirmed that
all fifteen previous audit steps were recorded.

ARCHITECTURE.md primarily followed chronological development
milestones, making current behavior harder to locate.

Added a current-state architecture section covering:

- Application boundaries.
- Entry points and runtime preparation.
- Shared presentation.
- Navigation and activity lifecycle.
- Devotional progression.
- Persistence and restoration.
- Curriculum and Scripture.
- Questions and interactive activities.
- Trail system.
- Rewards.
- Developer environments.
- Review Studio.
- Build and deployment.
- Future extension boundaries.

Preserved existing architecture material and identified it
as historical development records.

Current-state documentation summarizes Steps 5 through 15
without reproducing the entire investigation.

Detailed runtime preparation verification and contradiction
resolution remain assigned to later audit steps.

PROJECT-MAP.md remains the Step 17 deliverable.
Cross-system dependencies remain the Step 18 deliverable.
Documentation maintenance and agent instruction changes
remain assigned to Steps 19 and 20.

No application or curriculum files were changed.
No automated tests were executed.

### Step 17 - Create a practical project map

Confirmed Step 16 was recorded and the current-state
architecture section exists.

Created docs/PROJECT-MAP.md as a task-oriented index.

The map covers:
- Selective documentation reading.
- Application entry points.
- Task-to-source and test lookup.
- Shared UI and navigation.
- Progression and persistence.
- Stories, Scripture and reading.
- Questions, Challenge and prayer.
- Trails and maps.
- Finale and treasure.
- Curriculum and Review Studio.
- Content and artwork locations.
- Developer tool selection.
- Build and deployment.
- Testing commands.

Source locations were checked against the repository inventory.
Responsibilities and recommended tests derive from previous
subsystem investigations.

The map identifies starting points rather than exhaustive
dependency sets.

Detailed cross-system relationships remain assigned to Step 18.
Documentation maintenance and agent instruction changes
remain assigned to Steps 19 and 20.

Final source verification remains assigned to Step 21.

No application or curriculum files were changed.
No automated tests were executed.

### Step 18 - Document cross-system dependencies

Reviewed six current documents and confirmed that Step 17
was recorded and PROJECT-MAP.md exists.

Added a Cross-system dependencies subsection to the
current-state architecture reference.

The subsection covers:

- Authoritative responsibility boundaries.
- Principal runtime, activity, reward and editorial data flows.
- Conditional subsystem dependencies.
- Lifecycle and timing considerations.
- Persistence-sensitive changes.
- Four provisional change-impact classifications.
- A focused planning checklist.

The classifications describe architectural impact rather
than required ChatGPT reasoning effort.

Instant remains preferred for both planning and implementation,
including larger changes divided into manageable increments.

Dependency relationships are investigation starting points,
not an exhaustive source import graph.

Preserved the Project Map as a task-to-file index rather
than duplicating the dependency reference there.

Final source verification remains assigned to Step 21.
Documentation maintenance remains assigned to Step 19.
Agent instruction changes remain assigned to Step 20.

No application or curriculum files were changed.
No automated tests were executed.

### Step 19 - Establish documentation maintenance rules

Confirmed Step 18 was recorded successfully.

Expanded the existing Documentation section in
DEVELOPMENT-WORKFLOW.md.

Established guidance for:

- Selective documentation reading.
- Document responsibilities and update triggers.
- Single authoritative information locations.
- Proportional documentation maintenance.
- Documentation impact review after implementation.
- Current-state handoff maintenance.
- Preservation of significant historical decisions.
- Distinguishing implementation from approved requirements.
- Retaining the completed audit as a historical record.

Minor implementation changes do not automatically require
durable documentation updates.

Existing handoff, owner authorization and significant-decision
requirements remain in effect.

The Development Workflow owns detailed maintenance policy.
Step 20 will update AGENTS.md with concise instructions
rather than duplicating that policy.

No application or curriculum files were changed.
No automated tests were executed.

### Step 20 - Update agent instructions

Reviewed six current documents and confirmed that Step 19
was recorded successfully.

Updated AGENTS.md to establish:

- Project Map and current-state architecture orientation.
- Selective documentation and source collection.
- Instant-first discussion, planning and implementation.
- Manageable implementation increments.
- Specific justification and owner approval for escalation.
- Dependency-aware investigation.
- Usage-efficient communication.
- Proportional documentation maintenance.
- Risk-based validation and evidence reporting.

Preserved existing visual identity, shared UI, game lifecycle,
owner authority, privacy, persistence and release safeguards.

Detailed procedures remain in DEVELOPMENT-WORKFLOW.md.
AGENTS.md provides standing instructions without reproducing
the complete workflow.

Documentation improvement phase complete after local
application of these changes.

Final source verification, contradiction review and fresh
Instant chat acceptance remain pending.

No application or curriculum files were changed.
No automated tests were executed.

### Step 21 - Check documentation against source code

Completed five targeted source verification groups:

- 21A: Application entry points, navigation, progression
  and persistence.
- 21B: Shared UI, responsive layout, questions and
  interactive activities.
- 21C: Trail, finale, rewards and treasure.
- 21D: Curriculum, Scripture, story registration and
  Review Studio.
- 21E: Developer tools, testing, build and deployment.

The inspected source, interfaces and configuration generally
agree with the current-state architecture and Project Map.

#### Documentation corrections and improvements

F21-01 - Initial QA progress

Clarify that initial Actual App Testing progress can be
initialized from normal progress. Subsequent QA storage
and reset operations remain isolated.

F21-02 - Daily completion source lookup

List story-review.mjs as a primary source for the daily
completion screen because it contains dailyCompletionBody().

F21-03 - Reading engagement thresholds

Document the current defaults of five words per second,
a five-second minimum, a 45-second maximum and a
ten-second prayer reminder threshold.

These are gentle engagement defaults, not mandatory
completion requirements.

F21-04 - Runtime lesson registration and integrity

Make explicit that preview-server.mjs loads the registered
OT55 approved lesson and verifies its expected export hash,
validation and approved status.

Adding another approved lesson alone does not make another
story playable.

#### Verification limitations

Verification consisted of targeted static source inspection,
module inventory, selected implementation statements,
exported interfaces, constants and configuration.

It was not an exhaustive line-by-line or behavioral audit.

No automated tests, builds or device checks were executed.
Live CI and deployment status were not verified.

No application defects requiring immediate investigation
were identified within the inspected scope.

The four documentation findings are deferred to Step 24.

No application or curriculum files were changed.

### Step 22 - Check for contradictions and duplication

Reviewed the current documentation archive and confirmed
that Step 21 was recorded successfully.

The documentation structure provides distinct responsibilities
for standing instructions, workflow, source lookup, architecture,
product requirements, testing, status, roadmap and decisions.

#### Findings

F22-01 - Reasoning escalation consistency

Align Development Workflow escalation guidance with the
more specific Instant-first instructions in AGENTS.md.
Complexity alone does not justify escalation.
Prefer manageable increments and require owner approval.

F22-02 - Historical architecture hierarchy

Correct the Markdown heading hierarchy so historical
architecture records are clearly subordinate to their
historical section.

F22-03 - Current project handoff

Refresh the current snapshot with recent development,
audit status, outstanding calibration and acceptance work.
Distinguish verified results from unconfirmed status.

F22-04 - Roadmap currency

Provide a concise current development direction.
Clarify superseded candidate statuses and anticipated
PR numbering without unnecessarily rewriting history.

F22-05 - Testing navigation

Add a concise current-state validation index before
the extensive historical acceptance records.

#### Resolution approach

Preserve useful historical material.

Maintain distinct authoritative document responsibilities.
Avoid unnecessary duplication and wholesale rewrites.

Combine these findings with F21-01 through F21-04
and any fresh-chat findings during Step 24.

The fresh-chat test should evaluate the existing
documentation before final corrections.

This was a targeted consistency review, not an exhaustive
sentence-by-sentence comparison of all historical records.

No application or curriculum files were changed.
No automated tests were executed.

### Step 23 - Test usefulness in a fresh Instant chat

Result: PASSED.

The owner supplied the response from a fresh Instant chat
given eight current development documents.

The completed audit itself was deliberately excluded.

The test included six hypothetical development requests:

- Footsteps particle appearance.
- Shared Continue button dimensions.
- Day-specific devotional activity ordering.
- Another true/false Challenge microgame.
- A second playable story.
- Independent child profiles.

The response demonstrated appropriate source identification,
responsibility boundaries, dependency awareness, persistence
considerations, validation planning and implementation
decomposition.

Qualitative assessment: 59 of 60 points across six scenarios.
This is a reviewer assessment, not an automated benchmark.

The response correctly distinguished normal progress,
persistent Actual App Testing, shared-storage Guided Preview
and temporary developer environments.

It identified current development priorities and distinguished
historical test results from independently verified results.

It remained in Discussion Mode and reported no implementation,
GitHub access, test execution or reasoning escalation.

A particularly useful recommendation was to coordinate
multi-story and profile persistence architecture before
implementing either foundational storage change.

#### Additional documentation findings

F23-01 - Historical product requirements

Clarify that historical Design Bible descriptions may be
superseded by later approved decisions.

F23-02 - Microgame selection

Make the current first-compatible-game selection behavior
easier to discover in the architecture reference.

F23-03 - Coordinated persistence planning

Identify multi-story and profile persistence as a coordinated
future architectural planning milestone.

Do not prematurely authorize or define the storage schema,
calendar policy, simultaneous story policy, profile preferences
or migration implementation.

#### Conclusion

The documentation provides a strong basis for Instant-first
discussion, planning and targeted source investigation.

Foundational architectural impact does not automatically
require higher reasoning effort.

The test demonstrates documentation-assisted planning
readiness, not implementation correctness.

Actual usage consumption was not independently measured.

Address the remaining documentation findings in Step 24.

No application or curriculum files were changed.
No automated tests were executed.

### Step 24 - Address remaining gaps

Addressed the twelve documentation findings through three
manageable implementation groups.

#### Group 24A - Architecture and Project Map

- F21-01: Initial QA progress initialization.
- F21-02: Daily completion screen source lookup.
- F21-03: Reading engagement thresholds.
- F21-04: Runtime lesson registration and integrity.
- F22-02: Historical architecture heading hierarchy.
- F23-02: First-compatible-microgame selection.

#### Group 24B - Workflow, design and testing

- F22-01: Consistent Instant-first escalation guidance.
- F22-05: Current-state validation quick reference.
- F23-01: Interpretation of historical design requirements.

#### Group 24C - Handoff and roadmap

- F22-03: Refreshed current project status and next tasks.
- F22-04: Current roadmap separated from historical milestones.
- F23-03: Coordinated multi-story and profile persistence planning.

Historical records were preserved where useful.

No future storage schema or unresolved product policy was approved.
No application or curriculum files were changed by these corrections.
No application regression tests were executed.

Final owner review, commit and push remain pending.

### Step 25 - Final review and completion

Reviewed the final documentation archive and Git status.

All twelve documentation findings are recorded as addressed.
The current project handoff and roadmap identify the next
development tasks.

The working tree contains documentation changes only.
One trailing whitespace issue in AGENTS.md was identified
for correction.

The owner completes this milestone by reviewing, committing
and pushing the final documentation.

The audit becomes a historical record after that commit.
Routine development should use the maintained project
documentation rather than rereading this investigation.

No application regression tests were executed.
Current CI and deployment status remain unverified.
