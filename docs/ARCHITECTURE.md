# Technical architecture

## Current-state architecture

This section describes the implemented application as established
by the Instant Readiness Audit, Steps 5 through 15.

Read the relevant subsection for the task at hand. The historical
material below records earlier architectural decisions and
implementation milestones. It may describe superseded behavior.

For product requirements and visual decisions, consult DESIGN-BIBLE.md.
For current implementation status and outstanding acceptance, consult
PROJECT-HANDOFF.md. For validation, consult TESTING.md.

Source code remains authoritative for actual implemented behavior.
Resolve discrepancies rather than silently assuming that historical
documentation describes the current implementation.

### Application boundaries

BibloQuest currently provides:

- A child-facing web application.
- A catalog of 123 stable curriculum IDs organized into thirteen Story Paths (D080).
- Multiple discoverable six-day devotionals (OT55 is the existing developer specimen).
- Calendar-gated devotional progression.
- Questions, Challenge games, prayer and trail activities.
- A final scored quiz, reading gems and treasure discovery.
- Treasure Vault and completed-story review.
- Developer preview and isolated actual-app QA environments.
- Review Studio for curriculum development and approval.
- A static development workspace deployed through GitHub Pages.

The child catalog keeps canonical OT/NT story order and IDs independent of
path membership, display order, preferred foreground and theme. The path
list derives one-based Story labels from its ordered IDs. The path color
flows into the catalog and existing devotional accent surfaces; named
preview overrides and the shared game palette remain unchanged.

Multiple story journeys and cross-story treasures belong to one implicit local child profile. The child-profile chooser/editor, native applications and production distribution remain future capabilities.

Do not infer release readiness from prototype functionality.

### Entry points and runtime preparation

Root entry points:

- app.html: actual child application.
- preview.html: Child Preview and Developer Playground.
- review.html: Review Studio.
- site-index.html: Developer Workspace.

src/child/preview.mjs is the shared child application and preview
controller. It coordinates startup, navigation, rendering, activity
mounting, persistence, developer controls and cleanup.

scripts/preview-server.mjs prepares runtime content through
loadPreview() and serves explicitly registered assets.

Runtime preparation scans regular JSON files in content/approved/ using
stable catalog IDs. The shared curriculum validator verifies approved
status, content digest and canonical Scripture integrity before projecting
child-facing content. Both public/assets/stories/ID.png and
public/assets/treasures/ID.png must be valid PNG candidates. Missing art
keeps the story Coming Soon with a build diagnostic. Invalid approved
artifacts fail curriculum verification. No per-story registry or hash
entry is required. Existing shared/prototype asset hashes remain checked.

Local preview and static builds expose the same generated api/stories.json
collection and allowlist the corresponding artwork; no raw approved or
draft artifact is exposed by the child runtime. api/preview.json remains
the OT55 developer specimen for compatibility. All stories currently use
the calibrated existing Footsteps map. The complete projected collection
is loaded once at startup; if size becomes a bottleneck, split into an
index and on-demand story payloads without changing identities.

### Shared presentation

Primary modules:

- src/child/ui-shell.mjs: reusable UI construction and interaction.
- src/child/layout.mjs: layout, theme and geometry calculations.
- src/child/preview.css: shared child application styling.
- src/child/effects/: reusable animation and celebration effects.
- src/child/question-area.mjs: shared question sizing and fitting.
- src/scripture/reading.css: Scripture reading presentation.

The shared shell provides navigation, banners, content surfaces,
action controls, dialogs, reading panels and answer feedback.

Phone and tablet layouts use shared responsive calculations.
Reading text preferences are distinct from automatic question
and poster text fitting.

Keep shared controls, accessibility behavior, palette and layout
rules centralized. Avoid activity-specific copies of common UI.

workspace.css styles the Developer Workspace rather than the
child application.

### Navigation and activity lifecycle

The controller owns screen selection and presentation lifecycle.
journey.mjs owns authorized devotional progression.

Navigation alone must not imply activity completion.

The controller uses explicit screen destinations, not browser
history, to implement guided Back behavior.

Completed-section review is distinct from active progression.
Review can legitimately award previously missed reading gems.

Activity transitions must dispose of owned presentation resources,
including timers, observers, listeners, effects and game instances.

Modal visibility, page visibility and other pause reasons must
remain coordinated with active gameplay and reading clocks.

reading-engagement.mjs uses a default reading pace of five
words per second, with thresholds bounded between five and
45 seconds. The prayer reminder threshold is ten seconds.

These are gentle engagement defaults, not mandatory reading
durations or requirements for devotional completion.

Persist accepted activity updates before advancing presentation
or completing celebration animations.

### Devotional progression

src/child/journey.mjs is the authoritative journey state machine.

Days 1 through 5:
Get Ready, Bible, Think About It, Challenge, Prayer, Trail.

Day 6:
Get Ready, Bible, Think About It, Prayer, Final Quiz, Trail.

Use stepsForDay() rather than assuming one universal activity order.

Activities may contain intermediate screens. Completing a screen
is not always equivalent to completing its activity.

The normal checklist flow records a pending completion, waits for
the child's acknowledgement, then advances.

The first five days end with trail completion and daily completion.
The final day ends with the final key and treasure entitlement.

Normal progression permits one new devotional day per local
calendar date. Missed dates do not accumulate a catch-up backlog.

The final key transition records the sixth completed day and
treasure entitlement together.

### Persistence and restoration

src/child/profile-store.mjs owns the versioned profile envelope:
bibloquest.profiles.v1 (normal) and bibloquest.app-testing.profiles.v1
(isolated actual-app QA). Each profile has activeStoryId, dayClaim, and
a story-ID keyed map of existing journey.mjs v1 records. There is one
implicit child-1 profile; selectedProfileId and the profiles map prepare
for a future local profile UI. Each story retains activity, questions,
trail schedule, step/timed progress, instruction preference, gem slots, finale and treasure.

Daily allowance is reserved on starting/resuming a lesson day using
the local civil date and story/day identity. Switches pause the old
quest; a different story cannot start or resume a new lesson day on
the same reserved date. The child may resume that day's quest or review
completed content. Calendar rollback cannot unlock another day; final
checkoff/key transitions enforce the profile gate as well as journey
validation. The active profile quest and the transient viewed story
are separate, so Vault review/replay cannot change the active quest.

The controller owns localStorage writes via the profile store. It restores
valid legacy bibloquest.guided-prototype.v1 OT55 progress only when the new
normal key is absent, keeping the original byte-for-byte. A legacy
unfinished day has no original start date, so its first migration reserves
the current day when eligible. Legacy QA storage migrates separately;
otherwise first QA launch copies the normal profile without modifying it.
QA clock and reset remain isolated; visual and developer test-clock
sessions remain temporary. Invalid/inaccessible storage is preserved and
a warning identifies a temporary session. Compare-before-write detects
changed storage from another tab; this is not atomic multi-tab sync.
Use one active tab; reload after a conflict.

Gem balance and Vault ownership are derived from per-story collected slots
and earned/complete treasure states rather than duplicate mutable counters.
Unavailable stories' saved records are retained for later restoration.
Validate journey and available story activity state on load. Do not silently
reset or overwrite incompatible progress. Presentation callbacks are torn
down before story context changes; transient unfinished replay state is not
persistent.

### Curriculum and Scripture

Curriculum locations:

