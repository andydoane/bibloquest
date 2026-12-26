# Finale quiz — next implementation packet

Updated December 15, 2026 (US Eastern). Owner authorizes F2d.3 / PR #35 after merging PR #34 and supplying art. Owner's latest mockups replace the earlier purple theme and generic suspense proposals.

## Owner-directed design

- Day 6 uses the approved OT55 ten-question bank, four randomized answer choices; fixed red/yellow/blue/green slots on the charcoal blob background. Off-white fitted question card, large rounded answer rectangles, generous spacing, Nunito 900; responsive phone/iPad layouts. The screenshot text is illustrative, not authorization to change approved curriculum.
- Header: yellow Bible icon button at left replaces back, green/off-white bar replaces wordmark, menu at right. First-use tutorial: Bible button pops into center, shows “Need help? Tap the Bible button.” (Tap is proposed wording; owner mockup discussion used Click), shrinks/moves into its header position. Use question-specific Check Bible and existing single-dialog Word Help. Menu handles exit/resume. All attempts have Bible help; owner rejected a separate Without Bible mode on December 18 (D051).
- Selection is locked once, indicated by thick white outline (owner mockup; final treatment tunable). Replace generic suspense with one animation that eliminates all three incorrect cards individually, leaving correct card in its original position. Cards must not reflow; no correct card eliminated. Show survivor briefly, then fade question/answer into separate result view. Shared feedback art, centered, Continue manually advances.
- Correct result: yellow points card with star/coin icon and +earned points; incorrect result: encouraging short message in question area and existing incorrect-answer artwork (owner requests reuse, no replacement). Final results: Quiz Complete banner, correct count out of ten, points, three-star row if approved. Completion regardless of score; treasure is earned by finishing quest, not by speed or mastery.
- Owner concepts: Hand Grab (light/dark skin variants; pull right, left, then bottom), Knockout (alternate side, cartoon boxing glove knocks card away), Bomb Drop (stylized falling cartoon bomb, chunky squares in card color), Eraser, Alien Zap (inspect BibloZoo ios-prep Verse Invaders before adapting), Sword Slice (split card; opaque halves fall fully offscreen, reuse Food Slice primitives without importing game internals), Chomp (original character). Additional proposed Vacuum, Shredder, Bubble Capture and other ideas; initial three proposed Hand Grab, Bomb Drop, Sword Slice. Ten distinct variants eventually; shuffle deck without repeats when enough variants exist. No all-ten requirement for first packet.

## Legacy scoring research (two different engines)

- Eat Your Bible pwa/quiz/index.html, blob 929d2c016fd24d2b4f054d3859a11db754cddbd2: 30-second deadline, +1 correct, no points/speed bonus, timeout reveals correct answer.
- Owner's newly supplied https://andydoane.github.io/eatyourbible/quizzes/engine.html?q=nt01 corresponds to repo quizzes/engine.html, blob 16f57ab47ed647ff3872749b18f591ae4fda6068. Source lines 1816–1856: on correct answer increment streak, base = 100 * streak; Big mode bonus = timeLeft * 5; phone mode no bonus. Wrong answer earns zero and resets streak to 0 (existing score retained). Separate correctCount tracked. Lines 2139–2170, 2373–2376, 2447–2465: Big mode 30-second timer, whole-second ticks; at zero timer explodes/stops, answer remains available, no automatic incorrect; stops on selection. Phone mode no countdown. Max perfect uninterrupted run: base 5,500, plus theoretical 1,500 Big bonus = 7,000; phone 5,500. Lines 2475–2495: final points and correct count; encouragement at >=80%, >=50%, below 50%; reward emoji pool by correct count, no star rating.
- Prior assistant proposed simpler 100 + one point per remaining whole second (maximum 1,300), no streak; NOT approved. New legacy evidence suggests 100 + five per remaining second without multiplier as an alternative (max 2,500), or retain streak formula. Decide before coding. Recommendation: 30-second bonus-only bar, never timeout-fail, pause during Bible/help/menu/hidden/tutorial, freeze on selection; same mode policy across phone/tablet unless owner directs otherwise. Confirm whether header bar is bonus countdown or quiz completion. Accuracy first in personal best ranking, points tiebreaker; no global leaderboard. Proposed stars: 1 for completion, 2 for 8–9, 3 for 10; thresholds not approved. Confirm streak, bonus, timer, stars and replay comparison before implementation.

