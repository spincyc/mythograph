# Plan 133: The Coldfire Trilogy (`coldfire`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `133 / 146` |
| **Source Group** | `coldfire` (The Coldfire Trilogy) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `annals` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **5** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/annals.json`) |
| **Blocked Citations to Eradicate** | **25 file occurrence(s)** across 14 unique sheet URL(s), 3 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/coldfire.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/annals.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/coldfire.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/coldfire/` | **P2 (thin)** | `coldfire-01.json` (16.3 KiB), `coldfire-02.json` (25.3 KiB), `coldfire-03.json` (12.5 KiB), `geography.json` (6.6 KiB), `land.json` (104.2 KiB), `map.json` (0.4 KiB), `passages.json` (5.5 KiB), `places.json` (8.5 KiB), `prequel-01.json` (6.0 KiB), `prequel-02.json` (2.8 KiB) | `192,695 B` |
| `data/coldfire-timeline/` | **P2 (thin)** | `geography.json` (47.0 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-nightborn-coldfire-rising.json` (2.0 KiB), `vol-02-dominion.json` (1.4 KiB), `vol-03-black-sun-rising.json` (3.0 KiB), `vol-04-when-true-night-falls.json` (2.5 KiB), `vol-05-crown-of-shadows.json` (2.9 KiB) | `61,252 B` |
| `data/coldfire-phase/` | **P2 (thin)** | `geography.json` (27.7 KiB), `map.json` (0.6 KiB) | `29,017 B` |

- **Group Focused Test(s):** `tests/coldfire.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/coldfire.json` (write `{"group":"coldfire"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/annals.json`, `data/works/annals.json`, `docs/readings/annals.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/coldfire.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`coldfire`** (`land`): preserve sheet ID `coldfire`, book title(s) [“Black Sun Rising”, “When True Night Falls”, “Crown of Shadows”, “Nightborn: Coldfire Rising”, “Dominion”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`coldfire-timeline`** (`timeline:chronicle`): preserve sheet ID `coldfire-timeline`, book title(s) [“Nightborn: Coldfire Rising”, “Dominion”, “Black Sun Rising”, “When True Night Falls”, “Crown of Shadows”], and every valid existing ID (43 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`coldfire-phase`** (`diagram:phase-space`): preserve sheet ID `coldfire-phase`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **5 work(s)** in subject `annals`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `nightborn-coldfire-rising` | Nightborn: Coldfire Rising | C. S. Friedman | Coldfire prequels | `direct` | `coldfire-timeline` / Nightborn: Coldfire Rising | 6 / 6 | clean |
| 2 | `dominion` | Dominion | C. S. Friedman | Coldfire prequels | `direct` | `coldfire` / Dominion | 6 / 6 | clean |
| 3 | `black-sun-rising` | Black Sun Rising | C. S. Friedman | The Coldfire Trilogy | `direct` | `coldfire` / Black Sun Rising | 7 / 7 | clean |
| 4 | `when-true-night-falls` | When True Night Falls | C. S. Friedman | The Coldfire Trilogy | `direct` | `coldfire` / When True Night Falls | 7 / 7 | clean |
| 5 | `crown-of-shadows` | Crown of Shadows | C. S. Friedman | The Coldfire Trilogy | `direct` | `coldfire` / Crown of Shadows | 7 / 7 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `nightborn-coldfire-rising` — *Nightborn: Coldfire Rising*
- **`work.field` (clean):** `Encounters and relationships` — C. S. Friedman interview, SFFWorld · Erna’s fae and the Nightborn colony premise (<https://www.sffworld.com/2023/07/c-s-friedman-interview-nightborn-coldfire-trilogy/>)

#### `dominion` — *Dominion*
- **`work.field` (clean):** `Encounters and relationships` — C. S. Friedman in Pat’s Fantasy Hotlist · July 2023 interview on the Hunter’s transformation and revising Dominion (<https://fantasyhotlist.blogspot.com/2023/07/new-c-s-friedman-interview.html>)

#### `black-sun-rising` — *Black Sun Rising*
- **`work.field` (clean):** `Encounters and relationships` — C. S. Friedman · Black Sun Rising, chapter 1, dinner at the Inn of the New Sun · Everand preview (<https://www.everand.com/book/770530991/Black-Sun-Rising>)

#### `when-true-night-falls` — *When True Night Falls*
- **`work.field` (clean):** `Descent and its limits` — When True Night Falls · chapter 1 letter, with Merentha’s fan dictionary · Rakh, Hesseth and Khrast entries (<https://merentha.org/dictionary_wtnf.asp>)

#### `crown-of-shadows` — *Crown of Shadows*
- **`work.field` (clean):** `Development and transformation` — C. S. Friedman interview in Pat’s Fantasy Hotlist · Crown of Shadows ending (<https://fantasyhotlist.blogspot.com/2009/02/new-c-s-friedman-interview.html>)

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
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/scene-anchors.json` | 13.9 KiB | JSON keys: title, targets[9], summary, confidence, cases[9] |
| `research/chronology/scene-anchors.md` | 5.3 KiB | Nine local clocks hidden in opening scenes · The Wheel of Time · The Elric Saga · The Coldfire Trilogy · The Dying Earth · Earthsea · Between Two Fires · The Books of Babel |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-realms.json` | 41.7 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[4], citations[4], plates[4] |
| `research/diagrams-v2/plates-realms.md` | 9.8 KiB | Four ways to reckon with another world · Thomas Covenant · Acting under Unbelief · Elric · A forest with two calendars · Coldfire · The assessment that overran · Dying Earth · Return to Shanglestone Strand · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |

**Additional linked research files (14, grouped by directory):**
- `research/improvements/`: `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Nightborn%3A%20Coldfire%20Rising%20C.%20S.%20Friedman` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 25 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `coldfire` | data/coldfire/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy#Geography` |
| Sheet `coldfire` | data/coldfire/coldfire-01.json (“Black Sun Rising”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Sun_Rising` |
| Sheet `coldfire` | data/coldfire/coldfire-01.json (“Black Sun Rising”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire` | data/coldfire/coldfire-02.json (“When True Night Falls”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/When_True_Night_Falls` |
| Sheet `coldfire` | data/coldfire/coldfire-02.json (“When True Night Falls”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire` | data/coldfire/coldfire-02.json (“When True Night Falls”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Sun_Rising` |
| Sheet `coldfire` | data/coldfire/coldfire-03.json (“Crown of Shadows”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crown_of_Shadows` |
| Sheet `coldfire` | data/coldfire/coldfire-03.json (“Crown of Shadows”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire` | data/coldfire/prequel-01.json (“Nightborn: Coldfire Rising”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire` | data/coldfire/prequel-02.json (“Dominion”) -> sources[4] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/58975491-dominion` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Sun_Rising` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/When_True_Night_Falls` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crown_of_Shadows` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/vol-03-black-sun-rising.json (“Black Sun Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Sun_Rising` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/vol-04-when-true-night-falls.json (“When True Night Falls”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/vol-05-crown-of-shadows.json (“Crown of Shadows”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire-timeline` | data/coldfire-timeline/vol-05-crown-of-shadows.json (“Crown of Shadows”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crown_of_Shadows` |
| Sheet `coldfire-phase` | data/coldfire-phase/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |
| Sheet `coldfire-phase` | data/coldfire-phase/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Sun_Rising` |
| Sheet `coldfire-phase` | data/coldfire-phase/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/When_True_Night_Falls` |
| Sheet `coldfire-phase` | data/coldfire-phase/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crown_of_Shadows` |
| Plate `black-sun-rising` | data/plates/annals.json -> black-sun-rising.sources[2] (1-based #3; cited by #5 (Shop attack: A loss of memory), #6 (Later disturbance: A false servant), #7 (Calesta’s traps: A false Ciani)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Sun_Rising` |
| Plate `crown-of-shadows` | data/plates/annals.json -> crown-of-shadows.sources[0] (1-based #1; cited by #1 (The ascent: Two travellers), #2 (The confrontation: An opposite emotion), #3 (The Mother: A son), #4 (The return: Another confrontation), #5 (The apparent death: A witness leaves)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crown_of_Shadows` |
| Plate `when-true-night-falls` | data/plates/annals.json -> when-true-night-falls.sources[1] (1-based #2; cited by #2 (Desert crossing: Three sleepers), #3 (After the attack: The first intervention), #4 (Recovery: Healing), #5 (The chasm: A life given), #6 (The transfer: A borrowed life), #7 (Jenseny’s offer: A final exchange)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Coldfire_Trilogy` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/coldfire.json`, create `.scratch/coldfire/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~52 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `coldfire` | `land` | `orig` | **P2 (thin)** | `192,695 B` | `74,602 B` | `135,825 B` | `1.000` | 6 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: goodreads.com/book/show/ |
| `coldfire-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `61,252 B` | `53,907 B` | `68,539 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `coldfire-phase` | `diagram:phase-space` | `orig` | **P2 (thin)** | `29,017 B` | `23,148 B` | `29,005 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `coldfire` — Erna (P2, `land`)

- **Directory:** `data/coldfire/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** All positions are approximate. The western straits draw on Paul Boyer’s 1996 fan map. In When True Night Falls, chapter 1, Damien places the Achron mouth west of the landing and describes a mountain approach to the citadel. The dashed boundary marks the Canopy. Prequel routes use trilogy-era landmarks. The colony site,…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `192,695 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `134` | `>= 8` | ok | PASS |
| `stops` | `399` | `>= 40` | ok | PASS |
| `passages` | `59` | `>= 18` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `relief` | `61` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `17` (28 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** places/settlements: 24 (11 major) · estimates: 35 · regions: 23 · titles: 26 · details: 0 · rivers: 28, hills: 3, ridges: 30.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `coldfire-01.json` | Black Sun Rising | 33 | 132 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `coldfire-02.json` | When True Night Falls | 55 | 173 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `coldfire-03.json` | Crown of Shadows | 26 | 66 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `prequel-01.json` | Nightborn: Coldfire Rising | 15 | 17 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `prequel-02.json` | Dominion | 5 | 11 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `coldfire` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 17 of 33 in “Black Sun Rising”: Keeper of Souls, Amoril, Karril, Patriarch Jaxom IV, Kami, Narilka Lessing, Gresham Alder, Allesha Huyding a ; 23 of 55 in “When True Night Falls”: Matria of Mercia, Sara, Leman Kierstaad, Miranda Kierstaad, Istram Iseldas, The false Kierstaad, The fa ; 15 of 26 in “Crown of Shadows”: Narilka Lessing, Karril, Amoril, Mother of the Iezu, Riven Forrest, Almea Tarrant, Gresham Alder, Tabra Zefi *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 8 places: “Aramanth”, “Seth”, “Mordreth”, “Sheva”, “Iyama”, “Gehann”, “Hade”, “Asmody”
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Almea Tarrant” in “Black Sun Rising”

**Visual Quality & Composition Standard for `coldfire` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `coldfire`:**
1. **Eradicate all 10 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/coldfire.json`.
2. **Protect hard `p25` byte floor**: currently `192,695 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 5 volume(s) currently lacking visit callouts** (“Black Sun Rising”, “When True Night Falls”, “Crown of Shadows”, “Nightborn: Coldfire Rising”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `coldfire-phase` — The Coldfire Trilogy · Fae Intensity, Sacrifice & Moral Cost (P2, `diagram:phase-space`)

- **Directory:** `data/coldfire-phase/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:phase-space`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Who pays for power on Erna?
- **Current Sheet Note:** Gerald Tarrant buys centuries of life with the lives of his family at Merentha. On Mount Shaitan he defeats Calesta by offering his own. The Patriarch then gives his life to make the danger of Working permanent. Read across for the forces at work on Erna and up for the cost of calling on them. The earliest delay remain…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,017 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `29,017 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:phase-space` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `xAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated horizontal axis bands grounded in explicit textual dimensions (minimum 1). |
| `yAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated vertical axis bands grounded in explicit textual dimensions (minimum 1). |
| `quadrants` | Support | `4` | `>= 1` | PASS | Named phase-space regions emerging from the intersection of X and Y axes (minimum 1). |
| `contours` | Support | `2` | `>= 1` | PASS | Boundary curves or equilibrium regimes drawn across the phase space (minimum 1). |
| `frontiers` | Support | `1` | `>= 1` | PASS | Threshold lines marking irreversible narrative or physical state transitions (minimum 1). |
| `entities` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `vectors` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `legend` | Support | `5` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |
| `strip.milestones` | Support | `5` | `>= 1` | PASS | Synchronized bottom milestone strip anchoring phase transitions to chapter locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 15, populated layers: 9/9.

**Current `tools/review.js` Findings on `coldfire-phase` (8 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`5`): “Assessment delay (90 vs 5 yr) & null-fae immunity” is 8 words ; “III · FIVE ERNA TURNING POINTS FROM ORBITAL OVERRUN TO RE…” is 11 words ; “SEPARATING UNEXPLAINED DELAY, FOUNDING SACRIFICE, DARK DO…” is 9 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`3`): “dossier” in 1 place: “Erna Exchange Law & Assessment Overrun Dossier” ; “regime” in 7 places: “ORBITAL & SHIELDED REGIME”, “Orbital & shielded regime”, the group of “Orbital & shielded regime” and 4 more ; “trajectory” in 1 place: the note of “Mount Shaitan · Inversion of Cost”

**Visual Quality & Composition Standard for `coldfire-phase` (`diagram:phase-space`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `coldfire-phase`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/coldfire.json`.
2. **Protect hard `p25` byte floor**: currently `29,017 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (8 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `coldfire-timeline` — The Coldfire Trilogy · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/coldfire-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The First Sacrifice, Tarrant’s family sacrifice and a later massacre at Merentha are three different events. The final bargain gives the Hunter thirty-one days.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `61,252 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `43` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `8` | `>= 4` | ok | PASS |
| `routes / stops` | `24` routes / `121` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `15` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 43, tracks: 4, links: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-nightborn-coldfire-rising.json` | Nightborn: Coldfire Rising | 4 | 17 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-dominion.json` | Dominion | 3 | 8 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-03-black-sun-rising.json` | Black Sun Rising | 6 | 32 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-04-when-true-night-falls.json` | When True Night Falls | 5 | 30 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-05-crown-of-shadows.json` | Crown of Shadows | 6 | 34 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `coldfire-timeline` (1 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 2 https://en.wikipedia.org/wiki/When_True_Night_Falls, 5 https://www.goodreads.com/series/40358-the-coldfire

**Visual Quality & Composition Standard for `coldfire-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `coldfire-timeline`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/coldfire.json`.
2. **Protect hard `p25` byte floor**: currently `61,252 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 5 volume(s) currently lacking visit callouts** (“Nightborn: Coldfire Rising”, “Dominion”, “Black Sun Rising”, “When True Night Falls”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (1 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/coldfire.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/coldfire.json` **COMPLETELY REPLACES** the work's object in `data/plates/annals.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `black-sun-rising` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 3 sources, 5 places, 0 routes, 7 links.
- **Current `focus`:** A withheld name, an explanation at dinner and a false appearance at the inn change the reader’s understanding of the same man. Ciani can explain the Forest without recognizing its master.
- **Current `limit`:** The prologue’s identification follows a close reading. The dinner supplies Ciani’s theory of Jaggonath’s survival. The later attacks follow a synopsis.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Black_Sun_Rising`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `crown-of-shadows` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 3 sources, 2 places, 0 routes, 7 links.
- **Current `focus`:** A son is born from the part of Gerald that feeds on fear. Riven’s toast to a portrait gives that parentage a social form after the separation.
- **Current `limit`:** The account of the volcano follows a synopsis. Friedman’s later identification of the final speaker goes beyond the name the speaker can claim for himself.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Crown_of_Shadows`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `when-true-night-falls` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 2 sources, 3 places, 0 routes, 6 links.
- **Current `focus`:** A letter sets two descriptions of the rakh side by side. Later the narrator must distinguish the interventions of three companions who save the same girl at different moments.
- **Current `limit`:** Damien’s comparison of older accounts and drawings gives no intermediate generations. The late rescue and transfer follow summaries, with the author’s vocabulary preserved through a fan glossary.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Coldfire_Trilogy`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/coldfire patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/annals.json`, `data/plates/annals.json`, `docs/readings/annals.md`, and every existing file in `data/coldfire/`, `data/coldfire-timeline/`, `data/coldfire-phase/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/coldfire/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/coldfire/`, `data/coldfire-phase/`, `data/coldfire-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/coldfire.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/coldfire.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: coldfire (land)
/usr/bin/python3 tools/preview.py --spec data/coldfire/map.json --out .scratch/coldfire/full
/usr/bin/python3 tools/preview.py --spec data/coldfire/map.json --crop 0,0,700,480 --out .scratch/coldfire/nw
/usr/bin/python3 tools/preview.py --spec data/coldfire/map.json --crop 700,0,700,480 --out .scratch/coldfire/ne
/usr/bin/python3 tools/preview.py --spec data/coldfire/map.json --crop 0,480,700,480 --out .scratch/coldfire/sw
/usr/bin/python3 tools/preview.py --spec data/coldfire/map.json --crop 700,480,700,480 --out .scratch/coldfire/se
/usr/bin/python3 tools/preview.py coldfire --reader --out .scratch/coldfire/reader
# Sheet: coldfire-phase (diagram:phase-space)
/usr/bin/python3 tools/preview.py --spec data/coldfire-phase/map.json --out .scratch/coldfire-phase/full
/usr/bin/python3 tools/preview.py --spec data/coldfire-phase/map.json --crop 0,0,700,480 --out .scratch/coldfire-phase/nw
/usr/bin/python3 tools/preview.py --spec data/coldfire-phase/map.json --crop 700,0,700,480 --out .scratch/coldfire-phase/ne
/usr/bin/python3 tools/preview.py --spec data/coldfire-phase/map.json --crop 0,480,700,480 --out .scratch/coldfire-phase/sw
/usr/bin/python3 tools/preview.py --spec data/coldfire-phase/map.json --crop 700,480,700,480 --out .scratch/coldfire-phase/se
/usr/bin/python3 tools/preview.py coldfire-phase --reader --out .scratch/coldfire-phase/reader
# Sheet: coldfire-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/coldfire-timeline/map.json --out .scratch/coldfire-timeline/full
/usr/bin/python3 tools/preview.py --spec data/coldfire-timeline/map.json --crop 0,0,700,480 --out .scratch/coldfire-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/coldfire-timeline/map.json --crop 700,0,700,480 --out .scratch/coldfire-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/coldfire-timeline/map.json --crop 0,480,700,480 --out .scratch/coldfire-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/coldfire-timeline/map.json --crop 700,480,700,480 --out .scratch/coldfire-timeline/se
/usr/bin/python3 tools/preview.py coldfire-timeline --reader --out .scratch/coldfire-timeline/reader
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
}' coldfire coldfire-timeline coldfire-phase

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/coldfire/map.json
/usr/bin/node tools/check.js --spec data/coldfire-timeline/map.json
/usr/bin/node tools/check.js --spec data/coldfire-phase/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/coldfire/map.json --json
/usr/bin/node tools/review.js --spec data/coldfire-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/coldfire-phase/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/coldfire.test.js

# 8. Validate patches/coldfire.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/coldfire.json","utf8"));
if(p.group!=="coldfire")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/coldfire.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/annals.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `coldfire` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `coldfire-phase` (`diagram:phase-space`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `coldfire-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `black-sun-rising`:** Complete replacement plate submitted in `patches/coldfire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `crown-of-shadows`:** Complete replacement plate submitted in `patches/coldfire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `when-true-night-falls`:** Complete replacement plate submitted in `patches/coldfire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/coldfire/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/coldfire.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/coldfire.json` (NEVER `tools/kit/write.js` or shared register files).