- content/lessons/: authored lesson drafts.
- content/reviews/: editorial review material.
- content/approved/: explicitly approved lesson artifacts.
- schemas/lesson-v1.schema.json: structural lesson schema.
- src/curriculum/: validation, editorial and approval logic.
- src/scripture/: canonical Scripture resolution and presentation.

Curriculum follows an authored, reviewed, validated and explicitly
approved workflow.

Approval is tied to content integrity and editorial requirements.
An approved artifact is not authorization for production release.

Canonical Scripture is resolved through the shared Scripture
library, structured reading and excerpt services.

Preserve canonical text, references, Word Helps and excerpt
boundaries. Do not independently rewrite Scripture content.

The story catalog defines identities, paths and availability.
Catalog entries are not automatically playable lessons.

Runtime registration, approved content, artwork and persistence
must agree on story identity.

Story Path title-page navigation (D076) retains the shared catalog
header while story-selection.mjs moves a single clipped track of
adjacent, individually themed pages. preview.mjs owns the selected path
and destroys the carousel on screen changes/redraws; the carousel locks
navigation during motion and releases outgoing banner observations
through the shared shell. Reduced motion switches immediately. No story
or profile persistence is written by the carousel.

### Questions and interactive activities

src/child/question-engine.mjs owns question presentation state,
answer evaluation and validated answer transitions.

question-view.mjs and question-area.mjs provide shared rendering
and sizing behavior. D070 keeps Sequence, Matching and Categorization in
this standard renderer rather than registering new microgames. The engine
stores optional distinct palette names and confirmed row IDs for mapping
questions; matching's secondary order is the visible right-column
permutation and non-null answers explicitly link aligned rows. Existing
dropdown sessions are accepted and upgraded on mounting; duplicate legacy
selections are resolved without discarding other progress. Retry transition
locks independently correct rows, clears Sequence, or returns incorrectly
categorized items. Restoration performs the same transition if feedback was
interrupted. Draws and animations never write curriculum; accepted state
is saved before animation, callbacks guard connected root and generation,
and reduced motion skips motion. Categorization drag is transient until a
valid drop; keyboard/tap alternative uses the same assignment transition.
The existing shared question format authoring helper supplies editable
defaults only on creation or intentional format conversion.

src/child/microgames/ contains the Challenge game registry,
shared host and individual game implementations.

The host coordinates compatible questions, accepted answers,
state updates, game reactions, shared feedback and completion.

D083 registers Food Slice (True/False) plus Inflate, Tap and Spin;
D085 adds Plug and Key (all four single-answer formats). The registry selects a random eligible
enabled game, preferring unused games across the story, then avoiding
adjacent repeats if possible. Standard answers are fallback only, or
explicitly chosen in Playground. Journey's optional `challengeGames`
history records day/question/game (null for fallback) on first presentation
and survives daily checkoff; current-day questionSessions retain the
authoritative shuffled option order. The history stays story/profile scoped
and QA uses the existing isolated profile envelope. New games participate
via the registry; old saves without history remain valid.

Each new game has a private instance and numeric config; shared
answer-action code handles stationary hit targets, screen-level animated artwork,
pointer cancellation, keyboard/single-tap activation, reduced motion,
active-time reactions and teardown. Only the host saves and evaluates
answers. Playground uses the same factories with isolated tuning overrides.
D084 composites moving artwork in a pointer-transparent direct child of
#app, leaving the scrollable answer layout and actual hit targets intact.
The screen clips overflow; no independent scale caps. Screen-level circular
answer bursts reuse the shared effects lifecycle. The shared question card
resolves its screen unit before initial text fitting and on resize.
D085 uses shared connection-game and connection-art modules for stationary
scrollable answer rows and a screen-level pointer-captured tool. Tip contact
routes through the same host; unconnected drags are transient. Per-game
configures tune common scale, tolerance and reaction timings; the orange SVG
cord follows artwork centers, and the animated inline lock wraps the original
shackle transform without changing the source file. Reactions use the same
pause-aware RAF and shared effects/feedback, with static reduced-motion
poses and optional single-tap/keyboard answers. Runtime assets are registered
in the manifest; an unavailable inline SVG falls back to the static image.
D086 declares maxChoices:3 for Plug and Key; D087 reuses it for Dog, Cat and Trash. The host derives their
visible subset from the persisted full shuffled order (correct plus first
two decoys, retained in relative order), and rejects undisplayed choice IDs.
The authoritative session and validation remain unchanged. Compact
question area and floating corner controls free vertical maneuvering space;
the gray outlet cover is outside the inner socket hit bounds.
D087 delivery-game/drag/geometry modules share screen-level moving
artwork, pointer capture, transient returns, stationary source rows and
local trash elimination state. The registry exposes optional feedback
image maps; the shell retains timing, particles, position and standard
art for all other callers. Trash saves only the surviving answer through
the host when the lid contacts the can. The elimination and lid snap
animations pause on modal/background and are canceled on teardown.
Sizer geometry is normalized once; no reference SVG is deployed.
D088 feeds normal colored pills into distinct transient drag views: Dog
uses the centered, static biscuit and Cat a rotated fish with a tail
anchor and pause/cancel-safe RAF wiggle. Contact tests the swung body
center. Delivery dock geometry reads the shared corner bottom from
the action slot; only these three games reclaim the central control band.
The slot exposes a scoped info-visibility setter retaining grid geometry
and disabling hidden input; Trash uses it after the final elimination
animation and resets it on retry or teardown.
D089 adds rendered normalized elliptical mouth contact and Playground-only
overlay to delivery games; repeat lid cue uses an owned RAF loop with a
stationary interval, stopped on drag, pause, settlement and teardown.
Poke/Burn share elimination-game, elimination-geometry, elimination-art
and tuning modules: stationary scrollable answer rows, screen-level
tool/reaction layer, continuous tip contact with a local survivor set, independent per-target
reactions and pointer capture retained until release (D090). Host persists the survivor before the final elimination reaction
and defers feedback until it completes. SVG clones recolor owner balloon
path and preserve inline SMIL flame animation; SVG animation pauses with
game lifecycle. Shared effects gain an opt-in ember variant and optional
count, retaining existing defaults. Step owns a separate tap/reaction
module, foot rotation bag in volatile preferences, lower-edge pill
transform and shared burst; again host saves first. All six D089-affected
games expose live config through the host in Playground; no progress
storage outside the host, no reset of established answer order, no
debug overlays in guided gameplay.
D090 rotation factories share rotation-game, rotation-geometry and config.
The reserved shared action slot exposes updateAction for explicit Check
Answer; host alone grades the stable two-choice subset. Arrow auto-spins;
ball hold spins; conditional snap commits alignment but never submits.
Wheel geometry measures full labels for curved SVG text paths and fits
the vertical pose only. Static fallback, keyboard selection and lifecycle
cleanup preserve accessibility and prevent stale answer callbacks.



D091: moving answer factories share moving-game, moving-geometry,
moving-art and moving-config. Host supplies measured-layout subset
options from the persisted shuffled order without altering persistence.
Game chooses the largest feasible 2–4 subset and keeps correct identity;
no game grades correctness itself. Horizontal motion uses full target
envelopes and delayed lane entry; bouncing uses visible elliptical collision
envelopes (D092). All motion and result sequences use owned RAF, stop on
modal/background pause, and are cancelled on destroy. Fish uses local
editable SVG parts and hook marker transforms; Cars reuse Finale tires;
Bouncing uses SVG masks and fixed legend. Static mode uses ordinary
buttons. D091 rotation marker is fixed and wheel retry retains alignment.
Question Area preset selector updates the mounted card without recreating
the session; production follows registry defaults. No schema changes.

