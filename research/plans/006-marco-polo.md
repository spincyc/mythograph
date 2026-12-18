# Plan 006: The Book of Ser Marco Polo (`marco-polo`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `006 / 146` |
| **Source Group** | `marco-polo` (The Book of Ser Marco Polo) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.673`) |
| **Subject / Category** | `history` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/history.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/marco-polo.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/marco-polo.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/history.md#marco-polo`](../../docs/briefs/history.md#marco-polo) |
| **Readings Guide** | `docs/readings/history.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/marco-polo` (detached `8523c3ee`; WARNING: contains dirty `tools/kit/write.js`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/marco-polo` on older commit `8523c3ee` (with a stale `tools/kit/write.js` diff). Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/marco-polo.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/marco-polo/` | **P1 (thin)** | `book-01.json` (11.5 KiB), `geography.json` (29.9 KiB), `land.json` (22.6 KiB), `map.json` (0.9 KiB), `passages.json` (2.9 KiB), `places.json` (3.0 KiB) | `72,347 B` |
| `data/marco-polo-itinerary/` | **P0 (stub)** | `book-01.json` (0.5 KiB), `geography.json` (12.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `13,968 B` |
| `data/marco-polo-timeline/` | **P0 (stub)** | `book-01.json` (1.0 KiB), `geography.json` (13.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `15,237 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/marco-polo.js` — run `/usr/bin/node tools/generators/marco-polo.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/marco-polo.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/marco-polo.json` (write `{"group":"marco-polo"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/history.json`, `data/works/history.json`, `docs/readings/history.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/marco-polo.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`marco-polo`** (`land`): preserve sheet ID `marco-polo`, book title(s) [“The Book of Ser Marco Polo”], and every valid existing ID (14 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`marco-polo-itinerary`** (`diagram:itinerary`): preserve sheet ID `marco-polo-itinerary`, book title(s) [“The Book of Ser Marco Polo”], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`marco-polo-timeline`** (`timeline:chronicle`): preserve sheet ID `marco-polo-timeline`, book title(s) [“The Book of Ser Marco Polo”], and every valid existing ID (17 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `history`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `book-of-marco-polo` | The Book of Ser Marco Polo | Marco Polo with Rustichello of Pisa | Henry Yule · edited by Henri Cordier · two volumes | `direct` | `marco-polo` / The Book of Ser Marco Polo | 57 / 57 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `book-of-marco-polo` — *The Book of Ser Marco Polo*
- **Research question:** Who returns to Campichu after twelve chapters in the north?
- **Current opening:** The narrator resumes at Campichu. The book assigns Marco and Maffeo a year there. The Caracoron passage makes no claim of a visit. The book gives Marco four months travelling west from Cambaluc.
- **Stated reading limit:** The return to Campichu belongs to the telling. The Caracoron digression leaves Marco’s presence there unconfirmed.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg · Yule and Cordier, volume II, Book III, chapter IX, Basma narrative and editorial note 5 (<https://www.gutenberg.org/cache/epub/12410/pg12410-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **3 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/cartography-v2/proj-global-circumnavigation-silk-road.json` | 40.3 KiB | JSON keys: id, title, baseline, summary, targets[6], confidence, starters{6}, canvas[2], evidence{4}, sources{1} |
| `research/cartography-v2/proj-global-circumnavigation-silk-road.md` | 6.5 KiB | Across the date line and the Silk Roads · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v5/marco-polo.json` | 61.7 KiB | JSON keys: id, title, summary, targets[3], baseline, confidence, edition{4}, chapters[236], anchors[57], gazetteerBasis{6} |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/history.md#marco-polo`](../../docs/briefs/history.md#marco-polo) (**The Book of Ser Marco Polo**).
- **Brief header:** **Works** `book-of-marco-polo` · **Sheet** `marco-polo` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Asia from Venice to the China Sea, crossed by three journeys in three colours. Red is the road out, 1271 to 1275, over Persia, the Pamir and the deserts to the Khan’s summer palace. Gold is the Khan’s errands, a long road south-west through Cathay and the mountains of Tebet to Mien, and the canal road south to Yanju and the ports. Blue is the voyage home with the bride for Persia, round Champa, held five months on Sumatra, past Ceylon and along the coast of India to Hormos. The three make a loop, and the loop closes at Hormos. In the empty land of Africa, a panel lays out the Khan’s city of Cambaluc as Marco gives it: a square six miles a side, twelve gates, streets “just like a chess-board”, and the palace with its Green Mount.
  > **Why this one.** The book is a description of the world, but its frame is one man’s twenty-four years away, and readers lose track of where Marco went and where he only heard. Three coloured lines settle it: what lies on a line he passed through, what lies off it he reports. The Cambaluc panel gives the one place he lived, drawn from his own figures.
- **Composition note:** One map and one panel. Longitude 10° to 126.6°, latitude 56° to −10°. x = 14 + (lon − 10) × 11.6, y = 14 + (56 − lat) × 14.1. Venice is at (41, 160), Cambaluc at (1248, 241), Hormos at (561, 407), Samara on Sumatra at (1025, 730).
- **Brief completion cues:**
  > - The three colours can be told apart at arm’s length and close into one loop at Hormos.
  > - Every place on a line is on Yule’s list. Every grey place is off the lines.
  > - The Cambaluc panel shows twelve gates, the chess-board streets, the palace and the Green Mount, with a scale in miles.
  > - Squint: the deserts and the Pamir read as the hard part of the road out.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/marco-polo.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/marco-polo.json`, create `.scratch/marco-polo/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~74 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `marco-polo` | `land` | `new` | **P1 (thin)** | `72,347 B` | `74,602 B` | `135,825 B` | `0.792` | 0 | 4 deficit(s): routes: 3 < 8; stops: 23 < 40; … |
| `marco-polo-itinerary` | `diagram:itinerary` | `new` | **P0 (stub)** | `13,968 B` | `23,148 B` | `29,005 B` | `0.864` | 0 | 3 deficit(s): dirBytes: 13968 < 20480; sources: 2 < 4; … |
| `marco-polo-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `15,237 B` | `53,907 B` | `68,539 B` | `0.673` | 0 | 4 deficit(s): events: 17 < 28; routes: 1 < 5 and stops: 17 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `marco-polo-timeline` — Twelve chapters north (P0, `timeline:chronicle`)

- **Directory:** `data/marco-polo-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.673` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Read across the changes of voice. The history begins at Caracoron. When the chapter numbers reach LVI, the teller brings us back to Campichu. The last named stay is still in XLIV.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `15,237 B` | **`53,907 B`** (p50: `68,539 B`) | **+38,670 B needed** | **FAIL** |
| `events` | `17` | `>= 28` | **+11 needed** | **FAIL** |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `17` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +23 | **FAIL** |
| `sources` | `2` | `>= 6` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `events: 17 < 28`
- `routes: 1 < 5 and stops: 17 < 40`
- `sources: 2 < 6`
- `dirBytes: 15237 < historical p25 53907`

**Current Content Inventory:** events: 17, tracks: 4, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Book of Ser Marco Polo | 1 | 17 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `marco-polo-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `marco-polo-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `17` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand dated/located timeline events (+11 minimum, from 17 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Expand primary bibliography (+4 minimum, from 2 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+38,670 B minimum, from 15,237 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Book of Ser Marco Polo”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `marco-polo-itinerary` — Who stayed a year? (P0, `diagram:itinerary`)

- **Directory:** `data/marco-polo-itinerary/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.864` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Three stays in two volumes
- **Current Sheet Note:** At Acre the travellers come back with oil. At Campichu the narrator comes back to a place in the book. Look for the single year beside the names of Marco and Maffeo.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `13,968 B` | **`23,148 B`** (p50: `29,005 B`) | **+9,180 B needed** | **FAIL** |
| `dirBytes` (structural) | `13,968 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +6,512 B | **FAIL** |
| `sources` | `2` | `>= 4` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `4` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `5` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `10` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 13968 < 20480`
- `sources: 2 < 4`
- `dirBytes: 13968 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 4/4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Book of Ser Marco Polo | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `marco-polo-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `marco-polo-itinerary`:**
1. **Expand primary bibliography (+2 minimum, from 2 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+9,180 B minimum, from 13,968 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `marco-polo` — Back to Campichu (P1, `land`)

- **Directory:** `data/marco-polo/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.792` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Who returns to Campichu after twelve chapters in the north? Follow the arc from the two travellers to the pen. On the map the narrator turns pages without drawing a road. Compare the return from Jerusalem with the return from Caracoron.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `72,347 B` | **`74,602 B`** (p50: `135,825 B`) | **+2,255 B needed** | **FAIL** |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `23` | `>= 40` | **+17 needed** | **FAIL** |
| `passages` | `19` | `>= 18` | ok | PASS |
| `sources` | `19` | `>= 5` | ok | PASS |
| `relief` | `56` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (30 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 23 < 40`
- `coastVertices: 4 < 5`
- `dirBytes: 72347 < historical p25 74602`

**Current Content Inventory:** places/settlements: 14 (12 major) · estimates: 1 · regions: 3 · titles: 28 · details: 0 · rivers: 56, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Book of Ser Marco Polo | 3 | 23 | 23 | 19 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `marco-polo` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `marco-polo`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+17 minimum, from 23 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
4. **Meet hard historical `p25` byte floor (+2,255 B minimum, from 72,347 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/marco-polo patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/history.json`, `data/plates/history.json`, `docs/readings/history.md`, and every existing file in `data/marco-polo/`, `data/marco-polo-itinerary/`, `data/marco-polo-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/marco-polo/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/marco-polo.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/marco-polo.js
   git diff --stat
   /usr/bin/node tools/generators/marco-polo.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/marco-polo.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/marco-polo.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: marco-polo-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/marco-polo-timeline/map.json --out .scratch/marco-polo-timeline/full
/usr/bin/python3 tools/preview.py --spec data/marco-polo-timeline/map.json --crop 0,0,700,480 --out .scratch/marco-polo-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/marco-polo-timeline/map.json --crop 700,0,700,480 --out .scratch/marco-polo-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/marco-polo-timeline/map.json --crop 0,480,700,480 --out .scratch/marco-polo-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/marco-polo-timeline/map.json --crop 700,480,700,480 --out .scratch/marco-polo-timeline/se
/usr/bin/python3 tools/preview.py marco-polo-timeline --reader --out .scratch/marco-polo-timeline/reader
# Sheet: marco-polo-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/marco-polo-itinerary/map.json --out .scratch/marco-polo-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/marco-polo-itinerary/map.json --crop 0,0,700,480 --out .scratch/marco-polo-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/marco-polo-itinerary/map.json --crop 700,0,700,480 --out .scratch/marco-polo-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/marco-polo-itinerary/map.json --crop 0,480,700,480 --out .scratch/marco-polo-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/marco-polo-itinerary/map.json --crop 700,480,700,480 --out .scratch/marco-polo-itinerary/se
/usr/bin/python3 tools/preview.py marco-polo-itinerary --reader --out .scratch/marco-polo-itinerary/reader
# Sheet: marco-polo (land)
/usr/bin/python3 tools/preview.py --spec data/marco-polo/map.json --out .scratch/marco-polo/full
/usr/bin/python3 tools/preview.py --spec data/marco-polo/map.json --crop 0,0,700,480 --out .scratch/marco-polo/nw
/usr/bin/python3 tools/preview.py --spec data/marco-polo/map.json --crop 700,0,700,480 --out .scratch/marco-polo/ne
/usr/bin/python3 tools/preview.py --spec data/marco-polo/map.json --crop 0,480,700,480 --out .scratch/marco-polo/sw
/usr/bin/python3 tools/preview.py --spec data/marco-polo/map.json --crop 700,480,700,480 --out .scratch/marco-polo/se
/usr/bin/python3 tools/preview.py marco-polo --reader --out .scratch/marco-polo/reader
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
}' marco-polo marco-polo-itinerary marco-polo-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/marco-polo/map.json
/usr/bin/node tools/check.js --spec data/marco-polo-itinerary/map.json
/usr/bin/node tools/check.js --spec data/marco-polo-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/marco-polo/map.json --json
/usr/bin/node tools/review.js --spec data/marco-polo-itinerary/map.json --json
/usr/bin/node tools/review.js --spec data/marco-polo-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/marco-polo.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/marco-polo.js && git diff --stat

# 8. Validate patches/marco-polo.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/marco-polo.json","utf8"));
if(p.group!=="marco-polo")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/marco-polo.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/history.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `marco-polo-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `marco-polo-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `marco-polo` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/marco-polo.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/marco-polo/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/marco-polo.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/marco-polo.json` (NEVER `tools/kit/write.js` or shared register files).
