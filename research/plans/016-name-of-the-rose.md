# Plan 016: The Name of the Rose (`name-of-the-rose`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `016 / 146` |
| **Source Group** | `name-of-the-rose` (The Name of the Rose) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.765`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **2 file occurrence(s)** across 0 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/name-of-the-rose.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/name-of-the-rose` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/name-of-the-rose` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/name-of-the-rose.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/name-of-the-rose/` | **P0 (stub)** | `geography.json` (36.0 KiB), `land.json` (0.0 KiB), `levels.json` (3.4 KiB), `map.json` (0.5 KiB), `passages.json` (13.6 KiB), `places.json` (7.5 KiB), `rose-01.json` (4.2 KiB), `rose-02.json` (4.7 KiB), `rose-03.json` (4.1 KiB) | `75,911 B` |
| `data/name-of-the-rose-timeline/` | **P1 (thin)** | `geography.json` (55.9 KiB), `map.json` (0.5 KiB), `places.json` (0.4 KiB), `vol-01-days-1-3-arrival-and-first-deaths.json` (3.8 KiB), `vol-02-days-4-5-cipher-disputation-and-inquisition.json` (2.6 KiB), `vol-03-days-6-7-malachi-finis-africae-and-fire.json` (2.6 KiB) | `67,395 B` |
| `data/name-of-the-rose-testimony/` | **P2 (thin)** | `geography.json` (27.8 KiB), `map.json` (0.7 KiB) | `29,170 B` |

