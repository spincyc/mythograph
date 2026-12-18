# Plan 125: The Border Trilogy (`border-trilogy`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `125 / 146` |
| **Source Group** | `border-trilogy` (The Border Trilogy) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `border` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/border.json`) |
| **Blocked Citations to Eradicate** | **82 file occurrence(s)** across 41 unique sheet URL(s), 3 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/border-trilogy.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/border.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/border-trilogy.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/border-trilogy/` | **P2 (thin)** | `bt-01.json` (10.8 KiB), `bt-02.json` (11.4 KiB), `bt-03.json` (10.0 KiB), `geography.json` (4.3 KiB), `land.json` (18.2 KiB), `map.json` (0.5 KiB), `passages.json` (10.9 KiB), `places.json` (13.2 KiB) | `81,266 B` |
| `data/border-trilogy-timeline/` | **P2 (thin)** | `geography.json` (50.0 KiB), `map.json` (0.5 KiB), `places.json` (0.3 KiB), `vol-01-all-the-pretty-horses.json` (3.7 KiB), `vol-02-the-crossing.json` (3.5 KiB), `vol-03-cities-of-the-plain.json` (3.1 KiB) | `62,421 B` |
| `data/border-trilogy-itinerary/` | **P2 (thin)** | `geography.json` (22.1 KiB), `map.json` (0.6 KiB) | `23,226 B` |

