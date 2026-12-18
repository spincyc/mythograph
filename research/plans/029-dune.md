# Plan 029: Dune (`dune`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `029 / 146` |
| **Source Group** | `dune` (Dune) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.917`) |
| **Subject / Category** | `worlds` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **6** (0 deferred Wave 3; 2 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**5 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/worlds.json`) |
| **Blocked Citations to Eradicate** | **64 file occurrence(s)** across 37 unique sheet URL(s), 1 flagged plate(s), and 2 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/dune.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worlds.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dune.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/dune-arrakis/` | **P2 (thin)** | `geography.json` (2.0 KiB), `land.json` (50.1 KiB), `map.json` (0.5 KiB), `passages.json` (10.2 KiB), `places.json` (19.4 KiB) | `84,053 B` |
| `data/dune-imperium/` | **P0 (stub)** | `geography.json` (7.9 KiB), `map.json` (0.5 KiB), `passages.json` (4.3 KiB), `places.json` (7.6 KiB) | `20,807 B` |
| `data/dune-genealogy/` | **P2 (thin)** | `geography.json` (69.9 KiB), `lineages.json` (3.7 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB) | `76,128 B` |
| `data/dune-timeline/` | **P2 (thin)** | `geography.json` (63.3 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-dune.json` (2.5 KiB), `vol-02-dune-messiah.json` (2.3 KiB), `vol-03-children-of-dune.json` (1.7 KiB), `vol-04-god-emperor-of-dune.json` (1.6 KiB), `vol-05-heretics-of-dune.json` (2.0 KiB), `vol-06-chapterhouse-dune.json` (2.2 KiB) | `78,270 B` |
| `data/dune-board/` | **P2 (thin)** | `geography.json` (34.9 KiB), `map.json` (0.9 KiB) | `36,647 B` |

