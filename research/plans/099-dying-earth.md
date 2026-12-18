# Plan 099: The Dying Earth (`dying-earth`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `099 / 146` |
| **Source Group** | `dying-earth` (The Dying Earth) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.979`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **4 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **32 file occurrence(s)** across 16 unique sheet URL(s), 4 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/dying-earth.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dying-earth.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/dying-earth/` | **P2 (thin)** | `de-01.json` (8.7 KiB), `de-02.json` (9.0 KiB), `de-03.json` (9.8 KiB), `de-04.json` (8.7 KiB), `geography.json` (1.5 KiB), `land.json` (84.2 KiB), `map.json` (0.5 KiB), `passages.json` (9.3 KiB), `places.json` (14.1 KiB) | `149,094 B` |
| `data/dying-earth-timeline/` | **P1 (thin)** | `geography.json` (38.8 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-the-dying-earth.json` (1.5 KiB), `vol-02-the-eyes-of-the-overworld.json` (2.3 KiB), `vol-03-cugels-saga.json` (1.4 KiB), `vol-04-rhialto-the-marvellous.json` (2.4 KiB) | `48,588 B` |
| `data/dying-earth-ledger/` | **P1 (thin)** | `geography.json` (16.9 KiB), `map.json` (0.6 KiB) | `17,893 B` |

- **Group Focused Test(s):** `tests/dying-earth.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dying-earth.json` (write `{"group":"dying-earth"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dying-earth.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`dying-earth`** (`land`): preserve sheet ID `dying-earth`, book title(s) [“The Dying Earth”, “The Eyes of the Overworld”, “Cugel’s Saga”, “Rhialto the Marvellous”], and every valid existing ID (34 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dying-earth-timeline`** (`timeline:chronicle`): preserve sheet ID `dying-earth-timeline`, book title(s) [“The Dying Earth”, “The Eyes of the Overworld”, “Cugel’s Saga”, “Rhialto the Marvellous”], and every valid existing ID (37 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dying-earth-ledger`** (`diagram:ledger`): preserve sheet ID `dying-earth-ledger`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-dying-earth` | The Dying Earth | Jack Vance | American far future fantasy | `direct` | `dying-earth` / The Dying Earth | 10 / 10 | clean |
| 2 | `the-eyes-of-the-overworld` | The Eyes of the Overworld | Jack Vance | The Dying Earth | `direct` | `dying-earth` / The Eyes of the Overworld | 10 / 10 | clean |
| 3 | `cugels-saga` | Cugel's Saga | Jack Vance | The Dying Earth | `direct` | `dying-earth` / Cugel’s Saga | 11 / 11 | clean |
| 4 | `rhialto-the-marvellous` | Rhialto the Marvellous | Jack Vance | The Dying Earth | `direct` | `dying-earth` / Rhialto the Marvellous | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-dying-earth` — *The Dying Earth*
- **`work.field` (clean):** `Encounters and relationships` — Brandon Hachey · Earth’s Last Hour, chapter 2, quoting Vance’s garden scene on p. 18 (<https://dalspaceb.library.dal.ca/server/api/core/bitstreams/05caf499-cc44-46c3-b326-3587f8449a2f/content#page=14>)

#### `the-eyes-of-the-overworld` — *The Eyes of the Overworld*
- **`work.field` (clean):** `Encounters and relationships` — Jack Vance, The Manse of Iucounu, Fantasy and Science Fiction, July 1966 (Mercury Press), pp. 113–115 and 121–123; checked against an unofficial scan (unlinked print)

#### `cugels-saga` — *Cugel's Saga*
- **`work.field` (clean):** `Kinds and names` — Macmillan · Jack Vance, Cugel’s Saga, I.1 Flutic · publisher excerpt (<https://us.macmillan.com/books/9781466821965/cugeltheskybreakspatterlight/>)

#### `rhialto-the-marvellous` — *Rhialto the Marvellous*
- **`work.field` (clean):** `Encounters and relationships` — Macmillan excerpt · The Murthe, section 1 (<https://us.macmillan.com/books/9781466821972/rhialtothemarvellous/>)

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
| `research/chronology/scene-anchors.json` | 13.9 KiB | JSON keys: title, targets[9], summary, confidence, cases[9] |
| `research/chronology/scene-anchors.md` | 5.3 KiB | Nine local clocks hidden in opening scenes · The Wheel of Time · The Elric Saga · The Coldfire Trilogy · The Dying Earth · Earthsea · Between Two Fires · The Books of Babel |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/dying-earth-genealogy.json` | 34.8 KiB | JSON keys: title, summary, confidence, baseline, id, targets[3], citations[7], nodes[47], edges[65], unions[0] |
| `research/companions-v2/dying-earth-genealogy.md` | 4.4 KiB | Who inherits a spell? · Four panels · Build and inspection · Evidence and checks |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-realms.json` | 41.7 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[4], citations[4], plates[4] |
| `research/diagrams-v2/plates-realms.md` | 9.8 KiB | Four ways to reckon with another world · Thomas Covenant · Acting under Unbelief · Elric · A forest with two calendars · Coldfire · The assessment that overran · Dying Earth · Return to Shanglestone Strand · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (18, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/tours-v2/`: `deep-time.json`, `deep-time.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Dying%20Earth%20Jack%20Vance` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 32 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `dying-earth` | data/dying-earth/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Sheet `dying-earth` | data/dying-earth/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dying_Earth` |
| Sheet `dying-earth` | data/dying-earth/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld` |
| Sheet `dying-earth` | data/dying-earth/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cugel%27s_Saga` |
| Sheet `dying-earth` | data/dying-earth/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rhialto_the_Marvellous` |
| Sheet `dying-earth` | data/dying-earth/de-01.json (“The Dying Earth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dying_Earth` |
| Sheet `dying-earth` | data/dying-earth/de-01.json (“The Dying Earth”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Sheet `dying-earth` | data/dying-earth/de-02.json (“The Eyes of the Overworld”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld` |
| Sheet `dying-earth` | data/dying-earth/de-02.json (“The Eyes of the Overworld”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Sheet `dying-earth` | data/dying-earth/de-02.json (“The Eyes of the Overworld”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jack_Vance` |
| Sheet `dying-earth` | data/dying-earth/de-03.json (“Cugel’s Saga”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cugel%27s_Saga` |
| Sheet `dying-earth` | data/dying-earth/de-03.json (“Cugel’s Saga”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Sheet `dying-earth` | data/dying-earth/de-04.json (“Rhialto the Marvellous”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rhialto_the_Marvellous` |
| Sheet `dying-earth` | data/dying-earth/de-04.json (“Rhialto the Marvellous”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Sheet `dying-earth` | data/dying-earth/de-04.json (“Rhialto the Marvellous”) -> sources[7] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/102100` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dying_Earth` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cugel%27s_Saga` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rhialto_the_Marvellous` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jack_Vance` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/vol-01-the-dying-earth.json (“The Dying Earth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dying_Earth` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/vol-02-the-eyes-of-the-overworld.json (“The Eyes of the Overworld”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/vol-03-cugels-saga.json (“Cugel’s Saga”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cugel%27s_Saga` |
| Sheet `dying-earth-timeline` | data/dying-earth-timeline/vol-04-rhialto-the-marvellous.json (“Rhialto the Marvellous”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rhialto_the_Marvellous` |
| Sheet `dying-earth-ledger` | data/dying-earth-ledger/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld` |
| Sheet `dying-earth-ledger` | data/dying-earth-ledger/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cugel%27s_Saga` |
| Sheet `dying-earth-ledger` | data/dying-earth-ledger/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dying_Earth_(series)` |
| Plate `cugels-saga` | data/plates/fantastic.json -> cugels-saga.sources[0] (1-based #1; cited by #1 (I.1: A changed route), #3 (I.1 · business: A supply chain), #4 (I.1 · discovery: An exceptional scale), #5 (I.1 · flight: Two divers), #6 (I.2–II.3 · ship: A seizure), #7 (II · night watch: Reversing course), #8 (II · grounding: A pursuit), #9 (V.2: An exhibit), #10 (VI.1–2: An assembly), #11 (VI.2: A dissolution)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cugel%27s_Saga` |
| Plate `rhialto-the-marvellous` | data/plates/fantastic.json -> rhialto-the-marvellous.sources[1] (1-based #2; cited by #4 (The Murthe: A visitor in time), #5 (Fader’s Waft: A seizure), #6 (Fader’s Waft · inspection: An unreliable authority), #7 (Fader’s Waft · quest: An earlier copy), #8 (Morreion · background: The first search), #10 (Morreion · expedition: The second search)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rhialto_the_Marvellous` |
| Plate `the-dying-earth` | data/plates/fantastic.json -> the-dying-earth.sources[1] (1-based #2; cited by #2 (Turjan of Miir · errand: A price), #3 (Turjan of Miir · instruction: A second creation), #4 (Mazirian the Magician: An involuntary teacher), #5 (Mazirian the Magician · pursuit: Reversal), #6 (T’sais: A search for beauty), #7 (Liane the Wayfarer: The missing tapestry), #8 (Liane the Wayfarer · close: Two threads), #9 (Ulan Dhor: Two tablets), #10 (Guyal of Sfere: A father’s gifts)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dying_Earth` |
| Plate `the-eyes-of-the-overworld` | data/plates/fantastic.json -> the-eyes-of-the-overworld.sources[0] (1-based #1; cited by #1 (Opening bargain: A painful monitor), #2 (The Overworld: An enforced passage), #3 (The Overworld · villages: A queue), #4 (The Overworld · escape: An acquisition), #5 (After Cil · book version: A terrible price)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dying-earth.json`, create `.scratch/dying-earth/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~76 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **4 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `dying-earth` | `land` | `orig` | **P2 (thin)** | `149,094 B` | `74,602 B` | `135,825 B` | `1.000` | 7 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: goodreads.com/book/show/ |
| `dying-earth-timeline` | `timeline:chronicle` | `orig` | **P1 (thin)** | `48,588 B` | `53,907 B` | `68,539 B` | `1.000` | 6 | 2 deficit(s): dirBytes: 48588 < historical p25 53907; weak_citation: en.wikipedia.org |
| `dying-earth-ledger` | `diagram:ledger` | `orig` | **P1 (thin)** | `17,893 B` | `23,148 B` | `29,005 B` | `0.979` | 3 | 3 deficit(s): dirBytes: 17893 < 20480; dirBytes: 17893 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `dying-earth-ledger` — The Dying Earth · Cugel's Bargains, Curses & Unpaid Debts (P1, `diagram:ledger`)

- **Directory:** `data/dying-earth-ledger/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.979` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:ledger`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** What does each bargain cost Cugel?
- **Current Sheet Note:** Double-entry custody and consequence ledger auditing Cugel the Clever’s two northern banishments across Jack Vance’s The Eyes of the Overworld (Chs. 1–7) and Cugel’s Saga / Cugel, The Skybreak Spatterlight (I–VI). Strictly separates observed custody transfers, seizures, and forfeitures (Firx bound to Cugel’s liver, the…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,893 B` | **`23,148 B`** (p50: `29,005 B`) | **+5,255 B needed** | **FAIL** |
| `dirBytes` (structural) | `17,893 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +2,587 B | **FAIL** |
| `sources` | `5` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:ledger` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `accounts` | Support | `7` | `>= 1` | PASS | Distinct holders, estates, institutions, or custodial accounts tracked in the ledger (minimum 1). |
| `entries` | **Core** | `11` | `>= 4` | PASS | CORE (>=4): Verified transfer, debt, valuation, or consequence rows — never inventing fake totals. |
| `anchors` | Support | `8` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `notes` | Support | `3` | `>= 1` | PASS | Editorial caveats separating verified transfers from unverified valuations or missing balances (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 17893 < 20480`
- `dirBytes: 17893 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 4/4.

**Current `tools/review.js` Findings on `dying-earth-ledger` (3 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`3`): “analytical” in 1 place: “Double-Entry Analytical Register” ; “audit” in 1 place: the sheet’s note ; “ledger” in 6 places: the sheet’s note, the kicker of “The Dying Earth · Cugel's Bargains, Curses & Unpaid Debts”, the kicker of “CUGEL’S BA

**Visual Quality & Composition Standard for `dying-earth-ledger` (`diagram:ledger`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `dying-earth-ledger`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dying-earth.json`.
2. **Meet hard historical `p25` byte floor (+5,255 B minimum, from 17,893 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (3 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `dying-earth-timeline` — The Dying Earth · Timeline (P1, `timeline:chronicle`)

- **Directory:** `data/dying-earth-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Twice Cugel must travel home from the north. Only the detour imposed by Pharesm sends him back in time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `48,588 B` | **`53,907 B`** (p50: `68,539 B`) | **+5,319 B needed** | **FAIL** |
| `events` | `37` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `14` routes / `83` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `14` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 48588 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 37, tracks: 4, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-dying-earth.json` | The Dying Earth | 4 | 14 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-02-the-eyes-of-the-overworld.json` | The Eyes of the Overworld | 3 | 28 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-03-cugels-saga.json` | Cugel’s Saga | 2 | 17 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-04-rhialto-the-marvellous.json` | Rhialto the Marvellous | 5 | 24 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dying-earth-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Dying_Earth_(series), 5 https://en.wikipedia.org/wiki/Jack_Vance
- **LOOK: Jargon** (`1`): “tapestry” in 3 places: “Chun and the tapestry”, the note of “Chun and the tapestry”, “Chun and the tapestry”

**Visual Quality & Composition Standard for `dying-earth-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `dying-earth-timeline`:**
1. **Eradicate all 10 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dying-earth.json`.
2. **Meet hard historical `p25` byte floor (+5,319 B minimum, from 48,588 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Dying Earth”, “The Eyes of the Overworld”, “Cugel’s Saga”, “Rhialto the Marvellous”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `dying-earth` — The Dying Earth · Ascolais & The Overworld (P2, `land`)

- **Directory:** `data/dying-earth/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Conjectural 21st-Aeon synthesis honoring Jack Vance’s four Dying Earth volumes and the classic cartographic tradition (including Pelgrane Press’s Sarah Wroot maps). Relative placements unite Ascolais, Almery, white-walled Kaiin, the Scaum Valley, the Mountains of Magnatz, the Marshes of Cutz, the Ocean of Sighs, Shangl…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `149,094 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `72` | `>= 8` | ok | PASS |
| `stops` | `227` | `>= 40` | ok | PASS |
| `passages` | `62` | `>= 18` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `relief` | `42` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `8` (18 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** places/settlements: 34 (21 major) · estimates: 15 · regions: 11 · titles: 23 · details: 24 · rivers: 12, hills: 11, ridges: 19.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `de-01.json` | The Dying Earth | 19 | 44 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `de-02.json` | The Eyes of the Overworld | 18 | 63 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `de-03.json` | Cugel’s Saga | 18 | 55 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `de-04.json` | Rhialto the Marvellous | 17 | 65 | 0 | 8 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dying-earth` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 8 of 19 in “The Dying Earth”: T’sais and Etarr, Etarr, Pandelume, Lith, Kandive the Golden, Elai, Curator of the Museum, Kerlin ; 5 of 18 in “The Eyes of the Overworld”: Silver Desert Pilgrims, Pharesm the Sorcerer, Lumarth, Cil Hermit, Oracle of Kauchique ; 2 of 18 in “Cugel’s Saga”: Duke Orbal, Matrons of Lausicaa
- **LOOK: Place no journey visits** (`1`): 1 place: “Pergolo”
- **LOOK: Source never cited** (`3`): 3 entries in the sources of “The Dying Earth”: 3 https://www.isfdb.org/cgi-bin/pe.cgi?1404, 4 https://pelgranepress.com/dying-earth/, 5 http ; 3 entries in the sources of “Cugel’s Saga”: 3 https://www.isfdb.org/cgi-bin/pe.cgi?1404, 4 https://pelgranepress.com/dying-earth/, 5 https:/ ; 3 entries in the sources of “Rhialto the Marvellous”: 3 https://www.isfdb.org/cgi-bin/pe.cgi?1404, 4 https://pelgranepress.com/dying-earth/,
- **LOOK: Long note** (`1`): the note of “Cugel the Clever” in “Cugel’s Saga” is 70 words
- **LOOK: Jargon** (`1`): “tapestry” in 2 places: the note of “Liane the Wayfarer” in “The Dying Earth”, the note of “Lith” in “The Dying Earth”
- **LOOK: Straight quotes** (`1`): 11 texts: “Mazirian's Manse”, “Hache-Moncour's Manse”, “Fader's Waft” and 8 more

**Visual Quality & Composition Standard for `dying-earth` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `dying-earth`:**
1. **Eradicate all 15 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dying-earth.json`.
2. **Protect hard `p25` byte floor**: currently `149,094 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Dying Earth”, “The Eyes of the Overworld”, “Cugel’s Saga”, “Rhialto the Marvellous”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/dying-earth.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/dying-earth.json` **COMPLETELY REPLACES** the work's object in `data/plates/fantastic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `cugels-saga` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 2 sources, 6 places, 2 routes, 6 links.
- **Current `focus`:** Water separates what the Spatterlight reassembles. First follow the ordinary business of digging scales out of the mud and selling them through intermediaries. That chain explains how so many can end up together.
- **Current `limit`:** The Flutic scene follows the publisher’s sample under the alternate title Cugel the Skybreak Spatterlight. The later voyage and fountain episode use the chapter synopsis. The manse and the central scale have different fates.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Cugel%27s_Saga`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `rhialto-the-marvellous` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 3 sources, 4 places, 0 routes, 5 links.
- **Current `focus`:** A daydream at the breakfast table expands into journeys on two different axes. The missing code requires a search through time. The missing magician takes the company toward the edge of space.
- **Current `limit`:** Breakfast follows the publisher’s excerpt. The later searches follow a synopsis and a quoted departure. Morreion appeared separately in 1973 before taking the final position here.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Rhialto_the_Marvellous`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-dying-earth` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 2 sources, 5 places, 1 routes, 9 links.
- **Current `focus`:** The six stories keep changing the price of knowledge. An amulet purchases instruction, a prisoner cannot be made to teach and a father equips his son to put questions to a curator.
- **Current `limit`:** The sequence follows the six-story collection in its original order. Hachey quotes the first meeting in the garden. The later stories follow a synopsis. Similar names conceal two creators and two lives.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Dying_Earth`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-eyes-of-the-overworld` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 5 sources, 3 places, 2 routes, 6 links.
- **Current `focus`:** Two creatures and two errors make the homecoming deceptive. Firx departs before the manse, and the first failed spell still leaves Cugel a second chance to speak carefully.
- **Current `limit`:** The contents order is the book’s, with Cil second. The million-year displacement and the two errors use the April and July 1966 magazine texts. Resemblance does not establish the return of Firx.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Eyes_of_the_Overworld`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dying-earth patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/dying-earth/`, `data/dying-earth-timeline/`, `data/dying-earth-ledger/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dying-earth/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/dying-earth-ledger/`, `data/dying-earth-timeline/`, `data/dying-earth/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/dying-earth.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/dying-earth.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: dying-earth-ledger (diagram:ledger)
/usr/bin/python3 tools/preview.py --spec data/dying-earth-ledger/map.json --out .scratch/dying-earth-ledger/full
/usr/bin/python3 tools/preview.py --spec data/dying-earth-ledger/map.json --crop 0,0,700,480 --out .scratch/dying-earth-ledger/nw
/usr/bin/python3 tools/preview.py --spec data/dying-earth-ledger/map.json --crop 700,0,700,480 --out .scratch/dying-earth-ledger/ne
/usr/bin/python3 tools/preview.py --spec data/dying-earth-ledger/map.json --crop 0,480,700,480 --out .scratch/dying-earth-ledger/sw
/usr/bin/python3 tools/preview.py --spec data/dying-earth-ledger/map.json --crop 700,480,700,480 --out .scratch/dying-earth-ledger/se
/usr/bin/python3 tools/preview.py dying-earth-ledger --reader --out .scratch/dying-earth-ledger/reader
# Sheet: dying-earth-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/dying-earth-timeline/map.json --out .scratch/dying-earth-timeline/full
/usr/bin/python3 tools/preview.py --spec data/dying-earth-timeline/map.json --crop 0,0,700,480 --out .scratch/dying-earth-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/dying-earth-timeline/map.json --crop 700,0,700,480 --out .scratch/dying-earth-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/dying-earth-timeline/map.json --crop 0,480,700,480 --out .scratch/dying-earth-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/dying-earth-timeline/map.json --crop 700,480,700,480 --out .scratch/dying-earth-timeline/se
/usr/bin/python3 tools/preview.py dying-earth-timeline --reader --out .scratch/dying-earth-timeline/reader
# Sheet: dying-earth (land)
/usr/bin/python3 tools/preview.py --spec data/dying-earth/map.json --out .scratch/dying-earth/full
/usr/bin/python3 tools/preview.py --spec data/dying-earth/map.json --crop 0,0,700,480 --out .scratch/dying-earth/nw
/usr/bin/python3 tools/preview.py --spec data/dying-earth/map.json --crop 700,0,700,480 --out .scratch/dying-earth/ne
/usr/bin/python3 tools/preview.py --spec data/dying-earth/map.json --crop 0,480,700,480 --out .scratch/dying-earth/sw
/usr/bin/python3 tools/preview.py --spec data/dying-earth/map.json --crop 700,480,700,480 --out .scratch/dying-earth/se
/usr/bin/python3 tools/preview.py dying-earth --reader --out .scratch/dying-earth/reader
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
}' dying-earth dying-earth-timeline dying-earth-ledger

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/dying-earth/map.json
/usr/bin/node tools/check.js --spec data/dying-earth-timeline/map.json
/usr/bin/node tools/check.js --spec data/dying-earth-ledger/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/dying-earth/map.json --json
/usr/bin/node tools/review.js --spec data/dying-earth-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dying-earth-ledger/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/dying-earth.test.js

# 8. Validate patches/dying-earth.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dying-earth.json","utf8"));
if(p.group!=="dying-earth")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dying-earth.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `dying-earth-ledger` (`diagram:ledger`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dying-earth-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dying-earth` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `cugels-saga`:** Complete replacement plate submitted in `patches/dying-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `rhialto-the-marvellous`:** Complete replacement plate submitted in `patches/dying-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-dying-earth`:** Complete replacement plate submitted in `patches/dying-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-eyes-of-the-overworld`:** Complete replacement plate submitted in `patches/dying-earth.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/dying-earth/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dying-earth.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dying-earth.json` (NEVER `tools/kit/write.js` or shared register files).
