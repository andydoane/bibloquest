# Public work-in-progress device preview

Owner requested a public page to test on real phones/tablets, not public source repository visibility or app release. Keep bibloquest private. **Anyone can download the published preview's projected approved OT55 content and assets.** Review rights and content before publishing; noindex is not access control. Never publish the main branch or the full repository. No private notes, source drafts, Review Studio, raw approved export, full Bible corpus, or development documentation in the build.

## Build the static files
From the private repository after merging the PR:
```
npm ci
npm run build:preview
```
The command validates the exact approved lesson and all art hashes, then prints a new folder under dist/bibloquest-preview-XXXXXX. It contains index.html, api/preview.json (child-facing projection only), src (browser modules and styles only), public (preview assets/fonts and OFL), .nojekyll. No server required. It uses relative URLs for GitHub project pages and defaults to actual Window dimensions. No publishing happens automatically.

## Publish manually with GitHub Desktop
1. Create a **separate public repository** named bibloquest-preview on your GitHub account (initialize with a README if desired). Clone it with GitHub Desktop.
2. Copy the **contents** of the newly generated dist/bibloquest-preview-XXXXXX folder into that repository's root. Include .nojekyll, index.html, api, src, public; do not copy the private repository or dist parent. Check the GitHub Desktop change list before committing. No raw curriculum or private files should be there.
3. Commit and push. On that public repository's GitHub Settings > Pages, select Deploy from a branch, main, /(root), Save. Once Pages reports deployment, the intended address is https://andydoane.github.io/bibloquest-preview/ (assuming repository name and account as above).
4. Open the published URL in Safari on iPhone/iPad. Choose Window and hide tools to use the real display size. Tools remain available for jumping between screens/days. To update, regenerate static files and copy them into the public preview repository, removing obsolete generated files only after checking the change list; commit and push.
5. To stop hosting, disable Pages in its settings. This does not erase copies or public repository history; do not publish sensitive files in the first place.

GitHub Pages is free for public repositories; a private source repository can also use Pages on eligible paid GitHub plans via a restricted build workflow, but this manual separate-repo approach needs no paid plan or production deployment workflow. See https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site . The local loopback preview and Review Studio remain private and unchanged in access policy. No new hosting, repo or publication has been created by this PR.
