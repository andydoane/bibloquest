# BibloQuest — future ideas

A living collection of owner suggestions and potential enhancements to revisit after the core experience works. These are not committed features, roadmap deadlines or implementation authorization. Promote a chosen idea into the design bible/decision log and a scoped PR only after owner approval.

## I001 — Hidden reading gems

**Status:** Owner-approved direction December 18, 2026; #42 merged and owner tested working; #43 shortens cadence per owner request.

### Owner's concept
A randomly chosen word in the Bible reading gently moves in place (for example, its letters rise and fall in succession like a sine wave passing through them). Originally approximately every ten seconds; owner revised to once per second after testing #42. Tapping the word produces a colored gem. There are two discoverable gems per devotional day: one in the Bible reading and one in the explanation. Collected gems are shown on that story's title screen each day and in its Treasure Vault detail page. This is a small reward for attentive reading rather than skipping the text. A six-day story therefore offers up to twelve gems.

### Owner-specified frame composition (December 13, 2026)
- Reusable wooden frame height = story image height × 1.34.
- Each individual gem height = story image height × 0.127.
- Overlay gems in twelve settings around the wooden frame. Store normalized center coordinates relative to the actual frame image; calibrate coordinates against the final artwork in a later preview tool. Preserve aspect ratios, center frame and story art; do not bake gems into the story art.
- December 18 owner SVG refines frame width/height to 156.45474/158.04312 relative to story diameter 117.21768 and gem diameter 14.8675. Gem center percentages relative to actual frame, in clockwise gem-01 through gem-12 order: (50.00,7.58), (71.36,13.63), (86.39,28.78), (92.51,50.00), (87.12,71.22), (71.43,86.75), (49.97,93.49), (28.57,86.75), (12.88,71.22), (6.78,50.00), (12.88,28.78), (28.86,13.78). Preserve actual PNG aspect and transparent crop; verify against final artwork. Owner PNGs present on main as public/assets/ui/story-frame.png and public/assets/gems/gem-01.png through gem-12.png; The empty frame and all twelve exact PNGs are now in the runtime manifest. Collection and both shared frame views implemented in D053.

### Suggested design safeguards (recommendations, not settled decisions)
- Keep it optional: gems never gate completing a reading, a day, a quiz, a trail or the main story treasure. No score loss for missed gems, no timer children must wait out, no artificial reading delay or forced repeat.
- Animate the visible word subtly, without changing the Scripture wording, verse selection, text flow, italics, Word Help anchor offsets or accessible spoken text. Avoid choosing existing Word Help anchors or punctuation-only tokens; the Word Help action remains unambiguous. Prefer words already visible in the reading area. Pause effects during scrolling, backgrounding, or an open popup.
- Make discovery forgiving: once a word has been revealed, it should remain discoverable rather than depend on rapid tapping. Offer an equivalent nonmoving cue for reduced motion and other accessible input. Use the canonical palette for gem colors and a brief, non-disruptive celebration.
- Proposed persistence: one award per profile/story/day/reading-or-explanation slot, idempotent on refresh, reopen or replay. Store separately from quiz scores, completion, and the unique main artifact. Preview mode uses isolated test state. No change to curriculum text/schema needed merely to represent a transient visual effect.
- Use the owner-proposed twelve-slot wooden frame on the story title screen and corresponding Vault detail; exact coordinates, color variety, visual assets and collection state remain open.

### Prototype defaults and open questions
Owner confirmed missed gems are discoverable on revisiting completed readings and Think About It; previously collected words remain normal in both modes. Implementation chooses a random eligible visible word after about one active second (D054); retains it during the screen visit with a persistent dotted underline, repeats each visible second. Reduced motion keeps the static cue; button label and keyboard activation provide an accessible equivalent. Tune first-cue delay and visual polish after feedback. Does the feature encourage thoughtful reading without encouraging scanning solely for rewards? No claim that it measures comprehension. Test the interaction with actual lesson text and owner feedback before making it part of the child experience.

