# Development roadmap

Use scoped, owner-reviewed PRs and evidence-based phase gates; no date promises. Content production, artwork and licensing may proceed in parallel after schema stabilization.

| Phase | Deliverable / exit gate |
|---|---|
| F0 Foundations | Owner accepts documentation, architecture direction and prototype scope. |
| F1 Content model | Audit source library, verify Scripture rights or use licensed placeholders, define schema/validator, prepare one complete six-day quest with editorial approval. |
| F2 Vertical slice | One quest end-to-end in browser: daily checklist, resume, recap, reading, explanation, 2–3 microgame presentations, nugget, prayer, two trail interactions, finale, unlock, vault and replay. Developer-only clock controls. |
| F3 Native foundation | Capacitor integrated early; same shared codebase, iPhone/iPad real-device smoke, offline assets, safe areas, audio lifecycle and persistent state tested. |
| F4 Core systems | Multi-profile state, one-day gating, robust persistence and migrations, optional prayer records, settings, accessible reading, backup and recovery. |
| F5 Launch experience | Reusable microgames and trail variants, quiz scoring, consistent art/sound and unique treasure assets; complete launch feature acceptance. |
| F6 Curriculum | Import in reviewed batches. Validate content, answers, Look For linkage, artwork, references, rights and theological accuracy. Confirm launch quantity and reliable expansion plan. |
| F7 Alpha/beta | Owner device checks, family alpha then TestFlight as authorized, at least two full quests of real use; fix defects. |
| F8 Release preparation | Name/rights review, privacy policy, age rating/Kids category choice, parent gates, accessibility, offline, exact SDK requirements, signing, screenshots, App Store review notes, release candidate. |
| F9 Launch | Owner approves submission and release; monitor feedback and stabilize. Expand to Android/PWA after platform-specific checks. |

## F1 development packets
- F1a: source audit and translation decision ([findings](SOURCE-AUDIT.md)); catalog-level audit merged in PR #2, full import remains pending.
- F1b: [versioned lesson schema](LESSON-SCHEMA.md), complete synthetic example, [dedicated conversion chat instructions](LESSON-CONVERSION.md) and validation contract. Candidate for owner review; no real curriculum imported.
- F1c: one complete six-day prototype curriculum; confirm story with owner first.
- F1d: executable validation and import checks.
- F1e: owner editorial acceptance before interface implementation.

## First prototype scope (proposed)
David and Goliath: six original readings/explanations, recap/intro, Look For prompts, a few reusable question presentations, nuggets, opening/closing prayer prompts, two simple trail actions, one full quiz and David's Sling. Use official BSB text once the edition is pinned; flag other rights issues and legacy quotations. Do not generate the whole library or final art before prototype acceptance.

## Initial launch scope
One daily quest, profiles, offline reading, microgames, trail, prayer prompts/optional records, finale, vault and replay. Launch quantity open (25 quests was a suggestion, not a commitment); no public promise of full curriculum until audited. No cloud accounts, shops, arcade, arbitrary story navigation, avatar system or global rankings.

## Release holds
No paid enrollment solely for early local development if not needed. Verify current Apple requirements and permissions at release time. No App Store upload, public deployment or release without owner authorization.
