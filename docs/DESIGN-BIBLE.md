# BibloQuest — design bible

## Mission and identity
BibloQuest is an Eat Your Bible companion to BibloZoo. BibloZoo helps children memorize Scripture; BibloQuest helps children develop daily devotional habits and biblical literacy. The adventure is a treasure hunt through God's Word; collectible biblical objects are reminders of what was learned, not the real spiritual treasure. Psalm 119:162 is a proposed thematic anchor. The existing Bite by Bite devotionals are the curriculum and authoritative source of the author's explanations.

## Canonical color palette

Owner-confirmed December 8, 2026 (D030). This is the authoritative BibloQuest palette for UI, artwork, mockups, and future design conversations. When Andy requests a named color without an explicit override, use the exact sRGB hex value below. Names are case-insensitive; “off-white” and “off white” refer to the same color. Do not substitute standard CSS named colors or colors from BibloZoo's existing theme.

| Color | Hex |
|---|---|
| Red | `#e55934` |
| Orange | `#fa7921` |
| Yellow | `#ffd42a` |
| Green | `#62bb47` |
| Blue | `#3d85c6` |
| Purple | `#9955ff` |
| Charcoal | `#333333` |
| Off white | `#f2f2f2` |

These are base colors, not predetermined screen roles. Preserve the canonical values in future shared design tokens; derived shades, transparency, foreground/background pairings and accessibility adjustments should be deliberate and must not silently redefine the named colors. In particular, choose readable foreground contrast rather than assuming white text works on every saturated background. Per-screen color assignments, dark mode, logo and final artwork remain open.

### BibloZoo family resemblance and story icons

