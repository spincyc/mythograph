# Plan 102: Blood Meridian (`blood-meridian`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `102 / 146` |
| **Source Group** | `blood-meridian` (Blood Meridian) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `border` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/border.json`) |
| **Blocked Citations to Eradicate** | **105 file occurrence(s)** across 55 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/blood-meridian.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/border.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/blood-meridian.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/blood-meridian/` | **P2 (thin)** | `bm-01.json` (22.6 KiB), `geography.json` (4.4 KiB), `land.json` (22.4 KiB), `map.json` (0.4 KiB), `passages.json` (11.2 KiB), `places.json` (11.9 KiB) | `74,696 B` |
| `data/blood-meridian-timeline/` | **P1 (thin)** | `geography.json` (42.1 KiB), `map.json` (0.4 KiB), `places.json` (0.5 KiB), `vol-01-blood-meridian.json` (8.4 KiB) | `52,607 B` |
| `data/blood-meridian-flow/` | **P2 (thin)** | `geography.json` (43.1 KiB), `map.json` (0.6 KiB) | `44,727 B` |

- **Group Focused Test(s):** `tests/blood-meridian.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/blood-meridian.json` (write `{"group":"blood-meridian"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/border.json`, `data/works/border.json`, `docs/readings/border.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/blood-meridian.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`blood-meridian`** (`land`): preserve sheet ID `blood-meridian`, book title(s) [“Blood Meridian”], and every valid existing ID (30 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`blood-meridian-timeline`** (`timeline:chronicle`): preserve sheet ID `blood-meridian-timeline`, book title(s) [“Blood Meridian”], and every valid existing ID (38 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`blood-meridian-flow`** (`diagram:flow`): preserve sheet ID `blood-meridian-flow`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `border`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `blood-meridian` | Blood Meridian | Cormac McCarthy | American revisionist Western | `direct` | `blood-meridian` / Blood Meridian | 22 / 22 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `blood-meridian` — *Blood Meridian*
- **`work.field` (clean):** `Encounters and relationships` — Kateřina Kovářová · Troubled Taxonomy of the World, pp. 65–66 · burning tree excerpt and commentary (<https://dodo.is.cuni.cz/bitstream/handle/20.500.11956/199955/140129126.pdf?isAllowed=y&sequence=1#page=65>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **32 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/clock-america.json` | 24.0 KiB | JSON keys: title, targets[6], confidence, summary, works[6], scope, wave, track, citations[13], sources[13] |
| `research/chronology/clock-america.md` | 3.3 KiB | Six American narratives / When an interval has two endpoints · Local constraints for six existing timelines · Verification cases |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v3/lineages/mccarthy-genealogies.json` | 110.6 KiB | JSON keys: id, title, summary, baseline, confidence, targets[6], upgrade{2}, citations[26], witnesses{33}, nodes[94] |
| `research/companions-v3/lineages/mccarthy-genealogies.md` | 4.9 KiB | McCarthy / Two families called by other names · Border Trilogy · Blood Meridian · Access and replay |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/genealogy/new-borderlands.json` | 47.6 KiB | JSON keys: title, summary, targets[4], confidence, scope, contract[3], graphs[2] |
| `research/genealogy/new-borderlands.md` | 10.7 KiB | McCarthy’s households, contracts and embedded testimony · How to read the data · Blood Meridian · Sources · The Border Trilogy · Sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (14, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Blood%20Meridian%20Cormac%20McCarthy` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 105 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_Meridian` |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Joel_Glanton` |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Yuma_Crossing` |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Treaty_of_Guadalupe_Hidalgo` |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fort_Griffin` |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hueco_Tanks` |
| Sheet `blood-meridian` | data/blood-meridian/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Santa_Rita,_New_Mexico` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_Meridian` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Joel_Glanton` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Samuel_Chamberlain` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Yuma_Crossing` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fort_Griffin` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Treaty_of_Guadalupe_Hidalgo` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chihuahua_City` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ures` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Santa_Rita,_New_Mexico` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hueco_Tanks` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[11] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-20` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-19` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-22` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-5` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-23` |
| Sheet `blood-meridian` | data/blood-meridian/bm-01.json (“Blood Meridian”) -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-10` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_Meridian` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Joel_Glanton` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Samuel_Chamberlain` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Yuma_Crossing` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leonids` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fort_Griffin` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Treaty_of_Guadalupe_Hidalgo` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-19` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-20` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-5` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[11] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-22` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-1` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-10` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-12` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[15] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-13` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-14` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-23` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[18] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/epilogue` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[20] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-2` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[21] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-3` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[22] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-4` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[23] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-6` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[24] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-8` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[25] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-7` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[26] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-9` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[27] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-11` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[28] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-15` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[29] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-16` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[30] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-17` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[31] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-18` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/geography.json -> sources[32] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-21` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_Meridian` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-19` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-20` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-22` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-5` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-1` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Leonids` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-10` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-2` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-3` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Treaty_of_Guadalupe_Hidalgo` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[11] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-4` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-6` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-8` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-7` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[15] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-9` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-11` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-12` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[18] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-13` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[19] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-14` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[20] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-15` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[21] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-16` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[22] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-17` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[23] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-18` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[25] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-21` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[26] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-23` |
| Sheet `blood-meridian-timeline` | data/blood-meridian-timeline/vol-01-blood-meridian.json (“Blood Meridian”) -> sources[27] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/epilogue` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blood_Meridian` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Joel_Glanton` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Yuma_Crossing` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fort_Griffin` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hueco_Tanks` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-10` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-22` |
| Sheet `blood-meridian-flow` | data/blood-meridian-flow/geography.json -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-23` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[3] (1-based #4; cited by #9 (X: Tobin takes over the account)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-10` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[4] (1-based #5; cited by #19 (XXII: Speaking to a figure in the rocks)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-22` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[5] (1-based #6; cited by #21 (XXIII: The interval behind the door)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-23` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[8] (1-based #9; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/characters` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[9] (1-based #10; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-11` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[10] (1-based #11; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-3` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[11] (1-based #12; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-5` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[12] (1-based #13; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-6` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[13] (1-based #14; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-13` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[14] (1-based #15; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-10` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[15] (1-based #16; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-15` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[16] (1-based #17; cited by #15 (XIX: Control of the crossing), #16 (XIX: A second circuit)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-19` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[17] (1-based #18; cited by #14 (XVIII: A brother named)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-18` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[18] (1-based #19; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-23` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[19] (1-based #20; cited by #13 (XVII: A trade beyond Tucson)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-17` |
| Plate `blood-meridian` | data/plates/border.json -> blood-meridian.sources[20] (1-based #21; cited by #18 (XXI: A hiding place in the sand)) | `litcharts.com` | `https://www.litcharts.com/lit/blood-meridian/chapter-21` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/blood-meridian.json`, create `.scratch/blood-meridian/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~134 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `blood-meridian` | `land` | `orig` | **P2 (thin)** | `74,696 B` | `74,602 B` | `135,825 B` | `0.967` | 16 | 3 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org; … |
| `blood-meridian-timeline` | `timeline:chronicle` | `orig` | **P1 (thin)** | `52,607 B` | `53,907 B` | `68,539 B` | `1.000` | 31 | 3 deficit(s): dirBytes: 52607 < historical p25 53907; weak_citation: en.wikipedia.org; … |
| `blood-meridian-flow` | `diagram:flow` | `orig` | **P2 (thin)** | `44,727 B` | `23,148 B` | `29,005 B` | `1.000` | 8 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `blood-meridian-timeline` — Blood Meridian · Timeline (P1, `timeline:chronicle`)

- **Directory:** `data/blood-meridian-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The Kid sees Holden in Texas before he hears how Glanton met him. Months of riding give way to a few glimpses of the Kid at twenty-eight and the man in 1878.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `52,607 B` | **`53,907 B`** (p50: `68,539 B`) | **+1,300 B needed** | **FAIL** |
| `events` | `38` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `8` routes / `123` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `33` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `31` | `0` | **remove 31 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 52607 < historical p25 53907`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** events: 38, tracks: 4, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-blood-meridian.json` | Blood Meridian | 8 | 123 | 0 | 28 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `blood-meridian-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 6 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Blood_Meridian, 1 https://en.wikipedia.org/wiki/John_Joel_Glanton, 2 https:/ ; 1 entry in the sources of “Blood Meridian”: 0 https://en.wikipedia.org/wiki/Blood_Meridian
- **LOOK: Jargon** (`2`): “ledger” in 2 places: “Holden’s Ledger”, “Holden’s Ledger” ; “witness” in 2 places: the note of “The Los Angeles Gallows”, the note of “The Kid (The Man)” in “Blood Meridian”

**Visual Quality & Composition Standard for `blood-meridian-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `blood-meridian-timeline`:**
1. **Eradicate all 58 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/blood-meridian.json`.
2. **Meet hard historical `p25` byte floor (+1,300 B minimum, from 52,607 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Blood Meridian”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `blood-meridian` — The US–Mexico Borderlands (1849–1878) (P2, `land`)

- **Directory:** `data/blood-meridian/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-aspect projection of the US–Mexico Borderlands (centered on 30.0° N, 120.2° W to 92.6° W; scale bar calibrated at 30.0° N) rendered in its 1849–1850 geopolitical geometry following the Treaty of Guadalupe Hidalgo (February 2, 1848) and prior to the Gadsden Purchase (1853–1854), when the international boundary foll…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `74,696 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `28` | `>= 8` | ok | PASS |
| `stops` | `252` | `>= 40` | ok | PASS |
| `passages` | `65` | `>= 18` | ok | PASS |
| `sources` | `11` | `>= 5` | ok | PASS |
| `relief` | `32` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (5 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `16` | `0` | **remove 16 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** places/settlements: 30 (14 major) · estimates: 10 · regions: 10 · titles: 27 · details: 25 · rivers: 17, hills: 6, ridges: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `bm-01.json` | Blood Meridian | 28 | 252 | 0 | 18 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `blood-meridian` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 5 of 28 in “Blood Meridian”: Doctor Lincoln, The Hermit, The Mennonite, Reverend Green, Elrod
- **LOOK: Place no journey visits** (`1`): 2 places: “Parras”, “Austin”
- **LOOK: Long note** (`11`): the note of “The Kid (The Man)” in “Blood Meridian” is 97 words ; the note of “Judge Holden” in “Blood Meridian” is 64 words ; the note of “John Joel Glanton” in “Blood Meridian” is 63 words *(+8 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 3 texts: “Warner's Ranch”, “Governor's Palace (Chihuahua)”, “Lincoln's Ferry Redoubt”

**Visual Quality & Composition Standard for `blood-meridian` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `blood-meridian`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/blood-meridian.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `74,696 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Blood Meridian”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `blood-meridian-flow` — Blood Meridian · Glanton Attrition Flow (P2, `diagram:flow`)

- **Directory:** `data/blood-meridian-flow/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:flow`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow` (36,296 B)
- **Current Subtitle:** Minard Campaign Attrition Flow, Scalp Ledger & Historical-Literary Transmutation Mirror (1849-1850 · 1878)
- **Current Sheet Note:** Minard-style attrition ribbon and source-provenance mirror tracing the Kid, Captain White’s ill-fated filibusters, and John Joel Glanton’s scalp-hunting company across the pre-Gadsden US-Mexico borderlands (1849-1850) and across the 28-year temporal rift to Fort Griffin (1878). Cross-referenced to Samuel Chamberlain’s …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `44,727 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `44,727 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `11` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:flow` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `16` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `strands` | Support | `3` | `>= 1` | PASS | Parallel participant or resource bands flowing across stages (minimum 1). |
| `counterThreads` | Support | `1` | `>= 1` | PASS | Opposing or intersecting narrative/enemy counter-flows crossing primary strands (minimum 1). |
| `artifacts` | Support | `2` | `>= 1` | PASS | Tracked physical objects, letters, weapons, or currencies moving through the flow (minimum 1). |
| `metricSeries.biomes` | Support | `6` | `>= 1` | PASS | Grounded environmental or quantitative band series aligned with stages (minimum 1). |
| `ledger.phases` | Support | `5` | `>= 1` | PASS | Phase summary ledger entries explaining attrition, turnings, or outcomes per stage (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** top-level spec keys: 22, populated layers: 6/6.

**Current `tools/review.js` Findings on `blood-meridian-flow` (7 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Minard Campaign Attrition Flow, Scalp Ledger & Historical…” is 11 words ; “3 survivors down to 1 across the Colorado Desert” is 9 words ; “Detached before Yuma; joined by Toadvine on the gallows” is 9 words
- **LOOK: Jargon** (`4`): “archival” in 1 place: the kicker of “Blood Meridian · Glanton Attrition Flow” ; “ledger” in 6 places: the subtitle of “Blood Meridian · Glanton Attrition Flow”, “ARTIFACT PROVENANCE · HOLDEN’S LEDGER”, “SCALP LEDGER” and ; “provenance” in 7 places: the sheet’s note, the kicker of “Blood Meridian · Glanton Attrition Flow”, “TROPHY PROVENANCE · EAR-SCAPULAR” and  *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `blood-meridian-flow` (`diagram:flow`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `blood-meridian-flow`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/blood-meridian.json`.
2. **Protect hard `p25` byte floor**: currently `44,727 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/blood-meridian.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/blood-meridian.json` **COMPLETELY REPLACES** the work's object in `data/plates/border.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `blood-meridian` (`data/plates/border.json`)
- **Current metrics:** 22 events, 21 sources, 0 places, 0 routes, 51 links.
- **Current `focus`:** Three different uses of a count frame the kid. The Leonids date the family story, payments convert deaths into receipts and the epilogue lays a measured line across open ground.
- **Current `limit`:** The calendar is a reconstruction. The judge tells the harnessmaker’s tale inside the main journey. The final encounter at Fort Griffin remains unseen. Chapter guides supplement the publisher’s excerpt.
- **Blocked URLs to eradicate (14):** `https://www.litcharts.com/lit/blood-meridian/chapter-10`, `https://www.litcharts.com/lit/blood-meridian/chapter-11`, `https://www.litcharts.com/lit/blood-meridian/chapter-13`, `https://www.litcharts.com/lit/blood-meridian/chapter-15`, `https://www.litcharts.com/lit/blood-meridian/chapter-17`, `https://www.litcharts.com/lit/blood-meridian/chapter-18`, `https://www.litcharts.com/lit/blood-meridian/chapter-19`, `https://www.litcharts.com/lit/blood-meridian/chapter-21`, `https://www.litcharts.com/lit/blood-meridian/chapter-22`, `https://www.litcharts.com/lit/blood-meridian/chapter-23`, `https://www.litcharts.com/lit/blood-meridian/chapter-3`, `https://www.litcharts.com/lit/blood-meridian/chapter-5`, `https://www.litcharts.com/lit/blood-meridian/chapter-6`, `https://www.litcharts.com/lit/blood-meridian/characters`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/blood-meridian patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/border.json`, `data/plates/border.json`, `docs/readings/border.md`, and every existing file in `data/blood-meridian/`, `data/blood-meridian-timeline/`, `data/blood-meridian-flow/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/blood-meridian/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/blood-meridian-timeline/`, `data/blood-meridian/`, `data/blood-meridian-flow/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/blood-meridian.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/blood-meridian.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: blood-meridian-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-timeline/map.json --out .scratch/blood-meridian-timeline/full
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-timeline/map.json --crop 0,0,700,480 --out .scratch/blood-meridian-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-timeline/map.json --crop 700,0,700,480 --out .scratch/blood-meridian-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-timeline/map.json --crop 0,480,700,480 --out .scratch/blood-meridian-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-timeline/map.json --crop 700,480,700,480 --out .scratch/blood-meridian-timeline/se
/usr/bin/python3 tools/preview.py blood-meridian-timeline --reader --out .scratch/blood-meridian-timeline/reader
# Sheet: blood-meridian (land)
/usr/bin/python3 tools/preview.py --spec data/blood-meridian/map.json --out .scratch/blood-meridian/full
/usr/bin/python3 tools/preview.py --spec data/blood-meridian/map.json --crop 0,0,700,480 --out .scratch/blood-meridian/nw
/usr/bin/python3 tools/preview.py --spec data/blood-meridian/map.json --crop 700,0,700,480 --out .scratch/blood-meridian/ne
/usr/bin/python3 tools/preview.py --spec data/blood-meridian/map.json --crop 0,480,700,480 --out .scratch/blood-meridian/sw
/usr/bin/python3 tools/preview.py --spec data/blood-meridian/map.json --crop 700,480,700,480 --out .scratch/blood-meridian/se
/usr/bin/python3 tools/preview.py blood-meridian --reader --out .scratch/blood-meridian/reader
# Sheet: blood-meridian-flow (diagram:flow)
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-flow/map.json --out .scratch/blood-meridian-flow/full
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-flow/map.json --crop 0,0,700,480 --out .scratch/blood-meridian-flow/nw
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-flow/map.json --crop 700,0,700,480 --out .scratch/blood-meridian-flow/ne
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-flow/map.json --crop 0,480,700,480 --out .scratch/blood-meridian-flow/sw
/usr/bin/python3 tools/preview.py --spec data/blood-meridian-flow/map.json --crop 700,480,700,480 --out .scratch/blood-meridian-flow/se
/usr/bin/python3 tools/preview.py blood-meridian-flow --reader --out .scratch/blood-meridian-flow/reader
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
}' blood-meridian blood-meridian-timeline blood-meridian-flow

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/blood-meridian/map.json
/usr/bin/node tools/check.js --spec data/blood-meridian-timeline/map.json
/usr/bin/node tools/check.js --spec data/blood-meridian-flow/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/blood-meridian/map.json --json
/usr/bin/node tools/review.js --spec data/blood-meridian-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/blood-meridian-flow/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/blood-meridian.test.js

# 8. Validate patches/blood-meridian.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/blood-meridian.json","utf8"));
if(p.group!=="blood-meridian")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/blood-meridian.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/border.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `blood-meridian-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `blood-meridian` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `blood-meridian-flow` (`diagram:flow`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `blood-meridian`:** Complete replacement plate submitted in `patches/blood-meridian.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/blood-meridian/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/blood-meridian.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/blood-meridian.json` (NEVER `tools/kit/write.js` or shared register files).
