# Plan 127: Remembrance of Earth's Past (`three-body`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `127 / 146` |
| **Source Group** | `three-body` (Remembrance of Earth's Past) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `worlds` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 3 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/worlds.json`) |
| **Blocked Citations to Eradicate** | **83 file occurrence(s)** across 31 unique sheet URL(s), 3 flagged plate(s), and 3 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/three-body.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worlds.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/three-body.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/three-body-sol/` | **P2 (thin)** | `geography.json` (8.7 KiB), `map.json` (0.4 KiB), `passages.json` (11.4 KiB), `places.json` (10.6 KiB), `tb-01.json` (8.2 KiB), `tb-02.json` (10.5 KiB), `tb-03.json` (11.7 KiB) | `63,003 B` |
| `data/three-body-galaxy/` | **P2 (thin)** | `gal-01.json` (3.5 KiB), `gal-02.json` (5.9 KiB), `gal-03.json` (10.8 KiB), `geography.json` (8.7 KiB), `map.json` (0.4 KiB), `passages.json` (4.8 KiB), `places.json` (7.3 KiB) | `42,437 B` |
| `data/three-body-timeline/` | **P2 (thin)** | `geography.json` (65.9 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-the-three-body-problem.json` (2.2 KiB), `vol-02-the-dark-forest.json` (1.9 KiB), `vol-03-deaths-end.json` (5.0 KiB) | `77,683 B` |
| `data/three-body-phase/` | **P2 (thin)** | `geography.json` (30.0 KiB), `map.json` (0.6 KiB) | `31,355 B` |

- **Group Focused Test(s):** `tests/three-body.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/three-body.json` (write `{"group":"three-body"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worlds.json`, `data/works/worlds.json`, `docs/readings/worlds.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/three-body.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`three-body-sol`** (`stars`): preserve sheet ID `three-body-sol`, book title(s) [“The Three-Body Problem”, “The Dark Forest”, “Death’s End”], and every valid existing ID (25 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`three-body-galaxy`** (`stars`): preserve sheet ID `three-body-galaxy`, book title(s) [“The Three-Body Problem”, “The Dark Forest”, “Death’s End”], and every valid existing ID (11 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`three-body-timeline`** (`timeline:warp`): preserve sheet ID `three-body-timeline`, book title(s) [“The Three-Body Problem”, “The Dark Forest”, “Death’s End”], and every valid existing ID (45 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`three-body-phase`** (`diagram:phase-space`): preserve sheet ID `three-body-phase`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `worlds`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-three-body-problem` | The Three-Body Problem | Cixin Liu | Remembrance of Earth's Past | `direct` | `three-body-sol` / The Three-Body Problem | 11 / 11 | **BLOCKED — MUST REPLACE** |
| 2 | `the-dark-forest` | The Dark Forest | Cixin Liu | Remembrance of Earth’s Past · Prologue translated by Joel Martinsen | `direct` | `three-body-galaxy` / The Dark Forest | 8 / 8 | **BLOCKED — MUST REPLACE** |
| 3 | `deaths-end` | Death's End | Cixin Liu | Remembrance of Earth's Past | `direct` | `three-body-galaxy` / Death’s End | 9 / 9 | **BLOCKED — MUST REPLACE** |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-three-body-problem` — *The Three-Body Problem*
- **BLOCKED `work.field` (MUST FIX via `patches/three-body.json`):** Category `Encounters and relationships` currently cites `GradeSaver · Hannah Lindsey, chapter 27, Evans, summary` (https://www.gradesaver.com/the-three-body-problem/study-guide/summary-part-iii-sunset-for-humanity-chapters-26-30) — blocked domain(s): `gradesaver.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `the-dark-forest` — *The Dark Forest*
- **BLOCKED `work.field` (MUST FIX via `patches/three-body.json`):** Category `Encounters and relationships` currently cites `LitCharts · Survival vs. Morality, prologue excerpt, pp. 9–10` (https://www.litcharts.com/lit/the-dark-forest/themes/survival-vs-morality) — blocked domain(s): `litcharts.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `deaths-end` — *Death's End*
- **BLOCKED `work.field` (MUST FIX via `patches/three-body.json`):** Category `Encounters and relationships` currently cites `SuperSummary · Part 6, chapters 3 and 5, Outside of Time` (https://www.supersummary.com/deaths-end/parts-4-6-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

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
| `research/chronology/dual-galaxy.json` | 15.0 KiB | JSON keys: title, targets[1], summary, confidence, scope, conventions{4}, sources[11], citations[11], analyses[1] |
| `research/chronology/dual-galaxy.md` | 8.2 KiB | The three clocks of Halo · Remembrance of Earth’s Past · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/orbital-systems.json` | 40.9 KiB | JSON keys: title, summary, targets[5], confidence, baseline, citations[10], sheets[2], selfCheck |
| `research/companions-v2/orbital-systems.md` | 5.6 KiB | Which paths survive a change of era? · Which bodies orbit what? · Who can still cross? · Renderer and controls |
| `research/companions-v2/three-body-genealogy.json` | 35.7 KiB | JSON keys: id, baseline, title, summary, confidence, targets[4], citations[14], nodes[32], edges[38], unions[4] |
| `research/companions-v2/three-body-genealogy.md` | 4.4 KiB | The office between Luo Ji and Cheng Xin · What the sources support · Integration rules |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/tours-v2/`: `deep-time.json`, `deep-time.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Three-Body%20Problem%20Cixin%20Liu` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 83 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Oort_cloud` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-sol` | data/three-body-sol/geography.json -> sources[7] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-sol` | data/three-body-sol/tb-01.json (“The Three-Body Problem”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-sol` | data/three-body-sol/tb-01.json (“The Three-Body Problem”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-sol` | data/three-body-sol/tb-01.json (“The Three-Body Problem”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-sol` | data/three-body-sol/tb-02.json (“The Dark Forest”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-sol` | data/three-body-sol/tb-02.json (“The Dark Forest”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-sol` | data/three-body-sol/tb-02.json (“The Dark Forest”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-sol` | data/three-body-sol/tb-02.json (“The Dark Forest”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-sol` | data/three-body-sol/tb-03.json (“Death’s End”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-sol` | data/three-body-sol/tb-03.json (“Death’s End”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-sol` | data/three-body-sol/tb-03.json (“Death’s End”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-sol` | data/three-body-sol/tb-03.json (“Death’s End”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Oort_cloud` |
| Sheet `three-body-sol` | data/three-body-sol/tb-03.json (“Death’s End”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-sol` | data/three-body-sol/tb-03.json (“Death’s End”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alpha_Centauri` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/geography.json -> sources[7] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-01.json (“The Three-Body Problem”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-01.json (“The Three-Body Problem”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-01.json (“The Three-Body Problem”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alpha_Centauri` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-01.json (“The Three-Body Problem”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-02.json (“The Dark Forest”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-02.json (“The Dark Forest”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-02.json (“The Dark Forest”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-02.json (“The Dark Forest”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alpha_Centauri` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-02.json (“The Dark Forest”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-03.json (“Death’s End”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-03.json (“Death’s End”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-03.json (“Death’s End”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-03.json (“Death’s End”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alpha_Centauri` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-03.json (“Death’s End”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-galaxy` | data/three-body-galaxy/gal-03.json (“Death’s End”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[7] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/the-dark-forest/summary` |
| Sheet `three-body-timeline` | data/three-body-timeline/geography.json -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/the-three-body-problem/summary` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-01-the-three-body-problem.json (“The Three-Body Problem”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-01-the-three-body-problem.json (“The Three-Body Problem”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-01-the-three-body-problem.json (“The Three-Body Problem”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/the-dark-forest/summary` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-01-the-three-body-problem.json (“The Three-Body Problem”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-three-body-problem/summary` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-01-the-three-body-problem.json (“The Three-Body Problem”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-02-the-dark-forest.json (“The Dark Forest”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-02-the-dark-forest.json (“The Dark Forest”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-02-the-dark-forest.json (“The Dark Forest”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-02-the-dark-forest.json (“The Dark Forest”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-dark-forest/summary` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-03-deaths-end.json (“Death’s End”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-03-deaths-end.json (“Death’s End”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-03-deaths-end.json (“Death’s End”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-03-deaths-end.json (“Death’s End”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-03-deaths-end.json (“Death’s End”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-timeline` | data/three-body-timeline/vol-03-deaths-end.json (“Death’s End”) -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/the-dark-forest/summary` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Three-Body_Problem_(novel)` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dark_Forest` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death%27s_End` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_forest_hypothesis` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Liu_Cixin` |
| Sheet `three-body-phase` | data/three-body-phase/geography.json -> sources[6] | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |
| Plate `deaths-end` | data/plates/worlds.json -> deaths-end.sources[0] (1-based #1; cited by #1 (Part III · §9: A conversation with warning lights), #2 (Part III · §§9–10: Permission to tell stories), #3 (First tale: An unpopular succession), #4 (First tale: The teacher’s gift), #5 (Second tale: A closed coast), #6 (Third tale: A basin adrift), #7 (Third tale: A problem of scale), #8 (Part III · §§14–16: An ordinary bath)) | `supersummary.com` | `https://www.supersummary.com/deaths-end/part-3-summary/` |
| Plate `the-dark-forest` | data/plates/worlds.json -> the-dark-forest.sources[1] (1-based #2; cited by #2 (Prologue · the base: Contact without speech)) | `litcharts.com` | `https://www.litcharts.com/lit/the-dark-forest/themes/survival-vs-morality` |
| Plate `the-dark-forest` | data/plates/worlds.json -> the-dark-forest.sources[2] (1-based #3; cited by #4 (Prologue · arrival: A former schoolmate)) | `supersummary.com` | `https://www.supersummary.com/the-dark-forest/prologue-part-1-chapter-1-pages-25-105-summary/` |
| Plate `the-three-body-problem` | data/plates/worlds.json -> the-three-body-problem.sources[0] (1-based #1; cited by #4 (Ch. 27 · assignment: A site for listening), #5 (Ch. 27 · villagers: A foreign planter), #6 (Ch. 27 · introduction: Lives worth saving), #7 (Ch. 27 · money: The absent patron)) | `litcharts.com` | `https://www.litcharts.com/lit/the-three-body-problem/chapter-27-evans` |
| Plate `the-three-body-problem` | data/plates/worlds.json -> the-three-body-problem.sources[1] (1-based #2; cited by #8 (Ch. 27 · postcard: An appeal after three years), #9 (Ch. 27 · disclosure: A different ally), #10 (Ch. 28: An unexpected venue), #11 (Chs. 28–29: A symbolic command)) | `gradesaver.com` | `https://www.gradesaver.com/the-three-body-problem/study-guide/summary-part-iii-sunset-for-humanity-chapters-26-30` |
| Plate `the-three-body-problem` | data/plates/worlds.json -> the-three-body-problem.sources[3] (1-based #4; cited by #2 (Ch. 23 · the interval: Trees below the peak)) | `litcharts.com` | `https://www.litcharts.com/lit/the-three-body-problem/chapter-23-red-coast-vi` |
| Work `the-three-body-problem` field | data/works/worlds.json -> the-three-body-problem.field (“Encounters and relationships”) | `gradesaver.com` | `https://www.gradesaver.com/the-three-body-problem/study-guide/summary-part-iii-sunset-for-humanity-chapters-26-30` |
| Work `the-dark-forest` field | data/works/worlds.json -> the-dark-forest.field (“Encounters and relationships”) | `litcharts.com` | `https://www.litcharts.com/lit/the-dark-forest/themes/survival-vs-morality` |
| Work `deaths-end` field | data/works/worlds.json -> deaths-end.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/deaths-end/parts-4-6-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/three-body.json`, create `.scratch/three-body/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~90 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `three-body-sol` | `stars` | `orig` | **P2 (thin)** | `63,003 B` | `42,365 B` | `62,881 B` | `1.000` | 8 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `three-body-galaxy` | `stars` | `orig` | **P2 (thin)** | `42,437 B` | `42,365 B` | `62,881 B` | `1.000` | 8 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `three-body-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `77,683 B` | `53,907 B` | `68,539 B` | `1.000` | 8 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `three-body-phase` | `diagram:phase-space` | `orig` | **P2 (thin)** | `31,355 B` | `23,148 B` | `29,005 B` | `1.000` | 7 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `three-body-galaxy` — Trisolaris & The Dark Forest (P2, `stars`)

- **Directory:** `data/three-body-galaxy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Interstellar Orion-Arm star chart of Cixin Liu’s Remembrance of Earth’s Past from the 1971 Red Coast broadcast through Galaxy Era Year 409, the DX3906 Black Domain Era (18,906,416 CE), and Universe 647. Sol anchors the local astrometric reference with radial light-year rings compressed logarithmically so nearby Alpha C…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `42,437 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `37` | `>= 10` | ok | PASS |
| `stops` | `116` | `>= 45` | ok | PASS |
| `passages` | `29` | `>= 15` | ok | PASS |
| `sources` | `9` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 11 (8 major) · estimates: 8 · regions: 8 · titles: 8 · details: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `gal-01.json` | The Three-Body Problem | 7 | 13 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `gal-02.json` | The Dark Forest | 12 | 28 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `gal-03.json` | Death’s End | 18 | 75 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `three-body-galaxy` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 2 of 7 in “The Three-Body Problem”: Ye Wenjie, Trisolaran High Command ; 3 of 18 in “Death’s End”: Singer, Luo Ji, Thomas Wade
- **LOOK: Source never cited** (`3`): 1 entry in the sources of “The Three-Body Problem”: 3 https://en.wikipedia.org/wiki/Liu_Cixin ; 1 entry in the sources of “The Dark Forest”: 4 https://en.wikipedia.org/wiki/Liu_Cixin ; 1 entry in the sources of “Death’s End”: 4 https://en.wikipedia.org/wiki/Liu_Cixin
- **LOOK: Long caption** (`1`): “Schematic · Orion Arm Interstellar Topology (4.2 – 286+ ly)” is 8 words
- **LOOK: Long note** (`1`): the note of “Yun Tianming” in “Death’s End” is 47 words
- **LOOK: Jargon** (`2`): “topology” in 1 place: “Schematic · Orion Arm Interstellar Topology (4.2 – 286+ ly)” ; “vector” in 1 place: “Dual-Vector Foil Cradle”
- **LOOK: Straight quotes** (`1`): 3 texts: “Singer's Homeworld / Seed Ship Sector”, “Returners' Cosmic Membrane”, “Singer's Cleansing Sector”

**Visual Quality & Composition Standard for `three-body-galaxy` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `three-body-galaxy`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/three-body.json`.
2. **Protect hard `p25` byte floor**: currently `42,437 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“The Three-Body Problem”, “The Dark Forest”, “Death’s End”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Source never cited, Long caption, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `three-body-phase` — Remembrance of Earth's Past · Dark Forest Phase Space (P2, `diagram:phase-space`)

- **Directory:** `data/three-body-phase/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:phase-space`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** From Red Coast to Universe 647
- **Current Sheet Note:** Conceptual phase-space plate charting Cixin Liu’s Remembrance of Earth’s Past trilogy. Panel I maps key civilizations, strategists, and vessels across Cosmic Signature & Technological Reach (X) versus Dark Forest Deterrence & Survival Viability (Y), revealing how Ye Wenjie’s Red Coast reply, Cheng Xin’s 10% Swordholder…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `31,355 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `31,355 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:phase-space` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `xAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated horizontal axis bands grounded in explicit textual dimensions (minimum 1). |
| `yAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated vertical axis bands grounded in explicit textual dimensions (minimum 1). |
| `quadrants` | Support | `4` | `>= 1` | PASS | Named phase-space regions emerging from the intersection of X and Y axes (minimum 1). |
| `contours` | Support | `2` | `>= 1` | PASS | Boundary curves or equilibrium regimes drawn across the phase space (minimum 1). |
| `frontiers` | Support | `1` | `>= 1` | PASS | Threshold lines marking irreversible narrative or physical state transitions (minimum 1). |
| `entities` | **Core** | `11` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `vectors` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `legend` | Support | `6` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |
| `strip.milestones` | Support | `5` | `>= 1` | PASS | Synchronized bottom milestone strip anchoring phase transitions to chapter locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** top-level spec keys: 15, populated layers: 9/9.

**Current `tools/review.js` Findings on `three-body-phase` (6 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “DARK FOREST DETERRENCE & SURVIVAL VIABILITY (0% TO 100%)” is 8 words ; “III · DIMENSIONAL COLLAPSE CASCADE (10D EDEN TO 0D BIG CR…” is 10 words ; “IRREVERSIBLE WEAPONIZED PHYSICS · COSMIC SPEED OF LIGHT &…” is 9 words
- **LOOK: Jargon** (`3`): “ledger” in 2 places: the sheet’s note, the heading of “II · COSMIC SOCIOLOGY & DETERRENCE MATH” ; “regime” in 4 places: the group of “Silent Cradle”, the group of “Dark Forest Deterrence”, the group of “Fatal Broadcast / Cleansed” and 1 m ; “vector” in 5 places: the sheet’s note, “Dual-Vector Foil”, the note of “Solar Bunker Civilization” and 2 more

**Visual Quality & Composition Standard for `three-body-phase` (`diagram:phase-space`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `three-body-phase`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/three-body.json`.
2. **Protect hard `p25` byte floor**: currently `31,355 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (6 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `three-body-sol` — The Solar System & Bunker Era (P2, `stars`)

- **Directory:** `data/three-body-sol/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Heliocentric orbital chart of the Solar System across all three novels of Cixin Liu’s Remembrance of Earth’s Past (1967 CE through Bunker Era Year 68 / 2400 CE). Planetary orbits from Mercury through Neptune, Pluto’s Earth Civilization Museum, the Main Asteroid Belt, Jovian and Saturnian Bunker Cities, and the Oort Clo…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `63,003 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `57` | `>= 10` | ok | PASS |
| `stops` | `190` | `>= 45` | ok | PASS |
| `passages` | `69` | `>= 15` | ok | PASS |
| `sources` | `9` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 25 (12 major) · estimates: 7 · regions: 9 · titles: 7 · details: 20.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `tb-01.json` | The Three-Body Problem | 17 | 38 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `tb-02.json` | The Dark Forest | 20 | 68 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `tb-03.json` | Death’s End | 20 | 84 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `three-body-sol` (12 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 6 of 17 in “The Three-Body Problem”: Yang Dong, Shen Yufei, Pan Han, Ding Yi, Yang Weining, Lei Zhicheng ; 2 of 20 in “The Dark Forest”: Ye Wenjie, Trisolaran First Fleet ; 4 of 20 in “Death’s End”: Blue Space Crew, Fraisse, Bai Ice, Blue Space
- **LOOK: Source never cited** (`2`): 1 entry in the sources of “The Dark Forest”: 3 https://en.wikipedia.org/wiki/Liu_Cixin ; 1 entry in the sources of “Death’s End”: 4 https://en.wikipedia.org/wiki/Liu_Cixin
- **LOOK: Long caption** (`1`): “Schematic · Heliocentric Orbital Topology (0.4 AU – Oort…” is 8 words
- **LOOK: Long note** (`3`): the note of “Ye Wenjie” in “The Three-Body Problem” is 65 words ; the note of “Luo Ji” in “The Dark Forest” is 47 words ; the note of “Cheng Xin” in “Death’s End” is 47 words
- **LOOK: Jargon** (`2`): “topology” in 1 place: “Schematic · Heliocentric Orbital Topology (0.4 AU – Oort…” ; “vector” in 6 places: the sheet’s note, “Dual-Vector Foil Flattening Vector”, the limits of “Death’s End” and 3 more
- **LOOK: Straight quotes** (`1`): 1 text: “Yang Dong & Ye Wenjie's Grave”

**Visual Quality & Composition Standard for `three-body-sol` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `three-body-sol`:**
1. **Eradicate all 21 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/three-body.json`.
2. **Protect hard `p25` byte floor**: currently `63,003 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“The Three-Body Problem”, “The Dark Forest”, “Death’s End”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (12 total: Journey with one stop, Source never cited, Long caption, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `three-body-timeline` — Remembrance of Earth's Past · Timeline (P2, `timeline:warp`)

- **Directory:** `data/three-body-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** The Table of Eras in Death’s End starts the Galaxy Era in 2273, during Earth’s Broadcast Era. The two histories run concurrently until Earth’s Bunker Era ends in 2400. Chapter dates distinguish the detection outside the Solar System from Singer’s later scene. The scales expand short eras and compress long intervals.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `77,683 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `45` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `24` | `>= 4` | ok | PASS |
| `routes / stops` | `13` routes / `116` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `11` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 45, tracks: 5, links: 24.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-three-body-problem.json` | The Three-Body Problem | 3 | 24 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-02-the-dark-forest.json` | The Dark Forest | 3 | 23 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-03-deaths-end.json` | Death’s End | 7 | 69 | 0 | 8 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `three-body-timeline` (6 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 2 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past, 4 https://en.wikipedia.org/wiki/Dark_forest_h ; 2 entries in the sources of “Death’s End”: 0 https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past, 2 https://scifi.stackexchange.com/
- **LOOK: Long caption** (`1`): “Halo 52h → 286.5 yr & Planet Gray 16d → 18.9M yr” is 9 words
- **LOOK: Jargon** (`3`): “trajectory” in 1 place: the worldLabel of “Staircase goes off course” ; “vector” in 2 places: “Singer Fires Dual-Vector Foil”, “Singer Fires Dual-Vector Foil” ; “witness” in 1 place: the note of “Murder of Ye Zhetai”

**Visual Quality & Composition Standard for `three-body-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `three-body-timeline`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/three-body.json`.
2. **Protect hard `p25` byte floor**: currently `77,683 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“The Three-Body Problem”, “The Dark Forest”, “Death’s End”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/three-body.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/three-body.json` **COMPLETELY REPLACES** the work's object in `data/plates/worlds.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `deaths-end` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 4 places, 2 routes, 7 links.
- **Current `focus`:** The fairy tales travel twice, first through a monitored conversation and then through a committee. The boat’s motion becomes intelligible well before the umbrella does.
- **Current `limit`:** The story world occupies a separate route within Part III. Numbers follow SuperSummary’s chapter divisions. The readings of the riddles are the committee’s developing conclusions.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/deaths-end/part-3-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-dark-forest` (`data/plates/worlds.json`)
- **Current metrics:** 8 events, 3 sources, 3 places, 1 routes, 4 links.
- **Current `focus`:** Two investigations share a gravestone. Luo Ji receives a way to think about distance while the ant cannot retain the whole inscription under its feet.
- **Current `limit`:** The prologue in Joel Martinsen’s translation supplies the ant’s limited view. The cemetery conversation establishes premises for a discipline. Luo Ji draws his strategic conclusions later.
- **Blocked URLs to eradicate (2):** `https://www.litcharts.com/lit/the-dark-forest/themes/survival-vs-morality`, `https://www.supersummary.com/the-dark-forest/prologue-part-1-chapter-1-pages-25-105-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-three-body-problem` (`data/plates/worlds.json`)
- **Current metrics:** 11 events, 4 sources, 4 places, 0 routes, 7 links.
- **Current `focus`:** A search for a quiet observatory site leads to a second Red Coast. Follow the growing gap between what Evans can buy and what he thinks that money can save.
- **Current `limit`:** A study of Ye’s signal exchange and two guides to the English chapter order inform this sequence. The lecture invitation provides a pretext for travel. The passage to the tanker remains untraced.
- **Blocked URLs to eradicate (3):** `https://www.gradesaver.com/the-three-body-problem/study-guide/summary-part-iii-sunset-for-humanity-chapters-26-30`, `https://www.litcharts.com/lit/the-three-body-problem/chapter-23-red-coast-vi`, `https://www.litcharts.com/lit/the-three-body-problem/chapter-27-evans`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/three-body patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worlds.json`, `data/plates/worlds.json`, `docs/readings/worlds.md`, and every existing file in `data/three-body-sol/`, `data/three-body-galaxy/`, `data/three-body-timeline/`, `data/three-body-phase/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/three-body/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/three-body-galaxy/`, `data/three-body-phase/`, `data/three-body-sol/`, `data/three-body-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/three-body.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/three-body.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: three-body-galaxy (stars)
/usr/bin/python3 tools/preview.py --spec data/three-body-galaxy/map.json --out .scratch/three-body-galaxy/full
/usr/bin/python3 tools/preview.py --spec data/three-body-galaxy/map.json --crop 0,0,700,480 --out .scratch/three-body-galaxy/nw
/usr/bin/python3 tools/preview.py --spec data/three-body-galaxy/map.json --crop 700,0,700,480 --out .scratch/three-body-galaxy/ne
/usr/bin/python3 tools/preview.py --spec data/three-body-galaxy/map.json --crop 0,480,700,480 --out .scratch/three-body-galaxy/sw
/usr/bin/python3 tools/preview.py --spec data/three-body-galaxy/map.json --crop 700,480,700,480 --out .scratch/three-body-galaxy/se
/usr/bin/python3 tools/preview.py three-body-galaxy --reader --out .scratch/three-body-galaxy/reader
# Sheet: three-body-phase (diagram:phase-space)
/usr/bin/python3 tools/preview.py --spec data/three-body-phase/map.json --out .scratch/three-body-phase/full
/usr/bin/python3 tools/preview.py --spec data/three-body-phase/map.json --crop 0,0,700,480 --out .scratch/three-body-phase/nw
/usr/bin/python3 tools/preview.py --spec data/three-body-phase/map.json --crop 700,0,700,480 --out .scratch/three-body-phase/ne
/usr/bin/python3 tools/preview.py --spec data/three-body-phase/map.json --crop 0,480,700,480 --out .scratch/three-body-phase/sw
/usr/bin/python3 tools/preview.py --spec data/three-body-phase/map.json --crop 700,480,700,480 --out .scratch/three-body-phase/se
/usr/bin/python3 tools/preview.py three-body-phase --reader --out .scratch/three-body-phase/reader
# Sheet: three-body-sol (stars)
/usr/bin/python3 tools/preview.py --spec data/three-body-sol/map.json --out .scratch/three-body-sol/full
/usr/bin/python3 tools/preview.py --spec data/three-body-sol/map.json --crop 0,0,700,480 --out .scratch/three-body-sol/nw
/usr/bin/python3 tools/preview.py --spec data/three-body-sol/map.json --crop 700,0,700,480 --out .scratch/three-body-sol/ne
/usr/bin/python3 tools/preview.py --spec data/three-body-sol/map.json --crop 0,480,700,480 --out .scratch/three-body-sol/sw
/usr/bin/python3 tools/preview.py --spec data/three-body-sol/map.json --crop 700,480,700,480 --out .scratch/three-body-sol/se
/usr/bin/python3 tools/preview.py three-body-sol --reader --out .scratch/three-body-sol/reader
# Sheet: three-body-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/three-body-timeline/map.json --out .scratch/three-body-timeline/full
/usr/bin/python3 tools/preview.py --spec data/three-body-timeline/map.json --crop 0,0,700,480 --out .scratch/three-body-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/three-body-timeline/map.json --crop 700,0,700,480 --out .scratch/three-body-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/three-body-timeline/map.json --crop 0,480,700,480 --out .scratch/three-body-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/three-body-timeline/map.json --crop 700,480,700,480 --out .scratch/three-body-timeline/se
/usr/bin/python3 tools/preview.py three-body-timeline --reader --out .scratch/three-body-timeline/reader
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
}' three-body-sol three-body-galaxy three-body-timeline three-body-phase

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/three-body-sol/map.json
/usr/bin/node tools/check.js --spec data/three-body-galaxy/map.json
/usr/bin/node tools/check.js --spec data/three-body-timeline/map.json
/usr/bin/node tools/check.js --spec data/three-body-phase/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/three-body-sol/map.json --json
/usr/bin/node tools/review.js --spec data/three-body-galaxy/map.json --json
/usr/bin/node tools/review.js --spec data/three-body-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/three-body-phase/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/three-body.test.js

# 8. Validate patches/three-body.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/three-body.json","utf8"));
if(p.group!=="three-body")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/three-body.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worlds.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `three-body-galaxy` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `three-body-phase` (`diagram:phase-space`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `three-body-sol` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `three-body-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `deaths-end`:** Complete replacement plate submitted in `patches/three-body.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-dark-forest`:** Complete replacement plate submitted in `patches/three-body.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-three-body-problem`:** Complete replacement plate submitted in `patches/three-body.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `the-three-body-problem` `field`:** Blocked URL replaced in `patches/three-body.json` (preserving category `Encounters and relationships`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Work `the-dark-forest` `field`:** Blocked URL replaced in `patches/three-body.json` (preserving category `Encounters and relationships`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Work `deaths-end` `field`:** Blocked URL replaced in `patches/three-body.json` (preserving category `Encounters and relationships`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/three-body/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/three-body.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/three-body.json` (NEVER `tools/kit/write.js` or shared register files).