The owner wants the typography and general design language of [BibloZoo ios-prep](https://github.com/andydoane/biblozoo/tree/ios-prep), inspected at commit `1dadb91bec7bf2c740df19e14de6893d30a77da4`: Baloo 2 as primary interface font and Titan One for prominent display titles are the intended starting point, along with rounded cards, pill-shaped raised buttons, generous touch targets and responsive safe-area layouts. Selectively reuse patterns rather than copying the entire app; review exact font/asset notices and rights before bundling. Use BibloQuest's own palette above.

The owner has previously created story icons representing all 123 devotional stories and supplied a screenshot of the first twelve as a visual reference. Their circular, flat pictogram style, simple recognizable shapes, and bright palette already align closely with BibloQuest. Preserve this as a design reference and potential source of story identity artwork; actual icon files, usage locations, dimensions, inventory, and rights/reuse verification are separate future work. The screenshot is not an asset import, and no new treasure artwork, trail artwork or logo is approved by this decision.

## Confirmed product direction
- One new devotional section per local calendar day, per child. Wordle-like finite daily experience, no browsing ahead, no standalone arcade or unrelated games. After completion the primary available activity is the Treasure Vault. No catch-up backlog or lost progress for missed days (recommended implementation).
- Follow a sequential curriculum. Each six-day story is a quest, with a stable visible trail and one unique treasure earned at the end. Revisit completed story quizzes for personal high scores (correct and fast answers).
- Web technology plus Capacitor, iOS first with eventual other-platform distribution.
- Preserve the original reading references and explanations from the current devotionals; use the owner-selected Berean Standard Bible (BSB) for Scripture text. Review translation-specific quotations and wording with the owner; do not silently rewrite original material. See [content guide](CONTENT-GUIDE.md) and [source audit](SOURCE-AUDIT.md).

## Canonical daily flow
1. **Opening Prayer.** Invite a quick personal prayer asking God to help the child understand and apply his Word; optionally offer a pool of short Scripture-based sample prayers.
2. **Intro / Last Time.** Day 1: one-sentence introduction to the story. Days 2–6: very short fill-in-the-blank recap of the preceding reading with three choices (e.g. Goliath, Gary, Greg). Gentle correction; no score or penalty.
3. **Bible Reading.** Existing passage references rendered in verbatim BSB. Include a Look For prompt explicitly connected to a question in the Explorer Challenge (or finale quiz on day 6). Reward purposeful observation, not guessing.
4. **Explanation.** Existing devotional explanation, preserved faithfully, including original paragraph breaks and inline italic emphasis.
5. **Explorer Challenge.** WarioWare-inspired playful question interactions rather than conventional daily quiz screens. Eight curriculum formats independent of game presentations: phrase multiple choice, one-word multiple choice, true/false, matching, sequence, fill in the blank, multiple select, categorization into exactly two groups. Future microgames declare compatible formats and narrower constraints; Word Hunt is a game, not a format. Use existing questions as a source; optional standard Check Bible button opens question-level selected BSB passages from anywhere in the Bible, carrying source verse references and applicable Word Helps; provide standard supportive correction/retry in the app and a way back to Scripture. No mandatory custom hints or feedback. Recommended 2–3 short microgames, untimed. Provisional phone-friendly authoring limits live in question-limits.mjs. Scored-finale passage availability remains an open decision; no mid-finale hints by default.
6. **Today's Nugget.** One short truth to meditate on or apply. No graded response.
7. **Prayer Time.** One prompt grounded in today's reading and one from the Lord's Prayer guide. Optional journal and remembered requests, people prayed for, praises. Rotate the six petitions across quest days (proposed). No scoring prayer, no required written entry, no pressure to record sensitive confessions.
8. **Move Down the Trail.** Short forgiving tactile interaction to advance a segment, e.g. trace trail, tap footprints, stepping stones, lanterns, flags or clear leaves. Different trail layouts and interactions, stable for a quest; no precision/failure barrier. Offer tap alternative and reduced motion.
9. **Home / See You Tomorrow.** Daily completion is visible; new quest locked until next local calendar day. Treasure Vault remains primary active destination; profile switching and essential controls accessible.

The checklist is a roadmap; proposed default auto-advances activities and resumes interrupted sessions without repeating completed steps.

## Scripture reading presentation
Use small, slightly lighter superscript verse numbers with accessible contrast. Show an intentional forward gap as a separate line of spaced dots (. . . .), with space above and below. Never insert unassigned verses, including when the devotional deliberately avoids age-sensitive material. Preserve the selected spans exactly in the reading model, narration and previews; inline ellipses indicate omitted verse portions and trim only terminal comma/period/semicolon/colon in display, preserve question/exclamation marks. Multiple forward nonoverlapping portions of one verse share its superscript number. Whole-verse gap notation remains separate. See [reading contract](READING-PRESENTATION.md). The classroom Important Idea informs the final takeaway and treasure, but never expands the child's assigned readings.

## Day 6
Exactly ten questions with four answers each (one correct, three decoys) from the existing matching Eat Your Bible quiz by default; preserve prompts, answers and distractors, with only justified documented changes subject to owner review. Do not add questions or require coverage of every individual day. If a source bank is missing or invalid, flag it for owner decision. Full story quiz, proposed to replace (not add to) the normal microgames. Include a Look For-linked question. Complete nugget and prayer, travel final segment, open chest and save treasure exactly once. Completion unlocks treasure irrespective of quiz score (recommended, confirm). Quiz can be replayed from vault, recording best accuracy and high score independently. Proposed speed bonus should not punish slower readers; accessible untimed option. No global leaderboard. Standard quiz results/scoring; no mid-quiz hints directing children to earlier days. Custom feedback/hints not mandatory.

## Treasure Vault
Collection of unique biblical artifacts (e.g. David's sling, Noah's ark). Each unlocked item shows story, reference, spiritual takeaway, quiz replay and personal records. Read-only access to completed readings is proposed; no future content browsing. No shops, coins, loot boxes, duplicate collectibles or required account. Overall progress display is optional.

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
Target ages, final visual identity, exact microgame count/rotation, trail library, quiz points, untimed mode details, narration, launch library quantity, reminder behavior, prayer journal navigation/privacy, accessibility, and parent settings. No open-world mode, avatar system, social features, or cloud sync in initial scope unless explicitly authorized.

### Bible Word Helps and curriculum/asset separation
Optional tap-to-explain words or phrases in selected Scripture, with short owner-reviewed definitions; accessible keyboard/touch popup, no navigation away or additional verse text. Preserve pinned BSB verbatim. Reusable trail environments come from a shared owner-designed catalog; unassigned is valid for curriculum review. Owner supplies artwork separately; no art or environment briefs in lesson data. Private conversion notes must not appear in child-facing content.

F1h: the owner may intentionally reorder selected Bible verses for educational clarity; display actual verse numbers, distinguish sequence transitions from omissions. Editorial approval of one exact lesson precedes F2; release and artwork readiness remain separate.
