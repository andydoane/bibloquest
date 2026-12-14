# Decision log

Record enduring decisions with date, status, rationale, and supersession links. Keep implementation history in PRs, not here. Status: confirmed by owner, proposed, open, superseded.

| ID | Status | Decision / rationale |
|---|---|---|
| D001 | Confirmed | BibloQuest identity: treasure hunt through existing Eat Your Bible devotionals, companion to BibloZoo. |
| D002 | Confirmed | One new devotional section per day; Wordle-like finite habit, no unrestricted browsing or random games. |
| D003 | Confirmed | Eight daily activities plus completion home: opening prayer, intro/recap, Bible Reading with linked Look For, explanation, microgame challenge, nugget, two prayer prompts, trail. |
| D004 | Confirmed | Six-day quest, day 6 cumulative quiz, collectible story treasure; completed story quiz replay for accuracy/speed points. |
| D005 | Confirmed | Web + Capacitor for eventual cross-platform reach, iOS first. Supersedes earlier native SwiftUI recommendation. |
| D006 | Confirmed | Living handoff for new chat continuity; preserve owner-reviewed workflow. |
| D007 | Proposed | Separate standing instructions, current handoff, design, architecture, content, roadmap and decision log; stable main and focused PRs. |
| D008 | Proposed | Local family profiles, offline-first, no ads/tracking/online accounts; private optional prayer records. |
| D009 | Proposed | Final quiz replaces day 6 microgames; treasure awarded for completion rather than score; accessible untimed mode. |
| D010 | Proposed | Local midnight, no missed-day backlog or penalties, independent profile completion, no time server. |
| D011 | Proposed | First vertical slice David and Goliath; TypeScript/Vite minimal dependencies, early Capacitor integration. |
| D012 | Open | Full manuscript/quiz-bank audit, non-BSB quotation and asset rights, launch quantity, art direction, audience, quiz scoring, privacy/backups, minimum OS, Kids category and name clearance. Catalog-level inventory completed in F1a. |
| D013 | Confirmed | 2026-12-06: owner selects BSB for BibloQuest Scripture. Official public-domain terms verified; preserve verbatim official text, original reading references and review translation-dependent commentary/questions. Supersedes translation-selection uncertainty in D012; not clearance of other assets or legacy quotations. |

| D014 | Confirmed | 2026-12-07: owner wants one standardized lesson data file and reusable instructions for a dedicated curriculum-conversion chat. |
| D015 | Confirmed | F1b v1 schema: one JSON per lesson plus review sidecar, BSB references resolved from shared pinned dataset, stable question IDs, separate presentation keys, Day 6 finale marker and cumulative quiz. Synthetic example only; refine after real prototype; no bulk conversion yet. |

| D016 | Confirmed | Owner approved local BSB Scripture library and Review Studio direction; shared corpus/lookup/validation, local-only initial editorial tool, excluded from child bundle. F1c uses verified exact existing Worksheet Studio snapshot, not fresh publisher download; richer formatting deferred. |
| D017 | Proposed | One-file approved export with explicit owner and Scripture evidence; preserve working sessions and private notes separately. Schema change in F1h; no direct publishing or unapproved content. |

| D018 | Confirmed | 2026-12-07: small, lighter superscript verse numbers and standalone spaced-dot marker for intentional reading gaps. Never expose skipped verses in the selected reading; preserve exact curated spans. |
| D019 | Confirmed | Printed devotional primary, classroom lesson supplementary for voice, Story Notes, Important Idea and questions, online quiz for finale (exact-ten policy clarified by D022). OT55 prototype. Required Important Idea and optional classroom provenance added to pre-production v1 contract. |
| D020 | Confirmed direction / proposed selection at PR #7 merge | Prefer official USJ for structured reading. Full comparison: no missing/added verses, all omissions match, 145 of 146 other differences match ignoring punctuation/symbols/whitespace/case; HAB 3:19 unnumbered musical instruction retained only in source archive. Select pinned USJ as sole runtime corpus on owner merge; no hybrid or silent punctuation edits. TSV historical audit only. |
| D021 | Proposed for PR #7 acceptance | GitHub Actions runs Scripture verification and Node tests on Linux and Windows; no deploy. Windows native tar.exe for ZIP inspection, macOS/Linux unzip. |

Initial entries dated 2026-12-06, derived from project planning conversation. Proposals require owner review; do not represent them as independently approved.

| D022 | Confirmed | 2026-12-07: exactly ten final quiz questions; use matching existing Eat Your Bible bank, preserve original prompts, correct answers and distractors; only compelling justified changes proposed for owner review. No mandatory all-six-day finale coverage; Day 6 Look For remains linked. Missing/invalid bank requires owner decision. Supersedes suggested quiz length/minimum and F1d supplements. |

| D023 | Confirmed | 2026-12-07: editorial-first compact Review Studio controls; finale ten items with exactly four answers (one correct, three decoys), no mandatory custom feedback/hints; standard app feedback/retry and results, no mid-finale reading hints. Keep evidence, provenance and IDs behind the scenes; visual word-occurrence excerpt selection; no automatic evidence rewriting. Refine editor before signoff. |

| D024 | Confirmed | 2026-12-07: Studio explanation is one editable rich-text area with paragraph breaks and italic emphasis (original formatting preserved; owner may add/remove it). Store plain text plus optional validated italic ranges, never HTML. Generate displayed reading reference from exact spans, retain manuscript label, offer reading-only restore and span diagnostics. Important Idea and treasure name editable at top; do not change treasure ID or misattribute new owner wording. |

