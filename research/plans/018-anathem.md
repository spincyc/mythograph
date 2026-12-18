# Plan 018: Anathem (`anathem`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `018 / 146` |
| **Source Group** | `anathem` (Anathem) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.800`) |
| **Subject / Category** | `speculative` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/speculative.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/anathem.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/anathem.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/speculative.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/anathem` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/anathem` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/anathem.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/anathem/` | **P1 (thin)** | `book-01.json` (3.6 KiB), `geography.json` (88.2 KiB), `map.json` (0.5 KiB), `passages.json` (0.4 KiB), `places.json` (2.3 KiB) | `97,397 B` |
| `data/anathem-timeline/` | **P0 (stub)** | `book-01.json` (2.4 KiB), `geography.json` (19.6 KiB), `map.json` (0.3 KiB), `places.json` (0.2 KiB) | `23,087 B` |
| `data/anathem-witness/` | **P1 (thin)** | `book-01.json` (0.5 KiB), `geography.json` (16.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `17,968 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/anathem.js` — run `/usr/bin/node tools/generators/anathem.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/anathem.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/anathem.json` (write `{"group":"anathem"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/speculative.json`, `data/works/speculative.json`, `docs/readings/speculative.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/anathem.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`anathem`** (`elevation`): preserve sheet ID `anathem`, book title(s) [“Anathem”], and every valid existing ID (5 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`anathem-timeline`** (`timeline:warp`): preserve sheet ID `anathem-timeline`, book title(s) [“Anathem”], and every valid existing ID (30 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`anathem-witness`** (`diagram:board`): preserve sheet ID `anathem-witness`, book title(s) [“Anathem”], and every valid existing ID (26 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `speculative`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `anathem` | Anathem | Neal Stephenson | Novel · Harper excerpt, Nelson on the keypad and Pirtle on the voyage | `direct` | `anathem` / Anathem | 30 / 30 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `anathem` — *Anathem*
- **Research question:** When does Erasmas’s account establish who was in the room?
- **Current opening:** The excerpt follows Erasmas through the libraries. The reconstruction separates his tablet in Clesthyra’s Eye from Sammann’s later display. Nelson traces two outcomes at the keypad. A disputed hospital report would put Jad’s death before either encounter.
- **Stated reading limit:** The accounts cannot establish one itinerary for Jad. A reset is one interpretation of the surviving nightmares.
- **`work.field` (clean):** `Encounters and relationships` — Harper excerpt · Part 1, Provener, PDF pages 8–11 (<https://g-ecx.images-amazon.com/images/G/01/books/harper-gms/Stephenson_ANTATHEM_AmazonExcerpt.pdf#page=10>)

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
| `research/expansion-v2/anathem.json` | 42.9 KiB | JSON keys: title, targets[1], summary, confidence, scope, sources[9], citations[9], conventions{6}, readingIndex[13], gazetteer[24] |
| `research/expansion-v2/anathem.md` | 11.1 KiB | Anathem · What a wall measures · Scope and edition · Begin at the window · Where the clocks cease to agree · Reading the selected occurrences · Where to open each edition · Analytical plates · Who can pass through the wall? |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/unification-deep/atlases-time.json` | 124.7 KiB | JSON keys: title, targets[36], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[58] |
| `research/unification-deep/atlases-time.md` | 28.2 KiB | Time in transit · Feedback, deep time, delay, voyages and missing days · Bootstrap and predestination loops · Deep time and dying earths · Relativistic flight and light-lag · Maritime and riverine odysseys · Calendars, ephemerides and missing days |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern Editions & Multi-Witness Corroboration**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Anathem%20Neal%20Stephenson` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/anathem.json`, create `.scratch/anathem/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~71 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `anathem` | `elevation` | `new` | **P1 (thin)** | `97,397 B` | `203,295 B` | `292,050 B` | `0.505` | 0 | 5 deficit(s): structures: 324 < 350; routes: 1 < 6; … |
| `anathem-timeline` | `timeline:warp` | `new` | **P0 (stub)** | `23,087 B` | `53,907 B` | `68,539 B` | `0.800` | 0 | 3 deficit(s): links: 1 < 4; routes: 1 < 5 and stops: 30 < 40; … |
| `anathem-witness` | `diagram:board` | `new` | **P1 (thin)** | `17,968 B` | `23,148 B` | `29,005 B` | `0.875` | 0 | 2 deficit(s): sources: 3 < 4; dirBytes: 17968 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `anathem-timeline` — When Erasmas looks back (P0, `timeline:warp`)

- **Directory:** `data/anathem-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.800` | **Size Band:** `belowP10`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Read across as Erasmas tells it and up as events happen. Orolo dates Erasmas’s arrival before recalling his own earlier one. At the far end three incompatible accounts share a height. Only the news in the ship’s hospital takes us back to launch.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `23,087 B` | **`53,907 B`** (p50: `68,539 B`) | **+30,820 B needed** | **FAIL** |
| `events` | `30` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `routes / stops` | `1` routes / `30` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +10 | **FAIL** |
| `sources` | `10` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `links: 1 < 4`
- `routes: 1 < 5 and stops: 30 < 40`
- `dirBytes: 23087 < historical p25 53907`

**Current Content Inventory:** events: 30, tracks: 4, links: 1.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Anathem | 1 | 30 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `anathem-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `anathem-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `30` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Add causal/synchronous/flashback timeline links (+3 minimum, from 1 to >=4)**: link genuinely connected events across tracks/eras with clear, non-cluttered arcs.
3. **Meet hard historical `p25` byte floor (+30,820 B minimum, from 23,087 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Anathem”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `anathem` — Before the gates open (P1, `elevation`)

- **Directory:** `data/anathem/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.505` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Follow the footprints from the interview to the garden. Dashes show where the Clock is visible. Erasmas gives the Clock’s height as five hundred feet. The rooms unfold along one line, with Erasmas shown first as scribe and again in the open. The dial, floor joint and ants are enlarged. Dimensions, dial design, colours …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `97,397 B` | **`203,295 B`** (p50: `292,050 B`) | **+105,898 B needed** | **FAIL** |
| `structures` | `324` | `>= 350` | **+26 needed** | **FAIL** |
| `routes` | `1` | `>= 6` | **+5 needed** | **FAIL** |
| `stops` | `5` | `>= 30` | **+25 needed** | **FAIL** |
| `passages` | `4` | `>= 15` | **+11 needed** | **FAIL** |
| `sources` | `6` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 324 < 350`
- `routes: 1 < 6`
- `stops: 5 < 30`
- `passages: 4 < 15`
- `dirBytes: 97397 < historical p25 203295`

**Current Content Inventory:** places/settlements: 5 (5 major) · estimates: 0 · regions: 4 · titles: 17 · details: 3 · structures: 324, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Anathem | 1 | 5 | 5 | 6 | Thin — expand subplots/arcs |

**Visual Quality & Composition Standard for `anathem` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `anathem`:**
1. **Expand character/campaign routes (+5 minimum, from 1 to >=6)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+25 minimum, from 5 to >=30)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+11 minimum, from 4 to >=15)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Deepen cutaway architectural geometry (+26 structures minimum, from 324 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
5. **Meet hard historical `p25` byte floor (+105,898 B minimum, from 97,397 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `anathem-witness` — Was Jad aboard? (P1, `diagram:board`)

- **Directory:** `data/anathem-witness/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.875` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** What Erasmas sees and hears
- **Current Sheet Note:** The reconstruction at Orithena gives each person a separate line. The dotted line skips to Erasmas’s next appearance. At launch the three broken lines tell rival stories about Jad. Only the hospital account points back. The ship’s shape comes from Sammann’s display. The colours and angle are imagined.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,968 B` | **`23,148 B`** (p50: `29,005 B`) | **+5,180 B needed** | **FAIL** |
| `spec` | `53` | `>= 50` | ok | PASS |
| `sources` | `3` | `>= 4` | **+1 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 4`
- `dirBytes: 17968 < historical p25 23148`

**Current Content Inventory:** primitives: 53, mark types (6): text, card, link, rule, shape, dot, sourced claims: 20.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Anathem | 0 | 0 | 0 | 3 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `anathem-witness` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `anathem-witness`:**
1. **Expand primary bibliography (+1 minimum, from 3 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+5,180 B minimum, from 17,968 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/anathem patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/speculative.json`, `data/plates/speculative.json`, `docs/readings/speculative.md`, and every existing file in `data/anathem/`, `data/anathem-timeline/`, `data/anathem-witness/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/anathem/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/anathem.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/anathem.js
   git diff --stat
   /usr/bin/node tools/generators/anathem.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/anathem.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/anathem.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: anathem-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/anathem-timeline/map.json --out .scratch/anathem-timeline/full
/usr/bin/python3 tools/preview.py --spec data/anathem-timeline/map.json --crop 0,0,700,480 --out .scratch/anathem-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/anathem-timeline/map.json --crop 700,0,700,480 --out .scratch/anathem-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/anathem-timeline/map.json --crop 0,480,700,480 --out .scratch/anathem-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/anathem-timeline/map.json --crop 700,480,700,480 --out .scratch/anathem-timeline/se
/usr/bin/python3 tools/preview.py anathem-timeline --reader --out .scratch/anathem-timeline/reader
# Sheet: anathem (elevation)
/usr/bin/python3 tools/preview.py --spec data/anathem/map.json --out .scratch/anathem/full
/usr/bin/python3 tools/preview.py --spec data/anathem/map.json --crop 0,0,700,480 --out .scratch/anathem/nw
/usr/bin/python3 tools/preview.py --spec data/anathem/map.json --crop 700,0,700,480 --out .scratch/anathem/ne
/usr/bin/python3 tools/preview.py --spec data/anathem/map.json --crop 0,480,700,480 --out .scratch/anathem/sw
/usr/bin/python3 tools/preview.py --spec data/anathem/map.json --crop 700,480,700,480 --out .scratch/anathem/se
/usr/bin/python3 tools/preview.py anathem --reader --out .scratch/anathem/reader
# Sheet: anathem-witness (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/anathem-witness/map.json --out .scratch/anathem-witness/full
/usr/bin/python3 tools/preview.py --spec data/anathem-witness/map.json --crop 0,0,700,480 --out .scratch/anathem-witness/nw
/usr/bin/python3 tools/preview.py --spec data/anathem-witness/map.json --crop 700,0,700,480 --out .scratch/anathem-witness/ne
/usr/bin/python3 tools/preview.py --spec data/anathem-witness/map.json --crop 0,480,700,480 --out .scratch/anathem-witness/sw
/usr/bin/python3 tools/preview.py --spec data/anathem-witness/map.json --crop 700,480,700,480 --out .scratch/anathem-witness/se
/usr/bin/python3 tools/preview.py anathem-witness --reader --out .scratch/anathem-witness/reader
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
}' anathem anathem-timeline anathem-witness

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/anathem/map.json
/usr/bin/node tools/check.js --spec data/anathem-timeline/map.json
/usr/bin/node tools/check.js --spec data/anathem-witness/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/anathem/map.json --json
/usr/bin/node tools/review.js --spec data/anathem-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/anathem-witness/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/anathem.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/anathem.js && git diff --stat

# 8. Validate patches/anathem.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/anathem.json","utf8"));
if(p.group!=="anathem")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/anathem.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/speculative.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `anathem-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `anathem` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `anathem-witness` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/anathem.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/anathem/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/anathem.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/anathem.json` (NEVER `tools/kit/write.js` or shared register files).
