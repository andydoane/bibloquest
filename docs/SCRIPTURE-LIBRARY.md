# Shared Scripture library — structured BSB

## Canonical selection (PR #7)
[active.json](../content/scripture/active.json) selects the owner's official BSB USJ 3.0 snapshot, SHA-256 `f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f` (owner acceptance at merge). Original [publisher ZIP](../content/scripture/usj-candidate/source.zip), [generation manifest](../content/scripture/usj-candidate/manifest.json), 66 derived book JSON files and [comparison](../content/scripture/usj-candidate/comparison.json) are pinned in Git. Publisher: https://bereanbible.com/bsb_usj.zip via https://berean.bible/downloads.htm; exact printing/date not independently identified. Public-domain terms: https://berean.bible/terms.htm (dedication April 30, 2023). Credit BSB, separately verify other assets.

31,086 nonblank verses plus 16 explicitly omitted-number records, 66 books. Full comparison: 29,493 exact, 197 whitespace-only, 1,250 em-dash spacing, 146 other differences; 145 of those match on a letters-only diagnostic ignoring case/punctuation/symbols/whitespace. HAB 3:19 musical instruction is unnumbered metadata in USJ, retained in archive, excluded from numbered verse. No missing/added keys; all 16 omissions match. See [audit](BSB-USJ-AUDIT.md). Preserve USJ punctuation and do not mix editions or silently correct source. Original worksheet TSV remains an audit baseline, never a runtime fallback.

## Lookup and reading
Use `loadCanonicalBsbLibrary(readAsset)` from [structured.mjs](../src/scripture/structured.mjs); reader takes relative paths from content/scripture/, returns same getVerse(book,chapter,verse) index interface. `resolveSpans` in [bsb.mjs](../src/scripture/bsb.mjs) resolves ordered spans with exact excerpt anchors, fails on unresolved references and clips formatted runs so unselected text cannot survive. `buildReading` / `renderReading` in [reading.mjs](../src/scripture/reading.mjs) render publisher paragraph and poetry lines with superscript verse numbers and standalone gaps; headings/footnotes excluded, numbered Psalm titles retained. Read [presentation](READING-PRESENTATION.md). Runtime uses no publisher requests. No actual child screen or native packaging yet. Future build packages active.json, generation manifest and 66 derived books, excludes original ZIP, TSV, comparison and private review materials. No second runtime source.

## Verification (Node 22; no npm install)
```sh
node scripts/verify-bsb.mjs
node scripts/audit-bsb-usj.mjs content/scripture/usj-candidate/source.zip --verify
node --test tests/bsb.test.mjs tests/reading.test.mjs tests/usj.test.mjs tests/structured.test.mjs
```
First verifies historical TSV (4,331,393 bytes, SHA-256 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96). Second regenerates from committed source ZIP, validates all derived hashes/manifest/comparison without changing files. Windows uses tar.exe; macOS/Linux uses unzip. Third runs 22 tests. GitHub Actions repeats on Linux and Windows. Confirm exact-head checks before merge; no browser/device claim. Future data updates require explicit owner decision, provenance, diff, revalidation and new pinned identity.
