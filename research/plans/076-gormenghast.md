# Plan 076: Gormenghast (`gormenghast`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `076 / 146` |
| **Source Group** | `gormenghast` (Gormenghast) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.887`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**5 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **65 file occurrence(s)** across 32 unique sheet URL(s), 3 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/gormenghast.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/gormenghast.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/gormenghast/` | **P1 (thin)** | `geography.json` (111.0 KiB), `gh-01.json` (12.8 KiB), `gh-02.json` (13.2 KiB), `gh-03.json` (3.9 KiB), `land.json` (0.0 KiB), `levels.json` (9.1 KiB), `map.json` (0.5 KiB), `passages.json` (13.1 KiB), `places.json` (13.3 KiB) | `181,129 B` |
| `data/gormenghast-outer/` | **P1 (thin)** | `geography.json` (2.3 KiB), `land.json` (12.4 KiB), `map.json` (0.4 KiB), `out-01.json` (4.5 KiB), `out-02.json` (6.6 KiB), `out-03.json` (10.2 KiB), `passages.json` (7.7 KiB), `places.json` (10.7 KiB) | `56,113 B` |
| `data/gormenghast-genealogy/` | **P2 (thin)** | `geography.json` (41.6 KiB), `lineages.json` (3.9 KiB), `map.json` (0.4 KiB), `places.json` (0.7 KiB) | `47,673 B` |
| `data/gormenghast-timeline/` | **P1 (thin)** | `geography.json` (38.1 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-titus-groan.json` (2.9 KiB), `vol-02-gormenghast.json` (2.8 KiB), `vol-03-titus-alone.json` (1.8 KiB) | `47,545 B` |
| `data/gormenghast-matrix/` | **P2 (thin)** | `geography.json` (31.0 KiB), `map.json` (0.7 KiB) | `32,398 B` |

- **Group Focused Test(s):** `tests/gormenghast.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/gormenghast.json` (write `{"group":"gormenghast"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/gormenghast.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`gormenghast`** (`elevation`): preserve sheet ID `gormenghast`, book title(s) [“Titus Groan”, “Gormenghast”, “Titus Alone”], and every valid existing ID (41 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gormenghast-outer`** (`land`): preserve sheet ID `gormenghast-outer`, book title(s) [“Titus Groan”, “Gormenghast”, “Titus Alone”], and every valid existing ID (29 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gormenghast-genealogy`** (`genealogy`): preserve sheet ID `gormenghast-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (38 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gormenghast-timeline`** (`timeline:chronicle`): preserve sheet ID `gormenghast-timeline`, book title(s) [“Titus Groan”, “Gormenghast”, “Titus Alone”], and every valid existing ID (39 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gormenghast-matrix`** (`diagram:matrix`): preserve sheet ID `gormenghast-matrix`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `titus-groan` | Titus Groan | Mervyn Peake | Gormenghast | `direct` | `gormenghast` / Titus Groan | 10 / 10 | clean |
| 2 | `gormenghast` | Gormenghast | Mervyn Peake | British Gothic fantasy | `direct` | `gormenghast-outer` / Gormenghast | 10 / 10 | clean |
| 3 | `titus-alone` | Titus Alone | Mervyn Peake | Gormenghast | `direct` | `gormenghast` / Titus Alone | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `titus-groan` — *Titus Groan*
- **`work.field` (clean):** `Encounters and relationships` — Faded Page · Titus Groan, Flay Brings a Message and Gone · novel (<https://www.fadedpage.com/books/20240108/html.php>)

#### `gormenghast` — *Gormenghast*
- **`work.field` (clean):** `Encounters and relationships` — Faded Page · Mervyn Peake, Gormenghast · chapters 12 and 75 (<https://www.fadedpage.com/books/20241004/html.php>)

#### `titus-alone` — *Titus Alone*
- **`work.field` (clean):** `Encounters and relationships` — Mervyn Peake, Titus Alone · Ballantine text via Faded Page · chapters 12 and 61–62 (<https://www.fadedpage.com/books/20241005/html.php>)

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
| `research/chronology/scene-anchors.json` | 13.9 KiB | JSON keys: title, targets[9], summary, confidence, cases[9] |
| `research/chronology/scene-anchors.md` | 5.3 KiB | Nine local clocks hidden in opening scenes · The Wheel of Time · The Elric Saga · The Coldfire Trilogy · The Dying Earth · Earthsea · Between Two Fires · The Books of Babel |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/castle-cutaways.json` | 52.8 KiB | JSON keys: title, summary, confidence, targets[4], baseline, citations[10], sheets[2], selfCheck |
| `research/companions-v2/castle-cutaways.md` | 4.5 KiB | Who can get through? · Gormenghast · Minas Tirith and Moria · Drawing and interaction |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-conflicts.json` | 42.9 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[5], citations[5], plates[4] |
| `research/diagrams/plates-conflicts.md` | 5.8 KiB | Who gets to decide what a record proves? · A Clash of Kings · Who appoints the Hand? · Titus Groan · Who can interrupt the rite? · Gravity’s Rainbow · Two maps and the excluded middle · Earthsea · A name heard at the water |

**Additional linked research files (24, grouped by directory):**
- `research/genealogy/`: `new-households.json`, `new-households.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/studies-v2/`: `impossible.json`, `impossible.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `thresholds-oracles.json`, `thresholds-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Titus%20Groan%20Mervyn%20Peake` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 65 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `gormenghast` | data/gormenghast/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast` | data/gormenghast/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast` | data/gormenghast/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast` | data/gormenghast/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast` | data/gormenghast/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast` | data/gormenghast/gh-01.json (“Titus Groan”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast` | data/gormenghast/gh-01.json (“Titus Groan”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast` | data/gormenghast/gh-01.json (“Titus Groan”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Steerpike` |
| Sheet `gormenghast` | data/gormenghast/gh-01.json (“Titus Groan”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast` | data/gormenghast/gh-01.json (“Titus Groan”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast` | data/gormenghast/gh-02.json (“Gormenghast”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast` | data/gormenghast/gh-02.json (“Gormenghast”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast` | data/gormenghast/gh-02.json (“Gormenghast”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Steerpike` |
| Sheet `gormenghast` | data/gormenghast/gh-02.json (“Gormenghast”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast` | data/gormenghast/gh-02.json (“Gormenghast”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast` | data/gormenghast/gh-02.json (“Gormenghast”) -> sources[7] | `reddit.com` | `https://www.reddit.com/r/books/comments/dmzkrw/gormenghast_book_2_chapter_68_question_spoilers/` |
| Sheet `gormenghast` | data/gormenghast/gh-03.json (“Titus Alone”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast` | data/gormenghast/gh-03.json (“Titus Alone”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-01.json (“Titus Groan”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-01.json (“Titus Groan”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-01.json (“Titus Groan”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-01.json (“Titus Groan”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-02.json (“Gormenghast”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-02.json (“Gormenghast”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-02.json (“Gormenghast”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Steerpike` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-02.json (“Gormenghast”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-02.json (“Gormenghast”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-03.json (“Titus Alone”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-03.json (“Titus Alone”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast-outer` | data/gormenghast-outer/out-03.json (“Titus Alone”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/the-gormenghast-novels/summary/` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Steerpike` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/geography.json -> sources[22] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(TV_serial)` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Steerpike` |
| Sheet `gormenghast-genealogy` | data/gormenghast-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Steerpike` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/vol-01-titus-groan.json (“Titus Groan”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/vol-01-titus-groan.json (“Titus Groan”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/vol-02-gormenghast.json (“Gormenghast”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/vol-02-gormenghast.json (“Gormenghast”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan#Flay_versus_Swelter` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/vol-02-gormenghast.json (“Gormenghast”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Sheet `gormenghast-timeline` | data/gormenghast-timeline/vol-03-titus-alone.json (“Titus Alone”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Sheet `gormenghast-matrix` | data/gormenghast-matrix/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |
| Sheet `gormenghast-matrix` | data/gormenghast-matrix/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(series)` |
| Sheet `gormenghast-matrix` | data/gormenghast-matrix/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mervyn_Peake` |
| Plate `gormenghast` | data/plates/fantastic.json -> gormenghast.sources[2] (1-based #3; cited by #3 (Outside the walls: A foster sister), #4 (Storm: Lightning), #5 (Concealment: The cost of dependence), #6 (Investigation: Flay’s discovery), #8 (Flood · inference: An accusation), #9 (Pursuit: A last hiding place), #10 (Departure: A way out)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gormenghast_(novel)` |
| Plate `titus-alone` | data/plates/fantastic.json -> titus-alone.sources[0] (1-based #1; cited by #1 (Party: A sudden entrance), #2 (Trial: A guardian), #3 (After the trial: A temporary home), #4 (Separation: Under observation), #5 (Rescue: The Black Rose), #8 (Confrontation: Another grievance)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Alone` |
| Plate `titus-groan` | data/plates/fantastic.json -> titus-groan.sources[1] (1-based #2; cited by #2 (Birth: A messenger), #3 (The nurse: A household in mourning), #4 (The runaway: Confinement), #7 (Fire: An arranged rescue), #8 (Succession: An assistant), #9 (Earling: Another succession), #10 (Close: A distant witness)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Titus_Groan` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/gormenghast.json`, create `.scratch/gormenghast/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~120 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**5 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `gormenghast` | `elevation` | `orig` | **P1 (thin)** | `181,129 B` | `203,295 B` | `292,050 B` | `0.887` | 8 | 4 deficit(s): structures: 152 < 350; dirBytes: 181129 < historical p25 203295; … |
| `gormenghast-outer` | `land` | `orig` | **P1 (thin)** | `56,113 B` | `74,602 B` | `135,825 B` | `1.000` | 8 | 3 deficit(s): dirBytes: 56113 < historical p25 74602; weak_citation: en.wikipedia.org; … |
| `gormenghast-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `47,673 B` | `40,861 B` | `55,608 B` | `1.000` | 6 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `gormenghast-timeline` | `timeline:chronicle` | `orig` | **P1 (thin)** | `47,545 B` | `53,907 B` | `68,539 B` | `1.000` | 7 | 2 deficit(s): dirBytes: 47545 < historical p25 53907; weak_citation: en.wikipedia.org |
| `gormenghast-matrix` | `diagram:matrix` | `orig` | **P2 (thin)** | `32,398 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `gormenghast` — Gormenghast Castle (P1, `elevation`)

- **Directory:** `data/gormenghast/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.887` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Vertical architectural cutaway of Gormenghast Castle across Mervyn Peake’s trilogy (Titus Groan, Gormenghast, Titus Alone). Because Peake renders the labyrinthine stronghold through shifting Gothic perspective rather than measured floorplans, all vertical tiers and room alignments are schematic: ascending from the Groa…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `181,129 B` | **`203,295 B`** (p50: `292,050 B`) | **+22,166 B needed** | **FAIL** |
| `structures` | `152` | `>= 350` | **+198 needed** | **FAIL** |
| `routes` | `49` | `>= 6` | ok | PASS |
| `stops` | `234` | `>= 30` | ok | PASS |
| `passages` | `81` | `>= 15` | ok | PASS |
| `sources` | `7` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 152 < 350`
- `dirBytes: 181129 < historical p25 203295`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`

**Current Content Inventory:** places/settlements: 41 (23 major) · estimates: 6 · regions: 9 · titles: 10 · details: 18 · structures: 152, levels: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `gh-01.json` | Titus Groan | 21 | 101 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `gh-02.json` | Gormenghast | 22 | 114 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `gh-03.json` | Titus Alone | 6 | 19 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `gormenghast` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 21 in “Titus Groan”: Rottcodd
- **LOOK: Place no journey visits** (`1`): 3 places: “Tapestry Gallery”, “Cloister Bridge”, “Gable Parapets”
- **LOOK: Source never cited** (`3`): 1 entry in the sources of “Titus Groan”: 3 https://en.wikipedia.org/wiki/Mervyn_Peake ; 1 entry in the sources of “Gormenghast”: 3 https://en.wikipedia.org/wiki/Mervyn_Peake ; 1 entry in the sources of “Titus Alone”: 3 https://en.wikipedia.org/wiki/Mervyn_Peake
- **LOOK: Long caption** (`1`): “Hall of Bright Carvings, High Attics, Twins’ Gallery” is 8 words
- **LOOK: Long note** (`5`): the note of “Titus Groan” is 57 words ; the note of “Abiatha Swelter” in “Titus Groan” is 49 words ; the note of “The Bright Carvers” in “Titus Groan” is 61 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “canonical” in 1 place: the description of “All 14 castle tiers” ; “tapestry” in 1 place: “Tapestry Gallery”
- **LOOK: Straight quotes** (`1`): 24 texts: “Professors' Cloisters”, “Steerpike's High Lair”, “Swelter's Larder” and 21 more

**Visual Quality & Composition Standard for `gormenghast` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `gormenghast`:**
1. **Eradicate all 18 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gormenghast.json`.
2. **Deepen cutaway architectural geometry (+198 structures minimum, from 152 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
3. **Meet hard historical `p25` byte floor (+22,166 B minimum, from 181,129 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Titus Groan”, “Gormenghast”, “Titus Alone”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Source never cited, Long caption, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `gormenghast-outer` — Gormenghast & The Outer World (P1, `land`)

- **Directory:** `data/gormenghast-outer/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Schematic continental reconstruction linking the ancient, mist-bound Demesne of Gormenghast (Gormenghast Castle, Mud Dwellings of the Bright Carvers, Gormenghast Mountain, Gormenghast River and Floodplain, Twisted Woods, and Southern Moors) across the Great Desert and Borderlands into the surreal, industrialized Outer …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `56,113 B` | **`74,602 B`** (p50: `135,825 B`) | **+18,489 B needed** | **FAIL** |
| `routes` | `38` | `>= 8` | ok | PASS |
| `stops` | `165` | `>= 40` | ok | PASS |
| `passages` | `49` | `>= 18` | ok | PASS |
| `sources` | `7` | `>= 5` | ok | PASS |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `7` (2 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 56113 < historical p25 74602`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 29 (18 major) · estimates: 7 · regions: 8 · titles: 12 · details: 16 · rivers: 5, hills: 8, ridges: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `out-01.json` | Titus Groan | 8 | 28 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `out-02.json` | Gormenghast | 12 | 52 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `out-03.json` | Titus Alone | 18 | 85 | 0 | 8 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `gormenghast-outer` (11 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 1 of 8 in “Titus Groan”: Countess Gertrude ; 1 of 12 in “Gormenghast”: Fuchsia Groan ; 2 of 18 in “Titus Alone”: Countess Gertrude, Dr. Prunesquallor
- **LOOK: Place no journey visits** (`1`): 2 places: “Anchor's Inn”, “Sea-Caves”
- **LOOK: Source never cited** (`3`): 1 entry in the sources of “Titus Groan”: 2 https://en.wikipedia.org/wiki/Mervyn_Peake ; 1 entry in the sources of “Gormenghast”: 3 https://en.wikipedia.org/wiki/Mervyn_Peake ; 1 entry in the sources of “Titus Alone”: 3 https://en.wikipedia.org/wiki/Mervyn_Peake
- **LOOK: Long note** (`2`): the note of “Titus Groan” is 53 words ; the note of “Titus Groan” in “Titus Alone” is 54 words
- **LOOK: Jargon** (`1`): “witness” in 1 place: the time of “Crabcalf” in “Titus Alone”
- **LOOK: Straight quotes** (`1`): 16 texts: “Thing's Glade”, “Flay's Forest Caves”, “Flay's Moorland Caves” and 13 more

**Visual Quality & Composition Standard for `gormenghast-outer` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `gormenghast-outer`:**
1. **Eradicate all 17 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gormenghast.json`.
2. **Meet hard historical `p25` byte floor (+18,489 B minimum, from 56,113 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Titus Groan”, “Gormenghast”, “Titus Alone”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (11 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `gormenghast-timeline` — Gormenghast · Timeline (P1, `timeline:chronicle`)

- **Directory:** `data/gormenghast-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The first novel closes soon after Titus turns one. Gormenghast opens at seven and carries him into his late teens. The final journey follows the text of Titus Alone re-edited by Langdon Jones in 1970.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `47,545 B` | **`53,907 B`** (p50: `68,539 B`) | **+6,362 B needed** | **FAIL** |
| `events` | `39` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `8` | `>= 4` | ok | PASS |
| `routes / stops` | `15` routes / `94` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `9` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 47545 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 39, tracks: 4, links: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-titus-groan.json` | Titus Groan | 6 | 35 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-gormenghast.json` | Gormenghast | 6 | 32 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-titus-alone.json` | Titus Alone | 3 | 27 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `gormenghast-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 3 entries in geography.sources: 3 https://en.wikipedia.org/wiki/Gormenghast_(series), 4 https://en.wikipedia.org/wiki/Steerpike, 5 https://e ; 3 entries in the sources of “Gormenghast”: 0 https://en.wikipedia.org/wiki/Titus_Groan, 1 https://en.wikipedia.org/wiki/Titus_Groan#Flay_ver

**Visual Quality & Composition Standard for `gormenghast-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `gormenghast-timeline`:**
1. **Eradicate all 13 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gormenghast.json`.
2. **Meet hard historical `p25` byte floor (+6,362 B minimum, from 47,545 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Titus Groan”, “Gormenghast”, “Titus Alone”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `gormenghast-genealogy` — Gormenghast · The Groan Household & Castle Offices (P2, `genealogy`)

- **Directory:** `data/gormenghast-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `red-rising-genealogy` (87,712 B), `laxdaela-kin` (73,006 B)
- **Current Sheet Note:** The three novels. In Gormenghast few people belong to the ruling family, and most of them belong to a post. Double-headed marks show a post passing to the next holder. Where a post has only one holder here, no successor was found in the sources used. The last row follows Titus into the third novel, where he has compani…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `47,673 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `6` | `>= 4` | ok | PASS |
| `stops` | `38` | `>= 20` | ok | PASS |
| `sources` | `25` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `47,673 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 38, unions: 6, houses: 7, edges: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 6 | 38 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `gormenghast-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `gormenghast-genealogy`:**
1. **Eradicate all 11 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gormenghast.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `47,673 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 5 of 5: `gormenghast-matrix` — Gormenghast · Who Can Interrupt the Rite? (P2, `diagram:matrix`)

- **Directory:** `data/gormenghast-matrix/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:matrix`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Where Does the Script Give Way to a Person? Bright Carvings, Christening & Library Gathering
- **Current Sheet Note:** Synoptic ritual-authority matrix grounded in Mervyn Peake’s Titus Groan (1946): compares three distinct occasions — The Hall of the Bright Carvings (annual first June morning display, max three works chosen), Titus Is Christened (torn ritual page, Countess Gertrude’s lawn walk interruption before Sourdust’s solar cue a…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `32,398 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `32,398 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:matrix` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `3` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `columns` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Ordered textual/structural columns (episodes, chapters, books, acts) across the matrix. |
| `rows` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Distinct structural strands, motifs, characters, or concordance rows. |
| `cells.phase` | Support | `9` | `>= 1` | PASS | Phase-coded cell states marking structural alignment across rows and columns (minimum 1). |
| `cells.swatch` | Support | `9` | `>= 1` | PASS | Swatch-coded visual cells encoding secondary categorical properties (minimum 1). |
| `ribbons.tracks` | Support | `4` | `>= 1` | PASS | Horizontal continuity ribbons connecting recurring entities across matrix columns (minimum 1). |
| `motifs.lanes` | Support | `4` | `>= 1` | PASS | Synchronized motif recurrence lanes running beneath or across matrix columns (minimum 1). |
| `substrip.items` | Support | `7` | `>= 1` | PASS | Synchronized bottom substrip markers highlighting episode/chapter landmarks (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 8/8.

**Current `tools/review.js` Findings on `gormenghast-matrix` (7 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`5`): “Where Does the Script Give Way to a Person? Bright Carvin…” is 14 words ; “Expressly Annual · First June Morning (Max 3 Selected)” is 8 words ; “Four structural mechanisms comparing prescribed script ag…” is 13 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “archetype” in 1 place: the right of “Titus Groan — Who Can Interrupt the Rite?” ; “matrix” in 3 places: the sheet’s note, the kicker of “Gormenghast · Who Can Interrupt the Rite?”, the right of “Titus Groan — Who Can Inter

**Visual Quality & Composition Standard for `gormenghast-matrix` (`diagram:matrix`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `gormenghast-matrix`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gormenghast.json`.
2. **Protect hard `p25` byte floor**: currently `32,398 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/gormenghast.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/gormenghast.json` **COMPLETELY REPLACES** the work's object in `data/plates/fantastic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `gormenghast` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 4 sources, 4 places, 0 routes, 9 links.
- **Current `focus`:** The Thing and Fuchsia both count as Titus’s sisters, but for different reasons. The scrutiny that exposes a crime against his aunts cannot establish the cause of his sister’s fall.
- **Current `limit`:** The opening names the blood relatives. The foster link runs through a wet nurse. The sequence of Fuchsia’s fall follows the quoted scene in the Massey study, distinct from what her family believes.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Gormenghast_(novel)`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `titus-alone` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 3 sources, 6 places, 2 routes, 5 links.
- **Current `focus`:** Three tests of recognition lead from a stranger’s guardianship to a counterfeit household and finally to the sound that lets Titus turn away from home.
- **Current `limit`:** The plot account and critical study follow different textual histories. The quoted ending gives seven sounds without identifying the printing. The scientist’s final fate remains outside this sequence.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Titus_Alone`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `titus-groan` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 2 sources, 5 places, 2 routes, 11 links.
- **Current `focus`:** An isolated custodian frames the book. The birth reaches him as news, while Steerpike’s climb through the household takes place well away from the objects he guards.
- **Current `limit`:** The opening and attic sequence are available in the Canadian text. The synopsis supplies the later changes of office. Birth, succession to the earldom and employment in ritual have different chains of authority.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Titus_Groan`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/gormenghast patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/gormenghast/`, `data/gormenghast-outer/`, `data/gormenghast-genealogy/`, `data/gormenghast-timeline/`, `data/gormenghast-matrix/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/gormenghast/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/gormenghast/`, `data/gormenghast-outer/`, `data/gormenghast-timeline/`, `data/gormenghast-genealogy/`, `data/gormenghast-matrix/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/gormenghast.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/gormenghast.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: gormenghast (elevation)
/usr/bin/python3 tools/preview.py --spec data/gormenghast/map.json --out .scratch/gormenghast/full
/usr/bin/python3 tools/preview.py --spec data/gormenghast/map.json --crop 0,0,700,480 --out .scratch/gormenghast/nw
/usr/bin/python3 tools/preview.py --spec data/gormenghast/map.json --crop 700,0,700,480 --out .scratch/gormenghast/ne
/usr/bin/python3 tools/preview.py --spec data/gormenghast/map.json --crop 0,480,700,480 --out .scratch/gormenghast/sw
/usr/bin/python3 tools/preview.py --spec data/gormenghast/map.json --crop 700,480,700,480 --out .scratch/gormenghast/se
/usr/bin/python3 tools/preview.py gormenghast --reader --out .scratch/gormenghast/reader
# Sheet: gormenghast-outer (land)
/usr/bin/python3 tools/preview.py --spec data/gormenghast-outer/map.json --out .scratch/gormenghast-outer/full
/usr/bin/python3 tools/preview.py --spec data/gormenghast-outer/map.json --crop 0,0,700,480 --out .scratch/gormenghast-outer/nw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-outer/map.json --crop 700,0,700,480 --out .scratch/gormenghast-outer/ne
/usr/bin/python3 tools/preview.py --spec data/gormenghast-outer/map.json --crop 0,480,700,480 --out .scratch/gormenghast-outer/sw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-outer/map.json --crop 700,480,700,480 --out .scratch/gormenghast-outer/se
/usr/bin/python3 tools/preview.py gormenghast-outer --reader --out .scratch/gormenghast-outer/reader
# Sheet: gormenghast-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/gormenghast-timeline/map.json --out .scratch/gormenghast-timeline/full
/usr/bin/python3 tools/preview.py --spec data/gormenghast-timeline/map.json --crop 0,0,700,480 --out .scratch/gormenghast-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-timeline/map.json --crop 700,0,700,480 --out .scratch/gormenghast-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/gormenghast-timeline/map.json --crop 0,480,700,480 --out .scratch/gormenghast-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-timeline/map.json --crop 700,480,700,480 --out .scratch/gormenghast-timeline/se
/usr/bin/python3 tools/preview.py gormenghast-timeline --reader --out .scratch/gormenghast-timeline/reader
# Sheet: gormenghast-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/gormenghast-genealogy/map.json --out .scratch/gormenghast-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/gormenghast-genealogy/map.json --crop 0,0,700,480 --out .scratch/gormenghast-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-genealogy/map.json --crop 700,0,700,480 --out .scratch/gormenghast-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/gormenghast-genealogy/map.json --crop 0,480,700,480 --out .scratch/gormenghast-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-genealogy/map.json --crop 700,480,700,480 --out .scratch/gormenghast-genealogy/se
/usr/bin/python3 tools/preview.py gormenghast-genealogy --reader --out .scratch/gormenghast-genealogy/reader
# Sheet: gormenghast-matrix (diagram:matrix)
/usr/bin/python3 tools/preview.py --spec data/gormenghast-matrix/map.json --out .scratch/gormenghast-matrix/full
/usr/bin/python3 tools/preview.py --spec data/gormenghast-matrix/map.json --crop 0,0,700,480 --out .scratch/gormenghast-matrix/nw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-matrix/map.json --crop 700,0,700,480 --out .scratch/gormenghast-matrix/ne
/usr/bin/python3 tools/preview.py --spec data/gormenghast-matrix/map.json --crop 0,480,700,480 --out .scratch/gormenghast-matrix/sw
/usr/bin/python3 tools/preview.py --spec data/gormenghast-matrix/map.json --crop 700,480,700,480 --out .scratch/gormenghast-matrix/se
/usr/bin/python3 tools/preview.py gormenghast-matrix --reader --out .scratch/gormenghast-matrix/reader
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
}' gormenghast gormenghast-outer gormenghast-genealogy gormenghast-timeline gormenghast-matrix

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/gormenghast/map.json
/usr/bin/node tools/check.js --spec data/gormenghast-outer/map.json
/usr/bin/node tools/check.js --spec data/gormenghast-genealogy/map.json
/usr/bin/node tools/check.js --spec data/gormenghast-timeline/map.json
/usr/bin/node tools/check.js --spec data/gormenghast-matrix/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/gormenghast/map.json --json
/usr/bin/node tools/review.js --spec data/gormenghast-outer/map.json --json
/usr/bin/node tools/review.js --spec data/gormenghast-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/gormenghast-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/gormenghast-matrix/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/gormenghast.test.js

# 8. Validate patches/gormenghast.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/gormenghast.json","utf8"));
if(p.group!=="gormenghast")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/gormenghast.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `gormenghast` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gormenghast-outer` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gormenghast-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gormenghast-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gormenghast-matrix` (`diagram:matrix`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `gormenghast`:** Complete replacement plate submitted in `patches/gormenghast.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `titus-alone`:** Complete replacement plate submitted in `patches/gormenghast.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `titus-groan`:** Complete replacement plate submitted in `patches/gormenghast.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/gormenghast/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/gormenghast.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/gormenghast.json` (NEVER `tools/kit/write.js` or shared register files).