- **Group Focused Test(s):** `tests/dune.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dune.json` (write `{"group":"dune"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worlds.json`, `data/works/worlds.json`, `docs/readings/worlds.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dune.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`dune-arrakis`** (`land`): preserve sheet ID `dune-arrakis`, book title(s) [“Dune”, “Dune Messiah”, “Children of Dune”, “God Emperor of Dune”, “Heretics of Dune”], and every valid existing ID (20 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dune-imperium`** (`stars`): preserve sheet ID `dune-imperium`, book title(s) [“Dune”, “Dune Messiah”, “Children of Dune”, “God Emperor of Dune”, “Heretics of Dune”, “Chapterhouse: Dune”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dune-genealogy`** (`genealogy`): preserve sheet ID `dune-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (52 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dune-timeline`** (`timeline:chronicle`): preserve sheet ID `dune-timeline`, book title(s) [“Dune”, “Dune Messiah”, “Children of Dune”, “God Emperor of Dune”, “Heretics of Dune”, “Chapterhouse: Dune”], and every valid existing ID (52 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dune-board`** (`diagram:faction-board`): preserve sheet ID `dune-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **6 work(s)** in subject `worlds`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `dune` | Dune | Frank Herbert | Ecological space opera | `direct` | `dune-arrakis` / Dune | 9 / 9 | clean |
| 2 | `dune-messiah` | Dune Messiah | Frank Herbert | Dune | `direct` | `dune-timeline` / Dune Messiah | 7 / 7 | clean |
| 3 | `children-of-dune` | Children of Dune | Frank Herbert | Dune | `direct` | `dune-arrakis` / Children of Dune | 18 / 18 | **BLOCKED — MUST REPLACE** |
| 4 | `god-emperor-of-dune` | God Emperor of Dune | Frank Herbert | Dune | `direct` | `dune-arrakis` / God Emperor of Dune | 8 / 8 | clean |
| 5 | `heretics-of-dune` | Heretics of Dune | Frank Herbert | Dune | `direct` | `dune-arrakis` / Heretics of Dune | 8 / 8 | **BLOCKED — MUST REPLACE** |
| 6 | `chapterhouse-dune` | Chapterhouse: Dune | Frank Herbert | Dune | `direct` | `dune-imperium` / Chapterhouse: Dune | 8 / 8 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `dune` — *Dune*
- **`work.field` (clean):** `Development and transformation` — Gaspar de Freitas · Dune(s), p. 4 · analysis of Appendix I (<https://repositorio.ulisboa.pt/bitstream/10451/50668/1/20530196211056814.pdf#page=4>)

#### `dune-messiah` — *Dune Messiah*
- **`work.field` (clean):** `Habitats and boundaries` — Penguin Random House excerpt · Bronso’s interrogation (<https://www.penguinrandomhouseretail.com/book/?isbn=9780593098233>)

#### `children-of-dune` — *Children of Dune*
- **BLOCKED `work.field` (MUST FIX via `patches/dune.json`):** Category `Encounters and relationships` currently cites `SuperSummary · Children of Dune, chapter summaries 52–54, 59 and 61` (https://www.supersummary.com/children-of-dune/chapters-52-64-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `god-emperor-of-dune` — *God Emperor of Dune*
- **`work.field` (clean):** `Development and transformation` — Frank Herbert · God Emperor of Dune excerpt · river escape and bridge collapse, PDF pages 4 and 12 (<https://gwern.net/doc/fiction/science-fiction/frank-herbert/1981-herbert-playboy-godemperorofdune.pdf>)

#### `heretics-of-dune` — *Heretics of Dune*
- **BLOCKED `work.field` (MUST FIX via `patches/dune.json`):** Category `Encounters and relationships` currently cites `SuperSummary · plot summary, desert rescue and closing scene` (https://www.supersummary.com/heretics-of-dune/summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `chapterhouse-dune` — *Chapterhouse: Dune*
- **`work.field` (clean):** `Habitats and boundaries` — Penguin Random House Library · synopsis and opening excerpt, Odrade at the window (<https://penguinrandomhouselibrary.com/book/?isbn=9780593201770>)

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
| `research/chronology/dual-eras.json` | 22.4 KiB | JSON keys: title, targets[6], summary, confidence, scope, conventions{4}, sources[14], citations[14], analyses[6] |
| `research/chronology/dual-eras.md` | 13.5 KiB | Which year is it for whom? · Dune · Foundation · The Expanse · Red Rising · Rifters · The Solar Cycle · Editions and witnesses |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/desert-and-cosmos.json` | 70.7 KiB | JSON keys: title, targets[5], summary, confidence, citations[6], sheets[2], selfCheck, baseline |
| `research/companions-v2/desert-and-cosmos.md` | 5.4 KiB | Dune and Dante / Reading depth from a section · Dune · Dante · trace the return before unfolding the spheres · Draw and test · Evidence limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-authority.json` | 33.4 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-authority.md` | 4.7 KiB | Who can speak for a house, realm or ship? · Dune · Two ways to hold Arrakis · Sun Eater · Reception at Jadd · Valour · A displaced court · Moby-Dick · The three headsmen |

**Additional linked research files (32, grouped by directory):**
- `research/genealogy/`: `form-windows.json`, `form-windows.md`, `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/scenes-v2/`: `dune.json`, `dune.md`
- `research/ui-presentation/`: `linked-navigation.json`, `linked-navigation.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Dune%20Frank%20Herbert` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 64 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `dune-arrakis` | data/dune-arrakis/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Arrakis` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-01.json (“Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-01.json (“Dune”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-02.json (“Dune Messiah”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_Messiah` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-03.json (“Children of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Children_of_Dune` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-03.json (“Children of Dune”) -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/children-of-dune/chapter-24` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-04.json (“God Emperor of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/God_Emperor_of_Dune` |
| Sheet `dune-arrakis` | data/dune-arrakis/books/dune-05.json (“Heretics of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-imperium` | data/dune-imperium/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(franchise)` |
| Sheet `dune-imperium` | data/dune-imperium/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Arrakis` |
| Sheet `dune-imperium` | data/dune-imperium/books/imperium-01.json (“Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-imperium` | data/dune-imperium/books/imperium-02.json (“Dune Messiah”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_Messiah` |
| Sheet `dune-imperium` | data/dune-imperium/books/imperium-03.json (“Children of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Children_of_Dune` |
| Sheet `dune-imperium` | data/dune-imperium/books/imperium-04.json (“God Emperor of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/God_Emperor_of_Dune` |
| Sheet `dune-imperium` | data/dune-imperium/books/imperium-05.json (“Heretics of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-imperium` | data/dune-imperium/books/imperium-06.json (“Chapterhouse: Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chapterhouse:_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Feyd-Rautha` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Margot_Fenring` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[22] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[23] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_Messiah` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[24] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Children_of_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[26] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alia_Atreides` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[30] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chani_%28character%29` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[31] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/God_Emperor_of_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[38] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/geography.json -> sources[42] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chapterhouse:_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Feyd-Rautha` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_Messiah` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Children_of_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alia_Atreides` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/God_Emperor_of_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chapterhouse:_Dune` |
| Sheet `dune-genealogy` | data/dune-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(franchise)` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_Messiah` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Children_of_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/God_Emperor_of_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chapterhouse:_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-01-dune.json (“Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-timeline` | data/dune-timeline/vol-01-dune.json (“Dune”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-02-dune-messiah.json (“Dune Messiah”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_Messiah` |
| Sheet `dune-timeline` | data/dune-timeline/vol-02-dune-messiah.json (“Dune Messiah”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-03-children-of-dune.json (“Children of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Children_of_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/vol-03-children-of-dune.json (“Children of Dune”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-04-god-emperor-of-dune.json (“God Emperor of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/God_Emperor_of_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/vol-04-god-emperor-of-dune.json (“God Emperor of Dune”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-05-heretics-of-dune.json (“Heretics of Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/vol-05-heretics-of-dune.json (“Heretics of Dune”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-06-chapterhouse-dune.json (“Chapterhouse: Dune”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chapterhouse:_Dune` |
| Sheet `dune-timeline` | data/dune-timeline/vol-06-chapterhouse-dune.json (“Chapterhouse: Dune”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dune_characters` |
| Sheet `dune-timeline` | data/dune-timeline/vol-06-chapterhouse-dune.json (“Chapterhouse: Dune”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Heretics_of_Dune` |
| Sheet `dune-board` | data/dune-board/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(novel)` |
| Sheet `dune-board` | data/dune-board/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dune_(franchise)` |
| Plate `children-of-dune` | data/plates/worlds.json -> children-of-dune.sources[1] (1-based #2; cited by #9 (Ch. 25: A message for the Naib), #10 (Ch. 30: A public bargain)) | `supersummary.com` | `https://www.supersummary.com/children-of-dune/chapters-24-37-summary/` |
| Plate `children-of-dune` | data/plates/worlds.json -> children-of-dune.sources[2] (1-based #3; cited by #11 (Chs. 38 and 42: A private exercise), #12 (Ch. 44: A promise to Irulan)) | `supersummary.com` | `https://www.supersummary.com/children-of-dune/chapters-38-51-summary/` |
| Plate `children-of-dune` | data/plates/worlds.json -> children-of-dune.sources[3] (1-based #4; cited by #13 (Ch. 54: Two views of the future), #14 (Ch. 55: The end of neutrality), #15 (Ch. 59: A name refused), #16 (Ch. 62: The guide in disguise), #17 (Ch. 64: The bedside remembered), #18 (Ch. 64: A historian at court)) | `supersummary.com` | `https://www.supersummary.com/children-of-dune/chapters-52-64-summary/` |
| Work `children-of-dune` field | data/works/worlds.json -> children-of-dune.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/children-of-dune/chapters-52-64-summary/` |
| Work `heretics-of-dune` field | data/works/worlds.json -> heretics-of-dune.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/heretics-of-dune/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dune.json`, create `.scratch/dune/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~106 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**5 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `dune-arrakis` | `land` | `orig` | **P2 (thin)** | `84,053 B` | `74,602 B` | `135,825 B` | `1.000` | 8 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |
| `dune-imperium` | `stars` | `orig` | **P0 (stub)** | `20,807 B` | `42,365 B` | `62,881 B` | `0.917` | 8 | 3 deficit(s): sources: 4 < 6; dirBytes: 20807 < historical p25 42365; … |
| `dune-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `76,128 B` | `40,861 B` | `55,608 B` | `1.000` | 11 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `dune-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `78,270 B` | `53,907 B` | `68,539 B` | `1.000` | 8 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `dune-board` | `diagram:faction-board` | `orig` | **P2 (thin)** | `36,647 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `dune-imperium` — The Known Universe (P0, `stars`)

- **Directory:** `data/dune-imperium/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.917` | **Size Band:** `belowP10`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sun-eater`, `locked-tomb`, `seveneves` (71,410 B), `final-architecture` (64,905 B)
- **Current Sheet Note:** Schematic star chart of Frank Herbert’s Known Universe across 5,000+ years (10191–c. 15240 AG). Because Spacing Guild Heighliners and later Ixian no-ships fold space instantaneously, Herbert never published galactic coordinates; every position is schematic (allEstimated: true), organized into the Imperial Core, Great H…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `20,807 B` | **`42,365 B`** (p50: `62,881 B`) | **+21,558 B needed** | **FAIL** |
| `routes` | `84` | `>= 10` | ok | PASS |
| `stops` | `177` | `>= 45` | ok | PASS |
| `passages` | `24` | `>= 15` | ok | PASS |
| `sources` | `4` | `>= 6` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 4 < 6`
- `dirBytes: 20807 < historical p25 42365`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 24 (11 major) · estimates: 0 · regions: 6 · titles: 9 · details: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/imperium-01.json` | Dune | 21 | 46 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/imperium-02.json` | Dune Messiah | 14 | 24 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/imperium-03.json` | Children of Dune | 14 | 26 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/imperium-04.json` | God Emperor of Dune | 9 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/imperium-05.json` | Heretics of Dune | 12 | 35 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/imperium-06.json` | Chapterhouse: Dune | 14 | 32 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dune-imperium` (8 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 4 of 21 in “Dune”: Chani, Stilgar, Alia Atreides, Liet-Kynes ; 6 of 14 in “Dune Messiah”: Paul Atreides, Chani, Alia Atreides, Stilgar, Leto II Atreides, Ghanima Atreides ; 6 of 14 in “Children of Dune”: Princess Wensicia, Leto II Atreides, Ghanima Atreides, Alia Atreides, Stilgar, Princess Irulan *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 10 places: “Richese”, “Corrin”, “Bela Tegeuse”, “Rossak”, “Poritrin”, “Harmonthep”, “Ecaz”, “Lankiveil” and 2 more
- **LOOK: Jargon** (`2`): “canonical” in 1 place: the sheet’s note ; “topology” in 1 place: “Schematic · Foldspace Topology”

**Visual Quality & Composition Standard for `dune-imperium` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `dune-imperium`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dune.json`.
2. **Expand primary bibliography (+2 minimum, from 4 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+21,558 B minimum, from 20,807 B to >=42,365 B; comfortable quality target ~46,602 B)**: achieve this **exclusively** through full-arc ship/character routes across ALL volumes with cited `route.visits`, curved transit `passages`, characterized planetary bodies/insets, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Dune”, “Dune Messiah”, “Children of Dune”, “God Emperor of Dune”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (8 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `dune-arrakis` — Arrakis (P2, `land`)

- **Directory:** `data/dune-arrakis/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The large round map looks down on the north pole of Arrakis. North is inward, toward the Polar Sink, and east runs counterclockwise. Places are set out by longitude and latitude, with the 0° meridian through Observatory Mountain as the notes to the map in Dune require. Each ring is ten degrees of latitude, about 300 km…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `84,053 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `70` | `>= 8` | ok | PASS |
| `stops` | `211` | `>= 40` | ok | PASS |
| `passages` | `56` | `>= 18` | ok | PASS |
| `sources` | `11` | `>= 5` | ok | PASS |
| `relief` | `30` | `>= 6` | ok | PASS |
| `coastVertices` | inland (0 coast polygons) | `>= 5` if coastal | n/a | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** places/settlements: 20 (3 major) · estimates: 31 · regions: 12 · titles: 80 · details: 12 · rivers: 1, hills: 13, ridges: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/dune-01.json` | Dune | 21 | 73 | 6 | 13 | Populated (verify full-arc & ending) |
| `books/dune-02.json` | Dune Messiah | 15 | 29 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/dune-03.json` | Children of Dune | 13 | 42 | 7 | 11 | Populated (verify full-arc & ending) |
| `books/dune-04.json` | God Emperor of Dune | 12 | 44 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `books/dune-05.json` | Heretics of Dune | 9 | 23 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dune-arrakis` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 9 of 21 in “Dune”: Duke Leto Atreides, Dr. Wellington Yueh, Thufir Hawat, Baron Vladimir Harkonnen, Feyd-Rautha Harkonnen, Padishah Emperor  ; 5 of 15 in “Dune Messiah”: Princess Irulan, Edric, Gaius Helen Mohiam, Leto II Atreides, Ghanima Atreides ; 2 of 13 in “Children of Dune”: Alia Atreides, Farad’n Corrino *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 10 places: “Polar Sink”, “Imperial Basin”, “Observatory Mountain”, “Arsunt”, “Hagga Basin”, “Plaster Basin”, “Bight of the Cliff”, “Wind Pas
- **LOOK: Source never cited** (`3`): 1 entry in the sources of “Dune Messiah”: 1 https://dune.fandom.com/wiki/Dune_Messiah ; 1 entry in the sources of “God Emperor of Dune”: 1 https://dune.fandom.com/wiki/God_Emperor_of_Dune ; 1 entry in the sources of “Heretics of Dune”: 5 https://dune.fandom.com/wiki/Arrakeen
- **LOOK: Long note** (`5`): the sheet’s note is 218 words ; the note of “Paul Atreides” in “Dune” is 66 words ; the note of “Leto II Atreides” in “Children of Dune” is 53 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 5 texts: “Stilgar's Refuge”, “40° S, twenty thumpers' ride”, “Leto II's Citadel” and 2 more

**Visual Quality & Composition Standard for `dune-arrakis` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `dune-arrakis`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dune.json`.
2. **Protect hard `p25` byte floor**: currently `84,053 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Dune Messiah”, “God Emperor of Dune”, “Heretics of Dune”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `dune-board` — Dune · Two Ways to Hold Arrakis (P2, `diagram:faction-board`)

- **Directory:** `data/dune-board/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:faction-board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `monte-cristo-board` (49,764 B), `sun-eater-board` (33,270 B)
- **Current Subtitle:** Two Ways to Hold Arrakis — CHOAM Quasi-Fief, Imperial Full Fief, Landsraad Prestige & the Uncounted Desert
- **Current Sheet Note:** Analytical authority plate anchored in Frank Herbert’s Dune, Book I opening Caladan chapter: Paul recalls Thufir Hawat on House Harkonnen’s eighty-year CHOAM quasi-fief contract and Duke Leto’s dangerous Landsraad popularity, then recalls Dr. Wellington Yueh on the Imperial Regate’s incomplete census of the desert-edge…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `36,647 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `36,647 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `5` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:faction-board` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `edgeTypes` | Support | `5` | `>= 1` | PASS | Typed relationship taxonomy (alliance, betrayal, custody, patronage, rivalry) (minimum 1). |
| `hub.facets` | Support | `5` | `>= 1` | PASS | Central focal facets of the polymorphic hub or contested institution (minimum 1). |
| `zones` | Support | `4` | `>= 1` | PASS | Spatial arenas/territories grouping factions on the evidence board (minimum 1). |
| `edges` | **Core** | `22` | `>= 4` | PASS | CORE (>=4): Verified directional/typed edges linking factions or actors with chapter locators. |
| `ledgers` | Support | `3` | `>= 1` | PASS | Side evidence panels listing disputed claims, transfers, or faction states (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 5/5.

**Current `tools/review.js` Findings on `dune-board` (6 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Two Ways to Hold Arrakis — CHOAM Quasi-Fief, Imperial Ful…” is 15 words ; “Uncounted desert seizes the melange chokepoint & breaks C…” is 9 words ; “FROM QUASI-FIEF TO FULL FIEF (BOOK I BRIEFING)” is 8 words
- **LOOK: Jargon** (`3`): “analytical” in 1 place: the sheet’s note ; “ledger” in 5 places: the note of “Chani & Sayyadina”, the numeral of “FROM QUASI-FIEF TO FULL FIEF (BOOK I BRIEFING)”, the numeral of “LEGA ; “vector” in 5 places: the group of “Title / Contract”, the group of “Reputation / Balance”, the group of “Kanly / Betrayal” and 2 more

**Visual Quality & Composition Standard for `dune-board` (`diagram:faction-board`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `dune-board`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dune.json`.
2. **Protect hard `p25` byte floor**: currently `36,647 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (6 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `dune-genealogy` — Dune · Genealogy (P2, `genealogy`)

- **Directory:** `data/dune-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B), `laxdaela-kin` (73,006 B)
- **Current Sheet Note:** Read downward. Three ages follow one another, and a Duncan Idaho lives in each. Dashed cards are people the Bene Gesserit planned for and never got. The chart follows Frank Herbert’s six novels and the appendices to Dune. Names that come only from later books or The Dune Encyclopedia are marked in the notes.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `76,128 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `5` | `>= 4` | ok | PASS |
| `stops` | `34` | `>= 20` | ok | PASS |
| `sources` | `49` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `76,128 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 52, unions: 16, houses: 8, edges: 27.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 5 | 34 | 0 | 17 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dune-genealogy` (3 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “The breeding plan · Dune to Children of Dune” is 8 words ; “The breeding plan · Dune to Children of Dune” is 8 words
- **LOOK: Long note** (`1`): the note of “Hayt” is 47 words

**Visual Quality & Composition Standard for `dune-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `dune-genealogy`:**
1. **Eradicate all 20 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dune.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `76,128 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Long caption, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `dune-timeline` — Dune · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/dune-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Frank Herbert’s six novels. Guild dates come from the glossary or from reconstructed dates for Paul’s early life. Later eras emphasize the intervals given by the books.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `78,270 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `52` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `23` | `>= 4` | ok | PASS |
| `routes / stops` | `27` routes / `121` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `13` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 52, tracks: 5, links: 23.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-dune.json` | Dune | 5 | 32 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-02-dune-messiah.json` | Dune Messiah | 5 | 23 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-03-children-of-dune.json` | Children of Dune | 4 | 12 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-04-god-emperor-of-dune.json` | God Emperor of Dune | 3 | 16 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-05-heretics-of-dune.json` | Heretics of Dune | 5 | 19 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-06-chapterhouse-dune.json` | Chapterhouse: Dune | 5 | 19 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dune-timeline` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Dune_(franchise), 7 https://dune.fandom.com/wiki/Timeline
- **LOOK: Long note** (`4`): the note of “Birth of Paul Atreides” is 48 words ; the note of “Battle of Arrakeen” is 46 words ; the note of “Edric shields the plot” is 49 words *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `dune-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `dune-timeline`:**
1. **Eradicate all 21 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dune.json`.
2. **Protect hard `p25` byte floor**: currently `78,270 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Dune”, “Dune Messiah”, “Children of Dune”, “God Emperor of Dune”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/dune.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/dune.json` **COMPLETELY REPLACES** the work's object in `data/plates/worlds.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `children-of-dune` (`data/plates/worlds.json`)
- **Current metrics:** 18 events, 4 sources, 8 places, 2 routes, 14 links.
- **Current `focus`:** Standing by the throne, Stilgar remembers a decision he made beside a child’s bed. Between those scenes Jessica takes a rival prince as a pupil and Leto serves as his father’s guide.
- **Current `limit`:** The opening excerpt reveals the usual order of inspection after the beam appears. The later scenes follow chapter summaries. Gurney’s recognition of Paul sits beside the Preacher’s refusal of the name.
- **Blocked URLs to eradicate (3):** `https://www.supersummary.com/children-of-dune/chapters-24-37-summary/`, `https://www.supersummary.com/children-of-dune/chapters-38-51-summary/`, `https://www.supersummary.com/children-of-dune/chapters-52-64-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dune patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worlds.json`, `data/plates/worlds.json`, `docs/readings/worlds.md`, and every existing file in `data/dune-arrakis/`, `data/dune-imperium/`, `data/dune-genealogy/`, `data/dune-timeline/`, `data/dune-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dune/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/dune-imperium/`, `data/dune-arrakis/`, `data/dune-board/`, `data/dune-genealogy/`, `data/dune-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/dune.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/dune.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: dune-imperium (stars)
/usr/bin/python3 tools/preview.py --spec data/dune-imperium/map.json --out .scratch/dune-imperium/full
/usr/bin/python3 tools/preview.py --spec data/dune-imperium/map.json --crop 0,0,700,480 --out .scratch/dune-imperium/nw
/usr/bin/python3 tools/preview.py --spec data/dune-imperium/map.json --crop 700,0,700,480 --out .scratch/dune-imperium/ne
/usr/bin/python3 tools/preview.py --spec data/dune-imperium/map.json --crop 0,480,700,480 --out .scratch/dune-imperium/sw
/usr/bin/python3 tools/preview.py --spec data/dune-imperium/map.json --crop 700,480,700,480 --out .scratch/dune-imperium/se
/usr/bin/python3 tools/preview.py dune-imperium --reader --out .scratch/dune-imperium/reader
# Sheet: dune-arrakis (land)
/usr/bin/python3 tools/preview.py --spec data/dune-arrakis/map.json --out .scratch/dune-arrakis/full
/usr/bin/python3 tools/preview.py --spec data/dune-arrakis/map.json --crop 0,0,700,480 --out .scratch/dune-arrakis/nw
/usr/bin/python3 tools/preview.py --spec data/dune-arrakis/map.json --crop 700,0,700,480 --out .scratch/dune-arrakis/ne
/usr/bin/python3 tools/preview.py --spec data/dune-arrakis/map.json --crop 0,480,700,480 --out .scratch/dune-arrakis/sw
/usr/bin/python3 tools/preview.py --spec data/dune-arrakis/map.json --crop 700,480,700,480 --out .scratch/dune-arrakis/se
/usr/bin/python3 tools/preview.py dune-arrakis --reader --out .scratch/dune-arrakis/reader
# Sheet: dune-board (diagram:faction-board)
/usr/bin/python3 tools/preview.py --spec data/dune-board/map.json --out .scratch/dune-board/full
/usr/bin/python3 tools/preview.py --spec data/dune-board/map.json --crop 0,0,700,480 --out .scratch/dune-board/nw
/usr/bin/python3 tools/preview.py --spec data/dune-board/map.json --crop 700,0,700,480 --out .scratch/dune-board/ne
/usr/bin/python3 tools/preview.py --spec data/dune-board/map.json --crop 0,480,700,480 --out .scratch/dune-board/sw
/usr/bin/python3 tools/preview.py --spec data/dune-board/map.json --crop 700,480,700,480 --out .scratch/dune-board/se
/usr/bin/python3 tools/preview.py dune-board --reader --out .scratch/dune-board/reader
# Sheet: dune-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/dune-genealogy/map.json --out .scratch/dune-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/dune-genealogy/map.json --crop 0,0,700,480 --out .scratch/dune-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/dune-genealogy/map.json --crop 700,0,700,480 --out .scratch/dune-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/dune-genealogy/map.json --crop 0,480,700,480 --out .scratch/dune-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/dune-genealogy/map.json --crop 700,480,700,480 --out .scratch/dune-genealogy/se
/usr/bin/python3 tools/preview.py dune-genealogy --reader --out .scratch/dune-genealogy/reader
# Sheet: dune-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/dune-timeline/map.json --out .scratch/dune-timeline/full
/usr/bin/python3 tools/preview.py --spec data/dune-timeline/map.json --crop 0,0,700,480 --out .scratch/dune-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/dune-timeline/map.json --crop 700,0,700,480 --out .scratch/dune-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/dune-timeline/map.json --crop 0,480,700,480 --out .scratch/dune-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/dune-timeline/map.json --crop 700,480,700,480 --out .scratch/dune-timeline/se
/usr/bin/python3 tools/preview.py dune-timeline --reader --out .scratch/dune-timeline/reader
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
}' dune-arrakis dune-imperium dune-genealogy dune-timeline dune-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/dune-arrakis/map.json
/usr/bin/node tools/check.js --spec data/dune-imperium/map.json
/usr/bin/node tools/check.js --spec data/dune-genealogy/map.json
/usr/bin/node tools/check.js --spec data/dune-timeline/map.json
/usr/bin/node tools/check.js --spec data/dune-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/dune-arrakis/map.json --json
/usr/bin/node tools/review.js --spec data/dune-imperium/map.json --json
/usr/bin/node tools/review.js --spec data/dune-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/dune-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dune-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/dune.test.js

# 8. Validate patches/dune.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dune.json","utf8"));
if(p.group!=="dune")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dune.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worlds.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `dune-imperium` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dune-arrakis` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dune-board` (`diagram:faction-board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dune-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dune-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `children-of-dune`:** Complete replacement plate submitted in `patches/dune.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `children-of-dune` `field`:** Blocked URL replaced in `patches/dune.json` (preserving category `Encounters and relationships`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Work `heretics-of-dune` `field`:** Blocked URL replaced in `patches/dune.json` (preserving category `Encounters and relationships`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/dune/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dune.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dune.json` (NEVER `tools/kit/write.js` or shared register files).
