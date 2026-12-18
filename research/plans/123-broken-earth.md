# Plan 123: The Broken Earth (`broken-earth`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `123 / 146` |
| **Source Group** | `broken-earth` (The Broken Earth) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 3 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **93 file occurrence(s)** across 52 unique sheet URL(s), 3 flagged plate(s), and 3 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/broken-earth.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/broken-earth/` | **P2 (thin)** | `be-01.json` (11.9 KiB), `be-02.json` (9.6 KiB), `be-03.json` (13.3 KiB), `geography.json` (5.5 KiB), `land.json` (81.5 KiB), `map.json` (0.4 KiB), `passages.json` (7.5 KiB), `places.json` (15.6 KiB) | `148,783 B` |
| `data/broken-earth-genealogy/` | **P2 (thin)** | `geography.json` (61.5 KiB), `lineages.json` (3.6 KiB), `map.json` (0.4 KiB), `places.json` (0.5 KiB) | `67,585 B` |
| `data/broken-earth-timeline/` | **P2 (thin)** | `geography.json` (52.7 KiB), `map.json` (0.4 KiB), `places.json` (0.3 KiB), `vol-01-the-fifth-season.json` (6.2 KiB), `vol-02-the-obelisk-gate.json` (2.6 KiB), `vol-03-the-stone-sky.json` (3.4 KiB) | `67,118 B` |

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/broken-earth.json` (write `{"group":"broken-earth"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/broken-earth.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`broken-earth`** (`land`): preserve sheet ID `broken-earth`, book title(s) [“The Fifth Season”, “The Obelisk Gate”, “The Stone Sky”], and every valid existing ID (37 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-earth-genealogy`** (`genealogy`): preserve sheet ID `broken-earth-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (46 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-earth-timeline`** (`timeline:warp`): preserve sheet ID `broken-earth-timeline`, book title(s) [“The Fifth Season”, “The Obelisk Gate”, “The Stone Sky”], and every valid existing ID (40 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-fifth-season` | The Fifth Season | N. K. Jemisin | The Broken Earth | `direct` | `broken-earth` / The Fifth Season | 12 / 12 | **BLOCKED — MUST REPLACE** |
| 2 | `the-obelisk-gate` | The Obelisk Gate | N. K. Jemisin | The Broken Earth | `direct` | `broken-earth` / The Obelisk Gate | 12 / 12 | **BLOCKED — MUST REPLACE** |
| 3 | `the-stone-sky` | The Stone Sky | N. K. Jemisin | The Broken Earth | `direct` | `broken-earth` / The Stone Sky | 15 / 15 | **BLOCKED — MUST REPLACE** |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-fifth-season` — *The Fifth Season*
- **BLOCKED `work.field` (MUST FIX via `patches/broken-earth.json`):** Category `Kinds and names` currently cites `LitCharts · Kirkhusa term analysis and chapter 10 timeline` (https://www.litcharts.com/lit/the-fifth-season/terms/kirkhusa) — blocked domain(s): `litcharts.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Kinds and names`, and write the matching one-line `docs/readings/fantastic.md` prose update in `.scratch/report.md`.

#### `the-obelisk-gate` — *The Obelisk Gate*
- **BLOCKED `work.field` (MUST FIX via `patches/broken-earth.json`):** Category `Encounters and relationships` currently cites `SuperSummary · chapter 19 recap, siege of Castrima` (https://www.supersummary.com/the-obelisk-gate/chapters-17-20-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/fantastic.md` prose update in `.scratch/report.md`.

#### `the-stone-sky` — *The Stone Sky*
- **BLOCKED `work.field` (MUST FIX via `patches/broken-earth.json`):** Category `Development and transformation` currently cites `SuperSummary · Interlude 6, chapter 14 and coda · chapter summaries` (https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Development and transformation`, and write the matching one-line `docs/readings/fantastic.md` prose update in `.scratch/report.md`.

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
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-frames.json` | 15.0 KiB | JSON keys: title, targets[5], summary, confidence, scope, evidenceKey{4}, sources[10], citations[10], claims[9], identityBindings[2] |
| `research/chronology/order-frames.md` | 7.3 KiB | Names, objects and the dates inside books · Three ways of preserving sequence · Evidence by passage · Tests · Source key |
| `research/chronology/projections.json` | 25.3 KiB | JSON keys: title, targets[5], confidence, summary, snapshot, evidence, basis, baseline{5}, sources[9], correction{9} |
| `research/chronology/projections.md` | 2.8 KiB | Two orders, five plots and a chapter inversion · A reproducible correction · Reading tests |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/broken-earth-genealogy.json` | 63.6 KiB | JSON keys: id, title, summary, baseline, confidence, targets[3], citations[15], witnesses{60}, eras[4], gates[12] |
| `research/companions-v3/lineages/broken-earth-genealogy.md` | 4.6 KiB | The Broken Earth / Who teaches the children? · Reading the diagram · Integration · Evidence limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-traces.json` | 56.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[10], citations[10], plates[5] |
| `research/diagrams-v2/plates-traces.md` | 13.2 KiB | Traces · What survives a broken sequence · Rifters · Two ways to count five years · Broken Earth · Voices bracketing an interlude · Bas-Lag · A credential acquired in arrears · Between Two Fires · Bread, burial and the barn · Zafón · Copies that carry messages · Testing the projection · Editions and supporting sources |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (26, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`, `narrative-projections.json`, `narrative-projections.md`
- `research/scenes-v2/`: `broken-earth.json`, `broken-earth.md`
- `research/ui-presentation/`: `controls.json`, `controls.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Fifth%20Season%20N.%20K.%20Jemisin` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 93 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `broken-earth` | data/broken-earth/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth` | data/broken-earth/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fifth_Season_(novel)` |
| Sheet `broken-earth` | data/broken-earth/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Obelisk_Gate` |
| Sheet `broken-earth` | data/broken-earth/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Stone_Sky` |
| Sheet `broken-earth` | data/broken-earth/be-01.json (“The Fifth Season”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fifth_Season_(novel)` |
| Sheet `broken-earth` | data/broken-earth/be-01.json (“The Fifth Season”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth` | data/broken-earth/be-01.json (“The Fifth Season”) -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/tonkee-binof-leadership-yumenes` |
| Sheet `broken-earth` | data/broken-earth/be-01.json (“The Fifth Season”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-21-you-re-getting-the-band-back-together` |
| Sheet `broken-earth` | data/broken-earth/be-02.json (“The Obelisk Gate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Obelisk_Gate` |
| Sheet `broken-earth` | data/broken-earth/be-02.json (“The Obelisk Gate”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth` | data/broken-earth/be-02.json (“The Obelisk Gate”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/summary/` |
| Sheet `broken-earth` | data/broken-earth/be-02.json (“The Obelisk Gate”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapters-9-11-summary/` |
| Sheet `broken-earth` | data/broken-earth/be-03.json (“The Stone Sky”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Stone_Sky` |
| Sheet `broken-earth` | data/broken-earth/be-03.json (“The Stone Sky”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth` | data/broken-earth/be-03.json (“The Stone Sky”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapters-9-11-summary/` |
| Sheet `broken-earth` | data/broken-earth/be-03.json (“The Stone Sky”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/` |
| Sheet `broken-earth` | data/broken-earth/be-03.json (“The Stone Sky”) -> sources[8] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapters-3-5-summary/` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[0] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-2-damaya-in-winters-past` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-4-syenite-cut-and-polished` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-8-syenite-on-the-highroad` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-16-syen-in-the-hidden-land` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-20-syenite-stretched-and-snapped-back` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-22-syenite-fractured` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-23-you-re-all-you-need` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/essun-damaya-syenite` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/alabaster` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/corundum` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[11] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/innon-resistant-meov` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/tonkee-binof-leadership-yumenes` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/the-node-maintainer` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/lerna` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Obelisk_Gate` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Stone_Sky` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[0] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/essun-damaya-syenite` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-2-damaya-in-winters-past` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/corundum` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/innon-resistant-meov` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/alabaster` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/tonkee-binof-leadership-yumenes` |
| Sheet `broken-earth-genealogy` | data/broken-earth-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Stone_Sky` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fifth_Season_(novel)` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Obelisk_Gate` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Stone_Sky` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-1-you-at-the-end` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-2-damaya-in-winters-past` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-8-syenite-on-the-highroad` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[11] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-13-you-re-on-the-trail` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-17-damaya-in-finality` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-18-you-discover-wonders-down-below` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/essun-damaya-syenite` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[15] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-23-you-re-all-you-need` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[16] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/chapters-17-20-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[18] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/prologue-interlude-1-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[19] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapters-9-11-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[20] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[21] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/summary` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[22] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/chapters-9-12-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[23] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/chapters-13-16-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[24] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-4-syenite-cut-and-polished` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[25] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-6-damaya-grinding-to-a-halt` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[26] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-12-syenite-finds-a-new-toy` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[27] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-14-syenite-breaks-her-toys` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/geography.json -> sources[28] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-22-syenite-fractured` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-1-you-at-the-end` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-2-damaya-in-winters-past` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-8-syenite-on-the-highroad` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-13-you-re-on-the-trail` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-17-damaya-in-finality` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-18-you-discover-wonders-down-below` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/characters/essun-damaya-syenite` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-01-the-fifth-season.json (“The Fifth Season”) -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-23-you-re-all-you-need` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-02-the-obelisk-gate.json (“The Obelisk Gate”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-02-the-obelisk-gate.json (“The Obelisk Gate”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-02-the-obelisk-gate.json (“The Obelisk Gate”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/chapters-17-20-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-03-the-stone-sky.json (“The Stone Sky”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Broken_Earth` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-03-the-stone-sky.json (“The Stone Sky”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/prologue-interlude-1-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-03-the-stone-sky.json (“The Stone Sky”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapters-9-11-summary/` |
| Sheet `broken-earth-timeline` | data/broken-earth-timeline/vol-03-the-stone-sky.json (“The Stone Sky”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/` |
| Plate `the-fifth-season` | data/plates/fantastic.json -> the-fifth-season.sources[0] (1-based #1; cited by #1 (Essun · discovery: One child missing), #2 (Damaya · removal: An escort), #3 (Syenite · assignment: A prescribed pairing), #5 (Allia: A discovery), #10 (Syenite · refuge: A household), #12 (Meov · loss: A broken family)) | `supersummary.com` | `https://www.supersummary.com/the-fifth-season/summary/` |
| Plate `the-fifth-season` | data/plates/fantastic.json -> the-fifth-season.sources[1] (1-based #2; cited by #4 (10 · after the kirkhusa: A new guide)) | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/terms/kirkhusa` |
| Plate `the-fifth-season` | data/plates/fantastic.json -> the-fifth-season.sources[2] (1-based #3; cited by #6 (17 · gesture: A shape), #7 (17 · confidence: A name), #8 (17 · descent: Another hexagon), #9 (17 · discovery: A defence)) | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-17-damaya-in-finality` |
| Plate `the-fifth-season` | data/plates/fantastic.json -> the-fifth-season.sources[3] (1-based #4; cited by #11 (21 · recognition: A familiar face)) | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/chapter-21-you-re-getting-the-band-back-together` |
| Plate `the-obelisk-gate` | data/plates/fantastic.json -> the-obelisk-gate.sources[1] (1-based #2; cited by #4 (Southern road: The Rift), #5 (Essun · instruction: A different remedy), #6 (Nassun · arrival: A teacher), #7 (Nassun · obelisk: A loss of control), #9 (Return journey: Steel’s proposal), #10 (Siege · internal crisis: A reminder of Uche), #12 (Gate: A trace)) | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/summary/` |
| Plate `the-obelisk-gate` | data/plates/fantastic.json -> the-obelisk-gate.sources[3] (1-based #4; cited by #11 (19 · external threat: The cost of defence)) | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/chapters-17-20-summary/` |
| Plate `the-stone-sky` | data/plates/fantastic.json -> the-stone-sky.sources[1] (1-based #2; cited by #2 (9 · travel: One company), #3 (10 · crossing: An intervention)) | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapters-9-11-summary/` |
| Plate `the-stone-sky` | data/plates/fantastic.json -> the-stone-sky.sources[2] (1-based #3; cited by #4 (12 · arrival: An occupied room), #5 (12 · books: A readable journal), #6 (12 · observation: A first sight), #7 (12 · consultation: The cost of preserving a life), #8 (Interlude 6: A divided resolve), #9 (13 · preparation: A spare key), #15 (Coda: A listener)) | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/` |
| Work `the-fifth-season` field | data/works/fantastic.json -> the-fifth-season.field (“Kinds and names”) | `litcharts.com` | `https://www.litcharts.com/lit/the-fifth-season/terms/kirkhusa` |
| Work `the-obelisk-gate` field | data/works/fantastic.json -> the-obelisk-gate.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/the-obelisk-gate/chapters-17-20-summary/` |
| Work `the-stone-sky` field | data/works/fantastic.json -> the-stone-sky.field (“Development and transformation”) | `supersummary.com` | `https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/broken-earth.json`, create `.scratch/broken-earth/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~128 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `broken-earth` | `land` | `orig` | **P2 (thin)** | `148,783 B` | `74,602 B` | `135,825 B` | `1.000` | 10 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `broken-earth-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `67,585 B` | `40,861 B` | `55,608 B` | `1.000` | 17 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |
| `broken-earth-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `67,118 B` | `53,907 B` | `68,539 B` | `1.000` | 25 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `broken-earth` — The Stillness (P2, `land`)

- **Directory:** `data/broken-earth/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Cartographic reconstruction of N. K. Jemisin’s single pole-to-pole supercontinent The Stillness, with Yumenes, Allia, Meov and Tirimo placed roughly as on Tim Paul’s map in The Fifth Season. The coastline, the course of the Rift and every other position are this atlas’s own. Dashed fault lines trace the Great Rift torn…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `148,783 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `70` | `>= 8` | ok | PASS |
| `stops` | `283` | `>= 40` | ok | PASS |
| `passages` | `45` | `>= 18` | ok | PASS |
| `sources` | `6` | `>= 5` | ok | PASS |
| `relief` | `40` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `8` (20 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 37 (11 major) · estimates: 14 · regions: 10 · titles: 27 · details: 24 · rivers: 12, hills: 10, ridges: 18.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `be-01.json` | The Fifth Season | 24 | 95 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `be-02.json` | The Obelisk Gate | 21 | 69 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `be-03.json` | The Stone Sky | 25 | 119 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `broken-earth` (6 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 3 of 24 in “The Fifth Season”: Feldspar, Uche, Berna ; 1 of 21 in “The Obelisk Gate”: Umber ; 1 of 25 in “The Stone Sky”: Antimony
- **LOOK: Place no journey visits** (`1`): 8 places: “Imperial Palace”, “West Coastals”, “Deadciv Obelisk Socket”, “Nomidlat Crossroads”, “Arctic Rim Watch”, “Arctic Deadciv Spire”, “
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Tonkee” in “The Stone Sky”
- **LOOK: Straight quotes** (`1`): 1 text: “Lerna's Clinic”

**Visual Quality & Composition Standard for `broken-earth` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `broken-earth`:**
1. **Eradicate all 17 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/broken-earth.json`.
2. **Protect hard `p25` byte floor**: currently `148,783 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“The Fifth Season”, “The Obelisk Gate”, “The Stone Sky”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Journey with one stop, Place no journey visits, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `broken-earth-genealogy` — The Broken Earth · Genealogy (P2, `genealogy`)

- **Directory:** `data/broken-earth-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Damaya, Syenite and Essun are one woman, and her life runs down the middle. Each name has its own family beside it. Syl Anagist, forty thousand years earlier, is on the left, and Earth and its Guardians are on the right. A question mark or a paler line means that the books hint at something or the guides disagree about…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `67,585 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `5` | `>= 4` | ok | PASS |
| `stops` | `33` | `>= 20` | ok | PASS |
| `sources` | `36` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `67,585 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `17` | `0` | **remove 17 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** nodes: 46, unions: 5, houses: 5, edges: 40.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 5 | 33 | 0 | 17 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `broken-earth-genealogy` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “Lineages & Key Threads”: 4 https://www.litcharts.com/lit/the-fifth-season/characters/alabaster
- **LOOK: Long note** (`2`): the note of “Alabaster” is 51 words ; the note of “Essun” is 46 words

**Visual Quality & Composition Standard for `broken-earth-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `broken-earth-genealogy`:**
1. **Eradicate all 24 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/broken-earth.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `67,585 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `broken-earth-timeline` — The Broken Earth · Timeline (P2, `timeline:warp`)

- **Directory:** `data/broken-earth-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Read left to right for the order of the selected scenes within each book. Vertical position follows the characters’ lives and the history of the Stillness. Spacing within each book marks the sequence of selected scenes. Each volume arc follows the reading order. Individual routes follow a life in story time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `67,118 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `40` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `14` | `>= 4` | ok | PASS |
| `routes / stops` | `22` routes / `133` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `33` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `25` | `0` | **remove 25 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 40, tracks: 4, links: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-fifth-season.json` | The Fifth Season | 10 | 70 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `vol-02-the-obelisk-gate.json` | The Obelisk Gate | 5 | 27 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-03-the-stone-sky.json` | The Stone Sky | 7 | 36 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `broken-earth-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 3 entries in geography.sources: 0 https://en.wikipedia.org/wiki/The_Broken_Earth, 4 https://thebrokenearth.fandom.com/wiki/The_Stillness, 5
- **LOOK: Jargon** (`1`): “witness” in 2 places: “Another witness”, “Another witness”

**Visual Quality & Composition Standard for `broken-earth-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `broken-earth-timeline`:**
1. **Eradicate all 41 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/broken-earth.json`.
2. **Protect hard `p25` byte floor**: currently `67,118 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“The Fifth Season”, “The Obelisk Gate”, “The Stone Sky”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/broken-earth.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/broken-earth.json` **COMPLETELY REPLACES** the work's object in `data/plates/fantastic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-fifth-season` (`data/plates/fantastic.json`)
- **Current metrics:** 12 events, 4 sources, 7 places, 2 routes, 11 links.
- **Current `focus`:** Binof makes a shape with her hands. Damaya can supply the missing dimension because she has sensed an absence in the middle of a building. Much later one of the girls will recognize the other inside another hollow.
- **Current `limit`:** Chapter accounts trace the chamber and later recognition. The household links unite Damaya, Syenite and Essun under one name only after the disclosure. Binof gives Yumenes as her affiliation in chapter 17.
- **Blocked URLs to eradicate (4):** `https://www.litcharts.com/lit/the-fifth-season/chapter-17-damaya-in-finality`, `https://www.litcharts.com/lit/the-fifth-season/chapter-21-you-re-getting-the-band-back-together`, `https://www.litcharts.com/lit/the-fifth-season/terms/kirkhusa`, `https://www.supersummary.com/the-fifth-season/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-obelisk-gate` (`data/plates/fantastic.json`)
- **Current metrics:** 12 events, 4 sources, 4 places, 3 routes, 8 links.
- **Current `focus`:** Jija hopes for a cure. Schaffa offers acceptance. The difference matters to Nassun long before either she or her mother understands what the other might do with the obelisks.
- **Current `limit`:** The opening preview lets us follow the diamond without assigning that knowledge to Nassun. The alternating journeys and siege follow chapter guides. Two separate crises cost Castrima a teacher and then its home.
- **Blocked URLs to eradicate (2):** `https://www.supersummary.com/the-obelisk-gate/chapters-17-20-summary/`, `https://www.supersummary.com/the-obelisk-gate/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-stone-sky` (`data/plates/fantastic.json`)
- **Current metrics:** 15 events, 6 sources, 6 places, 0 routes, 10 links.
- **Current `focus`:** A journal in an apparently deserted apartment provides Nassun with a route into the obelisk network. The reader reaches her final choice through several abandoned plans, each a different answer to Schaffa’s pain.
- **Current `limit`:** Chapter accounts and quoted rereadings distinguish removal of the corestone from an earlier attempt. The attack happens in transit. Arrival reveals who is missing, while the later negotiations take place after the Moon returns.
- **Blocked URLs to eradicate (2):** `https://www.supersummary.com/the-stone-sky/chapter-12-coda-summary/`, `https://www.supersummary.com/the-stone-sky/chapters-9-11-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/broken-earth patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/broken-earth/`, `data/broken-earth-genealogy/`, `data/broken-earth-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/broken-earth/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/broken-earth/`, `data/broken-earth-genealogy/`, `data/broken-earth-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/broken-earth.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: broken-earth (land)
/usr/bin/python3 tools/preview.py --spec data/broken-earth/map.json --out .scratch/broken-earth/full
/usr/bin/python3 tools/preview.py --spec data/broken-earth/map.json --crop 0,0,700,480 --out .scratch/broken-earth/nw
/usr/bin/python3 tools/preview.py --spec data/broken-earth/map.json --crop 700,0,700,480 --out .scratch/broken-earth/ne
/usr/bin/python3 tools/preview.py --spec data/broken-earth/map.json --crop 0,480,700,480 --out .scratch/broken-earth/sw
/usr/bin/python3 tools/preview.py --spec data/broken-earth/map.json --crop 700,480,700,480 --out .scratch/broken-earth/se
/usr/bin/python3 tools/preview.py broken-earth --reader --out .scratch/broken-earth/reader
# Sheet: broken-earth-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/broken-earth-genealogy/map.json --out .scratch/broken-earth-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/broken-earth-genealogy/map.json --crop 0,0,700,480 --out .scratch/broken-earth-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/broken-earth-genealogy/map.json --crop 700,0,700,480 --out .scratch/broken-earth-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/broken-earth-genealogy/map.json --crop 0,480,700,480 --out .scratch/broken-earth-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/broken-earth-genealogy/map.json --crop 700,480,700,480 --out .scratch/broken-earth-genealogy/se
/usr/bin/python3 tools/preview.py broken-earth-genealogy --reader --out .scratch/broken-earth-genealogy/reader
# Sheet: broken-earth-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/broken-earth-timeline/map.json --out .scratch/broken-earth-timeline/full
/usr/bin/python3 tools/preview.py --spec data/broken-earth-timeline/map.json --crop 0,0,700,480 --out .scratch/broken-earth-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/broken-earth-timeline/map.json --crop 700,0,700,480 --out .scratch/broken-earth-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/broken-earth-timeline/map.json --crop 0,480,700,480 --out .scratch/broken-earth-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/broken-earth-timeline/map.json --crop 700,480,700,480 --out .scratch/broken-earth-timeline/se
/usr/bin/python3 tools/preview.py broken-earth-timeline --reader --out .scratch/broken-earth-timeline/reader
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
}' broken-earth broken-earth-genealogy broken-earth-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/broken-earth/map.json
/usr/bin/node tools/check.js --spec data/broken-earth-genealogy/map.json
/usr/bin/node tools/check.js --spec data/broken-earth-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/broken-earth/map.json --json
/usr/bin/node tools/review.js --spec data/broken-earth-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/broken-earth-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 8. Validate patches/broken-earth.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/broken-earth.json","utf8"));
if(p.group!=="broken-earth")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/broken-earth.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `broken-earth` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `broken-earth-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `broken-earth-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-fifth-season`:** Complete replacement plate submitted in `patches/broken-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-obelisk-gate`:** Complete replacement plate submitted in `patches/broken-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-stone-sky`:** Complete replacement plate submitted in `patches/broken-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `the-fifth-season` `field`:** Blocked URL replaced in `patches/broken-earth.json` (preserving category `Kinds and names`) with matching `docs/readings/fantastic.md` prose documented in `.scratch/report.md`.
- [ ] **Work `the-obelisk-gate` `field`:** Blocked URL replaced in `patches/broken-earth.json` (preserving category `Encounters and relationships`) with matching `docs/readings/fantastic.md` prose documented in `.scratch/report.md`.
- [ ] **Work `the-stone-sky` `field`:** Blocked URL replaced in `patches/broken-earth.json` (preserving category `Development and transformation`) with matching `docs/readings/fantastic.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/broken-earth/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/broken-earth.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/broken-earth.json` (NEVER `tools/kit/write.js` or shared register files).
