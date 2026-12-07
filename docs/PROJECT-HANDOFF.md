# BibloQuest — living project handoff

> Read this first after AGENTS.md. This is the current snapshot, not an append-only journal. Update it in every PR; historical changes live in PRs and Git history.

## CURRENT — Project foundation (2026-12-06)
- Owner created and cloned private repository andydoane/bibloquest. Repository metadata and initial README verified; default branch main.
- This documentation-only foundation is proposed on docs/project-foundations. Owner review and merge remain required. No application code, dependencies, Capacitor configuration, tests, art or imported curriculum exist in this foundation.
- Product: sequential children's daily devotional adventure, one new day per local calendar day, six days per quest, daily microgames, interactive trail, final story quiz and unique collectible treasure. Completed stories accessible through Treasure Vault. Web + Capacitor, iOS first with future cross-platform distribution.
- Reference: [design bible](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content guide](CONTENT-GUIDE.md), [decision log](DECISION-LOG.md), [testing](TESTING.md).
- Validation: initial repository and BibloZoo ios-prep handoff inspected. Documentation only; no runtime tests, CI, native builds, content audit or device tests performed. Do not imply these have passed.
- Release status: NOT STARTED. No distribution or public deployment authorized.

## Next authorized step
Owner reviews this foundation PR, merges if accepted, then fetches/pulls main in GitHub Desktop. After that, confirm the first prototype scope and review reusable BibloZoo modules before initializing the web/Capacitor project. Start with one six-day quest; David and Goliath is a proposed prototype, not yet owner-confirmed.

## Open decisions / blockers
- Scripture translation permissions and attribution for offline/mobile redistribution; verify before including full Bible text in distributed builds.
- Audit actual Bite by Bite study count, daily format, source manuscripts and quiz inventory. Earlier planning assumes 123 quests; not a verified inventory.
- Finalize audience age range, visual style, initial launch content quantity, quiz length/timing/scoring, privacy/backups for prayer data, minimum OS and stack details.
- Confirm name availability, licensing, Kids category and distribution strategy before release; private development remains default.
- No code audit of reusable BibloZoo modules completed.

## Session restart
In a fresh chat: provide repository URL and ask the agent to read AGENTS.md and this file on the latest main, inspect open PRs, then resume the next authorized task. Do not rely on earlier chat history.
