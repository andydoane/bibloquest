# BibloQuest

A daily Bible devotional adventure for children. Explore Scripture, develop lifelong devotional habits, and discover biblical treasures. An Eat Your Bible app.

**Status:** approved playable OT55, local/hosted Review Studio, complete six-day journey, finale, trail, treasure, replay and reading gems. F2e candidate adds the normal child app entry and 123-story catalog; PWA/offline, profiles, additional playable stories and native app remain future work.

One new devotional per day, six days per quest, interactive Bible review, prayer, and a collectible biblical treasure after a cumulative quiz. Companion to [BibloZoo](https://github.com/andydoane/biblozoo). Planned web + Capacitor architecture, iOS first.

## Start here
- [AGENTS.md](AGENTS.md): standing agent instructions and owner-reviewed workflow.
- [Living project handoff](docs/PROJECT-HANDOFF.md): current state, blockers and next steps.
- [Design bible](docs/DESIGN-BIBLE.md): product and educational design.
- [Roadmap](docs/ROADMAP.md): phased delivery and release gates.
- [Architecture](docs/ARCHITECTURE.md): technical plan.
- [Content guide](docs/CONTENT-GUIDE.md): devotional conversion and review.
- [Lesson schema](docs/LESSON-SCHEMA.md): versioned lesson JSON contract and validation rules.
- [Dedicated lesson conversion chat](docs/LESSON-CONVERSION.md): copyable prompt, conversion workflow and editorial review checklist.
- [Scripture library](docs/SCRIPTURE-LIBRARY.md): pinned BSB corpus, shared lookup and local verification commands.
- [BSB USJ candidate audit](docs/BSB-USJ-AUDIT.md): full comparison, source provenance and USJ selection.
- [Reading presentation](docs/READING-PRESENTATION.md): structured selected verse display, gap markers and accessibility.
- [Review Studio](docs/REVIEW-STUDIO.md): local editorial tool and planned approval workflow.
- [Source audit](docs/SOURCE-AUDIT.md): F1a catalog, quiz/prayer inventory, BSB rights and remaining checks.
- [Decision log](docs/DECISION-LOG.md): confirmed and proposed decisions.
- [Testing](docs/TESTING.md): verification policy and first GitHub Actions workflow.

## Development and rights
Public development repository (owner-authorized work-in-progress workspace). Use focused branches and owner-reviewed PRs against main; update the handoff in every PR. No open-source license is granted by this repository. Original project and devotional materials remain subject to their rights holders' permissions. Third-party Scripture, artwork, audio and dependencies retain their own terms; verify distribution rights before bundling or publishing. No public deployment or release without owner authorization.

Curriculum checks (Node 22): `npm ci --ignore-scripts`, `npm run validate:curriculum`, `npm run test:curriculum`. See [testing](docs/TESTING.md).

## Start the local Review Studio

From the repository root with Node 22 installed:

```sh
npm ci --ignore-scripts
npm run review
```

Open http://127.0.0.1:4173/review.html in your browser. Import `content/lessons/ot55.json` with embedded notes. For older sessions, use Older sessions and optional files → Bring editorial notes from updated lesson JSON to keep edits. Stop the server with Ctrl+C. Use the same address to resume your saved workspace. No public server or direct repository writes. See [Review Studio](docs/REVIEW-STUDIO.md) for backup and acceptance steps.

The Studio is also available in the owner-authorized Pages workspace; local and hosted sessions are separate. Do not publish private session backups. See [Review Studio](docs/REVIEW-STUDIO.md).

## Child app and developer preview

After `npm ci`, run `npm run preview` and open `http://127.0.0.1:4174/app.html` for the normal child app, or `http://127.0.0.1:4174/preview.html` for developer testing. Select phone/iPad/window and screen/day/progress in developer controls. The app uses the same approved OT55, local art, Nunito and saved Guided Journey progress, with real date gates and no developer controls on the normal URL. For full-week QA, open `app.html?testing=1` (same origin), use Settings → Reset Test Journey and Advance to Next Day after completing a day. This separate persistent testing copy initially imports valid normal progress and never alters the normal journey. All 123 titles are browseable, unavailable stories are Coming Soon. `npm run test:preview` runs full approved validation and preview regressions; `node scripts/verify-prototype-assets.mjs` checks artwork. Review Studio remains `npm run review` on port 4173. No native package yet.

The owner-authorized public development workspace uses GitHub Actions Pages publishing on main. `npm run build:site` exports the landing page, child app, developer preview and browser Review Studio. See [PUBLIC-PREVIEW.md](docs/PUBLIC-PREVIEW.md) for one-time settings and session migration. Local preview and Studio remain supported.

The development workspace offers Play BibloQuest (temporary QA app at app.html?testing=1; remove the query for normal calendar-based play), Guided Journey (saved developer access), Visual Preview and Review Studio. Guided journey test clock mode is temporary and cannot alter saved progress. In the developer tools choose Guided journey (test clock), select Start test on day (1–6), then Start selected day to play the entire selected day without replaying preceding days. Daily challenges, the day-six finale, Footsteps and treasure discovery are playable; Vault replay/records and reading gems are playable. No offline/install or cross-device sync yet; use one tab per browser. See TESTING.md for acceptance.