D092: Food Slice reuses its original physics and host with a correct-
containing three-choice cap and nonrepeating flight bag for non-T/F.
Unscramble is the only opt-in wordAssembly game: host supplies the
authored correct word, a guarded retryStep callback for wrong letters
(no fabricated selection or persistent partial state), and the existing
answer callback for final submission. Responsive packing reserves the
progress row and falls back to static choices if readable geometry
cannot fit. Fish catch reuses the pointer-transparent app animation
layer for hook/line/fish above the question card; cleanup removes it on
reaction completion or destroy. Car exit-only motion continues during
answer feedback for visible cars, but is blocked by actual host pause
reasons. Bouncing retains one correct impact mask until teardown.
No schema or reward changes.

src/child/finale/ contains a separate scored final quiz engine,
presentation and elimination game implementations.

The original finale session is persistent. Quiz replay is a
separate activity and must not overwrite that original session.

Game implementations must preserve the host lifecycle, including
pause, resume, duplicate-input prevention and destruction.

New games may require registry, Playground, server allowlist,
static build and test updates.

### Trail system

src/child/trail/ contains the trail registry, host, gameplay,
progress map and coordinate calibration tools.

Two registered trail activities: Footsteps (50 alternating steps) and
Trail Jump (30 seconds of active travel). The registry declares game
kind, goal, instructions and factory. schedule.mjs draws shuffled bags
from the registry, exhausting each before repeating and avoiding an
adjacent repeat at a bag boundary. A six-day schedule is persisted on
first trail entry and retained across day completion; no automatic
reshuffle of existing schedules when adding games.

The trail host validates accepted steps and timing, or receives
monotonic timed progress through its timed adapter. The journey owns
persistent progress and game-specific completion gates. Timed progress
is saved at 500 ms increments, on pause/exit and before arrival;
transient pit and shoe positions are not persisted. Resume begins with
safe scenery. Both game kinds use the same map/checkoff or final-key
transition. No new storage key, curriculum or reward rules.

Footsteps presentation owns world movement, footprints, destinations
and accepted-step effects. Trail Jump has a DOM-independent engine,
a single configuration module and a root-scoped renderer; fixed
field-height geometry and bounded simulation substeps keep collision
and movement consistent across viewport sizes. It uses the shared
meter, scenery, dirt particles and modal/visibility/pagehide lifecycle.
No game writes storage. Playground settings and forced pits remain
in visual memory.

Map geometry is divided between layout.mjs and
trail/coordinates.mjs.

Phone and tablet artwork have separate normalized checkpoint
coordinates and ordered dot segments.

The progress map displays only the current reached day's dot
segment. Earlier and future segments remain hidden. Animated
maps reveal only the current segment; static and reduced-motion
maps display that segment immediately. Checkpoint completion
indicators, chest and calibrated coordinates remain independent
of dot visibility.

The progress map presents journey progress; it does not
independently award devotional completion.

Trail Designer edits temporary coordinate drafts and exports
coordinates for owner review. Drafts must not automatically
modify production geometry or journey state.

### Rewards

Reward eligibility, ownership, persistence and presentation
are distinct responsibilities.

reading-gems.mjs provides stable gem slots, hidden-word
interactions and collection presentation.

Each story has twelve gem slots: Bible and Think About It
for each of six days.

Gem identities are independent of the randomly selected word.
Previously missed gems may be collected during eligible review.

Reading engagement reminders and hidden-gem timing are
separate systems.

The finale engine owns quiz points and star calculations.
Journey state preserves the original finale and independent
personal bests for correct answers and points.

Treasure ownership uses pending, earned and complete states.

The final key establishes entitlement. The treasure interaction
records ownership before its unlocking animation finishes.

Restoration must not duplicate rewards or require an already
earned treasure to be earned again.

The Treasure Vault lists every available story with earned ownership; selecting an artifact opens its own reading, gems and quiz best without switching the active quest.

### Developer environments

| Environment | State boundary |
| --- | --- |
| Normal app | Persistent normal journey |
| app.html?testing=1 | Separate persistent QA journey |
| Visual Preview | Temporary presentation state |
| preview.html?journey=1 | Normal journey storage |
| Developer test clock | Temporary journey sandbox |
| Developer Playground | Temporary activity state |
| Trail Designer | Temporary coordinate drafts |
| Review Studio | Separate editorial session |

Use Actual App Testing for accelerated end-to-end acceptance.
Use the smallest relevant Playground or Preview environment
for focused implementation checks.

Guided Preview is not isolated QA when it shares an origin
with the normal app.

QA calendar advancement is conditional and must not bypass
required activity completion.

### Review Studio

src/review/ implements curriculum editing and editorial review.

studio.mjs coordinates the workflow.
editor.mjs provides structured editing.
session.mjs owns imported and working lesson state.
review-state.mjs tracks reviews, blockers and approval tasks.
reading-service.mjs resolves canonical Scripture previews.

Review decisions are associated with reviewed content snapshots.

Review Studio uses separate browser storage:
bibloquest.review.session.v1

Local transport communicates with the restricted loopback
Review Studio server.

Static deployment substitutes browser-transport.mjs and uses
generated structural validation with shared curriculum logic.

Both environments support validation, Scripture previews and
explicit approval artifact generation.

Neither automatically writes approved lesson artifacts into
the repository.

Preserve import limits, local server restrictions, explicit
approval requirements and local/static validation compatibility.

### Build and deployment

scripts/build-preview.mjs prepares validated runtime data,
verifies registered artwork and exports the child application
and preview environment.

scripts/build-site.mjs extends that export with the Developer
Workspace, Review Studio, canonical Scripture assets and
browser-compatible validation.

New runtime modules must be considered in both local server
allowlists and static build registration.

GitHub Actions provides curriculum, Scripture and Pages
workflows. Pages performs its own validation before deployment.

Local test success, CI success, build success, deployment,
owner acceptance and release authorization are separate statuses.

Consult TESTING.md for commands and acceptance requirements.

### Extension boundaries

Before introducing additional playable stories, investigate:

- Runtime lesson loading and registration.
- Stable story identities and artwork associations.
- Independent story progression and restoration.
- Story-specific gems, quiz records and treasure ownership.
- Catalog availability and Vault aggregation.

The versioned profile envelope establishes child ownership of story state; the profile chooser/editor and lifecycle operations remain future work.

These are architectural requirements for future milestones,
not implemented capabilities or approved storage designs.

### Cross-system dependencies

Use this reference during planning to identify the likely
consequences of a proposed change.

PROJECT-MAP.md identifies source locations and tests.
This section identifies responsibility boundaries and
relationships that may require additional investigation.

These are investigation starting points, not an exhaustive
import graph or a requirement to inspect every listed system.

#### Responsibility boundaries

