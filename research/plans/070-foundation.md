# Plan 070: Foundation (`foundation`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `070 / 146` |
| **Source Group** | `foundation` (Foundation) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.875`) |
| **Subject / Category** | `worlds` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **7** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**5 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **7 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/worlds.json`) |
| **Blocked Citations to Eradicate** | **85 file occurrence(s)** across 33 unique sheet URL(s), 7 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/foundation.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worlds.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/foundation.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/foundation/` | **P1 (thin)** | `geography.json` (9.3 KiB), `land.json` (0.1 KiB), `map.json` (0.6 KiB), `passages.json` (5.4 KiB), `places.json` (8.2 KiB) | `24,212 B` |
| `data/foundation-trantor/` | **P1 (thin)** | `geography.json` (1.6 KiB), `land.json` (82.7 KiB), `map.json` (0.6 KiB), `passages.json` (5.1 KiB), `places.json` (6.2 KiB) | `98,479 B` |
| `data/foundation-genealogy/` | **P1 (thin)** | `geography.json` (33.2 KiB), `lineages.json` (2.8 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `37,642 B` |
| `data/foundation-timeline/` | **P2 (thin)** | `geography.json` (55.3 KiB), `map.json` (0.6 KiB), `places.json` (0.5 KiB), `vol-01-prelude-to-foundation.json` (1.9 KiB), `vol-02-forward-the-foundation.json` (1.9 KiB), `vol-03-foundation.json` (1.3 KiB), `vol-04-foundation-and-empire.json` (1.5 KiB), `vol-05-second-foundation.json` (1.0 KiB), `vol-06-foundations-edge.json` (0.9 KiB), `vol-07-foundation-and-earth.json` (1.8 KiB) | `68,205 B` |
| `data/foundation-phase/` | **P2 (thin)** | `geography.json` (25.8 KiB), `map.json` (0.5 KiB) | `26,984 B` |

- **Group Focused Test(s):** `tests/foundation.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/foundation.json` (write `{"group":"foundation"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worlds.json`, `data/works/worlds.json`, `docs/readings/worlds.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/foundation.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`foundation`** (`stars`): preserve sheet ID `foundation`, book title(s) [“Prelude to Foundation”, “Forward the Foundation”, “Foundation”, “Foundation and Empire”, “Second Foundation”, “Foundation’s Edge”, “Foundation and Earth”], and every valid existing ID (30 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`foundation-trantor`** (`land`): preserve sheet ID `foundation-trantor`, book title(s) [“Prelude to Foundation”, “Forward the Foundation”, “Foundation”, “Foundation and Empire”, “Second Foundation”, “Foundation’s Edge”], and every valid existing ID (17 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`foundation-genealogy`** (`genealogy`): preserve sheet ID `foundation-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (32 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`foundation-timeline`** (`timeline:chronicle`): preserve sheet ID `foundation-timeline`, book title(s) [“Prelude to Foundation”, “Forward the Foundation”, “Foundation”, “Foundation and Empire”, “Second Foundation”, “Foundation’s Edge”, “Foundation and Earth”], and every valid existing ID (46 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`foundation-phase`** (`diagram:phase-space`): preserve sheet ID `foundation-phase`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **7 work(s)** in subject `worlds`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `prelude-to-foundation` | Prelude to Foundation | Isaac Asimov | Seldon Prequels | `direct` | `foundation-trantor` / Prelude to Foundation | 8 / 8 | clean |
| 2 | `forward-the-foundation` | Forward the Foundation | Isaac Asimov | Seldon Prequels | `direct` | `foundation-trantor` / Forward the Foundation | 9 / 9 | clean |
| 3 | `foundation` | Foundation | Isaac Asimov | Foundation Trilogy | `direct` | `foundation-trantor` / Foundation | 8 / 8 | clean |
| 4 | `foundation-and-empire` | Foundation and Empire | Isaac Asimov | Foundation Trilogy | `direct` | `foundation-trantor` / Foundation and Empire | 9 / 9 | clean |
| 5 | `second-foundation` | Second Foundation | Isaac Asimov | Foundation Trilogy | `direct` | `foundation-trantor` / Second Foundation | 9 / 9 | clean |
| 6 | `foundations-edge` | Foundation's Edge | Isaac Asimov | Foundation Sequels | `direct` | `foundation` / Foundation’s Edge | 9 / 9 | clean |
| 7 | `foundation-and-earth` | Foundation and Earth | Isaac Asimov | Foundation Sequels | `direct` | `foundation` / Foundation and Earth | 8 / 8 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `prelude-to-foundation` — *Prelude to Foundation*
- **`work.field` (clean):** `Encounters and relationships` — Isaac Asimov, Prelude to Foundation · Upperside and Rescue · novel text (<https://vinaire.me/wp-content/uploads/2024/11/01-isaac-asimov-prelude-to-foundation.pdf>)

#### `forward-the-foundation` — *Forward the Foundation*
- **`work.field` (clean):** `Encounters and relationships` — BookRags · Part II, Cleon I, chapters 1–9 summary (<https://www.bookrags.com/studyguide-forward-the-foundation2/chapanal003.html>)

#### `foundation` — *Foundation*
- **`work.field` (clean):** `Encounters and relationships` — Asimov, Foundation · Knetbooks excerpt, The Psychohistorians §§2–3 and intervening Trantor entry (<https://www.knetbooks.com/foundation-revised-asimov-isaac/bk/9780553293357>)

#### `foundation-and-empire` — *Foundation and Empire*
- **`work.field` (clean):** `Encounters and relationships` — Isaac Asimov, Foundation and Empire · chapters 23–24, landing and entry into the University (<https://vinaire.me/wp-content/uploads/2024/11/04-isaac-asimov-foundation-and-empire.pdf#page=90>)

#### `second-foundation` — *Second Foundation*
- **`work.field` (clean):** `Encounters and relationships` — Asimov, Second Foundation · chapter 18, Ghost of a World, pp. 571–572 in The Foundation Trilogy (<https://s3.us-west-1.wasabisys.com/luminist/EB/A/Asimov%20-The%20Foundation%20Trilogy.pdf#page=581>)

#### `foundations-edge` — *Foundation's Edge*
- **`work.field` (clean):** `Encounters and relationships` — The Encyclopedia of Science Fiction · Gaia, discussion of Foundation’s Edge (<https://sf-encyclopedia.com/entry/gaia>)

#### `foundation-and-earth` — *Foundation and Earth*
- **`work.field` (clean):** `Encounters and relationships` — Isaac Asimov, Foundation and Earth · Part V, chapter 15, Moss, sections 66–68 · novel text (<https://vinaire.me/wp-content/uploads/2024/11/07-isaac-asimov-foundation-and-earth.pdf#page=175>)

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
| `research/chronology/dual-eras.json` | 22.4 KiB | JSON keys: title, targets[6], summary, confidence, scope, conventions{4}, sources[14], citations[14], analyses[6] |
| `research/chronology/dual-eras.md` | 13.5 KiB | Which year is it for whom? · Dune · Foundation · The Expanse · Red Rising · Rifters · The Solar Cycle · Editions and witnesses |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-transitions.json` | 37.4 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-transitions.md` | 5.3 KiB | Passages, pauses and reversals · The Expanse · Interrupted clearance at Medina · Senlin Ascends · Losing sight in the Market · Foundation · The cost of a rescue · Piranesi · The failed calculation |
| `research/genealogy/new-succession.json` | 30.5 KiB | JSON keys: title, summary, targets[3], confidence, scope, contract[3], graphs[1] |
| `research/genealogy/new-succession.md` | 7.8 KiB | Foundation families, namesakes and inherited offices · How to read the data · Foundation · Sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (18, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `interpretive-evidence.json`, `interpretive-evidence.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Prelude%20to%20Foundation%20Isaac%20Asimov` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 85 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `foundation` | data/foundation/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prelude_to_Foundation` |
| Sheet `foundation` | data/foundation/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forward_the_Foundation` |
| Sheet `foundation` | data/foundation/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation` | data/foundation/books/03-foundation.json (“Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/03-foundation.json (“Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/03-foundation.json (“Foundation”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation` | data/foundation/books/04-foundation-and-empire.json (“Foundation and Empire”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/04-foundation-and-empire.json (“Foundation and Empire”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/04-foundation-and-empire.json (“Foundation and Empire”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Empire` |
| Sheet `foundation` | data/foundation/books/05-second-foundation.json (“Second Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/05-second-foundation.json (“Second Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/05-second-foundation.json (“Second Foundation”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |
| Sheet `foundation` | data/foundation/books/06-foundations-edge.json (“Foundation’s Edge”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/06-foundations-edge.json (“Foundation’s Edge”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation` | data/foundation/books/06-foundations-edge.json (“Foundation’s Edge”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation%27s_Edge` |
| Sheet `foundation` | data/foundation/books/07-foundation-and-earth.json (“Foundation and Earth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation` | data/foundation/books/07-foundation-and-earth.json (“Foundation and Earth”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Earth` |
| Sheet `foundation-trantor` | data/foundation-trantor/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prelude_to_Foundation` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/02-forward-the-foundation.json (“Forward the Foundation”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forward_the_Foundation` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/03-foundation.json (“Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/03-foundation.json (“Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/03-foundation.json (“Foundation”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/04-foundation-and-empire.json (“Foundation and Empire”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/04-foundation-and-empire.json (“Foundation and Empire”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/04-foundation-and-empire.json (“Foundation and Empire”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Empire` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/05-second-foundation.json (“Second Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/05-second-foundation.json (“Second Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/05-second-foundation.json (“Second Foundation”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/06-foundations-edge.json (“Foundation’s Edge”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/06-foundations-edge.json (“Foundation’s Edge”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Trantor` |
| Sheet `foundation-trantor` | data/foundation-trantor/books/06-foundations-edge.json (“Foundation’s Edge”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation%27s_Edge` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prelude_to_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forward_the_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Empire` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation%27s_Edge` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Earth` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/foundation/part-5-chapter-4` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[15] | `supersummary.com` | `https://www.supersummary.com/foundation/part-5-summary/` |
| Sheet `foundation-timeline` | data/foundation-timeline/geography.json -> sources[16] | `reddit.com` | `https://www.reddit.com/r/asimov/comments/1goeqgf/question_about_the_last_line_of_fe/` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prelude_to_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-01-prelude-to-foundation.json (“Prelude to Foundation”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forward_the_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-02-forward-the-foundation.json (“Forward the Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-02-forward-the-foundation.json (“Forward the Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forward_the_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-02-forward-the-foundation.json (“Forward the Foundation”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prelude_to_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-02-forward-the-foundation.json (“Forward the Foundation”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-03-foundation.json (“Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-03-foundation.json (“Foundation”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-04-foundation-and-empire.json (“Foundation and Empire”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Empire` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-04-foundation-and-empire.json (“Foundation and Empire”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-05-second-foundation.json (“Second Foundation”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-07-foundation-and-earth.json (“Foundation and Earth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Prelude_to_Foundation` |
| Sheet `foundation-timeline` | data/foundation-timeline/vol-07-foundation-and-earth.json (“Foundation and Earth”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Earth` |
| Sheet `foundation-phase` | data/foundation-phase/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_series` |
| Sheet `foundation-phase` | data/foundation-phase/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Sheet `foundation-phase` | data/foundation-phase/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Empire` |
| Sheet `foundation-phase` | data/foundation-phase/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |
| Sheet `foundation-phase` | data/foundation-phase/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation%27s_Edge` |
| Plate `forward-the-foundation` | data/plates/worlds.json -> forward-the-foundation.sources[0] (1-based #1; cited by #1 (Eto Demerzel: A political warning), #2 (Change of ministry: An unwanted office), #6 (After Cleon: Back to research), #9 (The mentalics: A smaller circle)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forward_the_Foundation` |
| Plate `foundation` | data/plates/worlds.json -> foundation.sources[0] (1-based #1; cited by #1 (The Traders · sentence: A merchant detained), #2 (The Traders · intervention: A substitute payment), #3 (The Traders · demonstration: An elementary conversion), #4 (The Traders · a second buyer: An ambitious councillor)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)` |
| Plate `foundation` | data/plates/worlds.json -> foundation.sources[1] (1-based #2; cited by #5 (Part IV · ch. 6: A month in prison ends), #6 (Part IV · ch. 6: A poor investment), #7 (Part IV · ch. 6: An undisclosed witness), #8 (Part IV · ch. 6: A quota met)) | `litcharts.com` | `https://www.litcharts.com/lit/foundation/part-4-chapter-6` |
| Plate `foundation-and-earth` | data/plates/worlds.json -> foundation-and-earth.sources[0] (1-based #1; cited by #1 (Ch. 13 · §56: An additional passenger), #2 (Ch. 14 · §60: The last coordinate), #3 (Ch. 14 · §§62–64: An unexpected smoothness), #4 (Ch. 14 · §65: A smaller city), #5 (Ch. 15 · §66: A break and a color), #6 (Ch. 15 · §66: A viewer still works), #8 (Ch. 16 · §69: A center reconstructed)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1kwc3ui/` |
| Plate `foundation-and-earth` | data/plates/worlds.json -> foundation-and-earth.sources[2] (1-based #3; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Earth` |
| Plate `foundation-and-empire` | data/plates/worlds.json -> foundation-and-empire.sources[0] (1-based #1; cited by #1 (Part I · ch. 4: A request for ships), #2 (Ch. 5: The encirclement), #3 (Ch. 5: A family credential), #4 (Chs. 6–7: A bribe in reverse), #5 (Ch. 7: A dangerous prospect), #6 (Ch. 7: An unexpected acquisition), #7 (Ch. 8: A message resealed)) | `supersummary.com` | `https://www.supersummary.com/foundation-and-empire/prologue-part-1-chapter-10-summary/` |
| Plate `foundation-and-empire` | data/plates/worlds.json -> foundation-and-empire.sources[1] (1-based #2; cited by #8 (Approach to Cleon: The wrong official), #9 (After the escape: News overtakes the plot)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation_and_Empire` |
| Plate `foundations-edge` | data/plates/worlds.json -> foundations-edge.sources[0] (1-based #1; cited by #1 (Council: A challenge to success), #2 (Departure: Two passengers and a shadow), #3 (Speakers: An improbable fit), #5 (Search for Earth: A linguistic lead), #6 (The scholar: A reluctant direction), #7 (Convergence: A second employer), #8 (Standoff: The third representative), #9 (Choice: A vote for a possible future)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Foundation%27s_Edge` |
| Plate `prelude-to-foundation` | data/plates/worlds.json -> prelude-to-foundation.sources[0] (1-based #1; cited by #1 (Ch. 23: A visitor joins the expedition), #2 (Chs. 23–26: An absent observer), #3 (Ch. 26: Responsibility disputed), #4 (Ch. 27: Near the instruments), #5 (Ch. 28: A bedside watch), #6 (Ch. 29: Suspicion withdrawn), #8 (Ch. 30: A routine flight?)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1m8bs8m/` |
| Plate `second-foundation` | data/plates/worlds.json -> second-foundation.sources[0] (1-based #1; cited by #1 (Part I · report: A fifth failure), #2 (Part I · conference: An invitation to discovery), #3 (Part I · hypothesis: A name on a map), #4 (Part I · crossing: An unseen observer), #5 (Part I · village: Expected visitors), #6 (Part I · confrontation: Success as evidence), #7 (Part I · disclosure: The tracker named), #8 (Part I · confession: A second answer)) | `supersummary.com` | `https://www.supersummary.com/second-foundation/summary/` |
| Plate `second-foundation` | data/plates/worlds.json -> second-foundation.sources[1] (1-based #2; cited by #9 (Part I · reversal: The cost of conviction)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Second_Foundation` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/foundation.json`, create `.scratch/foundation/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~130 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**5 failing**, **0 passing to protect**) + **7 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `foundation` | `stars` | `orig` | **P1 (thin)** | `24,212 B` | `42,365 B` | `62,881 B` | `0.875` | 9 | 3 deficit(s): sources: 3 < 6; dirBytes: 24212 < historical p25 42365; … |
| `foundation-trantor` | `land` (survey) | `orig` | **P1 (thin)** | `98,479 B` | `74,602 B` | `135,825 B` | `0.900` | 8 | 2 deficit(s): sources: 3 < 5; weak_citation: en.wikipedia.org |
| `foundation-genealogy` | `genealogy` | `orig` | **P1 (thin)** | `37,642 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 37642 < historical p25 40861 |
| `foundation-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `68,205 B` | `53,907 B` | `68,539 B` | `1.000` | 11 | 4 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `foundation-phase` | `diagram:phase-space` | `orig` | **P2 (thin)** | `26,984 B` | `23,148 B` | `29,005 B` | `1.000` | 5 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `foundation` — The Galactic Empire & The Two Foundations (P1, `stars`)

- **Directory:** `data/foundation/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.875` | **Size Band:** `belowP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Schematic four-arm spiral projection of Isaac Asimov’s Milky Way across all seven Foundation novels (12,020 G.E. to 498 F.E.). Trantor anchors the Galactic Core while Terminus marks Star’s End on the Outer Periphery, with the Four Kingdoms, Independent Traders, Kalgan’s Union of Worlds, the Sayshell Sector, Gaia, and t…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `24,212 B` | **`42,365 B`** (p50: `62,881 B`) | **+18,153 B needed** | **FAIL** |
| `routes` | `68` | `>= 10` | ok | PASS |
| `stops` | `223` | `>= 45` | ok | PASS |
| `passages` | `34` | `>= 15` | ok | PASS |
| `sources` | `3` | `>= 6` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `9` | `0` | **remove 9 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 6`
- `dirBytes: 24212 < historical p25 42365`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 30 (7 major) · estimates: 0 · regions: 5 · titles: 15 · details: 21.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/01-prelude-to-foundation.json` | Prelude to Foundation | 5 | 6 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/02-forward-the-foundation.json` | Forward the Foundation | 10 | 15 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/03-foundation.json` | Foundation | 7 | 25 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/04-foundation-and-empire.json` | Foundation and Empire | 15 | 60 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/05-second-foundation.json` | Second Foundation | 14 | 42 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/06-foundations-edge.json` | Foundation’s Edge | 11 | 37 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/07-foundation-and-earth.json` | Foundation and Earth | 6 | 38 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `foundation` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`6`): 4 of 5 in “Prelude to Foundation”: Dors Venabili, R. Daneel Olivaw, Raych Seldon, Yugo Amaryl ; 5 of 10 in “Forward the Foundation”: Hari Seldon, Wanda Seldon, Dors Venabili, R. Daneel Olivaw, Yugo Amaryl ; 1 of 7 in “Foundation”: Hari Seldon *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`2`): the note of “Hari Seldon” in “Prelude to Foundation” is 51 words ; the note of “Bayta Darell” in “Foundation and Empire” is 50 words
- **LOOK: Jargon** (`2`): “canonical” in 1 place: the sheet’s note ; “witness” in 1 place: the note of “Lathan Devers” in “Foundation and Empire”

**Visual Quality & Composition Standard for `foundation` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `foundation`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/foundation.json`.
2. **Expand primary bibliography (+3 minimum, from 3 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+18,153 B minimum, from 24,212 B to >=42,365 B; comfortable quality target ~46,602 B)**: achieve this **exclusively** through full-arc ship/character routes across ALL volumes with cited `route.visits`, curved transit `passages`, characterized planetary bodies/insets, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Prelude to Foundation”, “Forward the Foundation”, “Foundation”, “Foundation and Empire”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `foundation-trantor` — Trantor — Imperial Capital (P1, `land`, survey)

- **Directory:** `data/foundation-trantor/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.900` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Architectural planetary-dome schematic of Trantor, ecumenopolis capital of the Galactic Empire, charting the Imperial Sector, Streeling University, Mycogen, Dahl, Wye, the Galactic Library, and the post-Sack Hamish Farmlands across Books 1–6 of Asimov’s Foundation saga. Only the Imperial Palace Grounds (and later the s…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `98,479 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `37` | `>= 8` | ok | PASS |
| `stops` | `173` | `>= 60` | ok | PASS |
| `passages` | `31` | `>= 30` | ok | PASS |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 17 (7 major) · estimates: 0 · regions: 6 · titles: 10 · details: 16 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/01-prelude-to-foundation.json` | Prelude to Foundation | 7 | 60 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/02-forward-the-foundation.json` | Forward the Foundation | 12 | 45 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/03-foundation.json` | Foundation | 2 | 10 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/04-foundation-and-empire.json` | Foundation and Empire | 8 | 27 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/05-second-foundation.json` | Second Foundation | 3 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/06-foundations-edge.json` | Foundation’s Edge | 5 | 17 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `foundation-trantor` (4 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 12 in “Forward the Foundation”: Mandell Gruber
- **LOOK: Long note** (`2`): the note of “Hari Seldon” in “Prelude to Foundation” is 66 words ; the note of “Stor Gendibal” in “Foundation’s Edge” is 46 words
- **LOOK: Straight quotes** (`1`): 3 texts: “First Minister's Wing”, “Mother Rittah's Parlor”, “Speaker's Table Chamber”

**Visual Quality & Composition Standard for `foundation-trantor` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `foundation-trantor`:**
1. **Eradicate all 20 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/foundation.json`.
2. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `98,479 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Prelude to Foundation”, “Forward the Foundation”, “Foundation”, “Foundation and Empire”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (4 total: Journey with one stop, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `foundation-genealogy` — Foundation · Seldon Adoption, Darells & Inherited Offices (P1, `genealogy`)

- **Directory:** `data/foundation-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Distinguishes Seldon household adoption from biological descent, separates the two Torans with inferred paternal cross-novel linkage, preserves the unenumerated Palver gap and separates hereditary offices from conditional expectations.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `37,642 B` | **`40,861 B`** (p50: `55,608 B`) | **+3,219 B needed** | **FAIL** |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `28` | `>= 20` | ok | PASS |
| `sources` | `8` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `37,642 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 37642 < historical p25 40861`

**Current Content Inventory:** nodes: 32, unions: 4, houses: 6, edges: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 4 | 28 | 0 | 8 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `foundation-genealogy` (1 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`1`): “canonical” in 2 places: the note of “House Darell, Haven & The Mule”, the note of “Adoption, Fosterage & Marriages”

**Visual Quality & Composition Standard for `foundation-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `foundation-genealogy`:**
1. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
2. **Meet hard historical `p25` byte floor (+3,219 B minimum, from 37,642 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (1 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `foundation-phase` — Foundation · Seldon Crises & the Cost of a Rescue (P2, `diagram:phase-space`)

- **Directory:** `data/foundation-phase/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:phase-space`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Can the Plan recover while secrecy deteriorates?
- **Current Sheet Note:** Categorical phase-space plate grounded in Isaac Asimov’s Foundation’s Edge Prologue (Bantam excerpt) and the Seldon Crisis sequence (1 F.E. to 498 F.E.). Plots Public Knowledge of the Second Foundation horizontally against Apparent Health of the Seldon Plan vertically, keeping the Mule rescue and resisted oversight dis…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `26,984 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `26,984 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:phase-space` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `xAxis.bands` | Support | `3` | `>= 1` | PASS | Calibrated horizontal axis bands grounded in explicit textual dimensions (minimum 1). |
| `yAxis.bands` | Support | `3` | `>= 1` | PASS | Calibrated vertical axis bands grounded in explicit textual dimensions (minimum 1). |
| `quadrants` | Support | `4` | `>= 1` | PASS | Named phase-space regions emerging from the intersection of X and Y axes (minimum 1). |
| `contours` | Support | `2` | `>= 1` | PASS | Boundary curves or equilibrium regimes drawn across the phase space (minimum 1). |
| `frontiers` | Support | `1` | `>= 1` | PASS | Threshold lines marking irreversible narrative or physical state transitions (minimum 1). |
| `entities` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `vectors` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `legend` | Support | `6` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |
| `strip.milestones` | Support | `5` | `>= 1` | PASS | Synchronized bottom milestone strip anchoring phase transitions to chapter locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 16, populated layers: 9/9.

**Current `tools/review.js` Findings on `foundation-phase` (8 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “PUBLIC KNOWLEDGE OF THE SECOND FOUNDATION (CATEGORICAL RE…” is 8 words ; “III · SEQUENCE OF OBSERVED STATES (FOUNDATION’S EDGE PROL…” is 8 words ; “ORDERED CATEGORICAL TRAJECTORY · PRESERVING BOTH RECORDS…” is 11 words
- **LOOK: Jargon** (`5`): “archetype” in 1 place: the footerRight of “SELDON CRISES · THE COST OF A RESCUE” ; “dossier” in 2 places: the footerRight of “SELDON CRISES · THE COST OF A RESCUE”, “Psychohistory & Secrecy Dossier” ; “epistemic” in 1 place: the note of “Location vs. Existence” *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `foundation-phase` (`diagram:phase-space`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `foundation-phase`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/foundation.json`.
2. **Protect hard `p25` byte floor**: currently `26,984 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (8 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `foundation-timeline` — Foundation · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/foundation-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The seven Asimov novels in story order, including ancient history recalled on the Moon. The later prequels overlap the original Foundation.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `68,205 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `46` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `20` | `>= 4` | ok | PASS |
| `routes / stops` | `18` routes / `99` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `22` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 46, tracks: 5, links: 20.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-prelude-to-foundation.json` | Prelude to Foundation | 3 | 19 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-02-forward-the-foundation.json` | Forward the Foundation | 3 | 20 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-foundation.json` | Foundation | 2 | 11 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-04-foundation-and-empire.json` | Foundation and Empire | 3 | 13 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-05-second-foundation.json` | Second Foundation | 2 | 8 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-06-foundations-edge.json` | Foundation’s Edge | 2 | 7 | 0 | 0 | **NO `route.visits` — add cited visits** |
| `vol-07-foundation-and-earth.json` | Foundation and Earth | 3 | 21 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `foundation-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 2 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Foundation_series, 8 https://asimov.fandom.com/wiki/Timeline ; 1 entry in the sources of “Prelude to Foundation”: 0 https://en.wikipedia.org/wiki/Foundation_series ; 1 entry in the sources of “Forward the Foundation”: 0 https://en.wikipedia.org/wiki/Foundation_series
- **LOOK: Long note** (`1`): the note of “Gaal Arrives & Seldon Stands Trial” is 46 words

**Visual Quality & Composition Standard for `foundation-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `foundation-timeline`:**
1. **Eradicate all 26 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/foundation.json`.
2. **Protect hard `p25` byte floor**: currently `68,205 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Prelude to Foundation”, “Forward the Foundation”, “Foundation”, “Foundation and Empire”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/foundation.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/foundation.json` **COMPLETELY REPLACES** the work's object in `data/plates/worlds.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `forward-the-foundation` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 3 sources, 3 places, 0 routes, 7 links.
- **Current `focus`:** Who wants to be promoted? A conversation with the palace gardener gives Seldon an unexpectedly close view of the human cost of taking office.
- **Current `limit`:** The palace scenes use the available chapter synopsis. The family dispersal draws on Wanda’s account and the report to Hari. News of Raych’s death does not settle the fate of the passengers.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Forward_the_Foundation`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `foundation` (`data/plates/worlds.json`)
- **Current metrics:** 8 events, 2 sources, 2 places, 1 routes, 5 links.
- **Current `focus`:** Ponyets sells a machine, a secret and a cargo in one negotiation. The value of the recording outlasts the usefulness of the machine.
- **Current `limit`:** The Traders follows the book sequence. The precise terms of the final bargain come from the chapter guide. Pherl’s possible advancement is a prospect at the time of the deal.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/Foundation_(Asimov_novel)`, `https://www.litcharts.com/lit/foundation/part-4-chapter-6`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `foundation-and-earth` (`data/plates/worlds.json`)
- **Current metrics:** 8 events, 3 sources, 6 places, 3 routes, 4 links.
- **Current `focus`:** On Melpomenia, a missing crater and a broken statue both become evidence. A planetary survey turns into a search of a library and then a close look at a faceplate.
- **Current `limit`:** Section numbers follow the reading group’s account. The explorers use the positions of known colonies to identify a candidate region for Earth. Fallom’s future remains open.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/Foundation_and_Earth`, `https://www.reddit.com/r/bookclub/comments/1kwc3ui/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `foundation-and-empire` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 4 places, 2 routes, 5 links.
- **Current `focus`:** The attempt to reach Cleon passes through a map, a prison cell and a stolen message. What the letter can prove depends on who opens it.
- **Current `limit`:** The General follows chapter accounts and a secondary synopsis. Devers’s prediction about Riose is part of his effort to influence Brodrig.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/Foundation_and_Empire`, `https://www.supersummary.com/foundation-and-empire/prologue-part-1-chapter-10-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `foundations-edge` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 4 places, 2 routes, 6 links.
- **Current `focus`:** Two investigators independently find the Plan suspiciously successful. Their inquiries meet when one man’s cover story supplies a route to a third power.
- **Current `limit`:** The synopsis interweaves the search for Earth with the Speakers’ investigation. The reading of Novi’s mind is Gendibal’s. Gaia’s offer concerns a possible future.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Foundation%27s_Edge`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `prelude-to-foundation` (`data/plates/worlds.json`)
- **Current metrics:** 8 events, 2 sources, 2 places, 2 routes, 5 links.
- **Current `focus`:** An absence above the city leaves two puzzles. Finding Seldon requires a search party. Explaining what he saw requires another witness.
- **Current `limit`:** The chapter numbering follows the reading group’s account of the Upperside expedition. Leggen’s account of the aircraft is an explanation offered to Dors.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/bookclub/comments/1m8bs8m/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `second-foundation` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 4 places, 0 routes, 6 links.
- **Current `focus`:** A search succeeds too quickly. The same tracking device, interview and confession mean different things as the reader learns whose certainty has been manufactured.
- **Current `limit`:** The first search follows two secondary plot accounts. Both proposed locations are decoys. The later messenger Palver belongs to the next generation’s search.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/Second_Foundation`, `https://www.supersummary.com/second-foundation/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/foundation patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worlds.json`, `data/plates/worlds.json`, `docs/readings/worlds.md`, and every existing file in `data/foundation/`, `data/foundation-trantor/`, `data/foundation-genealogy/`, `data/foundation-timeline/`, `data/foundation-phase/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/foundation/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/foundation/`, `data/foundation-trantor/`, `data/foundation-genealogy/`, `data/foundation-phase/`, `data/foundation-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/foundation.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/foundation.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: foundation (stars)
/usr/bin/python3 tools/preview.py --spec data/foundation/map.json --out .scratch/foundation/full
/usr/bin/python3 tools/preview.py --spec data/foundation/map.json --crop 0,0,700,480 --out .scratch/foundation/nw
/usr/bin/python3 tools/preview.py --spec data/foundation/map.json --crop 700,0,700,480 --out .scratch/foundation/ne
/usr/bin/python3 tools/preview.py --spec data/foundation/map.json --crop 0,480,700,480 --out .scratch/foundation/sw
/usr/bin/python3 tools/preview.py --spec data/foundation/map.json --crop 700,480,700,480 --out .scratch/foundation/se
/usr/bin/python3 tools/preview.py foundation --reader --out .scratch/foundation/reader
# Sheet: foundation-trantor (land)
/usr/bin/python3 tools/preview.py --spec data/foundation-trantor/map.json --out .scratch/foundation-trantor/full
/usr/bin/python3 tools/preview.py --spec data/foundation-trantor/map.json --crop 0,0,700,480 --out .scratch/foundation-trantor/nw
/usr/bin/python3 tools/preview.py --spec data/foundation-trantor/map.json --crop 700,0,700,480 --out .scratch/foundation-trantor/ne
/usr/bin/python3 tools/preview.py --spec data/foundation-trantor/map.json --crop 0,480,700,480 --out .scratch/foundation-trantor/sw
/usr/bin/python3 tools/preview.py --spec data/foundation-trantor/map.json --crop 700,480,700,480 --out .scratch/foundation-trantor/se
/usr/bin/python3 tools/preview.py foundation-trantor --reader --out .scratch/foundation-trantor/reader
# Sheet: foundation-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/foundation-genealogy/map.json --out .scratch/foundation-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/foundation-genealogy/map.json --crop 0,0,700,480 --out .scratch/foundation-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/foundation-genealogy/map.json --crop 700,0,700,480 --out .scratch/foundation-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/foundation-genealogy/map.json --crop 0,480,700,480 --out .scratch/foundation-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/foundation-genealogy/map.json --crop 700,480,700,480 --out .scratch/foundation-genealogy/se
/usr/bin/python3 tools/preview.py foundation-genealogy --reader --out .scratch/foundation-genealogy/reader
# Sheet: foundation-phase (diagram:phase-space)
/usr/bin/python3 tools/preview.py --spec data/foundation-phase/map.json --out .scratch/foundation-phase/full
/usr/bin/python3 tools/preview.py --spec data/foundation-phase/map.json --crop 0,0,700,480 --out .scratch/foundation-phase/nw
/usr/bin/python3 tools/preview.py --spec data/foundation-phase/map.json --crop 700,0,700,480 --out .scratch/foundation-phase/ne
/usr/bin/python3 tools/preview.py --spec data/foundation-phase/map.json --crop 0,480,700,480 --out .scratch/foundation-phase/sw
/usr/bin/python3 tools/preview.py --spec data/foundation-phase/map.json --crop 700,480,700,480 --out .scratch/foundation-phase/se
/usr/bin/python3 tools/preview.py foundation-phase --reader --out .scratch/foundation-phase/reader
# Sheet: foundation-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/foundation-timeline/map.json --out .scratch/foundation-timeline/full
/usr/bin/python3 tools/preview.py --spec data/foundation-timeline/map.json --crop 0,0,700,480 --out .scratch/foundation-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/foundation-timeline/map.json --crop 700,0,700,480 --out .scratch/foundation-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/foundation-timeline/map.json --crop 0,480,700,480 --out .scratch/foundation-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/foundation-timeline/map.json --crop 700,480,700,480 --out .scratch/foundation-timeline/se
/usr/bin/python3 tools/preview.py foundation-timeline --reader --out .scratch/foundation-timeline/reader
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
}' foundation foundation-trantor foundation-genealogy foundation-timeline foundation-phase

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/foundation/map.json
/usr/bin/node tools/check.js --spec data/foundation-trantor/map.json
/usr/bin/node tools/check.js --spec data/foundation-genealogy/map.json
/usr/bin/node tools/check.js --spec data/foundation-timeline/map.json
/usr/bin/node tools/check.js --spec data/foundation-phase/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/foundation/map.json --json
/usr/bin/node tools/review.js --spec data/foundation-trantor/map.json --json
/usr/bin/node tools/review.js --spec data/foundation-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/foundation-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/foundation-phase/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/foundation.test.js

# 8. Validate patches/foundation.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/foundation.json","utf8"));
if(p.group!=="foundation")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/foundation.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worlds.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `foundation` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `foundation-trantor` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `foundation-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `foundation-phase` (`diagram:phase-space`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `foundation-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `forward-the-foundation`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `foundation`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `foundation-and-earth`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `foundation-and-empire`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `foundations-edge`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `prelude-to-foundation`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `second-foundation`:** Complete replacement plate submitted in `patches/foundation.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/foundation/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/foundation.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/foundation.json` (NEVER `tools/kit/write.js` or shared register files).
