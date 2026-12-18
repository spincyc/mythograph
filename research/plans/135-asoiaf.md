# Plan 135: A Song of Ice and Fire (`asoiaf`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `135 / 146` |
| **Source Group** | `asoiaf` (A Song of Ice and Fire) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `epic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **8** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/epic.json`) |
| **Blocked Citations to Eradicate** | **13 file occurrence(s)** across 10 unique sheet URL(s), 0 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/asoiaf.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/epic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/asoiaf.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/asoiaf/` | **P2 (thin)** | `book-01.json` (19.7 KiB), `book-02.json` (19.2 KiB), `book-03.json` (19.7 KiB), `book-04.json` (17.4 KiB), `book-05.json` (19.1 KiB), `dunk-01.json` (5.8 KiB), `dunk-02.json` (5.2 KiB), `dunk-03.json` (6.0 KiB), `geography.json` (1.7 KiB), `land.json` (102.7 KiB), `map.json` (0.5 KiB), `passages.json` (15.2 KiB), `places.json` (26.8 KiB) | `265,133 B` |
| `data/asoiaf-genealogy/` | **P2 (thin)** | `geography.json` (94.4 KiB), `lineages.json` (6.9 KiB), `map.json` (0.4 KiB), `places.json` (0.6 KiB) | `104,684 B` |
| `data/asoiaf-timeline/` | **P2 (thin)** | `geography.json` (70.8 KiB), `map.json` (0.6 KiB), `places.json` (0.5 KiB), `vol-01-the-hedge-knight.json` (2.2 KiB), `vol-02-the-sworn-sword.json` (1.9 KiB), `vol-03-the-mystery-knight.json` (0.8 KiB), `vol-04-a-game-of-thrones.json` (5.2 KiB), `vol-05-a-clash-of-kings.json` (1.2 KiB), `vol-06-a-storm-of-swords.json` (2.2 KiB), `vol-07-a-feast-for-crows.json` (1.3 KiB), `vol-08-a-dance-with-dragons.json` (2.6 KiB) | `91,506 B` |
| `data/asoiaf-board/` | **P2 (thin)** | `geography.json` (31.1 KiB), `map.json` (0.9 KiB) | `32,762 B` |

- **Group Focused Test(s):** `tests/asoiaf.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/asoiaf.json` (write `{"group":"asoiaf"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/epic.json`, `data/works/epic.json`, `docs/readings/epic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/asoiaf.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`asoiaf`** (`land`): preserve sheet ID `asoiaf`, book title(s) [“A Game of Thrones”, “A Clash of Kings”, “A Storm of Swords”, “A Feast for Crows”, “A Dance with Dragons”, “The Hedge Knight”, “The Sworn Sword”, “The Mystery Knight”], and every valid existing ID (80 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`asoiaf-genealogy`** (`genealogy`): preserve sheet ID `asoiaf-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (83 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`asoiaf-timeline`** (`timeline:braid`): preserve sheet ID `asoiaf-timeline`, book title(s) [“The Hedge Knight”, “The Sworn Sword”, “The Mystery Knight”, “A Game of Thrones”, “A Clash of Kings”, “A Storm of Swords”, “A Feast for Crows”, “A Dance with Dragons”], and every valid existing ID (53 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`asoiaf-board`** (`diagram:faction-board`): preserve sheet ID `asoiaf-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **8 work(s)** in subject `epic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-hedge-knight` | The Hedge Knight | George R. R. Martin | Tales of Dunk and Egg | `direct` | `asoiaf` / The Hedge Knight | 10 / 10 | clean |
| 2 | `the-sworn-sword` | The Sworn Sword | George R. R. Martin | Tales of Dunk and Egg | `direct` | `asoiaf` / The Sworn Sword | 10 / 10 | clean |
| 3 | `the-mystery-knight` | The Mystery Knight | George R. R. Martin | Tales of Dunk and Egg | `direct` | `asoiaf` / The Mystery Knight | 9 / 9 | clean |
| 4 | `a-game-of-thrones` | A Game of Thrones | George R. R. Martin | A Song of Ice and Fire | `direct` | `asoiaf` / A Game of Thrones | 15 / 15 | **BLOCKED — MUST REPLACE** |
| 5 | `a-clash-of-kings` | A Clash of Kings | George R. R. Martin | A Song of Ice and Fire | `direct` | `asoiaf` / A Clash of Kings | 15 / 15 | clean |
| 6 | `a-storm-of-swords` | A Storm of Swords | George R. R. Martin | A Song of Ice and Fire | `direct` | `asoiaf` / A Storm of Swords | 16 / 16 | clean |
| 7 | `a-feast-for-crows` | A Feast for Crows | George R. R. Martin | A Song of Ice and Fire | `direct` | `asoiaf` / A Feast for Crows | 15 / 15 | clean |
| 8 | `a-dance-with-dragons` | A Dance with Dragons | George R. R. Martin | A Song of Ice and Fire | `direct` | `asoiaf-timeline` / A Dance with Dragons | 15 / 15 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-hedge-knight` — *The Hedge Knight*
- **`work.field` (clean):** `Another question` — Penguin Random House · The Hedge Knight excerpt, Arlan’s burial and the roadside inn (<https://prhinternationalsales.com/book/?isbn=9780345533487>)

#### `the-sworn-sword` — *The Sworn Sword*
- **`work.field` (clean):** `Encounters and relationships` — A Wiki of Ice and Fire · Chequy Water, history and Dunk’s description (<https://awoiaf.westeros.org/index.php/Chequy_Water>)

#### `the-mystery-knight` — *The Mystery Knight*
- **`work.field` (clean):** `Another question` — A Wiki of Ice and Fire · The Mystery Knight plot summary, rooftop and pavilion (<https://awoiaf.westeros.org/index.php/The_Mystery_Knight#Plot>)

#### `a-game-of-thrones` — *A Game of Thrones*
- **BLOCKED `work.field` (MUST FIX via `patches/asoiaf.json`):** Category `Kinds and names` currently cites `LitCharts · A Game of Thrones, Bran I, chapter summary and analysis` (https://www.litcharts.com/lit/a-game-of-thrones/chapter-1-bran) — blocked domain(s): `litcharts.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Kinds and names`, and write the matching one-line `docs/readings/epic.md` prose update in `.scratch/report.md`.

#### `a-clash-of-kings` — *A Clash of Kings*
- **`work.field` (clean):** `Habitats and boundaries` — A Wiki of Ice and Fire · A Clash of Kings, chapter 12, Daenerys I synopsis (<https://awoiaf.westeros.org/index.php/A_Clash_of_Kings-Chapter_12>)

#### `a-storm-of-swords` — *A Storm of Swords*
- **`work.field` (clean):** `Kinds and names` — A Wiki of Ice and Fire · A Storm of Swords, Jon V · chapter synopsis (<https://awoiaf.westeros.org/index.php/A_Storm_of_Swords-Chapter_41>)

#### `a-feast-for-crows` — *A Feast for Crows*
- **`work.field` (clean):** `Encounters and relationships` — A Wiki of Ice and Fire · Quiet Isle, layout and events in Brienne VI–VII (<https://awoiaf.westeros.org/index.php/Quiet_Isle>)

#### `a-dance-with-dragons` — *A Dance with Dragons*
- **`work.field` (clean):** `Encounters and relationships` — A Wiki of Ice and Fire · Daenerys IX chapter synopsis (<https://awoiaf.westeros.org/index.php/A_Dance_with_Dragons-Daenerys_IX>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **50 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-parallel-books.json` | 16.8 KiB | JSON keys: title, targets[2], summary, confidence, scope, evidenceKey{4}, sources[12], citations[12], claims[7], occurrences[34] |
| `research/chronology/order-parallel-books.md` | 6.5 KiB | When parallel chapters share a day or a scene · Reading the two sequences · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v4/interlace.json` | 39.3 KiB | JSON keys: id, grammar, number, title, summary, baseline, targets[3], confidence, schema{8}, datasets[3] |
| `research/diagrams-v4/interlace.md` | 4.6 KiB | Interlace / How long did we leave a thread? · Five windows on three works · Compile the braid · Draw and navigate |
| `research/diagrams/plates-conflicts.json` | 42.9 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[5], citations[5], plates[4] |
| `research/diagrams/plates-conflicts.md` | 5.8 KiB | Who gets to decide what a record proves? · A Clash of Kings · Who appoints the Hand? · Titus Groan · Who can interrupt the rite? · Gravity’s Rainbow · Two maps and the excluded middle · Earthsea · A name heard at the water |

**Additional linked research files (32, grouped by directory):**
- `research/genealogy/`: `form-windows.json`, `form-windows.md`, `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/scenes/`: `asoiaf.json`, `asoiaf.md`
- `research/studies-v2/`: `doubles.json`, `doubles.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/unification-v2/`: `feasts.json`, `feasts.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `kingdoms-oracles.json`, `kingdoms-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Hedge%20Knight%20George%20R.%20R.%20Martin` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 13 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `asoiaf` | data/asoiaf/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/World_of_A_Song_of_Ice_and_Fire` |
| Sheet `asoiaf` | data/asoiaf/book-01.json (“A Game of Thrones”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Game_of_Thrones` |
| Sheet `asoiaf` | data/asoiaf/book-02.json (“A Clash of Kings”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Clash_of_Kings` |
| Sheet `asoiaf` | data/asoiaf/book-03.json (“A Storm of Swords”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Storm_of_Swords` |
| Sheet `asoiaf` | data/asoiaf/book-04.json (“A Feast for Crows”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Feast_for_Crows` |
| Sheet `asoiaf` | data/asoiaf/book-05.json (“A Dance with Dragons”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Dance_with_Dragons` |
| Sheet `asoiaf` | data/asoiaf/dunk-01.json (“The Hedge Knight”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_of_Dunk_and_Egg` |
| Sheet `asoiaf` | data/asoiaf/dunk-02.json (“The Sworn Sword”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_of_Dunk_and_Egg` |
| Sheet `asoiaf` | data/asoiaf/dunk-03.json (“The Mystery Knight”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_of_Dunk_and_Egg` |
| Sheet `asoiaf-genealogy` | data/asoiaf-genealogy/geography.json -> sources[53] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jon_Snow_(character)` |
| Sheet `asoiaf-timeline` | data/asoiaf-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Song_of_Ice_and_Fire` |
| Sheet `asoiaf-board` | data/asoiaf-board/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Song_of_Ice_and_Fire` |
| Work `a-game-of-thrones` field | data/works/epic.json -> a-game-of-thrones.field (“Kinds and names”) | `litcharts.com` | `https://www.litcharts.com/lit/a-game-of-thrones/chapter-1-bran` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/asoiaf.json`, create `.scratch/asoiaf/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~36 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `asoiaf` | `land` | `orig` | **P2 (thin)** | `265,133 B` | `74,602 B` | `135,825 B` | `1.000` | 7 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `asoiaf-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `104,684 B` | `40,861 B` | `55,608 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `asoiaf-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `91,506 B` | `53,907 B` | `68,539 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `asoiaf-board` | `diagram:faction-board` | `orig` | **P2 (thin)** | `32,762 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `asoiaf` — The Known World (P2, `land`)

- **Directory:** `data/asoiaf/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The chart follows George R. R. Martin’s book maps and The Lands of Ice and Fire. It covers the three Tales of Dunk and Egg novellas (209–212 AC) and the five novels from A Game of Thrones through A Dance with Dragons (297–300 AC), excluding material unique to the television adaptation. Westeros, the Narrow Sea, the Fre…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `265,133 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `250` | `>= 8` | ok | PASS |
| `stops` | `804` | `>= 40` | ok | PASS |
| `passages` | `77` | `>= 18` | ok | PASS |
| `sources` | `10` | `>= 5` | ok | PASS |
| `relief` | `45` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `14` (48 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 80 (41 major) · estimates: 43 · regions: 21 · titles: 30 · details: 34 · rivers: 21, hills: 9, ridges: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | A Game of Thrones | 43 | 166 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `book-02.json` | A Clash of Kings | 44 | 132 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `book-03.json` | A Storm of Swords | 44 | 143 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `book-04.json` | A Feast for Crows | 40 | 130 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `book-05.json` | A Dance with Dragons | 43 | 125 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `dunk-01.json` | The Hedge Knight | 12 | 34 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `dunk-02.json` | The Sworn Sword | 11 | 37 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `dunk-03.json` | The Mystery Knight | 13 | 37 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `asoiaf` (11 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`7`): 8 of 43 in “A Game of Thrones”: Bran Stark, Petyr Baelish, Varys, Barristan Selmy, Stannis Baratheon, Jeor Mormont, Samwell Tarly, Aemon Tar ; 7 of 44 in “A Clash of Kings”: Cressen, Sansa Stark, Bran Stark, Cersei Lannister, Sandor Clegane, Jaime Lannister, Balon Greyjoy ; 5 of 44 in “A Storm of Swords”: Chett, Cersei Lannister, Tywin Lannister, Joffrey Baratheon, Varys *(+4 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 18 places: “Last Hearth”, “Karhold”, “Torrhen's Square”, “Lannisport”, “Crakehall”, “Driftmark”, “The Arbor”, “Tarth” and 10 more
- **LOOK: Jargon** (`2`): “canonical” in 1 place: the limits of “A Game of Thrones” ; “witness” in 4 places: the note of “Catelyn Stark” in “A Clash of Kings”, the note of “Quentyn’s Dornish Mission” in “A Dance with Dragons”,
- **LOOK: Straight quotes** (`1`): 11 texts: “Craster's Keep”, “Torrhen's Square”, “King's Landing” and 8 more

**Visual Quality & Composition Standard for `asoiaf` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `asoiaf`:**
1. **Eradicate all 9 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/asoiaf.json`.
2. **Protect hard `p25` byte floor**: currently `265,133 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 8 volume(s) currently lacking visit callouts** (“A Game of Thrones”, “A Clash of Kings”, “A Storm of Swords”, “A Feast for Crows”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (11 total: Journey with one stop, Place no journey visits, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `asoiaf-board` — A Song of Ice and Fire · Who Appoints the Hand? (P2, `diagram:faction-board`)

- **Directory:** `data/asoiaf-board/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:faction-board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `monte-cristo-board` (49,764 B), `sun-eater-board` (33,270 B)
- **Current Subtitle:** A Clash of Kings (Tyrion I) — Tywin’s Sealed Letter, Royal Consent, Conditional Claimants & Private Leverage
- **Current Sheet Note:** Constitutional authority plate grounded in George R. R. Martin’s A Clash of Kings, Tyrion I: traces Tyrion Lannister’s entry into the Small Council bearing Lord Tywin’s sealed letter, Varys’s inspection of the gold wax seal, Cersei’s challenge invoking King Joffrey’s appointing prerogative, prospective marches by Renly…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `32,762 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `32,762 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:faction-board` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `edgeTypes` | Support | `5` | `>= 1` | PASS | Typed relationship taxonomy (alliance, betrayal, custody, patronage, rivalry) (minimum 1). |
| `hub.facets` | Support | `5` | `>= 1` | PASS | Central focal facets of the polymorphic hub or contested institution (minimum 1). |
| `zones` | Support | `4` | `>= 1` | PASS | Spatial arenas/territories grouping factions on the evidence board (minimum 1). |
| `edges` | **Core** | `18` | `>= 4` | PASS | CORE (>=4): Verified directional/typed edges linking factions or actors with chapter locators. |
| `ledgers` | Support | `3` | `>= 1` | PASS | Side evidence panels listing disputed claims, transfers, or faction states (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 5/5.

**Current `tools/review.js` Findings on `asoiaf-board` (5 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`1`): “A Clash of Kings (Tyrion I) — Tywin’s Sealed Letter, Roya…” is 15 words
- **LOOK: Jargon** (`3`): “ledger” in 3 places: the numeral of “FROM SEAL INSPECTION TO PRIVATE BARGAIN”, the numeral of “CONDITIONAL SCENARIOS VS. COMPLETED ACTS”, t ; “vector” in 5 places: the group of “Appointment / Mandate”, the group of “Inspection / Invocation”, the group of “Disputed Substitution” and ; “witness” in 4 places: the subtitle of “SMALL COUNCIL”, the badge of “Lord Varys”, “Council witness” and 1 more
- **LOOK: Straight quotes** (`1`): 1 text: “Tywin's Sealed Letter · Five Constitutional Tests”

**Visual Quality & Composition Standard for `asoiaf-board` (`diagram:faction-board`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `asoiaf-board`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/asoiaf.json`.
2. **Protect hard `p25` byte floor**: currently `32,762 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (5 total: Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `asoiaf-genealogy` — A Song of Ice and Fire · Genealogy (P2, `genealogy`)

- **Directory:** `data/asoiaf-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B), `laxdaela-kin` (73,006 B)
- **Current Sheet Note:** The five published novels, the Dunk and Egg stories and The World of Ice & Fire. Each tier has its generations on level rows. The first runs through the century before the novels, and the two below it share the same three generations. Wives, younger children and whole houses, the Tyrells among them, are left out where …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `104,684 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `7` | `>= 4` | ok | PASS |
| `stops` | `47` | `>= 20` | ok | PASS |
| `sources` | `96` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `104,684 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 83, unions: 16, houses: 9, edges: 32.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 7 | 47 | 0 | 44 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `asoiaf-genealogy` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in the sources of “Lineages & Key Threads”: 0 https://awoiaf.westeros.org/index.php/House_Targaryen, 1 https://awoiaf.westeros.org
- **LOOK: Long note** (`1`): the text of “Who can claim the Iron Throne?” is 51 words
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Renly Baratheon”

**Visual Quality & Composition Standard for `asoiaf-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `asoiaf-genealogy`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/asoiaf.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `104,684 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `asoiaf-timeline` — A Song of Ice and Fire · Timeline (P2, `timeline:braid`)

- **Directory:** `data/asoiaf-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Follow the royal succession and the separate journeys north and east. The first three markers give historical background. The novellas begin much later, with Dunk on his way to Ashford.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `91,506 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `53` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `13` | `>= 4` | ok | PASS |
| `routes / stops` | `18` routes / `103` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `50` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 53, strands: 7, links: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-hedge-knight.json` | The Hedge Knight | 3 | 21 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-02-the-sworn-sword.json` | The Sworn Sword | 2 | 7 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-03-the-mystery-knight.json` | The Mystery Knight | 1 | 2 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-04-a-game-of-thrones.json` | A Game of Thrones | 6 | 36 | 0 | 25 | **NO `route.visits` — add cited visits** |
| `vol-05-a-clash-of-kings.json` | A Clash of Kings | 1 | 6 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-06-a-storm-of-swords.json` | A Storm of Swords | 2 | 13 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `vol-07-a-feast-for-crows.json` | A Feast for Crows | 1 | 6 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-08-a-dance-with-dragons.json` | A Dance with Dragons | 2 | 12 | 0 | 13 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `asoiaf-timeline` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 3 entries in geography.sources: 3 https://awoiaf.westeros.org/index.php/Blackfyre_Rebellions, 5 https://awoiaf.westeros.org/index.php/Tales_
- **LOOK: Long note** (`5`): the uncertainty of “A Song of Ice and Fire · Timeline” is 47 words ; the note of “The Sworn Sword · Arc” in “The Sworn Sword” is 59 words ; the note of “A Storm of Swords · Arc” in “A Storm of Swords” is 47 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 1 text: “Robert's Rebellion & Peace”

**Visual Quality & Composition Standard for `asoiaf-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `asoiaf-timeline`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/asoiaf.json`.
2. **Protect hard `p25` byte floor**: currently `91,506 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 8 volume(s) currently lacking visit callouts** (“The Hedge Knight”, “The Sworn Sword”, “The Mystery Knight”, “A Game of Thrones”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/asoiaf patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/epic.json`, `data/plates/epic.json`, `docs/readings/epic.md`, and every existing file in `data/asoiaf/`, `data/asoiaf-genealogy/`, `data/asoiaf-timeline/`, `data/asoiaf-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/asoiaf/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/asoiaf/`, `data/asoiaf-board/`, `data/asoiaf-genealogy/`, `data/asoiaf-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/asoiaf.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/asoiaf.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: asoiaf (land)
/usr/bin/python3 tools/preview.py --spec data/asoiaf/map.json --out .scratch/asoiaf/full
/usr/bin/python3 tools/preview.py --spec data/asoiaf/map.json --crop 0,0,700,480 --out .scratch/asoiaf/nw
/usr/bin/python3 tools/preview.py --spec data/asoiaf/map.json --crop 700,0,700,480 --out .scratch/asoiaf/ne
/usr/bin/python3 tools/preview.py --spec data/asoiaf/map.json --crop 0,480,700,480 --out .scratch/asoiaf/sw
/usr/bin/python3 tools/preview.py --spec data/asoiaf/map.json --crop 700,480,700,480 --out .scratch/asoiaf/se
/usr/bin/python3 tools/preview.py asoiaf --reader --out .scratch/asoiaf/reader
# Sheet: asoiaf-board (diagram:faction-board)
/usr/bin/python3 tools/preview.py --spec data/asoiaf-board/map.json --out .scratch/asoiaf-board/full
/usr/bin/python3 tools/preview.py --spec data/asoiaf-board/map.json --crop 0,0,700,480 --out .scratch/asoiaf-board/nw
/usr/bin/python3 tools/preview.py --spec data/asoiaf-board/map.json --crop 700,0,700,480 --out .scratch/asoiaf-board/ne
/usr/bin/python3 tools/preview.py --spec data/asoiaf-board/map.json --crop 0,480,700,480 --out .scratch/asoiaf-board/sw
/usr/bin/python3 tools/preview.py --spec data/asoiaf-board/map.json --crop 700,480,700,480 --out .scratch/asoiaf-board/se
/usr/bin/python3 tools/preview.py asoiaf-board --reader --out .scratch/asoiaf-board/reader
# Sheet: asoiaf-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/asoiaf-genealogy/map.json --out .scratch/asoiaf-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/asoiaf-genealogy/map.json --crop 0,0,700,480 --out .scratch/asoiaf-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/asoiaf-genealogy/map.json --crop 700,0,700,480 --out .scratch/asoiaf-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/asoiaf-genealogy/map.json --crop 0,480,700,480 --out .scratch/asoiaf-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/asoiaf-genealogy/map.json --crop 700,480,700,480 --out .scratch/asoiaf-genealogy/se
/usr/bin/python3 tools/preview.py asoiaf-genealogy --reader --out .scratch/asoiaf-genealogy/reader
# Sheet: asoiaf-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/asoiaf-timeline/map.json --out .scratch/asoiaf-timeline/full
/usr/bin/python3 tools/preview.py --spec data/asoiaf-timeline/map.json --crop 0,0,700,480 --out .scratch/asoiaf-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/asoiaf-timeline/map.json --crop 700,0,700,480 --out .scratch/asoiaf-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/asoiaf-timeline/map.json --crop 0,480,700,480 --out .scratch/asoiaf-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/asoiaf-timeline/map.json --crop 700,480,700,480 --out .scratch/asoiaf-timeline/se
/usr/bin/python3 tools/preview.py asoiaf-timeline --reader --out .scratch/asoiaf-timeline/reader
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
}' asoiaf asoiaf-genealogy asoiaf-timeline asoiaf-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/asoiaf/map.json
/usr/bin/node tools/check.js --spec data/asoiaf-genealogy/map.json
/usr/bin/node tools/check.js --spec data/asoiaf-timeline/map.json
/usr/bin/node tools/check.js --spec data/asoiaf-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/asoiaf/map.json --json
/usr/bin/node tools/review.js --spec data/asoiaf-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/asoiaf-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/asoiaf-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/asoiaf.test.js

# 8. Validate patches/asoiaf.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/asoiaf.json","utf8"));
if(p.group!=="asoiaf")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/asoiaf.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/epic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `asoiaf` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `asoiaf-board` (`diagram:faction-board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `asoiaf-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `asoiaf-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Work `a-game-of-thrones` `field`:** Blocked URL replaced in `patches/asoiaf.json` (preserving category `Kinds and names`) with matching `docs/readings/epic.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/asoiaf/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/asoiaf.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/asoiaf.json` (NEVER `tools/kit/write.js` or shared register files).