| Responsibility | Authoritative component |
| --- | --- |
| Screen selection and navigation | Child controller |
| Authorized devotional progression | Journey state machine |
| Browser storage coordination | Child controller |
| Normal calendar eligibility | Journey state machine |
| QA calendar management | App Testing module |
| Answer correctness | Question engine |
| Challenge game lifecycle | Microgame host |
| Quiz scoring and stars | Finale engine |
| Accepted footsteps and timing | Trail host |
| Persistent trail progress | Journey state |
| Reward eligibility and ownership | Journey state |
| Shared presentation | UI shell, layout and shared CSS |
| Production trail geometry | Layout and trail coordinates |
| Temporary calibration | Trail Designer |
| Story identity and availability | Story catalog and runtime registration |
| Canonical Scripture resolution | Scripture library |
| Curriculum validity | Curriculum validation modules |
| Editorial review decisions | Review Studio review state |
| Approved artifact generation | Curriculum approval logic |
| Product and release authorization | Owner |

Keep authoritative rules centralized.
Presentation components should not independently reproduce
progression, scoring or ownership rules.

#### Principal data flows

Runtime preparation:

Approved lesson and canonical Scripture
-> runtime preparation
-> prepared preview data
-> child controller
-> activity presentation.

Activity completion:

Child interaction
-> activity engine or host
-> accepted state update
-> controller persistence
-> journey transition
-> next authorized presentation.

Checklist completion:

Activity completion
-> pending journey acknowledgement
-> child checks completed activity
-> persisted acknowledgement
-> celebration and next screen.

Reward collection:

Eligible interaction
-> journey validates reward
-> controller records ownership
-> reward presentation.

Final treasure:

Completed finale
-> completed final trail
-> final key
-> sixth completed date and pending entitlement
-> earned treasure
-> discovery acknowledgement
-> completed treasure state.

Curriculum approval:

Authored lesson
-> editorial review
-> canonical Scripture and curriculum validation
-> explicit owner approval
-> generated approved artifact
-> owner-managed repository integration.

Deployment:

Registered source and approved content
-> validation and runtime preparation
-> static build
-> Pages deployment
-> relevant owner acceptance.

#### Dependency reference

| Changed system | Investigate when applicable |
| --- | --- |
| Shared UI | Activity layouts, dialogs, accessibility, responsive fitting |
| Navigation | Journey eligibility, review, persistence, cleanup |
| Daily activity order | Day-aware steps, checklist, navigation, restoration |
| Calendar rules | Journey status, local dates, QA advancement |
| Persistence | Activity state validation, rewards, restoration, QA isolation |
| Story catalog | Stable identity, runtime registration, artwork, availability |
| Scripture rendering | Word Helps, excerpts, gems, reading engagement |
| Curriculum schema | Validation, editor, runtime preparation, browser validator |
| Question formats | Curriculum limits, question engine, views, compatible games |
| Challenge games | Registry, host, feedback, persistence, build registration |
| Prayer content | Shared prayer bank, presentation, helpers, editorial approval |
| Reading engagement | Active timing, modal and visibility pause, review eligibility |
| Reading gems | Stable slots, visible words, journey ownership, story review |
| Trail gameplay | Accepted steps, timing, persistence, destination handling |
| Trail geometry | Artwork variant, checkpoints, dots, map renderer, designer |
| Final quiz | Saved sessions, scoring, eliminations, personal bests |
| Final key | Final-day completion, entitlement, restoration |
| Treasure discovery | Ownership transitions, animation, Vault navigation |
| Vault | Story identity, reward ownership, review, quiz replay |
| Developer controls | Shared runtime behavior, state isolation |
| Review Studio | Session state, validation, approval, local/static transports |
| Runtime modules | Local allowlists, static export, integration tests |
| Artwork | Geometry, asset references, integrity manifest |
| Deployment | Build registration, CI, deployed behavior |

Inspect the actual dependency before expanding a task.
A listed relationship does not automatically require a change.

#### Lifecycle and timing

Navigation, modal state, page visibility and activity timing
are coordinated across the controller and activity hosts.

When changing a timed or interactive activity, investigate:

- Start, pause, resume and destruction.
- Independent pause reasons.
- Duplicate or stale interaction prevention.
- Saved state restoration.
- Resize and rerender behavior.
- Reduced-motion behavior.
- Timer, listener, observer and effect cleanup.

Do not let a presentation timer independently authorize
progression or persistent rewards.

#### Persistence-sensitive changes

Changes to saved fields, activity order, reward identity
or validation rules can affect existing saved journeys.

Before implementation, establish:

- Which existing records remain compatible.
- Whether validation rules need coordinated changes.
- How interrupted activities will restore.
- Whether migration or another owner-approved policy is needed.
- Whether normal and QA state remain isolated.

Do not silently discard incompatible saved records.
Do not assume a successful fresh journey proves restoration
of an existing journey.

#### Change-impact classification

Level A - Localized:
A component or presentation change with no intended change
to shared behavior, persistent state or progression rules.

Level B - Shared:
A change to reusable presentation or infrastructure that
may affect multiple screens or activities.

Level C - Integrated:
A change involving multiple cooperating subsystems,
state transitions, validation or runtime registration.

Level D - Foundational:
A change to application-wide identity, persistence,
ownership or architectural boundaries.

Examples:

| Request | Likely impact |
| --- | --- |
| Increase Footsteps particle size | A |
| Adjust chest animation duration | A |
| Change shared button dimensions | B |
| Change responsive layout rules | B |
| Change quiz scoring | C |
| Reorder devotional activities | C |
| Register another Challenge game | C |
| Introduce another playable story | D |
| Introduce independent child profiles | D |

Classification is provisional until source inspection.

Implementation size does not determine architectural impact.
A small rule change can have extensive consequences.

These levels describe investigation and validation scope.
They do not prescribe ChatGPT reasoning effort.

Prefer Instant and manageable implementation increments
at every level. Escalation requires a specific justification
and owner authorization.

#### Planning checklist

Before proposing implementation:

1. Identify the requested behavior and acceptance criteria.
2. Locate primary files using PROJECT-MAP.md.
3. Identify the authoritative component.
4. Check relevant dependency relationships.
5. Inspect necessary source and applicable documentation.
6. Identify persistence, lifecycle and deployment implications.
7. Select appropriate validation.
8. Agree on a manageable implementation scope.

Keep localized changes localized unless evidence establishes
a broader dependency.

Do not turn every small change into a complete architecture
review.

## Historical architecture and development records

The following sections preserve earlier proposals, decisions
and implementation milestones.

Use the current-state section above for initial orientation.
Consult historical sections selectively when their detail is
relevant. Later decisions and actual source behavior may
supersede earlier descriptions.

### Confirmed direction
Shared web implementation + Capacitor; iOS first, Android and web later. Stable main with focused feature branches. Native testing early, not a late migration. Keep curriculum separate from runtime. No app framework installed yet. F1e introduces one development dependency, Ajv 2020-12, for shared schema validation; lockfile pins transitive dependencies. F1c introduces dependency-free shared JavaScript Scripture lookup and Node verification/tests.

### Proposed stack (review before initialization)
TypeScript, HTML/CSS, Vite, minimal dependencies; CSS/SVG/Canvas for gestures and art; Vitest for logic, Playwright for browser flows, GitHub Actions for checks; Capacitor native wrappers. Consider IndexedDB behind persistence interface and native-backed persistence based on actual platform tests. Do not assume WebView storage is immune to eviction. Decide minimum OS and package versions with current requirements. Do not copy entire BibloZoo app.

