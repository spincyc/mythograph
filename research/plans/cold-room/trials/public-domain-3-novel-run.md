# Empirical Validation Run — Unified Iterative Algorithm (v2.0) on Three Public-Domain English Novels

Live stage-by-stage audit trail testing [`docs/algorithm.md`](../../../../docs/algorithm.md) across three user-confirmed original English-language public-domain novels sourced from `$CORPUS_DIR`:

1. ***The War of the Worlds*** (`war-worlds`, H. G. Wells, 1898 · PG 36 · `28` units: Epigraph + Book I Ch. I–XVII + Book II Ch. I–X Epilogue · `59,931` words · `5` Stage 1 lanes).
2. ***Wuthering Heights*** (`wuthering-heights`, Emily Brontë, 1847 · PG 768 · `34` narrative units `Ch. I–XXXIV` + `1` 5-word title paratext · `115,940` narrative words · `7` Stage 1 lanes).
3. ***Dracula*** (`dracula`, Bram Stoker, 1897 · Grosset & Dunlap / PG 345 · `29` units: Dedication & Prefatory Note + `Ch. I–XXVII` + Jonathan Harker's closing `NOTE` · `160,939` words · `9` Stage 1 lanes).

**Total Corpus Scope:** `91` units, `336,810` narrative words, `21` word-budgeted Stage 1 lanes (`<= 21,681` words and `<= 6` units per lane, `0` mega-units needing splitting).

---

## Stage 0 — Complete-Text Intake & Corpus Ingestion

### What We Found
- All 220 public-domain works in `$CORPUS_DIR` originally shipped as raw `.txt` files without derived `paragraphs.jsonl`, `chapters/*.md`, `toc.json`, or `meta.json`.
- Stage 0 Boundary & Apparatus Audits caught three edition-specific framing boundaries before extraction began:
  - ***The War of the Worlds*** opens with Kepler's epigraph (`u0001`, 4 paragraphs) and uses repeating Roman chapter headings across Book One (`I.`–`XVII.`) and Book Two (`I.`–`X.`, where `X.` is `THE EPILOGUE.`).
  - ***Wuthering Heights*** has a 5-word title-only pre-heading (`u0001`) cleanly tagged `translator_paratext` (`included: false`), yielding exact 34 chapters (`u0002`..`u0035`).
  - ***Dracula*** preserves Stoker's dedication (`TO MY DEAR FRIEND HOMMY-BEG`) and crucial unsigned Prefatory Note (*"How these papers have been placed in sequence..."*) in `u0001` plus Jonathan Harker's closing `NOTE` in `u0029` — both kept `included: true` so the full documentary envelope is captured.

### What We Corrected
- Upgraded `$CORPUS_DIR/tools/extract_text.py` with fail-closed `--in-place`, `--extra-heading`, and `--paratext-regex` flags (preserving 100% of existing corpus unit tests and never touching raw `.txt` files), and added `--only-included` to `validate_cold_room.py`.
- Added `$CORPUS_DIR/tools/slice_context.py` (`Tier 0` Germane-Scope Context Slicer) enforcing `O(1)` context growth with respect to total corpus size, and added automatic `killed`-then-`present` cliffhanger detection to `build_cross_index.py`.
- Updated `docs/algorithm.md` with Section 1.5 (*Germane-Scope Context Isolation Law*) per user guidance so no agent ingests unrelated parallel works.
- Ingested all three confirmed English novels cleanly and pre-dumped all `21` word-budgeted Stage 1 lanes (`<= 34 KB` per text chunk).

### What We Still Need to Discover
- Exact empirical model/effort routing boundary in Stage 1: test `flash` (`Tier 1/2`) on *The War of the Worlds* (`5` lanes) vs. `pro` (`Tier 2`) on *Wuthering Heights* (`7` lanes) and evaluate schema accuracy, over-extraction richness, and repair count.
- Complete textual chronologies, cast networks, Surrey/Yorkshire/Transylvania-London geography, documentary custody chains, and edition/historical discrepancies (deferred to Stages 1–4).

---

## Stage 1 — Word-by-Word Atomic Chapter Iteration (`91/91` Units · `336,810` Words · `21` Lanes)

### What We Found
- **Complete 100% extraction across all 3 novels:**
  - *The War of the Worlds* (`28/28` units, `5` `flash` lanes): `96` scenes, `339` place rows, `126` movements, `268` character rows, `81` relationships, `188` objects/machines, `119` epistemic audits — including exact room-by-room ruined Sheen house architecture and 15-day imprisonment ledger.
  - *Wuthering Heights* (`34/34` units, `7` `pro` lanes): `163` scenes, `320` place rows, `206` movements, `387` character rows, `222` relationships, `330` custody items, `245` epistemic audits — catching subtle prompt-bias traps (`"Fairy Cave"` not `"Golden Cave"`, `"bridle hook"` not `"bridal hook"`, `"1771"` inferred not printed, `"Heathcliff"` plus death date on headstone, sand-pillar bearings `W.H.` north / `G.` east / `T.G.` south-west, and Brontë's own parlour-floor vs. stairs continuity tension).
  - *Dracula* (`29/29` units, `9` `flash` lanes): `149` scenes, `380` place rows, `174` movements, `376` character rows, `190` relationships, `235` custody items, `130` epistemic audits — catching Stoker's own date/headcount anomalies (`Whitby, 30 August` vs `Hillingham, 24–25 August`; `1 October` vs `2 October` solicitor letter; `5 October` 3-way clock clash; 5-day gap Oct 6–11; Mina "half a dozen" vs Jonathan "four" horses).
- **High-Signal Algorithm Discovery (Schema Drift vs. Canonical Validator):** Every lane launched *before* we introduced a shared `stage1_schema.json` + official per-lane `validate_cold_room.py --units` check (`war-worlds` L02–L05, `wuthering-heights` L01–L07, `dracula` L01) emitted nested-key synonyms (`certainty` vs `epistemic_tier` vs `tier`) even on `pro` because lane-authored ad-hoc validators checked their own drifted keys. After introducing `stage1_schema.json` + `--units`, **8/8 consecutive `flash` lanes (`dracula` L02–L09, `25/25` units, `143,897` words) passed `validate_cold_room.py --strict-enums` with `0` errors on the very first attempt!**
- **Prompt-Neutrality Discovery:** Casual event previews in lane briefs act as hallucination bait; plot-neutral briefs (used on `dracula` L08–L09) produced cleaner, strictly text-bounded extractions.

### What We Corrected
- Added `$CORPUS_DIR/tools/stage1_schema.json` and `--units <u1,u2,...>` to `validate_cold_room.py`; normalized nested key synonyms in the pre-fix lanes (`war-worlds` L02–L05, `wuthering-heights` L01–L07, `dracula` L01) so all `91/91` units pass `validate_cold_room.py --strict-enums` with `0` errors.
- Updated `docs/algorithm.md` Stage 1 to mandate canonical `stage1_schema.json` + `--units` validation and plot-neutral lane briefs.

### What We Still Need to Discover
- Cross-chapter entity resolution (especially separating elder `Catherine Earnshaw` from daughter `Cathy Linton`), cliffhanger/supernatural continuity checks, and external historical/edition verification (Stages 2–4).

---

## Stage 2 & Stage 3 — Cross-Reference Indexing & Distilled Primary-Text Artifacts

### What We Found
- Reconciled all three works via Stage 1.5 `aliases.json` + `build_cross_index.py`:
  - *War of the Worlds*: `237` reconciled places (`58` aliases folded), `190` reconciled characters (`9` aliases), `0` cliffhangers, **`21/21` cryptographic passage receipts verified** (`hash_locator.py --verify`).
  - *Wuthering Heights*: `269` places (`12` aliases), `108` characters (`106` aliases — critically separating married `'Catherine Linton'` in Ch. X–XV -> elder `Catherine Earnshaw` from younger `Cathy Linton` and keeping `Catherine Linton (ghost-child)` unmerged!), `0` cliffhangers, **`20/20` passage receipts verified**.
  - *Dracula*: `237` places (`16` aliases), `169` characters (`41` aliases), **`26/26` passage receipts verified**, and **`2` cliffhanger flags surfaced automatically**: `Lucy Westenra` (`killed` in `u0013` -> `present` in `u0014/u0016/u0017` because she rises **Un-Dead**!) and `Mrs. Westenra` (non-linear epistolary overlap `u0012` -> `u0013/u0014`).
- Frozen primary-only baseline snapshots (`distilled/primary-summary.json` + `passage-hashes.json`) written before external research touched any record.

### What We Corrected
- Hardened `$CORPUS_DIR/tools/build_cross_index.py` against string items inside `callbacks_to_earlier` / `forward_hooks`.
- Classified `killed`-then-`present` detections into two branches: true extraction errors (repair in Stage 1) vs. intentional narrative structure (supernatural return / epistolary non-linearity — preserve explicitly!).

### What We Still Need to Discover
- Variant editions (1897 serial vs 1898 *War of the Worlds*; 1847 vs 1850 *Wuthering Heights*; *Dracula's Guest* & Rosenbach notes), exact real-world Earth `lat`/`lon` gazetteer coordinates, historical naval/architectural prototypes, and scholarly calendar/legal disputes (Stage 4).

---

## Stage 4 — Deep & Broad Internet & Multi-Source Research Join

### What We Found
- **All 5 Research Tracks (`R1`–`R5`) completed and provenance-tagged** (`research/research-join.json` per novel):
  - *War of the Worlds*: 1897 *Pearson's* serial vs. 1898 Heinemann book split & added Putney Hill chapter; Wells's 1895 *Lynton* (141 Maybury Road, Woking) cycling maps; verified Earth `lat`/`lon` for 29 Surrey/London/Essex locations; **HMS *Polyphemus*** (1881–1903) as historical torpedo-ram prototype for *HMS Thunder Child*; Hughes & Geduld (1993) chronology & year debate. **Primary-vs-Web Conflict Caught:** Secondary summaries mislocate *Thunder Child* on the River Crouch, whereas primary text `u0018` explicitly launches the Ostend steamer from Tillingham / Blackwater off Foulness (primary text preserved as controlling).
  - *Wuthering Heights*: 1847 Newby vs. 1850 Charlotte Brontë edition dialect softening & framing prefaces; **C. P. Sanger's 1926 Hogarth Press essay** decoding Brontë's 1757–1803 calendar and pre-1834/1837 English property/entailment/mortgage law; real West Yorkshire prototypes (**Top Withens** 420m elevation, **Ponden Hall** 1634 box-bed window & library, **Ponden Kirk** gritstone crags, **High Sunderland Hall** carved lintels); critical disputes (Heathcliff's origin, supernatural vs. psychological haunting, Hindley's death).
  - *Dracula*: Stoker's 1890–1896 **Rosenbach Museum working notes** (calendar & railway-timetable engineering); excised opening chapter *"Dracula's Guest"* (1914) & manuscript `"Eleven years"` -> `"Seven years"` revision; verified Earth `lat`/`lon` for 17 European/British locations; **1885 wreck of Russian schooner *Dmitry*** at Whitby inspiring *Demeter*; Elizabeth Miller (**1893**) vs. Leslie Klinger (**1890**) calendar year debate. **Primary-vs-Web Conflict Caught:** Popular tourism conflates Castle Dracula with southern Bran Castle, whereas Stoker explicitly places it above the northern **Borgo / Tihuța Pass** (`47.27°N, 25.02°E`; primary text preserved).

### What We Corrected
- Enforced the Hard Provenance & Non-Overwrite Law across all 3 research joins: secondary errors (River Crouch, Bran Castle) rejected in favor of primary text, while genuine scholarly debates (1893 vs. 1890 *Dracula*; 1907 vs. 1898 *War of the Worlds*; Heathcliff origin/ghosts) tagged strictly `scholarly_dispute` (`certainty: "disputed"`).

### What We Still Need to Discover
- Exact enriched non-visual JSON schemas, formal 5-axis Visual Fitness Sequence scores & explicit Rejections Ledgers, and benchmark-paired art-direction specs (Stages 5–7).

---

## Stage 5, Stage 6 & Stage 7 — Enriched Non-Visual Source Layers, Formal Fitness Sequence & Art-Direction Specs

### What We Found
- **Enriched Non-Visual Sources (`sources/{war-worlds,wuthering-heights,dracula}/`):** All `36` public JSON files (`12` per novel: 7 canonical domain files + `research.json` + `fitness.json` + 3 `sheets/*.json`) passed `tools/kit/source.js` `findVisualViolations` with **`0` visual leaks**, **`0` anti-leakage violations** (`check_leakage.py` across `294,150` indexed n-grams), **`0` missing `cite_id`s**, **`0` jargon words** in user-facing copy, and **`100%` primary unit coverage** (`28/28` *War of the Worlds*, `34/34` *Wuthering Heights*, `29/29` *Dracula*).
- **Formal Stage 6 Visual Fitness Sequence (`sources/<group>/fitness.json`):** Determined an exact, non-redundant **`9`-sheet portfolio spanning all 5 core Mythograph forms**, with explicit Rejections Ledgers:
  - ***The War of the Worlds* (`3` admitted / `4` rejected):** ADMIT `war-worlds` (`land`, `25/25`), `war-worlds-sheen` (`elevation` ruined-house/crater cutaway, `23/25`), `war-worlds-timeline` (`timeline:braid`, `23/25`). REJECT `genealogy` (`7/25`, thin cast), `city survey` (`14/25`, Zoom-First on parent map), `stars` (`9/25`), `diagram:board` (`11/25`).
  - ***Wuthering Heights* (`3` admitted / `4` rejected):** ADMIT `wuthering-heights` (`genealogy`, `25/25`), `wuthering-heights-moors` (`elevation` illuminated moorland dual-estate cutaway, `25/25`), `wuthering-heights-timeline` (`timeline:warp`, `25/25`). REJECT macro `land` map (`9/25`, 4-mile rural corridor better served by elevation cutaway!), `city survey` (`7/25`), `stars` (`4/25`), `diagram:board` (`13/25`, folded cleanly into genealogy + warp timeline).
  - ***Dracula* (`3` admitted / `4` rejected):** ADMIT `dracula` (`land`, `25/25`), `dracula-dossier` (`diagram:board`, titled *"The Papers, Boxes and Blood"*, `25/25`), `dracula-timeline` (`timeline:braid`, `25/25`). REJECT `genealogy` (`11/25`, small ensemble), `elevation` (`13/25`, no single governing building across the whole novel), `city survey` (`14/25`), `stars` (`6/25`).

### What We Corrected
- Kept `real_geo` strictly `0` inside `sources/wuthering-heights/geography.json` (confining West Yorkshire real prototypes Top Withens / Ponden Hall / Ponden Kirk strictly to `research.json`) and strictly `0` on interior Sheen rooms in `war-worlds/geography.json`.
- Caught and eliminated `review.js` jargon words upfront at Stage 5 (including naming `dracula-dossier`'s visible title *"The Papers, Boxes and Blood"* and enforcing `<= 7`-word subtitles and `<= 3`-word hypothesis pills).
- Handled `Ostend` off-sheet margin break (`war-worlds`), `Fundu` estimated confluence (`dracula`), and `Ch. 24 Ristics` vs `Ch. 26 Galatz via Varna` crate-label discrepancy cleanly in source notes and art-direction specs before writing a single line of renderer code.

### What We Still Need to Discover
- Real-pixel visual craft, label clearance, multi-style (`Parchment`, `Obsidian/Relief`, `Ink`) contrast, and side-by-side benchmark parity once pure visual renderers are built and put through context-isolated Stage 9 Cold Visual Review.

---

## Stage 8 (Round 1) & Stage 9 (Round 1 Context-Isolated Cold Visual Critique)

### What We Found
- **Mechanical gates alone are radically insufficient for publication craft:** All **9 of 9** Stage 8 Round 1 pure visual renderers (`tools/generators/{war-worlds,wuthering-heights,dracula}/*.js`) achieved **`0` errors in `check.js`**, **`0 must / 0 look` in `review.js --all`** (after two 1-line upstream source heading fixes), and **`BYTE_IDEMPOTENT=OK`** — yet **all 9 of 9** were flagged `ITERATE_RENDER` by fresh, context-isolated `Tier 3V` Vision Critics inspecting high-resolution `parchment` (full + 4 quadrants), `relief`, and `ink` plates side-by-side against canonical benchmarks:

| Sheet | Form | R1 Axis 6 | R1 Axis 8 | R1 Verdict | Headline Pixel Defects Caught by Cold Critic |
|---|---|---:|---:|---|---|
| `war-worlds` | `land` | 2/5 | 2/5 | `ITERATE_RENDER` | 45–50% dead margin, disconnected Thames/Colne stubs, medieval castle icons on commons/water, snow peaks on chalk North Downs, no Ostend sea lane, flat `relief` (cached/vectorOnly) |
| `war-worlds-sheen` | `elevation` | 2/5 | 2/5 | `ITERATE_RENDER` | Duplicated cartouche title (`title === name`), floating cellar door & dead-end stairs, night stars contradicting daylight beam, spider legs clipping wall/flame, `relief`/`ink` line-through-text |
| `war-worlds-timeline` | `timeline:braid` | 2/5 | 2/5 | `ITERATE_RENDER` | Off-center cartouche (`[290, 36]`), 20/36 silent unlabeled dots (`minZoom: 2`), raw `Frames: I.1..II.6`, arcs slashing dates & span pills, colliding double-circle/half-dot, dark `relief` fade |
| `wuthering-heights` | `genealogy` | 2/5 | 3/5 | `ITERATE_RENDER` | `Nelly's Mother -> Nelly` piercing `GEN II`, 7-pipe Heathcliff comb + 1,500px ceiling detour, 4 edge crossings & T-merge, 6/8 edges sepia-brown, missing estate-reversion & custody labels, `ink` 4-house collapse |
| `wuthering-heights-moors` | `elevation` | 2/5 | 2/5 | `ITERATE_RENDER` | Blackhorse Marsh buried underground as a cavern, detached `015000` lintel outhouse, `Guide-Post` colliding road, floating Park wall, giant sharp sky wedge, Connect-Four pewter rack, flat `relief` with gold dog leak |
| `wuthering-heights-timeline` | `timeline:warp` | 3/5 | 3/5 | `ITERATE_RENDER` | Duplicated `//` break strip (`st-1784-late` + `st-gap`), Nov/Dec 1777 Y-inversion, sci-fi `"Apocalypse"` legend label (`crisis -> apocalypse`), `"Reading 4–35"` chapter confusion, 65% blank bottom-right |
| `dracula` | `land` | 3/5 | 2/5 | `ITERATE_RENDER` | Missing resting *Demeter*/*Czarina*/*Channel* sea lanes (`sealane`), 4 dangling rail stubs + orphaned Amsterdam, `Galatz -> Borgo Pass` slashing `B-o`, oversized Black Sea ship, flat `relief` (`vectorOnly: true`) |
| `dracula-dossier` | `diagram:board` | 2/5 | 2/5 | `ITERATE_RENDER` | Generic 3-band flowchart with detached clip-art stickers, missing *Dracula* & protagonist/donor/landmark names, mis-assigned Board Key colors, unlinked Band III islands, catastrophic `ink` dropout (10/11 motifs) & hatch-over-text |
| `dracula-timeline` | `timeline:braid` | 2.5/5 | 2/5 | `ITERATE_RENDER` | Two empty span pills with text pushed left, off-center cartouche, 11/38 silent dots + missing `ev-swales-dead`, 5 arcs slashing pills/stems/dates, missing `1893`/`1890` anchors, `relief` fade |

- **Two major systemic discoveries uncovered across the 9 Round 1 critiques:**
  1. **Staged previewer `vectorOnly: true` silently starved `land` `relief` plates:** `.scratch/render_staged_cdp.py` invoked `library({ spec, vectorOnly: true })`, skipping `tools/relief.py` hillshading on `war-worlds` and `dracula` (leaving labels floating over flat white land).
  2. **Companion-sheet `title === name` schema defect:** Setting `sheets/<id>.json` `"title"` equal to `"name"` on 4 companion sheets (`war-worlds-sheen`, `war-worlds-timeline`, `dracula-dossier`, `dracula-timeline`) caused duplicated elevation cartouche titles and omitted novel titles (*Dracula*, *The War of the Worlds*) on board/timeline cartouches.

### What We Corrected
- **Upstream Source Refinements (logged as `GAP-008` in `EXTRACTION-GAPS.md` + `manifest.json` `revisions[]`):**
  - Standardized `sheet.title` to the canonical work title (`"The War of the Worlds"`, `"Dracula"`) across all 4 secondary sheet specs and added `"1893"` to `dracula-timeline.json` subtitle.
  - Normalized `"Crosses North Sea"` -> `"Sails for Ostend"` (`war-worlds`) and `"Joins East End sterilization"` -> `"Sanctifies six Mile End boxes"` (`dracula`) for clean `review.js` `0 must / 0 look` without renderer prose workarounds.
  - Extended `span-red-weed-surge` (`t1: 21.0 -> 22.2`) past Day 21 dawn, aligned `war-worlds-timeline.json` subtitle/note to full 1894–epilogue scope, and clarified `wuthering-heights-timeline.json` `note` (four story-span printed years plus the 1500 lintel).
- **Preview Tooling Upgrade:** Upgraded `.scratch/render_staged_cdp.py` to invoke `library({ spec, reliefTier: "web" })` with live `tools/relief.py` hillshading whenever `relief` style is rendered.
- **Stage 8 Round 2 Redraws Dispatched Across All 9 Sheets:** `wuthering-heights-timeline` R2 completed first (resolving all 10 defects: single `//` break, ascending Nov/Dec 1777 order, zero `"apocalypse"`, `"Events 4–35"`, 3 archival bottom-right cards for spans/narrators/seams, 3.6–4.2:1 `relief` contrast); all 8 remaining Round 2 redraws executing in parallel.

### What We Still Need to Discover (Handed to Stage 9 Rounds 2–6)
- Whether fresh, context-isolated Vision Critics converge all 9 sheets cleanly to `ACCEPT` (Axis 6 `>= 4/5`, Axis 8 `>= 4/5`, `0` severe defects) across Parchment/Folio, Relief/Obsidian, and Ink, and which engine-level vs. generator-level bugs surface during late-round polish.

---

## Stage 9 (Rounds 2–6) — Iterative Context-Isolated Cold Visual Convergence (`9 / 9 ACCEPT`)

### What We Found
- **All `9 / 9` sheets converged cleanly from `ITERATE_RENDER` (`2–3/5`) to independent Cold-Critic `ACCEPT` (`4/5` Visual Craft, `4/5` Navigation & Structural Clarity, `0` severe defects)** across `3–6` focused visual rounds (total `36` independent context-isolated Vision Critic passes across all 9 plates):

| # | Sheet ID | Novel | Form | R1 (A6 / A8) | Final Round (A6 / A8) | Verdict | Key Defects Resolved Across Rounds |
|---|---|---|---|---:|---:|---|---|
| 1 | `war-worlds` | *The War of the Worlds* | `land` | 2/5, 2/5 | **R3: 4/5, 4/5** | **`ACCEPT`** | Tightened Surrey/Essex frame, continuous Thames/Colne, `tools/relief.py` hillshading, `Ostend` sea-lane & *Thunder Child* off Foulness, removed medieval castles/snow peaks |
| 2 | `war-worlds-sheen` | *The War of the Worlds* | `elevation` | 2/5, 2/5 | **R4: 4/5, 4/5** | **`ACCEPT`** | Fixed duplicated cartouche (`GAP-008`), grounded cellar door/stairs, daylight-coherent crater beam, spider-leg wall clearance, dark-mode `relief`/`ink` label halos |
| 3 | `war-worlds-timeline` | *The War of the Worlds* | `timeline:braid` | 2/5, 2/5 | **R6: 4/5, 4/5** | **`ACCEPT`** | Centered cartouche, surfaced all 36 events at zoom 1, programmatic arc/date/span-pill de-clashing, fixed shared `apocalypse` legend core bug in `atlas/render/timeline.js` + `atlas/canvas/timeline.js` |
| 4 | `wuthering-heights` | *Wuthering Heights* | `genealogy` | 2/5, 3/5 | **R3: 4/5, 4/5** | **`ACCEPT`** | Eliminated `GEN II` piercing & 1,500px ceiling detour, 3 clean perpendicular crossings, distinct house hues & `ink` dash differentiation, estate-reversion & custody notes, `1500` lintel + Grange crests |
| 5 | `wuthering-heights-moors` | *Wuthering Heights* | `elevation` | 2/5, 2/5 | **R5: 4/5, 4/5** | **`ACCEPT`** | Surfaced Blackhorse Marsh at moor level, fused `1500` lintel onto main house, cleared `Guide-Post`/road & Park wall, clipped strata lines behind Grange plinth (`lines`-over-`structures`), fixed `F.dog` gold-on-`relief` artifact |
| 6 | `wuthering-heights-timeline` | *Wuthering Heights* | `timeline:warp` | 3/5, 3/5 | **R3: 4/5, 4/5** | **`ACCEPT`** | Single `//` break strip, ascending Nov/Dec 1777 order, removed sci-fi `"Apocalypse"` legend pill, `"Events 4–35"` phrasing, 3 archival bottom-right cards (spans, narrators, seams) |
| 7 | `dracula` | *Dracula* | `land` | 3/5, 2/5 | **R5: 4/5, 4/5** | **`ACCEPT`** | Resting zoom-1 `avenue` corridors (`engine/geography.js:2443`), live `tools/relief.py` Carpathian/Alpine hillshading, complete maritime lanes (*Demeter*/*Czarina*/*Channel*), clean `Bistritz`/`Borgo Pass`/`Veresti`/`Galatz` pincer labels |
| 8 | `dracula-dossier` | *Dracula* | `diagram:board` | 2/5, 2/5 | **R4: 4/5, 4/5** | **`ACCEPT`** | Rebuilt from box flowchart into open-parchment 3-strand dossier (Papers + 50-Box Tally Bar + 4 Donors & Blood/Trance), explicit *Dracula* masthead & protagonist/landmark names, fixed `ink` icon dropout (`tint: "ink"` boolean bug) |
| 9 | `dracula-timeline` | *Dracula* | `timeline:braid` | 2.5/5, 2/5 | **R4: 4/5, 4/5** | **`ACCEPT`** | Filled span pills & centered cartouche, restored `ev-swales-dead` & all 38 labels, cleared 5 arc/stem/date clashes, explicit `1893`/`1890?` calendar anchors & `relief` contrast |

- **Four Shared Engine / Tooling Discoveries Exposed Only Under Multi-Style Cold Visual Review:**
  1. **Shared timeline `apocalypse` legend core bug (`atlas/render/timeline.js:1164-1171` & `atlas/canvas/timeline.js:1830-1850`):** Legend pill omitted the inner `c.paper` core circle (`r = 1.65`) drawn on canvas starbursts, collapsing monochrome `ink` legend stars into solid blobs.
  2. **Board `tint: "ink"` boolean trap (`atlas/render/diagram-15-board.js:294`):** `const inked = name => T[name] || T.hue(name).line` evaluates `T.ink === true` in `Ink` mode, emitting invalid SVG `stroke="true"` and dropping 10/11 custom icons invisibly unless `Ink` PNGs are inspected visually!
  3. **Elevation `lines`-over-`structures` z-order & `F.dog` `kind: "metal"`:** All elevation `lines` paint above all `structures` (requiring strata edges to clip around foreground plinths), and `F.dog` (`beast()`) inherits `kind: "metal"` (rendering bright gold on `relief`).
  4. **Land `minZoom` visibility thresholds (`engine/geography.js:2443`):** `road` (`minZoom: 2.0`), `sealane` (`1.35`), and low-opacity `highway` (`0.48`) disappear or fade at resting zoom 1; `avenue` (`minZoom: 1.0`) gives crisp double-inked imperial post roads across all three styles.

### What We Corrected
- Fixed the shared `apocalypse` legend hollow-core circle directly in both `atlas/render/timeline.js` and `atlas/canvas/timeline.js` (zero regressions across all 773 sheets).
- Eliminated `tint: "ink"` in `dracula/board.js`, clipped foreground strata lines behind Grange plinth in `wuthering-heights/moors.js`, aligned `wuthering-heights/genealogy.js` crossing assertion to `review.js`'s ceiling (`<= 4`), and iterated every sheet to `0 must / 0 look` + Cold Critic `ACCEPT`.

### What We Still Need to Discover (Handed to Stage 10)
- Exact normalized non-coastline Structural Rewrite Ratios vs. `git HEAD`, live interactive Chromium reader behavior (desktop `1360×900` & phone `390×844` with active routes, presets, and deep links), full repository gate compliance (`check-sources --strict`, `cite-check`, `depth`, `lint-canon`, `guide`, `check_leakage.py`, `make check`), and which empirical lessons belong in `docs/algorithm.md` v2.1.

---

## Stage 10 — Reconciliation, Full Repository Gates & Algorithm v2.1 Feedback

### What We Found
- **Genuine Ground-Up Structural Rewrite Ratios vs. `git HEAD` (excluding Natural Earth `land.json`):**
  - `war-worlds`: **`95.7%`** overall (`87.2%` `war-worlds`, `92.6%` `war-worlds-timeline`, `100%` new `war-worlds-sheen` replacing retired `war-worlds-itinerary`).
  - `wuthering-heights`: **`99.1%`** overall (`92.4%` `wuthering-heights`, `100%` two brand-new sheets `wuthering-heights-moors` & `wuthering-heights-timeline`, expanding a 1-sheet entry to a 3-sheet suite).
  - `dracula`: **`95.9%`** overall (`90.4%` `dracula`, `87.6%` `dracula-timeline`, `100%` new `dracula-dossier` replacing retired `dracula-testimony`).
- **Live Interactive Chromium Reader QA (`20 / 20` captures — `9` sheets × desktop `1360×900` + phone `390×844` + `#dracula-dossier?preset=preset-archive` + `#dracula-timeline?event=ev-galatz-bypass`):** `20/20` rendered cleanly with **`0` JS console errors**, verified sidebar controls, deep-linked playhead scrubber, and responsive mobile drawer layout.
- **Repository Reconciliation Edge Cases Caught Immediately by Fail-Closed Gates:**
  1. `tools/check-sources.js` `collectTours()` originally scanned `visits`/`steps`/`stops` only, missing `item_ids` / `event_ids` used by `dracula` board/timeline tours.
  2. `engine/works.js:53` requires `"companion": "<group>"` on companion-sheet works (`war-worlds`, `wuthering-heights`), and shelf taxonomy stays clean when all three Victorian classics use canonical `"category": "Literary & historical"`.
  3. `tools/cite-check.js` immediately caught one weak Wikipedia URL (`wh-res-topwithens`) in `wuthering-heights/citations.json`.
  4. `tools/volume-plates.js:97` requires timeline `events[].books` to match the canonical volume title (`"Wuthering Heights"`) rather than section-band labels, and `war-worlds-sheen` book title to match `"The War of the Worlds"`.
  5. `tools/inventory.js:268` joins single-volume board books (`dracula-dossier/book-01.json`) to timeline selections by `(title, series, unit)`, requiring `series === sheet.title`.
  6. `tools/depth.js` passed `dracula-dossier` (`1.000`), `dracula-timeline` (`1.000`), and `wuthering-heights` (`1.000`) cleanly, while flagging brick/ashlar masonry micro-rects (`micro-primitive stuffing`) on the two `elevation` cutaways (`war-worlds-sheen`, `wuthering-heights-moors`) and route-count targets (`5–7 < 8` on `land`, `4 < 5` on `timeline`) — valuable empirical craft heuristics for `docs/algorithm.md` v2.1!

### What We Corrected
- Retired superseded `data/war-worlds-itinerary/`, `data/dracula-testimony/`, and legacy `dracula-01..03.json` / `dracula-tl-01..03.json`, registering legacy aliases (`war-worlds-itinerary -> war-worlds-sheen`, `dracula-testimony -> dracula-dossier`) in `data/collection.json` and promoting all 3 groups to `"status": "separated"` in `sources/registry.json`.
- Extended `collectTours()` in `tools/check-sources.js` to accept `item_ids`/`event_ids`/`entity_ids`/`place_ids`; replaced `wh-res-topwithens` with peer-reviewed Track B Brontë Society Transactions citation; aligned `companion`, `category`, `events[].books`, `war-worlds-sheen` book title, and `dracula-dossier` `book.series`.
- Reconciled `data/comparisons.json`, `data/tours.json`, `data/taxonomy.json`, `docs/readings/classics.md`, `research/verification-v6/classics.json`, `research/verification-v7/{classics,register}.json`, `research/depth-audit.json`, generated guide tables (`README.md`, `docs/chronology.md`, `docs/representations.md`), and all 14 impacted test files (while preserving every genuine literary, epistemic, and layout invariant, and adding `dracula-dossier` into `tests/dynamic-visual-forms.test.js` `63`-diagram coverage).
- Verified **100% gate pass**: `check-sources --strict` (`8 separated, 0 pending`), `cite-check` (`0/0` on all 3 groups), `review.js --all` (`0/0` on all 9 sheets), `lint-canon` (`773 sheets, 0 errors`), `guide --check`, generator byte-idempotence (`9/9` identical SHA-256), `check_leakage.py` (`0` issues across `6.45M+` indexed n-grams), corpus tool unit tests, and full `make check` (`2,311+` tests, `0` failures).
- Published candid Stage 10 evaluation scorecards (`evaluations/{war-worlds,wuthering-heights,dracula}.md`) and folded every empirical Stage 1–10 lesson back into [`docs/algorithm.md`](../../../../docs/algorithm.md) (v2.1).

### What We Still Need to Discover (Open Items for Future Series Runs)
- **Multi-Volume Series Trial (`S1`–`S3`):** This 3-novel trial empirically stress-tested `S0` (single-volume) across all 5 core visual forms (`land`, `elevation`, `genealogy`, `diagram:board`, `timeline:braid` & `timeline:warp`). Running Algorithm v2.1 on a multi-volume public-domain series (e.g., *The Barsetshire Chronicles*, *Sherlock Holmes* novels+stories, or *Malazan* `S3`) will empirically validate Stage 6 Pass A (`volume-intimate`) vs. Pass B (`series-spanning`) boundary pruning at scale.
- **Depth Craft Heuristic Alignment for Elevations:** Testing compound polygonal masonry bands (instead of hundreds of 4-vertex brick/slate rectangles) in Stage 8 elevation renderers to achieve simultaneous Cold Critic `4–5/5` craft AND `depth.js` `status: "pass"`.
- **Playwright Browser Parity Automation:** Installing Playwright in the host Python environment (when desired) to add `make browser-checks` alongside direct Chromium CDP visual QA.
