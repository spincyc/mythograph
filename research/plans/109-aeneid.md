# Plan 109: The Aeneid (`aeneid`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `109 / 146` |
| **Source Group** | `aeneid` (The Aeneid) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**2 failing** to expand/remediate; **2 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/aeneid.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/aeneid.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/aeneid/` | **P2 (thin)** | `aeneid-01.json` (6.7 KiB), `aeneid-02.json` (4.2 KiB), `aeneid-03.json` (6.6 KiB), `geography.json` (2.6 KiB), `land.json` (35.0 KiB), `map.json` (0.4 KiB), `passages.json` (6.5 KiB), `places.json` (13.5 KiB) | `77,177 B` |
| `data/aeneid-genealogy/` | PASS (protect) | `geography.json` (43.1 KiB), `lineages.json` (3.7 KiB), `map.json` (0.3 KiB), `places.json` (0.5 KiB) | `48,827 B` |
| `data/aeneid-timeline/` | PASS (protect) | `aeneid-01.json` (4.5 KiB), `aeneid-02.json` (2.5 KiB), `aeneid-03.json` (4.4 KiB), `geography.json` (51.7 KiB), `map.json` (0.4 KiB), `places.json` (0.5 KiB) | `65,547 B` |
| `data/aeneid-itinerary/` | **P1 (thin)** | `geography.json` (19.5 KiB), `map.json` (0.9 KiB) | `20,939 B` |

- **Group Focused Test(s):** `tests/aeneid.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/aeneid.json` (write `{"group":"aeneid"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/aeneid.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`aeneid`** (`land`): preserve sheet ID `aeneid`, book title(s) [“Books I–IV · Carthage & the Fall of Troy”, “Books V–VI · Sicily, Cumae & the Underworld”, “Books VII–XII · War in Latium”], and every valid existing ID (29 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`aeneid-genealogy`** (`genealogy`): preserve sheet ID `aeneid-genealogy`, book title(s) [“Lineages & Key Dynasties”], and every valid existing ID (38 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`aeneid-timeline`** (`timeline:warp`): preserve sheet ID `aeneid-timeline`, book title(s) [“Books I–IV · Carthage & the Fall of Troy”, “Books V–VI · Sicily, Cumae & the Underworld”, “Books VII–XII · War in Latium”], and every valid existing ID (36 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`aeneid-itinerary`** (`diagram:itinerary`): preserve sheet ID `aeneid-itinerary`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-aeneid` | The Aeneid | Virgil | Latin text and John Dryden’s English translation | `direct` | `aeneid` | 55 / 55 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-aeneid` — *The Aeneid*
- **`work.field` (clean):** `Encounters and relationships` — The Latin Library · Virgil, Aeneid VII.475–507, Latin text (<https://www.thelatinlibrary.com/vergil/aen7.shtml>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **54 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/audit-v2/epics-audit.json` | 48.7 KiB | JSON keys: title, targets[8], baseline, summary, confidence, citations[38], scope, findings[25], coordinates[24], mercator{3} |
| `research/audit-v2/epics-audit.md` | 15.0 KiB | Two futures in the Iliad and Aeneid · Preserve the two projections · Patch register · Reading the measurements · Coverage and replay · Witness key |
| `research/audit-v2/new-collections-audit.json` | 75.2 KiB | JSON keys: title, targets[18], summary, confidence, citations[6], anchors{28}, controls{4}, sheets[18], patches[4], selfCheck |
| `research/audit-v2/new-collections-audit.md` | 3.2 KiB | Five collections at map scale · What resolves · What the bars would tell a reader · Evidence limits |
| `research/companions-v3/lineages/epic-interop.json` | 113.8 KiB | JSON keys: id, baseline, title, summary, targets[6], confidence, editions[3], anchors[37], access, integration{6} |
| `research/companions-v3/lineages/epic-interop.md` | 4.5 KiB | Three epic families / Who can cross the page? · A route for Odysseus · Where a match ends · Reader regression and replay |
| `research/expansion/aeneid.json` | 65.9 KiB | JSON keys: title, targets[1], summary, confidence, sources[2], citations[2], scope, editionNote{3}, conventions{5}, gazetteer[48] |
| `research/expansion/aeneid.md` | 2.6 KiB | The Aeneid · A voyage told from the middle · How to read the evidence · Encoding the starter · Limits and sources |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/studies-v2/winds.json` | 35.6 KiB | JSON keys: id, title, summary, targets[7], citations[8], sections[6], rows[37], plates[4], anchors[11], implementation |
| `research/studies-v2/winds.md` | 18.4 KiB | Winds, Rail Timetables & Relativistic Delay · The first shore · A wind in two directions · Mina has already read the timetable · A message that changes a ship’s course · Whose time did the journey consume? · Two clocks passing two markers · Evidence register |
| `research/studies-v3/sieges.json` | 37.1 KiB | JSON keys: id, title, number, summary, baseline, confidence, targets[7], policy{4}, locator, citations[4] |
| `research/studies-v3/sieges.md` | 15.4 KiB | Sieges, Circumvallations & Walls That Fail · The doors of the inn · Alesia belongs to whom? · A question that can only get shorter · A woman hears the tower · Count again at the temple · Primary evidence · [Caesar, Gallic War VII, W. A. McDevitte in header](https://www.gutenberg.org/cache/epub/10657/pg10657.txt) |

**Additional linked research files (36, grouped by directory):**
- `research/tours-v2/`: `futures.json`, `futures.md`, `sea.json`, `sea.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`, `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `feasts.json`, `feasts.md`, `homecomings.json`, `homecomings.md`, `omens.json`, `omens.md`, `shipwrecks.json`, `shipwrecks.md`, `underworlds.json`, `underworlds.md`
- `research/unification-v4/`: `ciphers.json`, `ciphers.md`, `frontiers.json`, `frontiers.md`, `last-stands.json`, `last-stands.md`, `migrations.json`, `migrations.md`, `mirrors.json`, `mirrors.md`, `scarcity.json`, `scarcity.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `legacy-expansion-oracles.json`, `legacy-expansion-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/aeneid.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/aeneid.json`, create `.scratch/aeneid/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~16 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**2 failing**, **2 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `aeneid` | `land` | `orig` | **P2 (thin)** | `77,177 B` | `74,602 B` | `135,825 B` | `0.967` | 0 | 1 deficit(s): coastVertices: 4 < 5 |
| `aeneid-genealogy` | `genealogy` | `orig` | PASS | `48,827 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `aeneid-timeline` | `timeline:warp` | `orig` | PASS | `65,547 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `aeneid-itinerary` | `diagram:itinerary` | `orig` | **P1 (thin)** | `20,939 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 20939 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `aeneid-itinerary` — The Aeneid · Twin Narrations & Seven-Year Voyage Marey Chart (P1, `diagram:itinerary`)

- **Directory:** `data/aeneid-itinerary/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Aeneas tells his story in Carthage
- **Current Sheet Note:** Aeneas’s banquet tale in Books II–III and the narrator’s account in Books I and IV–XII meet at one Carthage landing. Positions and bar lengths are inferred steps for layout. The text attests stays but rarely measures them. In Sicily the games begin on the ninth dawn. Nine days of feasting follow Acesta’s foundation. Ne…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `20,939 B` | **`23,148 B`** (p50: `29,005 B`) | **+2,209 B needed** | **FAIL** |
| `dirBytes` (structural) | `20,939 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `15` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `2` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `4` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `17` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 20939 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 9, populated layers: 4/4.

**Current `tools/review.js` Findings on `aeneid-itinerary` (3 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`1`): “Panel 2 · Carthage Winter & Twin Join (Books I & IV)” is 9 words
- **LOOK: Jargon** (`2`): “audit” in 1 place: “Itinerary Dossier & Confirmed Dwell Audit” ; “dossier” in 1 place: “Itinerary Dossier & Confirmed Dwell Audit”

**Visual Quality & Composition Standard for `aeneid-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `aeneid-itinerary`:**
1. **Meet hard historical `p25` byte floor (+2,209 B minimum, from 20,939 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Clean up existing `tools/review.js` findings (3 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 2: `aeneid` — The Mediterranean & the Voyage to Latium (P2, `land`)

- **Directory:** `data/aeneid/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Conformal Mercator projection of the central and eastern Mediterranean (7.4° E to 36.2° E, centered on 38.2° N) tracing the voyage of Aeneas from Troy and Mount Ida across Thrace, Delos, Crete, the Strophades, Actium, Buthrotum’s replica Troy, Sicily, Carthage, Cumae, and the Tiber mouth into Latium, alongside Dido’s e…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `77,177 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `22` | `>= 8` | ok | PASS |
| `stops` | `107` | `>= 40` | ok | PASS |
| `passages` | `34` | `>= 18` | ok | PASS |
| `sources` | `17` | `>= 5` | ok | PASS |
| `relief` | `47` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (39 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`

**Current Content Inventory:** places/settlements: 29 (15 major) · estimates: 2 · regions: 7 · titles: 26 · details: 25 · rivers: 18, hills: 8, ridges: 21.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `aeneid-01.json` | Books I–IV · Carthage & the Fall of Troy | 7 | 61 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `aeneid-02.json` | Books V–VI · Sicily, Cumae & the Underworld | 6 | 23 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `aeneid-03.json` | Books VII–XII · War in Latium | 9 | 23 | 0 | 13 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `aeneid` (17 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 1 of 6 in “Books V–VI · Sicily, Cumae & the Underworld”: Anchises ; 4 of 9 in “Books VII–XII · War in Latium”: Nisus & Euryalus, Evander, King Latinus, Mezentius & Lausus
- **LOOK: Place no journey visits** (`1`): 2 places: “Tenedos”, “Lavinium (Prospective)”
- **LOOK: Long note** (`12`): the sheet’s note is 163 words ; the note of “Aeneas” in “Books I–IV · Carthage & the Fall of Troy” is 80 words ; the note of “Anchises” in “Books I–IV · Carthage & the Fall of Troy” is 51 words *(+9 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “King Latinus” in “Books VII–XII · War in Latium”
- **LOOK: Straight quotes** (`1`): 1 text: “Dido's Citadel (Byrsa)”

**Visual Quality & Composition Standard for `aeneid` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `aeneid`:**
1. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
2. **Protect hard `p25` byte floor**: currently `77,177 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Books I–IV · Carthage & the Fall of Troy”, “Books V–VI · Sicily, Cumae & the Underworld”, “Books VII–XII · War in Latium”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (17 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `aeneid-genealogy` (`genealogy`): `48,827 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `aeneid-timeline` (`timeline:warp`): `65,547 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/aeneid patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/aeneid/`, `data/aeneid-genealogy/`, `data/aeneid-timeline/`, `data/aeneid-itinerary/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/aeneid/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/aeneid-itinerary/`, `data/aeneid/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/aeneid.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/aeneid.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: aeneid-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/aeneid-itinerary/map.json --out .scratch/aeneid-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/aeneid-itinerary/map.json --crop 0,0,700,480 --out .scratch/aeneid-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/aeneid-itinerary/map.json --crop 700,0,700,480 --out .scratch/aeneid-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/aeneid-itinerary/map.json --crop 0,480,700,480 --out .scratch/aeneid-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/aeneid-itinerary/map.json --crop 700,480,700,480 --out .scratch/aeneid-itinerary/se
/usr/bin/python3 tools/preview.py aeneid-itinerary --reader --out .scratch/aeneid-itinerary/reader
# Sheet: aeneid (land)
/usr/bin/python3 tools/preview.py --spec data/aeneid/map.json --out .scratch/aeneid/full
/usr/bin/python3 tools/preview.py --spec data/aeneid/map.json --crop 0,0,700,480 --out .scratch/aeneid/nw
/usr/bin/python3 tools/preview.py --spec data/aeneid/map.json --crop 700,0,700,480 --out .scratch/aeneid/ne
/usr/bin/python3 tools/preview.py --spec data/aeneid/map.json --crop 0,480,700,480 --out .scratch/aeneid/sw
/usr/bin/python3 tools/preview.py --spec data/aeneid/map.json --crop 700,480,700,480 --out .scratch/aeneid/se
/usr/bin/python3 tools/preview.py aeneid --reader --out .scratch/aeneid/reader
# Also test --reader --select <node|event|item|visit|journey>=<ID> on desktop & phone for interactive callouts!
```

### Phase 4 — Mandatory Automated Verification Suite
Run EVERY command below from your worktree root after your final edit. Every single command MUST pass cleanly:
```sh
# 1. Live depth, p25 byte floor, structural floors, integrity & blocked-URL check (ALL sheets in group)
/usr/bin/node -e '
const fs=require("fs"),path=require("path"),d=require("./tools/depth"),{compile}=require("./engine/spec");
const ref=JSON.parse(fs.readFileSync("research/depth-reference.json","utf8")),p25={};
for(const r of ref.sheets)(p25[r.chart]??=[]).push(r.metrics.dirBytes);
for(const [k,v] of Object.entries(p25)){v.sort((a,b)=>a-b);p25[k]=v[Math.floor(v.length*0.25)];}
for(const id of process.argv.slice(1)){
  const dir=path.join("data",id);
  const bytes=fs.readdirSync(dir).filter(f=>f.endsWith(".json")).reduce((n,f)=>n+fs.statSync(path.join(dir,f)).size,0);
  const w=compile({spec:path.join(dir,"map.json"),reliefTier:"none"}).worlds[0];
  const row=d.measure(w,bytes);
  console.log(id,"| bytes:",bytes,"/",p25[row.chart],"| weak:",row.weak.length,"| metrics:",JSON.stringify(row.metrics));
}' aeneid aeneid-genealogy aeneid-timeline aeneid-itinerary

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/aeneid/map.json
/usr/bin/node tools/check.js --spec data/aeneid-genealogy/map.json
/usr/bin/node tools/check.js --spec data/aeneid-timeline/map.json
/usr/bin/node tools/check.js --spec data/aeneid-itinerary/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/aeneid/map.json --json
/usr/bin/node tools/review.js --spec data/aeneid-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/aeneid-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/aeneid-itinerary/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/aeneid.test.js

# 8. Validate patches/aeneid.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/aeneid.json","utf8"));
if(p.group!=="aeneid")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/aeneid.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `aeneid-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `aeneid` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `aeneid-genealogy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `aeneid-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/aeneid/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/aeneid.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/aeneid.json` (NEVER `tools/kit/write.js` or shared register files).
