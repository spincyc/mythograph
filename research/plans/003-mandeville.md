# Plan 003: The Travels of Sir John Mandeville (`mandeville`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `003 / 146` |
| **Source Group** | `mandeville` (The Travels of Sir John Mandeville) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.628`) |
| **Subject / Category** | `history` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/history.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/mandeville.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/mandeville.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/history.md#mandeville`](../../docs/briefs/history.md#mandeville) |
| **Readings Guide** | `docs/readings/history.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **IN-FLIGHT DIRTY WORKTREE** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/mandeville` (detached `8523c3ee`; WARNING: contains dirty `tools/kit/write.js`) |

### WARNING — Existing In-Flight Worktree Diagnostic

A prior agent partially edited `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/mandeville` (based on older commit `8523c3ee`) and stopped before finishing all sheets in this group:
- **Changed files in that worktree:** `M data/mandeville-timeline/book-01.json`, `M data/mandeville-timeline/geography.json`, `M data/mandeville-timeline/map.json`, `M tools/generators/mandeville.js`, `M tools/kit/write.js`
- **Shared-file trap:** That worktree modified `tools/kit/write.js` (a shared file). Do **NOT** carry over edits to `tools/kit/write.js` — current `feature/mythograph` already owns `tools/kit/write.js`.
- **Live measurement inside that dirty worktree (showing why it was NOT ready to merge):**
  - `mandeville`: `54,477 B` / `74,602 B` (FAIL p25 (need +20,125 B)), weak=`0`, metrics=`{"routes":3,"stops":12,"passages":9,"sources":16,"relief":12,"survey":false,"events":0,"tracks":0,"links":0,"structures":157,"spec":0,"dirBytes":54477,"coastVertices":[16]}`
  - `mandeville-itinerary`: `21,645 B` / `23,148 B` (FAIL p25 (need +1,503 B)), weak=`0`, metrics=`{"routes":0,"stops":0,"passages":0,"sources":1,"relief":0,"survey":false,"events":0,"tracks":0,"links":0,"structures":0,"spec":11,"dirBytes":21645,"layers":{"stations":13,"travelers":2,"panels":2,"samples":18}}`
  - `mandeville-timeline`: `75,513 B` / `53,907 B` (PASS p25), weak=`0`, metrics=`{"routes":5,"stops":63,"passages":0,"sources":15,"relief":0,"survey":false,"events":59,"tracks":6,"links":10,"structures":0,"spec":0,"dirBytes":75513}`
- **Required action:** Either rebase/salvage verified primary-text work cleanly onto a fresh worktree at current `feature/mythograph` HEAD (dropping `tools/kit/write.js`) OR finish **EVERY** remaining sheet and plate in this plan before handoff. **Never stop after finishing only 1 of N sheets.**

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/mandeville.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/mandeville/` | **P1 (thin)** | `book-01.json` (8.0 KiB), `geography.json` (38.9 KiB), `land.json` (2.5 KiB), `map.json` (0.7 KiB), `passages.json` (1.1 KiB), `places.json` (2.0 KiB) | `54,477 B` |
| `data/mandeville-itinerary/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `geography.json` (20.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `21,645 B` |
| `data/mandeville-timeline/` | **P0 (stub)** | `book-01.json` (0.9 KiB), `geography.json` (12.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `14,131 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/mandeville.js` — run `/usr/bin/node tools/generators/mandeville.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/mandeville.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/mandeville.json` (write `{"group":"mandeville"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/history.json`, `data/works/history.json`, `docs/readings/history.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/mandeville.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`mandeville`** (`land`): preserve sheet ID `mandeville`, book title(s) [“The Travels of Sir John Mandeville”], and every valid existing ID (7 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mandeville-itinerary`** (`diagram:itinerary`): preserve sheet ID `mandeville-itinerary`, book title(s) [“The Travels of Sir John Mandeville”], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mandeville-timeline`** (`timeline:chronicle`): preserve sheet ID `mandeville-timeline`, book title(s) [“The Travels of Sir John Mandeville”], and every valid existing ID (16 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `history`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `travels-of-mandeville` | The Travels of Sir John Mandeville | Anonymous · transmitted under the name Sir John Mandeville | Cotton version in modern spelling · Macmillan, 1900 | `direct` | `mandeville` / The Travels of Sir John Mandeville | 33 / 33 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `travels-of-mandeville` — *The Travels of Sir John Mandeville*
- **Research question:** How can pilgrims see Jerusalem for the first time twice?
- **Current opening:** In the modernized Cotton text, first sight explains Mount Joy’s name in XI and guides pilgrims in XIV. Jerusalem’s city list in X puts Jaffa 16 miles away. XIV gives 36 for a day and a half without explaining the difference.
- **Stated reading limit:** The name and the directions can describe the same first view. The text gives no common measure that reconciles the mileages.
- **`work.field` (clean):** `Development and transformation` — Project Gutenberg 782 · modernized Cotton text · chapter VII, Heliopolis temple (<https://www.gutenberg.org/cache/epub/782/pg782.txt>)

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
| `research/expansion-v5/mandeville.json` | 33.3 KiB | JSON keys: id, title, summary, baseline, targets[3], confidence, source{5}, readingIndex[35], anchors[33], chronology[4] |
| `research/studies-v3/pilgrimage.json` | 34.1 KiB | JSON keys: id, number, title, summary, confidence, baseline, targets[5], policy{4}, locator, citations[4] |
| `research/studies-v3/pilgrimage.md` | 14.8 KiB | Sacred Geographies & Pilgrimage Circuits · A supper by a post · Seeing Jerusalem twice · Seven returns and seven crossings · The distance a fan can cover · Primary evidence · [Chaucer, Canterbury Tales, D. Laing Purves edition. General Prologue only. Editor notes prose contractions at 176–185.](https://www.gutenberg.org/cache/epub/2383/pg2383.txt) · [Travels attributed to Sir John Mandeville, Macmillan 1900, David Price transcription.](https://www.gutenberg.org/cache/epub/782/pg782.txt) |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/history.md#mandeville`](../../docs/briefs/history.md#mandeville) (**The Travels of Sir John Mandeville**).
- **Brief header:** **Works** `travels-of-mandeville` · **Sheet** `mandeville-round-earth` new · **Form** board · **Order** B · **Size** M
- **Brief visual concept excerpt:**
  > Mandeville’s own diagram, drawn as he asks for it: “Be there imagined a figure that hath a great compass. And, about the point of the great compass that is clept the centre, be made another little compass.” On the left, the great circle of the firmament turning on the Lode-star at the top and the Antarctic star at the bottom, divided into twelve signs, with the little earth at its centre. A gold arc on the rim marks the part of the sky he says he has seen, from 33° south to 62° north, and the grey remainder is what he has not. On the right, the earth alone, round: Jerusalem at the top with a spear that casts no shadow, England low on the west side, Prester John’s land low on the east side, the two peoples feet against feet. Far round to the east, Paradise rises from the earth almost to the dashed circle of the moon. A dotted line runs all the way round the earth: the man who went to search the world and heard his own language at the plough.
  > **Why this one.** Chapter XX is the book’s argument, and the most famous thing in it: the earth is round, can be sailed round, and has people underneath who do not fall off. It is also the only place where the author asks for a picture. The figu
- **Composition note:** A board. Two circles side by side, a row of cards beneath.
- **Brief completion cues:**
  > - A reader can follow the proof from the five dots to the gold arc without reading the cards.
  > - The round earth shows Jerusalem on top, England and Prester John’s land opposite, and Paradise nearly touching the moon.
  > - The dotted circle goes all the way round and stops short of home.
  > - No label sits on a radial line.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/mandeville.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/mandeville.json`, create `.scratch/mandeville/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~86 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `mandeville` | `land` | `new` | **P1 (thin)** | `54,477 B` | `74,602 B` | `135,825 B` | `0.696` | 0 | 4 deficit(s): routes: 3 < 8; stops: 12 < 40; … |
| `mandeville-itinerary` | `diagram:itinerary` | `new` | **P1 (thin)** | `21,645 B` | `23,148 B` | `29,005 B` | `0.875` | 0 | 2 deficit(s): sources: 1 < 4; dirBytes: 21645 < historical p25 23148 |
| `mandeville-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `14,131 B` | `53,907 B` | `68,539 B` | `0.628` | 0 | 4 deficit(s): events: 16 < 28; routes: 1 < 5 and stops: 16 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `mandeville-timeline` — Four echoes in XIV (P0, `timeline:chronicle`)

- **Directory:** `data/mandeville-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.628` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Look down the column for XIV. A sailing, a time, a distance and a first sight all have earlier passages to compare. Switch to passage order to separate them.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `14,131 B` | **`53,907 B`** (p50: `68,539 B`) | **+39,776 B needed** | **FAIL** |
| `events` | `16` | `>= 28` | **+12 needed** | **FAIL** |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `16` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +24 | **FAIL** |
| `sources` | `1` | `>= 6` | **+5 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `events: 16 < 28`
- `routes: 1 < 5 and stops: 16 < 40`
- `sources: 1 < 6`
- `dirBytes: 14131 < historical p25 53907`

**Current Content Inventory:** events: 16, tracks: 4, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Travels of Sir John Mandeville | 1 | 16 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `mandeville-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `mandeville-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `16` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand dated/located timeline events (+12 minimum, from 16 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Expand primary bibliography (+5 minimum, from 1 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+39,776 B minimum, from 14,131 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Travels of Sir John Mandeville”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `mandeville` — Jerusalem ahead (P1, `land`)

- **Directory:** `data/mandeville/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.696` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The hill has two jobs. XI explains its name. XIV tells pilgrims where to look up. Open the stop at Mount Joy to read both. Rings mark possible sites. The eye imagines the view described in the book.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `54,477 B` | **`74,602 B`** (p50: `135,825 B`) | **+20,125 B needed** | **FAIL** |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `12` | `>= 40` | **+28 needed** | **FAIL** |
| `passages` | `9` | `>= 18` | **+9 needed** | **FAIL** |
| `sources` | `16` | `>= 5` | ok | PASS |
| `relief` | `12` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `16` (1 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 12 < 40`
- `passages: 9 < 18`
- `dirBytes: 54477 < historical p25 74602`

**Current Content Inventory:** places/settlements: 7 (7 major) · estimates: 2 · regions: 3 · titles: 21 · details: 0 · rivers: 0, hills: 12, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Travels of Sir John Mandeville | 3 | 12 | 12 | 16 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `mandeville` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `mandeville`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+28 minimum, from 12 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+9 minimum, from 9 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Meet hard historical `p25` byte floor (+20,125 B minimum, from 54,477 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `mandeville-itinerary` — In sight before arrival (P1, `diagram:itinerary`)

- **Directory:** `data/mandeville-itinerary/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.875` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** One approach names the hill
- **Current Sheet Note:** The sailing directions pause on Mount Joy. The eye marks Jerusalem in sight before the pilgrim reaches it. On the right fork from Acres the list runs from Emmaus straight to Jerusalem.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `21,645 B` | **`23,148 B`** (p50: `29,005 B`) | **+1,503 B needed** | **FAIL** |
| `dirBytes` (structural) | `21,645 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `13` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `2` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `2` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `18` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`
- `dirBytes: 21645 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 4/4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Travels of Sir John Mandeville | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `mandeville-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `mandeville-itinerary`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+1,503 B minimum, from 21,645 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/mandeville patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/history.json`, `data/plates/history.json`, `docs/readings/history.md`, and every existing file in `data/mandeville/`, `data/mandeville-itinerary/`, `data/mandeville-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/mandeville/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/mandeville.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/mandeville.js
   git diff --stat
   /usr/bin/node tools/generators/mandeville.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/mandeville.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/mandeville.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: mandeville-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/mandeville-timeline/map.json --out .scratch/mandeville-timeline/full
/usr/bin/python3 tools/preview.py --spec data/mandeville-timeline/map.json --crop 0,0,700,480 --out .scratch/mandeville-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/mandeville-timeline/map.json --crop 700,0,700,480 --out .scratch/mandeville-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/mandeville-timeline/map.json --crop 0,480,700,480 --out .scratch/mandeville-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/mandeville-timeline/map.json --crop 700,480,700,480 --out .scratch/mandeville-timeline/se
/usr/bin/python3 tools/preview.py mandeville-timeline --reader --out .scratch/mandeville-timeline/reader
# Sheet: mandeville (land)
/usr/bin/python3 tools/preview.py --spec data/mandeville/map.json --out .scratch/mandeville/full
/usr/bin/python3 tools/preview.py --spec data/mandeville/map.json --crop 0,0,700,480 --out .scratch/mandeville/nw
/usr/bin/python3 tools/preview.py --spec data/mandeville/map.json --crop 700,0,700,480 --out .scratch/mandeville/ne
/usr/bin/python3 tools/preview.py --spec data/mandeville/map.json --crop 0,480,700,480 --out .scratch/mandeville/sw
/usr/bin/python3 tools/preview.py --spec data/mandeville/map.json --crop 700,480,700,480 --out .scratch/mandeville/se
/usr/bin/python3 tools/preview.py mandeville --reader --out .scratch/mandeville/reader
# Sheet: mandeville-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/mandeville-itinerary/map.json --out .scratch/mandeville-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/mandeville-itinerary/map.json --crop 0,0,700,480 --out .scratch/mandeville-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/mandeville-itinerary/map.json --crop 700,0,700,480 --out .scratch/mandeville-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/mandeville-itinerary/map.json --crop 0,480,700,480 --out .scratch/mandeville-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/mandeville-itinerary/map.json --crop 700,480,700,480 --out .scratch/mandeville-itinerary/se
/usr/bin/python3 tools/preview.py mandeville-itinerary --reader --out .scratch/mandeville-itinerary/reader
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
}' mandeville mandeville-itinerary mandeville-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/mandeville/map.json
/usr/bin/node tools/check.js --spec data/mandeville-itinerary/map.json
/usr/bin/node tools/check.js --spec data/mandeville-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/mandeville/map.json --json
/usr/bin/node tools/review.js --spec data/mandeville-itinerary/map.json --json
/usr/bin/node tools/review.js --spec data/mandeville-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/mandeville.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/mandeville.js && git diff --stat

# 8. Validate patches/mandeville.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/mandeville.json","utf8"));
if(p.group!=="mandeville")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/mandeville.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/history.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `mandeville-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `mandeville` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `mandeville-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/mandeville.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/mandeville/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/mandeville.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/mandeville.json` (NEVER `tools/kit/write.js` or shared register files).
