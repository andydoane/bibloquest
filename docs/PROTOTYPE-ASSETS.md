# Initial prototype artwork

## Owner-editable artwork policy

Owner-editable artwork: the owner may replace, optimize or resize existing images without updating hashes or exact pixel dimensions. Keep filenames, formats, required SVG IDs, proportions and alignment compatible with runtime use. Agents must not alter supplied artwork without owner authorization. The legacy `docs/prototype-assets.sha256` file is a path inventory; its hashes are historical provenance, not validation requirements. New artwork still requires registration where applicable. Scripture and curriculum integrity checks remain unchanged.


Owner-provided ZIP, December 12, 2026. Preserve all supplied bytes; filenames normalized to lowercase kebab-case and stable lesson IDs, not changed artwork. The original upload contained 20 files (14 PNG, 6 SVG), 9,186,772 uncompressed bytes. Local CRC and decoding/XML checks passed; SHA-256 manifest records exact expected files. PR #20 merged; owner supplied the actual artwork and corrected the Bible Bite filename. All 21 expected paths are verified present on main. F2a extends the manifest to 21 files. Eighteen original archive file Git blob IDs match main; Think matches the originally misnamed Bible Bite bytes, and corrected Bible Bite and Challenge have new repository hashes. All three current files fetched in base64 and hashed; CI runs complete manifest verification. No runtime app or publishing changes.

| Original filename | Under public/assets/ | Dimensions (PNG) |
|---|---|---|
| banner_left.svg | ui/banner-left.svg | vector |
| banner_right.svg | ui/banner-right.svg | vector |
| bibloquest_logo_image.png | branding/welcome-illustration.png | 1105 × 968 |
| bibloquest_logo_wordmark.svg | branding/bibloquest-logo.svg | vector |
| blob_background_ipad.svg | backgrounds/blob-pattern-ipad.svg | 3:4 vector |
| blob_background_phone.svg | backgrounds/blob-pattern-phone.svg | 9:16 vector |
| icon_bible.png | activities/bible.png | 1069 × 1069 |
| icon_bible_bite.png | activities/bible-bite.png | 1084 × 1084 |
| icon_challenge.png | activities/challenge.png | 1000 × 1000 |
| icon_get_ready.png | activities/get-ready.png | 1069 × 1069 |
| icon_think.png | activities/think.png | 1040 × 1040 |
| icon_prayer.png | activities/prayer.png | 1047 × 1047 |
| icon_trail.png | activities/trail.png | 1172 × 1172 |
| icon_treasure.png | activities/treasure.png | 1064 × 1064 |
| ot_55_story_image.png | stories/ot55.png | 1251 × 1251 |
| story_image_background.svg | stories/story-image-background.svg | vector |
| trail_countryside_ipad.png | trails/countryside-tablet.png | 1086 × 1448 |
| trail_countryside_phone.png | trails/countryside-phone.png | 941 × 1672 |
| trail_progress_checkmark.png | trails/progress-checkmark.png | 500 × 500 |
| trail_progress_numbers.png | trails/progress-number.png | 500 × 500 |
| treasure_ot_55.png | treasures/ot55.png | 1147 × 1147 |

Think/brain icon was missing from the original archive but is now present in the repository at public/assets/activities/think.png; included in the revised manifest after verification. No need to recreate other art. All non-landscape PNGs include transparency; two landscapes are RGB. No conversion/resizing performed. Named SVG IDs verified from actual XML; no live text nodes or hrefs in provided SVGs.

## Composition contract

- Banner caps each have path id `banner`, fill #7f66c6; keep cap geometry and bridge with stretchable CSS rectangle. Use inline SVG or a safe controlled template for recoloring, since external img documents cannot be directly styled by page CSS.
- Wordmark IDs `biblo_text` and `quest_text` are independent outlined paths/groups; recolor independently and manage fill opacity deliberately. Default Biblo black with 0.933333 fill-opacity, Quest red #ff5a51. No font dependency for wordmark.
- Phone and iPad pattern SVGs have `color_background` and `bubble_overlay`; background purple #7f66c6 by default, white bubbles opacity .07. Keep pattern separate from background palette; use aspect-specific layout.
- Story illustration is transparent square, frame SVG is white at .5 opacity and sized to 1.14 × story image. Center frame behind artwork; no baked shadow needed.
- Get Ready uses the owner’s new person artwork; Look For uses the original magnifying glass, Bible uses intact Bible, Bible Bite uses bitten Bible. Reuse activity art at header and checklist sizes.
- Trail images preserve aspect ratio; overlay number/checkmark PNGs and chest independently. Position all overlays relative to displayed image content, not viewport; separate normalized coordinates per variant. Number remains real text centered on circle; account for baked shadow and transparent margins. Initial coordinates in src/child/layout.mjs based on owner mockups; calibrate in visual preview. Day 6 chest uses activities/treasure.png. No mandatory landscape rotation support decided.
- Preserve source PNG/SVG for prototype. Optimize derived build files later if needed; do not silently alter source transparency or color. Rights/distribution review and bundled font license remain release gates.


