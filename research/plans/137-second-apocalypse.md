# Plan 137: The Second Apocalypse (`second-apocalypse`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `137 / 146` |
| **Source Group** | `second-apocalypse` (The Second Apocalypse) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `annals` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **7** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/annals.json`) |
| **Blocked Citations to Eradicate** | **17 file occurrence(s)** across 10 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/second-apocalypse.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/annals.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/second-apocalypse.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/second-apocalypse/` | **P2 (thin)** | `aspect-01.json` (11.6 KiB), `aspect-02.json` (11.3 KiB), `aspect-03.json` (11.3 KiB), `aspect-04.json` (11.6 KiB), `geography.json` (3.4 KiB), `land.json` (62.2 KiB), `map.json` (0.5 KiB), `passages.json` (14.6 KiB), `places.json` (23.6 KiB), `prince-01.json` (11.8 KiB), `prince-02.json` (14.2 KiB), `prince-03.json` (11.0 KiB) | `191,596 B` |
| `data/second-apocalypse-genealogy/` | **P2 (thin)** | `geography.json` (48.2 KiB), `lineages.json` (4.5 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `54,750 B` |
| `data/second-apocalypse-timeline/` | **P2 (thin)** | `geography.json` (64.1 KiB), `map.json` (0.6 KiB), `places.json` (0.6 KiB), `vol-01-the-darkness-that-comes-before.json` (2.0 KiB), `vol-02-the-warrior-prophet.json` (2.7 KiB), `vol-03-the-thousandfold-thought.json` (2.5 KiB), `vol-04-the-judging-eye.json` (2.7 KiB), `vol-05-the-white-luck-warrior.json` (2.9 KiB), `vol-06-the-great-ordeal.json` (2.9 KiB), `vol-07-the-unholy-consult.json` (3.0 KiB) | `86,014 B` |
| `data/second-apocalypse-cosmology/` | **P2 (thin)** | `geography.json` (39.2 KiB), `map.json` (0.6 KiB) | `40,825 B` |

- **Group Focused Test(s):** `tests/second-apocalypse.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/second-apocalypse.json` (write `{"group":"second-apocalypse"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/annals.json`, `data/works/annals.json`, `docs/readings/annals.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/second-apocalypse.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`second-apocalypse`** (`land`): preserve sheet ID `second-apocalypse`, book title(s) [“The Darkness That Comes Before”, “The Warrior-Prophet”, “The Thousandfold Thought”, “The Judging Eye”, “The White-Luck Warrior”, “The Great Ordeal”, “The Unholy Consult”], and every valid existing ID (56 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`second-apocalypse-genealogy`** (`genealogy`): preserve sheet ID `second-apocalypse-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (35 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`second-apocalypse-timeline`** (`timeline:chronicle`): preserve sheet ID `second-apocalypse-timeline`, book title(s) [“The Darkness That Comes Before”, “The Warrior-Prophet”, “The Thousandfold Thought”, “The Judging Eye”, “The White-Luck Warrior”, “The Great Ordeal”, “The Unholy Consult”], and every valid existing ID (63 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`second-apocalypse-cosmology`** (`diagram:cosmology`): preserve sheet ID `second-apocalypse-cosmology`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **7 work(s)** in subject `annals`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-darkness-that-comes-before` | The Darkness That Comes Before | R. Scott Bakker | The Prince of Nothing | `direct` | `second-apocalypse` / The Darkness That Comes Before | 7 / 7 | clean |
| 2 | `the-warrior-prophet` | The Warrior-Prophet | R. Scott Bakker | The Prince of Nothing | `direct` | `second-apocalypse` / The Warrior-Prophet | 8 / 8 | clean |
| 3 | `the-thousandfold-thought` | The Thousandfold Thought | R. Scott Bakker | The Prince of Nothing | `direct` | `second-apocalypse` / The Thousandfold Thought | 7 / 7 | clean |
| 4 | `the-judging-eye` | The Judging Eye | R. Scott Bakker | The Aspect-Emperor | `direct` | `second-apocalypse` / The Judging Eye | 7 / 7 | clean |
| 5 | `the-white-luck-warrior` | The White-Luck Warrior | R. Scott Bakker | The Aspect-Emperor | `direct` | `second-apocalypse` / The White-Luck Warrior | 7 / 7 | clean |
| 6 | `the-great-ordeal` | The Great Ordeal | R. Scott Bakker | The Aspect-Emperor | `direct` | `second-apocalypse` / The Great Ordeal | 7 / 7 | clean |
| 7 | `the-unholy-consult` | The Unholy Consult | R. Scott Bakker | The Aspect-Emperor | `direct` | `second-apocalypse` / The Unholy Consult | 8 / 8 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-darkness-that-comes-before` — *The Darkness That Comes Before*
- **`work.field` (clean):** `Descent and its limits` — R. Scott Bakker · The Unholy Consult, What Has Come Before, The Prince of Nothing · author’s retrospective in Grimdark Magazine (<https://www.grimdarkmagazine.com/excerpt-the-unholy-consult-by-r-scott-bakker-what-has-come-before/>)

#### `the-warrior-prophet` — *The Warrior-Prophet*
- **`work.field` (clean):** `Kinds and names` — R. Scott Bakker · What Has Come Before, the Consult’s doppelgängers · author recap (<https://www.grimdarkmagazine.com/excerpt-the-unholy-consult-by-r-scott-bakker-what-has-come-before/>)

#### `the-thousandfold-thought` — *The Thousandfold Thought*
- **`work.field` (clean):** `Descent and its limits` — R. Scott Bakker in Grimdark Magazine · The Unholy Consult, retrospective on Ishuäl and the coronation at Shimeh (<https://www.grimdarkmagazine.com/excerpt-the-unholy-consult-by-r-scott-bakker-what-has-come-before/>)

#### `the-judging-eye` — *The Judging Eye*
- **`work.field` (clean):** `Encounters and relationships` — R. Scott Bakker · The Judging Eye, Long Side prologue excerpt in Pat’s Fantasy Hotlist (<https://fantasyhotlist.blogspot.com/2008/11/exclusive-excerpt-from-r-scott-bakkers.html>)

#### `the-white-luck-warrior` — *The White-Luck Warrior*
- **`work.field` (clean):** `Encounters and relationships` — Worlds Without End · R. Scott Bakker, chapter one excerpt, The Meorn Wilderness (<https://www.worldswithoutend.com/novel.asp?id=3797>)

#### `the-great-ordeal` — *The Great Ordeal*
- **`work.field` (clean):** `Encounters and relationships` — R. Scott Bakker, The Unholy Consult · What Has Come Before, Swaranûl to Dagliash · Grimdark Magazine excerpt (<https://www.grimdarkmagazine.com/excerpt-the-unholy-consult-by-r-scott-bakker-what-has-come-before/>)

#### `the-unholy-consult` — *The Unholy Consult*
- **`work.field` (clean):** `Kinds and names` — R. Scott Bakker in Grimdark Magazine · What Has Come Before, the war before the truce (<https://www.grimdarkmagazine.com/excerpt-the-unholy-consult-by-r-scott-bakker-what-has-come-before/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **34 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-other-fantasy.json` | 15.9 KiB | JSON keys: title, targets[8], summary, confidence, scope, evidenceKey{4}, sources[12], citations[12], claims[14], readingComparisons[6] |
| `research/chronology/order-other-fantasy.md` | 10.0 KiB | Six tests for dates, memory and office · Highest-value changes · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |
| `research/genealogy/ranks.json` | 39.1 KiB | JSON keys: title, targets[18], confidence, summary, evidence, snapshot, method[4], sheets{18}, controls[3] |
| `research/genealogy/ranks.md` | 3.7 KiB | Generation rulers for eighteen pedigrees · Run the solver twice |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `kingdoms-oracles.json`, `kingdoms-oracles.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern / Mid-20th-Century Edition Research (with Open-Archive Checks Where Public Domain Applies)**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Darkness%20That%20Comes%20Before%20R.%20Scott%20Bakker` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 17 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `second-apocalypse` | data/second-apocalypse/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse` | data/second-apocalypse/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse` | data/second-apocalypse/prince-01.json (“The Darkness That Comes Before”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Darkness_That_Comes_Before` |
| Sheet `second-apocalypse` | data/second-apocalypse/prince-01.json (“The Darkness That Comes Before”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse` | data/second-apocalypse/prince-02.json (“The Warrior-Prophet”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Warrior_Prophet_(novel)` |
| Sheet `second-apocalypse` | data/second-apocalypse/prince-02.json (“The Warrior-Prophet”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse` | data/second-apocalypse/prince-03.json (“The Thousandfold Thought”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse` | data/second-apocalypse/aspect-01.json (“The Judging Eye”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse` | data/second-apocalypse/aspect-02.json (“The White-Luck Warrior”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse` | data/second-apocalypse/aspect-03.json (“The Great Ordeal”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse` | data/second-apocalypse/aspect-04.json (“The Unholy Consult”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse-genealogy` | data/second-apocalypse-genealogy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse-genealogy` | data/second-apocalypse-genealogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse-timeline` | data/second-apocalypse-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse-timeline` | data/second-apocalypse-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |
| Sheet `second-apocalypse-cosmology` | data/second-apocalypse-cosmology/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prince_of_Nothing` |
| Sheet `second-apocalypse-cosmology` | data/second-apocalypse-cosmology/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Aspect-Emperor` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/second-apocalypse.json`, create `.scratch/second-apocalypse/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~36 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `second-apocalypse` | `land` | `orig` | **P2 (thin)** | `191,596 B` | `74,602 B` | `135,825 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `second-apocalypse-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `54,750 B` | `40,861 B` | `55,608 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `second-apocalypse-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `86,014 B` | `53,907 B` | `68,539 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `second-apocalypse-cosmology` | `diagram:cosmology` | `orig` | **P2 (thin)** | `40,825 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `second-apocalypse` — Eärwa · The Three Seas & Ancient North (P2, `land`)

- **Directory:** `data/second-apocalypse/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Covers all seven published novels of R. Scott Bakker’s The Second Apocalypse — The Prince of Nothing trilogy (4110–4112 Year-of-the-Tusk: The Darkness That Comes Before, The Warrior-Prophet, The Thousandfold Thought) and The Aspect-Emperor tetralogy (4132 Year-of-the-Tusk: The Judging Eye, The White-Luck Warrior, The G…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `191,596 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `188` | `>= 8` | ok | PASS |
| `stops` | `623` | `>= 40` | ok | PASS |
| `passages` | `85` | `>= 18` | ok | PASS |
| `sources` | `13` | `>= 5` | ok | PASS |
| `relief` | `47` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `14` (6 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 56 (30 major) · estimates: 16 · regions: 18 · titles: 30 · details: 44 · rivers: 14, hills: 9, ridges: 24.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `prince-01.json` | The Darkness That Comes Before | 27 | 87 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `prince-02.json` | The Warrior-Prophet | 30 | 141 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `prince-03.json` | The Thousandfold Thought | 25 | 87 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `aspect-01.json` | The Judging Eye | 27 | 90 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `aspect-02.json` | The White-Luck Warrior | 27 | 78 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `aspect-03.json` | The Great Ordeal | 28 | 66 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `aspect-04.json` | The Unholy Consult | 24 | 74 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `second-apocalypse` (8 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`6`): 2 of 27 in “The Darkness That Comes Before”: Seidru Nautzera, Aurang ; 1 of 25 in “The Thousandfold Thought”: Mekeritrig ; 1 of 27 in “The Judging Eye”: Psatma Nannaferi *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 16 places: “Etrith”, “Trysë”, “Ûmerau”, “Nihrimsul”, “Myclai”, “Siöl”, “Lokor”, “Parninas” and 8 more
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Drusas Achamian” in “The Unholy Consult”, the note of “Malowebi” in “The Unholy Consult”

**Visual Quality & Composition Standard for `second-apocalypse` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `second-apocalypse`:**
1. **Eradicate all 11 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/second-apocalypse.json`.
2. **Protect hard `p25` byte floor**: currently `191,596 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“The Darkness That Comes Before”, “The Warrior-Prophet”, “The Thousandfold Thought”, “The Judging Eye”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (8 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `second-apocalypse-cosmology` — The Second Apocalypse · Metaphysics & Sorcery (P2, `diagram:cosmology`)

- **Directory:** `data/second-apocalypse-cosmology/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cosmology`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** The Outside, The Granary of Souls, Inchoroi Tekne & Schools of Sorcery · R. Scott Bakker’s Eärwa
- **Current Sheet Note:** Maps the tragic metaphysical architecture of R. Scott Bakker’s The Second Apocalypse (The Prince of Nothing and The Aspect-Emperor, 4110–4132 YotT): the concentric hierarchy from the Solitary Zero-God and Inverse Fire through the predatory Hundred Gods and Eärwa’s Granary of Souls to the Inchoroi’s 144,000 Shut-World S…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `40,825 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `40,825 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `8` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cosmology` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `astrolabe.rings` | Support | `2` | `>= 1` | PASS | Concentric cosmological spheres/planes of the world model (minimum 1; aim for 3–6). |
| `astrolabe.nodes` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Named entities, realms, or phenomena positioned on their verified cosmological rings. |
| `spine.steps` | Support | `5` | `>= 1` | PASS | Ordered vertical/linear cosmological or narrative progression steps beside the astrolabe (minimum 1). |
| `matrix.rows` | Support | `7` | `>= 1` | PASS | CORE (>=4): Distinct structural categories, realms, or factions forming matrix rows. |
| `matrix.columns` | Support | `4` | `>= 1` | PASS | CORE (>=4): Distinct attributes, eras, or system axes forming matrix columns. |
| `legend` | Support | `3` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 6/6.

**Current `tools/review.js` Findings on `second-apocalypse-cosmology` (8 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “The Outside, The Granary of Souls, Inchoroi Tekne & Schoo…” is 15 words ; “The Outside, The Granary of Souls, Inchoroi Tekne & Count…” is 12 words ; “ONTOLOGICAL CASCADE · FROM THE ABSOLUTE TO THE SHUT WORLD” is 9 words
- **LOOK: Jargon** (`5`): “apparatus” in 1 place: the note of “METAPHYSICAL ANOMALIES, BLIND-SPOTS & CANONICAL RELICS” ; “canonical” in 6 places: the value of “MATRIX”, the panelSubtitle of “The Second Apocalypse · Metaphysics & Sorcery”, the note of “PSÛKHE” a ; “matrix” in 3 places: the sheet’s note, “MATRIX”, “MATRIX DIAGNOSTIC STATES” *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `second-apocalypse-cosmology` (`diagram:cosmology`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `second-apocalypse-cosmology`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/second-apocalypse.json`.
2. **Protect hard `p25` byte floor**: currently `40,825 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (8 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `second-apocalypse-genealogy` — The Second Apocalypse · Genealogy (P2, `genealogy`)

- **Directory:** `data/second-apocalypse-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** The same given name can belong to different generations. The elder Moënghus is Kellhus’s father, while the younger is his adopted son. The two No-God entries distinguish the persons used in successive activations.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `54,750 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `6` | `>= 4` | ok | PASS |
| `stops` | `26` | `>= 20` | ok | PASS |
| `sources` | `41` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `54,750 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 35, unions: 1, houses: 6, edges: 37.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 6 | 26 | 0 | 26 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `second-apocalypse-genealogy` (1 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Prince_of_Nothing, 1 https://en.wikipedia.org/wiki/The_Aspect-Emperor, 2 htt

**Visual Quality & Composition Standard for `second-apocalypse-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `second-apocalypse-genealogy`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/second-apocalypse.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: unions 1 (aim >=3)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `54,750 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (1 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `second-apocalypse-timeline` — The Second Apocalypse · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/second-apocalypse-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The first prologue jumps from 2147 to late autumn 4109. The printed dates take priority over the round figure of two thousand years. Year 20 of the New Empire corresponds to 4132.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `86,014 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `63` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `12` | `>= 4` | ok | PASS |
| `routes / stops` | `40` routes / `141` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `33` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 63, tracks: 4, links: 12.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-darkness-that-comes-before.json` | The Darkness That Comes Before | 3 | 14 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-the-warrior-prophet.json` | The Warrior-Prophet | 5 | 18 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `vol-03-the-thousandfold-thought.json` | The Thousandfold Thought | 5 | 18 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-04-the-judging-eye.json` | The Judging Eye | 7 | 19 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-05-the-white-luck-warrior.json` | The White-Luck Warrior | 7 | 20 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-06-the-great-ordeal.json` | The Great Ordeal | 7 | 27 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-07-the-unholy-consult.json` | The Unholy Consult | 6 | 25 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `second-apocalypse-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 4 entries in geography.sources: 1 https://secondapocalypse.fandom.com/wiki/First_Apocalypse, 2 https://en.wikipedia.org/wiki/Prince_of_Nothi ; 2 entries in the sources of “The Warrior-Prophet”: 1 https://www.second-apocalypse.com/index.php?topic=9.0, 2 https://secondapocalypse.fando ; 1 entry in the sources of “The Unholy Consult”: 1 https://www.second-apocalypse.com/index.php?topic=9.0
- **LOOK: Jargon** (`1`): “witness” in 3 places: the uncertainty of “The Second Apocalypse · Timeline”, the travel of “The Second Apocalypse · Timeline”, the note of

**Visual Quality & Composition Standard for `second-apocalypse-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `second-apocalypse-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/second-apocalypse.json`.
2. **Protect hard `p25` byte floor**: currently `86,014 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“The Darkness That Comes Before”, “The Warrior-Prophet”, “The Thousandfold Thought”, “The Judging Eye”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/second-apocalypse patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/annals.json`, `data/plates/annals.json`, `docs/readings/annals.md`, and every existing file in `data/second-apocalypse/`, `data/second-apocalypse-genealogy/`, `data/second-apocalypse-timeline/`, `data/second-apocalypse-cosmology/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/second-apocalypse/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/second-apocalypse/`, `data/second-apocalypse-cosmology/`, `data/second-apocalypse-genealogy/`, `data/second-apocalypse-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/second-apocalypse.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/second-apocalypse.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: second-apocalypse (land)
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse/map.json --out .scratch/second-apocalypse/full
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse/map.json --crop 0,0,700,480 --out .scratch/second-apocalypse/nw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse/map.json --crop 700,0,700,480 --out .scratch/second-apocalypse/ne
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse/map.json --crop 0,480,700,480 --out .scratch/second-apocalypse/sw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse/map.json --crop 700,480,700,480 --out .scratch/second-apocalypse/se
/usr/bin/python3 tools/preview.py second-apocalypse --reader --out .scratch/second-apocalypse/reader
# Sheet: second-apocalypse-cosmology (diagram:cosmology)
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-cosmology/map.json --out .scratch/second-apocalypse-cosmology/full
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-cosmology/map.json --crop 0,0,700,480 --out .scratch/second-apocalypse-cosmology/nw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-cosmology/map.json --crop 700,0,700,480 --out .scratch/second-apocalypse-cosmology/ne
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-cosmology/map.json --crop 0,480,700,480 --out .scratch/second-apocalypse-cosmology/sw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-cosmology/map.json --crop 700,480,700,480 --out .scratch/second-apocalypse-cosmology/se
/usr/bin/python3 tools/preview.py second-apocalypse-cosmology --reader --out .scratch/second-apocalypse-cosmology/reader
# Sheet: second-apocalypse-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-genealogy/map.json --out .scratch/second-apocalypse-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-genealogy/map.json --crop 0,0,700,480 --out .scratch/second-apocalypse-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-genealogy/map.json --crop 700,0,700,480 --out .scratch/second-apocalypse-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-genealogy/map.json --crop 0,480,700,480 --out .scratch/second-apocalypse-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-genealogy/map.json --crop 700,480,700,480 --out .scratch/second-apocalypse-genealogy/se
/usr/bin/python3 tools/preview.py second-apocalypse-genealogy --reader --out .scratch/second-apocalypse-genealogy/reader
# Sheet: second-apocalypse-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-timeline/map.json --out .scratch/second-apocalypse-timeline/full
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-timeline/map.json --crop 0,0,700,480 --out .scratch/second-apocalypse-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-timeline/map.json --crop 700,0,700,480 --out .scratch/second-apocalypse-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-timeline/map.json --crop 0,480,700,480 --out .scratch/second-apocalypse-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/second-apocalypse-timeline/map.json --crop 700,480,700,480 --out .scratch/second-apocalypse-timeline/se
/usr/bin/python3 tools/preview.py second-apocalypse-timeline --reader --out .scratch/second-apocalypse-timeline/reader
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
}' second-apocalypse second-apocalypse-genealogy second-apocalypse-timeline second-apocalypse-cosmology

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/second-apocalypse/map.json
/usr/bin/node tools/check.js --spec data/second-apocalypse-genealogy/map.json
/usr/bin/node tools/check.js --spec data/second-apocalypse-timeline/map.json
/usr/bin/node tools/check.js --spec data/second-apocalypse-cosmology/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/second-apocalypse/map.json --json
/usr/bin/node tools/review.js --spec data/second-apocalypse-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/second-apocalypse-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/second-apocalypse-cosmology/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/second-apocalypse.test.js

# 8. Validate patches/second-apocalypse.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/second-apocalypse.json","utf8"));
if(p.group!=="second-apocalypse")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/second-apocalypse.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/annals.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `second-apocalypse` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `second-apocalypse-cosmology` (`diagram:cosmology`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `second-apocalypse-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `second-apocalypse-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/second-apocalypse/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/second-apocalypse.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/second-apocalypse.json` (NEVER `tools/kit/write.js` or shared register files).