## Artwork request (proposed paths)

All new assets transparent PNG, source art preserved, no backgrounds/text baked into sprites; retain natural aspect ratio and compact transparent bounds (long arms may extend to canvas edge). Suggested 1000–1500 px long side; exact sizes flexible. Register exact SHA-256 in docs/prototype-assets.sha256, validate local/static allowlists in implementation PR.

Under public/assets/quiz/eliminations/:
- hand-grab-light.png, hand-grab-dark.png: open/grabbing hand with forearm extending right to edge, fingers pointing left, horizontal; mirror for other side, rotate for bottom. One pose per tone sufficient for v1.
- bomb.png: single stylized cartoon falling bomb, nose down/fins up; no real-world technical details needed. Impact/square particles generated by code.
- sword.png: isolated cartoon sword with handle on right and blade pointing left, side view; rotate in code. No separate sliced-card art required.
- boxing-glove.png: optional for next expansion; fist pointing left, wrist/forearm extending to right edge; mirror opposite side.
Under public/assets/quiz/ui/:
- incorrect-answer.png: thinking face on red rounded tile, matches existing correct-answer.png proportions, finale-only.
- points.png: golden star on orange/gold circular coin, transparent outside.
- correct-count.png: white question mark on green circle.
- star.png: single filled yellow star, transparent outside; unearned state can be rendered by CSS grayscale/tint.
Existing public/assets/activities/bible.png, public/assets/ui/correct-answer.png, menu SVG, backgrounds, fonts, banners and shell reused; no need to redraw. Optional fallback icons/shapes via code if owner prefers. Later art (eraser pencil, UFO, original chomp poses, vacuum, shredder etc.) defer until selecting expansion variants. No need to create all ten now.

## Proposed implementation sequencing

PR #34 documentation merged. PR #35 F2d.3: quiz engine/view/results and resumable one-attempt-per-question state, approved OT55 Day 6 integration (results -> pending Challenge checkoff -> Prayer), header tutorial, shared Check Bible, first elimination modules, isolated Finale Quiz/Quiz Eliminations/Results Playground. Keep daily challenges unchanged and use shared shell/effects/Question Area. Persist selection, answer order, score and timer snapshot before animations; never double-award on exit/reload; cancellation, pause, reduced motion/quick reveal, accessible feedback. Host owns correctness and completion, elimination modules only animate supplied incorrect card geometry; separate per-module CSS/state, teardown, no storage access. Test score boundaries, shuffle, correct survivor, stale callbacks, resume, Bible/menu pauses, phone/iPad fit, zero/full score, no day gate regression. Exact artwork alignment and timing tuned on device.
Following packet: more elimination variants. Following: Day 6 chest discovery, exactly-once David's Sling award, Vault detail, replay and independent records, review access; confirm layout first. Then early native iOS/Capacitor. No production release or bulk curriculum until complete OT55 accepted. Footsteps final polish and trail coordinate calibration remain deferred, not forgotten.

## Restart / authorization

Latest verified main at planning: 1e3dd0cb3727bd915c4f2ce979b5fca972e1cabe, PR #33 merged, Scripture/curriculum/Pages success; owner reports Footsteps working and initial version sufficient. No open PRs before planning branch. Owner explicitly requests documentation update, asset list and legacy score explanation, not gameplay implementation yet. Verify latest main/open PRs and read AGENTS.md and PROJECT-HANDOFF.md on restart. Ask only for unresolved scoring/timer/star decisions and any missing required art, not already settled layout. Follow owner merge workflow.

