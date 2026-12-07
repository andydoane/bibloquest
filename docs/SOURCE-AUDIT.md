# F1a — Source material audit

Audit date: 2026-12-06 (US Eastern). Scope: catalog-level inventory, representative devotional pages, quiz registry and targeted JSON checks, prayer guide source, BSB rights and initial reuse assessment. This is not a full manuscript import, bank-by-bank theological review, or technical code audit.

## Devotional catalog

Source: [Eat Your Bible devotional index](https://www.eatyourbible.com/devotionals).

| Collection | Source IDs | Listed studies |
|---|---|---:|
| Old Testament | OT 01–79 | 79 |
| New Testament | NT 01–44 | 44 |
| Total | | 123 |

Use source IDs (proposed normalized keys ot01…ot79 and nt01…nt44), not titles or inferred Bible-book order, as stable identity. Preserve source order. 738 days remains the projected total (123 × 6); individual six-day completeness has not been checked for every study. The index has an apparent link anomaly: OT 20 and OT 21 share the same retrieved link target; verify OT 21 independently against the authoritative manuscript before importing. Google Sites markup can be irregular; do not scrape by assuming every page has identical formatting. Obtain original editable manuscripts from the owner if available.

### Representative page findings

- [OT 01 God Creates the World](https://www.eatyourbible.com/devotionals/dev-OT01): six days, reading references, original commentary, questions and memory verse. Day 6 is Colossians rather than Genesis; source label for Day 1 says NIrV but wording appears ESV-like. This illustrates why neither copied verse text nor translation labels should be treated as authoritative. Day 2 includes a written numerical exercise, not just comprehension.
- [OT 20 Joseph and his Brothers](https://www.eatyourbible.com/devotionals/ot-20-joseph-and-his-brothers): six days; Day 2 asks for a drawing of a dream. Convert such activities thoughtfully, not mechanically into two multiple-choice questions.
- [OT 55 David and Goliath](https://www.eatyourbible.com/devotionals/ot-55-david-and-goliath): six days, each with two questions, weekly memory verse Psalm 118:6 (ESV), NIrV passage text. Day 6 includes gospel connection to Jesus the Good Shepherd. Suitable proposed prototype, pending owner confirmation.
- [NT 31 Jesus is Crucified](https://www.eatyourbible.com/devotionals/nt-31-jesus-is-crucified): six-day structure, multiple books, selected verses and omissions; important theological applications. Avoid flattening poetry or inserting omitted verses.

### OT 55 prototype source map (references only)

| Day | Source reading | Content focus |
|---|---|---|
| 1 | 1 Samuel 17:1–11, 16 | Goliath's challenge and Israel's fear |
| 2 | 1 Samuel 17:12–20 | David brings supplies and checks on his brothers |
| 3 | 1 Samuel 17:22–28 | David hears the challenge; Saul's promised reward and Eliab |
| 4 | 1 Samuel 17:31–40 | David trusts God's rescue; removes Saul's armor |
| 5 | 1 Samuel 17:41–47 | David's confidence in the Lord, not weapons |
| 6 | 1 Samuel 17:48–50, 52–53 | Victory; explanation connects to Jesus' saving work |

The schema must allow multiple ordered verse spans (including gaps, repeats across days and cross-book readings), partial verse references, paragraph/poetry structure, optional memory verse metadata, variable question/activity counts, and commentary quotations with provenance. Do not add omitted verses or silently revise the author’s explanations. A Look For answer must be supported by the actual assigned BSB reading, including on Day 6. For example Day 4 confidence is grounded in 17:37.

## Translation and rights

Owner selected the Berean Standard Bible (BSB) on 2026-12-06. Official [terms](https://berean.bible/terms.htm) and [licensing page](https://berean.bible/licensing.htm), checked during audit, state that the Berean text was dedicated to the public domain April 30, 2023, and licensing is not required. All uses are permitted; attribution is appreciated rather than required. The publisher requests that derivatives differing from the official text not use the Berean name. [Official downloads](https://berean.bible/downloads.htm) offer the current BSB, identified as updated to the third printing, in machine-readable text, USFM, USJ, USX and other formats.

Recommended import: obtain an official machine-readable edition, record exact edition/date/source URL/checksum and preserve verbatim verse text with stable book/chapter/verse keys. Generate readings from source reference spans, not copied NIrV or ESV verse text. Include BSB credit and link in About/credits (optional attribution, not a condition). No dataset downloaded or checksummed in F1a. Verify any separately sourced narration/audio/art and other third-party assets individually; BSB text dedication does not establish their rights. Keep proprietary curriculum private and do not publish legacy translation quotations without appropriate rights.

Audit commentary, questions, recap, prayer, nugget, quiz and memory verse metadata against BSB, especially translation-specific words, proper names, units, pronouns, terminology, verse numbering, quoted phrases and theological explanations. Mark direct quotations and review necessary changes with owner; retain source originals and a change log. Examples: OT 55 Day 1 stature/units, Day 2 food quantities, Day 6 Good Shepherd quotation; OT 20 sale price units and garment wording; OT 01 Day 1 source-label mismatch. BSB vocabulary may be harder for young readers than NIrV; use separate kid-friendly explanations or optional definitions, never edit BSB text while labeling it BSB. Do not claim every original passage or embedded quote is cleared simply by choosing BSB.

## Existing quiz bank

Source: [quiz runtime](https://github.com/andydoane/eatyourbible/blob/main/pwa/quiz/index.html), [quiz registry](https://github.com/andydoane/eatyourbible/blob/main/pwa/quiz/quiz_data/quiz_list.json) (blob 6d8a624643953f93a803fd44ea6ca756b15c3efe). Registry JSON parsed; 119 distinct IDs: 78 OT, 41 NT. Compared against expected 123 normalized IDs; missing menu entries are ot34, nt29, nt30 and nt31.

| ID | Registry | Direct bank check |
|---|---|---|
| ot01 | Listed | JSON parsed; 10 questions |
| ot55 | Listed | JSON parsed; 10 questions |
| nt44 | Listed | JSON parsed; 10 questions |
| ot34 | Absent | Expected file returned 404; alternate source unverified |
| nt29 | Absent | JSON exists; 10 questions |
| nt30 | Absent | JSON exists; 10 questions |
| nt31 | Absent | JSON exists; 10 questions |

Six fetched banks parsed; all 60 questions passed the limited structural check that answers is an array and correctIndex an in-range integer. Registry entries are not proof of underlying bank availability or validity: 122 candidate banks = 119 listed + 3 directly verified unlisted. Remaining 116 listed banks not individually fetched. OT 34 may exist in another form; search owner sources or author a replacement only after confirming. No changes to Eat Your Bible quiz menu or source repo. Titles differ between index and registry (e.g. OT 03, OT 47, NT 18); map by stable ID and review title/subject coverage rather than match titles.

Bank shape: lessonId, pageTitle, lessonTitleText, lessonSubtitleText, lessonImagePath, themeClass, questions; each sampled question has text, answers, correctIndex (zero-based). Runtime loads JSON by ID, shuffles answers and remaps correct index, uses 30-second timer, sounds/reveal animations, final correct-count score, present reward and replay. Useful source material, not a mandate to port the runtime verbatim. New engine should require explicit valid answer index (no default to zero), record stable question IDs, source evidence/day coverage, BSB wording and feedback, separate timed scoring from accuracy, and ensure one-time treasure unlock on completion. Preserve original quiz bank separately from reviewed adaptations. Verify final day's Look For coverage; supplement a bank if necessary.

## Prayer guide

Source: [prayer runtime](https://github.com/andydoane/eatyourbible/blob/main/pwa/prayer/index.html) (blob 8927c96beb684d53ef6d4ddbd7929b18534000b2). Source contains seven instructional categories including the opening address and six petitions. PRAYER_GUIDE_PROMPTS has one instruction for the address plus six prompts for each petition (36 prompts total), including a dynamically selected persecuted-country prompt. Existing shuffle/refresh pattern can inform prompt rotation. Illustrations and audio paths exist in source; ownership/asset inventory and audio usability not reviewed. Review dynamic country list and wording before importing. No personal prayer data imported.

Reuse the six-petition prompt bank as curriculum, not its full slide UI. Add separate Scripture-based opening prayer pool and one reading-specific prompt per day; proposed prayer records and answered/praise rotation require privacy decisions. Keep prayer personal and ungraded.

## Reuse candidates: BibloZoo ios-prep

Reviewed [README](https://github.com/andydoane/biblozoo/blob/ios-prep/README.md), [package.json](https://github.com/andydoane/biblozoo/blob/ios-prep/package.json) and prior foundation inspection of [handoff](https://github.com/andydoane/biblozoo/blob/ios-prep/docs/PROJECT-HANDOFF.md). Capacitor 8.5.2 dependencies in source; generated dist; documented web-only service worker and native bypass of standalone-PWA gate; native safe-area/startup/audio work; local profiles and backup; Node validation scripts. Candidates: scripts/build.js and capacitor.config.json patterns, profiles.js and daily_questions.js concepts, audio lifecycle and privacy/test documentation. Verify actual module interfaces, dependency boundaries, licenses, current versions and platform targets in later technical audit. No source copied; do not assume BibloZoo target iOS version or standalone gate is appropriate for BibloQuest.

## Readiness and work remaining

- Catalog inventory PASS (123 listed IDs); 4 representative devotional pages checked, not all manuscripts.
- Quiz registry comparison PASS; 6 banks / 60 questions structurally sampled; 116 registry banks unverified individually; expected ot34 file missing.
- Prayer source inventory PASS (36 prompts plus instruction); no runtime test.
- Official BSB text rights reviewed; source dataset/version/hash and exact verse mapping pending. Legacy quotations and other assets need editorial/rights review.
- No import, schema implementation, app code, dependencies, tests/CI or native builds. No full code audit or theological approval.
- Next F1b: propose versioned content schema and reference/quiz validation contract, using actual source exceptions; confirm authoritative manuscript availability and proposed prototype before F1c. F1c prepares one six-day quest; no bulk import until prototype accepted.
