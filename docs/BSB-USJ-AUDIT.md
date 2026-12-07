# BSB USJ candidate audit — F1c.3

## Source and inspection (2026-12-07)
Owner provided unchanged ZIP named bsb_usj (1).zip, obtained from the official publisher download page. Source URL: https://bereanbible.com/bsb_usj.zip (https://berean.bible/downloads.htm lists current third printing; no independent printing identification in archive).
- Archive bytes: 2,272,559; SHA-256 f7b2cb30d4cc527532252a2b527eb41de57487d37d4d00a737c9226879e2621f.
- 66 root-level .usj files named by canonical USFM book codes; 19,945,426 total uncompressed bytes; USJ 3.0. All parsed by actual Node 22 candidate importer.
- 31,086 nonblank numbered verse milestones, 1,189 chapters, no bridges or duplicate milestones in parsed corpus. Per-book nonblank counts match pinned TSV; the 16 numbered gaps match the TSV's 16 blank rows exactly: MAT 17:21, 18:11, 23:14; MRK 7:16, 9:44, 9:46, 11:26, 15:28; LUK 17:36, 23:17; JHN 5:4; ACT 8:37, 15:34, 24:7, 28:29; ROM 16:24.
- Body paragraph markers p, q1, q2, qr, li1, li2, lf, pc, d; blank b; inline add and wj; note f. Archive contains 24,112 q1/q2 poetry paragraphs and 4,854 footnotes. Numbered Psalm titles (d) are part of Scripture and must be retained, including continuation lines within the same verse. Unnumbered d (e.g. Psalms 1–41) and h, toc1–3, mt1, s1–2, r, ms, qa are metadata excluded from the child reading. Footnotes and references are not verse text.
- A separate Python inspection flattened each verse by joining nonempty paragraph fragments with spaces, normalized whitespace, and hashed ordered chapter:verse + text lines per book (first 96 bits of SHA-256). A connector-side SHA-256 check on the exact original TSV blob (verified full pinned hash) compared equivalent nonblank records. Ruth and 3 John (99 verses total) matched; other 64 books had different fingerprints. Example: GEN 1:5 TSV has morning—the first day; USJ has morning — the first day. These differences may include punctuation, whitespace around punctuation, or wording. Do not infer number or significance of changed verses from book fingerprint mismatches. Full per-verse report pending.

## Candidate tooling
`src/scripture/usj.mjs` parses actual known publisher markers, retains selected verse text and ordered paragraph segments with style runs and blank-before flags, excludes headings and notes, fails on unsupported body nodes and invalid milestones. Trim layout whitespace at fragment edges only; join fragments with a space for lookup text. Original ZIP preserved separately for exact source provenance. This is a candidate parser, not active child reading integration. `scripts/audit-bsb-usj.mjs` validates exact archive SHA, whitelist of members, file/verse totals; can compare all verse keys and text against the verified local TSV and generate candidate data + detailed report. It does not alter TSV, runtime lookup, or official manifest.
 
Verification: Node v22.16.0 `node scripts/audit-bsb-usj.mjs "/mnt/data/bsb_usj (1).zip" --inspect` PASS (all 66 books); `node --test tests/usj.test.mjs` PASS 4/4 (numbered titles, poetry, inline styles, notes exclusion, shared paragraph verse separation, error cases, comparison categories). Git blob hashes for all three files match locally executed copies. Full direct TSV comparison and --write not executed because ZIP is available in sandbox but private repository corpus accessible only through separate connector; not yet committed source ZIP or generated corpus. No browser/device/CI tests, no structured reader activation. Existing reading gap behavior remains unchanged.

## PR #7 — completed comparison and proposed canonical source

Owner ran --write on Windows via Git Bash after PR #6 merged, committed and pushed all 69 generated files to feat/f1c3-usj-data. No need to repeat import. The actual comparison.json (blob 767c18a29515ecd77aa2bf86ada18ead89d5ca56) was fetched and parsed in full:

| Classification | Count |
|---|---:|
| Exact text | 29,493 |
| Whitespace only | 197 |
| Em-dash spacing only | 1,250 |
| Other differences | 146 |
| Matched omitted keys | 16 |
| Missing nonblank keys / added keys | 0 / 0 |

For all 146 other differences, a second diagnostic removed Unicode punctuation, symbols and whitespace and lowercased both texts (comparison only; never a text transformation). 145 then matched; one did not. This is not a word-by-word theological equivalence proof. HAB 3:19's TSV ends with "For the choirmaster. With stringed instruments." The uploaded USJ places it in an unnumbered d paragraph after verse 19, verified directly in HAB.usj; the numbered verse is unchanged in letters. Preserve it in original archive, exclude it from numbered reading under our metadata policy. Review this explicit decision at merge. Other differences include repeated quotation marks and punctuation spacing; preserve USJ source punctuation, no silent repairs. No "other" differences in 1 Samuel 17. Exact printing/date still not independently identified. No hybrid text.

The canonical selection on this PR branch is content/scripture/active.json pointing to the pinned USJ-derived books. Owner acceptance/merge adopts this selection. Retain original ZIP, generation manifest, comparison report and historical TSV for audit only; future child app packages active manifest, derived book files and the USJ manifest, not raw ZIP, TSV or comparison report. The generated directory retains its historical usj-candidate name and immutable generated manifest; active.json determines authority, not the directory name.

New --verify regenerates and compares all 66 book SHA-256 hashes, manifest, report, source archive and old TSV hash without writing files. Windows uses bundled tar.exe (bsdtar ZIP support); macOS/Linux uses unzip. No npm dependencies. GitHub Actions matrix Linux/Windows runs verify-bsb.mjs, USJ --verify and all 22 tests. See [Scripture library](SCRIPTURE-LIBRARY.md) for commands. The first CI run must pass before merge; if workflow not scheduled, check repository Settings > Actions > General. Actual Windows execution of the updated script and full CI not yet verified when this PR was authored.

Targeted in-session regression: actual GEN, PSA, HAB, 1SA, MAT derived rows (5,928) fetched; four checked-in structured display/excerpt test bodies executed with actual module code, direct record index and DOM double (4/4). Full canonical loader, standard Node suite, complete --verify, browser/device not executed in this session; CI is the full-clone gate.
