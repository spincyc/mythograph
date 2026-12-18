# Plan 126: The Expanse (`expanse`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `126 / 146` |
| **Source Group** | `expanse` (The Expanse) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `worlds` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **9** (0 deferred Wave 3; 3 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **6 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/worlds.json`) |
| **Blocked Citations to Eradicate** | **98 file occurrence(s)** across 40 unique sheet URL(s), 6 flagged plate(s), and 3 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/expanse.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worlds.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/expanse.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/expanse/` | **P2 (thin)** | `exp-01.json` (10.0 KiB), `exp-02.json` (9.6 KiB), `exp-03.json` (9.5 KiB), `exp-04.json` (8.2 KiB), `exp-05.json` (10.1 KiB), `exp-06.json` (10.7 KiB), `exp-07.json` (8.2 KiB), `exp-08.json` (8.0 KiB), `exp-09.json` (8.3 KiB), `geography.json` (10.7 KiB), `map.json` (0.5 KiB), `passages.json` (16.7 KiB), `places.json` (11.1 KiB) | `124,474 B` |
| `data/expanse-rings/` | **P2 (thin)** | `geography.json` (11.3 KiB), `map.json` (0.5 KiB), `passages.json` (10.2 KiB), `places.json` (8.9 KiB), `rings-03.json` (8.6 KiB), `rings-04.json` (9.7 KiB), `rings-05.json` (6.5 KiB), `rings-06.json` (8.7 KiB), `rings-07.json` (8.8 KiB), `rings-08.json` (11.9 KiB), `rings-09.json` (10.8 KiB) | `98,266 B` |
| `data/expanse-timeline/` | **P2 (thin)** | `geography.json` (83.1 KiB), `map.json` (0.6 KiB), `places.json` (0.6 KiB), `vol-01-leviathan-wakes.json` (3.3 KiB), `vol-02-calibans-war.json` (1.6 KiB), `vol-03-abaddons-gate.json` (1.6 KiB), `vol-04-cibola-burn.json` (1.4 KiB), `vol-05-nemesis-games.json` (2.3 KiB), `vol-06-babylons-ashes.json` (1.0 KiB), `vol-07-persepolis-rising.json` (2.9 KiB), `vol-08-tiamats-wrath.json` (1.9 KiB), `vol-09-leviathan-falls.json` (3.1 KiB) | `105,986 B` |
| `data/expanse-flow/` | **P2 (thin)** | `geography.json` (27.0 KiB), `map.json` (0.6 KiB) | `28,215 B` |

- **Group Focused Test(s):** `tests/expanse.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/expanse.json` (write `{"group":"expanse"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worlds.json`, `data/works/worlds.json`, `docs/readings/worlds.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/expanse.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`expanse`** (`stars`): preserve sheet ID `expanse`, book title(s) [“Leviathan Wakes”, “Caliban’s War”, “Abaddon’s Gate”, “Cibola Burn”, “Nemesis Games”, “Babylon’s Ashes”, “Persepolis Rising”, “Tiamat’s Wrath”, “Leviathan Falls”], and every valid existing ID (32 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`expanse-rings`** (`stars`): preserve sheet ID `expanse-rings`, book title(s) [“Abaddon’s Gate”, “Cibola Burn”, “Nemesis Games”, “Babylon’s Ashes”, “Persepolis Rising”, “Tiamat’s Wrath”, “Leviathan Falls”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`expanse-timeline`** (`timeline:braid`): preserve sheet ID `expanse-timeline`, book title(s) [“Leviathan Wakes”, “Caliban’s War”, “Abaddon’s Gate”, “Cibola Burn”, “Nemesis Games”, “Babylon’s Ashes”, “Persepolis Rising”, “Tiamat’s Wrath”, “Leviathan Falls”], and every valid existing ID (53 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`expanse-flow`** (`diagram:flow`): preserve sheet ID `expanse-flow`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **9 work(s)** in subject `worlds`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `leviathan-wakes` | Leviathan Wakes | James S. A. Corey | The Protomolecule Trilogy | `direct` | `expanse` / Leviathan Wakes | 9 / 9 | clean |
| 2 | `calibans-war` | Caliban's War | James S. A. Corey | The Protomolecule Trilogy | `direct` | `expanse` / Caliban’s War | 10 / 10 | clean |
| 3 | `abaddons-gate` | Abaddon's Gate | James S. A. Corey | The Protomolecule Trilogy | `direct` | `expanse-rings` / Abaddon’s Gate | 11 / 11 | **BLOCKED — MUST REPLACE** |
| 4 | `cibola-burn` | Cibola Burn | James S. A. Corey | The Free Navy Trilogy | `direct` | `expanse-rings` / Cibola Burn | 8 / 8 | clean |
| 5 | `nemesis-games` | Nemesis Games | James S. A. Corey | The Free Navy Trilogy | `direct` | `expanse` / Nemesis Games | 9 / 9 | clean |
| 6 | `babylons-ashes` | Babylon's Ashes | James S. A. Corey | The Free Navy Trilogy | `direct` | `expanse` / Babylon’s Ashes | 9 / 9 | **BLOCKED — MUST REPLACE** |
| 7 | `persepolis-rising` | Persepolis Rising | James S. A. Corey | The Laconian Trilogy | `direct` | `expanse-rings` / Persepolis Rising | 10 / 10 | clean |
| 8 | `tiamats-wrath` | Tiamat's Wrath | James S. A. Corey | The Laconian Trilogy | `direct` | `expanse-rings` / Tiamat’s Wrath | 10 / 10 | clean |
| 9 | `leviathan-falls` | Leviathan Falls | James S. A. Corey | The Laconian Trilogy | `direct` | `expanse` / Leviathan Falls | 14 / 14 | **BLOCKED — MUST REPLACE** |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `leviathan-wakes` — *Leviathan Wakes*
- **`work.field` (clean):** `Encounters and relationships` — Penguin Random House · Leviathan erwacht, German publisher excerpt, chapter 2, pp. 37–39 (<https://content.penguinrandomhouse.de/content/edition/excerpts_extended/Leseprobe_978-3-453-31781-9.pdf#page=34>)

#### `calibans-war` — *Caliban's War*
- **`work.field` (clean):** `Kinds and names` — AbeBooks · Caliban’s War excerpt, chapter 3, Prax (<https://www.abebooks.co.uk/9780316129060/Calibans-2-Expanse-Corey-James-0316129062/plp>)

#### `abaddons-gate` — *Abaddon's Gate*
- **BLOCKED `work.field` (MUST FIX via `patches/expanse.json`):** Category `Another question` currently cites `SuperSummary · Abaddon’s Gate plot summary, Bull’s relief effort and Tilly’s visit to Clarissa` (https://www.supersummary.com/abaddons-gate/summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Another question`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `cibola-burn` — *Cibola Burn*
- **`work.field` (clean):** `Encounters and relationships` — Bookworm Wiki · Cibola Burn chapter summaries 35, 38 and 41 (<https://bookworm.wiki/the-expanse/books/cibola-burn>)

#### `nemesis-games` — *Nemesis Games*
- **`work.field` (clean):** `Encounters and relationships` — Nora Marie Castle · Food Futures, note 173, quoting Nemesis Games p. 436 (<https://wrap.warwick.ac.uk/id/eprint/177329/1/WRAP_Theses_Castle_2022.pdf>)

#### `babylons-ashes` — *Babylon's Ashes*
- **BLOCKED `work.field` (MUST FIX via `patches/expanse.json`):** Category `Encounters and relationships` currently cites `SuperSummary · chapter 24, Prax, plot summary` (https://www.supersummary.com/babylons-ashes/chapters-18-26-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `persepolis-rising` — *Persepolis Rising*
- **`work.field` (clean):** `Kinds and names` — Worlds Without End · Persepolis Rising prologue excerpt, Cortázar’s walk to the Pen (<https://www.worldswithoutend.com/novel.asp?id=25712>)

#### `tiamats-wrath` — *Tiamat's Wrath*
- **`work.field` (clean):** `Another question` — Penguin Libros · La cólera de Tiamat, chapter 1, Elvi at Adro · publisher excerpt (<https://www.penguinlibros.com/es/libros-de-ciencia-ficcion/314728-ebook-la-colera-de-tiamat-the-expanse-8-9788418037801/fragmento>)

#### `leviathan-falls` — *Leviathan Falls*
- **BLOCKED `work.field` (MUST FIX via `patches/expanse.json`):** Category `Descent and its limits` currently cites `SuperSummary · Leviathan Falls plot summary, Cara’s trances and the joint dive at Adro` (https://www.supersummary.com/leviathan-falls/summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Descent and its limits`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **46 linked research file(s)**:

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
| `research/companions-v2/expanse-genealogy.json` | 27.0 KiB | JSON keys: id, title, baseline, summary, confidence, targets[4], citations[8], witnesses{16}, nodes[30], edges[31] |
| `research/companions-v2/expanse-genealogy.md` | 4.4 KiB | The Expanse / Who actually held the office? · Five readings · Engineering boundary |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v3/isochrone.json` | 29.5 KiB | JSON keys: title, summary, confidence, grammar, number, targets[5], baseline, citations[11], schema{7}, datasets[3] |
| `research/diagrams-v3/isochrone.md` | 7.2 KiB | 17 · What can arrive before the traveller? · Three plates · Import and layout · Interaction and print |

**Additional linked research files (28, grouped by directory):**
- `research/diagrams/`: `plates-transitions.json`, `plates-transitions.md`
- `research/genealogy/`: `new-company.json`, `new-company.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/scenes-v2/`: `expanse.json`, `expanse.md`
- `research/studies-v2/`: `winds.json`, `winds.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Leviathan%20Wakes%20James%20S.%20A.%20Corey` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 98 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `expanse` | data/expanse/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Expanse_(novel_series)` |
| Sheet `expanse` | data/expanse/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Wakes` |
| Sheet `expanse` | data/expanse/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Caliban%27s_War` |
| Sheet `expanse` | data/expanse/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Abaddon%27s_Gate` |
| Sheet `expanse` | data/expanse/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse` | data/expanse/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse` | data/expanse/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Babylon%27s_Ashes` |
| Sheet `expanse` | data/expanse/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse` | data/expanse/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse` | data/expanse/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse` | data/expanse/exp-01.json (“Leviathan Wakes”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Wakes` |
| Sheet `expanse` | data/expanse/exp-02.json (“Caliban’s War”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Caliban%27s_War` |
| Sheet `expanse` | data/expanse/exp-02.json (“Caliban’s War”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/calibans-war/chapters-23-32-summary/` |
| Sheet `expanse` | data/expanse/exp-03.json (“Abaddon’s Gate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Abaddon%27s_Gate` |
| Sheet `expanse` | data/expanse/exp-03.json (“Abaddon’s Gate”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/abaddons-gate/summary/` |
| Sheet `expanse` | data/expanse/exp-04.json (“Cibola Burn”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse` | data/expanse/exp-05.json (“Nemesis Games”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse` | data/expanse/exp-06.json (“Babylon’s Ashes”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Babylon%27s_Ashes` |
| Sheet `expanse` | data/expanse/exp-07.json (“Persepolis Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse` | data/expanse/exp-08.json (“Tiamat’s Wrath”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse` | data/expanse/exp-09.json (“Leviathan Falls”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse` | data/expanse/exp-09.json (“Leviathan Falls”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/leviathan-falls/summary/` |
| Sheet `expanse` | data/expanse/exp-09.json (“Leviathan Falls”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/TheExpanse/comments/rb7cd5/` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Expanse_(novel_series)` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Abaddon%27s_Gate` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Babylon%27s_Ashes` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-rings` | data/expanse-rings/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-rings` | data/expanse-rings/rings-03.json (“Abaddon’s Gate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Abaddon%27s_Gate` |
| Sheet `expanse-rings` | data/expanse-rings/rings-03.json (“Abaddon’s Gate”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/abaddons-gate/summary/` |
| Sheet `expanse-rings` | data/expanse-rings/rings-04.json (“Cibola Burn”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse-rings` | data/expanse-rings/rings-05.json (“Nemesis Games”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse-rings` | data/expanse-rings/rings-05.json (“Nemesis Games”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/abaddons-gate/summary/` |
| Sheet `expanse-rings` | data/expanse-rings/rings-06.json (“Babylon’s Ashes”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Babylon%27s_Ashes` |
| Sheet `expanse-rings` | data/expanse-rings/rings-07.json (“Persepolis Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-rings` | data/expanse-rings/rings-08.json (“Tiamat’s Wrath”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-rings` | data/expanse-rings/rings-09.json (“Leviathan Falls”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-rings` | data/expanse-rings/rings-09.json (“Leviathan Falls”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/leviathan-falls/summary/` |
| Sheet `expanse-rings` | data/expanse-rings/rings-09.json (“Leviathan Falls”) -> sources[6] | `reddit.com` | `https://www.reddit.com/r/TheExpanse/comments/rb7cd5/` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Expanse_(novel_series)` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Wakes` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Caliban%27s_War` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Abaddon%27s_Gate` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Babylon%27s_Ashes` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[14] | `supersummary.com` | `https://www.supersummary.com/leviathan-falls/summary/` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[15] | `supersummary.com` | `https://www.supersummary.com/nemesis-games/summary/` |
| Sheet `expanse-timeline` | data/expanse-timeline/geography.json -> sources[18] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1t8i8ay/discussion_46_leviathan_falls_by_james_sa_corey/` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-01-leviathan-wakes.json (“Leviathan Wakes”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Expanse_(novel_series)` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-01-leviathan-wakes.json (“Leviathan Wakes”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-01-leviathan-wakes.json (“Leviathan Wakes”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Wakes` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-01-leviathan-wakes.json (“Leviathan Wakes”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-01-leviathan-wakes.json (“Leviathan Wakes”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-01-leviathan-wakes.json (“Leviathan Wakes”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-02-calibans-war.json (“Caliban’s War”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Caliban%27s_War` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-02-calibans-war.json (“Caliban’s War”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Wakes` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-02-calibans-war.json (“Caliban’s War”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-02-calibans-war.json (“Caliban’s War”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-02-calibans-war.json (“Caliban’s War”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-03-abaddons-gate.json (“Abaddon’s Gate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Abaddon%27s_Gate` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-04-cibola-burn.json (“Cibola Burn”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Expanse_(novel_series)` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-04-cibola-burn.json (“Cibola Burn”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cibola_Burn` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-05-nemesis-games.json (“Nemesis Games”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-05-nemesis-games.json (“Nemesis Games”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-05-nemesis-games.json (“Nemesis Games”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-05-nemesis-games.json (“Nemesis Games”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-06-babylons-ashes.json (“Babylon’s Ashes”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Babylon%27s_Ashes` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-07-persepolis-rising.json (“Persepolis Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-07-persepolis-rising.json (“Persepolis Rising”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nemesis_Games` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-07-persepolis-rising.json (“Persepolis Rising”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-07-persepolis-rising.json (“Persepolis Rising”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-08-tiamats-wrath.json (“Tiamat’s Wrath”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-09-leviathan-falls.json (“Leviathan Falls”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-09-leviathan-falls.json (“Leviathan Falls”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Wakes` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-09-leviathan-falls.json (“Leviathan Falls”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-timeline` | data/expanse-timeline/vol-09-leviathan-falls.json (“Leviathan Falls”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tiamat%27s_Wrath` |
| Sheet `expanse-flow` | data/expanse-flow/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Persepolis_Rising` |
| Sheet `expanse-flow` | data/expanse-flow/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Expanse_(novel_series)` |
| Plate `abaddons-gate` | data/plates/worlds.json -> abaddons-gate.sources[1] (1-based #2; cited by #11 (Crisis on the Behemoth: A change of purpose)) | `supersummary.com` | `https://www.supersummary.com/abaddons-gate/summary/` |
| Plate `babylons-ashes` | data/plates/worlds.json -> babylons-ashes.sources[0] (1-based #1; cited by #1 (Opening · Namono: Another shower overhead), #2 (Return to Luna: A family assembled), #3 (Return to Ceres: An interview project)) | `supersummary.com` | `https://www.supersummary.com/babylons-ashes/summary/` |
| Plate `babylons-ashes` | data/plates/worlds.json -> babylons-ashes.sources[1] (1-based #2; cited by #4 (Ch. 24 · Prax: A colleague’s records), #5 (Ch. 24 · Prax: A private transmission)) | `supersummary.com` | `https://www.supersummary.com/babylons-ashes/chapters-18-26-summary/` |
| Plate `babylons-ashes` | data/plates/worlds.json -> babylons-ashes.sources[2] (1-based #3; cited by #6 (Ch. 28 · Holden: An image from the Pella), #7 (Ch. 28 · Holden: An alarm after the fight), #8 (Ch. 29 · Avasarala: A decision on food), #9 (Ch. 29 · Avasarala: A reply after a pause)) | `supersummary.com` | `https://www.supersummary.com/babylons-ashes/chapters-27-35-summary/` |
| Plate `leviathan-falls` | data/plates/worlds.json -> leviathan-falls.sources[0] (1-based #1; cited by #1 (Duarte’s return: A memory holds), #2 (Trejo’s commission: A family connection), #3 (Cara’s dives: A cold sea), #4 (Cara’s dives: A network grows), #11 (Cooperation: An unsuccessful approach), #12 (Entry: A familiar guide), #13 (Inside the station: A daughter’s appeal), #14 (The choice: An experience refused)) | `supersummary.com` | `https://www.supersummary.com/leviathan-falls/summary/` |
| Plate `leviathan-falls` | data/plates/worlds.json -> leviathan-falls.sources[1] (1-based #2; cited by #6 (Ch. 25: A captain questioned), #7 (Ch. 27: A way to reach Duarte), #8 (Interlude after ch. 29: A visitor in the laboratory), #9 (Ch. 30: No image on camera), #10 (Ch. 31: A private consultation)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1t8i8ay/discussion_46_leviathan_falls_by_james_sa_corey/` |
| Plate `leviathan-falls` | data/plates/worlds.json -> leviathan-falls.sources[2] (1-based #3; cited by #5 (Preiss incident: Other lives intrude)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leviathan_Falls` |
| Plate `nemesis-games` | data/plates/worlds.json -> nemesis-games.sources[0] (1-based #1; cited by #1 (Layover: A bereavement), #2 (Homecoming: The cause established), #5 (Impact: Trapped underground), #8 (Evacuation: An improvised passage), #9 (Reunion: A prospective crewmate)) | `supersummary.com` | `https://www.supersummary.com/nemesis-games/summary/` |
| Plate `persepolis-rising` | data/plates/worlds.json -> persepolis-rising.sources[1] (1-based #2; cited by #2 (Union business: A near collision), #3 (Freehold judgment: One person for a whole colony), #4 (Return voyage: A retirement proposal), #5 (Imperial appointment: A provisional governor), #6 (Occupation: A legislature retained), #7 (After the attempt on Singh: An adviser dismissed), #8 (The underground: A different authority), #9 (Breakout: A limit on the governor), #10 (Three months later: A statement under direction)) | `supersummary.com` | `https://www.supersummary.com/persepolis-rising/summary/` |
| Plate `tiamats-wrath` | data/plates/worlds.json -> tiamats-wrath.sources[1] (1-based #2; cited by #3 (Teresa’s visits: A private passage), #4 (Surveillance: A reason to watch), #5 (Intervention: An indirect approach), #6 (After the loss of Timothy: An imperfect secret), #7 (Evacuation: The prisoner released), #8 (Evacuation: A familiar rescuer)) | `supersummary.com` | `https://www.supersummary.com/tiamats-wrath/summary/` |
| Work `abaddons-gate` field | data/works/worlds.json -> abaddons-gate.field (“Another question”) | `supersummary.com` | `https://www.supersummary.com/abaddons-gate/summary/` |
| Work `babylons-ashes` field | data/works/worlds.json -> babylons-ashes.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/babylons-ashes/chapters-18-26-summary/` |
| Work `leviathan-falls` field | data/works/worlds.json -> leviathan-falls.field (“Descent and its limits”) | `supersummary.com` | `https://www.supersummary.com/leviathan-falls/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/expanse.json`, create `.scratch/expanse/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~120 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **6 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `expanse` | `stars` | `orig` | **P2 (thin)** | `124,474 B` | `42,365 B` | `62,881 B` | `1.000` | 14 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `expanse-rings` | `stars` | `orig` | **P2 (thin)** | `98,266 B` | `42,365 B` | `62,881 B` | `1.000` | 11 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `expanse-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `105,986 B` | `53,907 B` | `68,539 B` | `1.000` | 13 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `expanse-flow` | `diagram:flow` | `orig` | **P2 (thin)** | `28,215 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `expanse` — The Solar System (P2, `stars`)

- **Directory:** `data/expanse/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Heliocentric orbital schematic of the Solar System across all nine novels of James S. A. Corey’s The Expanse (c. 2350–2393 CE, plus the c. 3390 CE epilogue). Planets, moons, Asteroid Belt stations, and the Sol Ring Gate beyond Uranus’s orbit sit on concentric orbital arcs compressed for readability rather than astronom…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `124,474 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `166` | `>= 10` | ok | PASS |
| `stops` | `703` | `>= 45` | ok | PASS |
| `passages` | `102` | `>= 15` | ok | PASS |
| `sources` | `12` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `14` | `0` | **remove 14 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 32 (19 major) · estimates: 12 · regions: 9 · titles: 6 · details: 20.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `exp-01.json` | Leviathan Wakes | 19 | 105 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `exp-02.json` | Caliban’s War | 19 | 91 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `exp-03.json` | Abaddon’s Gate | 19 | 87 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `exp-04.json` | Cibola Burn | 17 | 63 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `exp-05.json` | Nemesis Games | 20 | 85 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `exp-06.json` | Babylon’s Ashes | 20 | 103 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `exp-07.json` | Persepolis Rising | 18 | 55 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `exp-08.json` | Tiamat’s Wrath | 17 | 56 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `exp-09.json` | Leviathan Falls | 17 | 58 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `expanse` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`6`): 2 of 19 in “Leviathan Wakes”: Octavia Muss, Sam Rosenberg ; 1 of 19 in “Caliban’s War”: Soren Cottwald ; 1 of 20 in “Babylon’s Ashes”: Praxidike Meng *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 6 places: “Sol”, “Mercury”, “Deimos”, “Rhea”, “Titan”, “Iapetus”
- **LOOK: Source never cited** (`1`): 2 entries in the sources of “Caliban’s War”: 4 https://www.abebooks.co.uk/9780316129060/Calibans-2-Expanse-Corey-Jame, 5 https://www.supersu
- **LOOK: Jargon** (`2`): “topology” in 1 place: “Schematic · Heliocentric Orbital Topology (c. 0.4–21 AU)” ; “witness” in 1 place: the note of “James Holden” in “Cibola Burn”

**Visual Quality & Composition Standard for `expanse` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `expanse`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/expanse.json`.
2. **Protect hard `p25` byte floor**: currently `124,474 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 9 volume(s) currently lacking visit callouts** (“Leviathan Wakes”, “Caliban’s War”, “Abaddon’s Gate”, “Cibola Burn”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Place no journey visits, Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `expanse-flow` — The Expanse · Interrupted Clearance at Medina (P2, `diagram:flow`)

- **Directory:** `data/expanse-flow/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:flow`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow` (36,296 B)
- **Current Subtitle:** Medina acts before Drummer hears the call
- **Current Sheet Note:** In Persepolis Rising (ch. 1, pp. 20–25), one ship from Freehold sends the risk curve up twice, first as it enters the Slow Zone without warning and again as it leaves through the Auberon gate. Medina withdraws clearance for Savage Landing in the middle of the call. The ship brakes hard and stays outside the gate. Aboar…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `28,215 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `28,215 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:flow` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `strands` | Support | `3` | `>= 1` | PASS | Parallel participant or resource bands flowing across stages (minimum 1). |
| `counterThreads` | Support | `1` | `>= 1` | PASS | Opposing or intersecting narrative/enemy counter-flows crossing primary strands (minimum 1). |
| `artifacts` | Support | `2` | `>= 1` | PASS | Tracked physical objects, letters, weapons, or currencies moving through the flow (minimum 1). |
| `metricSeries.biomes` | Support | `4` | `>= 1` | PASS | Grounded environmental or quantitative band series aligned with stages (minimum 1). |
| `ledger.phases` | Support | `4` | `>= 1` | PASS | Phase summary ledger entries explaining attrition, turnings, or outcomes per stage (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 21, populated layers: 6/6.

**Visual Quality & Composition Standard for `expanse-flow` (`diagram:flow`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `expanse-flow`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/expanse.json`.
2. **Protect hard `p25` byte floor**: currently `28,215 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 4: `expanse-rings` — The Ring Gate Network (P2, `stars`)

- **Directory:** `data/expanse-rings/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Topological star chart of the Ring Gate Network across Books 3–9 of James S. A. Corey’s The Expanse (c. 2353–2393 CE / Ring Years 1–41, plus the c. 3390 CE epilogue). The initial network has 1,373 gates around Ring Station and Medina in the Slow Zone. The Tecoma burst removes two gates. Medina disappears in a later att…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `98,266 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `117` | `>= 10` | ok | PASS |
| `stops` | `641` | `>= 45` | ok | PASS |
| `passages` | `65` | `>= 15` | ok | PASS |
| `sources` | `16` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 24 (12 major) · estimates: 14 · regions: 7 · titles: 7 · details: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `rings-03.json` | Abaddon’s Gate | 16 | 82 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `rings-04.json` | Cibola Burn | 16 | 116 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `rings-05.json` | Nemesis Games | 13 | 56 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `rings-06.json` | Babylon’s Ashes | 17 | 80 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rings-07.json` | Persepolis Rising | 17 | 66 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rings-08.json` | Tiamat’s Wrath | 20 | 130 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `rings-09.json` | Leviathan Falls | 18 | 111 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `expanse-rings` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 3 of 20 in “Tiamat’s Wrath”: Winston Duarte, Paolo Cortázar, Saba ; 2 of 18 in “Leviathan Falls”: Kit Kamal, The Investigator (Proto-Miller)
- **LOOK: Place no journey visits** (`1`): 9 places: “Odin”, “Ubaid”, “Asgard”, “Surya”, “Firdaus”, “Thanjavur”, “Bora”, “Chiron” and 1 more
- **LOOK: Jargon** (`4`): “regime” in 1 place: the note of “James Holden” in “Tiamat’s Wrath” ; “topological” in 1 place: the sheet’s note ; “topology” in 2 places: “Schematic · Wormhole Topology (1,373 Ring Systems)”, “Inner Colony Topology Ring” *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `expanse-rings` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `expanse-rings`:**
1. **Eradicate all 19 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/expanse.json`.
2. **Protect hard `p25` byte floor**: currently `98,266 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Abaddon’s Gate”, “Cibola Burn”, “Nemesis Games”, “Babylon’s Ashes”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `expanse-timeline` — The Expanse · Timeline (P2, `timeline:braid`)

- **Directory:** `data/expanse-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** The nine novels follow different witnesses to the same crises. Threads mark participation in an episode, including ships or people working at a distance.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `105,986 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `53` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `29` | `>= 4` | ok | PASS |
| `routes / stops` | `40` routes / `186` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `19` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `13` | `0` | **remove 13 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 53, strands: 7, links: 29.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-leviathan-wakes.json` | Leviathan Wakes | 5 | 47 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-calibans-war.json` | Caliban’s War | 3 | 11 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-abaddons-gate.json` | Abaddon’s Gate | 4 | 13 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-04-cibola-burn.json` | Cibola Burn | 3 | 10 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-05-nemesis-games.json` | Nemesis Games | 5 | 22 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-06-babylons-ashes.json` | Babylon’s Ashes | 2 | 9 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-07-persepolis-rising.json` | Persepolis Rising | 7 | 24 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-08-tiamats-wrath.json` | Tiamat’s Wrath | 5 | 14 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-09-leviathan-falls.json` | Leviathan Falls | 6 | 36 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `expanse-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 1 entry in geography.sources: 0 https://en.wikipedia.org/wiki/The_Expanse_(novel_series) ; 3 entries in the sources of “Leviathan Wakes”: 0 https://en.wikipedia.org/wiki/The_Expanse_(novel_series), 1 https://en.wikipedia.org/wiki/C ; 2 entries in the sources of “Cibola Burn”: 0 https://en.wikipedia.org/wiki/The_Expanse_(novel_series), 2 https://www.slashfilm.com/571160/th
- **LOOK: Jargon** (`1`): “witness” in 3 places: the sheet’s note, “Witness”, “Witness”

**Visual Quality & Composition Standard for `expanse-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `expanse-timeline`:**
1. **Eradicate all 41 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/expanse.json`.
2. **Protect hard `p25` byte floor**: currently `105,986 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 9 volume(s) currently lacking visit callouts** (“Leviathan Wakes”, “Caliban’s War”, “Abaddon’s Gate”, “Cibola Burn”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/expanse.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/expanse.json` **COMPLETELY REPLACES** the work's object in `data/plates/worlds.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `abaddons-gate` (`data/plates/worlds.json`)
- **Current metrics:** 11 events, 3 sources, 5 places, 3 routes, 7 links.
- **Current `focus`:** Anna and Melba both enter the expedition with secrets. One is a pastor accustomed to acting alone, the other a technician living under a borrowed name. Their stories eventually share a congregation of survivors.
- **Current `limit`:** The early chapters follow a secondary recap and the later intervention a separate novel synopsis. The two paths through the flotilla share ships at different moments.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/abaddons-gate/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `babylons-ashes` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 3 sources, 5 places, 0 routes, 7 links.
- **Current `focus`:** Reports pass between civilians and command. The same chapter that weighs new food for Earth also has to find someone to speak for Fred Johnson.
- **Current `limit`:** The sequence follows a novel synopsis and chapter accounts. Holden’s recordings influence Prax. The summaries do not identify every intermediary between his data and the yeast briefing.
- **Blocked URLs to eradicate (3):** `https://www.supersummary.com/babylons-ashes/chapters-18-26-summary/`, `https://www.supersummary.com/babylons-ashes/chapters-27-35-summary/`, `https://www.supersummary.com/babylons-ashes/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `leviathan-falls` (`data/plates/worlds.json`)
- **Current metrics:** 14 events, 3 sources, 4 places, 2 routes, 6 links.
- **Current `focus`:** Shared perception first looks like a discovery and then like an invasion. Follow what Cara, the instruments at Adro, Tanaka and finally Holden can each observe.
- **Current `limit`:** Chapter accounts place the Preiss incident before the joint dive, reversing their order in one synopsis. Cara experiences the builders’ history through the crystal. The passengers’ survival leaves the safety of future crossings uncertain.
- **Blocked URLs to eradicate (3):** `https://en.wikipedia.org/wiki/Leviathan_Falls`, `https://www.reddit.com/r/bookclub/comments/1t8i8ay/discussion_46_leviathan_falls_by_james_sa_corey/`, `https://www.supersummary.com/leviathan-falls/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `nemesis-games` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 5 places, 4 routes, 5 links.
- **Current `focus`:** Amos goes home to settle one obligation and leaves with another. Clarissa’s knowledge of an old privilege becomes the means by which a much larger group can get away.
- **Current `limit`:** The route follows the novel synopses through the prison, Baltimore and the private launch site. It gives the next named stop in each account and leaves the duration of the overland journey open.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/nemesis-games/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `persepolis-rising` (`data/plates/worlds.json`)
- **Current metrics:** 10 events, 2 sources, 4 places, 1 routes, 6 links.
- **Current `focus`:** Several transfers of authority surround the occupation of Medina. A captain tries to retire, a governor replaces his adviser and a president must read somebody else’s account of surrender.
- **Current `limit`:** Drummer’s portrait sequence is visible in the publisher excerpt. The command changes follow the novel synopsis. The proposed handover aboard the Rocinante has little time to take effect.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/persepolis-rising/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `tiamats-wrath` (`data/plates/worlds.json`)
- **Current metrics:** 10 events, 3 sources, 5 places, 3 routes, 6 links.
- **Current `focus`:** A girl’s route under a wall helps a prisoner escape. Her father’s title gives her another way past the blockade once she is in the air.
- **Current `limit`:** The funeral follows the Spanish publisher excerpt. The later routes use the novel synopsis. Timothy and Amos name the same visitor to the cave, seen before and after reconstruction.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/tiamats-wrath/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/expanse patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worlds.json`, `data/plates/worlds.json`, `docs/readings/worlds.md`, and every existing file in `data/expanse/`, `data/expanse-rings/`, `data/expanse-timeline/`, `data/expanse-flow/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/expanse/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/expanse/`, `data/expanse-flow/`, `data/expanse-rings/`, `data/expanse-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/expanse.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/expanse.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: expanse (stars)
/usr/bin/python3 tools/preview.py --spec data/expanse/map.json --out .scratch/expanse/full
/usr/bin/python3 tools/preview.py --spec data/expanse/map.json --crop 0,0,700,480 --out .scratch/expanse/nw
/usr/bin/python3 tools/preview.py --spec data/expanse/map.json --crop 700,0,700,480 --out .scratch/expanse/ne
/usr/bin/python3 tools/preview.py --spec data/expanse/map.json --crop 0,480,700,480 --out .scratch/expanse/sw
/usr/bin/python3 tools/preview.py --spec data/expanse/map.json --crop 700,480,700,480 --out .scratch/expanse/se
/usr/bin/python3 tools/preview.py expanse --reader --out .scratch/expanse/reader
# Sheet: expanse-flow (diagram:flow)
/usr/bin/python3 tools/preview.py --spec data/expanse-flow/map.json --out .scratch/expanse-flow/full
/usr/bin/python3 tools/preview.py --spec data/expanse-flow/map.json --crop 0,0,700,480 --out .scratch/expanse-flow/nw
/usr/bin/python3 tools/preview.py --spec data/expanse-flow/map.json --crop 700,0,700,480 --out .scratch/expanse-flow/ne
/usr/bin/python3 tools/preview.py --spec data/expanse-flow/map.json --crop 0,480,700,480 --out .scratch/expanse-flow/sw
/usr/bin/python3 tools/preview.py --spec data/expanse-flow/map.json --crop 700,480,700,480 --out .scratch/expanse-flow/se
/usr/bin/python3 tools/preview.py expanse-flow --reader --out .scratch/expanse-flow/reader
# Sheet: expanse-rings (stars)
/usr/bin/python3 tools/preview.py --spec data/expanse-rings/map.json --out .scratch/expanse-rings/full
/usr/bin/python3 tools/preview.py --spec data/expanse-rings/map.json --crop 0,0,700,480 --out .scratch/expanse-rings/nw
/usr/bin/python3 tools/preview.py --spec data/expanse-rings/map.json --crop 700,0,700,480 --out .scratch/expanse-rings/ne
/usr/bin/python3 tools/preview.py --spec data/expanse-rings/map.json --crop 0,480,700,480 --out .scratch/expanse-rings/sw
/usr/bin/python3 tools/preview.py --spec data/expanse-rings/map.json --crop 700,480,700,480 --out .scratch/expanse-rings/se
/usr/bin/python3 tools/preview.py expanse-rings --reader --out .scratch/expanse-rings/reader
# Sheet: expanse-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/expanse-timeline/map.json --out .scratch/expanse-timeline/full
/usr/bin/python3 tools/preview.py --spec data/expanse-timeline/map.json --crop 0,0,700,480 --out .scratch/expanse-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/expanse-timeline/map.json --crop 700,0,700,480 --out .scratch/expanse-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/expanse-timeline/map.json --crop 0,480,700,480 --out .scratch/expanse-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/expanse-timeline/map.json --crop 700,480,700,480 --out .scratch/expanse-timeline/se
/usr/bin/python3 tools/preview.py expanse-timeline --reader --out .scratch/expanse-timeline/reader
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
}' expanse expanse-rings expanse-timeline expanse-flow

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/expanse/map.json
/usr/bin/node tools/check.js --spec data/expanse-rings/map.json
/usr/bin/node tools/check.js --spec data/expanse-timeline/map.json
/usr/bin/node tools/check.js --spec data/expanse-flow/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/expanse/map.json --json
/usr/bin/node tools/review.js --spec data/expanse-rings/map.json --json
/usr/bin/node tools/review.js --spec data/expanse-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/expanse-flow/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/expanse.test.js

# 8. Validate patches/expanse.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/expanse.json","utf8"));
if(p.group!=="expanse")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/expanse.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worlds.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `expanse` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `expanse-flow` (`diagram:flow`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `expanse-rings` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `expanse-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `abaddons-gate`:** Complete replacement plate submitted in `patches/expanse.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `babylons-ashes`:** Complete replacement plate submitted in `patches/expanse.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `leviathan-falls`:** Complete replacement plate submitted in `patches/expanse.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `nemesis-games`:** Complete replacement plate submitted in `patches/expanse.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `persepolis-rising`:** Complete replacement plate submitted in `patches/expanse.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `tiamats-wrath`:** Complete replacement plate submitted in `patches/expanse.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `abaddons-gate` `field`:** Blocked URL replaced in `patches/expanse.json` (preserving category `Another question`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Work `babylons-ashes` `field`:** Blocked URL replaced in `patches/expanse.json` (preserving category `Encounters and relationships`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Work `leviathan-falls` `field`:** Blocked URL replaced in `patches/expanse.json` (preserving category `Descent and its limits`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/expanse/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/expanse.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/expanse.json` (NEVER `tools/kit/write.js` or shared register files).
