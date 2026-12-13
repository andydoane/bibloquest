# BibloQuest — future ideas

A living collection of owner suggestions and potential enhancements to revisit after the core experience works. These are not committed features, roadmap deadlines or implementation authorization. Promote a chosen idea into the design bible/decision log and a scoped PR only after owner approval.

## I001 — Hidden reading gems

**Status:** Owner idea, December 12, 2026; proposed, not implemented.

### Owner's concept
A randomly chosen word in the Bible reading gently moves in place (for example, its letters rise and fall in succession like a sine wave passing through them). The effect happens approximately every ten seconds. Tapping the word produces a colored gem. There are two discoverable gems per devotional day: one in the Bible reading and one in the explanation. Collected gems are shown on that story's title screen each day and in its Treasure Vault detail page. This is a small reward for attentive reading rather than skipping the text. A six-day story therefore offers up to twelve gems.

### Suggested design safeguards (recommendations, not settled decisions)
- Keep it optional: gems never gate completing a reading, a day, a quiz, a trail or the main story treasure. No score loss for missed gems, no timer children must wait out, no artificial reading delay or forced repeat.
- Animate the visible word subtly, without changing the Scripture wording, verse selection, text flow, italics, Word Help anchor offsets or accessible spoken text. Avoid choosing existing Word Help anchors or punctuation-only tokens; the Word Help action remains unambiguous. Prefer words already visible in the reading area. Pause effects during scrolling, backgrounding, or an open popup.
- Make discovery forgiving: once a word has been revealed, it should remain discoverable rather than depend on rapid tapping. Offer an equivalent nonmoving cue for reduced motion and other accessible input. Use the canonical palette for gem colors and a brief, non-disruptive celebration.
- Proposed persistence: one award per profile/story/day/reading-or-explanation slot, idempotent on refresh, reopen or replay. Store separately from quiz scores, completion, and the unique main artifact. Preview mode uses isolated test state. No change to curriculum text/schema needed merely to represent a transient visual effect.
- Consider a compact pair of gem indicators per day on the story title screen and corresponding summary in the Vault; exact placement, color variety, visual asset and collection state remain open.

### Questions for later prototyping
Should a missed gem be discoverable on revisiting completed content? Should the word stay fixed for a reading session or change at each cue? Should the first cue be earlier than ten seconds? What should a child with reduced motion or a screen reader experience? Does the feature encourage thoughtful reading without encouraging scanning solely for rewards? No claim that it measures comprehension. Test the interaction with actual lesson text and owner feedback before making it part of the child experience.

### Timing
Revisit after a complete playable OT55 vertical slice and stable reading renderer, persistence, and preview navigation. Do not delay F1i/F2 for this idea.
