# Plan 053: Frankenstein (`frankenstein`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `053 / 146` |
| **Source Group** | `frankenstein` (Frankenstein) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.725`) |
| **Subject / Category** | `britain` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/britain.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/frankenstein.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/britain.md#frankenstein`](../../docs/briefs/britain.md#frankenstein) |
| **Readings Guide** | `docs/readings/britain.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/frankenstein.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/frankenstein/` | **P1 (thin)** | `book-01.json` (0.4 KiB), `geography.json` (21.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `22,794 B` |
| `data/frankenstein-pursuit/` | **P1 (thin)** | `book-01.json` (12.8 KiB), `geography.json` (95.7 KiB), `land.json` (63.5 KiB), `map.json` (0.4 KiB), `passages.json` (3.9 KiB), `places.json` (5.9 KiB) | `186,529 B` |

- **Group Focused Test(s):** `tests/frankenstein.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/frankenstein.json` (write `{"group":"frankenstein"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/britain.json`, `data/works/britain.json`, `docs/readings/britain.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/frankenstein.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`frankenstein`** (`diagram:board`): preserve sheet ID `frankenstein`, book title(s) [“Frankenstein”], and every valid existing ID (15 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`frankenstein-pursuit`** (`land`): preserve sheet ID `frankenstein-pursuit`, book title(s) [“Frankenstein”], and every valid existing ID (19 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `britain`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `frankenstein` | Frankenstein | Mary Shelley | Revised narrative · Project Gutenberg 84 · 1818 family account compared | `direct` | `frankenstein` / Frankenstein | 46 / 46 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `frankenstein` — *Frankenstein*
- **Research question:** When does Walton hear the creature without Victor speaking for him?
- **Current opening:** Victor revises Walton’s notes, especially the dialogue between Victor and the creature. Walton sees correspondence between Safie and Felix, but nothing identifies those sheets as the creature’s copies.
- **Stated reading limit:** The papers aboard cannot be identified as the creature’s copies. Walton loses sight of him before any death can be confirmed.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 84 · revised text, chapter 12, winter at the De Lacey cottage (<https://www.gutenberg.org/files/84/84-h/84-h.htm#chap12>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **26 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/blueprints/frankenstein.json` | 95.4 KiB | JSON keys: id, title, summary, starter, baseline, confidence, edition, citations[28], evidence{4}, sheets[4] |
| `research/blueprints/frankenstein.md` | 5.4 KiB | Frankenstein · What Walton can record · How to read the sheets · A claim to test · Compilation and checks |
| `research/cartography-v2/proj-europe-london-paris.json` | 52.1 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-europe-london-paris.md` | 6.9 KiB | London, Paris and the road to the Alps · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/diagrams-v3/stemma.json` | 32.6 KiB | JSON keys: title, grammar, summary, confidence, targets[3], citations[11], schema{5}, datasets[3], palette[4], selfCheck |
| `research/diagrams-v3/stemma.md` | 5.4 KiB | Stemma and parallel readings · 16 · Read across first, then down · Layout and interaction · Evidence limits |
| `research/diagrams-v4/recursion.json` | 37.2 KiB | JSON keys: id, number, grammar, title, summary, confidence, targets[3], baseline, citations[2], policy{4} |
| `research/diagrams-v4/recursion.md` | 6.2 KiB | Recursion / Where does the listener return? · Count acts of telling · Compile one event stream · Three rehearsals · Draw and navigate |
| `research/expansion/frankenstein.json` | 63.1 KiB | JSON keys: title, targets[1], confidence, summary, conventions{4}, edition, sourceHtmlSha256, sources[28], citations[28], gazetteer[59] |
| `research/expansion/frankenstein.md` | 9.8 KiB | Frankenstein · Reading the warp · Projection tests · Evidence and limits · Scene register |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/studies-v2/frames.json` | 41.7 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[9], sections[6], rows[38], plates[3], ledgers[6] |
| `research/studies-v2/frames.md` | 22.9 KiB | Nested Frames & Recursive Narrators · Reading sequence · At dawn, whose sentence breaks? · Two listeners for the barber · A listener asks for more · The subject takes the pen · The letter kept in the house · What a title page can prove |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/unification-v2/omens.json` | 36.3 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[10], citations[11] |
| `research/unification-v2/omens.md` | 15.2 KiB | Eclipses, Storms & Omens · What did anyone perceive, and who supplied the meaning? · Which skies qualify? · What could someone check? · Where does the inference enter? · Evidence register · Reading controls · Acceptance tests |

**Additional linked research files (8, grouped by directory):**
- `research/unification-v2/`: `trials.json`, `trials.md`
- `research/ux-v3/`: `dispute-inspector-ux.json`, `dispute-inspector-ux.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `legacy-expansion-oracles.json`, `legacy-expansion-oracles.md`

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/britain.md#frankenstein`](../../docs/briefs/britain.md#frankenstein) (**Frankenstein**).
- **Brief header:** **Works** `frankenstein` · **Sheet** `frankenstein` new · **Form** board · **Order** A · **Size** M
- **Brief visual concept excerpt:**
  > A section cut through the book, like a section cut through the ground. The book runs left to right, from Walton’s first letter to his last. The top layer is Walton, writing to his sister. Hanging under it, nearly as wide, is Victor, telling his life to Walton on the ship. Under Victor, in the middle, a narrower layer: the Creature, telling Victor his story by a fire in a hut on the glacier. At the bottom of that shaft lies the smallest layer: Safie’s letters to Felix, which the Creature copied in his hovel. One thin line climbs from those letters straight up through every layer to Walton, because Victor shows them to him on 26 August. At the far right, the Creature rises into Walton’s layer and speaks to him without anyone between them.
  > **Why this one.** Nobody in Frankenstein speaks to the reader directly. Every word reaches Margaret Saville inside Walton’s letters, and the Creature’s words come through two people first. The reader needs to see how deep each voice sits and for how long it holds the floor. A map would show where things happen, but not who is telling them.
- **Composition note:** Board. Across: the text, by words. The book has about 75,200 words. Run x from 40 to 1360, so one unit is about 57 words. Down: depth. Each voice hangs under the voice that carries it.
- **Brief completion cues:**
  > - At a squint, a stepped shaft goes down in the middle of the book.
  > - Each layer’s width matches its share of words, within a few units.
  > - The climbing line and the Creature’s last speech can be found without the key.
  > - The ruler can be read and gives both editions.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/frankenstein.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/frankenstein.json`, create `.scratch/frankenstein/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~35 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `frankenstein` | `diagram:board` | `orig` | **P1 (thin)** | `22,794 B` | `23,148 B` | `29,005 B` | `0.750` | 0 | 2 deficit(s): sources: 2 < 4; dirBytes: 22794 < historical p25 23148 |
| `frankenstein-pursuit` | `land` | `orig` | **P1 (thin)** | `186,529 B` | `74,602 B` | `135,825 B` | `0.725` | 0 | 4 deficit(s): routes: 3 < 8; stops: 31 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `frankenstein-pursuit` — The Pursuit to the Ice (P1, `land`)

- **Directory:** `data/frankenstein-pursuit/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.725` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** After the deaths of Elizabeth and his father, Victor follows the Creature for months. He goes down the Rhone, takes a ship bound for the Black Sea and heads north through Tartary and Russia to a frozen shore. After perhaps three weeks on the ice he sees the Creature again. Walton’s ship takes him off a floe. The sea co…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `186,529 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `31` | `>= 40` | **+9 needed** | **FAIL** |
| `passages` | `26` | `>= 18` | ok | PASS |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `relief` | `71` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `3` (94 polygons) | `>= 5` per polygon | **+2 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 31 < 40`
- `sources: 3 < 5`
- `coastVertices: 3 < 5`

**Current Content Inventory:** places/settlements: 19 (5 major) · estimates: 7 · regions: 6 · titles: 77 · details: 0 · rivers: 68, hills: 0, ridges: 3.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Frankenstein | 3 | 31 | 31 | 3 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `frankenstein-pursuit` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `frankenstein-pursuit`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+9 minimum, from 31 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Refine boxy coastline polygon(s)** (minimum polygon currently has `3` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
4. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
5. **Protect hard `p25` byte floor**: currently `186,529 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `frankenstein` — Voices within Voices (P1, `diagram:board`)

- **Directory:** `data/frankenstein/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.750` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Who speaks, to whom, for how long
- **Current Sheet Note:** Mary Shelley’s Frankenstein comes to us as letters from an explorer to his sister. Inside the letters, Victor tells his life. Inside Victor’s life, the Creature tells his. Inside the Creature’s story, a family he watches tells theirs. The deeper the voice, the more hands it passes through. The width of each voice inclu…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `22,794 B` | **`23,148 B`** (p50: `29,005 B`) | **+354 B needed** | **FAIL** |
| `spec` | `95` | `>= 50` | ok | PASS |
| `sources` | `2` | `>= 4` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 4`
- `dirBytes: 22794 < historical p25 23148`

**Current Content Inventory:** primitives: 95, mark types (8): band, axis, text, rule, shape, dot, link, key, sourced claims: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Frankenstein | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `frankenstein` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `frankenstein`:**
1. **Expand primary bibliography (+2 minimum, from 2 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+354 B minimum, from 22,794 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/frankenstein patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/britain.json`, `data/plates/britain.json`, `docs/readings/britain.md`, and every existing file in `data/frankenstein/`, `data/frankenstein-pursuit/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/frankenstein/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/frankenstein-pursuit/`, `data/frankenstein/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/frankenstein.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/frankenstein.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: frankenstein-pursuit (land)
/usr/bin/python3 tools/preview.py --spec data/frankenstein-pursuit/map.json --out .scratch/frankenstein-pursuit/full
/usr/bin/python3 tools/preview.py --spec data/frankenstein-pursuit/map.json --crop 0,0,700,480 --out .scratch/frankenstein-pursuit/nw
/usr/bin/python3 tools/preview.py --spec data/frankenstein-pursuit/map.json --crop 700,0,700,480 --out .scratch/frankenstein-pursuit/ne
/usr/bin/python3 tools/preview.py --spec data/frankenstein-pursuit/map.json --crop 0,480,700,480 --out .scratch/frankenstein-pursuit/sw
/usr/bin/python3 tools/preview.py --spec data/frankenstein-pursuit/map.json --crop 700,480,700,480 --out .scratch/frankenstein-pursuit/se
/usr/bin/python3 tools/preview.py frankenstein-pursuit --reader --out .scratch/frankenstein-pursuit/reader
# Sheet: frankenstein (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/frankenstein/map.json --out .scratch/frankenstein/full
/usr/bin/python3 tools/preview.py --spec data/frankenstein/map.json --crop 0,0,700,480 --out .scratch/frankenstein/nw
/usr/bin/python3 tools/preview.py --spec data/frankenstein/map.json --crop 700,0,700,480 --out .scratch/frankenstein/ne
/usr/bin/python3 tools/preview.py --spec data/frankenstein/map.json --crop 0,480,700,480 --out .scratch/frankenstein/sw
/usr/bin/python3 tools/preview.py --spec data/frankenstein/map.json --crop 700,480,700,480 --out .scratch/frankenstein/se
/usr/bin/python3 tools/preview.py frankenstein --reader --out .scratch/frankenstein/reader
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
}' frankenstein frankenstein-pursuit

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/frankenstein/map.json
/usr/bin/node tools/check.js --spec data/frankenstein-pursuit/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/frankenstein/map.json --json
/usr/bin/node tools/review.js --spec data/frankenstein-pursuit/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/frankenstein.test.js

# 8. Validate patches/frankenstein.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/frankenstein.json","utf8"));
if(p.group!=="frankenstein")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/frankenstein.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/britain.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `frankenstein-pursuit` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `frankenstein` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/frankenstein/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/frankenstein.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/frankenstein.json` (NEVER `tools/kit/write.js` or shared register files).
