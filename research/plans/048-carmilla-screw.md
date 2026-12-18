# Plan 048: Carmilla and The Turn of the Screw (`carmilla-screw`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `048 / 146` |
| **Source Group** | `carmilla-screw` (Carmilla and The Turn of the Screw) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.584`) |
| **Subject / Category** | `stage` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stage.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/bly.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stage.md#carmilla-screw`](../../docs/briefs/stage.md#carmilla-screw) |
| **Readings Guide** | `docs/readings/stage.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/carmilla-screw.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/bly/` | **P1 (thin)** | `book-01.json` (1.9 KiB), `book-02.json` (4.8 KiB), `book-03.json` (3.8 KiB), `book-04.json` (1.5 KiB), `geography.json` (178.4 KiB), `map.json` (0.4 KiB), `passages.json` (2.0 KiB), `places.json` (5.7 KiB) | `203,295 B` |
| `data/karnstein/` | **P1 (thin)** | `book-01.json` (7.1 KiB), `geography.json` (94.9 KiB), `land.json` (4.4 KiB), `map.json` (0.4 KiB), `passages.json` (1.3 KiB), `places.json` (4.8 KiB) | `115,632 B` |

- **Group Focused Test(s):** `tests/bly.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/carmilla-screw.json` (write `{"group":"carmilla-screw"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stage.json`, `data/works/stage.json`, `docs/readings/stage.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/carmilla-screw.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`bly`** (`elevation`): preserve sheet ID `bly`, book title(s) [“June”, “Summer”, “Autumn”, “November”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`karnstein`** (`land`): preserve sheet ID `karnstein`, book title(s) [“Carmilla”], and every valid existing ID (11 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `stage`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `carmilla` | Carmilla | J. Sheridan Le Fanu | Project Gutenberg 10007 | `direct` | `karnstein` / Carmilla | 35 / 35 | clean |
| 2 | `turn-of-the-screw` | The Turn of the Screw | Henry James | Project Gutenberg 209 | `direct` | `bly` | 28 / 28 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `carmilla` — *Carmilla*
- **Research question:** How far can we follow Carmilla on Laura’s own testimony?
- **Current opening:** Laura points to the chapel door. Madame saw no return. Laura calls it the exit again in XV, but only after describing the opened grave does she credit her father’s copy of the commission report.
- **Stated reading limit:** Laura’s own sight ends at the chapel. The commission supplies the grave scene, and the imagined step leaves a return unconfirmed.
- **`work.field` (clean):** `Development and transformation` — Project Gutenberg 10007 · chapter XVI, Baron Vordenburg’s account in the novella (<https://www.gutenberg.org/cache/epub/10007/pg10007-images.html>)

#### `turn-of-the-screw` — *The Turn of the Screw*
- **Research question:** How can Mrs Grose identify Quint without seeing him at the glass?
- **Current opening:** In IV the governess sees a stranger outside. She takes his place and Mrs Grose sees her. In V Grose tries the view herself, then recognizes the valet from a description. The governess records all three moments.
- **Stated reading limit:** The governess records each exchange in pages transmitted through Douglas. Naming Quint establishes no shared sighting at the glass.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg 209 · chapters I and III, arrival and first tower sighting · primary text (<https://www.gutenberg.org/cache/epub/209/pg209-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **1 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v6/carmilla-screw.json` | 41.8 KiB | JSON keys: id, title, summary, targets[3], baseline, confidence, editions{2}, chapters[42], anchors[63], cast[25] |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stage.md#carmilla-screw`](../../docs/briefs/stage.md#carmilla-screw) (**Bly and Karnstein**).
- **Brief header:** **Works** `turn-of-the-screw` · **Sheet** `bly` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > The house at Bly cut open from front to back, between its two square crenellated towers, with the terrace and lawn before it. To the left, at a smaller scale, the church and its churchyard. To the right, the lake with an old flat-bottomed boat. Nine times a figure stands somewhere it should not: on a tower top, outside a window, on a stair, across the water, at a table. From each one a thin red line runs back to the eye of the governess, who is the only person who sees it. Mrs Grose stands beside her twice and her line of sight ends in empty air.
  > **Why this one.** The story is a set of places where someone is seen, each sighting fixed by a window, a stair or a bank of water, and each seen by one person only. Laying the sightings into the house as lines of sight shows the pattern without settling the question. Turned to the side it is still this book, because no other house has a ghost on each tower and a boat on a lake called the Sea of Azof.
- **Composition note:** Canvas 1400 × 960. Ground line y = 700. The house is drawn as a front elevation with the front wall taken away.
- **Brief completion cues:**
  > - Cover the title: the two towers, the lake and a figure at the dining-room window name the book.
  > - Red appears only as the nine lines of sight, and each ends at the governess.
  > - Mrs Grose’s two lines are grey and end short.
  > - Every sighting has its number, its chapter and its place on the season strip.
  > - Choosing “November” lights the dining-room window and nothing else.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/carmilla-screw.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/carmilla-screw.json`, create `.scratch/carmilla-screw/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~51 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `bly` | `elevation` | `orig` | **P1 (thin)** | `203,295 B` | `203,295 B` | `292,050 B` | `0.787` | 0 | 2 deficit(s): stops: 22 < 30; sources: 1 < 5 |
| `karnstein` | `land` | `orig` | **P1 (thin)** | `115,632 B` | `74,602 B` | `135,825 B` | `0.584` | 0 | 4 deficit(s): routes: 3 < 8; stops: 15 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `karnstein` — Karnstein (P1, `land`)

- **Directory:** `data/karnstein/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.584` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Laura measures the forest in Styria from her hall door. Looking out, she has west on her right. Three miles west along the road lie the ruins of Karnstein. The scale measures east and west on the forest strip. Laura’s schloss stands on a low rise. West of her gate the road crosses the stream and winds among wooded hill…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `115,632 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `15` | `>= 40` | **+25 needed** | **FAIL** |
| `passages` | `10` | `>= 18` | **+8 needed** | **FAIL** |
| `sources` | `1` | `>= 5` | **+4 needed** | **FAIL** |
| `relief` | `6` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `45` (1 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 15 < 40`
- `passages: 10 < 18`
- `sources: 1 < 5`

**Current Content Inventory:** places/settlements: 11 (7 major) · estimates: 0 · regions: 6 · titles: 45 · details: 12 · rivers: 1, hills: 5, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Carmilla | 3 | 15 | 15 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `karnstein` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `karnstein`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+25 minimum, from 15 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+8 minimum, from 10 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Expand primary bibliography (+4 minimum, from 1 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
5. **Protect hard `p25` byte floor**: currently `115,632 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `bly` — Bly (P1, `elevation`)

- **Directory:** `data/bly/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.787` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Nine times the governess looks up or out at Bly. Each red line joins her eye to someone she sees. Two share one face at the window. The sixth ends at Miles. She can only guess who is above her. Grey lines show where Mrs Grose looks for the dead. James gives the pair of towers, a twenty-minute walk to church and half a …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `203,295 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `742` | `>= 350` | ok | PASS |
| `routes` | `12` | `>= 6` | ok | PASS |
| `stops` | `22` | `>= 30` | **+8 needed** | **FAIL** |
| `passages` | `17` | `>= 15` | ok | PASS |
| `sources` | `1` | `>= 5` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 22 < 30`
- `sources: 1 < 5`

**Current Content Inventory:** places/settlements: 18 (5 major) · estimates: 0 · regions: 7 · titles: 64 · details: 7 · structures: 742, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | June | 2 | 3 | 3 | 1 | Populated (verify full-arc & ending) |
| `book-02.json` | Summer | 5 | 9 | 9 | 1 | Populated (verify full-arc & ending) |
| `book-03.json` | Autumn | 3 | 8 | 8 | 1 | Populated (verify full-arc & ending) |
| `book-04.json` | November | 2 | 2 | 2 | 1 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `bly` (3 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 1 of 2 in “June”: Peter Quint ; 2 of 5 in “Summer”: Miles, The governess ; 2 of 2 in “November”: Peter Quint, Miles

**Visual Quality & Composition Standard for `bly` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `bly`:**
1. **Expand grounded stops (+8 minimum, from 22 to >=30)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Expand primary bibliography (+4 minimum, from 1 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `203,295 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
4. **Clean up existing `tools/review.js` findings (3 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/carmilla-screw patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stage.json`, `data/plates/stage.json`, `docs/readings/stage.md`, and every existing file in `data/bly/`, `data/karnstein/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/carmilla-screw/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/karnstein/`, `data/bly/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/carmilla-screw.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/bly.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: karnstein (land)
/usr/bin/python3 tools/preview.py --spec data/karnstein/map.json --out .scratch/karnstein/full
/usr/bin/python3 tools/preview.py --spec data/karnstein/map.json --crop 0,0,700,480 --out .scratch/karnstein/nw
/usr/bin/python3 tools/preview.py --spec data/karnstein/map.json --crop 700,0,700,480 --out .scratch/karnstein/ne
/usr/bin/python3 tools/preview.py --spec data/karnstein/map.json --crop 0,480,700,480 --out .scratch/karnstein/sw
/usr/bin/python3 tools/preview.py --spec data/karnstein/map.json --crop 700,480,700,480 --out .scratch/karnstein/se
/usr/bin/python3 tools/preview.py karnstein --reader --out .scratch/karnstein/reader
# Sheet: bly (elevation)
/usr/bin/python3 tools/preview.py --spec data/bly/map.json --out .scratch/bly/full
/usr/bin/python3 tools/preview.py --spec data/bly/map.json --crop 0,0,700,480 --out .scratch/bly/nw
/usr/bin/python3 tools/preview.py --spec data/bly/map.json --crop 700,0,700,480 --out .scratch/bly/ne
/usr/bin/python3 tools/preview.py --spec data/bly/map.json --crop 0,480,700,480 --out .scratch/bly/sw
/usr/bin/python3 tools/preview.py --spec data/bly/map.json --crop 700,480,700,480 --out .scratch/bly/se
/usr/bin/python3 tools/preview.py bly --reader --out .scratch/bly/reader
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
}' bly karnstein

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/bly/map.json
/usr/bin/node tools/check.js --spec data/karnstein/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/bly/map.json --json
/usr/bin/node tools/review.js --spec data/karnstein/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/bly.test.js

# 8. Validate patches/carmilla-screw.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/carmilla-screw.json","utf8"));
if(p.group!=="carmilla-screw")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/carmilla-screw.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stage.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `karnstein` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `bly` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/carmilla-screw/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/carmilla-screw.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/carmilla-screw.json` (NEVER `tools/kit/write.js` or shared register files).
