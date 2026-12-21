# Scripture reading presentation and USJ migration

Owner requirements (2026-12-07): verse numbers in superscript, smaller and slightly lighter than the Scripture text; intentionally skipped verses clearly marked by a separate line of spaced dots (. . . .) with vertical breathing room. Preserve original devotional selections, particularly age-sensitive excerpts such as the Sodom and Gomorrah lesson. Never add omitted verses to make a continuous passage. The printed devotional determines assigned ranges, not the classroom lesson or the Bible chapter boundaries.

## Shared rendering contract
- The shared reader projects only the ordered spans requested by the lesson. Keep exact source wording, punctuation, partial-verse boundaries, order and repetition in the model; apply the explicit display-only omission convention below. Do not include skipped text in the rendered DOM, hidden accessibility text, search/reading navigation, narration or preloaded reading-specific strings. A full local Bible corpus remains a data resource, not a browsing feature. This is curriculum selection, not a security claim about inaccessible bundled assets.
- Verse numbers are actual sup elements with a quieter, readable color and screen-reader label. Verify contrast and text resizing on actual device themes when integrating.
- Genesis 1:1–5, 7–10: show verses 1–5, a standalone . . . . line (accessible label: Verses skipped in this reading), then 7–10. Adjacent spans in a chapter do not create a false gap. In the editorial renderer (Review Studio), adjacent chapters at the actual chapter boundary get a section label, not a gap; forward discontinuities within a book get a gap; different books and repeated/reordered selections get section labels. Child presentation uses the D066 policy below. No interactive expansion of skipped material.
- A numbered verse omitted by the BSB edition is a distinct explicit record, not the same as an intentional curriculum gap; Review Studio surfaces it for editorial decisions. The current fallback labels it rather than supplying text.
- Shared `src/scripture/reading.mjs` and `reading.css` implement the structured reader and fallback DOM construction; F1g integrated this reader into Review Studio; child screens share it with child-specific presentation options. Structured USJ output must preserve these selection rules, and may use publisher paragraph/poetry structure within selected text only. Default: no publisher headings, footnotes, or cross-reference text in child readings unless separately reviewed; metadata is not Scripture verse text. No leakage from unselected neighboring paragraphs, headings or notes.

## USJ migration — canonical selection merged in PR #7
The owner-generated data and full comparison were merged; [audit findings](BSB-USJ-AUDIT.md) document all differences and the Habakkuk 3:19 unnumbered subscription. Active.json explicitly selects USJ; do not mix TSV wording. Structured lookup keeps paragraph identity, poetry, numbered Psalm titles, stanza breaks and supplied-word emphasis; wj markers retained without requiring red text. Excerpt clipping intersects formatted runs with exact selected substring, falling back to the exact excerpt without formatting only when separator boundaries cannot be represented faithfully. No unselected run text survives. Reading gaps and omitted numbers remain distinct. Future integration must check actual browser/mobile styling, accessibility, narration and asset packaging. No child UI or lesson conversion in this PR.

## F1g.5 — partial-verse omission notation

Owner confirmed: use inline three dots (...) for omitted portions of a verse. Before a retained suffix show "... "; after a retained prefix or before a later retained portion remove only a terminal comma, period, semicolon or colon and append "..."; retain question/exclamation marks before the dots. Do not remove quotation marks or otherwise rewrite Scripture. This is presentation-only; the canonical BSB text, selected exact text, offsets and Word Help anchors remain unchanged. Multiple consecutive, forward nonoverlapping excerpt spans of one verse appear with a single verse number; inline dots occur between portions if non-whitespace text was skipped. Whitespace-only separation does not imply omission. Reversed or overlapping repetitions keep the separate section convention. Whole skipped verses still get standalone spaced dots. No omitted text appears in reading blocks or DOM. Future narration and child UI must observe the same selection and omission rules. 

F1h: adjacent partial spans of the same verse are one editable selection; multiple retained portions saved as ordered exact spans. Move/insert controls preserve author-chosen order of selections. A forward jump across a verse actually selected elsewhere in the reading is a section transition, not a skipped-verse marker. Other forward omissions retain spaced dots; reverse/repeated sections retain reference labels.

## D039 — Child-facing reference display
Child reading and Check Bible headers omit the “partial” annotation and coalesce consecutive selected verse numbers (e.g. 1 Samuel 17:41–47 includes retained portions of verse 46; skipping all of 46 displays 17:41–45, 47). Keep authored order and explicit whole-verse gaps; repeated retained portions share a number in reference. No change to exact selected reading blocks, inline ellipses, whole-verse gap markers, Word Help anchors or Studio editorial references.

## D057 — Child display of publisher italics
The shared renderer retains publisher typography by default for editorial Studio; the child wrapper opts out of publisher italics for Scripture supplied-word runs and Psalm title styling only. Upright supplied spans retain the exact projected text, Word Help pieces, offsets, source formatting metadata, superscripts, gaps, ellipses and attribution. No source/corpus/approved export edits. Author explanation formatting remains independent and italic emphasis is preserved.

## D066 — Child Scripture passage groups and scrolling

A daily reading remains one activity with one explanation, one Scripture gem slot and
one Continue, even when the authored spans cross chapters or books. All ten
formerly two-part Day 6 devotional sources have been combined by the owner;
no lesson-schema change or second Think About It is needed.

Group the ordered approved spans using the canonical verse index:

| Assigned selection | Child display |
| --- | --- |
| Genesis 12:1–5, 10–13 | One banner, standalone ellipsis between ranges |
| Genesis 11:31–12:1 | One compact banner, consecutive text, no divider |
| Romans 3:23; 6:23 | Two banners, no ellipsis between them |
| Matthew 22:34–40; Romans 3:23 | Two banners, no ellipsis between them |
| Exodus 28:1–11; 40:1–5, 34–38 | Two banners; ellipsis inside the second group |

Adjacent verses in the same chapter also flow normally. A book change or
nonconsecutive chapter transition starts another group; use the canonical last
numbered verse, not hard-coded chapter lengths. Repeated, overlapping or
reordered selections stay in authored order, with the existing section labels
within a chapter where appropriate, never an omission claim for verses selected
elsewhere. Partial-verse notation and explicitly omitted BSB records are
unchanged. No chapter heading is inserted at a consecutive chapter transition.

`buildChildReading` in `src/scripture/reading.mjs` returns a combined reference,
one flat selected block array, and ordered half-open group ranges with display
references. Groups index the same blocks, not duplicate Scripture. Review Studio
and the Lord's Prayer helper keep the default `buildReading` projection. No
canonical corpus, Word Help anchors, approved lesson, or persistence edits.

Bible Time and completed-story reading share the fixed Bible art/navigation
header, scrolling path-colored reference banners and the same tan Scripture
body. Only completed-story reading transitions to charcoal Think About It;
its elastic scrolling should reveal tan above and charcoal below. Bible Time
is tan at both edges. Keep native scrolling, shared Aa/Word Help and gem
behavior. Check Bible uses its existing modal title for one group and compact
reference headings for multiple groups; finale fallback uses these headings
in day/selection order. Attribution appears once per reading page.

For owner acceptance see TESTING.md (D066). Developer Playground →
Scripture Reading uses a separate canonical specimen endpoint, never part of
the approved journey projection or saved progress.