### Boundaries
- Content catalog/schema and validator: immutable stable IDs, versioned content; source attribution and asset manifest. F1b merged contract: [lesson contract](LESSON-SCHEMA.md), one JSON per lesson, private editorial review sidecar, shared official BSB dataset and pinned manifest, no Bible text duplicated in lesson JSON. Common prayer pools, scoring, game renderers and calendar remain application/shared data responsibilities.
- Quest flow: finite state machine (start/resume, eight steps, complete, next-day availability); day 6 substitutes cumulative quiz. Completion is transactional/idempotent, independent of animation.
- Calendar service: injectable clock, local date semantics, tested midnight/timezone changes. Persist daily completion and in-progress state per profile. No missed-day backlog; no server just to prevent clock manipulation. Resolve travel/clock edge policy before production.
- Microgame engine: separate educational question data and interaction renderer, compatible types, common accessible fallback, untimed daily flow. Corrective feedback; no scoring based on prayer or motor dexterity.
- Trail engine: stable quest seed/layout, segment state, gesture/tap alternative. Trail interaction must not cause loss of progress.
- Quiz and treasure service: cumulative quiz, exactly-once reward, replay unlocked completed stories only, accuracy and points separately; no data loss on app termination during reward reveal.
- Profiles/persistence: versioned data, isolation, migration, recovery, export/import with explicit consent. Sensitive prayer data isolated; determine encryption, backup inclusion and parent access before implementation. No sensitive fixture/log data.
- Platform adapter: web/native lifecycle, safe areas, audio, notifications, storage, accessibility; local bundled content with optional future updates. Offline start/resume. Service worker only where appropriate; avoid stale native bundles.