## D046 — Owner authorization and implementation update
Owner confirms 100 points for correct plus 10 × seconds remaining; no streak multiplier. Separate correct-count and points categories; both phone/tablet use bonus-only 30 seconds, whole remaining seconds rounded down, wrong 0, at zero still 100 if correct; theoretical 400 per question/4,000 total. Countdown stops on selection and pauses in help/menu/tutorial/background. Initial tutorial uses Got it then flies icon into place. Provisional stars by accuracy (1 completion, 2 for 8–9, 3 for 10), not a gate. Owner says existing ui/incorrect-answer.png is already in app; reuse exact art, no new thinking-face requirement. Actual uploaded paths are public/assets/quiz/{bomb,hand-grab-dark,hand-grab-light,sword}.png and public/assets/ui/{correct-count,points,star}.png; seven exact SHA-256 entries added (52 total), no moves. Candidate PR #35 implements first three elimination modules, stable answer order, guarded score/resume, three Playground sections, guided Day 6 results to pending Challenge checkoff. Final summary retains first run in local progress; Vault and replay records deferred. Initial animation positions/durations, tutorial acknowledgement, floor rounding, star thresholds are tuning decisions, not separate owner approvals. Full browser/device acceptance pending. Next expansion #36, treasure/Vault #37, native #38.

## D047 — Owner-tested polish packet
PR #35 merged, owner requests PR #36: charcoal score numbers, no question/answer cards behind Bible tutorial, no duplicate header icon during flight, explicit red Incorrect! above charcoal encouragement, green/yellow/red timer at 60% and 25%, slower elimination choreography, remaining correct answer pop and fade, staggered question then four answers on Continue. Actual owner hand PNGs point right (corrected prior orientation assumption); left native, right mirrored, bottom -90°; side fingertip meets card midpoint, bottom tip just above card top, responsive length keeps wrist beyond edge. Bomb ease-in to nose at card midpoint, immediate matching-square burst. Sword pivots at handle, enters +75°, stops one quarter into card, swings to -40° (split at horizontal crossing), recovers and exits same side; mirror left. Initial durations and sizing are tuning defaults. Shared awaitable pop uses 450ms check-pop shape, 120ms start spacing (930ms total for five cards); bonus clock and input remain paused until all settle, quick/reduced-motion skip. No scoring, state, art or curriculum changes. Next #37 more elimination variants, #38 treasure/Vault/replay, #39 native.

## D048 — Finale finishing polish
Owner accepts initial three eliminations after these five refinements: hide the bonus meter upon selection and through results, restore next question without header reflow; reserve lowest incorrect slot (4 unless correct, then 3) for bottom hand, shuffle other two targets for side hands; raised sword outer edge aligns with card edge, mirror other side, retain swing/split; bombs accelerate briefly then fall at common viewport-relative speed, varying duration by distance; final results show empty numbers and three gray stars initially, pop accuracy then points then earned yellow stars individually, then Continue. Shared pop/burst, lifecycle pause/cancel and quick/reduced-motion retained. Fresh and developer seeded results animate; resumed completed guided results static. Initial fall speed, ramp and reveal timings tunable. No scoring, thresholds, artwork, curriculum or schema changes. Additional elimination variants and audio deferred until quest completion. Next treasure discovery/Vault/replay design and implementation, then native.

## D049 — Treasure discovery packet
PR #37 merged; owner approved final Trail key and supplied PNGs. See Day 6 in DESIGN-BIBLE.md for the two key interactions and three-layer chest animation. PR #38 implements the Day 6 finale reward independently of quiz score, recoverable legacy completion, initial Vault entitlement and isolated Playground; records, replay and collection layouts follow after the guided test selector (#39). Native later. No quiz scoring or curriculum changes.