### Timing
Implement after completed-story review once its shared reading renderer is stable. No gem gate for any activity or reward.

## I002 — A moment to pray before reading

**Status:** Owner idea, December 13, 2026; proposed, not implemented.

On Get Ready, initially hide Continue. Show an action beneath the opening prayer prompt that the child can tap to indicate that they have prayed, then reveal Continue at the bottom of the page (or at the end of scrolling content). Revisit during guided-flow implementation, including wording and an accessible, low-pressure acknowledgement. It is a personal invitation, not a test, score, spiritual proof, recording or timed task; do not require written prayer or private information. The current preview retains Continue.

## I003 — Reading and explanation visual distinction

**Status:** Owner requested exploration; not finalized. Keep Scripture clearly identifiable as God's words and the devotional explanation as the author's words. Candidate: explicit “Bible Reading”/BSB source label near the Scripture reference, and a small “Devotional explanation” label above the explanation; a different paper tint or type treatment may reinforce this without changing Nunito readability, accessible font sizing or canonical Bible text. Do not rely on color alone. Review with owner before choosing. No editorial changes.

## I004 — Prayer prompt blanks

**Status:** Owner future refinement. Replace visible underscore runs in Lord's Prayer prompts with a code-drawn line of consistent length. This is a visual invitation to pray, not a mandatory input field or stored prayer response. Preserve source text and accessible wording; handle responsive wrapping. Full prayer prompt bank, rotation and page layout still pending.

## I005 — Animated trail progress

**Status:** Promoted to D043 / PR #32 candidate; initial dot calibration pending owner review.

On the updated trail map, reveal dots sequentially along the path from the previous checkpoint to the newly reached checkpoint. At arrival, replace the numbered circle with its completed checkmark version and reuse the checklist particle effect. Establish normalized per-image dot coordinates for phone/tablet art; optional future preview coordinate tool. Suggested: keep previous segments visible, avoid replay on review, support reduced motion, and persist progress independently of animation. Decide exact timing, positions and day-six chest treatment during trail design.

## I006 — Parent-only journey statistics

**Status:** Owner idea, December 19, 2026; documented in PR #49 only. Not approved for implementation or data collection.

A password-protected parent section could offer a simple view of the child's most recent day and a rolling seven-day summary. The goal is to help parents notice patterns and start encouraging conversations, not to shame children or judge their spiritual lives.

- **Time by activity:** show approximate active foreground time for Get Ready, Bible Reading, Think About It / Bible Bite, Story Challenge, Prayer Time and Trail. Consider separating reading/explanation and prayer where useful, excluding background, hidden and modal time and accounting for revisits without double counting. Screen time alone cannot establish whether the child read, understood, or prayed. Never present it as proof that a child skipped prayer.
- **First-answer accuracy:** separate Last Time/review and daily Challenge, showing first correct submissions out of first submitted answers (e.g., 3 of 4), not eventual success after retries. An explicit Check Answer submission counts as one attempt for multi-select; individual taps are not attempts. Offer a separate finale/replay view only if it serves parents. Do not penalize Bible Help or exploration.
- **Time windows:** most recent completed day (identify the date/story/day), and averages across the previous seven calendar days with actual records. Show the number of observed days and question counts; missing/legacy data is unavailable, not a zero or an invented result. Decide how to handle unfinished days and repeat sessions before implementation.
- **Privacy and child experience:** parent-configured opt-in; explain plainly what is measured; minimal per-profile local aggregate data, no recorded prayer content, surveillance, external telemetry or hidden uploads. A future parent password/PIN must be designed with actual access boundaries, recovery and profile separation; a client-side UI lock alone is not strong protection. Decide retention/deletion and reset controls with the owner; QA/developer data must be separate. No child-facing scores for reading/prayer, reward gate or new time requirement. Review privacy, consent, accessibility and child safety before implementing anything.

This is a future design packet after owner approval (and alongside profile/state architecture as appropriate), not part of #49's runtime. Keep current non-gating reminder timers ephemeral.

## I007 — My Prayer List and parent-assisted personalization

