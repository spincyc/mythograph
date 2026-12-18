# Plan 047: Hindoo Tales, or The Adventures of Ten Princes (`hindoo-tales`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `047 / 146` |
| **Source Group** | `hindoo-tales` (Hindoo Tales, or The Adventures of Ten Princes) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.580`) |
| **Subject / Category** | `asia` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/asia.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/hindoo-tales.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/hindoo-tales.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/asia.md#hindoo-tales`](../../docs/briefs/asia.md#hindoo-tales) |
| **Readings Guide** | `docs/readings/asia.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/hindoo-tales.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/hindoo-tales/` | **P1 (thin)** | `book-01.json` (7.6 KiB), `geography.json` (119.2 KiB), `map.json` (0.4 KiB), `passages.json` (1.5 KiB), `places.json` (2.1 KiB) | `133,925 B` |
| `data/hindoo-tales-testimony/` | **P1 (thin)** | `book-01.json` (0.4 KiB), `geography.json` (18.5 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `19,666 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/hindoo-tales.js` — run `/usr/bin/node tools/generators/hindoo-tales.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/hindoo-tales.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/hindoo-tales.json` (write `{"group":"hindoo-tales"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/asia.json`, `data/works/asia.json`, `docs/readings/asia.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/hindoo-tales.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`hindoo-tales`** (`elevation`): preserve sheet ID `hindoo-tales`, book title(s) [“Hindoo Tales, or The Adventures of Ten Princes”], and every valid existing ID (11 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hindoo-tales-testimony`** (`diagram:testimony`): preserve sheet ID `hindoo-tales-testimony`, book title(s) [“Hindoo Tales, or The Adventures of Ten Princes”], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `asia`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `hindoo-tales` | Hindoo Tales, or The Adventures of Ten Princes | Daṇḍin | P. W. Jacob · abridged English translation · Strahan, 1873 | `direct` | `hindoo-tales` / Hindoo Tales, or The Adventures of Ten Princes | 84 / 84 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `hindoo-tales` — *Hindoo Tales, or The Adventures of Ten Princes*
- **Research question:** How can Mânasâra watch his daughter marry and mistake her for an actress?
- **Current opening:** In Jacob’s abridged 1873 translation, Vidyeswara promises actors and offers ointment for clearer sight. He then conducts Avantisundari’s actual wedding to Râjavâhana.
- **Stated reading limit:** The king’s assent covers the performance. Jacob’s abridgement gives no reason to extend that assent to the marriage.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 11738 · P. W. Jacob’s 1873 translation · Marriage of Avantisundari, opening spring festival (<https://www.gutenberg.org/cache/epub/11738/pg11738.txt>)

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
| `research/expansion-v4/hindoo-tales.json` | 69.6 KiB | JSON keys: id, title, baseline, summary, confidence, targets[3], source{4}, ranking{3}, readingIndex[21], events[108] |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/asia.md#hindoo-tales`](../../docs/briefs/asia.md#hindoo-tales) (**Hindoo Tales, or The Adventures of Ten Princes**).
- **Brief header:** **Works** `hindoo-tales` · **Sheet** `ten-princes` new · **Form** map · **Order** B · **Size** M
- **Brief visual concept excerpt:**
  > Northern and central India, with the Ganges running across the top of the sheet from west to east. Ten young men leave Pushpapuri together, lose their prince in the Vindhya forest the first night, and scatter. Ten thin lines run out from one camp in the forest to ten kingdoms. Then broad red arrows run back from those kingdoms, from every side, to one city on the Ganges: Champa, where the nine come with armies to save the king of Anga and find their prince about to be trampled by an elephant.
  > **Why this one.** The book is a set of nine stories told at one reunion, and each story belongs to a different kingdom. The shape is the plot: out alone, back as kings. It could only be this book, because no other book sends ten friends to ten named kingdoms and brings them home to one bank of one river.
- **Composition note:** Real ground, north up, longitude 70.5° to 90.5° east and latitude 15.5° to 29.0° north. Draw the coasts and rivers with `map.js` from the kit. The land fills the sheet. The Bay of Bengal takes the lower right and the Arabian Sea a thin strip at the lower left.
- **Brief completion cues:**
  > - Ten thin lines leave one ring of tents, and nine red arrows meet at one banyan.
  > - Each of the ten names is on the sheet at its own kingdom.
  > - Champa is the largest name, and the elephant stands at its gate.
  > - Choosing “Râjavâhana” lights the forest, Pâtâla, Avanti and Champa in order.
  > - The story places in italics have no lines to them.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/hindoo-tales.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/hindoo-tales.json`, create `.scratch/hindoo-tales/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~45 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `hindoo-tales` | `elevation` | `new` | **P1 (thin)** | `133,925 B` | `203,295 B` | `292,050 B` | `0.580` | 0 | 5 deficit(s): routes: 4 < 6; stops: 13 < 30; … |
| `hindoo-tales-testimony` | `diagram:testimony` | `new` | **P1 (thin)** | `19,666 B` | `23,148 B` | `29,005 B` | `0.887` | 0 | 3 deficit(s): dirBytes: 19666 < 20480; sources: 1 < 4; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `hindoo-tales` — The supposed actress (P1, `elevation`)

- **Directory:** `data/hindoo-tales/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.580` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** The king looks along the gold wedge at his daughter. Peacock tails from the opening act fan out behind the later wedding (L1361–1387). Below, the garden comes earlier and the alarm later. The frames are scenes at different scales. The architecture, costumes, colours, positions and sight line are imagined. The south win…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `133,925 B` | **`203,295 B`** (p50: `292,050 B`) | **+69,370 B needed** | **FAIL** |
| `structures` | `433` | `>= 350` | ok | PASS |
| `routes` | `4` | `>= 6` | **+2 needed** | **FAIL** |
| `stops` | `13` | `>= 30` | **+17 needed** | **FAIL** |
| `passages` | `9` | `>= 15` | **+6 needed** | **FAIL** |
| `sources` | `1` | `>= 5` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 4 < 6`
- `stops: 13 < 30`
- `passages: 9 < 15`
- `sources: 1 < 5`
- `dirBytes: 133925 < historical p25 203295`

**Current Content Inventory:** places/settlements: 11 (11 major) · estimates: 0 · regions: 0 · titles: 11 · details: 4 · structures: 433, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Hindoo Tales, or The Adventures of Ten Princes | 4 | 13 | 13 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `hindoo-tales` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `hindoo-tales`:**
1. **Expand character/campaign routes (+2 minimum, from 4 to >=6)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+17 minimum, from 13 to >=30)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+6 minimum, from 9 to >=15)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Expand primary bibliography (+4 minimum, from 1 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
5. **Meet hard historical `p25` byte floor (+69,370 B minimum, from 133,925 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `hindoo-tales-testimony` — What the king agreed to (P1, `diagram:testimony`)

- **Directory:** `data/hindoo-tales-testimony/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.887` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:testimony`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `story-of-an-hour-testimony` (31,226 B), `dracula-testimony` (31,114 B), `house-of-leaves-testimony` (29,190 B)
- **Current Subtitle:** One wedding, two promises
- **Current Sheet Note:** Follow the private directions to Bâlachandrika, then compare the proposal Mânasâra hears with the ceremony he sees. The broken line to the princess marks a possible delivery. The other guests admire the likeness of the supposed actress to the princess. Select a name to follow one person.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `19,666 B` | **`23,148 B`** (p50: `29,005 B`) | **+3,482 B needed** | **FAIL** |
| `dirBytes` (structural) | `19,666 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +814 B | **FAIL** |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:testimony` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `propositions` | Support | `6` | `>= 1` | PASS | Origin factual or disputed claims whose transmission the text tracks (minimum 1). |
| `carriers` | Support | `6` | `>= 1` | PASS | Material carriers (letters, manuscripts, rumors, reports, artifacts) transmitting claims (minimum 1). |
| `witnesses` | Support | `8` | `>= 1` | PASS | Named characters or narrators observing, receiving, or contesting each carrier (minimum 1). |
| `actions` | **Core** | `17` | `>= 4` | PASS | CORE (>=4): Verified PROV-O transmission acts (dispatch, copy, conceal, disclose, misread) with locators. |
| `attributions` | Support | `4` | `>= 1` | PASS | Competing or nested attributions showing who credits which claim to whom (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 19666 < 20480`
- `sources: 1 < 4`
- `dirBytes: 19666 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 8, populated layers: 5/5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Hindoo Tales, or The Adventures of Ten Princes | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `hindoo-tales-testimony` (`diagram:testimony`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `hindoo-tales-testimony`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+3,482 B minimum, from 19,666 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/hindoo-tales patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/asia.json`, `data/plates/asia.json`, `docs/readings/asia.md`, and every existing file in `data/hindoo-tales/`, `data/hindoo-tales-testimony/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/hindoo-tales/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/hindoo-tales.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/hindoo-tales.js
   git diff --stat
   /usr/bin/node tools/generators/hindoo-tales.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/hindoo-tales.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/hindoo-tales.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: hindoo-tales (elevation)
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales/map.json --out .scratch/hindoo-tales/full
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales/map.json --crop 0,0,700,480 --out .scratch/hindoo-tales/nw
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales/map.json --crop 700,0,700,480 --out .scratch/hindoo-tales/ne
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales/map.json --crop 0,480,700,480 --out .scratch/hindoo-tales/sw
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales/map.json --crop 700,480,700,480 --out .scratch/hindoo-tales/se
/usr/bin/python3 tools/preview.py hindoo-tales --reader --out .scratch/hindoo-tales/reader
# Sheet: hindoo-tales-testimony (diagram:testimony)
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales-testimony/map.json --out .scratch/hindoo-tales-testimony/full
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales-testimony/map.json --crop 0,0,700,480 --out .scratch/hindoo-tales-testimony/nw
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales-testimony/map.json --crop 700,0,700,480 --out .scratch/hindoo-tales-testimony/ne
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales-testimony/map.json --crop 0,480,700,480 --out .scratch/hindoo-tales-testimony/sw
/usr/bin/python3 tools/preview.py --spec data/hindoo-tales-testimony/map.json --crop 700,480,700,480 --out .scratch/hindoo-tales-testimony/se
/usr/bin/python3 tools/preview.py hindoo-tales-testimony --reader --out .scratch/hindoo-tales-testimony/reader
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
}' hindoo-tales hindoo-tales-testimony

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/hindoo-tales/map.json
/usr/bin/node tools/check.js --spec data/hindoo-tales-testimony/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/hindoo-tales/map.json --json
/usr/bin/node tools/review.js --spec data/hindoo-tales-testimony/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/hindoo-tales.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/hindoo-tales.js && git diff --stat

# 8. Validate patches/hindoo-tales.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/hindoo-tales.json","utf8"));
if(p.group!=="hindoo-tales")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/hindoo-tales.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/asia.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `hindoo-tales` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `hindoo-tales-testimony` (`diagram:testimony`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/hindoo-tales.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/hindoo-tales/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/hindoo-tales.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/hindoo-tales.json` (NEVER `tools/kit/write.js` or shared register files).
