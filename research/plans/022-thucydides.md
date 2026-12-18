# Plan 022: Thucydides, History of the Peloponnesian War (`thucydides`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `022 / 146` |
| **Source Group** | `thucydides` (Thucydides, History of the Peloponnesian War) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.833`) |
| **Subject / Category** | `history` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/history.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/thucydides.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/thucydides.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/history.md#thucydides`](../../docs/briefs/history.md#thucydides) |
| **Readings Guide** | `docs/readings/history.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/thucydides.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/thucydides/` | **P1 (thin)** | `book-01.json` (7.2 KiB), `geography.json` (19.6 KiB), `land.json` (31.3 KiB), `map.json` (0.6 KiB), `passages.json` (1.1 KiB), `places.json` (1.6 KiB), `shores.json` (27.6 KiB) | `91,225 B` |
| `data/thucydides-itinerary/` | **P1 (thin)** | `book-01.json` (0.5 KiB), `geography.json` (23.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,688 B` |
| `data/thucydides-timeline/` | **P0 (stub)** | `book-01.json` (1.8 KiB), `geography.json` (30.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `33,293 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/thucydides.js` — run `/usr/bin/node tools/generators/thucydides.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/thucydides.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/thucydides.json` (write `{"group":"thucydides"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/history.json`, `data/works/history.json`, `docs/readings/history.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/thucydides.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`thucydides`** (`land`): preserve sheet ID `thucydides`, book title(s) [“Thucydides, History of the Peloponnesian War”], and every valid existing ID (8 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`thucydides-itinerary`** (`diagram:itinerary`): preserve sheet ID `thucydides-itinerary`, book title(s) [“Thucydides, History of the Peloponnesian War”], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`thucydides-timeline`** (`timeline:chronicle`): preserve sheet ID `thucydides-timeline`, book title(s) [“Thucydides, History of the Peloponnesian War”], and every valid existing ID (48 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `history`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `peloponnesian-war` | Thucydides, History of the Peloponnesian War | Thucydides | Richard Crawley · Project Gutenberg 7142 · eight books | `direct` | `thucydides` / Thucydides, History of the Peloponnesian War | 54 / 54 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `peloponnesian-war` — *Thucydides, History of the Peloponnesian War*
- **Research question:** Which changes first after Melos falls, the book or the war year?
- **Current opening:** Crawley’s chapter XVIII heading announces year seventeen. Yet the Melians surrender and Athens resolves to sail to Sicily in winter sixteen. The narrator closes that year only at lines 12536–12538.
- **Stated reading limit:** The heading anticipates the season. Reading the book boundary as a change of year would separate two events in one winter.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Crawley translation, Book II, chapter VIII, closing account of the Achelous (<https://www.gutenberg.org/cache/epub/7142/pg7142-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **4 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/cartography-v2/proj-classical-aegean-near-east.json` | 57.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{1} |
| `research/cartography-v2/proj-classical-aegean-near-east.md` | 7.0 KiB | From the Aegean to Persia and Gaul · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v5/thucydides.json` | 78.8 KiB | JSON keys: id, title, summary, baseline, targets[3], confidence, source{8}, readingRule, books[8], chapters[26] |
| `research/expansion-v5/thucydides.md` | 6.2 KiB | Thucydides / The winter between two books · Plate 1 · A war reckoned by seasons · Plate 2 · Whom did the retreat count? · Plate 3 · When information arrives |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/history.md#thucydides`](../../docs/briefs/history.md#thucydides) (**Thucydides, History of the Peloponnesian War**).
- **Brief header:** **Works** `peloponnesian-war` · **Sheet** `syracuse` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > A plan of Syracuse in 414 and 413 BC, large: the high triangle of Epipolae, the city on the shore, the Great Harbour below. Two sets of walls race each other across it. The Athenian wall, in red, runs out from a round fort in the middle and is meant to close round the city from sea to sea. It is finished in the south and never finished in the north. Black Syracusan counter-walls strike out from the city to cut it, three times, and the third succeeds. Below, the harbour fills with ships and its mouth is shut by a row of hulls moored side by side. Two smaller panels on the right follow the voyage out and the retreat to the river where it ends.
  > **Why this one.** Thucydides calls this the greatest action of the war, and he tells it as a contest of walls: who builds faster, and where one line crosses the other. A plan makes that visible as nothing else can. Cover the title, and the unfinished red ring and the blocked harbour name the book.
- **Composition note:** Three panels. Separator at x = 962. “Scales differ” under the title.
- **Brief completion cues:**
  > - The red ring, open at its north end, and the black third wall crossing past that end are the first things seen.
  > - Nineteen numbered events stand on the plan in story order.
  > - The harbour mouth is shut by a drawn row of hulls.
  > - The retreat panel shows two lines parting, one ending at the olive ground and one at the river.
  > - Every wall on the plan is marked as an estimate in its note.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/thucydides.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/thucydides.json`, create `.scratch/thucydides/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~60 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `thucydides` | `land` | `new` | **P1 (thin)** | `91,225 B` | `74,602 B` | `135,825 B` | `0.626` | 0 | 4 deficit(s): routes: 3 < 8; stops: 10 < 40; … |
| `thucydides-itinerary` | `diagram:itinerary` | `new` | **P1 (thin)** | `24,688 B` | `23,148 B` | `29,005 B` | `0.875` | 0 | 1 deficit(s): sources: 1 < 4 |
| `thucydides-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `33,293 B` | `53,907 B` | `68,539 B` | `0.833` | 0 | 2 deficit(s): sources: 1 < 6; dirBytes: 33293 < historical p25 53907 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `thucydides-timeline` — A winter across two books (P0, `timeline:chronicle`)

- **Directory:** `data/thucydides-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.833` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** At Melos the link from Book VI runs all the way to winter. The heading already says seventeen. Only after the close of year sixteen do the envoys return for the vote.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `33,293 B` | **`53,907 B`** (p50: `68,539 B`) | **+20,614 B needed** | **FAIL** |
| `events` | `48` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `48` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +0 | PASS (aim for both) |
| `sources` | `1` | `>= 6` | **+5 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 6`
- `dirBytes: 33293 < historical p25 53907`

**Current Content Inventory:** events: 48, tracks: 3, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Thucydides, History of the Peloponnesian War | 1 | 48 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `thucydides-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `thucydides-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `48` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand primary bibliography (+5 minimum, from 1 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+20,614 B minimum, from 33,293 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Thucydides, History of the Peloponnesian War”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `thucydides` — The fleet sails in summer (P1, `land`)

- **Directory:** `data/thucydides/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.626` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The book changes first. The upper pictures imagine the siege and the decision at Athens. Below, the ships leave in summer seventeen. The sea lanes show direction only. Modern shores, rivers and approximate mountain belts follow Natural Earth. Locality marks follow Pleiades under CC BY 3.0.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `91,225 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `10` | `>= 40` | **+30 needed** | **FAIL** |
| `passages` | `6` | `>= 18` | **+12 needed** | **FAIL** |
| `sources` | `13` | `>= 5` | ok | PASS |
| `relief` | `19` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (59 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 10 < 40`
- `passages: 6 < 18`
- `coastVertices: 4 < 5`

**Current Content Inventory:** places/settlements: 8 (5 major) · estimates: 0 · regions: 2 · titles: 16 · details: 0 · rivers: 5, hills: 4, ridges: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Thucydides, History of the Peloponnesian War | 3 | 10 | 10 | 13 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `thucydides` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `thucydides`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+30 minimum, from 10 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+12 minimum, from 6 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
5. **Protect hard `p25` byte floor**: currently `91,225 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `thucydides-itinerary` — The road out of Syracuse (P1, `diagram:itinerary`)

- **Directory:** `data/thucydides-itinerary/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.875` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Two divisions on the retreat
- **Current Sheet Note:** Nicias reaches the Erineus on the day Demosthenes surrenders. Only the following day does he learn what has happened. Select the horseman to follow his check on the story.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `24,688 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `24,688 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `12` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `2` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `3` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `18` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 4/4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Thucydides, History of the Peloponnesian War | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `thucydides-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `thucydides-itinerary`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `24,688 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/thucydides patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/history.json`, `data/plates/history.json`, `docs/readings/history.md`, and every existing file in `data/thucydides/`, `data/thucydides-itinerary/`, `data/thucydides-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/thucydides/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/thucydides.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/thucydides.js
   git diff --stat
   /usr/bin/node tools/generators/thucydides.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/thucydides.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/thucydides.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: thucydides-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/thucydides-timeline/map.json --out .scratch/thucydides-timeline/full
/usr/bin/python3 tools/preview.py --spec data/thucydides-timeline/map.json --crop 0,0,700,480 --out .scratch/thucydides-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/thucydides-timeline/map.json --crop 700,0,700,480 --out .scratch/thucydides-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/thucydides-timeline/map.json --crop 0,480,700,480 --out .scratch/thucydides-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/thucydides-timeline/map.json --crop 700,480,700,480 --out .scratch/thucydides-timeline/se
/usr/bin/python3 tools/preview.py thucydides-timeline --reader --out .scratch/thucydides-timeline/reader
# Sheet: thucydides (land)
/usr/bin/python3 tools/preview.py --spec data/thucydides/map.json --out .scratch/thucydides/full
/usr/bin/python3 tools/preview.py --spec data/thucydides/map.json --crop 0,0,700,480 --out .scratch/thucydides/nw
/usr/bin/python3 tools/preview.py --spec data/thucydides/map.json --crop 700,0,700,480 --out .scratch/thucydides/ne
/usr/bin/python3 tools/preview.py --spec data/thucydides/map.json --crop 0,480,700,480 --out .scratch/thucydides/sw
/usr/bin/python3 tools/preview.py --spec data/thucydides/map.json --crop 700,480,700,480 --out .scratch/thucydides/se
/usr/bin/python3 tools/preview.py thucydides --reader --out .scratch/thucydides/reader
# Sheet: thucydides-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/thucydides-itinerary/map.json --out .scratch/thucydides-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/thucydides-itinerary/map.json --crop 0,0,700,480 --out .scratch/thucydides-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/thucydides-itinerary/map.json --crop 700,0,700,480 --out .scratch/thucydides-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/thucydides-itinerary/map.json --crop 0,480,700,480 --out .scratch/thucydides-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/thucydides-itinerary/map.json --crop 700,480,700,480 --out .scratch/thucydides-itinerary/se
/usr/bin/python3 tools/preview.py thucydides-itinerary --reader --out .scratch/thucydides-itinerary/reader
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
}' thucydides thucydides-itinerary thucydides-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/thucydides/map.json
/usr/bin/node tools/check.js --spec data/thucydides-itinerary/map.json
/usr/bin/node tools/check.js --spec data/thucydides-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/thucydides/map.json --json
/usr/bin/node tools/review.js --spec data/thucydides-itinerary/map.json --json
/usr/bin/node tools/review.js --spec data/thucydides-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/thucydides.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/thucydides.js && git diff --stat

# 8. Validate patches/thucydides.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/thucydides.json","utf8"));
if(p.group!=="thucydides")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/thucydides.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/history.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `thucydides-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `thucydides` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `thucydides-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/thucydides.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/thucydides/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/thucydides.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/thucydides.json` (NEVER `tools/kit/write.js` or shared register files).