### D051 — Vault replay (December 18)
Owner confirms one quiz mode, always Bible, bonus clock pauses in help. Original valid Day 6 finale and completed replay attempts contribute independent personal best accuracy and points, stars derived from best accuracy. Use existing question-specific help, fallback to approved selected story readings for the one question lacking specific help. No partial replay record, score loss, treasure re-award or progress modification. Static Best Score with identical result component in treasure details; Story Info/readings and hidden gems subsequent packets.

## D077 — Additional elimination variants

Owner-approved eight additions (eleven total); choose once per question using
the existing shuffled deck, with no repeats until the deck is exhausted
and none across a shuffle boundary. Existing saved three-effect decks remain
valid. Use the existing isolated Quiz Eliminations selector (all correct slots
and Quick reveals). Card positions are unchanged; correct card is not a target.
Timing/easing and particle size/count are implementation defaults for review.
D077 owner-tested Cat's Paw, Plunger and Cars are accepted; the following
five choreographies include D078 owner-approved adjustments and the
D079 finishing touches. Vacuum and Boxing require no further changes
following owner testing of D078.

- Cat's Paw: same geometry, three directions and light/dark alternation as
  Hand Grab; reserve lowest incorrect slot for the bottom paw.
- TV Remote: single entry from bottom; image center horizontally, image top
  at slot 3 midpoint; bottom-right pivot wobble per randomly ordered wrong
  card. Adapt owner BibloZoo `verse_games/verse_invaders/game.css` CRT
  keyframes (commit `8ac3c94b6dd52b88d1354f0314413154d8ef4fca`,
  lines 374–468, 918–961), adapted in D078 and shortened in D079
  to 500 ms: entire card
  (including text) collapses vertically at constant width and remains
  visible until the full-width white line takes over, then line shrinks
  to glowing dot and fades beneath the foreground remote; retreat below
  screen after all three.
- Eraser: pencil width 0.5 card height; alternating sides, ±30° tilt,
  bottom-to-top zigzag contact, coordinated slanted polygon clip and
  card-color crumbs. One constant-speed horizontal path continues the
  zigzag until the entire tilted sprite clears the viewport.
- Vacuum: one descent, width 1.49 card height; back and front layer sandwich
  the traveling card, two wobbles, width 0.765 vacuum width at mouth,
  zero scale one-third of vacuum height above bottom. All slots travel
  at the fourth slot's former average speed (distance / 650 ms), even
  if fourth is correct; mouth offset is distance-based. Retreat after third.
- Plunger: width one card height, bottom contacts top with 1% card-height
  overlap; squash around bottom center, recover then lift card and plunger.
- Snack Man: owner GIF faces right, mirrored on alternating approach sides;
  continuous linear progressive clipping synchronized slightly ahead of
  sprite center at the mouth, with clearly visible foreground card-color
  chunks emitted along the path. D079: GIF height 115% of card height,
  vertically centered, unchanged horizontal speed; mouth and crumb
  positions follow resized sprite.
- Boxing: arm geometry, alternating sides, compress card from contacted edge
  to half width, then burst using Bomb Drop particles. Slower entrance
  (360 ms) and impact (125 ms), hold glove for 250 ms before 400 ms retreat.
- Cars: two tires each 0.5 card height, centered on bottom edge one tire
  width inward from card sides; pop in, then whole assembly accelerates
  off alternating sides; wheel rotation follows direction.

For Pencil and Snack Man only, remove the wrong target's selection/focus
outline immediately before its individual clip begins (before cloning
Snack Man); preserve selection ARIA state and the correct survivor.

The shared host supports optional effect-level begin/end for TV and Vacuum,
a full-card clone for layered effects, and existing pausable WAAPI cleanup.
No storage access from effects. Quick/reduced-motion hides the wrong cards
without motion or sprite loads. Native GIF chewing has its own browser
frame clock; host pauses its position, clipping and particles with all
other motion. The supplied GIF is not modified. No new audio.
