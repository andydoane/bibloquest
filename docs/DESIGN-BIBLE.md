# BibloQuest — design bible

## Reading this document

This document is the canonical reference for approved product
and visual requirements.

It also preserves requirements and decisions established during
earlier development phases. Later explicitly approved revisions
supersede conflicting earlier requirements.

Consult the relevant later decisions when historical descriptions
appear inconsistent. Do not interpret an earlier prototype
limitation as a current product requirement.

ARCHITECTURE.md describes implemented behavior.
PROJECT-HANDOFF.md describes current development status.
DECISION-LOG.md records significant decision rationale.

Implementation behavior does not independently redefine approved
requirements. If the source and approved requirements disagree,
identify the discrepancy and obtain owner direction when needed.

Proposed features and unresolved questions are not approved
implementation requirements.

## Mission and identity
BibloQuest is an Eat Your Bible companion to BibloZoo. BibloZoo helps children memorize Scripture; BibloQuest helps children develop daily devotional habits and biblical literacy. The adventure is a treasure hunt through God's Word; collectible biblical objects are reminders of what was learned, not the real spiritual treasure. Psalm 119:162 is a proposed thematic anchor. The existing Bite by Bite devotionals are the curriculum and authoritative source of the author's explanations.

## Canonical color palette

Owner-confirmed December 12, 2026 (D031; supersedes D030). The palette now intentionally matches BibloZoo. Named colors in owner instructions default to these exact sRGB values; explicit overrides take priority. “Off-white” and “off white” mean the same color.

| Color | Hex |
|---|---|
| Red | `#ff5a51` |
| Orange | `#ffa351` |
| Yellow | `#ffc751` |
| Green | `#a7cb6f` |
| Blue | `#40b9c5` |
| Purple | `#7f66c6` |
| Charcoal | `#333333` |
| Off white | `#f2f2f2` |

Use shared design tokens. Maintain contrast for essential text and controls; derived shades and opacity may be deliberate without redefining canonical colors.

### Typography, artwork and layout

Owner mockups use Nunito: regular/normal (400) for Scripture and explanation, heavy (900) as initial title/button setting; verify exact font files/weights and retain italics. Reuse BibloZoo's rounded controls, patterned backgrounds and guided-flow interaction language, not its entire codebase. Nunito normal/italic variable fonts and OFL bundled locally in F2a. The new artwork style uses flat, stylized illustrations, including circular story artwork and separately composited trail overlays. The older pictograms are historical references.

See [prototype assets](PROTOTYPE-ASSETS.md) for the exact owner-provided file inventory, names, SVG recoloring hooks and import verification. The fixed reading header contains colored rounded-bottom area, back/menu or Aa, centered wordmark, square illustration overlapping the header edge, and a title banner (Scripture reference banners scroll below the fixed header on Bible Time and combined rereading, per D066). Use three-part banner construction: SVG caps retain proportions; a CSS rectangle stretches; title remains HTML. Reading/explanation text scrolls below the fixed header; lower fade indicates more content and clears at bottom. Welcome screen story selection, story title/day circles, six-row checklist, Bible/Think/Bible Bite, vault, and trail progress follow owner mockups. The trail progress map is a static visual reward *after* the trail interaction on days 1–5, with separate checkpoints and chest; the final key leads directly to treasure discovery and the completed map is available in review.

### D091 readable device-independent targets

Owner-approved CSS-pixel guidelines (preferred ranges are design goals,
not a mandate to shrink or enlarge an accepted layout blindly):

| Element | Minimum | Preferred |
|---|---:|---:|
| Question / Scripture / devotional body | 18 | 22–26 question; 20–24 reading |
| Answer text | 18 | 20–24 |
| Instructions | 16 | 18–20 |
| Navigation | 16 | 18 |
| Secondary information | 14 | 16 |
| Moving blob letter | 24 | 28–32 |
| Touch target | 48 × 48 | 56 × 56 |

Balance multiline answer labels, including measured balanced curved text.
Prefer responsive layout, fewer choices including the correct one, or
a static alternative rather than reducing answer type below the minimum.
Respect user font and reduced-motion settings. Existing approved layouts
should be audited on device before widening changes to reading/navigation.

## Confirmed product direction
- One new devotional section per local calendar day, per child. Wordle-like finite daily experience, no browsing ahead, no standalone arcade or unrelated games. After completion the primary available activity is the Treasure Vault. No catch-up backlog or lost progress for missed days (recommended implementation).
- Allow selection of any available story initially; future onboarding recommends starting places and explains the benefits of chronological progression. Each six-day story is a quest, with a stable visible trail and one unique treasure earned at the end. Revisit completed story quizzes for personal high scores (correct and fast answers).
- Web technology plus Capacitor, iOS first with eventual other-platform distribution.
- Preserve the original reading references and explanations from the current devotionals; use the owner-selected Berean Standard Bible (BSB) for Scripture text. Review translation-specific quotations and wording with the owner; do not silently rewrite original material. See [content guide](CONTENT-GUIDE.md) and [source audit](SOURCE-AUDIT.md).

## Canonical daily flow
1. **Opening Prayer.** Invite a quick personal prayer asking God to help the child understand and apply his Word; optionally offer a pool of short Scripture-based sample prayers.
2. **Intro / Last Time.** Day 1: one-sentence introduction to the story. Days 2–6: very short fill-in-the-blank recap of the preceding reading with three choices (e.g. Goliath, Gary, Greg). Gentle correction; no score or penalty.
3. **Bible Reading.** Existing passage references rendered in verbatim BSB. Include a Look For prompt explicitly connected to a question in the Explorer Challenge (or finale quiz on day 6). Reward purposeful observation, not guessing.
4. **Explanation.** Existing devotional explanation, preserved faithfully, including original paragraph breaks and inline italic emphasis.
5. **Today's Bible Bite (internal nugget field).** One short truth to meditate on or apply, immediately after the explanation. No graded response.
6. **Explorer Challenge.** WarioWare-inspired playful question interactions rather than conventional daily quiz screens. Eight curriculum formats independent of game presentations: phrase multiple choice, one-word multiple choice, true/false, matching, sequence, fill in the blank, multiple select, categorization into exactly two groups. Future microgames declare compatible formats and narrower constraints; Word Hunt is a game, not a format. Use existing questions as a source; optional standard Check Bible button opens question-level selected BSB passages from anywhere in the Bible, carrying source verse references and applicable Word Helps; provide standard supportive correction/retry in the app and a way back to Scripture. No mandatory custom hints or feedback. Recommended 2–3 short microgames, untimed. D083: standard answers are fallback only when no enabled game is compatible; random game selection prefers unused compatible games within the story and avoids consecutive repeats where possible. Retain the selected game and authored answer order on retry and resume. Hold/tap games are forgiving, without a deadline or penalty for interruption, and use shared feedback. See CHALLENGE-MICROGAMES.md. Provisional phone-friendly authoring limits live in question-limits.mjs. Check Bible is available during the first finale; replays offer separate with-Bible and without-Bible modes.
7. **Prayer Time.** One prompt grounded in today's reading and one from the Lord's Prayer guide. Optional journal and remembered requests, people prayed for, praises. Rotate the six petitions across quest days (proposed). No scoring prayer, no required written entry, no pressure to record sensitive confessions.
8. **Move Down the Trail.** Short forgiving tactile interaction to advance a segment, e.g. trace trail, tap footprints, stepping stones, lanterns, flags or clear leaves. Different trail layouts and interactions, stable for a quest; no precision/failure barrier. Offer tap alternative and reduced motion.
9. **Home / See You Tomorrow.** Daily completion is visible; new quest locked until next local calendar day. Treasure Vault remains primary active destination; profile switching and essential controls accessible.