- **Group Focused Test(s):** `tests/name-of-the-rose.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/name-of-the-rose.json` (write `{"group":"name-of-the-rose"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/name-of-the-rose.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`name-of-the-rose`** (`elevation`): preserve sheet ID `name-of-the-rose`, book title(s) [“Days 1–3 · Arrival, Adelmo, Venantius & Berengar”, “Days 4–5 · Severinus, the Disputation & Bernard Gui”, “Days 6–7 · Malachi, Finis Africae & the Fire”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`name-of-the-rose-timeline`** (`timeline:clock`): preserve sheet ID `name-of-the-rose-timeline`, book title(s) [“Days 1–3 · Arrival, Adelmo, Venantius & Berengar”, “Days 4–5 · Cipher, Disputation & Inquisition”, “Days 6–7 · Malachi, Finis Africae & the Fire”], and every valid existing ID (42 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`name-of-the-rose-testimony`** (`diagram:testimony`): preserve sheet ID `name-of-the-rose-testimony`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-name-of-the-rose` | The Name of the Rose | Umberto Eco | English translation by William Weaver | `direct` | `name-of-the-rose` | 50 / 50 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-name-of-the-rose` — *The Name of the Rose*
- **`work.field` (clean):** `Another question` — Umberto Eco · The Name of the Rose · First Day, Prime · text on ThePhilosopher.net (<https://thephilosopher.net/eco/tvorchestvo/name-of-the-rose/pagen/5/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **38 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/abbey-audit.json` | 30.8 KiB | JSON keys: title, summary, confidence, targets[3], baseline, citations[2], access, policy, geometry{16}, clock{6} |
| `research/audit-v2/abbey-audit.md` | 5.4 KiB | The abbey / Doors, disclosures and the wrong hour for the vat · Follow the body through two clocks · Test the four towers · Restore the chain and test the presets · Reproduction and limits |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/audit-v2/new-collections-audit.json` | 75.2 KiB | JSON keys: title, targets[18], summary, confidence, citations[6], anchors{28}, controls{4}, sheets[18], patches[4], selfCheck |
| `research/audit-v2/new-collections-audit.md` | 3.2 KiB | Five collections at map scale · What resolves · What the bars would tell a reader · Evidence limits |
| `research/companions-v2/name-of-the-rose-genealogy.json` | 46.9 KiB | JSON keys: id, title, summary, confidence, baseline, targets[3], citations[1], access, nodes[29], edges[52] |
| `research/companions-v2/name-of-the-rose-genealogy.md` | 4.4 KiB | The Name of the Rose / Who inherits the keys? · Compare two successions · What survives a change of office? · Implementation and checks |
| `research/diagrams-v3/plan-section.json` | 41.7 KiB | JSON keys: title, grammar, number, summary, confidence, targets[3], baseline, citations[8], schema{5}, datasets[3] |
| `research/diagrams-v3/plan-section.md` | 9.0 KiB | 15 · Plan and section · Three reading tests · Contract · Layout and rendering · Navigation, access and print · Reproduce |
| `research/diagrams-v4/topology.json` | 28.1 KiB | JSON keys: id, title, baseline, targets[7], summary, confidence, number, schema{5}, datasets[3], spec{6} |
| `research/diagrams-v4/topology.md` | 6.6 KiB | 25 · Topology / Can the same route be walked twice? · Three tests of passage · Compile the graph · Draw and operate |
| `research/expansion-v2/name-of-the-rose.json` | 58.5 KiB | JSON keys: title, targets[1], summary, confidence, scope, conventions{4}, sources[3], citations[3], readingIndex[51], gazetteer[20] |
| `research/expansion-v2/name-of-the-rose.md` | 5.3 KiB | The Name of the Rose · The room count cannot open a door · A clock with two final Nights · How far geometry goes · The investigative ledger · Views to build · The hours Adso can no longer tell · performance-score · Looking in from outside · cosmology · The cost of believing the confession · testimony-graph |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |

**Additional linked research files (20, grouped by directory):**
- `research/studies-v2/`: `clocks.json`, `clocks.md`, `impossible.json`, `impossible.md`
- `research/tours-v2/`: `days.json`, `days.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`, `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `trials.json`, `trials.md`
- `research/unification-v4/`: `lost-books.json`, `lost-books.md`
- `research/verification/`: `broad-expansion-oracles.json`, `broad-expansion-oracles.md`, `citation-oracles.json`, `citation-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Name%20of%20the%20Rose%20Umberto%20Eco` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 2 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Plate `the-name-of-the-rose` | data/plates/classics.json -> the-name-of-the-rose.sources[2] (1-based #3; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/the-name-of-the-rose/summary` |
| Plate `the-name-of-the-rose` | data/plates/classics.json -> the-name-of-the-rose.sources[3] (1-based #4; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/the-name-of-the-rose/sixth-day` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/name-of-the-rose.json`, create `.scratch/name-of-the-rose/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~24 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `name-of-the-rose` | `elevation` | `orig` | **P0 (stub)** | `75,911 B` | `203,295 B` | `292,050 B` | `0.765` | 0 | 3 deficit(s): structures: 79 < 350; sources: 3 < 5; … |
| `name-of-the-rose-timeline` | `timeline:clock` | `orig` | **P1 (thin)** | `67,395 B` | `53,907 B` | `68,539 B` | `0.900` | 0 | 1 deficit(s): sources: 3 < 6 |
| `name-of-the-rose-testimony` | `diagram:testimony` | `orig` | **P2 (thin)** | `29,170 B` | `23,148 B` | `29,005 B` | `0.964` | 0 | 1 deficit(s): sources: 3 < 4 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `name-of-the-rose` — The Abbey & the Aedificium (P0, `elevation`)

- **Directory:** `data/name-of-the-rose/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.765` | **Size Band:** `belowP10`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Schematic cutaway of the abbey in The Name of the Rose (late November 1327). William’s survey at III Nones yields 56 library rooms around an octagonal well. The inset outlines the towers. Route lines summarize travel across rooms and floors. From FONS the way to ANGLIA via ACAIA is blocked. The detour runs through AEGY…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `75,911 B` | **`203,295 B`** (p50: `292,050 B`) | **+127,384 B needed** | **FAIL** |
| `structures` | `79` | `>= 350` | **+271 needed** | **FAIL** |
| `routes` | `16` | `>= 6` | ok | PASS |
| `stops` | `120` | `>= 30` | ok | PASS |
| `passages` | `72` | `>= 15` | ok | PASS |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 79 < 350`
- `sources: 3 < 5`
- `dirBytes: 75911 < historical p25 203295`

**Current Content Inventory:** places/settlements: 24 (20 major) · estimates: 3 · regions: 6 · titles: 8 · details: 7 · structures: 79, levels: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `rose-01.json` | Days 1–3 · Arrival, Adelmo, Venantius & Berengar | 5 | 45 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `rose-02.json` | Days 4–5 · Severinus, the Disputation & Bernard Gui | 6 | 39 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `rose-03.json` | Days 6–7 · Malachi, Finis Africae & the Fire | 5 | 36 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `name-of-the-rose` (13 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 1 entry in the sources of “Days 1–3 · Arrival, Adelmo, Venantius & Berengar”: 1 https://store.veritaspress.com/site/assets/Downloads/305453- ; 1 entry in the sources of “Days 4–5 · Severinus, the Disputation & Bernard Gui”: 1 https://store.veritaspress.com/site/assets/Downloads/3054 ; 1 entry in the sources of “Days 6–7 · Malachi, Finis Africae & the Fire”: 1 https://store.veritaspress.com/site/assets/Downloads/305453-the-
- **LOOK: Long caption** (`3`): “Aedificium third floor · octagonal labyrinth library & Fi…” is 8 words ; “Aedificium ground floor · great kitchen, refectory, dormi…” is 8 words ; “Abbey enclosure · gatehouse, pigsty, balneary, church por…” is 8 words
- **LOOK: Long note** (`6`): the note of “William of Baskerville” in “Days 1–3 · Arrival, Adelmo, Venantius & Berengar” is 74 words ; the note of “Adso of Melk” in “Days 1–3 · Arrival, Adelmo, Venantius & Berengar” is 46 words ; the note of “Severinus of Sankt Wendel” in “Days 1–3 · Arrival, Adelmo, Venantius & Berengar” is 46 words *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 3 places: the note of “William of Baskerville” in “Days 4–5 · Severinus, the Disputation & Bernard Gui”, the note of “Adso of M

**Visual Quality & Composition Standard for `name-of-the-rose` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `name-of-the-rose`:**
1. **Deepen cutaway architectural geometry (+271 structures minimum, from 79 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
2. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+127,384 B minimum, from 75,911 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Days 1–3 · Arrival, Adelmo, Venantius & Berengar”, “Days 4–5 · Severinus, the Disputation & Bernard Gui”, “Days 6–7 · Malachi, Finis Africae & the Fire”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (13 total: Source never cited, Long caption, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `name-of-the-rose-timeline` — The Name of the Rose · Canonical-Hours Clock (P1, `timeline:clock`)

- **Directory:** `data/name-of-the-rose-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.900` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** Projects all seven days of late November 1327 across Eco’s editorial Note estimates for the Benedictine Canonical Hours (Matins 02:30–03:00, Lauds 05:00–06:00, Prime ~07:30, Terce ~09:00, Sext ~12:00, Nones 14:00–15:00, Vespers ~16:30, Compline ~18:00, plus Night), preserving Day III’s combined Lauds–Prime rubric, Adso…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `67,395 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `42` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `12` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `103` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `3` | `>= 6` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 6`

**Current Content Inventory:** events: 42, tracks: 4, links: 12.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-days-1-3-arrival-and-first-deaths.json` | Days 1–3 · Arrival, Adelmo, Venantius & Berengar | 3 | 55 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-02-days-4-5-cipher-disputation-and-inquisition.json` | Days 4–5 · Cipher, Disputation & Inquisition | 3 | 25 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-03-days-6-7-malachi-finis-africae-and-fire.json` | Days 6–7 · Malachi, Finis Africae & the Fire | 3 | 23 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `name-of-the-rose-timeline` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 1 entry in the sources of “Days 1–3 · Arrival, Adelmo, Venantius & Berengar”: 1 https://store.veritaspress.com/site/assets/Downloads/305453- ; 1 entry in the sources of “Days 4–5 · Cipher, Disputation & Inquisition”: 1 https://store.veritaspress.com/site/assets/Downloads/305453-the- ; 1 entry in the sources of “Days 6–7 · Malachi, Finis Africae & the Fire”: 1 https://store.veritaspress.com/site/assets/Downloads/305453-the-
- **LOOK: Long note** (`2`): the note of “VII Night 2 · Book & Fire” is 50 words ; the note of “Book eaten & fire” is 50 words

**Visual Quality & Composition Standard for `name-of-the-rose-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `name-of-the-rose-timeline`:**
1. **Expand primary bibliography (+3 minimum, from 3 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `67,395 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Days 1–3 · Arrival, Adelmo, Venantius & Berengar”, “Days 4–5 · Cipher, Disputation & Inquisition”, “Days 6–7 · Malachi, Finis Africae & the Fire”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `name-of-the-rose-testimony` — The Name of the Rose · Poisoned Codex & Witness Access (P2, `diagram:testimony`)

- **Directory:** `data/name-of-the-rose-testimony/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.964` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:testimony`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `story-of-an-hour-testimony` (31,226 B), `dracula-testimony` (31,114 B), `house-of-leaves-testimony` (29,190 B)
- **Current Subtitle:** The poisoned book, Venantius’s cipher and the testimony of the monks
- **Current Sheet Note:** Severinus reports finding the book in the infirmary. Whether he read it remains unknown. Benno says he hid it and gave it to Malachi. In Finis Africae, William concludes that Venantius, Berengar and Malachi read the poisoned pages.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,170 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `29,170 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `3` | `>= 4` | **+1 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:testimony` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `propositions` | Support | `6` | `>= 1` | PASS | Origin factual or disputed claims whose transmission the text tracks (minimum 1). |
| `carriers` | Support | `8` | `>= 1` | PASS | Material carriers (letters, manuscripts, rumors, reports, artifacts) transmitting claims (minimum 1). |
| `witnesses` | Support | `9` | `>= 1` | PASS | Named characters or narrators observing, receiving, or contesting each carrier (minimum 1). |
| `actions` | **Core** | `22` | `>= 4` | PASS | CORE (>=4): Verified PROV-O transmission acts (dispatch, copy, conceal, disclose, misread) with locators. |
| `attributions` | Support | `4` | `>= 1` | PASS | Competing or nested attributions showing who credits which claim to whom (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 4`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 5/5.

**Current `tools/review.js` Findings on `name-of-the-rose-testimony` (8 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 1 https://store.veritaspress.com/site/assets/Downloads/305453-the-name-o, 2 https://www.perlego.com/book/318
- **LOOK: Long caption** (`3`): “The poisoned book, Venantius’s cipher and the testimony o…” is 11 words ; “The Name of the Rose · Poisoned Codex & Witness Access” is 9 words ; “The poisoned book, Venantius’s cipher and the testimony o…” is 11 words
- **LOOK: Jargon** (`4`): “audit” in 4 places: the edition of “The Name of the Rose · Poisoned Codex & Witness Access”, the edition of “The Name of the Rose · Poisone ; “ledger” in 1 place: “Chronological Disclosure & Evidence Ledger” ; “matrix” in 1 place: “Witness Access Matrix & Provenance Audit” *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `name-of-the-rose-testimony` (`diagram:testimony`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `name-of-the-rose-testimony`:**
1. **Expand primary bibliography (+1 minimum, from 3 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `29,170 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (8 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/name-of-the-rose.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/name-of-the-rose.json` **COMPLETELY REPLACES** the work's object in `data/plates/classics.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-name-of-the-rose` (`data/plates/classics.json`)
- **Current metrics:** 50 events, 4 sources, 20 places, 0 routes, 32 links.
- **Current `focus`:** A route through the abbey changes when a witness changes the interpretation of a sign. Follow the editorial frame, the investigation and the return to the ruins separately from the order in which the deaths occurred.
- **Current `limit`:** The office headings organize Adso’s account. Room placements and the book’s passage between readers are reconstructions. The scene register supplies locators for the full novel, with separate witnesses for the contents and selected scenes.
- **Blocked URLs to eradicate (2):** `https://www.litcharts.com/lit/the-name-of-the-rose/sixth-day`, `https://www.litcharts.com/lit/the-name-of-the-rose/summary`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/name-of-the-rose patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/name-of-the-rose/`, `data/name-of-the-rose-timeline/`, `data/name-of-the-rose-testimony/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/name-of-the-rose/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/name-of-the-rose/`, `data/name-of-the-rose-timeline/`, `data/name-of-the-rose-testimony/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/name-of-the-rose.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/name-of-the-rose.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: name-of-the-rose (elevation)
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose/map.json --out .scratch/name-of-the-rose/full
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose/map.json --crop 0,0,700,480 --out .scratch/name-of-the-rose/nw
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose/map.json --crop 700,0,700,480 --out .scratch/name-of-the-rose/ne
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose/map.json --crop 0,480,700,480 --out .scratch/name-of-the-rose/sw
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose/map.json --crop 700,480,700,480 --out .scratch/name-of-the-rose/se
/usr/bin/python3 tools/preview.py name-of-the-rose --reader --out .scratch/name-of-the-rose/reader
# Sheet: name-of-the-rose-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-timeline/map.json --out .scratch/name-of-the-rose-timeline/full
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-timeline/map.json --crop 0,0,700,480 --out .scratch/name-of-the-rose-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-timeline/map.json --crop 700,0,700,480 --out .scratch/name-of-the-rose-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-timeline/map.json --crop 0,480,700,480 --out .scratch/name-of-the-rose-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-timeline/map.json --crop 700,480,700,480 --out .scratch/name-of-the-rose-timeline/se
/usr/bin/python3 tools/preview.py name-of-the-rose-timeline --reader --out .scratch/name-of-the-rose-timeline/reader
# Sheet: name-of-the-rose-testimony (diagram:testimony)
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-testimony/map.json --out .scratch/name-of-the-rose-testimony/full
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-testimony/map.json --crop 0,0,700,480 --out .scratch/name-of-the-rose-testimony/nw
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-testimony/map.json --crop 700,0,700,480 --out .scratch/name-of-the-rose-testimony/ne
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-testimony/map.json --crop 0,480,700,480 --out .scratch/name-of-the-rose-testimony/sw
/usr/bin/python3 tools/preview.py --spec data/name-of-the-rose-testimony/map.json --crop 700,480,700,480 --out .scratch/name-of-the-rose-testimony/se
/usr/bin/python3 tools/preview.py name-of-the-rose-testimony --reader --out .scratch/name-of-the-rose-testimony/reader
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
}' name-of-the-rose name-of-the-rose-timeline name-of-the-rose-testimony

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/name-of-the-rose/map.json
/usr/bin/node tools/check.js --spec data/name-of-the-rose-timeline/map.json
/usr/bin/node tools/check.js --spec data/name-of-the-rose-testimony/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/name-of-the-rose/map.json --json
/usr/bin/node tools/review.js --spec data/name-of-the-rose-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/name-of-the-rose-testimony/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/name-of-the-rose.test.js

# 8. Validate patches/name-of-the-rose.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/name-of-the-rose.json","utf8"));
if(p.group!=="name-of-the-rose")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/name-of-the-rose.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `name-of-the-rose` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `name-of-the-rose-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `name-of-the-rose-testimony` (`diagram:testimony`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-name-of-the-rose`:** Complete replacement plate submitted in `patches/name-of-the-rose.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/name-of-the-rose/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/name-of-the-rose.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/name-of-the-rose.json` (NEVER `tools/kit/write.js` or shared register files).
