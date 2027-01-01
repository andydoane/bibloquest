# BibloQuest — Challenge Microgames

## Purpose

This living document tracks the design, development, artwork requirements, implementation status and acceptance of Daily Challenge microgames.

The goal is to provide a wide variety of playful, interactive ways for children to answer Bible questions without changing the underlying approved curriculum. Microgames should make Daily Challenges feel fresh and entertaining as children progress through their devotional journeys.

This document is the primary planning reference for Challenge microgame development. Update it as games are designed, implemented, tested and refined.

Individual implementation tasks require owner authorization. Inclusion in this document does not constitute implementation approval.

## Current status — January 1, 2027

- All eight Challenge question types have their existing default presentations.
- Food Slice supports all four single-answer formats in D092. D083 tunes its flight and split physics.
- D083 (PR #67, merged) adds CM06 Inflate, CM07 Tap and CM08 Spin for all four single-answer formats. Owner tested and reported clipping, unnecessary progress bars, missing particles and an intermittent first-render question card issue. D084 (PR #68, merged) resolves the reported polish; owner reports it is working well.
- D085 (PR #69, merged) adds CM03 Plug and CM04 Key. D086 (PR #70, merged and owner-accepted) improves maneuvering clearance. D087 (merged) implements CM11 Dog, CM12 Cat and CM13 Trash. D088 (PR #72, merged and owner-accepted) refines Dog, Cat and Trash. D089 (PR #73, merged and owner-tested) adds their mouth-contact and repeating-lid polish plus CM05 Poke, CM14 Burn and CM15 Step. D090 (PR #74, merged) adds CM01/CM02 and polishes the three D089 games; owner reports basic rotation behavior working. D091 (PR #75, merged and owner-tested) adds CM09/CM10/CM16 and rotation refinements. D092 implements Food Slice expansion and Unscramble, plus owner-requested D091 polish. D092 merged and owner-tested. D093 adds the owner-authorized CM19 Knock on the Door and five D092 refinements. All 19 single-answer microgames now have candidate implementations; normal guided-play and physical-device acceptance are pending.
- Expanding the Challenge microgame collection is the next major gameplay development initiative following D082.
- Trail Jump polish is deferred while Challenge microgame development proceeds.
- Owner supplied the original plug, outlet, plugged outlet, key and lock artwork for D085.

## Question types

The eight supported Challenge question types are:

1. Multiple Choice — One Word
2. Multiple Choice — Phrase Answers
3. True/False
4. Fill in the Blank
5. Matching
6. Sequence
7. Multiple Select
8. Categorization

Many microgames can support multiple question types through shared presentation and interaction mechanics.

## Proposed design principles

- Preserve the approved question, correct answer and biblical meaning.
- Separate gameplay presentation from curriculum answer validation.
- Make interactions playful, intuitive and forgiving.
- Avoid penalizing children for accidental taps, missed moving targets or incomplete gestures.
- Keep the focus on Bible knowledge rather than demanding arcade skills.
- Support touch, mouse and appropriate keyboard interaction.
- Maintain responsive layouts for phones and tablets.
- Preserve existing Challenge rewards, progression, feedback and Check Bible functionality.
- Reuse existing design tokens, effects, particles and shared UI components where practical.
- Keep gameplay timing, sizes, speeds and other adjustable variables in clearly identified configuration files.
- Provide isolated Developer Playground testing for every implemented microgame.
- Support pause, resume, interruption and teardown without duplicate answers, rewards or progression.
- Respect instruction and reduced-motion preferences.
- Do not introduce new curriculum authoring requirements merely to support a microgame.

These principles should be reviewed against the existing Challenge architecture before implementation.

### D084 — confirmed shared animation rules

- Clip moving, rotating or scaling artwork only at the actual visible app
  screen boundary, not inside the reserved gameplay layout. Keep normal
  touch targets and long-answer scrolling intact. Use a screen-level,
  pointer-transparent artwork layer when an interaction needs to escape
  a scroll container; keep it scoped to the game lifetime.
- Scale the whole artwork proportionally (including text). Do not cap
  width and height separately or move the center to contain the artwork.
- Animation itself communicates progress; no additional progress bars
  for Inflate, Tap or Spin. Keep accessible activation and reduced-motion
  alternatives without dramatic motion.
- Use the shared effects system: answer bursts use 22 circular fragments
  matching the answer color and Finale bomb sizing (diameter max of
  10px or 18% of the unscaled answer height). Retain existing burst timing
  and clear fragments on feedback/teardown.
- Question panels must render with their stable rounded geometry before
  first interaction. D084 resolves screen-relative sizing before measuring
  text and observes layout changes. Intermittent iPhone symptom remains
  not reproduced in automated tests; owner reports D084 is working well.

## Compatibility matrix

The following matrix describes intended eligibility, not current implementation.

| ID | Microgame | One Word | Phrase | T/F | Fill Blank |
|---|---|---|---|---|---|
| CM01 | Rotate the Arrow | Yes | Yes | Yes | Yes |
| CM02 | Rotating Answers | Yes | Yes | Yes | Yes |
| CM03 | Plug In the Right Answer | Yes | Yes | Yes | Yes |
| CM04 | Insert the Key | Yes | Yes | Yes | Yes |
| CM05 | Poke the Wrong Answers | Yes | Yes | Yes | Yes |
| CM06 | Inflate the Answer | Yes | Yes | Yes | Yes |
| CM07 | Tap the Answer | Yes | Yes | Yes | Yes |
| CM08 | Spin the Answer | Yes | Yes | Yes | Yes |
| CM09 | Fish the Answer | Yes | Yes | Yes | Yes |
| CM10 | Car Answers | Yes | Yes | Yes | Yes |
| CM11 | Feed the Dog | Yes | Yes | Yes | Yes |
| CM12 | Feed the Cat | Yes | Yes | Yes | Yes |
| CM13 | Trash the Wrong Answers | Yes | Yes | Yes | Yes |
| CM14 | Burn the Wrong Answers | Yes | Yes | Yes | Yes |
| CM15 | Step on the Answer | Yes | Yes | Yes | Yes |
| CM16 | Bouncing Answers | Yes | Yes | Yes | Yes |
| CM17 | Food Slice | Yes | Yes | Yes | Yes |
| CM18 | Unscramble | Conditional | Conditional | No | Conditional |
| CM19 | Knock on the Door | Yes | Yes | Yes | Yes |

Conditional Fill in the Blank eligibility requires all answer choices to be single words.

Additional answer-length and layout restrictions may be established during implementation.

## Development tracker

| ID | Microgame | Status | Anticipated artwork |
|---|---|---|---|
| CM01 | Rotate the Arrow | D090 merged; D091 refinements merged | Owner rotation-arrow.png |
| CM02 | Rotating Answers | D090 merged; D091 refinements merged | Owner rotating ball and stationary overlay |
| CM03 | Plug In the Right Answer | D086 owner-accepted | Owner PNGs |
| CM04 | Insert the Key | D086 owner-accepted | Owner PNG and SVG |
| CM05 | Poke the Wrong Answers | D089 accepted | Owner balloon SVG and thumbtack |
| CM06 | Inflate the Answer | D084 owner-tested | None anticipated |
| CM07 | Tap the Answer | D084 owner-tested | None anticipated |
| CM08 | Spin the Answer | D084 owner-tested | None anticipated |
| CM09 | Fish the Answer | D091 merged; D092 refinements candidate | Four editable fish SVG parts; owner hook |
| CM10 | Car Answers | D091 merged; D092 refinements candidate | Reused Finale tire.png |
| CM11 | Feed the Dog | D088 accepted; D089 polish accepted | Dog, expressions and biscuit |
| CM12 | Feed the Cat | D088 accepted; D089 polish accepted | Cat, expressions and fish |
| CM13 | Trash the Wrong Answers | D088 accepted; D089 polish accepted | Trash can and lid |
| CM14 | Burn the Wrong Answers | D089 accepted | Owner matchstick and animated flame SVG |
| CM15 | Step on the Answer | D089 accepted | Four owner foot sprites |
| CM16 | Bouncing Answers | D091 merged; D092 refinements candidate | Owner BibloZoo blob and splat SVGs; T/F UI art |
| CM17 | Food Slice | D092 expanded candidate | Existing artwork |
| CM18 | Unscramble | D092 merged; D093 refinements candidate | Owner squircle.svg |
| CM19 | Knock on the Door | D093 candidate | Owner door_opening.glb; locally vendored Three.js |

Suggested status terminology:

- Proposed
- Design in progress
- Ready for implementation
- Implemented — testing pending
- Owner accepted
- Polish pending

Record implementation decision numbers, PR references and acceptance results as each game progresses. Do not mark physical-device acceptance without owner confirmation.

---

## Microgame specifications

### CM01 — Rotate the Arrow

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D090: both rotation games show the correct and first decoy from the
persisted shuffled order, retaining relative order (both True/False).
CM01 has stationary top and bottom pills. The owner's centered arrow
starts pointing right and automatically turns clockwise once active.
Tap to stop or resume. A stop within 15° of either vertical direction
snaps to it over 200 ms; otherwise it stays at the stopped angle and
Check Answer is disabled. Explicit Check Answer grades the pointed-to
choice only. Default full revolution 5000 ms. D091 uses Compact question area and a responsive configurable gap (24 px default) between arrow and pills; multiline labels balance.

### CM02 — Rotating Answers

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D090: two opposite rounded annular sectors, starting horizontal, rotate
clockwise with the owner ball when the child presses and holds it.
Release to stop; same conditional snap as CM01. Check Answer grades
only the stationary upper answer. D091 preserves the wheel position and selection after a wrong answer and adds a stationary white alignment arrow behind the ball. Uses Compact question area. The ball overlay remains stationary
at the same size and center. Both arcs and their text rotate together
(including upside-down text). Auto span nominal 140°, adjustable
90–165°; one or two concentric curved text paths with measured complete
words, same span/thickness for both. Use the largest radius fitting the
vertical pose, not the full rotation envelope; allow clipping at the
actual app edge while rotating. The question and action bar stay fixed.
When text/geometry cannot fit at readable size, use static choice
buttons; this is also the reduced-motion and optional accessible mode.
Keyboard activation can choose directly. Both games expose bounded
timing/snap/geometry tuning in Dev Playground without changing order.

### CM03 — Plug In the Right Answer

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D085 implements the drag and feedback mechanics; D086 refines the layout.
Display at most three authored choices, with an outlet to the left of each
and a draggable upward-facing plug at the bottom center of the play area.
Use the persisted shuffled order to retain the correct choice and first
two decoys in their relative order; show both True/False choices.
No curriculum changes, new persistence fields or rerandomization on retry.
Double the normal row height, retain the text font size, give the button
a narrower text column and increase row spacing. Place each outlet inside
a full-row-height rectangular `#b3b3b3` cover, centered in it. Only the
actual outlet's bounds plus tolerance detect the prong-tip contact.
Maintain one shared native-pixel scale for the outlet, plugged outlet and
plug. Draw a smooth orange (`#ffa351`) cord from below the screen's
bottom center to just inside the normal plug's bottom center; cord
behind the normal plug but above the connected outlet.

- Forgiving tip contact automatically connects; replace the plug and
  outlet with the same-size centered plugged outlet, cord ending at its
  center. Missed or interrupted drags return without penalty.
- Correct: answer lights up, then normal correct popup and advancement.
- Incorrect: briefly connect, burst with shared circular answer-color
  fragments, show normal incorrect feedback, restore all choices.
- Compact shared question area (matching mockup), scrollable rows if
  long text or a short screen needs it, lower center tool dock between
  shared floating corner controls, screen-level dragging, optional
  single-tap/keyboard alternatives, no progress bar. Configurable answer
  height multiplier, gap, dock start, artwork scale and contact tolerance.

Artwork: `outlet.png`, `outlet-plugged.png`, `plug.png` in
`public/assets/challenge-microgames/`. Defaults and tuning in
`src/child/microgames/plug-answer/config.mjs`.

### CM04 — Insert the Key

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D085/D086: Use the same three-choice, double-height drag layout and
interaction as CM03, with the upward-facing key and a closed lock beside
each answer. No gray cover. At default scale, locks match the nominal
double row height; the key uses the same native-pixel scale. A very long
answer may expand beyond that minimum instead of clipping text. Preserve
tip-only automatic contact with existing tolerance. Keep a genuine gap
between the enlarged tolerant contact areas, scrolling when necessary. On contact, hide the key and move/enlarge
the selected lock to the shared Challenge popup center.

- Correct: move its existing SVG shackle vertically upward by
  31.750002 viewBox units (23.715% of lock height, matching the supplied
  raised reference). Hold for 500 ms by default, then replace it with
  the standard correct feedback and advance.
- Incorrect: shake the shackle side to side while closed, move the lock
  back to its row, show standard incorrect feedback and restore the key.
- Preserve the owner's original shackle transform in a wrapper group;
  the raised pose may extend past the original SVG bounds. Reduced
  motion uses a short static lock pose. If SVG preload fails, retain
  the static lock image and standard feedback.

Artwork: `key.png` and `lock.svg` in
`public/assets/challenge-microgames/`. The raised SVG is a reference
only. Defaults and tuning in `src/child/microgames/insert-key/config.mjs`.

### CM05 — Poke the Wrong Answers

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D089: standard answer pills with owner `balloon.svg` to the left; clone
and recolor the `balloon` path independently to match each answer.
Use the compact Plug-style double-height rows, generous gaps, scroll
fallback and stable correct-plus-up-to-two-decoy subset (both T/F).
Each balloon floats locally with independent phase (±6% width, ±8%
height, ±4°, 3 s). The upward `thumbtack.png` is held by its base and
pops using its actual tip entering a conservative, moving elliptical
body zone (excluding the knot). Playground shows that exact zone and
allows tuning drift, spacing, size, tolerance and timing.
Eliminate any answer without grading each pop; leave other row slots
stationary. Reuse the answer-color 22-circle burst (400 ms), return
the tack home only on release; continuous drag can pop multiple targets. Auto-submit the final survivor
through the host before the final reaction; feedback after the reaction.
Wrong result restores all rows; keyboard/single tap and reduced motion
remain accessible.

### CM06 — Inflate the Answer

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

The child taps and holds the answer they believe is correct.

- The selected answer gradually inflates while held.
- After reaching a predetermined size, the answer bursts in a particle explosion.
- Reveal whether the selected answer was correct.

D083: hold for 1.5 seconds, grow proportionally toward an unrestricted 2.8× scale, then burst (0.4 seconds). Early release shrinks back in 0.2 seconds without submitting. A different answer starts fresh.

No additional artwork anticipated.

### CM07 — Tap the Answer

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

A variation of CM06 using repeated taps instead of a continuous hold.

- Each separate tap increases the selected answer's size.
- After a predetermined number of taps, the answer bursts in a particle explosion.
- Reveal whether the selected answer was correct.

D083: ten separate taps by default, each with a small bounce and increasing size; switching answers resets the count. No time limit. Burst before shared feedback. Count and animation timing are configurable.

No additional artwork anticipated.

### CM08 — Spin the Answer

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

The child taps and holds the selected answer.

- The answer begins spinning like a helicopter viewed from above.
- The longer the child holds, the faster the answer spins.
- Eventually the answer scales up while continuing to spin, creating the appearance of a helicopter taking off.
- Reveal whether the selected answer was correct.

D083: hold for 2 seconds, continuously accelerate from 90 to 1,440 degrees/second, then scale/fade out during a 0.5-second takeoff. Early release decelerates and returns upright in 0.35 seconds without answering. All timings, speeds and scaling are configurable.

No additional artwork anticipated.

### CM09 — Fish the Answer

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D091: Compact question; adaptive correct-containing subset of two to four
choices, using measured 18 CSS px minimum answer text, balanced one or
two lines. Composite square-corner colored body, matching head, tail,
top and pelvic fins from the owner's Fish sizer SVG. Art mirrors with
swim direction; text stays upright until hooked. Pelvic fin aligns with
the left edge of the text in the source orientation. Code-generated
translucent blue water and moving wave rise beneath the question.

Fish enter and exit either side, using BibloZoo's spurt/glide distance
waypoints. Space full envelopes vertically, vary consecutive entry
heights, delay entry if no safe position. No missed-tap penalty. On tap
save through the host; hook descends tracking the still-moving mouth,
curved line sways and follows the SVG eye marker; lift rotates around
the mouth head-up/tail-down. Both results finish this reaction before
shared feedback; retry reintroduces the selected fish. Motion-off and
insufficient readable geometry use accessible static answers. D092 sets hook height to 1.5 times the fish rectangle height; line thickness follows the SVG eye. The hook is mirrored for leftward fish, both line and catch animate in the screen-level foreground from/to the top edge, above the question card. D093 makes the retrieval line straight and taut toward its origin, retaining the lively descent; other fish continue swimming while the selected fish is caught.

### CM10 — Car Answers

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D091 shares Fish's horizontal movement, entry spacing, subset, Compact
question and readable fallback. Patterned background, rounded body twice
normal answer height, two rotating Finale tires and gentle body bob.
Correct choice accelerates offscreen with trailing speed poofs inspired
by owner's BibloZoo Traffic Tap before feedback. Wrong choice immediately
shows shared retry feedback without explosion or zoom. Both preserve
the saved question and choice order. D092 increases horizontal text padding to 20 px per side, isolates car painting to mitigate reported thin trails, and lets the cars already visible keep moving until they exit without spawning replacements. D093 enforces a minimum car body width of five wheel diameters (adjustable).

### CM11 — Feed the Dog

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D088: show at most three stable authored choices (D086 subset) using
standard colored answer pills, including wrapped phrases. Dragging swaps
the pill for the owner's horizontal dog biscuit (`dog-bone.png`), without
text, centered on the pointer; no rotation or wiggle. The previous segmented
bone caps are no longer used. Other rows remain stationary. Contact with
the dog submits once; a miss restores the pill. Remove the biscuit before
shared dog-specific green/red feedback. Retry restores all choices.

### CM12 — Feed the Cat

Same formats, subset, sizing and drag lifecycle as Dog. Normal colored
pills transform to the supplied fish without text. D088 rotates the fish
90° clockwise, with the drag pivot horizontally centered and 15% down
from the rotated top. Wiggle around that anchor (default ±15°, 400 ms cycle)
while the child drags; reduced motion skips wiggle. Test contact using the
actual swung body center. On miss restore the pill. Deliver to Cat,
then use cat-correct or cat-incorrect in shared feedback. Retry restores
all answers. D089 narrows both animals' zones to an ellipse centered at
50% width / 35% height with full axes 45% width / 18% height. Test the
biscuit center or actual swung fish body center; no broad tolerance.
Independent live Playground zone geometry and debug overlay.

### CM13 — Trash the Wrong Answers

Same formats and stable subset. Normal colored pills may be dragged
into the centered bottom can. Shrink to the center 17% down from its
top; keep other rows stationary. Elimination alone does not evaluate.
The separate proportional lid starts to the right, bottom-aligned,
inactive until one remains and the final shrink completes; wiggle then
drag or activate accessibly to submit the survivor. D089 repeats the
750 ms wiggle with a 1500 ms stationary pause, stops on drag/close/modal,
restarts after a miss or resume and retains reduced-motion outline. Snap to the exact
normalized Sizer.svg reference (not runtime artwork). D088 retains info
through the final shrink, hides it without layout movement when the lid
activates, and restores it on incorrect reset. On incorrect
feedback restore all choices and the open lid. No elimination persistence
or curriculum change; save the survivor through the host before snap.

All three use compact shared question area, screen-level dragging with
center/body contact (animal ellipse; adjustable trash tolerance), scrollable rows, keyboard/
single-tap, reduced motion, pause and teardown. D088 aligns target bottoms
with the floating corner controls by default, giving their central space
back to the answer area. Trash lid may overlap the info button only while
inactive; Check Bible retains its existing lifecycle.
Individual numeric settings are exposed through the existing Playground.
Owner artwork is registered unchanged; see PROTOTYPE-ASSETS.md.

### CM14 — Burn the Wrong Answers

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D089: same spaced stable subset and elimination rules as Poke.
Parchment rectangles contain the stationary circular ignition target to
the left of readable dark text. Compose `matchstick-no-tip.png` with the
owner's looping `matchstick-flame.svg` at 50% of the stick height,
overlapping the flame bottom by 10% of flame height (tunable). Hold the
lower stick; only flame-center contact enters the ignition circle.
Clip parchment, target and text left-to-right (1250 ms default) with a
jagged glowing edge and shared rising ember variation (60 red/orange/yellow particles).
Two solid concentric ignition circles without outlines; edge width 13.5 px. Return tool on release only; burning targets may animate concurrently. Final survivor auto-submits, then
feedback; wrong restores all answers. Reduced motion skips traveling burn.
The backup `matchstick.png` is registered but not used by gameplay.

### CM15 — Step on the Answer

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D089: standard reserved question layout and stable maximum-three subset.
Tap the selected answer. Host saves before a giant original foot descends
from above the screen, squashes only the selected inner pill around its
lower edge, emits the shared 22-circle answer-color burst, holds and
retracts before shared feedback. Timing 313/100/188/313 ms;
width 85% of answer width, squash to 15% original height. Neighboring
rows, question and controls remain stationary. Four proportional variants
(light/dark, bare/shoe) alternate skin tones in a session-only shuffled bag
with no correctness association; Playground variant override, live
geometry/timing settings. Reduced motion uses a short static highlight.
Wrong result restores the pill; no changes to save or reward format.

### CM16 — Bouncing Answers

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

D092: Compact question, stationary colored answer legend with assigned
letters and up to two pills per row, with a hard maximum of two rows. Moving matching-color blob targets show only letters. Use four or three only if they fit in two rows; otherwise use two, preserving correct and order.
True/False shows one “True or False?” legend and two existing UI icon
targets (check=True, cross=False regardless of correctness). Targets
bounce off the field and one another using visible elliptical radii (circular for T/F), following the art wobble. Tap saves, stops other targets and shows the matching-color impact shape from the owner’s Verse Splat wrong-answer animation. Keep the correct splat until the game exits; show no splat for a wrong tap and restore the same choices on retry. D093 uses a 200 ms correct impact and 7–10 matching-color Verse Splat-style circle particles. A third legend pill occupies the left half-column; three/four choices must all fit half columns or fall back to two. Use accessible static selection
when motion is disabled or readable sizing is impossible. Live tuning
for size, speed, wobble, splat and minimum movement area.

### CM17 — Food Slice

**Supported types:** All four single-answer formats.

D092 extends the existing rounded answer-pill flight and slice effect,
without food artwork. True/False retains the alternating left/right
flights, colors and existing physics. Other formats use up to three
authored answers (one correct plus up to two decoys) from saved order;
only one flies at a time. A shuffled bag guarantees no adjacent
repeat and presents every choice before beginning another bag. Misses
do not penalize. Preserve flight, slash, split halves and shared
feedback; measured balanced labels remain readable. D093 retains the single-line pill radius on taller two-line answers and their split halves. Static alternatives
are available for reduced motion and insufficient geometry. Playground
uses the same physics and timing settings.

### CM18 — Unscramble

**Supported types:** One Word, Phrase Answers and Fill in the Blank when
the authored correct answer is a single alphabetic word. Decoys may be
phrases because they are not shown in the letter game. No T/F,
multi-answer questions, spaces, punctuation, numbers, or case expansions.

- Compact question area; one row of rounded yellow (#ffc751) progress
  squares with charcoal uppercase letters.
- Only letters from the correct word, large heavy uppercase rainbow
  glyphs on colored squircle tiles (D093), with white text except charcoal on yellow, scattered horizontally and vertically like the owner's Verse
  Scramble. Distinct nonoverlapping touch targets remain still after a
  randomized entrance cascade. Tap the next letter to move it to its
  square. Identical letters are interchangeable.
- Wrong letter invokes the shared incorrect popup without inventing an
  authored answer or clearing progress; final letter submits and saves
  the correct choice before the final transfer and shared feedback.
- Keep partial progress local to the mounted game. With reduced motion,
  skip entrance/transfer animation; if the available area cannot fit
  readable targets and all progress squares, show standard authored
  choice buttons in the same registered presentation.
- Owner squircle.svg is independently editable; the glyph alone transfers to the progress square. Live Playground settings for size,
  separation, squares and animation timing.

### CM19 — Knock on the Door (D093)

**Supported types:** One Word, Phrase Answers, True/False, Fill in the Blank.

- Compact question; two to four doors in a responsive two-column layout (third door centered when present). Keep the correct answer and persisted ordering when selecting a smaller subset. Balanced, readable colored labels are noninteractive; only the door counts.
- Knock three times on the same door (default max 500 ms between knocks, 1000 ms total). Late knocks and switches start a new sequence. No progress dots or counter. A quick whole-door compression provides each knock response.
- The correct third knock saves before playback of the owner's closed-to-open GLB DoorOpen clip, at 2.5× speed; hold the final frame before shared feedback. Wrong third knock wobbles the entire closed model, then shows shared retry without opening. No new rewards or storage.
- One transparent, front-facing orthographic WebGL renderer, independently animated door instances, local Three.js r188, no CDN; lazy load and cap DPR at 2. Pause on modal/background, dispose on leaving. Native keyboard/single-tap preference bypasses rhythm; reduced motion skips reaction motion. Standard answer buttons remain available if WebGL, model, or readable fit fails.
- Playground controls for door scale and spacing, rhythm thresholds, knock compression, playback speed and wobble. Normal Challenge uses the same registry/host.

---

## Remaining question types

The owner has not yet established microgame designs for Matching, Sequence, Multiple Select or Categorization.

Retain their existing default presentations while developing the initial microgame collection.

The following are brainstorming suggestions only, not owner-approved designs.

### Matching — Connect the Wires

Connect matching items by dragging colored electrical wires between terminals. Correct connections light up.

### Sequence — Build the Train

Represent items as train carriages. Arrange the carriages in the correct order, then animate the completed train driving away.

### Multiple Select — UFO Collector

Tap selected answers to have a UFO collect them with a tractor beam. Provide a way to undo selections before checking the answer.

### Categorization — Sorting Factory

Present items on a conveyor belt and allow children to move them into the appropriate colored containers.

Revisit these ideas after establishing the initial shared microgame framework.

## Shared mechanics and architecture

Investigate the existing Challenge host, Food Slice implementation, microgame registry and shared effects before introducing new infrastructure.

Extend existing architecture where practical rather than replacing working systems.

### Eligibility and registration

The proposed framework should allow each registered microgame to declare:

- Supported question types.
- Answer-count requirements.
- Answer-length and text-format restrictions.
- Any additional eligibility requirements.
- Instructions and presentation requirements.
- Gameplay implementation and configuration.

Newly implemented games should become eligible through registration rather than requiring repeated changes throughout the Challenge host.

Questions without an eligible microgame retain their existing default presentation. D083: randomly select among compatible enabled games, prioritize games not yet used in the current story devotional, then allow repeats while avoiding consecutive repeats when possible. Record the first selection per day/question in story progress, including standard fallback. Keep it and the existing shuffled answer order on retry, Check Bible, redraw, reload and quest switching. Standard mode is not part of the random pool; it remains explicitly selectable in Playground. Last Time, completed-story review (no Daily Challenge replay) and Day 6 finale are unchanged.

### Answer selection

Some games use fewer answer choices than the authored question contains.

- Always include the authored correct answer.
- Randomly select the required number of incorrect answers from the authored choices.
- Randomize answer positions where appropriate.
- Never invent new incorrect answers.
- Preserve original answer identifiers for validation.
- Keep the selected answer set stable during an active attempt.

Elimination games should generally use all available authored choices.

### Shared interaction components

Potential reusable components include:

| Component | Applicable games |
|---|---|
| Drag an object to an answer | CM03, CM04, CM05, CM14 |
| Drag an answer to a target | CM11, CM12, CM13 |
| Press-and-hold interaction | CM01, CM06, CM08 |
| Repeated tap interaction | CM07 |
| Moving answer targets | CM02, CM09, CM10, CM16 |
| Eliminate incorrect answers | CM05, CM13, CM14 |
| Answer scaling and particle bursts | CM05, CM06, CM07, CM15, CM16 |
| Rotation and acceleration | CM01, CM02, CM08 |
| Composite answer artwork | CM09, CM10, CM11, CM12 |
| Specialized word interactions | CM17, CM18 |

These are opportunities for reuse, not requirements to create a large generic abstraction before implementing individual games.

Develop shared components incrementally as actual implementation needs become clear.

### State and lifecycle

Microgames must integrate with the existing Challenge lifecycle.

Investigate and preserve:

- Answer validation and feedback.
- Incorrect-answer retries.
- Check Bible assistance.
- Instruction preferences.
- Current-version progress persistence.
- Pause and resume.
- Backgrounding and navigation.
- Daily completion and rewards.
- Isolated QA and Playground state.
- Completed-story review behavior.

Do not add special cross-version migration or test-save reconciliation solely to accommodate ongoing prototype development unless separately authorized.

## Artwork planning

The owner will supply custom artwork as needed.

Before requesting artwork for a particular implementation, establish:

- Required sprites and variants.
- Recommended source dimensions and aspect ratios.
- Transparency requirements.
- Attachment points and alignment.
- Whether existing assets can be reused.
- Which effects are better generated through code.

A possible shared asset directory is `public/assets/challenge-microgames/`. Confirm the appropriate location against existing repository conventions before implementation.

Register and verify new shared assets according to PROTOTYPE-ASSETS.md and the existing asset verification workflow.

Do not alter existing owner artwork unnecessarily.

## Developer Playground

Every implemented microgame should be individually selectable in Developer Playground.

Where applicable, provide representative examples of:

- One Word Multiple Choice.
- Phrase Multiple Choice.
- True/False.
- Fill in the Blank.
- Different answer counts and lengths.
- Correct and incorrect interactions.
- Retry and reset behavior.

Expose useful gameplay tuning controls where practical, using the same defaults as the normal app.

Playground testing must not modify normal devotional progress, rewards or saved answers.

## Proposed implementation order

The following development sequence is provisional. The owner may change priorities at any time.

| Phase | Scope |
|---|---|
| 1 | Review existing framework; CM06 Inflate, CM07 Tap, CM08 Spin |
| 2 | Shared object dragging; CM03 Plug, CM04 Key (D085 merged, D086 owner-accepted) |
| 3 | Shared answer dragging; CM11 Dog, CM12 Cat, CM13 Trash (D087 merged; D088 accepted; D089 polish accepted) |
| 4 | Elimination and impact effects; CM05 Balloons, CM14 Burn, CM15 Foot (D089 accepted) |
| 5 | Rotation interactions; CM01 Arrow, CM02 Rotating Answers (D090 merged; D091 refinements) |
| 6 | Moving targets; CM16 Bouncing, CM09 Fish, CM10 Cars (D091 merged; D092 polish) |
| 7 | CM18 Unscramble and CM17 Food Slice expansion (D092 merged) |
| 8 | CM19 Knock on the Door and five refinements (D093 candidate) |
| 8 | Explore Matching, Sequence, Multiple Select and Categorization |

### First implementation — D083 (merged; D084 owner-tested)

Review the existing Challenge architecture and implement the first group of new microgames:

- CM06 — Inflate the Answer.
- CM07 — Tap the Answer.
- CM08 — Spin the Answer.

These games require no anticipated new artwork and provide an opportunity to establish shared interaction, animation, registration and testing patterns.

The owner authorized D083, including the Food Slice tuning and rotation policy. All three stationary games display all authored choices with original IDs and labels. They use reserved gameplay space, shared Challenge feedback and automatic advancement, stationary hit targets with animated inner artwork, and the shared Check Bible/info controls. Partial holds cancel on release, cancellation, modal/background or focus loss; partial tap counts reset on switching/remounting. Hold games offer a single-tap setting and native keyboard/assistive activation; reduced motion uses a static selection highlight without inflation/spin/particle motion (single-tap and keyboard alternatives remain available). Numeric tunables live in each game’s config.mjs and can be edited in the isolated Playground. See TESTING.md D083 for actual verification and owner checks.

## Outstanding design decisions

Resolve these decisions incrementally, before implementing the affected functionality.

- What answer-length limits are needed for moving and composite answer layouts?
- How should timing-based interactions remain accessible and forgiving?
- Which gameplay parameters should be exposed in Developer Playground?
- What reduced-motion alternatives are appropriate for each game?
- What artwork dimensions and attachment conventions should be standardized?

Do not treat proposed answers to these questions as established product decisions until confirmed by the owner.

## Validation and acceptance

Each implementation should include proportional automated and owner testing.

Verify applicable eligibility, answer selection, correct and incorrect results, retries, duplicate-input prevention, progress persistence, pause/resume, teardown, responsive layout, accessibility and QA isolation.

Confirm that existing default question presentations and previously implemented microgames remain functional.

Record automated test results and limitations accurately. Record physical-device acceptance only when confirmed by the owner.

Use TESTING.md for detailed validation procedures and outstanding acceptance checks.

## Documentation maintenance

- CHALLENGE-MICROGAMES.md — living microgame specifications, compatibility, development tracker and remaining decisions.
- PROJECT-HANDOFF.md — current priority, latest implementation and next authorized task.
- PROJECT-MAP.md — relevant implementation files, tests and documentation lookup.
- ARCHITECTURE.md — implemented technical architecture and state boundaries.
- DESIGN-BIBLE.md — confirmed product and visual decisions.
- DECISION-LOG.md — significant approved development decisions.
- TESTING.md — validation and acceptance requirements.
- PROTOTYPE-ASSETS.md — registered and verified artwork.
- IDEAS.md — future features outside the active microgame initiative.

Avoid duplicating the complete microgame inventory across multiple documents.

Follow AGENTS.md and DEVELOPMENT-WORKFLOW.md. Prefer Instant for planning and manageable development increments. Obtain owner authorization before implementation or escalation.

The owner retains control of product decisions, artwork, curriculum approval, merging and release.
