# Plan 128: The Black Company (`black-company`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `128 / 146` |
| **Source Group** | `black-company` (The Black Company) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `annals` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **10** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **5 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/annals.json`) |
| **Blocked Citations to Eradicate** | **45 file occurrence(s)** across 25 unique sheet URL(s), 5 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/black-company.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/annals.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/black-company.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/black-company/` | **P2 (thin)** | `bc-01.json` (8.6 KiB), `bc-02.json` (7.4 KiB), `bc-03.json` (8.1 KiB), `bc-04.json` (6.0 KiB), `bc-05.json` (8.2 KiB), `bc-06.json` (7.0 KiB), `bc-07.json` (6.7 KiB), `bc-08.json` (7.5 KiB), `bc-09.json` (7.5 KiB), `bc-10.json` (8.9 KiB), `geography.json` (2.1 KiB), `land.json` (48.6 KiB), `map.json` (0.6 KiB), `passages.json` (13.8 KiB), `places.json` (14.2 KiB) | `158,825 B` |
| `data/black-company-genealogy/` | **P2 (thin)** | `geography.json` (71.2 KiB), `lineages.json` (5.0 KiB), `map.json` (0.4 KiB), `places.json` (0.6 KiB) | `79,018 B` |
| `data/black-company-timeline/` | **P2 (thin)** | `geography.json` (65.9 KiB), `map.json` (0.7 KiB), `places.json` (0.5 KiB), `vol-01-the-black-company.json` (3.2 KiB), `vol-02-shadows-linger.json` (2.2 KiB), `vol-03-the-white-rose.json` (3.1 KiB), `vol-04-the-silver-spike.json` (1.7 KiB), `vol-05-shadow-games.json` (2.7 KiB), `vol-06-dreams-of-steel.json` (2.0 KiB), `vol-07-bleak-seasons.json` (1.6 KiB), `vol-08-she-is-the-darkness.json` (3.1 KiB), `vol-09-water-sleeps.json` (3.8 KiB), `vol-10-soldiers-live.json` (2.9 KiB) | `95,705 B` |
| `data/black-company-flow/` | **P2 (thin)** | `geography.json` (27.7 KiB), `map.json` (0.6 KiB) | `29,017 B` |

