# Public development workspace

The owner changed the BibloQuest repository to public and enabled Pages, then explicitly authorized the automated Pages workspace (D036). Source and work-in-progress materials are public; this is not a production release. Do not commit secrets, personal profile/prayer data, private manuscripts or working session backups. Review remaining content/asset rights before release.

## One-time GitHub setup
1. After reviewing PR #25, open Settings > Pages in andydoane/bibloquest.
2. Under Build and deployment, select **GitHub Actions** as the source instead of Deploy from a branch.
3. Merge the PR into main. The Publish development workspace workflow runs on pushes to main and supports manual workflow_dispatch from main. If the setting was changed after merge, open Actions > Publish development workspace > Run workflow > main.
4. Check that both build and deploy jobs succeed. Open the site URL reported by deployment.

Intended links:
- https://andydoane.github.io/bibloquest/ — development landing page
- https://andydoane.github.io/bibloquest/app.html — actual child app
- https://andydoane.github.io/bibloquest/preview.html — developer preview
- https://andydoane.github.io/bibloquest/review.html — Review Studio

Every subsequent main merge builds and publishes after validation. No second repository, copying, or local server needed. PRs test the site build but never deploy. Pages settings and first publication remain owner actions. If Pages asks for approval for the github-pages environment, review the deployment and approve it.

## What is built
`npm ci` then `npm run build:site` generates a fresh directory under dist, printed by the command. The workflow uploads only that directory, not the repository root. Existing `npm run build:preview` remains a child-only export; separate-repository manual instructions are superseded. `npm run preview` (4174) and `npm run review` (4173) still work locally.

The child app and developer preview use the same validated approved OT55 projection, local assets and shared runtime. The normal child app contains no developer controls and uses real calendar days; saved Guided progress on the same origin is reused. For owner full-week testing, Play BibloQuest on the workspace front page now links directly to https://andydoane.github.io/bibloquest/app.html?testing=1 (D058 / #47, temporary during development). This explicitly opted-in actual app uses an independent persistent testing copy of saved progress and date; Settings offers Reset Test Journey, and Advance to Next Day appears only upon fully completing Days 1–5. Remove the query to return to the normal untouched journey. The Story Path catalog lists all 123 owner titles, with only OT55 playable until additional content is approved. No install/offline service worker yet. Review Studio compiles the same pinned Ajv structural schema at build time and runs the shared semantic validator, canonical Bible loader, selected-span renderer and approval logic in the browser. All 66 derived canonical book files and required manifests are included for arbitrary passage selection; no source archive, historical TSV, raw draft or approved lesson files, review backups, or editorial documents are copied into the site. Those committed materials may still be publicly accessible via the public repository. No lesson edits are uploaded to a server or GitHub. Public browser tools are not an authenticated owner approval system: the downloaded approval fingerprint is an integrity check, not proof of identity or release permission.

## Moving existing sessions
The localhost Review Studio and GitHub Pages are different browser origins; saved working sessions do not transfer automatically. Download a working session from your local Studio, then restore it using the hosted Studio's file chooser. Keep the backup. Browser storage on each device is separate; no cloud sync. Do not commit private backups to the public repository. The first hosted validation/reading request loads the canonical books; subsequent requests reuse the loaded library. No offline guarantee or service worker yet.

## Testing
Run `npm run test:site`; tests compare generated browser modules against local Node validation, readings and approval, check SHA-256 compatibility, and check the export file boundaries. This is not a real Safari browser test. After the deployment succeeds, check both pages on desktop and iPhone/iPad. Import a disposable copy of a draft, preview passages, validate, export and restore a session; compare to the local Studio. Confirm no data is sent to external services. Inspect deployment status and reload if the browser is displaying old files.
