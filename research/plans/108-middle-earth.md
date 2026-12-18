# Plan 108: The Lord of the Rings (`middle-earth`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `108 / 146` |
| **Source Group** | `middle-earth` (The Lord of the Rings) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `epic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **8** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**3 failing** to expand/remediate; **2 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/epic.json`) |
| **Blocked Citations to Eradicate** | **8 file occurrence(s)** across 7 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/middle-earth.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/epic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/middle-earth.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/middle-earth/` | **P2 (thin)** | `geography.json` (1.2 KiB), `hobbit.json` (19.3 KiB), `land.json` (77.3 KiB), `map.json` (0.4 KiB), `passages.json` (21.8 KiB), `places.json` (26.3 KiB), `rings-01.json` (38.8 KiB), `rings-02.json` (31.2 KiB), `rings-03.json` (67.2 KiB) | `290,329 B` |
| `data/middle-earth-beleriand/` | **P1 (thin)** | `geography.json` (1.5 KiB), `land.json` (6.8 KiB), `map.json` (0.5 KiB), `passages.json` (11.0 KiB), `places.json` (8.7 KiB), `silm-01.json` (16.8 KiB), `silm-02.json` (7.7 KiB), `silm-03.json` (9.1 KiB), `silm-04.json` (8.1 KiB) | `71,751 B` |
| `data/middle-earth-genealogy/` | PASS (protect) | `geography.json` (63.7 KiB), `lineages.json` (4.7 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `70,874 B` |
| `data/middle-earth-timeline/` | **P2 (thin)** | `geography.json` (86.3 KiB), `map.json` (0.7 KiB), `places.json` (0.5 KiB), `vol-01-the-silmarillion-quenta-silmarillion.json` (3.5 KiB), `vol-02-beren-and-luthien.json` (1.5 KiB), `vol-03-the-children-of-hurin.json` (1.1 KiB), `vol-04-the-fall-of-gondolin.json` (1.1 KiB), `vol-05-the-hobbit.json` (1.5 KiB), `vol-06-the-fellowship-of-the-ring.json` (3.3 KiB), `vol-07-the-two-towers.json` (1.0 KiB), `vol-08-the-return-of-the-king.json` (3.7 KiB) | `106,774 B` |
| `data/middle-earth-mandala/` | PASS (protect) | `geography.json` (27.7 KiB), `map.json` (0.6 KiB) | `29,018 B` |

- **Group Focused Test(s):** `tests/middle-earth.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/middle-earth.json` (write `{"group":"middle-earth"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/epic.json`, `data/works/epic.json`, `docs/readings/epic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/middle-earth.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`middle-earth`** (`land`): preserve sheet ID `middle-earth`, book title(s) [“The Hobbit”, “The Fellowship of the Ring”, “The Two Towers”, “The Return of the King”], and every valid existing ID (40 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`middle-earth-beleriand`** (`land`): preserve sheet ID `middle-earth-beleriand`, book title(s) [“The Silmarillion (Quenta Silmarillion)”, “Beren and Lúthien”, “The Children of Húrin”, “The Fall of Gondolin”], and every valid existing ID (22 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`middle-earth-genealogy`** (`genealogy`): preserve sheet ID `middle-earth-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (48 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`middle-earth-timeline`** (`timeline:braid`): preserve sheet ID `middle-earth-timeline`, book title(s) [“The Silmarillion (Quenta Silmarillion)”, “Beren and Lúthien”, “The Children of Húrin”, “The Fall of Gondolin”, “The Hobbit”, “The Fellowship of the Ring”, “The Two Towers”, “The Return of the King”], and every valid existing ID (63 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`middle-earth-mandala`** (`diagram:mandala`): preserve sheet ID `middle-earth-mandala`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **8 work(s)** in subject `epic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-silmarillion-quenta-silmarillion` | The Silmarillion (Quenta Silmarillion) | J. R. R. Tolkien | The Silmarillion | `direct` | `middle-earth-beleriand` / The Silmarillion (Quenta Silmarillion) | 13 / 13 | clean |
| 2 | `beren-and-luthien` | Beren and Lúthien | J. R. R. Tolkien | The Great Tales | `direct` | `middle-earth-timeline` / Beren and Lúthien | 10 / 10 | clean |
| 3 | `the-children-of-hurin` | The Children of Húrin | J. R. R. Tolkien | The Great Tales | `direct` | `middle-earth-beleriand` / The Children of Húrin | 11 / 11 | clean |
| 4 | `the-fall-of-gondolin` | The Fall of Gondolin | J. R. R. Tolkien | The Great Tales | `direct` | `middle-earth-beleriand` / The Fall of Gondolin | 10 / 10 | clean |
| 5 | `the-hobbit` | The Hobbit | J. R. R. Tolkien | Middle-earth · The Hobbit | `direct` | `middle-earth` / The Hobbit | 12 / 12 | clean |
| 6 | `the-fellowship-of-the-ring` | The Fellowship of the Ring | J. R. R. Tolkien | The Lord of the Rings | `direct` | `middle-earth` / The Fellowship of the Ring | 10 / 10 | clean |
| 7 | `the-two-towers` | The Two Towers | J. R. R. Tolkien | The Lord of the Rings | `direct` | `middle-earth` / The Two Towers | 10 / 10 | clean |
| 8 | `the-return-of-the-king` | The Return of the King | J. R. R. Tolkien | The Lord of the Rings | `direct` | `middle-earth` / The Return of the King | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-silmarillion-quenta-silmarillion` — *The Silmarillion (Quenta Silmarillion)*
- **`work.field` (clean):** `Habitats and boundaries` — Tolkien Gateway · Anfauglith, summary citing Quenta Silmarillion chapters 18 and 20 (<https://tolkiengateway.net/wiki/Anfauglith>)

#### `beren-and-luthien` — *Beren and Lúthien*
- **`work.field` (clean):** `Another question` — Tolkien Library · Beren and Lúthien review, The cats are worth meeting and note 4 (<https://tolkienlibrary.com/booksbytolkien-berenandluthien>)

#### `the-children-of-hurin` — *The Children of Húrin*
- **`work.field` (clean):** `Encounters and relationships` — Tolkien Gateway · The Coming of Glaurung, chapter 16 synopsis (<https://tolkiengateway.net/wiki/The_Coming_of_Glaurung>)

#### `the-fall-of-gondolin` — *The Fall of Gondolin*
- **`work.field` (clean):** `Encounters and relationships` — Tolkien Library review · The Last Version, Ivrin, note 6 (<https://tolkienlibrary.com/booksbytolkien-fallofgondolin>)

#### `the-hobbit` — *The Hobbit*
- **`work.field` (clean):** `Habitats and boundaries` — American Literature · The Hobbit, chapter 8, Flies and Spiders · chapter summary (<https://americanliterature.com/author/jrr-tolkien/book/the-hobbit/chapter-8-flies-and-spiders>)

#### `the-fellowship-of-the-ring` — *The Fellowship of the Ring*
- **`work.field` (clean):** `Kinds and names` — Chinn and Thompson · Tolkien’s Ithilien and the Landscape of the Ancient Mediterranean · analysis of the winter bloom at Cerin Amroth (<https://d-nb.info/129581160X/34>)

#### `the-two-towers` — *The Two Towers*
- **`work.field` (clean):** `Habitats and boundaries` — An Unexpected Journal · Peak Middle-earth · IV.4, Ithilien passage and commentary (<https://anunexpectedjournal.com/peak-middle-earth-why-mount-doom-is-not-the-climax-of-the-lord-of-the-rings/>)

#### `the-return-of-the-king` — *The Return of the King*
- **`work.field` (clean):** `Encounters and relationships` — Tolkien Gateway · The Party Tree, History · summary of Book VI, chapters 8 and 9 (<https://tolkiengateway.net/wiki/Party_Tree>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **54 linked research file(s)**:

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
| `research/chronology/order-parallel-books.json` | 16.8 KiB | JSON keys: title, targets[2], summary, confidence, scope, evidenceKey{4}, sources[12], citations[12], claims[7], occurrences[34] |
| `research/chronology/order-parallel-books.md` | 6.5 KiB | When parallel chapters share a day or a scene · Reading the two sequences · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/castle-cutaways.json` | 52.8 KiB | JSON keys: title, summary, confidence, targets[4], baseline, citations[10], sheets[2], selfCheck |
| `research/companions-v2/castle-cutaways.md` | 4.5 KiB | Who can get through? · Gormenghast · Minas Tirith and Moria · Drawing and interaction |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/craft/print-editions.json` | 49.1 KiB | JSON keys: title, targets[5], summary, confidence, sources[18], citations[18], conventions{4}, evidence[4], plans[3], examples[5] |
| `research/craft/print-editions.md` | 9.5 KiB | From a settled view to a measured wall folio · One master, three compositions · Freeze the dynamic reading · Press and proof · A wall from smaller sheets · What the archive can claim |

**Additional linked research files (36, grouped by directory):**
- `research/diagrams/`: `plates-orders.json`, `plates-orders.md`
- `research/diagrams-v3/`: `ephemeris.json`, `ephemeris.md`
- `research/genealogy/`: `form-windows.json`, `form-windows.md`, `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`, `narrative-projections.json`, `narrative-projections.md`, `scale-breaks.json`, `scale-breaks.md`
- `research/scenes-v2/`: `middle-earth.json`, `middle-earth.md`
- `research/ui-presentation/`: `labels-and-export.json`, `labels-and-export.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Silmarillion%20(Quenta%20Silmarillion)%20J.%20R.%20R.%20Tolkien` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 8 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `middle-earth` | data/middle-earth/hobbit.json (“The Hobbit”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Hobbit` |
| Sheet `middle-earth-beleriand` | data/middle-earth-beleriand/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Beleriand` |
| Sheet `middle-earth-beleriand` | data/middle-earth-beleriand/silm-01.json (“The Silmarillion (Quenta Silmarillion)”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Silmarillion` |
| Sheet `middle-earth-beleriand` | data/middle-earth-beleriand/silm-02.json (“Beren and Lúthien”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Beren_and_L%C3%BAthien` |
| Sheet `middle-earth-beleriand` | data/middle-earth-beleriand/silm-03.json (“The Children of Húrin”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Children_of_H%C3%BArin` |
| Sheet `middle-earth-beleriand` | data/middle-earth-beleriand/silm-04.json (“The Fall of Gondolin”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Gondolin` |
| Sheet `middle-earth-timeline` | data/middle-earth-timeline/geography.json -> sources[29] | `litcharts.com` | `https://www.litcharts.com/lit/the-silmarillion/chapter-24-of-the-voyage-of-earendil-and-the-war-of-wrath` |
| Plate `the-children-of-hurin` | data/plates/epic.json -> the-children-of-hurin.sources[0] (1-based #1; cited by #1 (Chs. 1–3: The captive father), #2 (Chs. 4–5: A king’s fosterling), #4 (Ch. 7: A house shared under duress), #7 (Ch. 11: The bridge stands), #8 (Chs. 12–13: A rescue too late), #11 (Ch. 18: Two names on a stone)) | `supersummary.com` | `https://www.supersummary.com/the-children-of-hurin/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/middle-earth.json`, create `.scratch/middle-earth/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~38 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**3 failing**, **2 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `middle-earth` | `land` | `orig` | **P2 (thin)** | `290,329 B` | `74,602 B` | `135,825 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `middle-earth-beleriand` | `land` | `orig` | **P1 (thin)** | `71,751 B` | `74,602 B` | `135,825 B` | `1.000` | 5 | 2 deficit(s): dirBytes: 71751 < historical p25 74602; weak_citation: en.wikipedia.org |
| `middle-earth-genealogy` | `genealogy` | `orig` | PASS | `70,874 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `middle-earth-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `106,774 B` | `53,907 B` | `68,539 B` | `1.000` | 1 | 1 deficit(s): weak_citation: litcharts.com |
| `middle-earth-mandala` | `diagram:mandala` | `orig` | PASS | `29,018 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `middle-earth-beleriand` — Beleriand · The First Age (P1, `land`)

- **Directory:** `data/middle-earth-beleriand/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** First Age Beleriand and the Lands to the North follow Christopher Tolkien’s canonical map for The Silmarillion and the three Great Tales (Years of the Trees through FA 587, prior to the War of Wrath). Dashed western markers represent the off-sheet thresholds of Valinor across Belegaer and the Grinding Ice of Helcaraxë …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `71,751 B` | **`74,602 B`** (p50: `135,825 B`) | **+2,851 B needed** | **FAIL** |
| `routes` | `81` | `>= 8` | ok | PASS |
| `stops` | `463` | `>= 40` | ok | PASS |
| `passages` | `112` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `43` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `8` (2 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 71751 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 22 (14 major) · estimates: 43 · regions: 12 · titles: 34 · details: 16 · rivers: 20, hills: 10, ridges: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `silm-01.json` | The Silmarillion (Quenta Silmarillion) | 31 | 228 | 0 | 19 | **NO `route.visits` — add cited visits** |
| `silm-02.json` | Beren and Lúthien | 16 | 77 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `silm-03.json` | The Children of Húrin | 18 | 82 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `silm-04.json` | The Fall of Gondolin | 16 | 76 | 0 | 11 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `middle-earth-beleriand` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 2 of 16 in “Beren and Lúthien”: Melian, Morgoth ; 2 of 18 in “The Children of Húrin”: Brodda, Thingol ; 1 of 16 in “The Fall of Gondolin”: Ecthelion
- **LOOK: Place no journey visits** (`1`): 2 places: “Belegost”, “Nogrod”
- **LOOK: Long note** (`1`): the note of “Túrin Turambar” in “The Children of Húrin” is 47 words
- **LOOK: Jargon** (`2`): “canonical” in 3 places: the sheet’s note, the limits of “Beren and Lúthien”, the limits of “The Fall of Gondolin” ; “witness” in 1 place: the note of “Brandir” in “The Children of Húrin”

**Visual Quality & Composition Standard for `middle-earth-beleriand` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `middle-earth-beleriand`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/middle-earth.json`.
2. **Meet hard historical `p25` byte floor (+2,851 B minimum, from 71,751 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Silmarillion (Quenta Silmarillion)”, “Beren and Lúthien”, “The Children of Húrin”, “The Fall of Gondolin”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Place no journey visits, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `middle-earth` — Middle-earth (P2, `land`)

- **Directory:** `data/middle-earth/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Western Middle-earth at the end of the Third Age follows Christopher Tolkien’s revised map and the regional maps of the Shire and southern kingdoms. The West-gate marks the nearby return camp. Rhosgobel, clearings and minor crossings are approximate. Adjacent sites crowd together near Rauros and in the Morgul Vale. The…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `290,329 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `310` | `>= 8` | ok | PASS |
| `stops` | `2213` | `>= 40` | ok | PASS |
| `passages` | `220` | `>= 18` | ok | PASS |
| `sources` | `11` | `>= 5` | ok | PASS |
| `relief` | `99` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `15` (3 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 40 (19 major) · estimates: 124 · regions: 46 · titles: 81 · details: 42 · rivers: 51, hills: 6, ridges: 42.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `hobbit.json` | The Hobbit | 28 | 365 | 0 | 19 | **NO `route.visits` — add cited visits** |
| `rings-01.json` | The Fellowship of the Ring | 85 | 525 | 0 | 52 | **NO `route.visits` — add cited visits** |
| `rings-02.json` | The Two Towers | 66 | 338 | 0 | 48 | **NO `route.visits` — add cited visits** |
| `rings-03.json` | The Return of the King | 131 | 985 | 0 | 64 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `middle-earth` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 1 of 28 in “The Hobbit”: Elrond ; 32 of 85 in “The Fellowship of the Ring”: Déagol, Dáin Ironfoot, Elrond, Erestor, Lindir, Thranduil, Gildor Inglorion, Saruman and 24 more ; 9 of 66 in “The Two Towers”: Beechbone, Leaflock, Skinbark, Saruman, Gárulf, Théodred, Galadriel, Sauron and 1 more *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 4 places: “Fornost”, “Annúminas”, “Carn Dûm”, “Rhosgobel”
- **LOOK: Long note** (`4`): the note of “Thorin & Company” in “The Hobbit” is 46 words ; the note of “Bilbo Baggins” in “The Hobbit” is 53 words ; the note of “Thorin Oakenshield” in “The Hobbit” is 48 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Glóin” in “The Hobbit”, the note of “Ioreth” in “The Return of the King”

**Visual Quality & Composition Standard for `middle-earth` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `middle-earth`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/middle-earth.json`.
2. **Protect hard `p25` byte floor**: currently `290,329 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Hobbit”, “The Fellowship of the Ring”, “The Two Towers”, “The Return of the King”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Place no journey visits, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `middle-earth-timeline` — The Lord of the Rings · Timeline (P2, `timeline:braid`)

- **Directory:** `data/middle-earth-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Dates follow the calendars of each Age. The spacing emphasizes successive scenes, especially in the last years of the Third Age. Use the dates to compare elapsed time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `106,774 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `63` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `15` | `>= 4` | ok | PASS |
| `routes / stops` | `21` routes / `139` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `35` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: litcharts.com`

**Current Content Inventory:** events: 63, strands: 7, links: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-silmarillion-quenta-silmarillion.json` | The Silmarillion (Quenta Silmarillion) | 4 | 39 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `vol-02-beren-and-luthien.json` | Beren and Lúthien | 2 | 8 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-the-children-of-hurin.json` | The Children of Húrin | 1 | 4 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-04-the-fall-of-gondolin.json` | The Fall of Gondolin | 1 | 3 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-05-the-hobbit.json` | The Hobbit | 2 | 10 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-06-the-fellowship-of-the-ring.json` | The Fellowship of the Ring | 5 | 36 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-07-the-two-towers.json` | The Two Towers | 1 | 8 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-08-the-return-of-the-king.json` | The Return of the King | 5 | 31 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `middle-earth-timeline` (13 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`5`): 6 entries in geography.sources: 0 https://tolkiengateway.net/wiki/Timeline, 1 https://tolkiengateway.net/wiki/First_Age, 2 https://tolkienga ; 2 entries in the sources of “Beren and Lúthien”: 0 https://tolkiengateway.net/wiki/Timeline, 1 https://tolkiengateway.net/wiki/One_Ring ; 1 entry in the sources of “The Hobbit”: 0 https://tolkiengateway.net/wiki/Timeline *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`7`): the note of “Galadriel’s mirror” is 46 words ; the note of “Shelob and the capture” is 47 words ; the note of “Ring Destroyed at Orodruin” is 50 words *(+4 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 3 places: the note of “Elrond”, the note of “Quest of Erebor”, the note of “Elrond” in “The Silmarillion (Quenta Silmarillion)”

**Visual Quality & Composition Standard for `middle-earth-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `middle-earth-timeline`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/middle-earth.json`.
2. **Protect hard `p25` byte floor**: currently `106,774 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 8 volume(s) currently lacking visit callouts** (“The Silmarillion (Quenta Silmarillion)”, “Beren and Lúthien”, “The Children of Húrin”, “The Fall of Gondolin”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (13 total: Source never cited, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `middle-earth-genealogy` (`genealogy`): `70,874 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `middle-earth-mandala` (`diagram:mandala`): `29,018 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/middle-earth.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/middle-earth.json` **COMPLETELY REPLACES** the work's object in `data/plates/epic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-children-of-hurin` (`data/plates/epic.json`)
- **Current metrics:** 11 events, 6 sources, 7 places, 4 routes, 8 links.
- **Current `focus`:** Every refuge receives a different name for Túrin. Compare the moment a name offers shelter with the moment someone discovers whom it conceals.
- **Current `limit`:** The 2007 narrative supplies the chapter sequence. Its changing names refer to the same people even where the characters have forgotten or suppressed their origins.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/the-children-of-hurin/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/middle-earth patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/epic.json`, `data/plates/epic.json`, `docs/readings/epic.md`, and every existing file in `data/middle-earth/`, `data/middle-earth-beleriand/`, `data/middle-earth-genealogy/`, `data/middle-earth-timeline/`, `data/middle-earth-mandala/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/middle-earth/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/middle-earth-beleriand/`, `data/middle-earth/`, `data/middle-earth-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/middle-earth.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/middle-earth.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: middle-earth-beleriand (land)
/usr/bin/python3 tools/preview.py --spec data/middle-earth-beleriand/map.json --out .scratch/middle-earth-beleriand/full
/usr/bin/python3 tools/preview.py --spec data/middle-earth-beleriand/map.json --crop 0,0,700,480 --out .scratch/middle-earth-beleriand/nw
/usr/bin/python3 tools/preview.py --spec data/middle-earth-beleriand/map.json --crop 700,0,700,480 --out .scratch/middle-earth-beleriand/ne
/usr/bin/python3 tools/preview.py --spec data/middle-earth-beleriand/map.json --crop 0,480,700,480 --out .scratch/middle-earth-beleriand/sw
/usr/bin/python3 tools/preview.py --spec data/middle-earth-beleriand/map.json --crop 700,480,700,480 --out .scratch/middle-earth-beleriand/se
/usr/bin/python3 tools/preview.py middle-earth-beleriand --reader --out .scratch/middle-earth-beleriand/reader
# Sheet: middle-earth (land)
/usr/bin/python3 tools/preview.py --spec data/middle-earth/map.json --out .scratch/middle-earth/full
/usr/bin/python3 tools/preview.py --spec data/middle-earth/map.json --crop 0,0,700,480 --out .scratch/middle-earth/nw
/usr/bin/python3 tools/preview.py --spec data/middle-earth/map.json --crop 700,0,700,480 --out .scratch/middle-earth/ne
/usr/bin/python3 tools/preview.py --spec data/middle-earth/map.json --crop 0,480,700,480 --out .scratch/middle-earth/sw
/usr/bin/python3 tools/preview.py --spec data/middle-earth/map.json --crop 700,480,700,480 --out .scratch/middle-earth/se
/usr/bin/python3 tools/preview.py middle-earth --reader --out .scratch/middle-earth/reader
# Sheet: middle-earth-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/middle-earth-timeline/map.json --out .scratch/middle-earth-timeline/full
/usr/bin/python3 tools/preview.py --spec data/middle-earth-timeline/map.json --crop 0,0,700,480 --out .scratch/middle-earth-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/middle-earth-timeline/map.json --crop 700,0,700,480 --out .scratch/middle-earth-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/middle-earth-timeline/map.json --crop 0,480,700,480 --out .scratch/middle-earth-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/middle-earth-timeline/map.json --crop 700,480,700,480 --out .scratch/middle-earth-timeline/se
/usr/bin/python3 tools/preview.py middle-earth-timeline --reader --out .scratch/middle-earth-timeline/reader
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
}' middle-earth middle-earth-beleriand middle-earth-genealogy middle-earth-timeline middle-earth-mandala

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/middle-earth/map.json
/usr/bin/node tools/check.js --spec data/middle-earth-beleriand/map.json
/usr/bin/node tools/check.js --spec data/middle-earth-genealogy/map.json
/usr/bin/node tools/check.js --spec data/middle-earth-timeline/map.json
/usr/bin/node tools/check.js --spec data/middle-earth-mandala/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/middle-earth/map.json --json
/usr/bin/node tools/review.js --spec data/middle-earth-beleriand/map.json --json
/usr/bin/node tools/review.js --spec data/middle-earth-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/middle-earth-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/middle-earth-mandala/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/middle-earth.test.js

# 8. Validate patches/middle-earth.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/middle-earth.json","utf8"));
if(p.group!=="middle-earth")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/middle-earth.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/epic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `middle-earth-beleriand` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `middle-earth` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `middle-earth-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `middle-earth-genealogy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `middle-earth-mandala`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Plate `the-children-of-hurin`:** Complete replacement plate submitted in `patches/middle-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/middle-earth/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/middle-earth.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/middle-earth.json` (NEVER `tools/kit/write.js` or shared register files).