- **Group Focused Test(s):** `tests/black-company.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/black-company.json` (write `{"group":"black-company"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/annals.json`, `data/works/annals.json`, `docs/readings/annals.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/black-company.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`black-company`** (`land`): preserve sheet ID `black-company`, book title(s) [“The Black Company”, “Shadows Linger”, “The White Rose”, “The Silver Spike”, “Shadow Games”, “Dreams of Steel”, “Bleak Seasons”, “She Is the Darkness”, “Water Sleeps”, “Soldiers Live”], and every valid existing ID (38 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`black-company-genealogy`** (`genealogy`): preserve sheet ID `black-company-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (59 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`black-company-timeline`** (`timeline:braid`): preserve sheet ID `black-company-timeline`, book title(s) [“The Black Company”, “Shadows Linger”, “The White Rose”, “The Silver Spike”, “Shadow Games”, “Dreams of Steel”, “Bleak Seasons”, “She Is the Darkness”, “Water Sleeps”, “Soldiers Live”], and every valid existing ID (41 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`black-company-flow`** (`diagram:flow`): preserve sheet ID `black-company-flow`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **10 work(s)** in subject `annals`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-black-company` | The Black Company | Glen Cook | Books of the North | `direct` | `black-company-timeline` / The Black Company | 7 / 7 | clean |
| 2 | `shadows-linger` | Shadows Linger | Glen Cook | Books of the North | `direct` | `black-company` / Shadows Linger | 7 / 7 | clean |
| 3 | `the-white-rose` | The White Rose | Glen Cook | Books of the North | `direct` | `black-company` / The White Rose | 7 / 7 | clean |
| 4 | `the-silver-spike` | The Silver Spike | Glen Cook | The Black Company · The Silver Spike | `direct` | `black-company` / The Silver Spike | 6 / 6 | clean |
| 5 | `shadow-games` | Shadow Games | Glen Cook | Books of the South | `direct` | `black-company` / Shadow Games | 7 / 7 | clean |
| 6 | `dreams-of-steel` | Dreams of Steel | Glen Cook | Books of the South | `direct` | `black-company` / Dreams of Steel | 7 / 7 | clean |
| 7 | `bleak-seasons` | Bleak Seasons | Glen Cook | Books of the Glittering Plain | `direct` | `black-company` / Bleak Seasons | 6 / 6 | clean |
| 8 | `she-is-the-darkness` | She Is the Darkness | Glen Cook | Books of the Glittering Plain | `direct` | `black-company` / She Is the Darkness | 7 / 7 | clean |
| 9 | `water-sleeps` | Water Sleeps | Glen Cook | Books of the Glittering Plain | `direct` | `black-company` / Water Sleeps | 7 / 7 | clean |
| 10 | `soldiers-live` | Soldiers Live | Glen Cook | Books of the Glittering Plain | `direct` | `black-company` / Soldiers Live | 7 / 7 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-black-company` — *The Black Company*
- **`work.field` (clean):** `Encounters and relationships` — Glen Cook · Macmillan excerpt · chapter 1, Legate (<https://us.macmillan.com/books/9781466831094/theblackcompany/>)

#### `shadows-linger` — *Shadows Linger*
- **`work.field` (clean):** `Encounters and relationships` — Fletcher Vredenburgh, Black Gate · review and excerpts from the wagon sale and castle sortie (<https://www.blackgate.com/2018/05/22/into-the-grimness-shadows-linger-by-glen-cook/>)

#### `the-white-rose` — *The White Rose*
- **`work.field` (clean):** `Encounters and relationships` — Fletcher Vredenburgh, Black Gate · The White Rose review, Plain of Fear and Old Father Tree (<https://www.blackgate.com/2018/05/29/the-final-battle-comes-the-white-rose-by-glen-cook/>)

#### `the-silver-spike` — *The Silver Spike*
- **`work.field` (clean):** `Kinds and names` — Black Gate · Fletcher Vredenburgh’s review quoting Case at the siege of Oar (<https://blackgate.com/2018/06/12/an-end-to-the-end-the-silver-spike-by-glen-cook/>)

#### `shadow-games` — *Shadow Games*
- **`work.field` (clean):** `Encounters and relationships` — Black Gate · Fletcher Vredenburgh’s review and quoted passage on the pirate blockade (<https://www.blackgate.com/2018/06/19/on-to-khatovar-shadow-games-by-glen-cook/>)

#### `dreams-of-steel` — *Dreams of Steel*
- **`work.field` (clean):** `Encounters and relationships` — Glen Cook, Dreams of Steel · chapter four, Everand preview (<https://www.everand.com/book/1062890445/Dreams-of-Steel>)

#### `bleak-seasons` — *Bleak Seasons*
- **`work.field` (clean):** `Encounters and relationships` — Glen Cook, Bleak Seasons · Everand preview, chapter 2, before the citadel (<https://www.everand.com/book/1090979469/Bleak-Seasons>)

#### `she-is-the-darkness` — *She Is the Darkness*
- **`work.field` (clean):** `Encounters and relationships` — Black Gate · Fletcher Vredenburgh, part 1 · opening excerpt with One-Eye and Croaker (<https://www.blackgate.com/2018/07/24/next-year-in-khatovar-she-is-the-darkness-by-glen-cook-part/>)

#### `water-sleeps` — *Water Sleeps*
- **`work.field` (clean):** `Another question` — Fletcher Vredenburgh, Black Gate · Water Sleeps review, part 2, Suvrin and the gathering at the gate (<https://www.blackgate.com/2018/08/21/water-sleeps-by-glen-cook-part-2/>)

#### `soldiers-live` — *Soldiers Live*
- **`work.field` (clean):** `Encounters and relationships` — Glen Cook · Soldiers Live, chapters 1–2 · Tor Books preview on Everand (<https://www.everand.com/book/1090984728/Soldiers-Live>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **36 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-annalists.json` | 12.9 KiB | JSON keys: title, targets[3], summary, confidence, scope, evidenceKey{4}, sources[11], citations[11], claims[9], projections[2] |
| `research/chronology/order-annalists.md` | 7.1 KiB | Whose past can an annalist recover? · Two views of a contradiction · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-office.json` | 40.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[7], citations[7], plates[4] |
| `research/diagrams-v2/plates-office.md` | 9.8 KiB | Who keeps the record, and who inherits the office? · Elderlings · A memory with several possible authors · Black Company · A gap in the Annals · Green Bone · The offices of No Peak · Empire of Salt · Two kinds of estimate in Darien · Testing the projection · Editions and supporting sources |
| `research/genealogy/new-company.json` | 43.6 KiB | JSON keys: title, summary, targets[5], confidence, scope, contract[3], graphs[2] |
| `research/genealogy/new-company.md` | 9.6 KiB | Who belongs to the household and who keeps the record · How to read the data · The Expanse · Sources · The Black Company · Sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (18, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`, `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Black%20Company%20Glen%20Cook` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 45 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `black-company` | data/black-company/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company` |
| Sheet `black-company` | data/black-company/bc-01.json (“The Black Company”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company_%28novel%29` |
| Sheet `black-company` | data/black-company/bc-02.json (“Shadows Linger”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadows_Linger` |
| Sheet `black-company` | data/black-company/bc-03.json (“The White Rose”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_White_Rose_%28Cook_novel%29` |
| Sheet `black-company` | data/black-company/bc-05.json (“Shadow Games”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadow_Games_%28novel%29` |
| Sheet `black-company` | data/black-company/bc-06.json (“Dreams of Steel”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dreams_of_Steel` |
| Sheet `black-company` | data/black-company/bc-08.json (“She Is the Darkness”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/She_Is_the_Darkness` |
| Sheet `black-company` | data/black-company/bc-08.json (“She Is the Darkness”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company` |
| Sheet `black-company` | data/black-company/bc-09.json (“Water Sleeps”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Water_Sleeps` |
| Sheet `black-company` | data/black-company/bc-09.json (“Water Sleeps”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company` |
| Sheet `black-company` | data/black-company/bc-10.json (“Soldiers Live”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Soldiers_Live` |
| Sheet `black-company` | data/black-company/bc-10.json (“Soldiers Live”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/geography.json -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company_(novel)` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/geography.json -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_White_Rose_(Cook_novel)` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bleak_Seasons` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Water_Sleeps` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/geography.json -> sources[19] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/2365730.The_Books_of_the_South` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bleak_Seasons` |
| Sheet `black-company-genealogy` | data/black-company-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_White_Rose_(Cook_novel)` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Silver_Spike` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dreams_of_Steel` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bleak_Seasons` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Water_Sleeps` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Soldiers_Live` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_White_Rose_%28Cook_novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[21] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadows_Linger` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[23] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadow_Games_%28novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/geography.json -> sources[32] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company_%28novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-01-the-black-company.json (“The Black Company”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadows_Linger` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-01-the-black-company.json (“The Black Company”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company_%28novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-02-shadows-linger.json (“Shadows Linger”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadows_Linger` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-02-shadows-linger.json (“Shadows Linger”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company_%28novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-03-the-white-rose.json (“The White Rose”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_White_Rose_%28Cook_novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-05-shadow-games.json (“Shadow Games”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadow_Games_%28novel%29` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-06-dreams-of-steel.json (“Dreams of Steel”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dreams_of_Steel` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-07-bleak-seasons.json (“Bleak Seasons”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bleak_Seasons` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-08-she-is-the-darkness.json (“She Is the Darkness”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bleak_Seasons` |
| Sheet `black-company-timeline` | data/black-company-timeline/vol-10-soldiers-live.json (“Soldiers Live”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Soldiers_Live` |
| Sheet `black-company-flow` | data/black-company-flow/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company` |
| Plate `dreams-of-steel` | data/plates/annals.json -> dreams-of-steel.sources[2] (1-based #3; cited by #5 (Croaker’s escape: The missing commander), #6 (Flood: Opposite banks)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dreams_of_Steel` |
| Plate `shadow-games` | data/plates/annals.json -> shadow-games.sources[2] (1-based #3; cited by #7 (Defeat: Out of sight)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadow_Games_%28novel%29` |
| Plate `shadows-linger` | data/plates/annals.json -> shadows-linger.sources[1] (1-based #2; cited by #5 (Whisper’s investigation: Death as cover), #6 (Flight from Juniper: A divided company), #7 (Ambush: The other death)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shadows_Linger` |
| Plate `the-black-company` | data/plates/annals.json -> the-black-company.sources[1] (1-based #2; cited by #4 (Beryl · change of employer: The contract)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Black_Company_%28novel%29` |
| Plate `the-white-rose` | data/plates/annals.json -> the-white-rose.sources[2] (1-based #3; cited by #6 (After the alliance: A failed guess), #7 (The two namings: Speech and silence)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_White_Rose_%28Cook_novel%29` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/black-company.json`, create `.scratch/black-company/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~86 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **5 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `black-company` | `land` | `orig` | **P2 (thin)** | `158,825 B` | `74,602 B` | `135,825 B` | `1.000` | 9 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `black-company-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `79,018 B` | `40,861 B` | `55,608 B` | `1.000` | 5 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: goodreads.com/book/show/ |
| `black-company-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `95,705 B` | `53,907 B` | `68,539 B` | `1.000` | 10 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `black-company-flow` | `diagram:flow` | `orig` | **P2 (thin)** | `29,017 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `black-company` — The North & The South · Khatovar to the Glittering Plain (P2, `land`)

- **Directory:** `data/black-company/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The ten classic volumes from 1984 to 2000 follow a Company with several annalists. Coordinates and calendar labels are reconstructions. Dejagore, Stormgard and Jaicur are one city. The Plain links different worlds through the gates. Hsien lies in the Land of Unknown Shadows. The separate Voroshk world is called Khatova…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `158,825 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `146` | `>= 8` | ok | PASS |
| `stops` | `634` | `>= 40` | ok | PASS |
| `passages` | `90` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `37` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `9` (8 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `9` | `0` | **remove 9 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 38 (18 major) · estimates: 6 · regions: 12 · titles: 18 · details: 21 · rivers: 12, hills: 11, ridges: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `bc-01.json` | The Black Company | 16 | 103 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `bc-02.json` | Shadows Linger | 14 | 65 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `bc-03.json` | The White Rose | 16 | 60 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `bc-04.json` | The Silver Spike | 14 | 31 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `bc-05.json` | Shadow Games | 15 | 91 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `bc-06.json` | Dreams of Steel | 14 | 47 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `bc-07.json` | Bleak Seasons | 14 | 40 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `bc-08.json` | She Is the Darkness | 14 | 61 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `bc-09.json` | Water Sleeps | 13 | 67 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `bc-10.json` | Soldiers Live | 16 | 69 | 0 | 13 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `black-company` (13 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 1 of 16 in “The Black Company”: The Lady ; 2 of 16 in “The White Rose”: Raven, Bomanz ; 2 of 14 in “The Silver Spike”: Exile, Paddlefoot *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 6 places: “Aloe”, “Vest”, “Pearl”, “Onyx”, “Ruby”, “Topaz”
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “Water Sleeps”: 9 https://www.everand.com/book/1090979381/Lies-Weeping-Book-One-of-A-Pit
- **LOOK: Long note** (`4`): the note of “The Black Company” in “The White Rose” is 56 words ; the note of “Croaker” in “The White Rose” is 48 words ; the note of “The Black Company” in “Shadow Games” is 47 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 1 place: the limits of “Water Sleeps”
- **LOOK: Straight quotes** (`1`): 4 texts: “Travellers' Repose”, “The Dominator's Mound”, “Longshadow's Sanctum” and 1 more

**Visual Quality & Composition Standard for `black-company` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `black-company`:**
1. **Eradicate all 12 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/black-company.json`.
2. **Protect hard `p25` byte floor**: currently `158,825 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 10 volume(s) currently lacking visit callouts** (“The Black Company”, “Shadows Linger”, “The White Rose”, “The Silver Spike”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (13 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `black-company-flow` — The Black Company · Annals Attrition from Beryl to Taglios (P2, `diagram:flow`)

- **Directory:** `data/black-company-flow/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:flow`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow` (36,296 B)
- **Current Subtitle:** Who survives to keep the Annals?
- **Current Sheet Note:** Croaker carries the Annals south with a handful of veterans. At Dejagore, Lady and Murgen each take up the story while Soulcatcher holds Croaker captive. When all three lie frozen on the Glittering Plain, Sleepy writes from the Taglian underground.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,017 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `29,017 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:flow` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `strands` | Support | `3` | `>= 1` | PASS | Parallel participant or resource bands flowing across stages (minimum 1). |
| `counterThreads` | Support | `1` | `>= 1` | PASS | Opposing or intersecting narrative/enemy counter-flows crossing primary strands (minimum 1). |
| `artifacts` | Support | `2` | `>= 1` | PASS | Tracked physical objects, letters, weapons, or currencies moving through the flow (minimum 1). |
| `metricSeries.biomes` | Support | `3` | `>= 1` | PASS | Grounded environmental or quantitative band series aligned with stages (minimum 1). |
| `ledger.phases` | Support | `4` | `>= 1` | PASS | Phase summary ledger entries explaining attrition, turnings, or outcomes per stage (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 21, populated layers: 6/6.

**Current `tools/review.js` Findings on `black-company-flow` (3 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Darling, Silent, Case & Raven stay in the North” is 8 words ; “Croaker, Lady & Murgen frozen while Sleepy fights outside” is 8 words ; “Custody of the Annals (Croaker -> Lady -> Murgen -> Sleep…” is 9 words

**Visual Quality & Composition Standard for `black-company-flow` (`diagram:flow`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `black-company-flow`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/black-company.json`.
2. **Protect hard `p25` byte floor**: currently `29,017 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (3 total: Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `black-company-genealogy` — The Black Company · Kin & Annalists (P2, `genealogy`)

- **Directory:** `data/black-company-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Family ties run down the sheet. The Annals of the Black Company run across the middle, from one writer to the next. Port of Shadows tells an older story about the Senjaks that the books themselves doubt, so everything drawn from it is marked as disputed.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `79,018 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 4` | ok | PASS |
| `stops` | `40` | `>= 20` | ok | PASS |
| `sources` | `61` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `79,018 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** nodes: 59, unions: 14, houses: 7, edges: 34.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 8 | 40 | 0 | 22 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `black-company-genealogy` (17 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in the sources of “Lineages & Key Threads”: 5 https://www.blackgate.com/2018/08/14/fifteen-years-gone-water-sleeps-b, 13 https://b
- **LOOK: Long note** (`12`): the note of “The Howler” is 58 words ; the note of “The Dominator” is 50 words ; the note of “The Ten Who Were Taken” is 47 words *(+9 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`4`): “The Black Company to Shadow Games; Soldiers Live” is 8 words ; “a girl and a boy, left in Opal” is 8 words ; “adopts her; she keeps the Annals after him” is 8 words *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `black-company-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `black-company-genealogy`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/black-company.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `79,018 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (17 total: Source never cited, Long note, Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `black-company-timeline` — The Black Company · Timeline (P2, `timeline:braid`)

- **Directory:** `data/black-company-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Follow events in the world of the Annals rather than the order in which each chronicler records them. The Silver Spike and Shadow Games branch from The White Rose. Lady’s campaign and Murgen’s siege cover the same defeat at Dejagore.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `95,705 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `41` | `>= 28` | ok | PASS |
| `strands` | `8` | `>= 3` | ok | PASS |
| `links` | `10` | `>= 4` | ok | PASS |
| `routes / stops` | `43` routes / `137` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `36` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 41, strands: 8, links: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-black-company.json` | The Black Company | 6 | 17 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-shadows-linger.json` | Shadows Linger | 4 | 10 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-03-the-white-rose.json` | The White Rose | 5 | 17 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-04-the-silver-spike.json` | The Silver Spike | 4 | 8 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-05-shadow-games.json` | Shadow Games | 4 | 17 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-06-dreams-of-steel.json` | Dreams of Steel | 3 | 7 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-07-bleak-seasons.json` | Bleak Seasons | 2 | 8 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-08-she-is-the-darkness.json` | She Is the Darkness | 5 | 19 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-09-water-sleeps.json` | Water Sleeps | 6 | 17 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-10-soldiers-live.json` | Soldiers Live | 4 | 17 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `black-company-timeline` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`4`): 4 entries in geography.sources: 0 https://blackcompany.fandom.com/wiki/Timeline, 1 https://en.wikipedia.org/wiki/The_Black_Company, 2 https: ; 2 entries in the sources of “The Black Company”: 1 https://www.blackgate.com/2018/06/19/on-to-khatovar-shadow-games-by-gl, 2 https://blackco ; 2 entries in the sources of “Shadow Games”: 0 https://www.blackgate.com/2018/05/15/the-black-company-by-glen-cook/, 2 https://blackcompany.f *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`3`): the note of “Croaker” in “Shadow Games” is 46 words ; the note of “The Lady” in “Shadow Games” is 46 words ; the note of “Murgen” in “Shadow Games” is 46 words

**Visual Quality & Composition Standard for `black-company-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `black-company-timeline`:**
1. **Eradicate all 20 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/black-company.json`.
2. **Protect hard `p25` byte floor**: currently `95,705 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 10 volume(s) currently lacking visit callouts** (“The Black Company”, “Shadows Linger”, “The White Rose”, “The Silver Spike”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/black-company.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/black-company.json` **COMPLETELY REPLACES** the work's object in `data/plates/annals.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `dreams-of-steel` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 4 sources, 3 places, 0 routes, 8 links.
- **Current `focus`:** Lady learns to command by turning strangers into allies. At the Main, the two people who know each other best must communicate at a distance.
- **Current `limit`:** Lady’s opening is available in preview. The river sequence draws on later episode summaries. The enchanted encounter east of Stormgard supplies no general rule for animal behaviour.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Dreams_of_Steel`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `shadow-games` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 3 sources, 6 places, 0 routes, 6 links.
- **Current `focus`:** The Company can follow its own past south without keeping the same membership. At Gea-Xle a local account of descent becomes an offer of service.
- **Current `limit`:** The Nar’s origin comes through a later recollection by Murgen. The river encounter cannot define a species range and the rout leaves the survivors with incomplete news.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Shadow_Games_%28novel%29`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `shadows-linger` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 2 sources, 3 places, 0 routes, 6 links.
- **Current `focus`:** The castle has more than one supply line. A death at the Iron Lily starts a trade, while a sortie allows its inhabitants to collect casualties directly.
- **Current `limit`:** The wagon and sortie survive in excerpts reproduced by a reviewer. The flight and two deaths depend on accounts of the later chapters.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Shadows_Linger`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-black-company` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 4 sources, 3 places, 0 routes, 8 links.
- **Current `focus`:** The Annalist makes a record of omens in Beryl. At Charm he helps create a gap in the record by assisting two people who need to disappear.
- **Current `limit`:** The opening excerpt covers Beryl. Accounts of the departure identify helpers and supplies without giving the fugitives’ destination.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Black_Company_%28novel%29`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-white-rose` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 3 sources, 3 places, 0 routes, 8 links.
- **Current `focus`:** Two acts of interpretation keep the rebels alive. They read signs on the Plain, then read a history sent under an assumed name.
- **Current `limit`:** The account of the Plain records a moving perch. It cannot establish what the windwhale gains from the association. The sequence at the Barrowland follows the synopsis.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_White_Rose_%28Cook_novel%29`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/black-company patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/annals.json`, `data/plates/annals.json`, `docs/readings/annals.md`, and every existing file in `data/black-company/`, `data/black-company-genealogy/`, `data/black-company-timeline/`, `data/black-company-flow/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/black-company/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/black-company/`, `data/black-company-flow/`, `data/black-company-genealogy/`, `data/black-company-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/black-company.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/black-company.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: black-company (land)
/usr/bin/python3 tools/preview.py --spec data/black-company/map.json --out .scratch/black-company/full
/usr/bin/python3 tools/preview.py --spec data/black-company/map.json --crop 0,0,700,480 --out .scratch/black-company/nw
/usr/bin/python3 tools/preview.py --spec data/black-company/map.json --crop 700,0,700,480 --out .scratch/black-company/ne
/usr/bin/python3 tools/preview.py --spec data/black-company/map.json --crop 0,480,700,480 --out .scratch/black-company/sw
/usr/bin/python3 tools/preview.py --spec data/black-company/map.json --crop 700,480,700,480 --out .scratch/black-company/se
/usr/bin/python3 tools/preview.py black-company --reader --out .scratch/black-company/reader
# Sheet: black-company-flow (diagram:flow)
/usr/bin/python3 tools/preview.py --spec data/black-company-flow/map.json --out .scratch/black-company-flow/full
/usr/bin/python3 tools/preview.py --spec data/black-company-flow/map.json --crop 0,0,700,480 --out .scratch/black-company-flow/nw
/usr/bin/python3 tools/preview.py --spec data/black-company-flow/map.json --crop 700,0,700,480 --out .scratch/black-company-flow/ne
/usr/bin/python3 tools/preview.py --spec data/black-company-flow/map.json --crop 0,480,700,480 --out .scratch/black-company-flow/sw
/usr/bin/python3 tools/preview.py --spec data/black-company-flow/map.json --crop 700,480,700,480 --out .scratch/black-company-flow/se
/usr/bin/python3 tools/preview.py black-company-flow --reader --out .scratch/black-company-flow/reader
# Sheet: black-company-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/black-company-genealogy/map.json --out .scratch/black-company-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/black-company-genealogy/map.json --crop 0,0,700,480 --out .scratch/black-company-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/black-company-genealogy/map.json --crop 700,0,700,480 --out .scratch/black-company-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/black-company-genealogy/map.json --crop 0,480,700,480 --out .scratch/black-company-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/black-company-genealogy/map.json --crop 700,480,700,480 --out .scratch/black-company-genealogy/se
/usr/bin/python3 tools/preview.py black-company-genealogy --reader --out .scratch/black-company-genealogy/reader
# Sheet: black-company-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/black-company-timeline/map.json --out .scratch/black-company-timeline/full
/usr/bin/python3 tools/preview.py --spec data/black-company-timeline/map.json --crop 0,0,700,480 --out .scratch/black-company-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/black-company-timeline/map.json --crop 700,0,700,480 --out .scratch/black-company-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/black-company-timeline/map.json --crop 0,480,700,480 --out .scratch/black-company-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/black-company-timeline/map.json --crop 700,480,700,480 --out .scratch/black-company-timeline/se
/usr/bin/python3 tools/preview.py black-company-timeline --reader --out .scratch/black-company-timeline/reader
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
}' black-company black-company-genealogy black-company-timeline black-company-flow

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/black-company/map.json
/usr/bin/node tools/check.js --spec data/black-company-genealogy/map.json
/usr/bin/node tools/check.js --spec data/black-company-timeline/map.json
/usr/bin/node tools/check.js --spec data/black-company-flow/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/black-company/map.json --json
/usr/bin/node tools/review.js --spec data/black-company-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/black-company-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/black-company-flow/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/black-company.test.js

# 8. Validate patches/black-company.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/black-company.json","utf8"));
if(p.group!=="black-company")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/black-company.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/annals.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `black-company` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `black-company-flow` (`diagram:flow`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `black-company-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `black-company-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `dreams-of-steel`:** Complete replacement plate submitted in `patches/black-company.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `shadow-games`:** Complete replacement plate submitted in `patches/black-company.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `shadows-linger`:** Complete replacement plate submitted in `patches/black-company.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-black-company`:** Complete replacement plate submitted in `patches/black-company.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-white-rose`:** Complete replacement plate submitted in `patches/black-company.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/black-company/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/black-company.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/black-company.json` (NEVER `tools/kit/write.js` or shared register files).
