# Plan 030: The Green Bone Saga (`green-bone`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `030 / 146` |
| **Source Group** | `green-bone` (The Green Bone Saga) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.920`) |
| **Subject / Category** | `epic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**5 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/epic.json`) |
| **Blocked Citations to Eradicate** | **65 file occurrence(s)** across 49 unique sheet URL(s), 3 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/green-bone.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/epic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/green-bone.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/green-bone-janloon/` | **P1 (thin)** | `geography.json` (2.6 KiB), `jan-01.json` (8.2 KiB), `jan-02.json` (6.6 KiB), `jan-03.json` (8.6 KiB), `land.json` (62.1 KiB), `map.json` (0.4 KiB), `passages.json` (3.3 KiB), `places.json` (8.9 KiB) | `103,088 B` |
| `data/green-bone/` | **P0 (stub)** | `gb-01.json` (4.5 KiB), `gb-02.json` (7.7 KiB), `gb-03.json` (7.3 KiB), `geography.json` (2.4 KiB), `land.json` (8.9 KiB), `map.json` (0.4 KiB), `passages.json` (1.9 KiB), `places.json` (5.9 KiB) | `39,853 B` |
| `data/green-bone-genealogy/` | **P0 (stub)** | `geography.json` (31.1 KiB), `lineages.json` (3.8 KiB), `map.json` (0.3 KiB), `places.json` (0.3 KiB) | `36,421 B` |
| `data/green-bone-timeline/` | **P2 (thin)** | `geography.json` (54.5 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-jade-city.json` (3.1 KiB), `vol-02-jade-war.json` (3.4 KiB), `vol-03-jade-legacy.json` (3.1 KiB) | `66,427 B` |
| `data/green-bone-ledger/` | **P0 (stub)** | `geography.json` (13.1 KiB), `map.json` (0.5 KiB) | `13,949 B` |

- **Group Focused Test(s):** `tests/green-bone.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/green-bone.json` (write `{"group":"green-bone"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/epic.json`, `data/works/epic.json`, `docs/readings/epic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/green-bone.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`green-bone-janloon`** (`land`): preserve sheet ID `green-bone-janloon`, book title(s) [“Jade City”, “Jade War”, “Jade Legacy”], and every valid existing ID (23 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`green-bone`** (`land`): preserve sheet ID `green-bone`, book title(s) [“Jade City”, “Jade War”, “Jade Legacy”], and every valid existing ID (17 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`green-bone-genealogy`** (`genealogy`): preserve sheet ID `green-bone-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (24 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`green-bone-timeline`** (`timeline:braid`): preserve sheet ID `green-bone-timeline`, book title(s) [“Jade City”, “Jade War”, “Jade Legacy”], and every valid existing ID (45 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`green-bone-ledger`** (`diagram:ledger`): preserve sheet ID `green-bone-ledger`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `epic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `jade-city` | Jade City | Fonda Lee | The Green Bone Saga | `direct` | `green-bone-janloon` / Jade City | 12 / 12 | clean |
| 2 | `jade-war` | Jade War | Fonda Lee | The Green Bone Saga | `direct` | `green-bone-janloon` / Jade War | 13 / 13 | clean |
| 3 | `jade-legacy` | Jade Legacy | Fonda Lee | The Green Bone Saga | `direct` | `green-bone` / Jade Legacy | 13 / 13 | **BLOCKED — MUST REPLACE** |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `jade-city` — *Jade City*
- **`work.field` (clean):** `Kinds and names` — The Book Smugglers · Fonda Lee’s Jade City excerpt, chapter 6 (<https://www.thebooksmugglers.com/2017/09/excerpt-jade-city-fonda-lee.html>)

#### `jade-war` — *Jade War*
- **`work.field` (clean):** `Another question` — BingeBooks · Jade War opening excerpt, Heaven Awaiting Cemetery (<https://bingebooks.com/book/jade-war>)

#### `jade-legacy` — *Jade Legacy*
- **BLOCKED `work.field` (MUST FIX via `patches/green-bone.json`):** Category `Another question` currently cites `SuperSummary · Jade Legacy, chapter summaries 53–59` (https://www.supersummary.com/jade-legacy/chapters-51-63-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Another question`, and write the matching one-line `docs/readings/epic.md` prose update in `.scratch/report.md`.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **44 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-other-fantasy.json` | 15.9 KiB | JSON keys: title, targets[8], summary, confidence, scope, evidenceKey{4}, sources[12], citations[12], claims[14], readingComparisons[6] |
| `research/chronology/order-other-fantasy.md` | 10.0 KiB | Six tests for dates, memory and office · Highest-value changes · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/green-bone-genealogy.json` | 36.0 KiB | JSON keys: id, proposedId, livePath, baseline, title, summary, confidence, targets[3], citations[11], nodes[51] |
| `research/companions-v2/green-bone-genealogy.md` | 3.3 KiB | Green Bone Saga / The two councils and their heirs |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-office.json` | 40.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[7], citations[7], plates[4] |
| `research/diagrams-v2/plates-office.md` | 9.8 KiB | Who keeps the record, and who inherits the office? · Elderlings · A memory with several possible authors · Black Company · A gap in the Annals · Green Bone · The offices of No Peak · Empire of Salt · Two kinds of estimate in Darien · Testing the projection · Editions and supporting sources |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (26, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `thresholds-oracles.json`, `thresholds-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Jade%20City%20Fonda%20Lee` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 65 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-01.json (“Jade City”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/jade-city/chapter-47-epilogue-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-01.json (“Jade City”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/jade-city/summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-01.json (“Jade City”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-02.json (“Jade War”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-02.json (“Jade War”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapters-26-37-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-02.json (“Jade War”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapters-14-25-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-03.json (“Jade Legacy”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapter-43-interlude-3-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-03.json (“Jade Legacy”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-03.json (“Jade Legacy”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-03.json (“Jade Legacy”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapter-15-interlude-2-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-03.json (“Jade Legacy”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-30-42-summary/` |
| Sheet `green-bone-janloon` | data/green-bone-janloon/jan-03.json (“Jade Legacy”) -> sources[10] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone` | data/green-bone/gb-01.json (“Jade City”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/jade-city/summary/` |
| Sheet `green-bone` | data/green-bone/gb-01.json (“Jade City”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone` | data/green-bone/gb-01.json (“Jade City”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/jade-city/chapter-47-epilogue-summary/` |
| Sheet `green-bone` | data/green-bone/gb-01.json (“Jade City”) -> sources[9] | `supersummary.com` | `https://www.supersummary.com/jade-city/chapters-27-36-summary/` |
| Sheet `green-bone` | data/green-bone/gb-02.json (“Jade War”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone` | data/green-bone/gb-02.json (“Jade War”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapters-14-25-summary/` |
| Sheet `green-bone` | data/green-bone/gb-03.json (“Jade Legacy”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-30-42-summary/` |
| Sheet `green-bone` | data/green-bone/gb-03.json (“Jade Legacy”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |
| Sheet `green-bone` | data/green-bone/gb-03.json (“Jade Legacy”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Sheet `green-bone` | data/green-bone/gb-03.json (“Jade Legacy”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapter-43-interlude-3-summary/` |
| Sheet `green-bone` | data/green-bone/gb-03.json (“Jade Legacy”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapter-15-interlude-2-summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Green_Bone_Saga` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_War` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Legacy` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapters-14-25-summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[18] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[21] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[24] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-30-42-summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/geography.json -> sources[25] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[9] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[11] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-30-42-summary/` |
| Sheet `green-bone-genealogy` | data/green-bone-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[13] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapters-14-25-summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_War` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Legacy` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fonda_Lee` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[13] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[14] | `supersummary.com` | `https://www.supersummary.com/jade-city/chapters-27-36-summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[15] | `supersummary.com` | `https://www.supersummary.com/jade-city/chapter-47-epilogue-summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapters-14-25-summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[18] | `supersummary.com` | `https://www.supersummary.com/jade-war/chapter-52-epilogue-summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/geography.json -> sources[19] | `supersummary.com` | `https://www.supersummary.com/jade-city/important-quotes/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-01-jade-city.json (“Jade City”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-01-jade-city.json (“Jade City”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-02-jade-war.json (“Jade War”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-02-jade-war.json (“Jade War”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-02-jade-war.json (“Jade War”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_War` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-03-jade-legacy.json (“Jade Legacy”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Sheet `green-bone-timeline` | data/green-bone-timeline/vol-03-jade-legacy.json (“Jade Legacy”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |
| Sheet `green-bone-ledger` | data/green-bone-ledger/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_City_(novel)` |
| Sheet `green-bone-ledger` | data/green-bone-ledger/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_War` |
| Sheet `green-bone-ledger` | data/green-bone-ledger/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Legacy` |
| Sheet `green-bone-ledger` | data/green-bone-ledger/geography.json -> sources[7] | `supersummary.com` | `https://www.supersummary.com/jade-city/summary/` |
| Sheet `green-bone-ledger` | data/green-bone-ledger/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |
| Plate `jade-city` | data/plates/epic.json -> jade-city.sources[0] (1-based #1; cited by #2 (The Pillar: A lenient decision), #3 (Homecoming: A life outside the clan), #4 (Boat Day: A rival’s offer), #5 (The records: A discrepancy in production), #6 (Retaliation: A burden worn in public), #7 (The pier: A death misread), #8 (The succession: A brother and sister take office), #9 (The negotiations: A proposal refused), #10 (New Year: A death of consequence), #11 (Graduation: A refusal in public), #12 (Closing movement: The grave disturbed)) | `supersummary.com` | `https://www.supersummary.com/jade-city/summary/` |
| Plate `jade-legacy` | data/plates/epic.json -> jade-legacy.sources[0] (1-based #1; cited by #1 (Opening years: Power after the street war), #2 (The household: A change of assignment), #3 (Medicine abroad: A second campaign), #4 (The defection: A trap for the Weather Man), #5 (The bombing: A council destroyed), #6 (The aftermath: An enemy saved), #10 (The Euman Deal: An independent supply), #11 (Countermoves: Evidence from prison), #12 (The settlement: An ambush at peace talks), #13 (Closing years: Two younger Pillars)) | `supersummary.com` | `https://www.supersummary.com/jade-legacy/summary/` |
| Plate `jade-war` | data/plates/epic.json -> jade-war.sources[0] (1-based #1; cited by #1 (Opening: The grave robbery), #2 (Funeral: An uneasy encounter), #4 (The offer: A partnership rejected), #8 (The grudge hall: A local tradition), #9 (Heroes Day: A challenge in public), #10 (The Vens: A succession plan destroyed), #11 (The interview: A cancellation ignored), #12 (The rescue: A different use of jade), #13 (Return: A place in the family)) | `supersummary.com` | `https://www.supersummary.com/jade-war/summary/` |
| Work `jade-legacy` field | data/works/epic.json -> jade-legacy.field (“Another question”) | `supersummary.com` | `https://www.supersummary.com/jade-legacy/chapters-51-63-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/green-bone.json`, create `.scratch/green-bone/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~154 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**5 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `green-bone-janloon` | `land` (survey) | `orig` | **P1 (thin)** | `103,088 B` | `74,602 B` | `135,825 B` | `0.900` | 11 | 3 deficit(s): passages: 18 < 30; weak_citation: en.wikipedia.org; … |
| `green-bone` | `land` | `orig` | **P0 (stub)** | `39,853 B` | `74,602 B` | `135,825 B` | `0.920` | 11 | 5 deficit(s): passages: 13 < 18; coastVertices: 4 < 5; … |
| `green-bone-genealogy` | `genealogy` | `orig` | **P0 (stub)** | `36,421 B` | `40,861 B` | `55,608 B` | `1.000` | 9 | 3 deficit(s): dirBytes: 36421 < historical p25 40861; weak_citation: en.wikipedia.org; … |
| `green-bone-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `66,427 B` | `53,907 B` | `68,539 B` | `1.000` | 13 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `green-bone-ledger` | `diagram:ledger` | `orig` | **P0 (stub)** | `13,949 B` | `23,148 B` | `29,005 B` | `0.947` | 5 | 4 deficit(s): dirBytes: 13949 < 20480; dirBytes: 13949 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `green-bone` — Kekon & The Global Theater (P0, `land`)

- **Directory:** `data/green-bone/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.920` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** This sketch centers Kekon on the Amaric Ocean, joining the left and right edges of the Jade War world map. Kekon and its neighbors are enlarged. Only part of Spenius and Orius is shown. Positions inside countries, boundaries, distances and connecting lines are estimates. A country stop indicates a region when the scene…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `39,853 B` | **`74,602 B`** (p50: `135,825 B`) | **+34,749 B needed** | **FAIL** |
| `routes` | `43` | `>= 8` | ok | PASS |
| `stops` | `115` | `>= 40` | ok | PASS |
| `passages` | `13` | `>= 18` | **+5 needed** | **FAIL** |
| `sources` | `5` | `>= 5` | ok | PASS |
| `relief` | `9` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (11 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `passages: 13 < 18`
- `coastVertices: 4 < 5`
- `dirBytes: 39853 < historical p25 74602`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 17 (7 major) · estimates: 3 · regions: 8 · titles: 13 · details: 3 · rivers: 4, hills: 0, ridges: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `gb-01.json` | Jade City | 10 | 17 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `gb-02.json` | Jade War | 18 | 43 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `gb-03.json` | Jade Legacy | 15 | 55 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `green-bone` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 6 of 10 in “Jade City”: Kaul Hiloshudon (Hilo), Kaul Lan, Kaul Sen, Emery Anden, Ayt Mada, Gont Asch ; 8 of 18 in “Jade War”: Kaul Shaelinsan (Shae), Haru Eynishun, Bero, Ayt Mada, Woon Papidonwa, Maik Kehn, Dauk Losunyin, Dauk Corujon (Cory) ; 6 of 15 in “Jade Legacy”: Kaul Ru, Kaul Niko, Ayt Mada, Maik Tar, Bero, Ayt Atosho (Koben Ato)
- **LOOK: Place no journey visits** (`1`): 5 places: “Pula”, “Marenia”, “Gosha Island”, “Windton”, “Tun”
- **LOOK: Jargon** (`1`): “audit” in 1 place: the note of “Kaul Shaelinsan (Shae)” in “Jade City”

**Visual Quality & Composition Standard for `green-bone` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `green-bone`:**
1. **Eradicate all 11 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/green-bone.json`.
2. **Author routed `passages` (+5 minimum, from 13 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
4. **Meet hard historical `p25` byte floor (+34,749 B minimum, from 39,853 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Jade City”, “Jade War”, “Jade Legacy”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `green-bone-ledger` — The Green Bone Saga · Jade Allocation, Tribute & Blood-Debt Ledger (P0, `diagram:ledger`)

- **Directory:** `data/green-bone-ledger/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.947` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:ledger`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Bero and Mudt steal Lan’s burial jade
- **Current Sheet Note:** Lan wins jade in a duel. Sixteen months after his burial, Bero and Mudt rob his grave. Other claims go unfulfilled. Anden refuses jade at graduation and later petitions for its medical use. The Mountain’s bid to buy Anorco falls through.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `13,949 B` | **`23,148 B`** (p50: `29,005 B`) | **+9,199 B needed** | **FAIL** |
| `dirBytes` (structural) | `13,949 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +6,531 B | **FAIL** |
| `sources` | `10` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:ledger` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `accounts` | Support | `5` | `>= 1` | PASS | Distinct holders, estates, institutions, or custodial accounts tracked in the ledger (minimum 1). |
| `entries` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Verified transfer, debt, valuation, or consequence rows — never inventing fake totals. |
| `anchors` | Support | `4` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `notes` | Support | `4` | `>= 1` | PASS | Editorial caveats separating verified transfers from unverified valuations or missing balances (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 13949 < 20480`
- `dirBytes: 13949 < historical p25 23148`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** top-level spec keys: 9, populated layers: 4/4.

**Visual Quality & Composition Standard for `green-bone-ledger` (`diagram:ledger`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `green-bone-ledger`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/green-bone.json`.
2. **Meet hard historical `p25` byte floor (+9,199 B minimum, from 13,949 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 5: `green-bone-genealogy` — The Green Bone Saga · Genealogy (P0, `genealogy`)

- **Directory:** `data/green-bone-genealogy/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Lee’s cast lists give full names alongside the short names used at home. They distinguish the children born to the Kaul family from the two grandsons brought into it by adoption. The Mountain’s succession runs through the adopted children of Ayt Yu.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `36,421 B` | **`40,861 B`** (p50: `55,608 B`) | **+4,440 B needed** | **FAIL** |
| `routes` | `5` | `>= 4` | ok | PASS |
| `stops` | `23` | `>= 20` | ok | PASS |
| `sources` | `26` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `36,421 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `9` | `0` | **remove 9 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 36421 < historical p25 40861`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 24, unions: 5, houses: 4, edges: 12.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 5 | 23 | 0 | 19 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `green-bone-genealogy` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/The_Green_Bone_Saga, 2 https://en.wikipedia.org/wiki/Jade_War, 3 https://en.
- **LOOK: Long caption** (`1`): “No Peak · Clan Kaul & Clan Maik (4 Generations)” is 8 words

**Visual Quality & Composition Standard for `green-bone-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `green-bone-genealogy`:**
1. **Eradicate all 14 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/green-bone.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Meet hard historical `p25` byte floor (+4,440 B minimum, from 36,421 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `green-bone-janloon` — Janloon (P1, `land`, survey)

- **Directory:** `data/green-bone-janloon/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.900` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The city is drawn with north at the top. On Tim Paul’s published street map north points right. The harbor lies east, the academy west, the Kaul estate north and the Ayt estate south. The stream feeds the reservoir west of Palace Hill. The slopes of Palace Hill and High Ground are schematic, as are the ward outlines. R…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `103,088 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `48` | `>= 8` | ok | PASS |
| `stops` | `147` | `>= 60` | ok | PASS |
| `passages` | `18` | `>= 30` | **+12 needed** | **FAIL** |
| `sources` | `5` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `passages: 18 < 30`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 23 (12 major) · estimates: 18 · regions: 9 · titles: 6 · details: 14 · rivers: 1, hills: 3, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `jan-01.json` | Jade City | 18 | 53 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `jan-02.json` | Jade War | 14 | 34 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `jan-03.json` | Jade Legacy | 16 | 60 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `green-bone-janloon` (3 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 6 of 18 in “Jade City”: Kaul Sen, Ayt Mada, Woon Papidonwa, Mr. Une, Lott Jinrhu, Mudt Jindonon ; 3 of 14 in “Jade War”: Mudt Kalonun, Woon Papidonwa, Kaul Ru
- **LOOK: Place no journey visits** (`1`): 9 places: “Financial District”, “Janloon General Hospital”, “Monument District”, “Sogen”, “Green Plain”, “Summer Harbor”, “Crossyards”, “Che

**Visual Quality & Composition Standard for `green-bone-janloon` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `green-bone-janloon`:**
1. **Eradicate all 12 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/green-bone.json`.
2. **Author routed `passages` (+12 minimum, from 18 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Protect hard `p25` byte floor**: currently `103,088 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Jade City”, “Jade War”, “Jade Legacy”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Journey with one stop, Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `green-bone-timeline` — The Green Bone Saga · Timeline (P2, `timeline:braid`)

- **Directory:** `data/green-bone-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Lee describes a saga spanning more than twenty-five years. The first book closes at Lan’s grave. The next opens on the eve of Sen’s funeral, sixteen months after Lan’s burial.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `66,427 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `45` | `>= 28` | ok | PASS |
| `strands` | `6` | `>= 3` | ok | PASS |
| `links` | `8` | `>= 4` | ok | PASS |
| `routes / stops` | `21` routes / `108` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `20` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `13` | `0` | **remove 13 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 45, strands: 6, links: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-jade-city.json` | Jade City | 7 | 35 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-02-jade-war.json` | Jade War | 7 | 38 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-03-jade-legacy.json` | Jade Legacy | 7 | 35 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `green-bone-timeline` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 4 entries in geography.sources: 2 https://en.wikipedia.org/wiki/Jade_Legacy, 3 https://greenbonesaga.fandom.com/wiki/Many_Nations_War, 4 htt ; 2 entries in the sources of “Jade City”: 0 https://en.wikipedia.org/wiki/Jade_City, 3 https://www.fondalee.com/wp-content/uploads/2019/07/Li ; 1 entry in the sources of “Jade War”: 0 https://en.wikipedia.org/wiki/Jade_City

**Visual Quality & Composition Standard for `green-bone-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `green-bone-timeline`:**
1. **Eradicate all 19 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/green-bone.json`.
2. **Protect hard `p25` byte floor**: currently `66,427 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Jade City”, “Jade War”, “Jade Legacy”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (3 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/green-bone.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/green-bone.json` **COMPLETELY REPLACES** the work's object in `data/plates/epic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `jade-city` (`data/plates/epic.json`)
- **Current metrics:** 12 events, 3 sources, 7 places, 2 routes, 12 links.
- **Current `focus`:** Follow the jade that changes hands without an authorised succession. Lan wears more than he can manage, Anden’s intervention saves Hilo, and the jade buried with a Pillar attracts a thief.
- **Current `limit`:** Fonda Lee’s cast list records the initial offices. The sequence distinguishes what happens at the pier from what Hilo and Shae believe happened there. Later changes of office follow the narrative guide.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/jade-city/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `jade-legacy` (`data/plates/epic.json`)
- **Current metrics:** 13 events, 3 sources, 9 places, 5 routes, 17 links.
- **Current `focus`:** Niko inherits twice. He enters Hilo and Wen’s household as Lan’s son and later returns from outside the clan to succeed Hilo. Follow that succession beside the rival claim of Ayt Mada’s nephew.
- **Current `limit`:** The book spans decades. Roles in the opening cast list are kept separate from later appointments. The two names Ayt Atosho and Koben Ato refer to the same nephew.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/jade-legacy/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `jade-war` (`data/plates/epic.json`)
- **Current metrics:** 13 events, 3 sources, 6 places, 7 routes, 12 links.
- **Current `focus`:** An unopened letter makes Lan’s child a question of succession. Overseas, Anden learns what a Green Bone community can become without Janloon’s institutions. Wen links both stories.
- **Current `limit`:** The cast list gives the starting offices. The letters, later deaths and changes in the household follow chapter recaps. The voyages to the islands, Stepenland and Espenia are separate undertakings.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/jade-war/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/green-bone patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/epic.json`, `data/plates/epic.json`, `docs/readings/epic.md`, and every existing file in `data/green-bone-janloon/`, `data/green-bone/`, `data/green-bone-genealogy/`, `data/green-bone-timeline/`, `data/green-bone-ledger/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/green-bone/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/green-bone/`, `data/green-bone-ledger/`, `data/green-bone-genealogy/`, `data/green-bone-janloon/`, `data/green-bone-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/green-bone.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/green-bone.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: green-bone (land)
/usr/bin/python3 tools/preview.py --spec data/green-bone/map.json --out .scratch/green-bone/full
/usr/bin/python3 tools/preview.py --spec data/green-bone/map.json --crop 0,0,700,480 --out .scratch/green-bone/nw
/usr/bin/python3 tools/preview.py --spec data/green-bone/map.json --crop 700,0,700,480 --out .scratch/green-bone/ne
/usr/bin/python3 tools/preview.py --spec data/green-bone/map.json --crop 0,480,700,480 --out .scratch/green-bone/sw
/usr/bin/python3 tools/preview.py --spec data/green-bone/map.json --crop 700,480,700,480 --out .scratch/green-bone/se
/usr/bin/python3 tools/preview.py green-bone --reader --out .scratch/green-bone/reader
# Sheet: green-bone-ledger (diagram:ledger)
/usr/bin/python3 tools/preview.py --spec data/green-bone-ledger/map.json --out .scratch/green-bone-ledger/full
/usr/bin/python3 tools/preview.py --spec data/green-bone-ledger/map.json --crop 0,0,700,480 --out .scratch/green-bone-ledger/nw
/usr/bin/python3 tools/preview.py --spec data/green-bone-ledger/map.json --crop 700,0,700,480 --out .scratch/green-bone-ledger/ne
/usr/bin/python3 tools/preview.py --spec data/green-bone-ledger/map.json --crop 0,480,700,480 --out .scratch/green-bone-ledger/sw
/usr/bin/python3 tools/preview.py --spec data/green-bone-ledger/map.json --crop 700,480,700,480 --out .scratch/green-bone-ledger/se
/usr/bin/python3 tools/preview.py green-bone-ledger --reader --out .scratch/green-bone-ledger/reader
# Sheet: green-bone-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/green-bone-genealogy/map.json --out .scratch/green-bone-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/green-bone-genealogy/map.json --crop 0,0,700,480 --out .scratch/green-bone-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/green-bone-genealogy/map.json --crop 700,0,700,480 --out .scratch/green-bone-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/green-bone-genealogy/map.json --crop 0,480,700,480 --out .scratch/green-bone-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/green-bone-genealogy/map.json --crop 700,480,700,480 --out .scratch/green-bone-genealogy/se
/usr/bin/python3 tools/preview.py green-bone-genealogy --reader --out .scratch/green-bone-genealogy/reader
# Sheet: green-bone-janloon (land)
/usr/bin/python3 tools/preview.py --spec data/green-bone-janloon/map.json --out .scratch/green-bone-janloon/full
/usr/bin/python3 tools/preview.py --spec data/green-bone-janloon/map.json --crop 0,0,700,480 --out .scratch/green-bone-janloon/nw
/usr/bin/python3 tools/preview.py --spec data/green-bone-janloon/map.json --crop 700,0,700,480 --out .scratch/green-bone-janloon/ne
/usr/bin/python3 tools/preview.py --spec data/green-bone-janloon/map.json --crop 0,480,700,480 --out .scratch/green-bone-janloon/sw
/usr/bin/python3 tools/preview.py --spec data/green-bone-janloon/map.json --crop 700,480,700,480 --out .scratch/green-bone-janloon/se
/usr/bin/python3 tools/preview.py green-bone-janloon --reader --out .scratch/green-bone-janloon/reader
# Sheet: green-bone-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/green-bone-timeline/map.json --out .scratch/green-bone-timeline/full
/usr/bin/python3 tools/preview.py --spec data/green-bone-timeline/map.json --crop 0,0,700,480 --out .scratch/green-bone-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/green-bone-timeline/map.json --crop 700,0,700,480 --out .scratch/green-bone-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/green-bone-timeline/map.json --crop 0,480,700,480 --out .scratch/green-bone-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/green-bone-timeline/map.json --crop 700,480,700,480 --out .scratch/green-bone-timeline/se
/usr/bin/python3 tools/preview.py green-bone-timeline --reader --out .scratch/green-bone-timeline/reader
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
}' green-bone-janloon green-bone green-bone-genealogy green-bone-timeline green-bone-ledger

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/green-bone-janloon/map.json
/usr/bin/node tools/check.js --spec data/green-bone/map.json
/usr/bin/node tools/check.js --spec data/green-bone-genealogy/map.json
/usr/bin/node tools/check.js --spec data/green-bone-timeline/map.json
/usr/bin/node tools/check.js --spec data/green-bone-ledger/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/green-bone-janloon/map.json --json
/usr/bin/node tools/review.js --spec data/green-bone/map.json --json
/usr/bin/node tools/review.js --spec data/green-bone-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/green-bone-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/green-bone-ledger/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/green-bone.test.js

# 8. Validate patches/green-bone.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/green-bone.json","utf8"));
if(p.group!=="green-bone")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/green-bone.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/epic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `green-bone` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `green-bone-ledger` (`diagram:ledger`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `green-bone-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `green-bone-janloon` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `green-bone-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `jade-city`:** Complete replacement plate submitted in `patches/green-bone.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `jade-legacy`:** Complete replacement plate submitted in `patches/green-bone.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `jade-war`:** Complete replacement plate submitted in `patches/green-bone.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `jade-legacy` `field`:** Blocked URL replaced in `patches/green-bone.json` (preserving category `Another question`) with matching `docs/readings/epic.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/green-bone/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/green-bone.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/green-bone.json` (NEVER `tools/kit/write.js` or shared register files).