The six visible checklist rows group the journey: Get Ready (opening prayer, Look For banner, intro/Last Time and Look For prompt), Bible (reading), Think (explanation then Today's Bible Bite), Challenge (daily games or day 6 finale), Prayer, Trail (interaction then static progress map). Show checklist interstitials marking the prior activity complete and highlighting the next, with reusable activity instruction popups over the destination activity before it begins (D032), inspired by BibloZoo Learn the Verse. Preserve resume without repeating completed steps. Bible Bite is the child-facing name candidate; keep internal nugget field and no extra checklist row.

## Scripture reading presentation
Use small, slightly lighter superscript verse numbers with accessible contrast. Show an intentional forward gap as a separate line of spaced dots (. . . .), with space above and below. Never insert unassigned verses, including when the devotional deliberately avoids age-sensitive material. Preserve the selected spans exactly in the reading model, narration and previews; inline ellipses indicate omitted verse portions and trim only terminal comma/period/semicolon/colon in display, preserve question/exclamation marks. Multiple forward nonoverlapping portions of one verse share its superscript number. Whole-verse gap notation remains separate. See [reading contract](READING-PRESENTATION.md). The classroom Important Idea informs the final takeaway and treasure, but never expands the child's assigned readings.

## Day 6
Exactly ten questions with four answers each (one correct, three decoys) from the existing matching Eat Your Bible quiz by default; preserve prompts, answers and distractors, with only justified documented changes subject to owner review. Do not add questions or require coverage of every individual day. If a source bank is missing or invalid, flag it for owner decision. Full story quiz, proposed to replace (not add to) the normal microgames. Include a Look For-linked question. Bible Bite precedes the finale under Think. Complete the quiz, prayer and final trail segment, open chest and save treasure exactly once; completing the quest earns the treasure regardless of score. Quiz can be replayed from Vault with one Bible-available mode and independent personal best accuracy and points. See D046/D051 for approved bonus-only timer, pause policy and existing star thresholds. No global leaderboard; Check Bible available to all attempts. Custom feedback/hints not mandatory.

### D049 — Final key and treasure discovery
Owner confirmed: final Footsteps destination is a key rather than a progress checkmark. At arrival the key wiggles and can be tapped; this tap replaces the usual final map Continue/checklist checkoff and marks Trail/day six complete. Earlier days keep their normal map and manual checkoff; day six map remains reviewable. A second key interaction on the purple treasure screen unlocks the centered chest. The key wiggles in the bottom third, swoops to the right, straightens at lock height and slides horizontally left. Composite full chest below key and left-half overlay above key, preserving the supplied transparent canvas and exact SVG proportions. Poof and particles replace chest/key with the approved treasure in a white squircle, floating gently with slowly rotating sunbursts behind. Text: “You've earned DAVID'S SLING!” (dynamic approved treasure name in uppercase). Continue goes to Quest Complete, with Vault access. Timing, size, shared shell and animation tuning are implementation defaults pending device acceptance. Save the award before animation, resume the unopened chest if only key collected, resume revealed treasure if already earned; legacy six-day completions may discover treasure. Never gate reward by quiz score. Developer Playground is isolated.

## Treasure Vault
Collection of unique biblical artifacts (e.g. David's sling, Noah's ark). Each unlocked artifact has a purple shared header, charcoal detail body, gold treasure-name banner, white-squircle treasure image, approved artifact description, Story Info and gold Play the Quiz action, and a static cream Best Score panel using the finale result component. Story Info: green Bible header, story art in a gem frame, story name/reference, six numbered reading buttons. The combined review page has the approved Scripture on cream and Think About It on charcoal, shared Aa and Word Help, Day X of 6 between previous/next arrows (unavailable arrow hidden, space retained), and Exit Story. Review never gates or alters progress; no future content browsing. No shops, coins, loot boxes, duplicate collectibles or required account. Overall progress display is optional.

## Prayer and profiles
Recommended local family profiles, no sign-in server or tracking. Each profile has private progress and prayer data. Use six Lord's Prayer categories: praise, kingdom/gospel, obedience, needs, forgiveness, protection. Optional requests can be revisited, marked answered/resolved, or deleted; answered prayers may return as praise prompts. Avoid storing sensitive confessions and protect prayer data in backups. Confirm journal access, deletion and export model before implementation.

## Learning foundations
- Prior knowledge and retrieval: recap, microgames, cumulative quiz and replay.
- Purposeful observation/pre-questioning: Look For linked to a later question.
- Interpretation: faithful original explanation in context and gospel connections.
- Meditation/application: nugget; avoid moralizing every passage or inventing application.
- Prayer: dependence on God before reading, response to Scripture and comprehensive petition habits.
- Distributed practice and habit formation: predictable one-day rhythm, immediate trail celebration and six-day destination; missed days never erase progress.
- Visual cues and feedback: story-related treasures, illustrations and informative correction.
These are design principles informed by Bible study methods and general learning science, not proof that this exact sequence is validated.

## Open design choices
Exact age range (reading-first audience confirmed), final screen polish, exact microgame count/rotation, trail library, quiz points, untimed mode details, narration quality/production, launch library quantity, reminder behavior, prayer journal navigation/privacy, accessibility, and parent settings. No open-world mode, avatar system, social features, or cloud sync in initial scope unless explicitly authorized.

### Bible Word Helps and curriculum/asset separation
Optional tap-to-explain words or phrases in selected Scripture, with short owner-reviewed definitions; accessible keyboard/touch popup, no navigation away or additional verse text. Preserve pinned BSB verbatim. Reusable trail environments come from a shared owner-designed catalog; unassigned is valid for curriculum review. Owner supplies artwork separately; no art or environment briefs in lesson data. Private conversion notes must not appear in child-facing content.

F1h: the owner may intentionally reorder selected Bible verses for educational clarity; display actual verse numbers, distinguish sequence transitions from omissions. Editorial approval of one exact lesson precedes F2; release and artwork readiness remain separate.

## Confirmed interaction refinements (D031)
Reading-first audience; recurring flow/instruction speech should use quality prerecorded audio, and content narration only if quality is acceptable. Story-focused entry, trail-focused active journey with day progress and story identity. All answer/decoy/item orders randomized on a new question presentation, except True always left and False always right; preserve order while paused or resumed. Food Slice-inspired True/False is a candidate first game, not yet implemented. Start with prayer prompts; optional local prayer journal/reminder later. Exact onboarding, audio workflow, badges and checkpoint coordinates remain open. Activity instruction popup mockup supplied (D032).

## Reusable activity and reading popups (D032)

The owner supplied two visual mockups on December 12, 2026. These supersede standalone activity title screens. The instruction popup is shown **over the destination activity screen before the activity starts**; the checklist still returns between the six activities. Use a centered, rounded light card, thick theme-colored border, square activity illustration, colored pill heading, large Nunito instruction text, and a prominent matching Let's Go! action beneath the card. The Story Challenge example uses a charcoal patterned background, off-white card, red border/heading/button, target illustration, and “Tap to slice the correct answer.” The wordmark and navigation are visible behind it. The actual instructions must correspond to the selected presentation. Keep the activity inactive until dismissal; do not start moving targets or timers underneath the modal.

For Bible Word Helps, tapping a highlighted word/phrase opens a centered light rounded card over the reading, with a dimmed backdrop, green border and pill heading (example “Verse 4”), and the owner-reviewed explanation in Nunito. The underlying reading/header remains in place. The mockup uses illustrative Scripture and explanation; actual content must come from the exact approved lesson and canonical BSB, not the mockup text. Use the same reusable modal family, with an accessible dismissal control, focus management, readable foreground colors, safe-area handling and scrolling for long content. Preserve reading position; prevent background input while open. Exact styling, contrast and device fit to be verified in visual preview. Instruction audio may play when the popup appears; it must stop or transition cleanly when dismissed.

Future optional ideas are tracked separately in [IDEAS.md](IDEAS.md). In particular, hidden reading gems are a proposed later enhancement, not a core progression requirement or an authorized F2 implementation task.

## Height-relative layout (D033)
Owner phone and iPad portrait mockups use the same overall height-relative sizing for logo, art, typography, navigation, control heights and vertical spacing. Welcome, Story Title and Treasure Vault retain centered phone-like compositions; full-width background and edge navigation expand to the device. Scripture/explanation reading columns, checklist, question panel widen selectively; Bible Bite card widens and can grow vertically. Trail uses aspect-specific landscape and independently calibrated normalized coordinates. Fixed reading header, title banner and art; content below scrolls, dynamic bottom fade disappears at end. Use aspect ratio rather than device model, viewport/container-relative sizing with narrow/short screen and accessibility constraints. Initial portrait prototype, no native orientation lock yet. Reading text sizes initially four options, back navigation is preview-only until guided state is built. F2a visual preview is not a playable daily progression. See IDEAS I001 for future 1.34× wooden frame and 0.127× gem heights.

## Owner visual polish feedback (D034; December 13, 2026)

Owner reports first preview looks good; retain screens/elements not identified below. F2a.2 focuses on shared layout and presentation, not new progression.

- Wordmark: Biblo off-white and Quest charcoal normally; yellow background uses red Biblo; charcoal background uses yellow Quest. Determine from actual background, including the challenge and content headers. Welcome stays blue initially; if themes are allowed later revisit greeting contrast. Custom Back, gear, hamburger and checkmark artwork and supplied lock image will replace temporary controls later; gear currently opens preview navigation, eventually a BibloZoo-style settings screen.
- Banners: content-sized width with a common minimum, keep text on one line where it fits and widen before wrapping; preserve cap shape, stretch center, keep real text and responsive width bounds. Phone Scripture references may wrap; allow wider iPad reference and title banners. Today's Quest, Think About It and Today's Bible Bite should fit on one line at normal portrait sizes; use Bible Bite as short fallback if necessary, not tiny type. Treasure name limit to be discussed after detail layout; no arbitrary schema limit now.
- Story: completed day circles use canonical green except on green backgrounds where a derived darker green is used. Existing check glyphs remain until artwork supplied. Checklist custom checkmark image later.
- Get Ready: center prayer icon above prayer prompt; separate charcoal/off-white Look For banner; place intro/recap below that banner followed by Look For prompt. Future prayer acknowledgement/reveal Continue concept is I002, not yet a gate. On short content screens Continue sits at bottom; long content ends with Continue below text and remains scrollable.
- Bible: Word Help tap targets can wrap naturally with the text without changing canonical spans or anchors. Banner-to-text gap matches paragraph spacing. Balance-wrap Word Help popup text. Keep existing text-size behavior and fixed header.
- Think and Bible Bite: widen banners as needed. Bible Bite balanced text, more room on tablet. Challenge: Check Bible charcoal/off-white, popup uses current challenge background color; answer choices fully rounded pills. Keep existing light answer colors for now; charcoal/white alternatives to revisit with game design. Instruction popup remains activity-colored.
- Prayer Time: two separate sections, reading-grounded prompt and Lord's Prayer petition prompt; reuse existing prayer guide rather than invent content. F2a.2 selects one exact representative prompt from owner source per petition for preview; full bank, prompt rotation, and approval later. Review tablet presentation with both sections.
- Trail: use regular wordmark instead of map icon in header. Center image and overlapping Continue as one group in remaining space, keep phone path positions, tune tablet coordinates upward and shrink its overlays/chest relative to art; center number accounting for circle/shadow. Per-image coordinates and sizes live in layout.mjs and need owner visual calibration.
- Vault: matching spacing between each title banner and first card; inset treasure thumbnails within rounded square, lock art pending. Treasure detail: hide visible scrollbars without disabling scroll; title banner fits name, treasure in rounded off-white square; exact detail content, replay/badges, name limits deferred until design discussion.

## Owner follow-up polish (D035)

- Banners: render both owner SVG cap shapes and the stretching center rectangle together in one SVG coordinate system, with matching height and small overlap; preserve cap proportions. Give text extra horizontal padding for the curved inward edges (target roughly twice the vertical inset after allowing for the cap). Keep natural content fit and minimum width, wrap exceptionally long titles.
- Reading scroll regions have a top fade only after scrolling, plus existing bottom fade only when more content remains. Maintain readable text, adjustable size, and fixed header. Distinguishing Bible text from author explanation is I003 (design choice pending).
- Get Ready: opening prayer prompt, distinct Story Intro (day 1) or Last Time (days 2–6) banner and recap, then separate Look For banner/prompt. Recap is fill-in-the-blank with choices on days 2–6; interaction comes with question engine. Prayer Time: reading-grounded prompt directly under main header, then Lord's Prayer banner and prompt. Code-drawn blanks are I004; no prayer inputs or new prompt rotation yet.
- Shared Continue/action pill uses a common minimum width, font, height and padding, with longer labels able to grow. Check Bible no outline; use light fill on charcoal for contrast, normal charcoal/off-white otherwise. Smaller modal/menu variants remain intentional. Custom back/settings/menu SVGs fill their button bounds. Story checkmark SVG uses circle ID: canonical green except green background uses owner-specified #8aa560; white checkmark unchanged. Checklist overlays same-size centered checkbox and checkmark SVGs, checkbox fill matches theme. Locked card uses owner lock SVG. Treasure image inset within separate rounded off-white frame; keep aspect ratio, no clipping. Trail coordinates unchanged pending broader calibration.
- Public work-in-progress visual preview is acceptable to owner. D036 supersedes the separate/private repository hosting proposal: owner made source public, enabled Pages, and authorized automatic main-branch workspace publication. Deploy only the generated preview and Studio workspace; no production release or personal/private data. See PUBLIC-PREVIEW.md.

## D037 — Guided daily journey

Owner confirmed: Story Title opens directly into Get Ready (or resumes an unfinished activity/pending checkoff). Six activity groups: Get Ready, Bible, Think (explanation then Bible Bite), Challenge, Prayer, Trail (interaction then progress map). Checklist appears **after** each group, with the just-finished box still unchecked. Wiggle invites a tap, checkmark and brief particles celebrate it, then auto-advance after about one second. Respect reduced motion; save before animation and guard duplicate taps. No Continue button in normal pending checkoff; when visiting checklist for navigation, provide Continue. Back does not undo completion. Pending checkoff survives interruption; return to Story Title on reopen, Continue resumes unfinished screen/checklist.

Completed Get Ready, Bible, Think/Bite and Prayer can be revisited via labeled checklist controls; no replay of daily Challenge, and Trail only as progress map after day completion. Completed day circles open that day's checklist; future activities cannot be opened through guided navigation. Revisit does not change progress or grant rewards. Day 6 quiz replay is available via an earned treasure in the Vault.

One new devotional day per local calendar date, based on completion date; finishing across midnight uses finishing date, missed days never skip content. One active quest initially; retain progress if switching later, no full switching UI yet. General activity instruction modals initially appear at start of Get Ready, Bible, Think, Challenge and Prayer. Distinct from future microgame instructions. After completing first story, allow opt-out in instruction popup, with menu to reenable; for the one-story prototype also expose preference in menu after completion. Do not interrupt review with automatic instructions. Persist dismissal for current activity. No new prayer gate.

Shared UI shell owns common buttons, navigation, icon sizing, recolorable assets, banners, content headers, reading layout, menus' dialog presentation and popups; screen-specific content and game logic stay outside. Use consistent tokens and common CSS, not screen copies. F2b uses clearly marked temporary Challenge and Trail completion controls (no scores, actual play or treasure award), basic See You Tomorrow / Quest Complete. Visual preview stays isolated. Saved guided prototype uses separate versioned browser-local progress; test clock and reset affect only an in-memory test journey. No actual child profiles, onboarding, audio, games, badges or production release yet.

## D038 — Guided refinements and basic questions

Owner reports initial guided journey working well. Remove checklist bottom messages and review-label underline/arrow; keep accessible labels, review eligibility, wiggle, checkmark, particles and automatic advance. No delayed help prompt until actual need established. Shared dialog should avoid forced button focus rings on touch while retaining visible keyboard focus. Recap days 2–6: shuffle once, gentle untimed retry, fill blank when correct and enable Continue; completed review shows answer without requiring play. Daily challenge basic presentations use shared question engine, stable order, Check Bible and correct-answer progression; no score or timer. Day 6 finale remains placeholder. I005 recorded separately.

## D039 — Shared UI and devotional presentation refinements
Owner approves: checklist keeps artwork centered and equal-sized, independently of 44px touch target; completed/current full opacity and upcoming faded (initial .48). Preserve celebration layout. Touch-opened popups must not leave decorative focus rings; keyboard and assistive focus remain available. Bible/Think Aa adjusts long-form reading only; Get Ready/Prayer use large responsive scrollable presentation type and menu; Bible Bite menu and capped automatic poster fitting independent of Aa, with readable minimum/scroll fallback. Recap choices equal content-fit width based on longest answer, no decorative borders. Remove Get Ready Look For section; present the daily curriculum prompt in the Bible Reading popup using look-for.png, mandatory even when optional instructions are disabled; can reopen via Bible Aa. Do not auto-interrupt completed review. Challenge instruction background shows only nav/blob pattern, no question/actions and no game start until dismissal. One stable bottom action slot: Check Bible charcoal/off-white except yellow/charcoal on charcoal; becomes Continue when correct; empty until correct if no supporting passage. Final correct question Continue goes straight to pending checklist, no Great Work screen. Child references merge adjacent selected verses including partials, omit “partial” label, preserve gaps/order and exact selected text; Studio retains detailed editorial references. Day 6 finale and trail still placeholders. No curriculum changes.

## D040 — Shared answer feedback and final devotional refinements
Owner reports all PR #28 iPhone acceptance checks passed. Keep checklist activity Get Ready, change its main banner to Begin with Prayer; on day one only place existing circular story illustration between Story Intro banner and intro text. Check Bible Word Help uses internal page navigation inside one dialog/backdrop: explanation with Back to Reading, restore exact reading DOM and scroll, then Close returns to unchanged question. Regular Bible Word Help remains a standalone popup. Shared answer feedback replaces visible correct/retry messages for recap and challenge: owner green thumbs-up/red thumbs-down icons, no dim overlay, pop in with small overshoot/shake, hold and pop out (initial 950ms). Reuse extracted checklist particles (8 correct, gentler 5 incorrect); reduced motion shows a static icon for 450ms without particles. Keep accessible live announcements, save result first, block repeated answer submission and enable Continue after feedback; no replay when reopening saved result. No layout reflow or scores. Future friendlier incorrect feedback art is optional. Food Slice next.

## D041 — Modular microgames and shared presentation
Owner confirms PR #29 checklist passed and feedback is fun; approves modular framework, Food Slice-inspired experience, shared Question Area and named effects, developer playground. Challenge answer feedback is standardized independently of Get Ready: same owner PNGs and existing timing, larger (initial min(66% width, 33 height-relative units)) at center of app, no dim overlay. Question Area is shared across Challenge games and standard fallback: rounded off-white card, charcoal Nunito 900, 90% width capped on tablet, compact/standard/expanded 16/22/25 height-relative units, max 25% screen height, bounded measured font fitting with readable minimum and scrolling fallback. Food Slice uses two simultaneous separate-lane arcing emoji foods, True left/False right, tap to slice with slash/split then shared feedback; no miss penalty/timer/score/bombs/bonus. Stationary toggle and reduced-motion default. Keep approved questions and daily flow; deterministic compatible selection (only trueFalse first). General and game-specific instructions before movement, pause during modal/hidden, destroy on exit. Named effects library initial burst/slash/poof/firework/sparkle/pop/shake/wiggle/pulse; reuse current checklist/feedback burst. Playground for game, question fit and effects; isolated visual mode only, synthetic fixture True/long test labeled. No BibloZoo code/assets copied; audio later.

## D042 — Microgame shell and word-pill slicing
Owner reports PR #30 working without observed bugs and approves: Dev Playground replaces wordmark, actual-style question counter instead of dev game label, game name in external controls. Keep all three Question Area presets; registry declares game default (Food Slice standard) and play layout. Edge-to-edge play extends to app bottom without padding behind floating safe-area action and circular i button. Reserved layouts remain available. Shared info popup contains How to Play and game-supplied settings; modal pauses game; stationary option displays both answers and respects system reduced motion. Food Slice now alternates one green TRUE and one red FALSE word pill (charcoal Nunito 900) in their respective lanes, no emoji; no miss penalty. Tap splits clipped copies with independent gravity and rotation until fully below bottom, no fade; fast shared slash initially 170ms. Persist answer before optional game reaction; wait for reaction to finish before standardized Challenge feedback, then Continue or retry. No new score, timer, audio, curriculum or storage schema. Initial geometry/speeds remain tuning defaults.

## D043 — Footsteps trail activity and animated map
Owner approves centered primary Check Bible/Continue independent of the circular info button at the padded right edge. Footsteps replaces test trail completion: fifty alternating L/R presses, left first, wrong press does nothing, no time/score/penalty. Stationary #c17f4d dirt, owner 200%-height border strips with small overlap, separate scrolling rocks/dirt and footprints, new prints settle at button y-level, step-triggered 160ms initial movement. Fixed progress meter, raised CSS arcade buttons, checkmark approaches from above and arrival particles at 50, then Continue. Single walking button and keyboard alternative; reduced motion, resume saved step count. Trail map shows prior segments and sequential normalized dots to current checkpoint, existing checkmark and burst; day 6 shows reached chest but no treasure award yet. Mark animation seen before play, no replay on review/resume. Developer Playground has independent Trail Activities (count/start/distance/speed/destination) and Trail Designer (phone/tablet, day, add/undo/clear/reset, preview/export). Initial dot positions, border overlap, spacing and sizes need owner device calibration. No approved curriculum or source art changes.

## D044 — Footsteps input and elapsed time polish
Owner reports PR #32 working well; requests immediate press instead of release, single unlettered left-edge circular button instead of central Walk, prevent accidental long-press selection, fix checkmark jump, explicit instruction popup before walking, time from first to last successful press, allow either starting foot. Subsequent presses alternate relative to chosen first foot; wrong button remains a no-op (time continues). Single button advances alternating footprints. Show off-white pill with charcoal Nunito 900 seconds to two decimals below centered destination after arrival, not during play. Timer informational only, no deadline, speed score or penalty; monotonic active elapsed time excludes modal/background/away time, persisted with walking progress. Old untimed partial/complete walks and seeded partial Playground runs show Time unavailable rather than fabricate a full duration. Instruction popup uses shared art/Let's Go, daily instruction preference, and is reopenable; Playground/visual show on first launch of session. Child surfaces suppress accidental selection/callouts while intentional reading selection and editable/export controls remain available. Centering wrapper stays fixed while inner destination art pops. No curriculum/art/dependency changes.


## D045 — Finale quiz design direction (owner mockups; scoring open)
Owner replaces proposed suspense variants with sequential elimination of the three wrong answer cards. Charcoal blob background, off-white question, fixed red/yellow/blue/green cards, white selection outline, yellow Bible button left and bar in place of wordmark, menu right. Introduce Bible button via center pop and travel into position. Correct survivor remains briefly before result view; correct points + thumbs up, incorrect encouraging message + thinking face, final count/points and possible stars. See [FINALE-PLAN.md](FINALE-PLAN.md) for exact owner concepts, assets, legacy scoring research and proposed sequencing. Score formula, streak, bar behavior and stars are not yet approved. Treasure is independent of quiz score. No implementation authorized by documentation request.

## D046 — Finale quiz initial implementation
Owner authorizes 100 + 10 × whole seconds remaining for correct, zero for incorrect, no streak; separate points and correct count. Initial bonus-only 30s bar, no timeout failure, pause during help/menu/hidden/tutorial; floor remaining seconds, max 4,000 theoretical. Existing incorrect-answer.png reused. Three initial modular eliminations use owner art: Hand Grab, Bomb Drop, Sword Slice. White outline, stable slots, correct survivor then results, manual Continue, final summary then pending Challenge checkoff. Provisional one/two/three stars (0–7/8–9/10), no score gate. New dev sections Finale Quiz, Quiz Eliminations, Quiz Results. Save-before-animation; resumed locked answers go straight to result. Retain completed finale state for later Vault. No treasure award or replay implementation yet. Timing/geometry and star thresholds need owner acceptance.

## D047 — Finale animation and presentation polish
Owner approves charcoal individual/final score numbers, clean Bible tutorial, explicit red Incorrect! heading above charcoal encouragement, countdown green through 60%, yellow through 25%, red below; no change to bonus-only scoring. Animate question and four fixed answer slots in top-to-bottom staggered overlapping shared pops after Continue and tutorial; wait before enabling answers/timer, skip for quick/reduced motion. Slower, physically convincing elimination actions: fingertip contact and hidden wrist, accelerating bomb nose to card center with instant impact, sword handle-pivoted entry at +75° and 115° swing to -40° then recovery/exit, split at crossing. Correct survivor gets a small pop before question/card fade. Initial timings/geometry need owner calibration; preserve modularity and lifecycle. See FINALE-PLAN.md.

## D048 — Finale finishing polish
Owner requests countdown hidden after answer selection, through both result screens; reappear at next question with fixed header geometry. Hand Grab bottom targets lowest wrong card; two side grabs randomly ordered. Raised sword stops outer edge aligned to card edge; no swing or split changes. Bomb fall speed consistent across slots via initial acceleration and distance-based duration. Final score reveal preserves panel/row/gray-star layout, pops accuracy then points then earned stars one by one, Continue last. No new score/reward policy. Quick/reduced motion skips staged reveal; completed guided resume static. Additional variants/audio deferred in favor of complete quest, treasure/Vault and native work.


## D051 — Completed treasure details and quiz replay (owner mockups, December 18)
One quiz mode, Bible available during every unanswered question in both initial and replay quizzes. Keep the existing bonus-only 30-second clock and pause it when Check Bible is open (also menu, tutorial, hidden); no standardized-test restriction. Use approved question help; when no specific spans exist, offer the story's approved readings. The initial completed finale counts toward a single personal-best record with independent highest correct count and points; stars follow best accuracy using existing 0–7/8–9/10 thresholds. A legacy earned treasure with no saved attempt has no fake score; a real 0/10 result is a valid record. Replays use fresh answer layouts and eliminations; completed attempts update the record before revealing results, partial replays are disposable, original session/dates/award are unchanged. Returning from quiz results opens that treasure's detail. Use shared result panel without animation in Vault; Story Info button and review navigation landed separately in D052. Approved later gem direction: two per day (Scripture and Think About It), missed gems recoverable on review, same saved gems across views, optional; twelve numbered PNGs and wooden frame supplied on main. Frame height exactly 158.04312/117.21768≈1.3483, gem diameter 14.8675/117.21768≈0.12684 relative to story image per owner SVG; preserve its normalized individual centers.


## D052 — Story Info and rereading
Owner mockup implementation follows #40 acceptance. Purple Story Info button sits above gold Play the Quiz. Earned-only Story Info uses green shared Bible header, exact SVG story/frame scale and owner empty-ring PNG, title and owner-authored Story Reference (legacy fallback: ordered chapters from approved reading spans), Readings banner, six black day circles with accessible labels. Gem overlays and Guided Journey frame reuse are implemented in D053. Selecting a day uses fixed shared Bible header with exact daily selected verse reference, normal adjustable Scripture on cream with BSB attribution, rounded bottom and overlapping brain icon, then Think About It on charcoal with approved formatted explanation and same reading-size control. One scroll area, no Look For, Bible Bite, question, trail, prayer or daily Continue gates. Controls after text: left/right green arrows (one absent at endpoints but grid position reserved), “Day X of 6”, light Exit Story. Arrow starts new reading at top, keyboard activation focuses its heading, header back goes to Story Info; Exit Story goes to treasure detail. Header back from Story Info returns treasure. Review uses original selected spans, gaps, partials, italics and Word Help without editing the curriculum or saving activity completion. Green headings keep the shared high-contrast charcoal foreground. The wooden ring shows collected gems only, with empty settings otherwise.

## D053 — Hidden reading gems
Owner-approved optional reward, two per day (Bible reading and Think About It), twelve per six-day story. No effect on quiz/timer, completion, reading access or main treasure. A random eligible whole word that is already visible gently waves letter by letter after about one active second; repeat about every visible second (D054 owner adjustment). The selected word stays discoverable for that screen visit with a discreet dotted underline after the wave. Pause cue during scrolling, modal and background; no forced waiting. Skip existing Word Help, punctuation and words split by markup. Keyboard activation and reduced-motion static underline; brief gem pop, no blocking reaction. Preserve exact original Scripture/explanation wording, typography, attribution and actions. Save award before visual feedback, one stable slot per story/day/section: gem 01 Day 1 Scripture, 02 Day 1 Think, continuing clockwise through 12. Shared wooden frame on Guided Journey story title and completed Story Info, using exact owner PNG ratio, normalized SVG centers and gem width. Already-collected slots have no cue on either surface; missed slots remain available to children rereading past days. Legacy and test-start dates never imply prior gem awards. Visual preview isolated from real/test progress. Cue timing, dotted underline, fixed per-visit selection and pop are implementation defaults for owner review.

## D054 — Story Paths and real child web app
Owner's next milestone is a complete real week on the browser app, selecting and completing a story in the normal daily flow; PWA is a first-class target, not a throwaway preview. Prioritize web app and PWA before native iOS. Retain development workspace, separate Visual Preview, test clock, Playground and Studio. Normal app uses the same saved journey and real date independent of preview controls; no fake child profile name. Welcome offers Select a Story, Continue Story while active/pending reward, and Treasure Vault. All 123 owner-specified OT01–79 and NT01–44 stories are browsable in configurable paths (originally six; superseded by D080’s thirteen). Path carousel uses stationary charcoal shared header, gold Quest wordmark, back/Aa; under D076 the entire colored page body slides edge-to-edge with its neighbor over 350 ms (right arrow moves outgoing left, left arrow reverses), including the arrows, artwork, text and background. Ignore further path navigation until settled; reduced motion switches immediately. Path-specific body color (D080), dark Story Path banner, 3:4 cover, previous/next arrows and swipe wrapping, descriptive light panel. Path list uses same color and header, large circular story art with irregular pale frame, dark rounded title card and gold path-local Story number (D080); scroll one column phone, two/three on tablet, return to prior path/scroll. Individual story detail has illustration, title, real chapter reference only when known, Summary popup and Begin Story. Until validated approved content is loaded, display Coming Soon (disabled) and honest summary-unavailable text, no fabricated readings or award. OT55 uses approved Day 1 intro for summary until a separate reviewed summary field is authorized; Begin goes directly to Get Ready. Active title page uses same header/path color, real gem frame/day circles and Summary, date-sensitive Continue/See You Tomorrow/reward action, then View Treasure once earned and complete. Completed list tile shows checkmark. Path membership, order, color, cover and copy are separate from stable story IDs and progress; adding/splitting paths later changes only the catalog. Missing path/other story art use existing Bible artwork placeholders, no unverified asset paths. The thirteen owner-supplied covers are mapped in D081; retain the Bible placeholder when artwork is absent or fails to load. D053 cue shortened to one second per owner feedback; shorter stagger fits within cycle. Offline/service worker/installability, multiple profiles, real multi-story loading/persistence and native integration remain separate packets.

## D055 — Full-week testing in the real child app
The owner can opt in using app.html?testing=1. Keep the actual child UI, navigation, story catalog and complete activity flow; show a discreet Testing journey label on Welcome and the waiting screen, use the shared Settings/menu and confirmation dialog for Reset Test Journey, and show Advance to Next Day on the completed-day waiting screen (also in menu). Only after Days 1–5 are fully checked off can the clock advance; no other skips or date selector. Reset affects the persistent testing copy only; normal app without query has neither test controls nor changed progress.

## D056 — Post-week owner polish direction (planned, not yet implemented)
The owner completed a full actual-app week after #44. The [post-week polish plan](POST-WEEK-POLISH.md) is authoritative for the **requested future changes** and their numbered acceptance criteria; when implemented and tested, it supersedes the old child BSB italic display, green devotional accents, fixed combined-review Bible reference, standard question Continue/Check Bible layout, underscore presentation and Day 6 Challenge-before-Prayer layout described earlier. Preserve canonical Bible data and author emphasis, shared shell/visual identity, exact approved curriculum and daily progression. Gentle early-Continue reminders are invitations only, never forced waiting or spiritual scoring. Preserve existing saves (legacy Day 6 exception in D062), and only integrate owner-approved prayer wording and supplied icon assets. Proposed copy, timing, motion details, layout and compatibility strategy still need review; this entry does not claim those changes are implemented.

## D057 — Reading identity, path accents and combined review (PR #46)
Implements D056 items 1, 2, 4, 18, 23 for owner review. Child-facing BSB (daily Bible, Check Bible including fallback, rereading) renders publisher-supplied words upright, including publisher italic Psalm title styling; original model, text, ordered selections, gaps, Word Help and Studio publisher formatting unchanged. Author explanation italics stay. Daily Think now charcoal with off-white reading and light Continue, path-themed header/banner, charcoal fades and revised invitation “Read the explanation and consider what God is teaching you through this passage.” Shared devotional accent derives from the active story’s catalog path (OT55 teal under D080), with a developer override; Get Ready, Bible, Think accents, Bible Bite, Prayer, Story Info and combined review share it. Dark path-tinted verse numbers on cream; ink follows the path foreground preference with contrast fallback (D080); no palette redefinition. Daily fixed header unchanged. Combined rereading keeps compact path-colored back/wordmark/Aa nav fixed; Bible art and reference now scroll inside cream Scripture, dark Think has its own art/banner and day navigation remains below. Preserve quiz, trail, treasure themes and all daily and review state.

## D058 — Shared question interaction and reading-header follow-up
Owner reports #46 working; requests two additional refinements in #47. The daily and completed-story Bible screens share the same path-colored rounded header, nav and overlapping Bible illustration; combined review keeps that top area fixed and puts only the reference and following Scripture/Think/navigation in the single scroll area. The temporary development landing page Play BibloQuest link opens app.html?testing=1, without changing normal app entry or its saved state.

Daily standard questions and microgames, and interactive Last Time recaps, automatically advance after the standard correct feedback and 500 ms of active time. Incorrect responses retry; persisted correct-but-unacknowledged answers resume without another tap. Ordinary checklist checkoff and finale results/summary stay deliberate. Corner Bible help uses the existing art in the small shared circular control; right game information and the centered Check Answer (when explicitly submitted) remain independently centered in symmetric footer columns. Footsteps uses the same footer, with key-only completion unchanged. Shared em/unit spacing separates paragraphs, sections and actions, including the Last Time answer group. Present runs of underscores as accessible drawn currentColor blanks with regular/heavy font-relative strokes; source prompts and solved answers stay unchanged. Standard feedback art gets a subtle shadow, with feedback/advance paused on modal, visibility and pagehide and canceled on remount. Timing, spacing and line weight are initial device-tuning defaults; no new data or art.

## D059 — Reading rewards and gentle pacing (#48)
Owner authorizes roadmap feedback 5, 6 and 7. The collectible gem cue remains one active second; the actual awarded PNG starts at the selected word's viewport position after persistence, grows to the larger shared Challenge correct-feedback diameter at the app center, shakes gently and fades (initial 1.2s total). Overlay remains outside the scroll container; no effect on reading layout, cue rules, frame positions, or rewards. Reduced motion uses a static centered 450ms reward, with accessible status; feedback/reward delays pause on modal/hidden/pagehide and are destroyed on remount. Bible Bite's exact text is laid out immediately as word/space spans in its existing fitted poster; a brief first-to-last cascade of scale/opacity pops (55ms per word, bounded 900ms spread, 310ms per word) reveals without changing final positions or semantics. New entry only, static on reduced motion or view-only redraw.

On new guided daily Bible and Think surfaces, count actual assigned selected words, excluding verse labels, references, attribution, omitted/gap markers and explanation headings. Proposed deliberately lenient threshold 5 words/sec, clamped 5–45 seconds; dedicated Prayer Time uses 10 active seconds rather than a word pace. Foreground time excludes instruction, Word Help and settings dialogs, hidden/background/pagehide and unfocused window. Early Continue alone triggers one friendly invitation per visit: “Take a little time to read and think about what God is saying” / “Take a moment to talk to God before you move on,” with Keep Reading/Keep Praying or Continue Anyway. No countdown, mandatory wait, score, private prayer record or stored timing; a reattempt in the same visit continues freely, and a new visit/reload starts fresh. Get Ready/opening prayer, Bible Bite, Check Bible, completed-story rereading, and checklist revisits are exempt. Existing checklist acknowledgment remains unchanged. Tuning/copy subject to owner device review.

## D060 — Prayer explanation and editorial review (#49)

Keep the gentle pacing invitation to one action: **Keep Reading** or **Keep Praying**. Closing stays at the same point; another Continue advances immediately. Supersedes the two-button D059 design, not the original timing or exemptions. No forced delay.

On Prayer Time the existing Lord's Prayer ribbon also acts as a native accessible button, preserving its size, colors, heading semantics and drawn shape. Open the shared modal explaining Jesus taught His disciples the Lord’s Prayer and BibloQuest uses one of its six parts per day, with Matthew 6:9–13. Dismiss without advancing or changing any prayer text. The new explanation is owner-review UI copy. [Prayer prompts review](PRAYER-PROMPTS-REVIEW.md) contains 42 researched original draft opening prompts and the six current petition entries with editable replacement cells. Only activate approved text/rotation in a subsequent change. Owner PNGs for Lord's Prayer and Last Time remain pending; preserve existing art, especially day-one Story Intro.

[I006](IDEAS.md) is documentation only: optional parent-only recent-day/seven-day activity timing and separate first-answer accuracy summaries. No surveillance, collected prayer content, new persistence, analytics, password feature or spiritual assessment in this packet.

## D061 — Prayer follow-up (owner approved, PR #50 candidate)

A direct Lord's Prayer is prefixed “Our Father in heaven,”; invitation-style prompts (e.g. praise God for something learned recently) do not use the prefix. Place the optional fill-in guidance beneath the prayer as a smaller but readable line, without old inline parenthetical hints. Use proper singular/plural by actual number of drawn blanks; no input requirement. Keep 6-6's owner-requested inline definition “persecuted (being treated badly).” Make Matthew 6:9–13 in the Lord's Prayer explanation tappable and readable in the shared Bible UI, then close back to the original dialog. The 42 edited opening prompts and 36 expanded petition rows and gap-filling hints are approved editorial text in [PRAYER-PROMPTS-REVIEW.md](PRAYER-PROMPTS-REVIEW.md). Shared optional helper popups for God's commands and fruit of the Spirit are implemented for 3-1, 3-2, 3-4; precise name selection and answered-prayer journaling remain Idea I007, other helper examples I008. Owner-supplied Jesus praying and clock icons use shared sizing; no collection of private prayers in this follow-up.


## D062 — Day 6 sequencing and daily completion (owner-approved candidate)

Days 1–5 keep the canonical order. Day 6 swaps Prayer Time before Final
Quiz (Challenge); checklist, instructions and review use the same order.
Final Footsteps/key/chest, quiz scoring/help, and Vault remain unchanged.
For this development update the owner explicitly waives old test-journey
compatibility; no version migration or automatic reset, and new-version
save/resume remains required.

Days 1–5 completion follows the owner's mockup: path-colored patterned
background, shared navigation, existing framed story art with actual reading
gems, charcoal circle and off-white checkmark using the shared pop on newly
completed days, shadowed off-white “Day X Complete!”, and one charcoal
“See You Tomorrow” action to Welcome. No additional artwork, explanatory
copy or Main Screen button. QA-only Advance to Next Day remains; normal
calendar gate and separate Day 6 Quest Complete remain. Reduced motion is
static; exact visual fit subject to device review.

## D066 — Multiple Scripture passages and consistent reading scroll

Bible Time and completed-story reading retain the single shared fixed Bible
illustration, path-colored header, Back, wordmark and Aa. All reference banners,
including the first, scroll with Scripture; subsequent groups use the same
banner styling without another Bible image. Bible Time stays tan throughout,
including elastic overscroll at either edge. Combined Story Reading keeps
tan Scripture and charcoal Think About It, with tan elastic reveal at the top
and charcoal at the bottom. Preserve natural scrolling and the existing
Continue, Word Help, attribution, gem and completed-review behavior.
Apply the passage grouping rules in READING-PRESENTATION.md to child Scripture
and Check Bible; no second explanation or additional daily activity.
Physical-device acceptance is pending.


## D068 — Multi-story and profile persistence foundation

Retain the 123 stable story IDs; path grouping is independent (D080). One active quest per
child, with preserved paused journeys. Available means ready to start
or resume; Coming Soon means not playable, and Completed means treasure
earned, even if discovery animation was interrupted. Active/paused
progress labels are actions, not additional availability categories.
Reserve one new lesson day per local calendar date across all stories;
completed readings, optional missed gems and treasure quiz replay are
exempt. Switching cannot create another daily lesson. Gems and Vault
are child-wide collections derived from individual story awards and
quiz records. Completed-story review does not select a new active quest.
Automatically discover approved curriculum and both same-ID artwork PNGs;
no manual story registration. Use one implicit local child profile in
this packet; profile creation, naming, avatars, switching and deletion
are separate future work. Existing OT55 data must be preserved.


## D070 — Standard Challenge interaction refinements

Owner-approved: Sequence, Matching and Categorization use compact shared
question cards and editable default prompts (respectively “Tap the events
in the order they happened.”, “Tap an item on the left, then tap its match
on the right.”, and “Drag each item into the group where it belongs.”).
Sequence adds its deselection instruction inside the card and clears
incorrect selections after feedback without reshuffling. Shared multiline
answers balance wrapping. Matching uses distinct shuffled ROYGBP left
buttons, equal-width off-white right buttons, a fixed center link lane,
explicit pairing and animated right-side swaps. Correct pairs are visibly
confirmed and locked; incorrect arrangements remain editable. Categorization
uses two equal stacked colored targets with centered names, whole-area
drop, stable A–H answer letters, and charcoal circles with white letters
along their bottom centers. Tap an unconfirmed circle to undo. Wrong
answers return after feedback; correct circles stay faded, readable and
noninteractive with no extra characters. Tap item then category offers
the accessible drag alternative. All three preserve shared feedback and
automatic correct advancement, stationary shell, saved progress and reduced
motion. Motion durations and responsive sizing are device-tuning defaults.

## D077 — Finale animation expansion
Owner approves eight additional wrong-answer removals (Cat's Paw, TV Remote, Eraser, Vacuum, Plunger, Snack Man, Boxing and Cars), retaining the three accepted originals. Match the supplied sprites and relative geometry in [FINALE-PLAN.md](FINALE-PLAN.md#d077--additional-elimination-variants). One randomly selected effect per question; correct survivor stays put. No additional scoring or reward rules. Timing and device fit remain subject to owner acceptance.

D078 owner feedback: Cat's Paw, Plunger and Cars approved unchanged.
For the other five, use the refined full-button CRT collapse, continuous
eraser exit, common vacuum travel speed, mouth-aligned Snack Man mask
and foreground crumbs, and slower boxing impact/hold specified in
[FINALE-PLAN.md](FINALE-PLAN.md#d077--additional-elimination-variants).
No change to other effects or gameplay.


## D080 — Thirteen Story Paths

The existing carousel and list layouts stay unchanged. Preserve the numbered
charcoal Story Path banner, full-page slide, wrapping, cover placeholder,
and list artwork/status cards. Use these names in the existing carousel
description panel. Replace the visible gold curriculum ID with STORY 1,
STORY 2, etc., restarting in each path. Authoring, artwork and saved progress
continue using unchanged OT/NT IDs and canonical curriculum order.

| Path | Name | Curriculum IDs in display order | Background | Preferred foreground |
| --- | --- | --- | --- | --- |
| 1 | In the Beginning | OT01–07 | `#a7cb6f` | Charcoal |
| 2 | God's Promised Family | OT08–19 | `#ffa351` | Charcoal |
| 3 | From Slavery to Freedom | OT20–31 | `#ffc751` | Charcoal |
| 4 | The Promised Land | OT32–43 | `#74c29a` | White |
| 5 | From Judges to Kings | OT44–52 | `#7f66c6` | White |
| 6 | The Life of David | OT53–60 | `#40b9c5` | White |
| 7 | Kings and Prophets | OT61–70 | `#bf608b` | White |
| 8 | Exile and Return | OT71–79 | `#ff5a51` | White |
| 9 | The Coming of Jesus | NT01–09 | `#5f90c6` | White |
| 10 | The Miracles of Jesus | NT10–17, NT19 | `#ffb551` | Charcoal |
| 11 | The Teachings of Jesus | NT22, NT18, NT24, NT23, NT25, NT26, NT20, NT21 | `#a7cb6f` | Charcoal |
| 12 | Death and Resurrection | NT27–35 | `#ff7e51` | White |
| 13 | The Early Church | NT36–44 | `#7f66c6` | White |

Use the exact background colors above on existing path-colored surfaces;
charcoal is `#333333`, white is `#ffffff`. Maintain readability: prefer
the designated foreground, with darker text where it fails contrast
(4.5:1 for small text and banners, 3:1 for large bold titles). Keep
charcoal cards/banners and their existing contrasting text. Do not
redefine the shared ROYGBP game palette. D081 assigns the thirteen
revised covers; retain “Cover coming soon” and the Bible icon when
artwork is absent or fails to load.


## D082 — Trail Jump and six-day trail variety

Owner approves a second trail game using existing grass, dirt and
scenery and supplied right shoe (mirrored left) and three equal-size
pit PNGs. Shoes alternate automatically with small lifts and dirt
particles. Tap anywhere on the playable trail (keyboard/assistive
alternative) to align both shoes side by side, lift higher, clear a
gap and land with twice the normal particles. Motion uses constant
scroll speed and fixed pit height; pit art edges extend beneath grass.
A missed jump shrinks the shoes into the moving pit, then respawns
with blinking and a safe interval. Falling/recovery pauses rather
than resets the 30-second successful travel goal; no penalty or
failure limit. A jump must land safely before the destination.
No L/R or other visible gameplay buttons in Trail Jump; brief
“Tap to Jump” near the top, shared instructions/settings and
reduced-motion behavior. Existing checkmark/map or day-six key and
chest progression, rewards and daily allowance stay unchanged.

Target six different trail activities per six-day lesson, randomly
ordered with no repeats. While fewer are implemented, use every
registered game before repeating, with no consecutive repeat when
there is a choice. All games immediately eligible in the normal app.
Tuning defaults live in one config; device acceptance determines
final visual sizes, jump timing and difficulty. No shoe shop yet.
