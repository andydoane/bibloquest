# BibloQuest — living project handoff

> Read this first after AGENTS.md. This is the current snapshot, not an append-only journal. Update it in every PR; historical changes live in PRs and Git history.

## CURRENT — F1a source audit (2026-12-06 US Eastern)
- Foundation [PR #1](https://github.com/andydoane/bibloquest/pull/1) verified merged (merge commit 2d926495e1a5ef69494ddfadce3d2977a42e035e). No open PRs at inspection before F1a. Private repo, stable main.
- This documentation-only candidate on docs/f1a-source-audit records [source audit](SOURCE-AUDIT.md), updates canonical content/design references and decision log, and defines F1 packet sequence. Owner review/merge required.
- Owner selected BSB; official terms verified public-domain dedication April 30, 2023. Exact official dataset edition/hash and migration/QA not yet performed. Non-BSB quotations and other third-party assets not cleared by this decision.
- Verified catalog 79 OT + 44 NT = 123 listed studies; 738 days projected, four representative pages reviewed. OT 20/21 apparent shared link needs verification. Quiz registry parsed: 119 unique IDs; nt29–31 present but unlisted; ot34 expected file 404. Six banks/60 questions passed limited answer-index check; 116 listed banks unverified individually. Prayer source: 36 petition prompts plus instruction. BibloZoo README/package reviewed for reuse candidates only.
- No runtime code, dependencies, actual dataset import, CI, native/device tests or complete editorial review. No changes to source repositories or distribution authorization.
- Product decisions and proposed architecture remain in [design bible](DESIGN-BIBLE.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [content guide](CONTENT-GUIDE.md), [decision log](DECISION-LOG.md), [testing](TESTING.md).

## Next authorized step
Owner reviews F1a and merges if accepted; then fetch/pull main in GitHub Desktop. Next proposed packet F1b: versioned quest schema and validation contract, using source exceptions documented in audit. Confirm authoritative manuscript availability and prototype selection (David and Goliath recommended, not confirmed) before F1c. No bulk import or application initialization yet.

## Open decisions / blockers
- Obtain/pin official BSB dataset; confirm verse-reference mapping and review all embedded legacy translation quotations and wording. Other asset rights remain open.
- Verify full study/day and bank inventory, resolve OT 21 link anomaly and OT 34 quiz source or replacement; verify owner manuscripts vs website. Decide content launch quantity.
- Confirm audience, art style, quiz timing/points, prayer privacy/backups, stack/minimum OS, Kids category, name clearance and distribution strategy.
- Full reusable BibloZoo module audit remains pending. Release NOT STARTED.

## Session restart
In a fresh chat: provide repository URL and ask agent to read AGENTS.md and this file on latest main, inspect open PRs, then resume the next authorized task.