**Status:** Owner idea, December 19, 2026; planning only. Not approved for runtime, personal-data collection, or a new authentication system.

Give the child a reusable **My Prayer List** in partnership with a parent. A protected parent area (related to I006) can create/edit/remove entries; the Prayer Time screen may offer an optional “Add to My Prayer List” or “Ask a parent to help” action. Reuse entries in compatible Lord's Prayer prompts, not as mandatory written answers. Start with a few entries at a time rather than lengthy onboarding. A sample fictional name demonstrates the pattern: “Our Father in heaven, help Dave understand that they need Jesus to save them from sin.” Make personalized text visually recognizable; allow choosing another person or using the unfilled prompt. With no matching entries, retain the original drawn blank and help hint. Never infer a person's beliefs, generate names, or insert a mismatched role. Prompt selection and chosen name should be stable on revisits unless the family chooses to change it.

Potential parent-curated entries (minimal display name or nickname and optional relevant roles/categories; one person can have several):

| List category | Related petition prompts |
|---|---|
| People we pray will come to know Jesus (no assumptions or public labels about beliefs) | 2-2, 2-6, 4-6 |
| Church members | 2-1, 6-3 |
| Missionaries our church supports; optional city/country of service (only information safe to share, not precise/sensitive locations) | 2-3 |
| Church leaders, pastors and teachers | 2-4 |
| Friends/family who follow Jesus | 2-5 |
| Friends or family generally | 3-5, 6-5 |
| Community or national leaders (mayor, governor, president/other appropriate office; name or title, not requiring political views) | 3-6 |
| People going through a hard time (nickname only; no required reason, health details or diagnosis) | 4-3 |
| Older church members | 4-4 |
| Things I need prayer for, and things I'm thankful for (optional family-shared, nonsensitive lists) | 4-1, 4-2 |
| Answered prayers / thanksgiving: an optional parent-assisted note, date, edit/delete and optionally link to a prior request; 4-5 could invite a text entry below the spoken invitation | 4-5 |

Do not turn reflection prompts (5-1–6, 6-1–2, 1-5) into mandatory or routinely saved confessions, descriptions of wrongdoing, worry/temptation histories, or lists of people who have hurt the child. Keep those blanks for private spoken prayer; no parent dashboard access to private reflections. Children should be encouraged to talk with a safe trusted adult if someone is hurting them, and forgiving never requires staying in an unsafe situation. A future shareable answered-prayer journal needs its own privacy/consent review, with a clear optional “save” action, ability to skip, edit and delete, and clear visibility before entry. No prayer contents appear in I006 time/accuracy stats.

Privacy/design gate: parent opt-in, child-facing explanation, per-profile separation, minimal local data and deletion, no real names required (first name, nickname or role sufficient), no phone/address/contact info or precise location, no cloud upload, ad targeting, telemetry, analytics or public export. Family-curated names/tags represent sensitive personal information, including religious beliefs; avoid unnecessary classifications and detail. Review access boundaries, parental assistance/recovery and shared-device behavior before building; a UI PIN alone is not encryption. Test/dev fixtures must use fictional examples only. No saved answers, personal data, authentication, or journaling added in this planning packet.

## I008 — Prayer helper popups

**Status:** Commands / fruit popups promoted to the authorized PR #50 candidate; further examples are future ideas.

Use optional tappable links within the lower instruction line, reusing the shared Bible/help modal. These lists are Bible-based examples, not questions or scored suggestions:

- 3-1 / 3-2: “God's commands” popup with child-friendly verbs suitable for the blank, e.g. love your neighbor, honor your father and mother, tell the truth, forgive others, be kind to others; include corresponding Scripture references for editorial review (Matthew 22:37–39; Ephesians 6:1–3; Ephesians 4:25, 32). If the stem uses “by,” use matching gerund/action suggestions or phrase the stem “obeying your command to …”.
- 3-4: “fruit of the Spirit” popup based on Galatians 5:22–23, with the adjective forms loving, joyful, peaceful, patient, kind, good, faithful, gentle, self-controlled. Keep the biblical list/reference distinct from the suggested grammatical forms.
- Possible later helpers from other prompts: words that describe God (1-1, 1-2, 6-4), examples of creation (1-3), Bible stories where God showed His power (1-4), and ways to show love to others (3-3). Use owner-reviewed examples and references, no saved responses.

