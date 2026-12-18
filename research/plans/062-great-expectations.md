# Plan 062: Great Expectations (`great-expectations`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `062 / 146` |
| **Source Group** | `great-expectations` (Great Expectations) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.840`) |
| **Subject / Category** | `britain` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/britain.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/great-expectations.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/britain.md#great-expectations`](../../docs/briefs/britain.md#great-expectations) |
| **Readings Guide** | `docs/readings/britain.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/great-expectations.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/great-expectations/` | **P1 (thin)** | `book-01.json` (19.6 KiB), `geography.json` (163.4 KiB), `land.json` (46.4 KiB), `map.json` (0.4 KiB), `passages.json` (5.4 KiB), `places.json` (4.0 KiB) | `244,909 B` |
| `data/satis-house/` | **P1 (thin)** | `book-01.json` (20.8 KiB), `geography.json` (148.4 KiB), `map.json` (0.3 KiB), `passages.json` (7.7 KiB), `places.json` (1.1 KiB) | `182,489 B` |

- **Group Focused Test(s):** `tests/great-expectations.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/great-expectations.json` (write `{"group":"great-expectations"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/britain.json`, `data/works/britain.json`, `docs/readings/britain.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/great-expectations.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`great-expectations`** (`land`): preserve sheet ID `great-expectations`, book title(s) [“Great Expectations”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`satis-house`** (`elevation`): preserve sheet ID `satis-house`, book title(s) [“Great Expectations”], and every valid existing ID (19 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `britain`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `great-expectations` | Great Expectations | Charles Dickens | 1867 edition · Project Gutenberg 1400 | `direct` | `great-expectations` / Great Expectations | 70 / 70 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `great-expectations` — *Great Expectations*
- **Research question:** How does Pip become a secret benefactor before he knows his own?
- **Current opening:** In chapter 37 Pip secretly pays Clarriker £250 for Herbert’s position, half the value of his own £500 note. He promises further sums before he knows who is financing his own rise. The full instalment schedule remains uncertain.
- **Stated reading limit:** Some later payments depended on Pip inheriting property. The full schedule cannot be recovered.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 1400 · chapter 53, approach to the sluice-house · primary text (<https://www.gutenberg.org/files/1400/1400-h/1400-h.htm#chap53>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **10 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion/great-expectations.json` | 96.6 KiB | JSON keys: title, targets[1], confidence, summary, conventions{4}, edition, sourceHtmlSha256, sources[59], citations[59], gazetteer[61] |
| `research/expansion/great-expectations.md` | 14.0 KiB | Great Expectations · Reading the warp · Projection tests · Evidence and limits · Scene register |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |
| `research/verification/legacy-expansion-oracles.json` | 170.2 KiB | JSON keys: title, targets[12], summary, confidence, wave, cohort, coverage[12], counts{11}, contract{7}, operators{9} |
| `research/verification/legacy-expansion-oracles.md` | 8.3 KiB | Wave 5 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/britain.md#great-expectations`](../../docs/briefs/britain.md#great-expectations) (**Great Expectations**).
- **Brief header:** **Works** `great-expectations` · **Sheet** `great-expectations` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > One river drawn twice, one strip above the other. The upper strip is London, from Hammersmith to Greenwich, where Pip learns to be a gentleman. The lower strip is the same Thames running on to the sea, past the marsh where he fed a convict. Magwitch comes up the river to see what his money has made, and the boat that should carry him to safety goes back down it, past the marshes, into the path of a steamer.
  > **Why this one.** The book begins and ends its danger on one reach of water. Pip believes that his fortune comes from the bride in the brick house. It comes from the man on the mud. A map shows the two places only a few miles apart, on the same marsh road, and shows the river that joins them to the Temple stairs. The bride’s house gets its own sheet, below.
- **Composition note:** Chart `land`, with `"panels": { "y": [430] }`. Real ground in both strips, each with its own scale bar. Write “Scales differ” under the title. North is up in both.
- **Brief completion cues:**
  > - The same river can be followed with a finger from Hammersmith to the hulk, across the two strips.
  > - The lower right is the darkest and fullest part of the sheet.
  > - The forge, the churchyard, the Battery and the hulk can each be read without zooming.
  > - Choosing “The rowers” lights both strips.
  > - Orange appears in five places and nowhere else.
  > - Every guessed place is an estimate, with a dashed badge.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/great-expectations.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/great-expectations.json`, create `.scratch/great-expectations/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~26 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `great-expectations` | `land` (survey) | `orig` | **P1 (thin)** | `244,909 B` | `74,602 B` | `135,825 B` | `0.935` | 0 | 2 deficit(s): routes: 7 < 8; stops: 52 < 60 |
| `satis-house` | `elevation` | `orig` | **P1 (thin)** | `182,489 B` | `203,295 B` | `292,050 B` | `0.840` | 0 | 2 deficit(s): sources: 1 < 5; dirBytes: 182489 < historical p25 203295 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `satis-house` — Satis House (P1, `elevation`)

- **Directory:** `data/satis-house/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.840` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Three clocks stop at twenty minutes to nine. Across the landing from the dressing-room, the bride-cake still stands in the long room. Miss Havisham appears more than once so that we can see her point to the cake and catch fire years later. Pip imagines the figure in the brewery. Dickens gives the order of the rooms and…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `182,489 B` | **`203,295 B`** (p50: `292,050 B`) | **+20,806 B needed** | **FAIL** |
| `structures` | `654` | `>= 350` | ok | PASS |
| `routes` | `7` | `>= 6` | ok | PASS |
| `stops` | `61` | `>= 30` | ok | PASS |
| `passages` | `43` | `>= 15` | ok | PASS |
| `sources` | `1` | `>= 5` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 5`
- `dirBytes: 182489 < historical p25 203295`

**Current Content Inventory:** places/settlements: 19 (6 major) · estimates: 0 · regions: 0 · titles: 5 · details: 0 · structures: 654, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Great Expectations | 7 | 61 | 61 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `satis-house` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `satis-house`:**
1. **Expand primary bibliography (+4 minimum, from 1 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+20,806 B minimum, from 182,489 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `great-expectations` — The Thames (P1, `land`, survey)

- **Directory:** `data/great-expectations/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.935` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Follow the Thames east past Greenwich, then start again at the left of the lower strip. Each has its own scale. The banks follow the modern river. Dickens never names the village or the market town. Cooling and Rochester stand for their models. See Satis House for the rooms in Miss Havisham’s house. Dashed rings mark g…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `244,909 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `7` | `>= 8` | **+1 needed** | **FAIL** |
| `stops` | `52` | `>= 60` | **+8 needed** | **FAIL** |
| `passages` | `31` | `>= 30` | ok | PASS |
| `sources` | `6` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 7 < 8`
- `stops: 52 < 60`

**Current Content Inventory:** places/settlements: 18 (5 major) · estimates: 16 · regions: 5 · titles: 48 · details: 0 · rivers: 0, hills: 4, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Great Expectations | 7 | 52 | 52 | 1 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `great-expectations` (1 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 4 places: “Newgate”, “Gerrard Street”, “The Hummums”, “Miss Havisham’s house”

**Visual Quality & Composition Standard for `great-expectations` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `great-expectations`:**
1. **Expand character/campaign routes (+1 minimum, from 7 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+8 minimum, from 52 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Protect hard `p25` byte floor**: currently `244,909 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Clean up existing `tools/review.js` findings (1 total: Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/great-expectations patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/britain.json`, `data/plates/britain.json`, `docs/readings/britain.md`, and every existing file in `data/great-expectations/`, `data/satis-house/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/great-expectations/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/satis-house/`, `data/great-expectations/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/great-expectations.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/great-expectations.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: satis-house (elevation)
/usr/bin/python3 tools/preview.py --spec data/satis-house/map.json --out .scratch/satis-house/full
/usr/bin/python3 tools/preview.py --spec data/satis-house/map.json --crop 0,0,700,480 --out .scratch/satis-house/nw
/usr/bin/python3 tools/preview.py --spec data/satis-house/map.json --crop 700,0,700,480 --out .scratch/satis-house/ne
/usr/bin/python3 tools/preview.py --spec data/satis-house/map.json --crop 0,480,700,480 --out .scratch/satis-house/sw
/usr/bin/python3 tools/preview.py --spec data/satis-house/map.json --crop 700,480,700,480 --out .scratch/satis-house/se
/usr/bin/python3 tools/preview.py satis-house --reader --out .scratch/satis-house/reader
# Sheet: great-expectations (land)
/usr/bin/python3 tools/preview.py --spec data/great-expectations/map.json --out .scratch/great-expectations/full
/usr/bin/python3 tools/preview.py --spec data/great-expectations/map.json --crop 0,0,700,480 --out .scratch/great-expectations/nw
/usr/bin/python3 tools/preview.py --spec data/great-expectations/map.json --crop 700,0,700,480 --out .scratch/great-expectations/ne
/usr/bin/python3 tools/preview.py --spec data/great-expectations/map.json --crop 0,480,700,480 --out .scratch/great-expectations/sw
/usr/bin/python3 tools/preview.py --spec data/great-expectations/map.json --crop 700,480,700,480 --out .scratch/great-expectations/se
/usr/bin/python3 tools/preview.py great-expectations --reader --out .scratch/great-expectations/reader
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
}' great-expectations satis-house

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/great-expectations/map.json
/usr/bin/node tools/check.js --spec data/satis-house/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/great-expectations/map.json --json
/usr/bin/node tools/review.js --spec data/satis-house/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/great-expectations.test.js

# 8. Validate patches/great-expectations.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/great-expectations.json","utf8"));
if(p.group!=="great-expectations")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/great-expectations.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/britain.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `satis-house` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `great-expectations` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/great-expectations/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/great-expectations.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/great-expectations.json` (NEVER `tools/kit/write.js` or shared register files).
