# Plan 065: The Divine Comedy (`divine-comedy`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `065 / 146` |
| **Source Group** | `divine-comedy` (The Divine Comedy) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.847`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **7 file occurrence(s)** across 7 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/divine-comedy.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/divine-comedy.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/divine-comedy/` | **P1 (thin)** | `divine-01.json` (21.5 KiB), `divine-02.json` (20.2 KiB), `divine-03.json` (19.8 KiB), `geography.json` (113.1 KiB), `land.json` (0.0 KiB), `levels.json` (17.3 KiB), `map.json` (0.5 KiB), `passages.json` (13.8 KiB), `places.json` (20.6 KiB) | `232,378 B` |
| `data/divine-comedy-timeline/` | **P2 (thin)** | `geography.json` (56.8 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-inferno.json` (5.8 KiB), `vol-02-purgatorio.json` (5.6 KiB), `vol-03-paradiso.json` (5.2 KiB) | `76,064 B` |
| `data/divine-comedy-cosmology/` | **P2 (thin)** | `geography.json` (25.0 KiB), `map.json` (0.6 KiB) | `26,154 B` |

- **Group Focused Test(s):** `tests/divine-comedy.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/divine-comedy.json` (write `{"group":"divine-comedy"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/divine-comedy.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`divine-comedy`** (`elevation`): preserve sheet ID `divine-comedy`, book title(s) [“Inferno”, “Purgatorio”, “Paradiso”], and every valid existing ID (61 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`divine-comedy-timeline`** (`timeline:clock`): preserve sheet ID `divine-comedy-timeline`, book title(s) [“Inferno”, “Purgatorio”, “Paradiso”], and every valid existing ID (46 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`divine-comedy-cosmology`** (`diagram:cosmology`): preserve sheet ID `divine-comedy-cosmology`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-divine-comedy` | The Divine Comedy | Dante Alighieri | English translation by Henry Wadsworth Longfellow | `direct` | `divine-comedy` | 100 / 100 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-divine-comedy` — *The Divine Comedy*
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Longfellow translation · Purgatorio XXVIII.7–21, 103–132 (<https://www.gutenberg.org/files/1002/1002-h/1002-h.htm#CantoII.XXVIII>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **44 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/clock-dante.json` | 10.9 KiB | JSON keys: title, summary, targets[1], confidence, observations[15], model{6}, calendar[2], wave, track, citations[13] |
| `research/chronology/clock-dante.md` | 2.5 KiB | Dante / Four horizons, one turning point · Project phases before dates · Keep calendar and witness separate |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/desert-and-cosmos.json` | 70.7 KiB | JSON keys: title, targets[5], summary, confidence, citations[6], sheets[2], selfCheck, baseline |
| `research/companions-v2/desert-and-cosmos.md` | 5.4 KiB | Dune and Dante / Reading depth from a section · Dune · Dante · trace the return before unfolding the spheres · Draw and test · Evidence limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v3/ephemeris.json` | 61.3 KiB | JSON keys: title, grammar, number, targets[3], baseline, summary, confidence, citations[9], schema{5}, datasets[3] |
| `research/diagrams-v3/ephemeris.md` | 9.0 KiB | 20 · Ephemeris · How to read the witnesses · Compiler and projection · Drawing and interaction · Color, print and verification |
| `research/diagrams/plates-orders.json` | 41.8 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[9], citations[9], plates[4] |
| `research/diagrams/plates-orders.md` | 6.2 KiB | What can a circle mean? · The Wheel of Time · The returning Age and the fading story · Inferno · Three circles and three rounds · Middle-earth · What the Ring-verse counts · Journey to the West · Five recipients, unequal offices |

**Additional linked research files (26, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/scenes-v2/`: `divine-comedy.json`, `divine-comedy.md`
- `research/tours-v2/`: `vertical.json`, `vertical.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `law.json`, `law.md`, `underworlds.json`, `underworlds.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/divine-comedy.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 7 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `divine-comedy` | data/divine-comedy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Divine_Comedy` |
| Sheet `divine-comedy` | data/divine-comedy/divine-01.json (“Inferno”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inferno_(Dante)` |
| Sheet `divine-comedy` | data/divine-comedy/divine-02.json (“Purgatorio”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Purgatorio` |
| Sheet `divine-comedy` | data/divine-comedy/divine-03.json (“Paradiso”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paradiso_(Dante)` |
| Sheet `divine-comedy-timeline` | data/divine-comedy-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Divine_Comedy` |
| Sheet `divine-comedy-timeline` | data/divine-comedy-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inferno_(Dante)` |
| Sheet `divine-comedy-cosmology` | data/divine-comedy-cosmology/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inferno_(Dante)` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/divine-comedy.json`, create `.scratch/divine-comedy/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~26 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `divine-comedy` | `elevation` | `orig` | **P1 (thin)** | `232,378 B` | `203,295 B` | `292,050 B` | `0.847` | 4 | 2 deficit(s): structures: 83 < 350; weak_citation: en.wikipedia.org |
| `divine-comedy-timeline` | `timeline:clock` | `orig` | **P2 (thin)** | `76,064 B` | `53,907 B` | `68,539 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `divine-comedy-cosmology` | `diagram:cosmology` | `orig` | **P2 (thin)** | `26,154 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `divine-comedy` — The Three Realms · Cosmos of Dante (P1, `elevation`)

- **Directory:** `data/divine-comedy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.847` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Dante Alighieri’s Ptolemaic cosmos in The Divine Comedy (Holy Week, AD 1300), stacked in the order of the journey. In the poem Hell lies beneath Jerusalem, and Mount Purgatory rises from the ocean on the opposite side of the globe (Inferno XXXIV, Purgatorio IV). The sheet folds that far side up onto one vertical axis, …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `232,378 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `83` | `>= 350` | **+267 needed** | **FAIL** |
| `routes` | `93` | `>= 6` | ok | PASS |
| `stops` | `332` | `>= 30` | ok | PASS |
| `passages` | `79` | `>= 15` | ok | PASS |
| `sources` | `17` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 83 < 350`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 61 (37 major) · estimates: 5 · regions: 12 · titles: 11 · details: 36 · structures: 83, levels: 33.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `divine-01.json` | Inferno | 32 | 150 | 0 | 31 | **NO `route.visits` — add cited visits** |
| `divine-02.json` | Purgatorio | 31 | 104 | 0 | 35 | **NO `route.visits` — add cited visits** |
| `divine-03.json` | Paradiso | 30 | 78 | 0 | 36 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `divine-comedy` (11 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 15 of 32 in “Inferno”: Virgin Mary, St. Lucia, Minos, Paolo & Francesca, Ciacco, Plutus, Filippo Argenti, Farinata degli Uberti and 7 more ; 17 of 31 in “Purgatorio”: Cato of Utica, Manfred of Sicily, Belacqua, Buonconte da Montefeltro, Pia de’ Tolomei, Nino Visconti, Currado Mala ; 20 of 30 in “Paradiso”: Piccarda Donati, Empress Constance, Emperor Justinian, Romeo of Villeneuve, Charles Martel of Anjou, Cunizza da Roma
- **LOOK: Place no journey visits** (`1`): 1 place: “Jerusalem”
- **LOOK: Long note** (`5`): the sheet’s note is 161 words ; the note of “Dante Alighieri” in “Inferno” is 58 words ; the note of “Virgil” in “Inferno” is 46 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “canonical” in 1 place: the description of “All 33 Realms”
- **LOOK: Straight quotes** (`1`): 13 texts: “St. Peter's Gate”, “Minos's Judgment Seat”, “Judecca · Lucifer's Ice-Pit” and 10 more

**Visual Quality & Composition Standard for `divine-comedy` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `divine-comedy`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/divine-comedy.json`.
2. **Deepen cutaway architectural geometry (+267 structures minimum, from 83 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
3. **Protect hard `p25` byte floor**: currently `232,378 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Inferno”, “Purgatorio”, “Paradiso”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (11 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `divine-comedy-cosmology` — The Divine Comedy · Three Circles & Three Rounds (P2, `diagram:cosmology`)

- **Directory:** `data/divine-comedy-cosmology/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cosmology`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Three Lower Circles & Three Rounds — Virgil’s Taxonomy of Force, Simple Fraud & Special Treachery
- **Current Sheet Note:** Renders Virgil’s structural explanation of the three lower circles (cerchietti) in Dante Alighieri’s Inferno XI.16–66 from outside in: Circle VII Violence subdivided into three rounds (gironi) by object (Neighbour, Self, Divinity/Nature), Circle VIII Simple Fraud violating natural human trust, and central disk Circle I…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `26,154 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `26,154 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cosmology` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `astrolabe.rings` | Support | `2` | `>= 1` | PASS | Concentric cosmological spheres/planes of the world model (minimum 1; aim for 3–6). |
| `astrolabe.nodes` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Named entities, realms, or phenomena positioned on their verified cosmological rings. |
| `spine.steps` | Support | `5` | `>= 1` | PASS | Ordered vertical/linear cosmological or narrative progression steps beside the astrolabe (minimum 1). |
| `matrix.rows` | Support | `7` | `>= 1` | PASS | CORE (>=4): Distinct structural categories, realms, or factions forming matrix rows. |
| `matrix.columns` | Support | `4` | `>= 1` | PASS | CORE (>=4): Distinct attributes, eras, or system axes forming matrix columns. |
| `legend` | Support | `3` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 6/6.

**Current `tools/review.js` Findings on `divine-comedy-cosmology` (9 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Three Lower Circles & Three Rounds — Virgil’s Taxonomy of…” is 13 words ; “Why Do Three Rounds Occupy Only One of Three Circles? · F…” is 17 words ; “VIRGIL’S TAXONOMIC DESCENT · CANTO XI.16–66 (NON-NUMERIC…” is 8 words
- **LOOK: Jargon** (`5`): “analytical” in 1 place: “ANALYTICAL QUESTION” ; “audit” in 1 place: “Canto XI Audit Matrix” ; “matrix” in 2 places: “Canto XI Audit Matrix”, “Virgil's Moral Taxonomy Matrix (XI.16–66)” *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 1 text: “Virgil's Moral Taxonomy Matrix (XI.16–66)”

**Visual Quality & Composition Standard for `divine-comedy-cosmology` (`diagram:cosmology`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `divine-comedy-cosmology`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/divine-comedy.json`.
2. **Protect hard `p25` byte floor**: currently `26,154 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (9 total: Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `divine-comedy-timeline` — The Divine Comedy · Timeline (P2, `timeline:clock`)

- **Directory:** `data/divine-comedy-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** The chart uses an April 1300 reconstruction. Hours are estimates from astronomical and liturgical cues. The widths of the phases do not measure elapsed time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `76,064 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `46` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `11` | `>= 4` | ok | PASS |
| `routes / stops` | `13` routes / `140` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `74` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 46, tracks: 4, links: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-inferno.json` | Inferno | 5 | 54 | 0 | 23 | **NO `route.visits` — add cited visits** |
| `vol-02-purgatorio.json` | Purgatorio | 4 | 45 | 0 | 26 | **NO `route.visits` — add cited visits** |
| `vol-03-paradiso.json` | Paradiso | 4 | 41 | 0 | 25 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `divine-comedy-timeline` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`4`): 8 entries in geography.sources: 0 https://digitaldante.columbia.edu/dante/divine-comedy/inferno/, 1 https://digitaldante.columbia.edu/dante/ ; 1 entry in the sources of “Inferno”: 20 https://www.gutenberg.org/files/1002/1002-h/1002-h.htm ; 2 entries in the sources of “Purgatorio”: 0 https://digitaldante.columbia.edu/dante/divine-comedy/inferno/, 1 https://www.gutenberg.org/file *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Looking Down from Gemini”, the note of “Virgin Mary” in “Paradiso”

**Visual Quality & Composition Standard for `divine-comedy-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `divine-comedy-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/divine-comedy.json`.
2. **Protect hard `p25` byte floor**: currently `76,064 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Inferno”, “Purgatorio”, “Paradiso”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/divine-comedy patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/divine-comedy/`, `data/divine-comedy-timeline/`, `data/divine-comedy-cosmology/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/divine-comedy/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/divine-comedy/`, `data/divine-comedy-cosmology/`, `data/divine-comedy-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/divine-comedy.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/divine-comedy.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: divine-comedy (elevation)
/usr/bin/python3 tools/preview.py --spec data/divine-comedy/map.json --out .scratch/divine-comedy/full
/usr/bin/python3 tools/preview.py --spec data/divine-comedy/map.json --crop 0,0,700,480 --out .scratch/divine-comedy/nw
/usr/bin/python3 tools/preview.py --spec data/divine-comedy/map.json --crop 700,0,700,480 --out .scratch/divine-comedy/ne
/usr/bin/python3 tools/preview.py --spec data/divine-comedy/map.json --crop 0,480,700,480 --out .scratch/divine-comedy/sw
/usr/bin/python3 tools/preview.py --spec data/divine-comedy/map.json --crop 700,480,700,480 --out .scratch/divine-comedy/se
/usr/bin/python3 tools/preview.py divine-comedy --reader --out .scratch/divine-comedy/reader
# Sheet: divine-comedy-cosmology (diagram:cosmology)
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-cosmology/map.json --out .scratch/divine-comedy-cosmology/full
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-cosmology/map.json --crop 0,0,700,480 --out .scratch/divine-comedy-cosmology/nw
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-cosmology/map.json --crop 700,0,700,480 --out .scratch/divine-comedy-cosmology/ne
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-cosmology/map.json --crop 0,480,700,480 --out .scratch/divine-comedy-cosmology/sw
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-cosmology/map.json --crop 700,480,700,480 --out .scratch/divine-comedy-cosmology/se
/usr/bin/python3 tools/preview.py divine-comedy-cosmology --reader --out .scratch/divine-comedy-cosmology/reader
# Sheet: divine-comedy-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-timeline/map.json --out .scratch/divine-comedy-timeline/full
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-timeline/map.json --crop 0,0,700,480 --out .scratch/divine-comedy-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-timeline/map.json --crop 700,0,700,480 --out .scratch/divine-comedy-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-timeline/map.json --crop 0,480,700,480 --out .scratch/divine-comedy-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/divine-comedy-timeline/map.json --crop 700,480,700,480 --out .scratch/divine-comedy-timeline/se
/usr/bin/python3 tools/preview.py divine-comedy-timeline --reader --out .scratch/divine-comedy-timeline/reader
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
}' divine-comedy divine-comedy-timeline divine-comedy-cosmology

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/divine-comedy/map.json
/usr/bin/node tools/check.js --spec data/divine-comedy-timeline/map.json
/usr/bin/node tools/check.js --spec data/divine-comedy-cosmology/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/divine-comedy/map.json --json
/usr/bin/node tools/review.js --spec data/divine-comedy-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/divine-comedy-cosmology/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/divine-comedy.test.js

# 8. Validate patches/divine-comedy.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/divine-comedy.json","utf8"));
if(p.group!=="divine-comedy")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/divine-comedy.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `divine-comedy` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `divine-comedy-cosmology` (`diagram:cosmology`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `divine-comedy-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/divine-comedy/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/divine-comedy.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/divine-comedy.json` (NEVER `tools/kit/write.js` or shared register files).