Show only the relevant link(s), no additional mandatory task. Dismiss help to the same prayer; no time requirement or penalty for prayer. The tappable Matthew 6:9–13 reference is part of PR #50. No new data collection.


## Future trail shoe cosmetics (owner idea, D082)

Allow children to spend gems on optional alternate shoe artwork for
trail activities. Cosmetic only; no gameplay advantage, no purchase
requirement for devotional progress. Reuse one right shoe sprite per
design and mirror it for the left shoe. Economy, ownership, selection
and profile integration require separate owner decisions; not implemented.

## I009 — Trail shoe shop and customization

**Status:** Owner idea, D082; future enhancement, not implemented.

Allow children to spend collected gems on different shoes to wear during Trail activities. Children can build a collection of shoes and choose which pair to equip.

- Offer different colors, patterns, styles and novelty shoes.
- Reuse one right shoe sprite per design, mirrored for the left shoe.
- Use the selected shoes across compatible Trail games.
- Save purchased shoes and the currently equipped pair independently for each child profile.
- Shoes are cosmetic only and provide no gameplay advantage.

Gem prices, starting shoes, shop layout and the distinction between collected and spendable gems remain future design decisions. Spending gems should not remove earned gems from completed story frames.

## I010 — Treasure Match

**Status:** Owner idea, December 29, 2026; future unlockable game.

Create a game in which children match treasure pictures to the corresponding Bible story title images. Use the existing story and treasure artwork to reinforce associations between Bible stories and their collected treasures.

The available pool of matching pairs grows as the child unlocks more stories and collects more treasures.

Possible variations include matching several pairs on one screen, selecting the correct story for a displayed treasure, and selecting the correct treasure for a displayed story.

Unlock requirements, round length, difficulty and scoring remain open.

## I011 — Name That Bible Story

**Status:** Owner idea, December 29, 2026; future unlockable game.

Display a Bible story image and present three Bible story titles. The child selects the title that correctly identifies the illustrated story.

Draw from stories the child has already unlocked, with randomized image selection and answer positions. The game naturally expands as the child progresses through more Story Paths.

The goal is to reinforce visual recognition and familiarity with Bible stories.

## I012 — Bible Story Review Quiz

**Status:** Owner idea, December 29, 2026; future unlockable game.

Create a cumulative review quiz that randomly selects questions from the existing Finale quizzes of all Bible stories the child has already unlocked.

- Reuse existing approved quiz questions and answers.
- Mix questions from different stories and Story Paths.
- Avoid repeating questions within a single quiz session.
- Automatically expand the available question pool as additional stories are unlocked.
- Consider reusing the existing Finale quiz presentation, scoring and elimination animations.

This provides an opportunity to revisit previously learned Bible stories and reinforce long-term retention without replaying entire devotional journeys.

Quiz length, unlock requirements, personal records and rewards remain future design decisions. Review results should not alter original story completion records or Finale scores.

## I013 — Bible Story Sliding Puzzles

**Status:** Owner idea, December 29, 2026; future unlockable game requiring additional artwork.

Create sliding tile puzzles using square versions of the Bible story illustrations. Children slide individual tiles into the empty space to reconstruct the original picture.

- Begin with a 3 × 3 puzzle.
- Consider 4 × 4 and larger puzzles as optional difficulty levels.
- Ensure every randomized puzzle is solvable.
- Provide an optional reference image.
- Expand the available puzzle collection as the child unlocks more Bible stories.

The owner will generate square versions of the story illustrations specifically for this activity. Existing story artwork should remain unchanged.

Puzzle selection, difficulty levels, move counters, timers, personal records and completion rewards remain future design decisions.