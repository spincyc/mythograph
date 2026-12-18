# Plan 002: Herodotus, Histories (`herodotus`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `002 / 146` |
| **Source Group** | `herodotus` (Herodotus, Histories) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.627`) |
| **Subject / Category** | `history` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/history.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/herodotus.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/herodotus.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/history.md#herodotus`](../../docs/briefs/history.md#herodotus) |
| **Readings Guide** | `docs/readings/history.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **IN-FLIGHT DIRTY WORKTREE** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/herodotus` (detached `8523c3ee`; WARNING: contains dirty `tools/kit/write.js`) |

### WARNING — Existing In-Flight Worktree Diagnostic

A prior agent partially edited `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/herodotus` (based on older commit `8523c3ee`) and stopped before finishing all sheets in this group:
- **Changed files in that worktree:** `M data/herodotus/book-01.json`, `M data/herodotus/geography.json`, `M data/herodotus/land.json`, `M data/herodotus/map.json`, `M data/herodotus/nile.json`, `M data/herodotus/passages.json`, `M data/herodotus/places.json`, `M tools/generators/herodotus.js`, `M tools/kit/write.js`, `?? data/herodotus/aegean.json`
- **Shared-file trap:** That worktree modified `tools/kit/write.js` (a shared file). Do **NOT** carry over edits to `tools/kit/write.js` — current `feature/mythograph` already owns `tools/kit/write.js`.
- **Live measurement inside that dirty worktree (showing why it was NOT ready to merge):**
  - `herodotus`: `139,973 B` / `74,602 B` (PASS p25), weak=`0`, metrics=`{"routes":14,"stops":72,"passages":56,"sources":40,"relief":10,"survey":false,"events":0,"tracks":0,"links":0,"structures":113,"spec":0,"dirBytes":139973,"coastVertices":[779,53,27,6,9,5,6,9,16,9,9,9,11,12,11,6,7,7,6,7,14,12,12,13,14,22,8,8,12,9,9,7,5,7,5,8,7,11,11,7,5,20,25,22,69,8,110]}`
  - `herodotus-itinerary`: `18,921 B` / `23,148 B` (FAIL p25 (need +4,227 B)), weak=`0`, metrics=`{"routes":0,"stops":0,"passages":0,"sources":1,"relief":0,"survey":false,"events":0,"tracks":0,"links":0,"structures":0,"spec":10,"dirBytes":18921,"layers":{"stations":11,"travelers":3,"panels":3,"samples":17}}`
  - `herodotus-timeline`: `17,612 B` / `53,907 B` (FAIL p25 (need +36,295 B)), weak=`0`, metrics=`{"routes":1,"stops":21,"passages":0,"sources":1,"relief":0,"survey":false,"events":21,"tracks":3,"links":4,"structures":0,"spec":0,"dirBytes":17612}`
- **Required action:** Either rebase/salvage verified primary-text work cleanly onto a fresh worktree at current `feature/mythograph` HEAD (dropping `tools/kit/write.js`) OR finish **EVERY** remaining sheet and plate in this plan before handoff. **Never stop after finishing only 1 of N sheets.**

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/herodotus.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/herodotus/` | **P0 (stub)** | `book-01.json` (6.4 KiB), `geography.json` (28.1 KiB), `land.json` (3.8 KiB), `map.json` (0.6 KiB), `nile.json` (3.5 KiB), `passages.json` (1.3 KiB), `places.json` (2.3 KiB) | `47,090 B` |
| `data/herodotus-itinerary/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `geography.json` (17.9 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `18,921 B` |
| `data/herodotus-timeline/` | **P0 (stub)** | `book-01.json` (1.1 KiB), `geography.json` (15.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `17,612 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/herodotus.js` — run `/usr/bin/node tools/generators/herodotus.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/herodotus.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/herodotus.json` (write `{"group":"herodotus"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/history.json`, `data/works/history.json`, `docs/readings/history.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/herodotus.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`herodotus`** (`land`): preserve sheet ID `herodotus`, book title(s) [“Histories”], and every valid existing ID (7 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`herodotus-itinerary`** (`diagram:itinerary`): preserve sheet ID `herodotus-itinerary`, book title(s) [“Histories”], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`herodotus-timeline`** (`timeline:chronicle`): preserve sheet ID `herodotus-timeline`, book title(s) [“Histories”], and every valid existing ID (21 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `history`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `histories-herodotus` | Herodotus, Histories | Herodotus | G. C. Macaulay · The History of Herodotus · books I–IX | `direct` | `herodotus` / Histories | 67 / 67 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `histories-herodotus` — *Herodotus, Histories*
- **Research question:** How can Nitetis go from being sent to Cambyses to being his mother?
- **Current opening:** In the Persian report at III.1, Cambyses asks Amasis for his daughter. Amasis sends Nitetis, daughter of Apries, as his own. Egyptians in III.2 attribute the request to Cyrus and name Nitetis as Cambyses’ mother. Herodotus rejects this, reaffirming Cassandane from II.1.
- **Stated reading limit:** Each mother belongs with a particular version of the request. Neither account establishes that Amasis fathered Nitetis.
- **`work.field` (clean):** `Development and transformation` — Herodotus, Histories · Macaulay translation · II.93, closing lines on Nile flooding (<https://www.gutenberg.org/cache/epub/2707/pg2707.txt>)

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
| `research/cartography-v2/proj-classical-aegean-near-east.json` | 57.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{1} |
| `research/cartography-v2/proj-classical-aegean-near-east.md` | 7.0 KiB | From the Aegean to Persia and Gaul · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v5/herodotus.json` | 66.8 KiB | JSON keys: id, title, summary, targets[3], baseline, confidence, edition{3}, indexRule, indexExceptions{7}, books[9] |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/history.md#herodotus`](../../docs/briefs/history.md#herodotus) (**Herodotus, Histories**).
- **Brief header:** **Works** `histories-herodotus` · **Sheet** `herodotus` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > The earth as Herodotus describes it, on true ground, with detail thick in the middle and rumour at the rim. Real coasts carry his peoples, placed by his own days of travel. At the edges stand the marvels he reports and mostly doubts: gold-digging ants, winged serpents, one-eyed men and griffins, men who turn into wolves, air full of feathers. Through the middle runs one red road, Xerxes’ army from Cappadocia to Athens. Two smaller panels on the right enlarge the war in the Aegean and Egypt up the Nile, the two places he tells at greatest length.
  > **Why this one.** The book is an inquiry into the whole inhabited earth, written so that the war between Greeks and Persians can be understood. No other history in the register maps both the edge of the known world and a single campaign. Small marks show where he says he went himself, and the eye sees at once that the marvels lie beyond them.
- **Composition note:** Three panels, “Scales differ” under the title. Separator at x = 962.
- **Brief completion cues:**
  > - The red road is the first thing seen, and it runs from Cappadocia into the Aegean panel.
  > - The rim reads as a ring of drawn peoples and marvels, and the land under it fades to paper.
  > - Six eyes, no more, mark where Herodotus says he went.
  > - The dotted Nile runs west across Libya and the dotted Ister runs west to Pyrene, so the reader sees his symmetry.
  > - The Egypt panel shows the river from the sea to Elephantine with every place in its table.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/herodotus.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/herodotus.json`, create `.scratch/herodotus/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~82 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `herodotus` | `land` | `new` | **P0 (stub)** | `47,090 B` | `74,602 B` | `135,825 B` | `0.627` | 0 | 5 deficit(s): routes: 3 < 8; stops: 11 < 40; … |
| `herodotus-itinerary` | `diagram:itinerary` | `new` | **P1 (thin)** | `18,921 B` | `23,148 B` | `29,005 B` | `0.862` | 0 | 3 deficit(s): dirBytes: 18921 < 20480; sources: 1 < 4; … |
| `herodotus-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `17,612 B` | `53,907 B` | `68,539 B` | `0.688` | 0 | 4 deficit(s): events: 21 < 28; routes: 1 < 5 and stops: 21 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `herodotus` — The daughter of Apries (P0, `land`)

- **Directory:** `data/herodotus/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.627` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** III.1–2 · The gold portraits show Nitetis beside the son in the Persian story and beside the father in the Egyptian story. The broken line marks disputed maternity. Costumes are imagined. At Saïs in III.16 the Egyptians tell of another substitution by Amasis. The map gives selected sites, with schematic bends between k…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `47,090 B` | **`74,602 B`** (p50: `135,825 B`) | **+27,512 B needed** | **FAIL** |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `11` | `>= 40` | **+29 needed** | **FAIL** |
| `passages` | `8` | `>= 18` | **+10 needed** | **FAIL** |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `4` | `>= 6` | **+2 needed** | **FAIL** |
| `coastVertices` (min polygon) | `73` (1 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 11 < 40`
- `passages: 8 < 18`
- `relief: 4 < 6`
- `dirBytes: 47090 < historical p25 74602`

**Current Content Inventory:** places/settlements: 7 (7 major) · estimates: 0 · regions: 2 · titles: 27 · details: 0 · rivers: 4, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Histories | 3 | 11 | 11 | 5 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `herodotus` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `herodotus`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+29 minimum, from 11 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+10 minimum, from 8 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Build grounded physical terrain relief (+2 minimum, from 4 to >=6)**: add distinct text-verified `rivers`, `hills`, and `ridges` in `land.json` that shape the journeys and reflect the book's actual geography.
5. **Meet hard historical `p25` byte floor (+27,512 B minimum, from 47,090 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `herodotus-timeline` — The march interrupted (P0, `timeline:chronicle`)

- **Directory:** `data/herodotus-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.688` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** II.1 and III.1 describe one expedition. Between them Herodotus goes to the limits of his own knowledge of Egypt. Each break skips passages. Read the two requests in order and see how far back the Egyptian reply reaches.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,612 B` | **`53,907 B`** (p50: `68,539 B`) | **+36,295 B needed** | **FAIL** |
| `events` | `21` | `>= 28` | **+7 needed** | **FAIL** |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `21` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +19 | **FAIL** |
| `sources` | `1` | `>= 6` | **+5 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `events: 21 < 28`
- `routes: 1 < 5 and stops: 21 < 40`
- `sources: 1 < 6`
- `dirBytes: 17612 < historical p25 53907`

**Current Content Inventory:** events: 21, tracks: 3, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Histories | 1 | 21 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `herodotus-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `herodotus-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `21` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand dated/located timeline events (+7 minimum, from 21 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Expand primary bibliography (+5 minimum, from 1 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+36,295 B minimum, from 17,612 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Histories”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `herodotus-itinerary` — The army divides (P1, `diagram:itinerary`)

- **Directory:** `data/herodotus-itinerary/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.862` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Two forces leave Thebes. One reaches Memphis.
- **Current Sheet Note:** Read from the king’s approach to Egypt to the failed expeditions. The embassy has its own passage. At III.26 Herodotus turns back to the force detached at Thebes. Its trail ends with a story told by the Ammonians. III.61 calls the king’s stay in Egypt long and gives no count of days.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `18,921 B` | **`23,148 B`** (p50: `29,005 B`) | **+4,227 B needed** | **FAIL** |
| `dirBytes` (structural) | `18,921 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +1,559 B | **FAIL** |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `11` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `3` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `3` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `17` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 18921 < 20480`
- `sources: 1 < 4`
- `dirBytes: 18921 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 4/4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Histories | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `herodotus-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `herodotus-itinerary`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+4,227 B minimum, from 18,921 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/herodotus patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/history.json`, `data/plates/history.json`, `docs/readings/history.md`, and every existing file in `data/herodotus/`, `data/herodotus-itinerary/`, `data/herodotus-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/herodotus/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/herodotus.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/herodotus.js
   git diff --stat
   /usr/bin/node tools/generators/herodotus.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/herodotus.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/herodotus.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: herodotus (land)
/usr/bin/python3 tools/preview.py --spec data/herodotus/map.json --out .scratch/herodotus/full
/usr/bin/python3 tools/preview.py --spec data/herodotus/map.json --crop 0,0,700,480 --out .scratch/herodotus/nw
/usr/bin/python3 tools/preview.py --spec data/herodotus/map.json --crop 700,0,700,480 --out .scratch/herodotus/ne
/usr/bin/python3 tools/preview.py --spec data/herodotus/map.json --crop 0,480,700,480 --out .scratch/herodotus/sw
/usr/bin/python3 tools/preview.py --spec data/herodotus/map.json --crop 700,480,700,480 --out .scratch/herodotus/se
/usr/bin/python3 tools/preview.py herodotus --reader --out .scratch/herodotus/reader
# Sheet: herodotus-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/herodotus-timeline/map.json --out .scratch/herodotus-timeline/full
/usr/bin/python3 tools/preview.py --spec data/herodotus-timeline/map.json --crop 0,0,700,480 --out .scratch/herodotus-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/herodotus-timeline/map.json --crop 700,0,700,480 --out .scratch/herodotus-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/herodotus-timeline/map.json --crop 0,480,700,480 --out .scratch/herodotus-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/herodotus-timeline/map.json --crop 700,480,700,480 --out .scratch/herodotus-timeline/se
/usr/bin/python3 tools/preview.py herodotus-timeline --reader --out .scratch/herodotus-timeline/reader
# Sheet: herodotus-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/herodotus-itinerary/map.json --out .scratch/herodotus-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/herodotus-itinerary/map.json --crop 0,0,700,480 --out .scratch/herodotus-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/herodotus-itinerary/map.json --crop 700,0,700,480 --out .scratch/herodotus-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/herodotus-itinerary/map.json --crop 0,480,700,480 --out .scratch/herodotus-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/herodotus-itinerary/map.json --crop 700,480,700,480 --out .scratch/herodotus-itinerary/se
/usr/bin/python3 tools/preview.py herodotus-itinerary --reader --out .scratch/herodotus-itinerary/reader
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
}' herodotus herodotus-itinerary herodotus-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/herodotus/map.json
/usr/bin/node tools/check.js --spec data/herodotus-itinerary/map.json
/usr/bin/node tools/check.js --spec data/herodotus-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/herodotus/map.json --json
/usr/bin/node tools/review.js --spec data/herodotus-itinerary/map.json --json
/usr/bin/node tools/review.js --spec data/herodotus-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/herodotus.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/herodotus.js && git diff --stat

# 8. Validate patches/herodotus.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/herodotus.json","utf8"));
if(p.group!=="herodotus")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/herodotus.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/history.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `herodotus` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `herodotus-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `herodotus-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/herodotus.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/herodotus/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/herodotus.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/herodotus.json` (NEVER `tools/kit/write.js` or shared register files).