### Scripture and review tooling
The [Scripture library](SCRIPTURE-LIBRARY.md) selects the pinned USJ-derived BSB corpus via active.json (PR #7 owner merge); historical Worksheet Studio TSV retained only for audit, not runtime. Shared USFM span lookup, paragraph/poetry runs and explicit omitted records. Both child reader and [Review Studio](REVIEW-STUDIO.md) use the same corpus and shared curriculum validator (F1e; runtime integration later). F1f provides separate local review.html entry point, served by a loopback-only Node HTTP server using the shared validator; plain HTML/CSS/ES modules, no additional dependency or child stack decision. Only allowlisted Studio assets are served; private notes remain browser-local, and the validator writes no files. A versioned browser-local working session with explicit backups is separate from lesson data and approval. Exclude editor, private source/review sessions and drafts from child bundle. Review Studio import/export, owner signoff and publication are separate actions. No publisher fetch at runtime; future packaging must verify corpus before bundling.

Both interfaces use the same [reading presentation contract](READING-PRESENTATION.md) and selected-span projection; no hidden full-chapter content. Superscript verse numbers, visible gap markers, separate omitted-number records. USJ selection and full comparison documented in the audit; CI verifies generated data on Windows and Linux. Package only canonical derived books and required manifests; omit original ZIP, TSV and comparison. F1g integrates the shared renderer through an explicit selected-span preview endpoint and working-copy editor; formatted notes remain inert DOM text. No child runtime/build yet. Historical F1 status: GitHub Pages not enabled at that time; superseded by D036.

### BibloZoo reuse audit
Reference https://github.com/andydoane/biblozoo/tree/ios-prep (owner project). Inspect module boundaries, tests, licenses and dependencies before reuse. Candidate areas: build, Capacitor configuration, audio/silent mode/interruptions, safe areas, profiles, backup, privacy and PWA cache. Adapt narrowly; do not import memorization game state or platform assumptions. No audit yet beyond README and handoff.

### Security and release
Public development repository (D036), no secrets or production prayer entries, no tracking/ads/accounts as proposed baseline. Check Kids category requirements, parental gates, third-party SDK privacy, required-reason APIs and licenses before distribution. Build only generated artifacts from validated source. Owner controls release.

### F2a child visual preview
Separate local Node server on 127.0.0.1:4174, allowlisted HTML/CSS/ES modules/fonts/art and read-only JSON projection. Startup requires exact approved OT55 bytes and full shared validation; approved artifact stored separately from draft. Scripture projected with buildChildReading for assigned/Check Bible spans (D066); the Lord’s Prayer uses buildReading. No raw lesson metadata/evidence or draft serving. Local Nunito fonts; owner SVGs recolored by named hooks; no framework or runtime dependency added. Preview state in memory only; separate from Review Studio and future profile state. Developer controls not production UI. Not a native build; public workspace packaging is described below. Later packaging must generate approved-only runtime data and remove developer controls; do not serve entire repository.

### D036 static development workspace
Same public repository, GitHub Actions builds and deploys on main pushes after tests; PRs only build/test. The generated site contains landing, existing child preview, and separate browser Review Studio. Shared semantic validator extracted from Node Ajv wrapper; build-time standalone Ajv uses pinned schema and bundled allowlisted runtime helpers, not a CDN or runtime dynamic evaluation. Shared synchronous UTF-8 SHA-256 keeps approval digests identical to existing records; not authentication. Shared reading-service validates spans in both environments. Browser transport loads canonical derived books from site-relative paths, validates and approves in browser without sending lesson data over HTTP; local transport retains loopback POST and allowlist. Same review-state and session logic. Build validates exact approved OT55/artwork and canonical hashes. No raw draft/approved source or original Scripture archive in Pages artifact; source repository itself is public at owner's direction. No session sync; export/import backups across origins/devices. No new runtime or npm dependencies. See PUBLIC-PREVIEW.md.

### F2b shared shell and guided prototype
`src/child/ui-shell.mjs` centralizes reusable DOM controls, SVG templates, nav, banner, header, dialog, reading scroll/fades and observer lifecycle. `layout.mjs` and common rules in `preview.css` hold shared sizing/colors. The same screen rendering is used by visual preview and guided prototype. `journey.mjs` is a DOM-independent state machine: one story, ordered six steps with Think/Bite and Trail task/map substeps, pending checkoff, instruction acknowledgement, strict local completion date ordering. No curriculum changes. Saved guided prototype state uses `bibloquest.guided-prototype.v1` localStorage, separate from Studio and visual preview; invalid saved bytes left untouched and storage failure shown. Test clock uses in-memory state, no real progress writes or destructive reset. One tab/device recommended (no cross-tab sync). No server, account or uploaded progress. Automatic advance follows persisted tap, transient animation canceled on navigation. No real quiz/game/trail completion logic or treasure grants yet. Future games use shared shell rather than copy common controls.

### F2c question engine candidate

`src/child/question-engine.mjs` owns pure answer evaluation, shuffled ID orders, selection and retry state for eight formats plus recap. `question-view.mjs` supplies an untimed keyboard-operable fallback using shared shell buttons. Runtime projection includes answer data required for play, not editorial evidence. Guided v1 progress adds optional current-day questionSessions, validated against the approved lesson and cleared at day completion. Legacy progress loads without question state; already completed or pending activities are not reopened. Correct answers gate recap and daily challenges, with explicit Continue between questions. Completed recap review does not require play. Saved and test modes remain isolated. Day 6 finale, scores, trail and treasure deferred.

### F2c.2 shared presentation
Shared shell tracks input modality and restores focus only for keyboard; shared challenge action slot uses layout palette helper; instruction gating keeps challenge content unmounted on initial auto popup. Shared measured poster fit uses bounded integer search, recalculated on resize/font readiness; independent of reading factor. Journey shouldInstruct treats Bible daily Look For as mandatory while retaining optional instruction preference and existing saved schema. Child reference projection merges consecutive selected verse numbers, not text; D066 also groups consecutive chapter transitions. No new dependencies, schema or curriculum changes.

### F2c.3 reusable feedback and internal modal navigation
Shared UI shell exposes particles(target, options), answerFeedback(result, anchor, onDone), and dialog.pushPage(title, body, backLabel). Feedback spec is pure layout policy; visual effects are transient and canceled on shell clear. Question view persists result before animation, locks answer controls during feedback, then enables progression; reconstruction uses stored result without replay. Modal pages preserve original DOM nodes and scroll/focus, one native dialog/backdrop; Escape returns from nested page rather than closing reading. No change to curriculum, progress schema or question engine.

### F2c.4 modular microgame framework
`microgames/registry.mjs` maps compatible formats to independent factories. `host.mjs` owns question engine submission, persistence callback, duplicate/stale guards, modal/hidden pause reasons, explicit lifecycle. Game receives display IDs/labels and guarded answer callback; owns only root, scoped styles, RAF and local effects. Main renderer destroys host on render/navigation and does not expose journey state. Food Slice normalized separate-lane physics and DOM targets; no BibloZoo runtime/audio copied. `question-area.mjs` owns shared card sizing/fit; host renderer observes resize/prompt changes, disconnects on render. `effects/effects.mjs` owns named scope-local effects and burst emitter reused by checklist/feedback; CSS animation lifecycle, reduce motion, cleanup on scope destroy. Shared Challenge feedback uses centered preset; recap keeps existing anchor preset. Playground is a visual-only screen with in-memory session, compatible approved or labeled synthetic specimens and independent question/effects sections; no saved/test journey writes. Exact module/CSS allowlists updated for local and static build. No new dependency or schema changes.

### F2c.5 reaction lifecycle and floating microgame shell
Registry declares questionPreset and playLayout. Host optionally calls react(id,result,done) after persisting/locking; old immediate accept fallback remains. Generation guards and one-shot reaction callback prevent stale/duplicate feedback; defer feedback while blocked, cancel on destroy. Game settings descriptors are supplied through host.settings() to shared info dialog; preferences in memory per mode, not journey storage. Edge-to-edge play is full-width flex region to app bottom; floating action/info layer above it, reserved layout remains default for other games. Shell measures action clearance for stationary targets. Food Slice owns independent normalized alternating flight and split physics, measured pill geometry, RAF, reduced-motion listener and resize observers; halves removed only after full rotated bounds pass bottom. Shared slash angle configurable and duration 170ms. Playground uses same card/play/action layout with real-style counter and dev wordmark.

### F2d.1 modular trail
`trail/host.mjs` validates alternating steps and owns lifecycle and completion, `registry.mjs` selects independent Footsteps, `controls.mjs` shares progress/arcade controls. Footsteps uses normalized fixed-height scenery/world translation, no continuous loop, per-step state callbacks and pause-aware completion timer; original CSS inspired by owner reference (no CodePen source copied). `journey.mjs` adds backward-compatible optional trailSteps/trailMapSeen to v1, validated, reset on day completion; old map state infers 50 steps. `coordinates.mjs` stores per-image six segments; progress-map reveals dots and uses shared burst, no repeat on review. Designer drafts/export only in visual memory, no production writes. Exact asset/module allowlists and tests updated. Day six award, quiz and vault remain deferred.

### F2d.2 Footsteps polish
Shared arcade button uses pointerdown and guarded zero-detail non-pointer click for keyboard/assistive activation, pointer capture/pressed state and context menu suppression. Child selection policy is centralized in preview CSS with reading and editable/export exceptions. Trail host owns firstFoot, elapsedMs and monotonic clock; step callback persists both along with count, pause/teardown flushes active time, and resume restarts the clock only for a started incomplete timed walk. Optional v1 fields trailFirstFoot/trailElapsedMs validate and reset with daily state; older partial walks infer left and null elapsed, preserving count. Page visibility/pagehide pause and mode switch teardown prevent background timing. Visual/Playground sessions are independent memory records, no journey writes. Shared instruction dialog replaces initial settings popup; persisted dismissal through existing shouldInstruct/dismissInstruction. Destination outer wrapper retains translate centering; shared pop applied to inner art. Time pill uses frozen last-step snapshot.

### F2d.3 finale quiz
`finale/engine.mjs` pure shuffled orders/deck, one answer snapshot and explicit acknowledgment, independent totals, monotonic capped bonus clock with aggregate pause reasons and periodic/save-on-pause snapshots. Optional `finaleSession` in v1, validated against approved questions on load, retained after day six. Journey checks completion before Challenge checkoff. `finale/view.mjs` reuses shared shell, question card, dialogs, effects; `eliminations/host.mjs` owns WAAPI animations/cleanup and only passes incorrect card geometry to three independent modules. Stable card layout, reduced-motion bypass; interrupted answer returns to result without rescoring. Initial quiz/one-question elimination replay/seeded results in isolated Playground. No dependencies, curriculum changes or treasure award.

### F2d.4 finale motion polish
Shared effects exports awaitable-pop keyframes and staggeredPop scheduler. Elimination host accepts easing, delay, and commit option for scoped Web Animations; fill both hides delayed entrance cards, no persistent transform for pop, pause/cancel on lifecycle, fall/retreat run concurrently, clean sprites on fallback. Pure geometry helpers match natural sprite orientation and aspect ratio; hand reach includes edge bleed, bomb nose uses native ratio, sword pivots at 83% handle and splits at horizontal contact. Quiz view hides/inerts tutorial body and header help, pauses clock and locks inputs during cascade, restores them only after all animations settle. Meter bands are pure thresholds; no scoring/state changes. No new modules/assets/dependencies.

### F2d.5 finale finishing polish
`wrongOrder` accepts the selected elimination ID; only hand-grab reserves the final lowest wrong slot. Pure sword geometry aligns raised bounding edge at card edge; bombFlight calculates duration from distance and viewport-relative terminal speed with a quadratic acceleration ramp. Summary reveal plan derives delays from unchanged star thresholds; existing host pop and awaitable WAAPI own sequence, cancel on destroy and pause during modal/background; stable gray-star underlay and number slots avoid reflow, guarded Continue until animation settles. Meter hide uses opacity plus aria-hidden without reflow. No new assets, modules, storage or scoring policy.

### F2d.6 treasure discovery
The final Footsteps destination `key` is an accessible fixed button over the arrived sprite and invokes the existing host's guarded once-only Continue. Day six uses `collectFinalKey` instead of the normal Trail map/checklist advance; it atomically records the sixth date, clears active-day state, retains the initial finale session and sets optional v1 `treasureState: 'pending'`. Earlier days and pre-upgrade in-flight map/checklist progress retain their old transition. Legacy six-day saves with no treasure field normalize to pending, without destructive migration. `awardTreasure` transitions pending to earned before animation; `finishTreasure` transitions earned to complete before Quest Complete. Both are idempotent; resume selects unopened chest or static prize until acknowledged. Guided Vault uses the actual earned state; detailed records/replay are deferred. Single-tab/device limitation remains.

`treasure/geometry.mjs` retains the exact SVG ratios and samples the curved approach, with a separate straight horizontal insertion. `treasure/view.mjs` owns scoped WAAPI, pause reasons, cancellation, interrupted resize/reduced-motion settlement, and shared poof/firework effects; it has no storage access. Shared shell supplies header and Continue; CSS places both chest layers at identical responsive size, key between them, prize and sunburst behind. The visual Playground (including Trail Activities → Final key and Treasure Discovery) never persists a reward. Both server and static allowlists include the new modules, CSS and exact owner PNGs.

### F2d.7 guided test clock day selector
`seedTestProgress(storyId,day,date)` creates a new disposable progress object, with only the preceding calendar dates populated. UTC civil-date arithmetic avoids DST and year/month boundary drift. Selecting Day 6 produces five completed days, not any fabricated scores, question sessions or treasure. The test-only control explicitly starts that day through the existing `resume` and `startDay` path; teardown/cancel celebration precedes replacement of the in-memory sandbox. Normal activity and calendar gates still apply. The button and reset handler are guarded by test mode; `persist` continues to route test writes only to sandbox. Saved guided mode, storage schema, user data, curriculum, artwork and navigation remain unchanged.


### F2d.8 completed treasure replay
`journey.mjs` adds optional v1 `quizBest: {correct,points}|null`. `bestQuizRecord` derives the initial valid completed `finaleSession` and independently combines maxima with saved replay bests; no migration write on read and no fabricated score for legacy completion. `recordQuizReplay` checks earned entitlement, valid ten-question attempt and final acknowledgment; only replaces bests when improved (or first known attempt), leaves all journey/treasure state intact. Original finale remains retained. `preview.mjs` mounts a fresh isolated in-memory replay on the treasure route and saves only a complete replay's improved record before the result animation; exit/reload discards a partial replay, test mode updates only sandbox, visual mode only visual best. Shared `quizScorePanel` builds identical row/star layout for final results and static Best Score. Existing modal lifecycle pauses bonus clock; if a finale question lacks authored help, use its story's existing selected readings in the same dialog, not invented Scripture. No curriculum or new module/asset allowlist changes.


### F2d.9 Story Info and completed-story review
`story-review.mjs` builds disposable, storage-free frame, day grid and combined page using shared UI shell, `scriptureBody` and `explanationBody` also used by guided activities. The view calls only selection/exit/Word Help callbacks; `preview.mjs` gates all review routes on the same earned-treasure entitlement as replay, uses separate transient `vaultReadingDay` and never calls `advance`/progress writes. New day remounts the shared scroll panel at top. Content header back follows review hierarchy, Exit Story returns artifact. Story selection, active quest and Story Info use the shared `storyReference` projection: prefer the approved authored display text; fall back to unique ordered chapters of approved reading spans for older artifacts. Daily detailed selected references remain unchanged. Shared reading component retains gap/partial/verse/Word Help/italics/translation. New module included in local and static allowlists; frame PNG added via checked manifest and normalized filename without modifying bytes. Two-color review suppresses single-color reading fades; no separate reader, storage schema or content changes. Gem overlay/discovery/persistence reserved for the next packet.

### F2d.10 Optional reading gems
`reading-gems.mjs` defines day/section slot IDs, owner SVG geometry and active-visibility cue timing; its DOM controller mounts on the shared reading/explanation bodies, including both sections of the combined review. It prepares neutral inline wrappers and hidden out-of-flow letter overlays for eligible whole words synchronously at reading mount, skipping Word Help/verse labels. At cue time it selects a currently visible single-line candidate, adds interaction semantics and toggles the decorative wave; collection removes those semantics without changing the text tree. Teardown restores plain text. Only visible sections accrue cue time. The controller owns its interval, scroll listener, transient pop, live region and cleanup, and receives the shared modal/background/page lifecycle. It calls a host award callback before celebration, rejects stale/duplicate activation, and never writes storage. `journey.mjs` validates optional v1 `readingGems` (unique, eligible 1–12 slots), defaults absent to empty, retains across Trail/key/date/treasure transitions, and returns no-op on duplicates/future slots. Guided and completed-story review use the same persisted progress; test mode in-memory and visual mode separately in-memory. `framedStory` uses only actual slots and owner artwork, shared on Guided title and Story Info. No content model, final quiz, day completion or server changes.

### F2e Real app entry and catalog
`app.html` uses the existing shared child runtime, identified by body data-entry=app, with no developer controls in its HTML and no developer setup/test-clock branch executed. It initializes saved Guided progress with real local dates, preserves the v1 storage key and validation, starts on Welcome and continues the current story when requested. Local and static child builds export app.html in addition to preview, and Pages workspace links to it. No data is copied or reset; saved Guided and actual app on the same browser origin share the same one-story progress. Visual and test-clock state remain isolated. One tab/device, no cross-tab coordination, multi-profile state or cross-story migration yet.

`story-catalog.mjs` stores the exact owner IDs/titles independently from configurable path definitions (ID, display name, color, cover, description, ordered story IDs), with explicit artwork mappings. Availability requires an actual validated runtime lesson, not a catalog entry; only OT55 is loaded by the current pinned projection. `story-selection.mjs` renders path headers, cover carousel with bounded swipe/keyboard/arrow controls, list and detail; other story views cannot start a journey. The host owns selected path/story and transient per-path list scroll; delegates to existing saved journey when selected lesson is available or active, never mutates progress while exploring. Summary uses exact approved day-one intro; missing story data is explicit Coming Soon, no invented content. Actual welcome/active title adapts to saved status, and Vault displays actual entitlements only. A future multi-story loader can provide additional approved projections without changing stable catalog IDs. PWA installation/offline and per-story profile infrastructure are deliberately deferred.

#### D055: opt-in actual-app QA clock
`src/child/app-testing.mjs` manages a separate validated versioned localStorage envelope (`bibloquest.app-testing.v1`, civil date and ordinary v1 journey). Explicit `app.html?testing=1` starts with a copy of valid normal progress on first use; later loads read only the QA envelope. The fixed civil date persists across reloads; advancing at the normal waiting gate changes only the date to the civil day following the last completed day, then the shared host calls normal resume. No seeded completions, arbitrary time picker, or direct screen/step skips. Reset explicitly replaces only the QA envelope with fresh progress and today's date. Invalid QA data is preserved until confirmed reset, failure falls back to warned temporary progress. Shared engine remains unchanged, normal progress is never written by the QA branch, no network/sync. The developer test-clock remains independent and in-memory.

#### D057: devotional palette and reading identity
`devotionalPalette(storyId, override)` resolves the catalog path into an accent, contrasting banner/modal ink and dark path-tinted verse ink for cream. The shared child runtime uses it on devotional screens and Bible help; developer theme overrides still work. `renderChildScripture` wraps the shared selected-span renderer with `publisherItalics:false`, so Studio defaults and author explanation renderer are unchanged; the DOM retains source text and selection offsets. Daily Think reuses the shell dark-content surface/fades. Completed-story review and Bible Time use the same fixed Bible-art shell header, with reference banners inside the scrollable Scripture section; navigation callbacks and gem awarding are unchanged (D058/D066). No storage/schema or new asset/module dependencies.

#### D058: active question advancement and shared footer
The child host owns one lifecycle-bound correct transition per presentation; UI shell activeDelay tracks remaining monotonic active milliseconds and independent modal/hidden/pagehide pause reasons, destroys pending feedback or transition on remount, and rejects stale timer callbacks. Question state is still persisted before feedback, with existing acknowledgment saved before advancing to the next question or checklist; a correct unacknowledged session resumes the short beat. Interactive Last Time advances via the existing Get Ready completion gate; reviewed and visual preview text do not auto-navigate. The finale remains separate. questionView delegates explicit-submit actions to an optional host callback, and retains its standalone fallback. The shell owns corner-art buttons, primary action enablement, symmetrical footer layout and pauseable standard answer feedback; the Footsteps renderer uses a host-supplied shell footer with existing arrival/key rules. renderPromptText creates accessible, font-relative blank spans without changing the raw curriculum or answer logic. Shared contentHeader omits its own banner when title is null, allowing rereading to use the exact fixed Bible-art header with reference within the scroll region. The Pages development landing link alone opts into D055 QA; normal app state and URL contract are unchanged.

#### D059: engagement lifecycle
Shared `active-time.mjs` contains the existing single-use activeDelay (re-exported by UI shell for compatibility) and a monotonic activeClock with independent pause reasons; neither writes storage or imposes navigation. `reading-engagement.mjs` owns selected-projection word counts, proposed thresholds, pure eligibility and once-per-visit reminder logic, and Bible Bite word/whitespace rendering. The child host owns the in-memory visit identity: real navigation/day/mode changes end it, view-only resize/remount keeps it, and modal, visibility, pagehide and focus lifecycle pause its active time. Native shared dialog alternate action identifies Continue Anyway; normal completion still runs through the existing advance/finishScreen/checkoff gate. The optional visit is never part of progress and review/Check Bible/ready/bite remain exempt. CSS spans preserve the exact poster text in ordinary DOM flow, with transform/opacity-only cascade and reduced-motion/static redraws. The gem controller continues save-before-motion, restores source words before app-level overlay, computes origin from the selected word rectangle and uses shared CSS/JS feedback dimensions; inner artwork travels to centered target, shakes and clears using a cancelable active-time delay. No asset, approved projection or schema changes; both new modules are on the local and static allowlists.

#### D060: prayer review and shared non-gating invitation

The common dialog returns to its single-action layout (no alternate advance callback). The visit consumes its reminder upon display, not dismissal; a second Continue is ordinary navigation. The actionable shared banner uses a native button inside its heading, with dialog semantics, a descriptive accessible name and existing modal lifecycle. No new storage or curriculum projection fields. The draft Markdown bank and editable petition table stay documentation only and outside child static/HTTP allowlists; `prayer-preview.mjs` and approved lesson data remain untouched. Pending owner PNGs will enter the shared art/allowlists only when supplied. Parent activity/accuracy stats (I006) are an unimplemented idea, not an extension of the in-memory clock.

#### D061: shared approved prayer bank
`prayer-preview.mjs` owns exact reviewed rows and deterministic story ordinal/day rotation independent of Story Path membership, date, replay and saved progress. Any seven consecutive catalog IDs use all 42 opening rows and six consecutive IDs exhaust each petition's six rows. Server projection exposes only selected opening ID/text, petition key/label/ID/prompt/hint/helper and optional selected country, plus exactly canonical MAT 6:9–13 via existing buildReading. No new scripture excerpts in lesson files, schema, new saved fields or prayer tracking. The child `prayer-view.mjs` uses shared native dialog pushPage/Back, child Scripture rendering, and native inline help buttons for the explicit commands/fruit hints. Both HTTP and static builds allowlist the module; registered artwork flows through the exact hash manifest. I007 personalized data/answered prayer and additional I008 helpers require separate design approval.


### D062 — Day-aware sequence and daily completion

`stepsForDay(day)` is shared by positional-state validation, activity
transitions, instructions, review and rendered checklist/navigation. Days
1–5 retain Challenge before Prayer; Day 6 uses Prayer before Challenge.
No legacy Day 6 migration per owner; invalid old positional records retain
the existing non-destructive load fallback. Fresh normal/QA journeys use
the same order and save/resume. Completion uses shared framedStory, checkmark
SVG color hooks, effect scope and pop. The day count comes from completed
dates; the first completion animates after persisted checkoff, waiting-screen
revisits are static. Welcome and QA advance use existing host routes; no
new persistence or assets.

### D066 — Grouped child Scripture projection

`buildChildReading(index, spans)` shares the validated span resolver and
projection logic with the unchanged default editorial `buildReading`. It
returns `{reference, blocks, groups}`, where each group has a reference and
half-open start/end indices into the single flat block array. Runtime
preparation in `scripts/preview-server.mjs` uses it for daily and question
Scripture; pacing still counts only actual verse blocks. The grouping and
labels follow READING-PRESENTATION.md. Lord's Prayer and Review Studio retain
the editorial projection. No content or saved-state change.

`story-review.mjs` owns `renderChildPassage` and `scriptureBody`; the
former renders grouped Scripture using a caller-provided heading factory
(banner or compact modal heading), the latter produces one article and one
attribution for daily and completed-story reading. The host still mounts a
single Scripture gem section and shared readPanel. Both use contentHeader
with a null title so Bible artwork/nav stay fixed. CSS colors the underlying
combined scroll viewport's upper/lower edges paper/charcoal to support native
elastic reveal; device verification is required.

A separate `loadScriptureSamples` canonical projection is served by the
read-only local preview endpoint and static build as
`api/scripture-samples.json`. Visual Developer Playground alone requests it
when Scripture Reading is selected; it never enters the OT55 payload,
guided journey, or gem/persistence code. This provides permanent isolated
regression specimens without editing approved curriculum.

### D067 — owner-authored curriculum

Maker owns draft entry and current-snapshot preflight; Review Studio owns private session/edit/review and explicit approval. Both use shared schema/semantic validation (Node and static browser). Provenance/evidence/Look For question IDs are optional legacy metadata, never active validation dependencies. Check Bible is an independent optional canonical span selection for every question type; runtime projection and finale view expose help only if present. Section-review snapshots bind own section content, not previous days or quiz dependencies. Legacy snapshots are retained only when own recorded content matches; original approved bytes, digest algorithm, session format, canonical Scripture and child progress remain unchanged. Actual technical validation and release gates remain distinct from editorial judgment.

### D077 — Finale elimination lifecycle
The existing host registry now has eleven IDs. `novelty.mjs` contains the seven new motion choreographies (the paw shares hand-grab code); optional effect begin/end scopes the TV and Vacuum across the three targets, and full-card overlay clones keep the TV collapse, vacuum sandwich, Snack Man mask, plunger and car layers independent from the layout. D078 uses distance-derived vacuum durations and one linear timeline per pencil or Snack Man traversal, including coordinated clipping and delayed particles. Existing host owns all WAAPI transitions, pause reasons, teardown and fallback; no effect reads storage or decides correctness. The engine accepts the three legacy IDs unchanged and generates new shuffled eleven-effect decks. The existing preview selector is extended and the same manifest controls local/static delivery, including GIF MIME. See FINALE-PLAN.md D077.

### D093 — Door microgame

Registry and shared Challenge host own eligibility, selection, persistence, feedback, pause and advancement. The door controller owns knock timestamp sequences, responsive labels/hit regions, RAF reaction timing and fallback. Its lazily imported renderer uses one transparent orthographic canvas and shared GLB geometry/materials with per-door mixers; releases GPU resources on teardown or loss. The exact hashed local import map resolves unmodified vendored Three.js r188 and its GLTFLoader helpers; no runtime CDN or script-src unsafe-inline. Preview and static exports include the owner door model and squircle artwork; assets remain replaceable subject to format/animation validation.