- **Group Focused Test(s):** `tests/border-trilogy.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/border-trilogy.json` (write `{"group":"border-trilogy"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/border.json`, `data/works/border.json`, `docs/readings/border.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/border-trilogy.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`border-trilogy`** (`land`): preserve sheet ID `border-trilogy`, book title(s) [“All the Pretty Horses”, “The Crossing”, “Cities of the Plain”], and every valid existing ID (39 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`border-trilogy-timeline`** (`timeline:warp`): preserve sheet ID `border-trilogy-timeline`, book title(s) [“All the Pretty Horses”, “The Crossing”, “Cities of the Plain”], and every valid existing ID (48 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`border-trilogy-itinerary`** (`diagram:itinerary`): preserve sheet ID `border-trilogy-itinerary`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `border`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `all-the-pretty-horses` | All the Pretty Horses | Cormac McCarthy | The Border Trilogy | `direct` | `border-trilogy` / All the Pretty Horses | 18 / 18 | clean |
| 2 | `the-crossing` | The Crossing | Cormac McCarthy | The Border Trilogy | `direct` | `border-trilogy` / The Crossing | 17 / 17 | clean |
| 3 | `cities-of-the-plain` | Cities of the Plain | Cormac McCarthy | The Border Trilogy | `direct` | `border-trilogy` / Cities of the Plain | 15 / 15 | **BLOCKED — MUST REPLACE** |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `all-the-pretty-horses` — *All the Pretty Horses*
- **`work.field` (clean):** `Encounters and relationships` — World Literature and Its Times via Encyclopedia.com · The Novel in Focus, campfire passage on p. 274 (<https://www.encyclopedia.com/arts/culture-magazines/all-pretty-horses-0>)

#### `the-crossing` — *The Crossing*
- **`work.field` (clean):** `Encounters and relationships` — Penguin Random House Secondary Education · Part I opening excerpt (<https://penguinrandomhousesecondaryeducation.com/book/?isbn=9780679760849>)

#### `cities-of-the-plain` — *Cities of the Plain*
- **BLOCKED `work.field` (MUST FIX via `patches/border-trilogy.json`):** Category `Encounters and relationships` currently cites `SuperSummary · Chapter 3 summary, dog hunt and den` (https://www.supersummary.com/cities-of-the-plain/chapter-3-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/border.md` prose update in `.scratch/report.md`.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **42 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/order-late-reports.json` | 22.5 KiB | JSON keys: title, targets[3], summary, confidence, scope, evidenceKey{4}, sources[14], citations[14], claims[10], letterIndex{4} |
| `research/chronology/order-late-reports.md` | 8.3 KiB | Letters, broadcasts and the dates of reports · Three controls on projection · Evidence by passage · Tests · Source key |
| `research/chronology/projections.json` | 25.3 KiB | JSON keys: title, targets[5], confidence, summary, snapshot, evidence, basis, baseline{5}, sources[9], correction{9} |
| `research/chronology/projections.md` | 2.8 KiB | Two orders, five plots and a chapter inversion · A reproducible correction · Reading tests |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/mccarthy-genealogies.json` | 110.6 KiB | JSON keys: id, title, summary, baseline, confidence, targets[6], upgrade{2}, citations[26], witnesses{33}, nodes[94] |
| `research/companions-v3/lineages/mccarthy-genealogies.md` | 4.9 KiB | McCarthy / Two families called by other names · Border Trilogy · Blood Meridian · Access and replay |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |

**Additional linked research files (24, grouped by directory):**
- `research/diagrams-v2/`: `plates-public-records.json`, `plates-public-records.md`
- `research/genealogy/`: `new-borderlands.json`, `new-borderlands.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/tours-v2/`: `shadow.json`, `shadow.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=All%20the%20Pretty%20Horses%20Cormac%20McCarthy` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 82 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/All_the_Pretty_Horses_(novel)` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crossing_(McCarthy_novel)` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cities_of_the_Plain_(novel)` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hidalgo_County,_New_Mexico` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Sands_Missile_Range` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trinity_(nuclear_test)` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cuatro_Ci%C3%A9negas` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Saltillo` |
| Sheet `border-trilogy` | data/border-trilogy/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Casas_Grandes` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/All_the_Pretty_Horses_(novel)` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/San_Angelo,_Texas` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Langtry,_Texas` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cuatro_Ci%C3%A9negas` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Saltillo` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Zacatecas,_Zacatecas` |
| Sheet `border-trilogy` | data/border-trilogy/bt-01.json (“All the Pretty Horses”) -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/all-the-pretty-horses/part-4` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crossing_(McCarthy_novel)` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hidalgo_County,_New_Mexico` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Casas_Grandes` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bavispe` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trinity_(nuclear_test)` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-3-pages-274-332-summary/` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[8] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/summary/` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[12] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-2-summary/` |
| Sheet `border-trilogy` | data/border-trilogy/bt-02.json (“The Crossing”) -> sources[13] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-3-pages-215-274-summary/` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cities_of_the_Plain_(novel)` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Orogrande,_New_Mexico` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alamogordo,_New_Mexico` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Sands_Missile_Range` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/El_Paso,_Texas` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ciudad_Ju%C3%A1rez` |
| Sheet `border-trilogy` | data/border-trilogy/bt-03.json (“Cities of the Plain”) -> sources[11] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/epilogue-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/All_the_Pretty_Horses_(novel)` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crossing_(McCarthy_novel)` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cities_of_the_Plain_(novel)` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trinity_(nuclear_test)` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ten_Tragic_Days` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Sands_Missile_Range` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-3-pages-274-332-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[12] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[15] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/epilogue-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-1-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[18] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/geography.json -> sources[19] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-4-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-01-all-the-pretty-horses.json (“All the Pretty Horses”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-01-all-the-pretty-horses.json (“All the Pretty Horses”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ten_Tragic_Days` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-02-the-crossing.json (“The Crossing”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-02-the-crossing.json (“The Crossing”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-3-pages-274-332-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-02-the-crossing.json (“The Crossing”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-02-the-crossing.json (“The Crossing”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trinity_(nuclear_test)` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-03-cities-of-the-plain.json (“Cities of the Plain”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-03-cities-of-the-plain.json (“Cities of the Plain”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-1-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-03-cities-of-the-plain.json (“Cities of the Plain”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-03-cities-of-the-plain.json (“Cities of the Plain”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-4-summary/` |
| Sheet `border-trilogy-timeline` | data/border-trilogy-timeline/vol-03-cities-of-the-plain.json (“Cities of the Plain”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/epilogue-summary/` |
| Sheet `border-trilogy-itinerary` | data/border-trilogy-itinerary/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Border_Trilogy` |
| Sheet `border-trilogy-itinerary` | data/border-trilogy-itinerary/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/All_the_Pretty_Horses_(novel)` |
| Sheet `border-trilogy-itinerary` | data/border-trilogy-itinerary/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crossing_(McCarthy_novel)` |
| Sheet `border-trilogy-itinerary` | data/border-trilogy-itinerary/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cities_of_the_Plain_(novel)` |
| Plate `all-the-pretty-horses` | data/plates/border.json -> all-the-pretty-horses.sources[2] (1-based #3; cited by #12 (III · Saltillo: A price for protection), #13 (III · after release: A dinner in town)) | `sparknotes.com` | `https://www.sparknotes.com/lit/allthepretty/section5/` |
| Plate `all-the-pretty-horses` | data/plates/border.json -> all-the-pretty-horses.sources[3] (1-based #4; cited by #15 (IV · Torreón and Zacatecas: A call and a meeting)) | `litcharts.com` | `https://www.litcharts.com/lit/all-the-pretty-horses/part-4` |
| Plate `all-the-pretty-horses` | data/plates/border.json -> all-the-pretty-horses.sources[5] (1-based #6; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/all-the-pretty-horses/characters` |
| Plate `all-the-pretty-horses` | data/plates/border.json -> all-the-pretty-horses.sources[7] (1-based #8; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/all-the-pretty-horses/part-3` |
| Plate `all-the-pretty-horses` | data/plates/border.json -> all-the-pretty-horses.sources[8] (1-based #9; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/all-the-pretty-horses/part-4` |
| Plate `all-the-pretty-horses` | data/plates/border.json -> all-the-pretty-horses.sources[9] (1-based #10; cited by #8 (II · breeding stock: New work for John Grady), #9 (II · house: Chess with Alfonsa)) | `litcharts.com` | `https://www.litcharts.com/lit/all-the-pretty-horses/part-2` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[0] (1-based #1; cited by #13 (Epilogue · travel: Employers and a vanished grave), #15 (Epilogue · household: A place for an old man)) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/epilogue-summary/` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[2] (1-based #3; cited by no event row) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-2-summary/` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[6] (1-based #7; cited by no event row) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-4-summary/` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[7] (1-based #8; cited by no event row) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/epilogue-summary/` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[10] (1-based #11; cited by #4 (II · Juárez: An intermediary), #5 (II · after the auction: What Mac remembers), #6 (II · White Lake: Billy as envoy)) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-2-summary/` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[11] (1-based #12; cited by #7 (III · the dogs: A group undertaking), #8 (III · a ruined house: Repairs in advance), #9 (III · failed departure: Magdalena intercepted)) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-3-summary/` |
| Plate `cities-of-the-plain` | data/plates/border.json -> cities-of-the-plain.sources[12] (1-based #13; cited by #10 (IV · Billy’s inquiry: A visit to the morgue reported), #11 (IV · Juárez: A return to the house)) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-4-summary/` |
| Plate `the-crossing` | data/plates/border.json -> the-crossing.sources[1] (1-based #2; cited by #1 (I · memory: A border before the hunt), #3 (I · tracks: A lesson in reading signs), #4 (I · consultation: A trapper’s account)) | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-1-pages-3-64-summary/` |
| Plate `the-crossing` | data/plates/border.json -> the-crossing.sources[6] (1-based #7; cited by #8 (II · the collapsed church: A witness inside ruins), #9 (II · home: An empty house), #10 (II · Bacerac: A horse they know), #11 (II · the girl: A third traveller)) | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-2-summary/` |
| Plate `the-crossing` | data/plates/border.json -> the-crossing.sources[7] (1-based #8; cited by #12 (III · the blind man: Three listeners), #13 (III · treatment: Recovery and refusal)) | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/part-3-pages-274-332-summary/` |
| Plate `the-crossing` | data/plates/border.json -> the-crossing.sources[8] (1-based #9; cited by #14 (IV · enlistment: A rejected applicant)) | `supersummary.com` | `https://www.supersummary.com/the-crossing-mccarthy/summary/` |
| Work `cities-of-the-plain` field | data/works/border.json -> cities-of-the-plain.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/cities-of-the-plain/chapter-3-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/border-trilogy.json`, create `.scratch/border-trilogy/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~106 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `border-trilogy` | `land` | `orig` | **P2 (thin)** | `81,266 B` | `74,602 B` | `135,825 B` | `1.000` | 24 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `border-trilogy-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `62,421 B` | `53,907 B` | `68,539 B` | `1.000` | 13 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `border-trilogy-itinerary` | `diagram:itinerary` | `orig` | **P2 (thin)** | `23,226 B` | `23,148 B` | `29,005 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `border-trilogy` — Texas, New Mexico & Northern Mexico (1939–1952) (P2, `land`)

- **Directory:** `data/border-trilogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-aspect projection of the American Southwest and Northern Mexico (centered on 28.5° N, 113.2° W to 92.3° W; scale bar calibrated at 28.5° N) spanning the complete geographical canvas of Cormac McCarthy’s Border Trilogy (1939–1952 & 2002 Epilogue): West Texas and Coahuila to Zacatecas in All the Pretty Horses (c. 19…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `81,266 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `47` | `>= 8` | ok | PASS |
| `stops` | `227` | `>= 40` | ok | PASS |
| `passages` | `73` | `>= 18` | ok | PASS |
| `sources` | `13` | `>= 5` | ok | PASS |
| `relief` | `32` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `5` (3 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `24` | `0` | **remove 24 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 39 (21 major) · estimates: 10 · regions: 10 · titles: 22 · details: 25 · rivers: 16, hills: 5, ridges: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `bt-01.json` | All the Pretty Horses | 15 | 63 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `bt-02.json` | The Crossing | 17 | 90 | 0 | 14 | **NO `route.visits` — add cited visits** |
| `bt-03.json` | Cities of the Plain | 15 | 74 | 0 | 13 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `border-trilogy` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 5 of 15 in “All the Pretty Horses”: Emilio Pérez, The Cuchillero, Luis (The Vaquero), Reverend Jimmy Blevins, The Ozona Judge ; 6 of 17 in “The Crossing”: Quijada, Don Arnulfo, Mr. Echols, The Alguacil of Morelos, The Manco (Babícora Foreman), The Doctor from Casas Gr ; 5 of 15 in “Cities of the Plain”: Socorro, The Blind Maestro, Mr. Johnson (Old Ranch Hand), The Stranger Beneath the Overpass, Betty & The A
- **LOOK: Place no journey visits** (`1`): 6 places: “Trinity Site (Jornada del Muerto)”, “Truth or Consequences”, “Cuauhtémoc”, “Camargo”, “Hermosillo”, “Monclova”
- **LOOK: Long note** (`8`): the note of “John Grady Cole” in “All the Pretty Horses” is 89 words ; the note of “Lacey Rawlins” in “All the Pretty Horses” is 61 words ; the note of “Jimmy Blevins” in “All the Pretty Horses” is 66 words *(+5 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`1`): “El Paso & Ciudad Juárez (Cities of the Plain)” is 8 words
- **LOOK: Jargon** (`1`): “ledger” in 1 place: the note of “The Blind Maestro” in “Cities of the Plain”

**Visual Quality & Composition Standard for `border-trilogy` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `border-trilogy`:**
1. **Eradicate all 36 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/border-trilogy.json`.
2. **Protect hard `p25` byte floor**: currently `81,266 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“All the Pretty Horses”, “The Crossing”, “Cities of the Plain”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Long note, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `border-trilogy-itinerary` — The Border Trilogy · Cross-Border Journeys & Convergent Dates (P2, `diagram:itinerary`)

- **Directory:** `data/border-trilogy-itinerary/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Billy and John Grady at Cross Fours
- **Current Sheet Note:** Marey space-time itinerary uniting Billy Parham’s three Mexican crossings (The Crossing, pre-WWII to July 1945), John Grady Cole’s Coahuila ride (All the Pretty Horses, autumn 1949 to 1951), their 1952 convergence on Mac McGovern’s Cross Fours Ranch (Cities of the Plain), and Billy’s 2002 epilogue. Strictly enforces Ma…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `23,226 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `23,226 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `3` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `4` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `15` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 4/4.

**Current `tools/review.js` Findings on `border-trilogy-itinerary` (3 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`3`): “audit” in 1 place: “Itinerary Dossier & Dwell Audit” ; “dossier” in 1 place: “Itinerary Dossier & Dwell Audit” ; “invariant” in 1 place: the sheet’s note

**Visual Quality & Composition Standard for `border-trilogy-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `border-trilogy-itinerary`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/border-trilogy.json`.
2. **Protect hard `p25` byte floor**: currently `23,226 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (3 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `border-trilogy-timeline` — The Border Trilogy · Timeline (P2, `timeline:warp`)

- **Directory:** `data/border-trilogy-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** The empty years between John Grady’s death and the overpass belong to Billy’s later life. Reports of Boyd’s death and the unexplained gap in Magdalena’s last journey remain distinct from discoveries of their bodies.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `62,421 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `48` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `16` routes / `141` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `23` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `13` | `0` | **remove 13 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 48, tracks: 5, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-all-the-pretty-horses.json` | All the Pretty Horses | 6 | 50 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-02-the-crossing.json` | The Crossing | 5 | 52 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-03-cities-of-the-plain.json` | Cities of the Plain | 5 | 39 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `border-trilogy-timeline` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`4`): 6 entries in geography.sources: 0 https://en.wikipedia.org/wiki/The_Border_Trilogy, 1 https://en.wikipedia.org/wiki/All_the_Pretty_Horses_(n ; 2 entries in the sources of “All the Pretty Horses”: 0 https://en.wikipedia.org/wiki/The_Border_Trilogy, 1 https://www.penguinrandomhouse.co ; 2 entries in the sources of “The Crossing”: 0 https://en.wikipedia.org/wiki/The_Border_Trilogy, 1 https://www.penguinrandomhouse.com/books/1 *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 1 place: “Alejandra, Magdalena & Witnesses”

**Visual Quality & Composition Standard for `border-trilogy-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `border-trilogy-timeline`:**
1. **Eradicate all 24 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/border-trilogy.json`.
2. **Protect hard `p25` byte floor**: currently `62,421 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“All the Pretty Horses”, “The Crossing”, “Cities of the Plain”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/border-trilogy.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/border-trilogy.json` **COMPLETELY REPLACES** the work's object in `data/plates/border.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `all-the-pretty-horses` (`data/plates/border.json`)
- **Current metrics:** 18 events, 10 sources, 0 places, 0 routes, 34 links.
- **Current `focus`:** Horse ownership repeatedly requires a witness. John Grady’s word carries different weight at the ranch, in detention and before a judge back in Texas.
- **Current `limit`:** Part numbers follow the novel. Alfonsa’s accounts of her family and the boys’ guesses about their release are distinct kinds of testimony. Publisher guides and licensed extracts give uneven access to the four parts.
- **Blocked URLs to eradicate (5):** `https://www.litcharts.com/lit/all-the-pretty-horses/characters`, `https://www.litcharts.com/lit/all-the-pretty-horses/part-2`, `https://www.litcharts.com/lit/all-the-pretty-horses/part-3`, `https://www.litcharts.com/lit/all-the-pretty-horses/part-4`, `https://www.sparknotes.com/lit/allthepretty/section5/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `cities-of-the-plain` (`data/plates/border.json`)
- **Current metrics:** 15 events, 13 sources, 0 places, 0 routes, 27 links.
- **Current `focus`:** Billy, who once set out to retrieve a brother, has to carry another man’s proposal across the border. The epilogue makes his own survival depend on a household that takes him in.
- **Current `limit`:** The late account of a dream has several narrators. The coda follows Billy across decades, with large gaps between recorded jobs. Chapter accounts supplement excerpts and a publisher’s guide.
- **Blocked URLs to eradicate (4):** `https://www.supersummary.com/cities-of-the-plain/chapter-2-summary/`, `https://www.supersummary.com/cities-of-the-plain/chapter-3-summary/`, `https://www.supersummary.com/cities-of-the-plain/chapter-4-summary/`, `https://www.supersummary.com/cities-of-the-plain/epilogue-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-crossing` (`data/plates/border.json`)
- **Current metrics:** 17 events, 9 sources, 0 places, 0 routes, 13 links.
- **Current `focus`:** The first journey begins as an attempt to restore a living creature to its range. The next two change the object of recovery from stolen horses to a lost brother and then his remains.
- **Current `limit`:** Billy hears different versions of Boyd’s fate. The tales of the church, the blind man and the aircraft have their own witnesses. An atomic reading of the last light requires outside chronology.
- **Blocked URLs to eradicate (4):** `https://www.supersummary.com/the-crossing-mccarthy/part-1-pages-3-64-summary/`, `https://www.supersummary.com/the-crossing-mccarthy/part-2-summary/`, `https://www.supersummary.com/the-crossing-mccarthy/part-3-pages-274-332-summary/`, `https://www.supersummary.com/the-crossing-mccarthy/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/border-trilogy patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/border.json`, `data/plates/border.json`, `docs/readings/border.md`, and every existing file in `data/border-trilogy/`, `data/border-trilogy-timeline/`, `data/border-trilogy-itinerary/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/border-trilogy/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/border-trilogy/`, `data/border-trilogy-itinerary/`, `data/border-trilogy-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/border-trilogy.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/border-trilogy.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: border-trilogy (land)
/usr/bin/python3 tools/preview.py --spec data/border-trilogy/map.json --out .scratch/border-trilogy/full
/usr/bin/python3 tools/preview.py --spec data/border-trilogy/map.json --crop 0,0,700,480 --out .scratch/border-trilogy/nw
/usr/bin/python3 tools/preview.py --spec data/border-trilogy/map.json --crop 700,0,700,480 --out .scratch/border-trilogy/ne
/usr/bin/python3 tools/preview.py --spec data/border-trilogy/map.json --crop 0,480,700,480 --out .scratch/border-trilogy/sw
/usr/bin/python3 tools/preview.py --spec data/border-trilogy/map.json --crop 700,480,700,480 --out .scratch/border-trilogy/se
/usr/bin/python3 tools/preview.py border-trilogy --reader --out .scratch/border-trilogy/reader
# Sheet: border-trilogy-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-itinerary/map.json --out .scratch/border-trilogy-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-itinerary/map.json --crop 0,0,700,480 --out .scratch/border-trilogy-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-itinerary/map.json --crop 700,0,700,480 --out .scratch/border-trilogy-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-itinerary/map.json --crop 0,480,700,480 --out .scratch/border-trilogy-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-itinerary/map.json --crop 700,480,700,480 --out .scratch/border-trilogy-itinerary/se
/usr/bin/python3 tools/preview.py border-trilogy-itinerary --reader --out .scratch/border-trilogy-itinerary/reader
# Sheet: border-trilogy-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-timeline/map.json --out .scratch/border-trilogy-timeline/full
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-timeline/map.json --crop 0,0,700,480 --out .scratch/border-trilogy-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-timeline/map.json --crop 700,0,700,480 --out .scratch/border-trilogy-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-timeline/map.json --crop 0,480,700,480 --out .scratch/border-trilogy-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/border-trilogy-timeline/map.json --crop 700,480,700,480 --out .scratch/border-trilogy-timeline/se
/usr/bin/python3 tools/preview.py border-trilogy-timeline --reader --out .scratch/border-trilogy-timeline/reader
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
}' border-trilogy border-trilogy-timeline border-trilogy-itinerary

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/border-trilogy/map.json
/usr/bin/node tools/check.js --spec data/border-trilogy-timeline/map.json
/usr/bin/node tools/check.js --spec data/border-trilogy-itinerary/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/border-trilogy/map.json --json
/usr/bin/node tools/review.js --spec data/border-trilogy-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/border-trilogy-itinerary/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/border-trilogy.test.js

# 8. Validate patches/border-trilogy.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/border-trilogy.json","utf8"));
if(p.group!=="border-trilogy")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/border-trilogy.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/border.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `border-trilogy` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `border-trilogy-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `border-trilogy-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `all-the-pretty-horses`:** Complete replacement plate submitted in `patches/border-trilogy.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `cities-of-the-plain`:** Complete replacement plate submitted in `patches/border-trilogy.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-crossing`:** Complete replacement plate submitted in `patches/border-trilogy.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `cities-of-the-plain` `field`:** Blocked URL replaced in `patches/border-trilogy.json` (preserving category `Encounters and relationships`) with matching `docs/readings/border.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/border-trilogy/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/border-trilogy.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/border-trilogy.json` (NEVER `tools/kit/write.js` or shared register files).
