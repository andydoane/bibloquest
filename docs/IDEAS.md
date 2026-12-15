# BibloQuest — future ideas

A living collection of owner suggestions and potential enhancements to revisit after the core experience works. These are not committed features, roadmap deadlines or implementation authorization. Promote a chosen idea into the design bible/decision log and a scoped PR only after owner approval.

## I001 — Hidden reading gems

**Status:** Owner idea, December 12, 2026; proposed, not implemented.

### Owner's concept
A randomly chosen word in the Bible reading gently moves in place (for example, its letters rise and fall in succession like a sine wave passing through them). The effect happens approximately every ten seconds. Tapping the word produces a colored gem. There are two discoverable gems per devotional day: one in the Bible reading and one in the explanation. Collected gems are shown on that story's title screen each day and in its Treasure Vault detail page. This is a small reward for attentive reading rather than skipping the text. A six-day story therefore offers up to twelve gems.

### Owner-specified frame composition (December 13, 2026)
- Reusable wooden frame height = story image height × 1.34.
- Each individual gem height = story image height × 0.127.
- Overlay gems in twelve settings around the wooden frame. Store normalized center coordinates relative to the actual frame image; calibrate coordinates against the final artwork in a later preview tool. Preserve aspect ratios, center frame and story art; do not bake gems into the story art.
- Frame artwork, empty settings and individual gem assets are future work; the existing 1.14× white story-image frame remains in the initial visual prototype. No gem collection implementation in F2a.

### Suggested design safeguards (recommendations, not settled decisions)
- Keep it optional: gems never gate completing a reading, a day, a quiz, a trail or the main story treasure. No score loss for missed gems, no timer children must wait out, no artificial reading delay or forced repeat.
- Animate the visible word subtly, without changing the Scripture wording, verse selection, text flow, italics, Word Help anchor offsets or accessible spoken text. Avoid choosing existing Word Help anchors or punctuation-only tokens; the Word Help action remains unambiguous. Prefer words already visible in the reading area. Pause effects during scrolling, backgrounding, or an open popup.
- Make discovery forgiving: once a word has been revealed, it should remain discoverable rather than depend on rapid tapping. Offer an equivalent nonmoving cue for reduced motion and other accessible input. Use the canonical palette for gem colors and a brief, non-disruptive celebration.
- Proposed persistence: one award per profile/story/day/reading-or-explanation slot, idempotent on refresh, reopen or replay. Store separately from quiz scores, completion, and the unique main artifact. Preview mode uses isolated test state. No change to curriculum text/schema needed merely to represent a transient visual effect.
- Use the owner-proposed twelve-slot wooden frame on the story title screen and corresponding Vault detail; exact coordinates, color variety, visual assets and collection state remain open.

### Questions for later prototyping
Should a missed gem be discoverable on revisiting completed content? Should the word stay fixed for a reading session or change at each cue? Should the first cue be earlier than ten seconds? What should a child with reduced motion or a screen reader experience? Does the feature encourage thoughtful reading without encouraging scanning solely for rewards? No claim that it measures comprehension. Test the interaction with actual lesson text and owner feedback before making it part of the child experience.

### Timing
Revisit after a complete playable OT55 vertical slice and stable reading renderer, persistence, and preview navigation. Do not delay F1i/F2 for this idea.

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