## Fonts
Nunito normal and italic variable TrueType files copied byte-for-byte from Google Fonts `ofl/nunito/Nunito[wght].ttf` and `Nunito-Italic[wght].ttf`; OFL.txt retained in public/assets/fonts. Git blobs 2ec1f4b0676c83ef33049db87b311171699e9192 and e63b7a6b390495bfe2ec827b723b51679022b61e. No network font requests at runtime. Font files are not included in the artwork-only manifest.

## Follow-up UI artwork (D035)
Seven owner SVGs now included in artwork checksum manifest (28 files total): ui/back.svg, settings.svg, menu.svg, checkmark.svg, checklist-checkbox.svg, checklist-checkmark.svg, lock.svg. Navigation SVGs fill control bounds; checkmark.svg has circle and checkmark IDs, recolor circle to #8aa560 over green or canonical green otherwise; checklist-checkbox.svg fill hook path511-3 matches theme; overlay checklist-checkmark.svg at identical dimensions. Lock SVG replaces emoji. Preserve source bytes. No font changes.

## D039 Get Ready and Look For artwork
Owner commit cca82437ea179829344a7ff3666bac8af4d4fdd4 replaced get-ready.png (1153 × 1153, blob 5e7dba7aa5dbcf56fb24bd13395926b069c1804b) and added look-for.png (1069 × 1069, blob d5ae1e2a8746b90f1b49b1b2bd3ec1252705f8a1; same bytes as prior Get Ready). Exact fetched PNG bytes SHA-256 verified; updated artwork manifest now 29 files. No image conversion or replacement by agent. Look For is included in both local/static allowlists via manifest.

## D040 answer feedback artwork
Owner commit 49418b8ea95f64c67c158e12220a0209e40bd5b6 added ui/correct-answer.png and ui/incorrect-answer.png (1254 × 1254 each). Exact fetched PNG bytes verified, blobs 318f06c6575d3c8f6dd7c1aa3cffb4e1a93c5cbc and d4207610851040ca0b2851e051db14b75a6e5f35. Both included in the 31-entry manifest and therefore local/static allowlists. No changes to source artwork.

## D043 Footsteps artwork
Owner commit 4a282b1c7fe899232729e62eb7feb7fe158cadfd supplies 14 exact PNGs in public/assets/trail-games/: border-left/right (184 × 3768), footprint-left/right (256 × 479), dirt-1–4, rocks-1–6. All raw-byte SHA-256 values verified and registered in manifest (45 artwork entries). Borders rendered as 200%-height tiles with 0.6 percentage-point overlap and outward offset; adjust after owner device review. Dirt background #c17f4d, separate artwork scrolls. No source image edits. Existing progress checkmark and treasure artwork reused.


