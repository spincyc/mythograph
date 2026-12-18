# Plan 124: The Realm of the Elderlings (`elderlings`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `124 / 146` |
| **Source Group** | `elderlings` (The Realm of the Elderlings) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `kingdoms` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **16** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **9 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/kingdoms.json`) |
| **Blocked Citations to Eradicate** | **111 file occurrence(s)** across 52 unique sheet URL(s), 9 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/elderlings.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kingdoms.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/elderlings.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/elderlings/` | **P2 (thin)** | `farseer-01.json` (9.8 KiB), `farseer-02.json` (10.5 KiB), `farseer-03.json` (9.5 KiB), `fitzfool-01.json` (9.4 KiB), `fitzfool-02.json` (9.7 KiB), `fitzfool-03.json` (17.6 KiB), `geography.json` (4.4 KiB), `land.json` (81.8 KiB), `liveship-01.json` (8.8 KiB), `liveship-02.json` (10.4 KiB), `liveship-03.json` (12.4 KiB), `map.json` (0.7 KiB), `passages.json` (24.4 KiB), `places.json` (16.8 KiB), `rainwild-01.json` (9.3 KiB), `rainwild-02.json` (8.4 KiB), `rainwild-03.json` (9.7 KiB), `rainwild-04.json` (9.6 KiB), `tawny-01.json` (8.7 KiB), `tawny-02.json` (7.5 KiB), `tawny-03.json` (9.9 KiB) | `296,289 B` |
| `data/elderlings-genealogy/` | **P2 (thin)** | `geography.json` (59.6 KiB), `lineages.json` (7.5 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `69,525 B` |
| `data/elderlings-timeline/` | **P2 (thin)** | `geography.json` (86.9 KiB), `map.json` (0.9 KiB), `places.json` (0.5 KiB), `vol-01-assassins-apprentice.json` (1.2 KiB), `vol-02-royal-assassin.json` (1.5 KiB), `vol-03-assassins-quest.json` (1.7 KiB), `vol-04-ship-of-magic.json` (1.0 KiB), `vol-05-the-mad-ship.json` (1.0 KiB), `vol-06-ship-of-destiny.json` (1.6 KiB), `vol-07-fools-errand.json` (1.7 KiB), `vol-08-the-golden-fool.json` (1.2 KiB), `vol-09-fools-fate.json` (1.9 KiB), `vol-10-dragon-keeper.json` (1.4 KiB), `vol-11-dragon-haven.json` (1.0 KiB), `vol-12-city-of-dragons.json` (0.8 KiB), `vol-13-blood-of-dragons.json` (1.6 KiB), `vol-14-fools-assassin.json` (1.9 KiB), `vol-15-fools-quest.json` (2.4 KiB), `vol-16-assassins-fate.json` (3.0 KiB) | `115,990 B` |
| `data/elderlings-board/` | **P2 (thin)** | `geography.json` (34.2 KiB), `map.json` (0.6 KiB) | `35,631 B` |

- **Group Focused Test(s):** `tests/elderlings.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/elderlings.json` (write `{"group":"elderlings"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kingdoms.json`, `data/works/kingdoms.json`, `docs/readings/kingdoms.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/elderlings.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`elderlings`** (`land`): preserve sheet ID `elderlings`, book title(s) [“Assassin’s Apprentice”, “Royal Assassin”, “Assassin’s Quest”, “Ship of Magic”, “The Mad Ship”, “Ship of Destiny”, “Fool’s Errand”, “The Golden Fool”, “Fool’s Fate”, “Dragon Keeper”, “Dragon Haven”, “City of Dragons”, “Blood of Dragons”, “Fool’s Assassin”, “Fool’s Quest”, “Assassin’s Fate”], and every valid existing ID (31 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`elderlings-genealogy`** (`genealogy`): preserve sheet ID `elderlings-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (43 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`elderlings-timeline`** (`timeline:braid`): preserve sheet ID `elderlings-timeline`, book title(s) [“Assassin’s Apprentice”, “Royal Assassin”, “Assassin’s Quest”, “Ship of Magic”, “The Mad Ship”, “Ship of Destiny”, “Fool’s Errand”, “The Golden Fool”, “Fool’s Fate”, “Dragon Keeper”, “Dragon Haven”, “City of Dragons”, “Blood of Dragons”, “Fool’s Assassin”, “Fool’s Quest”, “Assassin’s Fate”], and every valid existing ID (59 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`elderlings-board`** (`diagram:faction-board`): preserve sheet ID `elderlings-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **16 work(s)** in subject `kingdoms`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `assassins-apprentice` | Assassin's Apprentice | Robin Hobb | The Farseer Trilogy | `direct` | `elderlings` / Assassin’s Apprentice | 8 / 8 | clean |
| 2 | `royal-assassin` | Royal Assassin | Robin Hobb | The Farseer Trilogy | `direct` | `elderlings-timeline` / Royal Assassin | 8 / 8 | clean |
| 3 | `assassins-quest` | Assassin's Quest | Robin Hobb | The Farseer Trilogy | `direct` | `elderlings` / Assassin’s Quest | 8 / 8 | clean |
| 4 | `ship-of-magic` | Ship of Magic | Robin Hobb | The Liveship Traders | `direct` | `elderlings` / Ship of Magic | 10 / 10 | clean |
| 5 | `the-mad-ship` | The Mad Ship | Robin Hobb | The Liveship Traders | `direct` | `elderlings` / The Mad Ship | 8 / 8 | clean |
| 6 | `ship-of-destiny` | Ship of Destiny | Robin Hobb | The Liveship Traders | `direct` | `elderlings` / Ship of Destiny | 8 / 8 | clean |
| 7 | `fools-errand` | Fool's Errand | Robin Hobb | The Tawny Man Trilogy | `direct` | `elderlings` / Fool’s Errand | 8 / 8 | clean |
| 8 | `the-golden-fool` | The Golden Fool | Robin Hobb | The Tawny Man Trilogy | `direct` | `elderlings-timeline` / The Golden Fool | 9 / 9 | **BLOCKED — MUST REPLACE** |
| 9 | `fools-fate` | Fool's Fate | Robin Hobb | The Tawny Man Trilogy | `direct` | `elderlings` / Fool’s Fate | 8 / 8 | clean |
| 10 | `dragon-keeper` | Dragon Keeper | Robin Hobb | The Rain Wild Chronicles | `direct` | `elderlings` / Dragon Keeper | 8 / 8 | clean |
| 11 | `dragon-haven` | Dragon Haven | Robin Hobb | The Rain Wild Chronicles | `direct` | `elderlings` / Dragon Haven | 7 / 7 | clean |
| 12 | `city-of-dragons` | City of Dragons | Robin Hobb | The Rain Wild Chronicles | `direct` | `elderlings` / City of Dragons | 9 / 9 | clean |
| 13 | `blood-of-dragons` | Blood of Dragons | Robin Hobb | The Rain Wild Chronicles | `direct` | `elderlings` / Blood of Dragons | 10 / 10 | clean |
| 14 | `fools-assassin` | Fool's Assassin | Robin Hobb | The Fitz and the Fool Trilogy | `direct` | `elderlings` / Fool’s Assassin | 10 / 10 | clean |
| 15 | `fools-quest` | Fool's Quest | Robin Hobb | The Fitz and the Fool Trilogy | `direct` | `elderlings-timeline` / Fool’s Quest | 12 / 12 | clean |
| 16 | `assassins-fate` | Assassin's Fate | Robin Hobb | The Fitz and the Fool Trilogy | `direct` | `elderlings` / Assassin’s Fate | 14 / 14 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `assassins-apprentice` — *Assassin's Apprentice*
- **`work.field` (clean):** `Another question` — Geoffrey B. Elliott · chapter 17 rereading, The Trial (<https://elliottrwi.com/2019/07/26/a-robin-hobb-rereading-series-entry-17-assassins-apprentice-chapter-17/>)

#### `royal-assassin` — *Royal Assassin*
- **`work.field` (clean):** `Encounters and relationships` — Geoffrey B. Elliott · Royal Assassin chapter 11 rereading (<https://elliottrwi.com/2019/10/04/a-robin-hobb-rereading-series-entry-36-royal-assassin-chapter-11-2/>)

#### `assassins-quest` — *Assassin's Quest*
- **`work.field` (clean):** `Encounters and relationships` — Geoffrey B. Elliott · Assassin’s Quest chapter 7, Farrow · rereading (<https://elliottrwi.com/2020/01/24/a-robin-hobb-rereading-series-entry-66-assassins-quest-chapter-7/>)

#### `ship-of-magic` — *Ship of Magic*
- **`work.field` (clean):** `Encounters and relationships` — Robin Hobb · Ship of Magic, prologue The Tangle · Everand book preview (<https://www.everand.com/book/769805480/Ship-of-Magic>)

#### `the-mad-ship` — *The Mad Ship*
- **`work.field` (clean):** `Development and transformation` — Geoffrey B. Elliott · Mad Ship chapter 39, Dragon Rising · rereading commentary (<https://elliottrwi.com/2021/03/15/a-robin-hobb-rereading-series-entry-177-mad-ship-chapter-39/>)

#### `ship-of-destiny` — *Ship of Destiny*
- **`work.field` (clean):** `Development and transformation` — Geoffrey B. Elliott · Ship of Destiny, chapter 40 rereading (<https://elliottrwi.com/2021/08/13/a-robin-hobb-rereading-series-entry-219-ship-of-destiny-chapter-40/>)

#### `fools-errand` — *Fool's Errand*
- **`work.field` (clean):** `Development and transformation` — Geoffrey B. Elliott · Fool’s Errand, chapter 26, Sacrifice · rereading (<https://elliottrwi.com/2021/11/10/a-robin-hobb-rereading-series-entry-246-fools-errand-chapter-26/>)

#### `the-golden-fool` — *The Golden Fool*
- **BLOCKED `work.field` (MUST FIX via `patches/elderlings.json`):** Category `Development and transformation` currently cites `SuperSummary · Golden Fool plot summary, the Fool’s account after the Bingtown audience` (https://www.supersummary.com/golden-fool/summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Development and transformation`, and write the matching one-line `docs/readings/kingdoms.md` prose update in `.scratch/report.md`.

#### `fools-fate` — *Fool's Fate*
- **`work.field` (clean):** `Development and transformation` — Geoffrey B. Elliott · Fool’s Fate, chapter 25, Dragons · rereading commentary (<https://elliottrwi.com/2022/05/16/a-robin-hobb-rereading-series-entry-302-fools-fate-chapter-25/>)

#### `dragon-keeper` — *Dragon Keeper*
- **`work.field` (clean):** `Development and transformation` — Robin Hobb · Dragon Keeper, prologue Serpents’ End · Everand preview (<https://www.everand.com/book/163631793/Dragon-Keeper-with-Bonus-Material-Volume-One-of-the-Rain-Wilds-Chronicles>)

#### `dragon-haven` — *Dragon Haven*
- **`work.field` (clean):** `Encounters and relationships` — Geoffrey B. Elliott · Dragon Haven chapter 18 rereading (<https://elliottrwi.com/2023/04/24/a-robin-hobb-rereading-series-entry-348-dragon-haven-chapter-18/>)

#### `city-of-dragons` — *City of Dragons*
- **`work.field` (clean):** `Encounters and relationships` — Geoffrey B. Elliott · City of Dragons rereading, chapter 11, Flight (<https://elliottrwi.com/2023/08/14/a-robin-hobb-rereading-series-entry-361-city-of-dragons-chapter-11/>)

#### `blood-of-dragons` — *Blood of Dragons*
- **`work.field` (clean):** `Development and transformation` — Geoffrey B. Elliott · chapter 22, Summer · rereading commentary (<https://elliottrwi.com/2024/02/26/a-robin-a-robin-hobb-rereading-series-entry-388-blood-of-dragons-chapter-22/>)

#### `fools-assassin` — *Fool's Assassin*
- **`work.field` (clean):** `Another question` — HarperVoyager excerpt via Waterstones · p. 19, Patience and Web at Winterfest (<https://cdn.waterstones.com/special/pdf/9780007444175.pdf#page=29>)

#### `fools-quest` — *Fool's Quest*
- **`work.field` (clean):** `Encounters and relationships` — Geoffrey B. Elliott · Fool’s Quest chapter 37 rereading (<https://elliottrwi.com/2025/07/21/a-robin-hobb-rereading-series-entry-457-fools-quest-chapter-37/>)

#### `assassins-fate` — *Assassin's Fate*
- **`work.field` (clean):** `Development and transformation` — Geoffrey B. Elliott · chapter 44 rereading, Up the River (<https://elliottrwi.com/2026/04/20/a-robin-hobb-rereading-series-entry-503-assassins-fate-chapter-44/>)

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
| `research/diagrams-v2/plates-office.json` | 40.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[7], citations[7], plates[4] |
| `research/diagrams-v2/plates-office.md` | 9.8 KiB | Who keeps the record, and who inherits the office? · Elderlings · A memory with several possible authors · Black Company · A gap in the Annals · Green Bone · The offices of No Peak · Empire of Salt · Two kinds of estimate in Darien · Testing the projection · Editions and supporting sources |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (24, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/scenes-v2/`: `elderlings.json`, `elderlings.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Assassin's%20Apprentice%20Robin%20Hobb` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 111 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `elderlings` | data/elderlings/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Robin_Hobb` |
| Sheet `elderlings` | data/elderlings/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings` | data/elderlings/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders` |
| Sheet `elderlings` | data/elderlings/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tawny_Man_trilogy` |
| Sheet `elderlings` | data/elderlings/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rain_Wild_Chronicles` |
| Sheet `elderlings` | data/elderlings/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fitz_and_the_Fool_trilogy` |
| Sheet `elderlings` | data/elderlings/farseer-01.json (“Assassin’s Apprentice”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Apprentice` |
| Sheet `elderlings` | data/elderlings/farseer-01.json (“Assassin’s Apprentice”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings` | data/elderlings/farseer-02.json (“Royal Assassin”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Royal_Assassin` |
| Sheet `elderlings` | data/elderlings/farseer-02.json (“Royal Assassin”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings` | data/elderlings/farseer-03.json (“Assassin’s Quest”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Quest` |
| Sheet `elderlings` | data/elderlings/farseer-03.json (“Assassin’s Quest”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings` | data/elderlings/liveship-01.json (“Ship of Magic”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Magic` |
| Sheet `elderlings` | data/elderlings/liveship-01.json (“Ship of Magic”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders` |
| Sheet `elderlings` | data/elderlings/liveship-01.json (“Ship of Magic”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1j4pnfh` |
| Sheet `elderlings` | data/elderlings/liveship-02.json (“The Mad Ship”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Sheet `elderlings` | data/elderlings/liveship-02.json (“The Mad Ship”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders` |
| Sheet `elderlings` | data/elderlings/liveship-03.json (“Ship of Destiny”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Destiny` |
| Sheet `elderlings` | data/elderlings/liveship-03.json (“Ship of Destiny”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders` |
| Sheet `elderlings` | data/elderlings/liveship-03.json (“Ship of Destiny”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/robinhobb/comments/1ku8bmp/paragon_and_althea/` |
| Sheet `elderlings` | data/elderlings/liveship-03.json (“Ship of Destiny”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Sheet `elderlings` | data/elderlings/tawny-01.json (“Fool’s Errand”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Errand_(novel)` |
| Sheet `elderlings` | data/elderlings/tawny-01.json (“Fool’s Errand”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tawny_Man_trilogy` |
| Sheet `elderlings` | data/elderlings/tawny-01.json (“Fool’s Errand”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/fools-errand-robin-hobb/summary/` |
| Sheet `elderlings` | data/elderlings/tawny-02.json (“The Golden Fool”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Golden_Fool` |
| Sheet `elderlings` | data/elderlings/tawny-02.json (“The Golden Fool”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tawny_Man_trilogy` |
| Sheet `elderlings` | data/elderlings/tawny-03.json (“Fool’s Fate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Fate` |
| Sheet `elderlings` | data/elderlings/tawny-03.json (“Fool’s Fate”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tawny_Man_trilogy` |
| Sheet `elderlings` | data/elderlings/tawny-03.json (“Fool’s Fate”) -> sources[6] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1v4p97c/discussion_66_bonus_book_fools_fate_by_robin_hobb/` |
| Sheet `elderlings` | data/elderlings/rainwild-01.json (“Dragon Keeper”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Keeper` |
| Sheet `elderlings` | data/elderlings/rainwild-01.json (“Dragon Keeper”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rain_Wild_Chronicles` |
| Sheet `elderlings` | data/elderlings/rainwild-02.json (“Dragon Haven”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Haven` |
| Sheet `elderlings` | data/elderlings/rainwild-02.json (“Dragon Haven”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rain_Wild_Chronicles` |
| Sheet `elderlings` | data/elderlings/rainwild-03.json (“City of Dragons”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/City_of_Dragons_(novel)` |
| Sheet `elderlings` | data/elderlings/rainwild-03.json (“City of Dragons”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rain_Wild_Chronicles` |
| Sheet `elderlings` | data/elderlings/rainwild-04.json (“Blood of Dragons”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_of_Dragons` |
| Sheet `elderlings` | data/elderlings/rainwild-04.json (“Blood of Dragons”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rain_Wild_Chronicles` |
| Sheet `elderlings` | data/elderlings/fitzfool-01.json (“Fool’s Assassin”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Assassin` |
| Sheet `elderlings` | data/elderlings/fitzfool-01.json (“Fool’s Assassin”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fitz_and_the_Fool_trilogy` |
| Sheet `elderlings` | data/elderlings/fitzfool-01.json (“Fool’s Assassin”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings` | data/elderlings/fitzfool-02.json (“Fool’s Quest”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings` | data/elderlings/fitzfool-02.json (“Fool’s Quest”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fitz_and_the_Fool_trilogy` |
| Sheet `elderlings` | data/elderlings/fitzfool-03.json (“Assassin’s Fate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Fate` |
| Sheet `elderlings` | data/elderlings/fitzfool-03.json (“Assassin’s Fate”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fitz_and_the_Fool_trilogy` |
| Sheet `elderlings` | data/elderlings/fitzfool-03.json (“Assassin’s Fate”) -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings` | data/elderlings/fitzfool-03.json (“Assassin’s Fate”) -> sources[18] | `reddit.com` | `https://www.reddit.com/r/robinhobb/comments/1p1dgb4/cutting_and_burning_a_lock_of_my_hair_in_mourning/` |
| Sheet `elderlings-genealogy` | data/elderlings-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings-genealogy` | data/elderlings-genealogy/geography.json -> sources[56] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Haven` |
| Sheet `elderlings-genealogy` | data/elderlings-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings-genealogy` | data/elderlings-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[50] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Haven` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders_Trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rain_Wild_Chronicles` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fitz_and_the_Fool_Trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Fate` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Destiny` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Keeper` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/City_of_Dragons` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Apprentice` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[20] | `supersummary.com` | `https://www.supersummary.com/assassins-quest/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[22] | `supersummary.com` | `https://www.supersummary.com/fools-errand-robin-hobb/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[23] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Magic` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[30] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Haven` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[34] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_of_Dragons` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[41] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Fate` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/geography.json -> sources[44] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1j4pnfh` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-01-assassins-apprentice.json (“Assassin’s Apprentice”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Apprentice` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-01-assassins-apprentice.json (“Assassin’s Apprentice”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-02-royal-assassin.json (“Royal Assassin”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-02-royal-assassin.json (“Royal Assassin”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/assassins-quest/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-03-assassins-quest.json (“Assassin’s Quest”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/assassins-quest/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-03-assassins-quest.json (“Assassin’s Quest”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/fools-errand-robin-hobb/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-04-ship-of-magic.json (“Ship of Magic”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Magic` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-04-ship-of-magic.json (“Ship of Magic”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders_Trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-04-ship-of-magic.json (“Ship of Magic”) -> sources[2] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1j4pnfh` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-05-the-mad-ship.json (“The Mad Ship”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-05-the-mad-ship.json (“The Mad Ship”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/City_of_Dragons` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-05-the-mad-ship.json (“The Mad Ship”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liveship_Traders_Trilogy` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-05-the-mad-ship.json (“The Mad Ship”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Destiny` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-06-ship-of-destiny.json (“Ship of Destiny”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-06-ship-of-destiny.json (“Ship of Destiny”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Destiny` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-06-ship-of-destiny.json (“Ship of Destiny”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Keeper` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-07-fools-errand.json (“Fool’s Errand”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/assassins-quest/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-07-fools-errand.json (“Fool’s Errand”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/fools-errand-robin-hobb/summary/` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-09-fools-fate.json (“Fool’s Fate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Fate` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-10-dragon-keeper.json (“Dragon Keeper”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Destiny` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-10-dragon-keeper.json (“Dragon Keeper”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Keeper` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-11-dragon-haven.json (“Dragon Haven”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dragon_Haven` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-12-city-of-dragons.json (“City of Dragons”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-12-city-of-dragons.json (“City of Dragons”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/City_of_Dragons` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-13-blood-of-dragons.json (“Blood of Dragons”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_of_Dragons` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-14-fools-assassin.json (“Fool’s Assassin”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-15-fools-quest.json (“Fool’s Quest”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Sheet `elderlings-timeline` | data/elderlings-timeline/vol-16-assassins-fate.json (“Assassin’s Fate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Fate` |
| Sheet `elderlings-board` | data/elderlings-board/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Farseer_trilogy` |
| Sheet `elderlings-board` | data/elderlings-board/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Apprentice` |
| Sheet `elderlings-board` | data/elderlings-board/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Fate` |
| Sheet `elderlings-board` | data/elderlings-board/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Fate` |
| Sheet `elderlings-board` | data/elderlings-board/geography.json -> sources[6] | `supersummary.com` | `https://www.supersummary.com/royal-assassin/summary/` |
| Plate `assassins-apprentice` | data/plates/kingdoms.json -> assassins-apprentice.sources[1] (1-based #2; cited by #2 (Handover: A disputed responsibility), #3 (Journey to the capital: A new keeper)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Apprentice` |
| Plate `assassins-fate` | data/plates/kingdoms.json -> assassins-fate.sources[11] (1-based #12; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Assassin%27s_Fate` |
| Plate `assassins-quest` | data/plates/kingdoms.json -> assassins-quest.sources[2] (1-based #3; cited by #6 (Tradeford: A failed attempt)) | `supersummary.com` | `https://www.supersummary.com/assassins-quest/summary/` |
| Plate `fools-errand` | data/plates/kingdoms.json -> fools-errand.sources[1] (1-based #2; cited by #2 (The prince’s disappearance: A search), #3 (The pillar: A divided party)) | `supersummary.com` | `https://www.supersummary.com/fools-errand-robin-hobb/summary/` |
| Plate `fools-fate` | data/plates/kingdoms.json -> fools-fate.sources[2] (1-based #3; cited by #6 (Homeward transit: A pair leaves), #7 (Return for the Fool: A new crossing)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1v4p97c/discussion_66_bonus_book_fools_fate_by_robin_hobb/` |
| Plate `fools-quest` | data/plates/kingdoms.json -> fools-quest.sources[3] (1-based #4; cited by #5 (News from home: A late discovery)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fool%27s_Quest` |
| Plate `ship-of-magic` | data/plates/kingdoms.json -> ship-of-magic.sources[0] (1-based #1; cited by #1 (Quickening: The third death), #2 (Succession: Four interests)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ship_of_Magic` |
| Plate `the-golden-fool` | data/plates/kingdoms.json -> the-golden-fool.sources[1] (1-based #2; cited by #2 (Return at night: A demonstration), #3 (Report to Lord Golden: A danger left behind), #4 (First Skill lesson: A dangerous attraction), #5 (Bingtown delegation: Conflicting alliances), #9 (Piebald informant: The value of pennies)) | `supersummary.com` | `https://www.supersummary.com/golden-fool/summary/` |
| Plate `the-mad-ship` | data/plates/kingdoms.json -> the-mad-ship.sources[0] (1-based #1; cited by #1 (Refitting Paragon: An unlikely crew), #2 (Kennit’s errand: A question for an oracle), #3 (The oracle: An unintended liberation), #4 (The oracle · path: An exchange of memories), #5 (The search for Malta: Another enclosure)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Mad_Ship` |
| Work `the-golden-fool` field | data/works/kingdoms.json -> the-golden-fool.field (“Development and transformation”) | `supersummary.com` | `https://www.supersummary.com/golden-fool/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/elderlings.json`, create `.scratch/elderlings/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~156 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **9 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `elderlings` | `land` | `orig` | **P2 (thin)** | `296,289 B` | `74,602 B` | `135,825 B` | `1.000` | 27 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `elderlings-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `69,525 B` | `40,861 B` | `55,608 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `elderlings-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `115,990 B` | `53,907 B` | `68,539 B` | `1.000` | 18 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `elderlings-board` | `diagram:faction-board` | `orig` | **P2 (thin)** | `35,631 B` | `23,148 B` | `29,005 B` | `1.000` | 5 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `elderlings` — The Realm of the Elderlings (P2, `land`)

- **Directory:** `data/elderlings/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Composite atlas uniting Robin Hobb’s regional maps of the Six Duchies, the Cursed Shores and Pirate Isles, the Rain Wild River, and the southern realms. Relative north-to-south latitude across Chalced, Jamaillia, and the Wostian Sea is reconstructed from sailing times and Skill-pillar links. Inland Six Duchies estates,…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `296,289 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `329` | `>= 8` | ok | PASS |
| `stops` | `1236` | `>= 40` | ok | PASS |
| `passages` | `125` | `>= 18` | ok | PASS |
| `sources` | `20` | `>= 5` | ok | PASS |
| `relief` | `38` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `14` (36 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `27` | `0` | **remove 27 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 31 (20 major) · estimates: 27 · regions: 20 · titles: 30 · details: 48 · rivers: 12, hills: 9, ridges: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `farseer-01.json` | Assassin’s Apprentice | 20 | 81 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `farseer-02.json` | Royal Assassin | 21 | 107 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `farseer-03.json` | Assassin’s Quest | 19 | 91 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `liveship-01.json` | Ship of Magic | 19 | 63 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `liveship-02.json` | The Mad Ship | 22 | 86 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `liveship-03.json` | Ship of Destiny | 23 | 123 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `tawny-01.json` | Fool’s Errand | 19 | 51 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `tawny-02.json` | The Golden Fool | 17 | 40 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `tawny-03.json` | Fool’s Fate | 20 | 101 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `rainwild-01.json` | Dragon Keeper | 20 | 63 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `rainwild-02.json` | Dragon Haven | 20 | 40 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `rainwild-03.json` | City of Dragons | 22 | 50 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `rainwild-04.json` | Blood of Dragons | 21 | 50 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `fitzfool-01.json` | Fool’s Assassin | 19 | 68 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `fitzfool-02.json` | Fool’s Quest | 20 | 50 | 0 | 13 | **NO `route.visits` — add cited visits** |
| `fitzfool-03.json` | Assassin’s Fate | 27 | 172 | 0 | 25 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `elderlings` (19 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`14`): 5 of 20 in “Assassin’s Apprentice”: Chade Fallstar, The Fool, Kettricken, Rurisk, Jonqui ; 4 of 21 in “Royal Assassin”: King Shrewd, Lacey, Justin, Serene ; 3 of 19 in “Assassin’s Quest”: Molly Chandler, Nettle, Lacey *(+11 more — run `tools/review.js` for full list)*
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “Assassin’s Apprentice”: 4 https://www.robinhobb.com/
- **LOOK: Long note** (`1`): the note of “FitzChivalry Farseer” in “Assassin’s Apprentice” is 64 words
- **LOOK: Jargon** (`2`): “regime” in 1 place: the note of “Mercor” in “Blood of Dragons” ; “witness” in 8 places: the note of “Piebald Abduction” in “Fool’s Errand”, the limits of “Fool’s Fate”, the note of “FitzChivalry Farseer” i
- **LOOK: Straight quotes** (`1`): 8 texts: “Others' Island”, “Jinna's Cottage”, “Chivalry's Grave” and 5 more

**Visual Quality & Composition Standard for `elderlings` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `elderlings`:**
1. **Eradicate all 46 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/elderlings.json`.
2. **Protect hard `p25` byte floor**: currently `296,289 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 16 volume(s) currently lacking visit callouts** (“Assassin’s Apprentice”, “Royal Assassin”, “Assassin’s Quest”, “Ship of Magic”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (19 total: Journey with one stop, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `elderlings-board` — The Realm of the Elderlings · Skill, Wit & Six Duchies Succession (P2, `diagram:faction-board`)

- **Directory:** `data/elderlings-board/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:faction-board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `monte-cristo-board` (49,764 B), `sun-eater-board` (33,270 B)
- **Current Subtitle:** Skill, Wit & Six Duchies Succession — The Farseer Crown, Catalyst–Prophet Axis & Clerres Reckoning
- **Current Sheet Note:** Maps institutional power, magical inheritance, and concealed bloodlines across Robin Hobb’s Realm of the Elderlings. Centers on five interlocking facets of Buckkeep sovereignty (The Skill, The Wit, Farseer Succession, Chade’s Assassin Network, and White Prophet / Elderling Dragon Lore) while tracing the five-step conce…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `35,631 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `35,631 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:faction-board` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `edgeTypes` | Support | `4` | `>= 1` | PASS | Typed relationship taxonomy (alliance, betrayal, custody, patronage, rivalry) (minimum 1). |
| `hub.facets` | Support | `5` | `>= 1` | PASS | Central focal facets of the polymorphic hub or contested institution (minimum 1). |
| `zones` | Support | `4` | `>= 1` | PASS | Spatial arenas/territories grouping factions on the evidence board (minimum 1). |
| `edges` | **Core** | `21` | `>= 4` | PASS | CORE (>=4): Verified directional/typed edges linking factions or actors with chapter locators. |
| `ledgers` | Support | `3` | `>= 1` | PASS | Side evidence panels listing disputed claims, transfers, or faction states (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 5/5.

**Current `tools/review.js` Findings on `elderlings-board` (9 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`4`): “Skill, Wit & Six Duchies Succession — The Farseer Crown,…” is 12 words ; “Skill, Wit & Six Duchies Succession — Buckkeep Crown, Cat…” is 11 words ; “Rescues Witted Prince Dutiful from Piebalds & guards hidd…” is 9 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`5`): “apparatus” in 1 place: the note of “Chade’s Secret Office” ; “archival” in 2 places: the kicker of “The Realm of the Elderlings · Skill, Wit & Six Duchies Su…”, the eyebrow of “THE REALM OF THE ELDERLI ; “interlocking” in 3 places: the sheet’s note, the banner of “The Realm of the Elderlings · Skill, Wit & Six Duchies Su…”, the cycleCaption o *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `elderlings-board` (`diagram:faction-board`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `elderlings-board`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/elderlings.json`.
2. **Protect hard `p25` byte floor**: currently `35,631 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (9 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `elderlings-genealogy` — The Realm of the Elderlings · Genealogy (P2, `genealogy`)

- **Directory:** `data/elderlings-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** The Farseer family includes children raised by foster parents and a prince conceived through the Skill. In Bingtown, the Vestrits pass their liveship from one generation to the next. The chart also traces the return of the Elderlings.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `69,525 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 4` | ok | PASS |
| `stops` | `38` | `>= 20` | ok | PASS |
| `sources` | `61` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `69,525 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 43, unions: 11, houses: 6, edges: 32.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 8 | 38 | 0 | 51 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `elderlings-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `elderlings-genealogy`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/elderlings.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `69,525 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 4: `elderlings-timeline` — The Realm of the Elderlings · Timeline (P2, `timeline:braid`)

- **Directory:** `data/elderlings-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** The five series share a history. The first Dragon Keeper scenes return to the serpents at the end of Ship of Destiny. The expedition belongs later, after Tintaglia finds Icefyre.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `115,990 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `59` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `36` routes / `124` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `66` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `18` | `0` | **remove 18 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 59, strands: 7, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-assassins-apprentice.json` | Assassin’s Apprentice | 2 | 6 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-02-royal-assassin.json` | Royal Assassin | 2 | 7 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-assassins-quest.json` | Assassin’s Quest | 2 | 10 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-04-ship-of-magic.json` | Ship of Magic | 2 | 4 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-05-the-mad-ship.json` | The Mad Ship | 1 | 5 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-06-ship-of-destiny.json` | Ship of Destiny | 2 | 8 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-07-fools-errand.json` | Fool’s Errand | 3 | 10 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-08-the-golden-fool.json` | The Golden Fool | 2 | 6 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-09-fools-fate.json` | Fool’s Fate | 3 | 12 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-10-dragon-keeper.json` | Dragon Keeper | 2 | 7 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-11-dragon-haven.json` | Dragon Haven | 2 | 6 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-12-city-of-dragons.json` | City of Dragons | 1 | 4 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-13-blood-of-dragons.json` | Blood of Dragons | 2 | 6 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-14-fools-assassin.json` | Fool’s Assassin | 3 | 11 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-15-fools-quest.json` | Fool’s Quest | 3 | 10 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `vol-16-assassins-fate.json` | Assassin’s Fate | 4 | 12 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `elderlings-timeline` (11 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`7`): 5 entries in geography.sources: 0 https://robinhobbelderlings.fandom.com/wiki/Timeline, 1 https://www.theplenty.net/wiki/index.php?title=Tim ; 1 entry in the sources of “Assassin’s Quest”: 2 https://www.penguinrandomhouse.com/books/80901/assassins-quest-by-robi ; 2 entries in the sources of “Ship of Destiny”: 3 https://elliottrwi.com/2021/12/, 4 https://elliottrwi.com/2021/06/18/a-robin-hobb-rereading *(+4 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`2`): the note of “The Cassarick hatch” is 61 words ; the note of “FitzChivalry Farseer” in “Royal Assassin” is 46 words
- **LOOK: Jargon** (`2`): “regime” in 3 places: the note of “Dragons strike Chalced”, the limits of “Blood of Dragons”, the note of “Blood of Dragons · Arc” in “Blood ; “witness” in 1 place: the note of “Bee Farseer” in “Assassin’s Fate”

**Visual Quality & Composition Standard for `elderlings-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `elderlings-timeline`:**
1. **Eradicate all 46 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/elderlings.json`.
2. **Protect hard `p25` byte floor**: currently `115,990 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 16 volume(s) currently lacking visit callouts** (“Assassin’s Apprentice”, “Royal Assassin”, “Assassin’s Quest”, “Ship of Magic”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (11 total: Source never cited, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/elderlings.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/elderlings.json` **COMPLETELY REPLACES** the work's object in `data/plates/kingdoms.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `assassins-apprentice` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 3 sources, 4 places, 4 routes, 4 links.
- **Current `focus`:** The boy waits for Galen to reach him through the Skill. The warning that actually brings him back comes from Smithy through the Wit. The difference between those two kinds of contact costs him a friend at home.
- **Current `limit`:** Fitz reports his own age at Moonseye and questions the sources of the recollection. The later journey uses a chapter rereading. The precise spot of the trial is outside Forge.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Assassin%27s_Apprentice`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `assassins-fate` (`data/plates/kingdoms.json`)
- **Current metrics:** 14 events, 12 sources, 8 places, 7 routes, 7 links.
- **Current `focus`:** At Trehaug Fitz changes from Tarman to Paragon on the way out. Later Bee boards Tarman coming back. The same landing connects a father and daughter who have taken different routes out of Clerres.
- **Current `limit`:** The sailing order uses previews and Elliott’s chapter accounts. The bearers of the news to Divvytown remain uncertain. Bee’s last scene stops on the road toward Jhaampe. What persists inside the wolf is open to interpretation.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Assassin%27s_Fate`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `assassins-quest` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 7 sources, 4 places, 1 routes, 5 links.
- **Current `focus`:** The wolf can go off in pursuit of a pack while Fitz still follows him through the Wit. That difference between a journey and a distant connection matters again when Fitz reaches Regal.
- **Current `limit`:** The attempt at Tradeford and the later contact through Will are separate episodes. Starling’s flight has support in a later telling. The intervening wanderings of Fitz and Nighteyes remain uncharted.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/assassins-quest/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `fools-errand` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 3 sources, 4 places, 0 routes, 5 links.
- **Current `focus`:** The last hunt takes place while Fitz seems to be asleep. Just before it, listening under the same cover of sleep lets him hear the terms on which Dutiful’s secret can be kept.
- **Current `limit`:** The pillar crossing and the pursuit follow a synopsis. Elliott’s chapter account distinguishes the last dream hunt from the earlier fight. No road connects its landscape to the sleeping party.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/fools-errand-robin-hobb/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `fools-fate` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 4 sources, 2 places, 3 routes, 5 links.
- **Current `focus`:** Burrich and Swift stand between two dragons. The father’s attempt to save his son and the son’s intervention for his father briefly take precedence over the prince’s marriage quest.
- **Current `limit`:** The encounter on Aslevjal and the late pillar journeys follow chapter accounts and a group reading. The missing month follows the second journey. No stop on Others’ Island is established.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/bookclub/comments/1v4p97c/discussion_66_bonus_book_fools_fate_by_robin_hobb/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `fools-quest` (`data/plates/kingdoms.json`)
- **Current metrics:** 12 events, 10 sources, 6 places, 1 routes, 8 links.
- **Current `focus`:** A song gives Fitz a public identity before he can respond to the danger facing his daughter. A much less formal gesture in Kelsingra, a handshake, then makes his abilities public to a new set of families.
- **Current `limit`:** The first and revised songs are separate performances. The camp and the exit from the pillar have uncertain locations. Phron’s relief here follows earlier care by Tintaglia.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Fool%27s_Quest`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `ship-of-magic` (`data/plates/kingdoms.json`)
- **Current metrics:** 10 events, 5 sources, 5 places, 0 routes, 8 links.
- **Current `focus`:** Keffria inherits the ship, Kyle commands her and Wintrow must supply a relative’s living presence. Each holds a different kind of authority over Vivacia, who can also speak for herself.
- **Current `limit`:** The succession follows the synopsis and an opening discussion. Elliott’s later chapter accounts follow individual encounters aboard the ship. The ship’s expectation of disaster is her own.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Ship_of_Magic`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-golden-fool` (`data/plates/kingdoms.json`)
- **Current metrics:** 9 events, 5 sources, 3 places, 1 routes, 7 links.
- **Current `focus`:** The court calls Fitz Tom Badgerlock and the Fool Lord Golden. When Jek recognizes Amber, she connects a history in Bingtown to a friendship Fitz thought he understood.
- **Current `limit`:** The opening preview establishes the public roles. The later introductions, overheard exchange and quarrel rely on chapter accounts. The Skill-current describes a mental connection.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/golden-fool/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-mad-ship` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 3 sources, 6 places, 2 routes, 6 links.
- **Current `focus`:** Wintrow frees a captive oracle on an errand for Kennit. A search for Malta opens another prison far away. Only one of the two liberated beings has a reason to turn back for the searchers.
- **Current `limit`:** The releases are reconstructed from the volume synopsis and Elliott’s penultimate chapter. The following book opens with She Who Remembers already free. It supplies an aftermath.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Mad_Ship`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/elderlings patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kingdoms.json`, `data/plates/kingdoms.json`, `docs/readings/kingdoms.md`, and every existing file in `data/elderlings/`, `data/elderlings-genealogy/`, `data/elderlings-timeline/`, `data/elderlings-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/elderlings/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/elderlings/`, `data/elderlings-board/`, `data/elderlings-genealogy/`, `data/elderlings-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/elderlings.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/elderlings.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: elderlings (land)
/usr/bin/python3 tools/preview.py --spec data/elderlings/map.json --out .scratch/elderlings/full
/usr/bin/python3 tools/preview.py --spec data/elderlings/map.json --crop 0,0,700,480 --out .scratch/elderlings/nw
/usr/bin/python3 tools/preview.py --spec data/elderlings/map.json --crop 700,0,700,480 --out .scratch/elderlings/ne
/usr/bin/python3 tools/preview.py --spec data/elderlings/map.json --crop 0,480,700,480 --out .scratch/elderlings/sw
/usr/bin/python3 tools/preview.py --spec data/elderlings/map.json --crop 700,480,700,480 --out .scratch/elderlings/se
/usr/bin/python3 tools/preview.py elderlings --reader --out .scratch/elderlings/reader
# Sheet: elderlings-board (diagram:faction-board)
/usr/bin/python3 tools/preview.py --spec data/elderlings-board/map.json --out .scratch/elderlings-board/full
/usr/bin/python3 tools/preview.py --spec data/elderlings-board/map.json --crop 0,0,700,480 --out .scratch/elderlings-board/nw
/usr/bin/python3 tools/preview.py --spec data/elderlings-board/map.json --crop 700,0,700,480 --out .scratch/elderlings-board/ne
/usr/bin/python3 tools/preview.py --spec data/elderlings-board/map.json --crop 0,480,700,480 --out .scratch/elderlings-board/sw
/usr/bin/python3 tools/preview.py --spec data/elderlings-board/map.json --crop 700,480,700,480 --out .scratch/elderlings-board/se
/usr/bin/python3 tools/preview.py elderlings-board --reader --out .scratch/elderlings-board/reader
# Sheet: elderlings-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/elderlings-genealogy/map.json --out .scratch/elderlings-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/elderlings-genealogy/map.json --crop 0,0,700,480 --out .scratch/elderlings-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/elderlings-genealogy/map.json --crop 700,0,700,480 --out .scratch/elderlings-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/elderlings-genealogy/map.json --crop 0,480,700,480 --out .scratch/elderlings-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/elderlings-genealogy/map.json --crop 700,480,700,480 --out .scratch/elderlings-genealogy/se
/usr/bin/python3 tools/preview.py elderlings-genealogy --reader --out .scratch/elderlings-genealogy/reader
# Sheet: elderlings-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/elderlings-timeline/map.json --out .scratch/elderlings-timeline/full
/usr/bin/python3 tools/preview.py --spec data/elderlings-timeline/map.json --crop 0,0,700,480 --out .scratch/elderlings-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/elderlings-timeline/map.json --crop 700,0,700,480 --out .scratch/elderlings-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/elderlings-timeline/map.json --crop 0,480,700,480 --out .scratch/elderlings-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/elderlings-timeline/map.json --crop 700,480,700,480 --out .scratch/elderlings-timeline/se
/usr/bin/python3 tools/preview.py elderlings-timeline --reader --out .scratch/elderlings-timeline/reader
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
}' elderlings elderlings-genealogy elderlings-timeline elderlings-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/elderlings/map.json
/usr/bin/node tools/check.js --spec data/elderlings-genealogy/map.json
/usr/bin/node tools/check.js --spec data/elderlings-timeline/map.json
/usr/bin/node tools/check.js --spec data/elderlings-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/elderlings/map.json --json
/usr/bin/node tools/review.js --spec data/elderlings-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/elderlings-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/elderlings-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/elderlings.test.js

# 8. Validate patches/elderlings.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/elderlings.json","utf8"));
if(p.group!=="elderlings")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/elderlings.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kingdoms.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `elderlings` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `elderlings-board` (`diagram:faction-board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `elderlings-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `elderlings-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `assassins-apprentice`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `assassins-fate`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `assassins-quest`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `fools-errand`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `fools-fate`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `fools-quest`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `ship-of-magic`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-golden-fool`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-mad-ship`:** Complete replacement plate submitted in `patches/elderlings.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `the-golden-fool` `field`:** Blocked URL replaced in `patches/elderlings.json` (preserving category `Development and transformation`) with matching `docs/readings/kingdoms.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/elderlings/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/elderlings.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/elderlings.json` (NEVER `tools/kit/write.js` or shared register files).
