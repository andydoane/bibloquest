# Shared Scripture library — F1c

## Pinned corpus
BibloQuest bundles the Berean Standard Bible (BSB) locally; lesson JSON stores ordered references, not duplicated verse text. The public-domain publisher text is the single shared source for the child-facing reader and future Review Studio. Neither requests Scripture from the publisher during normal use.

- Publisher: https://bereanbible.com/bsb.txt (listed at https://berean.bible/downloads.htm).
- Terms: https://berean.bible/terms.htm — public-domain dedication dated April 30, 2023; attribution appreciated, not required. The December 1, 2026 clarification also covers publisher-hosted downloads. This does not clear third-party derivative assets or legacy quotations.
- F1c reuses the exact previously pinned publisher snapshot from the owner's [Worksheet Studio repository](https://github.com/andydoane/worksheet-generator/blob/main/public/bible/bsb.txt), original Git blob `26b94b86c0a6f32b23f32de945aef5c457ac2cef`, not a newly downloaded publisher file. Printing/date of that snapshot has not been independently established; the official downloads page currently labels its current BSB as third printing. Do not claim our snapshot is independently verified as that printing.
- [Manifest](../content/scripture/bsb/manifest.json): 4,331,393 UTF-8 bytes; SHA-256 `2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96`; 66 books, 31,102 numbered rows, 16 omitted/blank numbered rows (31,086 nonblank rows).
- The exact source bytes (BOM, header, CRLF, punctuation) are stored in 18 sequential parts, split at complete line boundaries to accommodate the GitHub connector transfer limit. Concatenate in manifest order with **no inserted separator or normalization**. `.gitattributes` disables newline conversion. Each part was re-fetched from the F1c branch and compared to its corresponding original segment; all matched exactly. The original source's UTF-8 SHA-256 was independently computed and matched Worksheet Studio's pinned checksum.

## Lookup contract
The dependency-free shared module [src/scripture/bsb.mjs](../src/scripture/bsb.mjs) exports BOOKS (USFM identifiers), parseBsbText, resolveSpans, selectExcerpt, and loadBsbLibrary. It accepts the ordered verse spans in the lesson schema and returns span-level references and individual records including book, chapter, verse, text, omitted, isExcerpt. A cross-chapter reading is multiple chapter-local spans, as specified in the schema. Gaps and repetitions are preserved. A blank numbered row is an explicit omitted record, not an invitation to invent or substitute text. A nonexistent verse, malformed/reversed span, partial verse with missing/ambiguous/reversed anchors, or unavailable part fails explicitly. Review Studio must surface omitted rows and unresolved references for editorial review. No automatic replacement of source references.

The parser enforces this snapshot's expected counts and known book names; integrity verification separately checks exact reconstructed bytes. The lookup module is platform-neutral; a caller provides a bundled-asset reader. The future web/native build must copy the manifest and all parts, load local assets only, and verify the pinned bytes before bundling. No fetch from the publisher in the runtime. The current plain-text source does not encode reliable paragraph/poetry formatting; preserve verse punctuation and add a richer publisher USJ/USFM representation only in a dedicated, text-equivalence-checked change. Do not invent formatting. F1c.2 adds the [selected-span reading model and renderer](READING-PRESENTATION.md), using current TSV; no child screen or asset packaging exists yet. F1c.3 inspected the owner-supplied USJ ZIP and added candidate parsing/comparison tooling; exact full per-verse report and candidate repository data remain pending a local owner step. See [USJ audit](BSB-USJ-AUDIT.md). TSV remains authoritative.

## Run in the local clone
Requires Node.js with built-in test runner (Node 22 recommended); no npm install needed.

```sh
node scripts/verify-bsb.mjs
node --test tests/bsb.test.mjs tests/reading.test.mjs
```

The first command verifies raw byte length and SHA-256, parses the corpus and resolves sentinel verses. The second exercises completeness, exact text, discontinuous/cross-chapter/cross-book/repeated spans, explicit omissions, excerpt validation, corrupt or truncated input and part loading. Later CI should run these commands before curriculum validation and builds. Do not regenerate or repin source text silently; future updates require source provenance, diff, verification and owner review.

F1c verification evidence: source SHA-256 computed in-session; all 18 stored parts re-fetched and matched; actual shared module and all six checked-in test bodies executed against the matching source corpus in an in-session JavaScript harness (6 passed). Standard Node commands, CI, browser/iOS packaging and richer-format comparison **not run** here.