## Proposed finale artwork (not yet received)
See [FINALE-PLAN.md](FINALE-PLAN.md#artwork-request-proposed-paths) for requested PNGs under public/assets/quiz/eliminations/ and public/assets/quiz/ui/. These are proposed filenames, not existing assets. Register exact owner bytes only when received; manifest remains 45 entries in this documentation-only PR.

## D046 exact owner quiz artwork
Owner commit 28d63a6fc8e9284fc0da3424798bf3a198371037 supplies four quiz sprites under public/assets/quiz/ and three ui score icons (256 × 256). SHA-256 verified and manifest expanded from 45 to 52. Existing ui/incorrect-answer.png and correct-answer.png reused unchanged. No source art moved or altered.

## D049 exact owner treasure artwork
Owner main commit 4f1860b1e7b04cf96795d7d109a3f758c9b9996b supplies activities/key.png (1283 × 576), activities/treasure-back.png and activities/treasure-top.png (both 1066 × 853). The latter retains transparent right half and identical canvas. Exact Git blob IDs and raw SHA-256 verified; all 55 artwork entries verified locally. Existing activities/treasure.png remains for map/Vault icon; treasures/ot55.png remains approved collectible. Owner SVG alignment uses viewBox 176.2125 × 141.00307, key 80.324249 × 36.061409 at x 75.870171, y 56.869526. Key width 45.5837% of chest width, key top-left x 43.0561% of chest width, y 40.3321% of chest height; preserve ratios at every display size. No source image edits.


### Completed Story Info frame (D052)
Owner-provided `public/assets/ui/story frame.png` normalized to `public/assets/ui/story-frame.png` with identical PNG bytes (1000×1010 RGBA, SHA-256 `48d1b9f5e16ca3d6f0e7ff2991219582391be7a22afba82bd669448753c99558`). Add to prototype asset manifest for loopback and static builds. Center story art behind frame at width 117.21768/156.45474 of frame width, as supplied in the owner SVG; visual composite checked. Empty settings intact. D053 adds all twelve individual unmodified gem PNGs (gem-01.png through gem-12.png) to the SHA-256 manifest. Shared frame renders only saved slots, each width 14.8675/156.45474 of frame with preserved aspect and exact normalized centers recorded in I001. Both loopback/static runtime allowlists include the gem module and PNGs.

### Story Path covers and catalog placeholders (D081)

Owner supplied thirteen 1086 × 1448 PNGs (exact 3:4), at
`public/assets/story-path/story-path-cover-1.png` through
`story-path-cover-13.png`. Each number matches its D080 path.
All exact bytes from main `2bdbd3d37d09` are SHA-256 registered in
`docs/prototype-assets.sha256`; local preview and static export use
that shared manifest. Keep the existing 3:4 cover frame, with Bible
icon and “Cover coming soon” for absent or failed artwork. Story
portraits still use the existing irregular frame and Bible placeholder
where appropriate. No images regenerated, renamed, or compressed.


### D061 exact owner prayer / recap artwork
- `activities/lords-prayer.png`: 1212 × 1212 RGBA; owner blob 9614aeb4f0f501b43571a644f5ecb6cecf99ee9a. Above Lord’s Prayer ribbon, shared prompt-art sizing.
- `activities/last-time.png`: 1254 × 1254 RGBA; owner blob e0178c64d9a52ee74db8d7e387b1391769cfe637. Above Last Time on days 2–6; day-one Story Intro art remains unchanged.
- Both exact bytes from owner commit 9e82cc5b82ec2789be3796f3fff5121156118178; SHA-256 registered in prototype-assets manifest; HTTP/static copying uses that manifest. No art regenerated.


## Additional playable story artwork (D068)

Place the approved JSON at content/approved/ID.json and the owner's
transparent PNG artwork at public/assets/stories/ID.png and
public/assets/treasures/ID.png, using the lowercase stable story ID.
For NT03 the filenames are nt03.json and nt03.png in the respective
folders. The build validates the curriculum and checks that both artwork
files are regular PNGs with a valid header and positive dimensions.
Absent/invalid art leaves the story Coming Soon; no per-story manifest
edit is needed. Existing shared assets retain their exact SHA-256
manifest. This automatic registration does not grant public release or
verify artwork quality/rights; owner review remains required.

## D070 — Matching link art

Owner commit `6723733f006fc` supplies `public/assets/ui/matching-link.png` (512 × 512 RGBA). Exact bytes verified, SHA-256 registered in the manifest for local and static builds. No asset modification.

## D077 — Finale variants

The ten exact owner assets already on main are now included in the
runtime SHA-256 manifest (79 rows), local HTTP and static export:

| Files under public/assets/quiz/ | Intrinsic dimensions |
|---|---:|
| paw-grab-light.png, paw-grab-dark.png, boxing-glove.png | 1468 × 664 |
| tv-remote.png | 1642 × 2006 |
| pencil.png | 154 × 1177 |
| vacuum-front.png, vacuum-back.png | 648 × 1007 |
| plunger.png | 536 × 1084 |
| snackman.gif | 388 × 404 |
| tire.png | 854 × 854 |

Exact Git blob IDs and SHA-256 hashes verified on fetched owner bytes.
GIF explicitly accepted by the verifier, local HTTP MIME and static allowlist.
No artwork modified.


## D082 Trail Jump artwork

Four exact owner PNGs in `public/assets/trail-games/`: `shoe-1.png`
(256 × 479, right shoe mirrored in presentation) and `pit-1.png` through
`pit-3.png` (1500 × 719 each). Verified against main and registered in
the SHA-256 manifest, bringing trail assets to 18. No source artwork
changes. Both entry points and local/static allowlists include the new
game; existing Footsteps assets are reused unchanged.


## D085 — Challenge plug and key artwork

Owner main `f53f1c68cc62` supplies the five original files under
`public/assets/challenge-microgames/`: outlet.png and outlet-plugged.png
(612 × 500 each), plug.png (563 × 900), key.png (257 × 568),
lock.svg (400 × 506, viewBox 105.83333 × 133.87917).
All five exact Git blobs and SHA-256 values verified and registered;
no asset edits or conversion. Each game's parts use the same native
scale and preserve aspect ratio. The lock's existing shackle group
is animated in a wrapper; upward travel is 31.750002 viewBox units
(120 source pixels), from the owner's separate reference SVG.
The reference itself is not deployed.

## D087 — Challenge animal and trash artwork

Owner main `be6da4fdc787` adds ten original files in
`public/assets/challenge-microgames/`: bone-end.svg (190 × 300),
dog.png and cat.png (857 × 1192 each), dog-correct.png and
dog-incorrect.png (823 × 823 each), cat-correct.png (678 × 678),
cat-incorrect.png (680 × 680), fish.png (1160 × 818),
trash-can.png (643 × 803) and trash-can-lid.png (575 × 325).
All ten Git blobs and SHA-256 entries verified; originals unchanged.
Sizer.svg is owner-supplied reference only, not deployed. Relative
lid left/top and dimensions are normalized against the can's original
reference bounds (see delivery-geometry.mjs). Animal expressions use
shared canonical green/red feedback panels.

## D088 — Dog biscuit

Owner main `3d7ee367206b` supplies
`public/assets/challenge-microgames/dog-bone.png` (1461 × 689 RGBA).
Register the existing file in the artwork path inventory; no source
artwork edited. The original bone-end SVG remains registered but is no
longer used by the Dog game. The owner-editable artwork policy applies:
the SHA-256 value is provenance only, not an enforcement requirement.

## D089 — Elimination and impact artwork

Owner main `3e8410aac81a` supplies nine originals under
`public/assets/challenge-microgames/`: `balloon.svg` (functional
`balloon` recolor ID), `thumbtack.png` (556 × 969), `matchstick-no-tip.png`
(99 × 740), `matchstick-flame.svg` (looping SMIL, square viewBox),
backup `matchstick.png`, `foot-light.png`, `foot-dark.png`,
`foot-shoe-light.png`, `foot-shoe-dark.png` (each 884 × 2141).
Displayed flame height is 50% (D090) of the stick's height by default; maintain
the visible base alignment. Preserve aspect ratios and functional SVG
hooks. Nine inventory entries record provenance only; source artwork
unchanged. Validation checks presence, format, balloon ID and looping
flame animation rather than exact dimensions/checksums.

## D090 — Rotation artwork

Owner main `f74e62de1a53` supplies original `rotation-arrow.png`,
`rotation-ball.png` and `rotation-ball-overlay.png` under
`public/assets/challenge-microgames/`. Registered unchanged; overlay shares
the ball center and displayed dimensions but does not rotate. Inventory
hashes record provenance only.

## D091 — Moving answer artwork

Under `public/assets/challenge-microgames/`:
- `fish-answer-head.svg`, `fish-answer-tail.svg`, `fish-answer-top-fin.svg`,
  `fish-answer-pelvic-fin.svg`: extracted from owner's Fish sizer SVG
  into tight standalone Inkscape-editable pages, retaining paths, group
  transforms and base IDs `fish-head`, `tail_fin`, `top-fin`, `pelvic-fin`.
  Base fills are recolored; preserve eye and shading paths. Maintain
  proportions and body seam geometry relative to the 19.282568-unit
  reference rectangle.
- `fishhook.svg`: owner artwork already on main, not edited. Preserve
  transparent IDs `fish_line_attachment_center` and `point_of_hook`; their
  rendered transformed bounding-box centers control line and mouth.
- `answer-blob.svg` and `answer-splat-1.svg` through `answer-splat-11.svg`:
  owner BibloZoo ios-prep Verse Splat compact blob and paint shapes, reused
  as recolorable masks (no music or other game systems).
- Reuse `public/assets/quiz/tire.png` and UI True/False icon files unchanged.

Inventory registration is path-based; owner may optimize and edit while
retaining approved SVG IDs/proportions and compatible formats.

## D092 — Verse Splat impact

`public/assets/challenge-microgames/answer-impact-splat.svg` extracts
the actual wrong-answer `SPLAT_SVG` path from the owner's BibloZoo
Verse Splat (ios-prep), preserving the shape as an editable recolorable
mask. It is used for both results. The older paint splats remain registered
but are not used for this interaction. No other art changes.

## D093 — Squircle and door

Owner-provided `challenge-microgames/squircle.svg` is a recolorable CSS mask for Unscramble tiles. `challenge-microgames/door_opening.glb` is a self-contained glTF 2 binary with a named DoorOpen animation from closed to open; preserve that contract when replacing the model. Historical manifest digests are provenance rather than byte locks. Vendored Three.js r188 and required GLTFLoader helpers are served locally from `vendor/three/` with the included MIT LICENSE; preserve their compatible revision.