| D025 | Confirmed | 2026-12-07: optional Bible Word Helps on exact assigned BSB words, short child-friendly popup; embedded concise section-linked editorial notes and acknowledgment instead of separate Markdown requirement; notes private and excluded from future runtime export. No art brief or custom trail brief; shared trail catalog with unassigned until designed. Separate curriculum approval from asset/release readiness. |

| D026 | Confirmed | 2026-12-07: partial verse omissions display inline three dots, trim only trailing comma/period/semicolon/colon, preserve ?/!, exact source data unchanged; whole skipped verses use separate spaced dots. Support ordered portions of same verse with one verse number. Keep reading controls expanded/scroll position after edits. Strict AI conversion evidence; Studio-only explicit answer-support review bound to current question and referenced reading/explanation, pending blocks preflight. Review does not equal approval. Complete one ideal lesson before building broader infrastructure. |

| D027 | Confirmed | 2026-12-07: one visual editor for retained portions of a verse, insert and move reading selections without globally sorting, explicit section review and owner approval/export. Approved JSON excludes private notes/session snapshots; records exact approved content, canonical dataset and confirmed answer-support IDs; release readiness remains separate. Complete ideal OT55 before F2. |

| D028 | Confirmed | 2026-12-07: eight game-independent formats (phrase and single-word multiple choice, true/false, matching, sequence, fill blank, multiple select, exactly two-category categorization); future game registry selects compatible format, no lesson presentation assignments. Owner can change/add/delete/reorder daily questions. Proposed adjustable count/length limits in one shared config, enforced at preflight. Optional exact inline BSB links to any selected passage, explicit linked answer evidence possible; Look For still tied to assigned reading. Preserve fixed recap/finale counts, old sessions and private approval process. Finale link availability during scoring remains open. |

| D029 | Confirmed | 2026-12-08: preserve note acknowledgments during ordinary edits, place notes beside section completion. Replace prompt-anchored links with optional Check Bible passage spans prepopulated from manuscript verse references; safe migration from legacy links/assigned evidence, no restoration of omitted text, applicable Word Helps. Simplify completion to exact outstanding tasks/navigation and explicit approve-and-download; retain specific blockers and distinct release gates. Owner finishes OT55 before F2. |

| D030 | Confirmed | 2026-12-08: named BibloQuest palette: Red `#e55934`, Orange `#fa7921`, Yellow `#ffd42a`, Green `#62bb47`, Blue `#3d85c6`, Purple `#9955ff`, Charcoal `#333333`, Off white `#f2f2f2`. Names default to these exact values for future design instructions; see DESIGN-BIBLE.md. Owner wants BibloZoo ios-prep fonts/general design style, with distinct palette; existing 123 story icons provide compatible visual reference. Per-screen color roles, logo and actual icon import remain open. |

| D031 | Confirmed | 2026-12-12: owner replaces D030 palette with Red `#ff5a51`, Orange `#ffa351`, Yellow `#ffc751`, Green `#a7cb6f`, Blue `#40b9c5`, Purple `#7f66c6`, Charcoal `#333333`, Off white `#f2f2f2`. Nunito replaces proposed Baloo/Titan interface fonts; fixed content headers, reusable banners, new circular story illustrations, six-row checklist interstitials, takeaway directly after Think (Bible Bite preferred name pending final confirmation), static trail map after daily interaction, selectable stories with guided onboarding later, Bible-enabled finale and separate replay records, random answer order except True left/False right; reading-first, quality instruction audio, optional later prayer journal. See DESIGN-BIBLE and PROTOTYPE-ASSETS. |

| D032 | Confirmed | 2026-12-12: activity title/instruction becomes a modal over the destination activity before it starts, not a standalone title screen. Rounded bordered instruction card with icon, pill title, text and Let's Go action; Bible Word Helps use a related green-bordered popup over dimmed reading. Owner supplied visual mockups. Keep checklist interstitials. Hidden reading gems recorded as a future idea in IDEAS.md, not approved implementation scope. |

| D033 | Confirmed | 2026-12-13: height-relative portrait layouts based on owner's normalized-height phone/iPad mockups; center compositions, selectively widen reading/checklist/question/Bible Bite, edge navigation, device-specific trail art and normalized overlays. Initial visual preview uses exact approved OT55, original art and local Nunito; no gameplay or persistence. I001 future wooden frame 1.34× story height, gem 0.127× story height; slot coordinates later. |

| D034 | Confirmed | 2026-12-13: owner preview polish: actual-theme wordmark exceptions, content-fit banners, bottom/flowing Continue, wrapping Word Helps, Get Ready prayer art + Look For section, two Prayer sections, theme-aware Check Bible, pills, trail layout/overlays and vault art spacing; welcome blue. Future custom navigation/check/lock art and treasure detail design deferred. I002 prayer acknowledgement idea not implemented. See DESIGN-BIBLE and TESTING. |

| D035 | Confirmed | 2026-12-13: follow-up preview polish, owner SVG navigation/check/lock artwork, exact completed green #8aa560 on green, single SVG banner composition/padding, scroll-top fade, shared action pill, separate Story Intro/Last Time and Look For, prayer header simplification, inset treasure art. I003 reading distinction/I004 prayer blanks deferred. Owner requests public WIP device preview; provide static allowlisted build and manual publishing instructions, no repository visibility change or deployment. |

| D036 | Confirmed | 2026-12-13: owner made repository public and enabled Pages; authorized same-repository GitHub Actions workspace, landing page, static app preview and browser-local Review Studio. Local commands retained; shared schema/semantic validation, Scripture and approval integrity preserved. No separate preview repository, cloud session sync or production release. Owner switches Pages source and merges; future main merges publish automatically. |
