# Plan 036: The Bas-Lag Trilogy (`bas-lag`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `036 / 146` |
| **Source Group** | `bas-lag` (The Bas-Lag Trilogy) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.968`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **36 file occurrence(s)** across 17 unique sheet URL(s), 3 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/bas-lag.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/bas-lag.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/bas-lag-new-crobuzon/` | **P2 (thin)** | `geography.json` (2.6 KiB), `land.json` (69.3 KiB), `map.json` (0.4 KiB), `nc-01.json` (17.2 KiB), `nc-02.json` (5.0 KiB), `nc-03.json` (12.0 KiB), `passages.json` (9.4 KiB), `places.json` (13.8 KiB) | `132,904 B` |
| `data/bas-lag/` | **P1 (thin)** | `bl-01.json` (4.1 KiB), `bl-02.json` (12.3 KiB), `bl-03.json` (12.6 KiB), `geography.json` (3.6 KiB), `land.json` (17.1 KiB), `map.json` (0.4 KiB), `passages.json` (10.7 KiB), `places.json` (11.6 KiB) | `74,142 B` |
| `data/bas-lag-timeline/` | **P1 (thin)** | `geography.json` (42.2 KiB), `map.json` (0.4 KiB), `places.json` (0.5 KiB), `vol-01-perdido-street-station.json` (2.1 KiB), `vol-02-the-scar.json` (3.2 KiB), `vol-03-iron-council.json` (3.2 KiB) | `52,814 B` |
| `data/bas-lag-forks/` | **P0 (stub)** | `geography.json` (15.0 KiB), `map.json` (0.6 KiB) | `15,949 B` |

- **Group Focused Test(s):** `tests/bas-lag.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/bas-lag.json` (write `{"group":"bas-lag"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/bas-lag.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`bas-lag-new-crobuzon`** (`land`): preserve sheet ID `bas-lag-new-crobuzon`, book title(s) [“Perdido Street Station”, “The Scar”, “Iron Council”], and every valid existing ID (37 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`bas-lag`** (`land`): preserve sheet ID `bas-lag`, book title(s) [“Perdido Street Station”, “The Scar”, “Iron Council”], and every valid existing ID (34 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`bas-lag-timeline`** (`timeline:chronicle`): preserve sheet ID `bas-lag-timeline`, book title(s) [“Perdido Street Station”, “The Scar”, “Iron Council”], and every valid existing ID (40 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`bas-lag-forks`** (`diagram:forks`): preserve sheet ID `bas-lag-forks`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `perdido-street-station` | Perdido Street Station | China Miéville | The Bas-Lag Trilogy | `direct` | `bas-lag-new-crobuzon` / Perdido Street Station | 11 / 11 | clean |
| 2 | `the-scar` | The Scar | China Miéville | The Bas-Lag Trilogy | `direct` | `bas-lag` / The Scar | 11 / 11 | clean |
| 3 | `iron-council` | Iron Council | China Miéville | The Bas-Lag Trilogy | `direct` | `bas-lag-new-crobuzon` / Iron Council | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `perdido-street-station` — *Perdido Street Station*
- **`work.field` (clean):** `Development and transformation` — Kirkus Reviews · Perdido Street Station · Isaac’s flight experiments and the escape (<https://www.kirkusreviews.com/book-reviews/china-mieville/perdido-street-station/>)

#### `the-scar` — *The Scar*
- **`work.field` (clean):** `Encounters and relationships` — Bas-Lag Wiki · The Scar, prologue synopsis (<https://baslag.fandom.com/wiki/The_Scar_%28novel%29#Prologue>)

#### `iron-council` — *Iron Council*
- **`work.field` (clean):** `Encounters and relationships` — Nandini Ramachandran, Golem of Memory · II. A Breach in Time · railway flashback commentary (<https://ancillaryreviewofbooks.org/2021/01/25/golem-of-memory-revolutionary-interruptions-railway-imaginaries-and-china-mievilles-bas-lag/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **38 linked research file(s)**:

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
| `research/companions-v2/bas-lag-genealogy.json` | 30.8 KiB | JSON keys: id, title, summary, baseline, confidence, targets[3], citations[15], nodes[58], edges[62], unions[1] |
| `research/companions-v2/bas-lag-genealogy.md` | 7.4 KiB | Who speaks for Armada? Offices and collective action in Bas-Lag · Which authority crosses the water? · Two revolutions and a rendezvous · Build contract · Live review · Source register |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-traces.json` | 56.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[10], citations[10], plates[5] |
| `research/diagrams-v2/plates-traces.md` | 13.2 KiB | Traces · What survives a broken sequence · Rifters · Two ways to count five years · Broken Earth · Voices bracketing an interlude · Bas-Lag · A credential acquired in arrears · Between Two Fires · Bread, burial and the barn · Zafón · Copies that carry messages · Testing the projection · Editions and supporting sources |

**Additional linked research files (20, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/studies-v2/`: `deceptive-maps.json`, `deceptive-maps.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Perdido%20Street%20Station%20China%20Mi%C3%A9ville` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 36 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/China_Mi%C3%A9ville` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-01.json (“Perdido Street Station”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-01.json (“Perdido Street Station”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-01.json (“Perdido Street Station”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/China_Mi%C3%A9ville` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-02.json (“The Scar”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-02.json (“The Scar”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-03.json (“Iron Council”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Sheet `bas-lag-new-crobuzon` | data/bas-lag-new-crobuzon/nc-03.json (“Iron Council”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag` | data/bas-lag/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag` | data/bas-lag/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Sheet `bas-lag` | data/bas-lag/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag` | data/bas-lag/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Sheet `bas-lag` | data/bas-lag/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/China_Mi%C3%A9ville` |
| Sheet `bas-lag` | data/bas-lag/bl-01.json (“Perdido Street Station”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Sheet `bas-lag` | data/bas-lag/bl-01.json (“Perdido Street Station”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag` | data/bas-lag/bl-02.json (“The Scar”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag` | data/bas-lag/bl-02.json (“The Scar”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag` | data/bas-lag/bl-03.json (“Iron Council”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Sheet `bas-lag` | data/bas-lag/bl-03.json (“Iron Council”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/vol-01-perdido-street-station.json (“Perdido Street Station”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/vol-02-the-scar.json (“The Scar”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag-timeline` | data/bas-lag-timeline/vol-03-iron-council.json (“Iron Council”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Sheet `bas-lag-forks` | data/bas-lag-forks/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bas-Lag` |
| Sheet `bas-lag-forks` | data/bas-lag-forks/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |
| Sheet `bas-lag-forks` | data/bas-lag-forks/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Plate `iron-council` | data/plates/fantastic.json -> iron-council.sources[2] (1-based #3; cited by #6 (Railway history: A seizure), #7 (The moving community: A reusable railway), #8 (City revolt: A missed connection)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Council` |
| Plate `perdido-street-station` | data/plates/fantastic.json -> perdido-street-station.sources[1] (1-based #2; cited by #3 (Parallel commission: A portrait in three dimensions), #4 (Collection: An unusual specimen), #5 (Feeding: An accidental observation), #6 (Emergence: An escape), #7 (Motley’s business: The connection)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perdido_Street_Station` |
| Plate `the-scar` | data/plates/fantastic.json -> the-scar.sources[1] (1-based #2; cited by #2 (Passage: An unexpected citizenship), #6 (Loss: A new necessity), #8 (Expedition: Private business), #10 (After the rising: A second challenge)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Scar_(novel)` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/bas-lag.json`, create `.scratch/bas-lag/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~86 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `bas-lag-new-crobuzon` | `land` (survey) | `orig` | **P2 (thin)** | `132,904 B` | `74,602 B` | `135,825 B` | `1.000` | 5 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `bas-lag` | `land` | `orig` | **P1 (thin)** | `74,142 B` | `74,602 B` | `135,825 B` | `0.967` | 5 | 3 deficit(s): coastVertices: 4 < 5; dirBytes: 74142 < historical p25 74602; … |
| `bas-lag-timeline` | `timeline:chronicle` | `orig` | **P1 (thin)** | `52,814 B` | `53,907 B` | `68,539 B` | `1.000` | 4 | 2 deficit(s): dirBytes: 52814 < historical p25 53907; weak_citation: en.wikipedia.org |
| `bas-lag-forks` | `diagram:forks` | `orig` | **P0 (stub)** | `15,949 B` | `23,148 B` | `29,005 B` | `0.968` | 3 | 3 deficit(s): dirBytes: 15949 < 20480; dirBytes: 15949 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `bas-lag-forks` — The Bas-Lag Trilogy · Possibility Sword, Time-Golem & Armada Counterfactuals (P0, `diagram:forks`)

- **Directory:** `data/bas-lag-forks/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.968` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:forks`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** China Miéville (2000–2004) · Hedrigall’s Destroyed Armada, Uther Doul’s Possibility Mining & Judah’s Time-Golem
- **Current Sheet Note:** Guarded condition-fork state machine contrasting Bas-Lag’s two signature counterfactual architectures: in The Scar, Hedrigall reports a wreck whose reality remains undecided while Bellis Coldwine leaves Uther Doul’s Possibility Sword design unresolved; in Iron Council, Judah Low freezes the Perpetual Train in a time-go…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `15,949 B` | **`23,148 B`** (p50: `29,005 B`) | **+7,199 B needed** | **FAIL** |
| `dirBytes` (structural) | `15,949 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +4,531 B | **FAIL** |
| `sources` | `5` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:forks` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `4` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `states` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Distinct canonical, counterfactual, hypothetical, or disputed branch states. |
| `gates` | Support | `3` | `>= 1` | PASS | Explicit decision, condition, or narrative pivot gates where branches diverge (minimum 1). |
| `transitions` | Support | `9` | `>= 1` | PASS | Directed branch connectors from gates to outcomes with certainty coding (minimum 1). |
| `anchors` | Support | `4` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 15949 < 20480`
- `dirBytes: 15949 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 5/5.

**Current `tools/review.js` Findings on `bas-lag-forks` (5 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “China Miéville (2000–2004) · Hedrigall’s Destroyed Armada…” is 12 words ; “The Bas-Lag Trilogy — Possibility Sword, Time-Golem & Arm…” is 8 words ; “Guarded condition forks across The Scar (c. 1780 AU) and…” is 15 words
- **LOOK: Jargon** (`2`): “audit” in 1 place: “Branch Audit & Guard Dossier” ; “dossier” in 1 place: “Branch Audit & Guard Dossier”

**Visual Quality & Composition Standard for `bas-lag-forks` (`diagram:forks`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `bas-lag-forks`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/bas-lag.json`.
2. **Meet hard historical `p25` byte floor (+7,199 B minimum, from 15,949 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (5 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `bas-lag` — Bas-Lag & The Swollen Ocean (P1, `land`)

- **Directory:** `data/bas-lag/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Schematic continental and oceanic reconstruction of China Miéville’s Bas-Lag across Perdido Street Station, The Scar, and Iron Council. Because no canonical world map accompanies the trilogy, all landmasses, archipelagos, and maritime distances are estimated from textual compass bearings and travel intervals: the easte…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `74,142 B` | **`74,602 B`** (p50: `135,825 B`) | **+460 B needed** | **FAIL** |
| `routes` | `46` | `>= 8` | ok | PASS |
| `stops` | `264` | `>= 40` | ok | PASS |
| `passages` | `66` | `>= 18` | ok | PASS |
| `sources` | `10` | `>= 5` | ok | PASS |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (15 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `dirBytes: 74142 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 34 (21 major) · estimates: 1 · regions: 8 · titles: 13 · details: 18 · rivers: 7, hills: 5, ridges: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `bl-01.json` | Perdido Street Station | 7 | 27 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `bl-02.json` | The Scar | 19 | 103 | 0 | 13 | **NO `route.visits` — add cited visits** |
| `bl-03.json` | Iron Council | 20 | 134 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `bas-lag` (8 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 1 of 7 in “Perdido Street Station”: Isaac Dan der Grimnebulin ; 2 of 20 in “Iron Council”: Ori, Toro
- **LOOK: Place no journey visits** (`1`): 1 place: “The Scar”
- **LOOK: Source never cited** (`2`): 2 entries in the sources of “Perdido Street Station”: 3 https://sf-encyclopedia.com/entry/mieville_china, 4 https://www.isfdb.org/cgi-bin/pe ; 2 entries in the sources of “Iron Council”: 4 https://sf-encyclopedia.com/entry/mieville_china, 5 https://www.isfdb.org/cgi-bin/pe.cgi?10386
- **LOOK: Long note** (`1`): the note of “Yagharek” in “Perdido Street Station” is 46 words
- **LOOK: Jargon** (`1`): “canonical” in 1 place: the sheet’s note
- **LOOK: Straight quotes** (`1`): 1 text: “Drogon's Camp”

**Visual Quality & Composition Standard for `bas-lag` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `bas-lag`:**
1. **Eradicate all 11 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/bas-lag.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Meet hard historical `p25` byte floor (+460 B minimum, from 74,142 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Perdido Street Station”, “The Scar”, “Iron Council”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (8 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `bas-lag-timeline` — The Bas-Lag Trilogy · Timeline (P1, `timeline:chronicle`)

- **Directory:** `data/bas-lag-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** A possibility recounted aboard Armada and a moment suspended outside New Crobuzon give the last two novels very different endings.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `52,814 B` | **`53,907 B`** (p50: `68,539 B`) | **+1,093 B needed** | **FAIL** |
| `events` | `40` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `16` routes / `103` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `16` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 52814 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 40, tracks: 4, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-perdido-street-station.json` | Perdido Street Station | 4 | 29 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-02-the-scar.json` | The Scar | 6 | 35 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-03-iron-council.json` | Iron Council | 6 | 39 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `bas-lag-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 4 https://baslag.fandom.com/wiki/New_Crobuzon, 5 https://baslag.fandom.com/wiki/Iron_Council
- **LOOK: Jargon** (`1`): “ontological” in 1 place: the note of “Weird forces · Torque, Weaver & time golem”

**Visual Quality & Composition Standard for `bas-lag-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `bas-lag-timeline`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/bas-lag.json`.
2. **Meet hard historical `p25` byte floor (+1,093 B minimum, from 52,814 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Perdido Street Station”, “The Scar”, “Iron Council”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `bas-lag-new-crobuzon` — New Crobuzon (P2, `land`, survey)

- **Directory:** `data/bas-lag-new-crobuzon/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `martin-fierro` (419,884 B), `made-things-land` (323,430 B)
- **Current Sheet Note:** Schematic plan of New Crobuzon (1779–1804 New Crobuzon Calendar). The layout is this atlas’s own. It does not follow the printed map of the city: many districts lie in a different direction from Perdido Street Station, so read the sheet for what connects to what, and not for bearings or distances. It shows the confluen…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `132,904 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `54` | `>= 8` | ok | PASS |
| `stops` | `365` | `>= 60` | ok | PASS |
| `passages` | `51` | `>= 30` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 37 (18 major) · estimates: 13 · regions: 9 · titles: 9 · details: 24 · rivers: 4, hills: 3, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `nc-01.json` | Perdido Street Station | 27 | 202 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `nc-02.json` | The Scar | 8 | 44 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `nc-03.json` | Iron Council | 19 | 119 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `bas-lag-new-crobuzon` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 3 of 19 in “Iron Council”: Ann-Hari, Uzman, Iron Council Perpetual Train
- **LOOK: Place no journey visits** (`1`): 7 places: “Crow”, “Gidd”, “Riverskin”, “The Glasshouse”, “Sobek Croix”, “Sunter”, “Ludmead”
- **LOOK: Source never cited** (`3`): 3 entries in the sources of “Perdido Street Station”: 3 https://en.wikipedia.org/wiki/China_Mi%C3%A9ville, 4 https://sf-encyclopedia.com/ent ; 2 entries in the sources of “The Scar”: 4 https://sf-encyclopedia.com/entry/mieville_china, 5 https://www.isfdb.org/cgi-bin/pe.cgi?10386 ; 2 entries in the sources of “Iron Council”: 4 https://sf-encyclopedia.com/entry/mieville_china, 5 https://www.isfdb.org/cgi-bin/pe.cgi?10386
- **LOOK: Jargon** (`4`): “analytical” in 1 place: the note of “Construct Council” in “Perdido Street Station” ; “apparatus” in 1 place: the note of “New Crobuzon Intelligence” in “The Scar” ; “canonical” in 1 place: the limits of “Perdido Street Station” *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 4 texts: “Raven's Gate”, “Danechi's Bridge”, “Raven's Gate Tollhouse” and 1 more

**Visual Quality & Composition Standard for `bas-lag-new-crobuzon` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `bas-lag-new-crobuzon`:**
1. **Eradicate all 12 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/bas-lag.json`.
2. **Protect hard `p25` byte floor**: currently `132,904 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Perdido Street Station”, “The Scar”, “Iron Council”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Place no journey visits, Source never cited, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/bas-lag.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/bas-lag.json` **COMPLETELY REPLACES** the work's object in `data/plates/fantastic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `iron-council` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 5 sources, 5 places, 1 routes, 6 links.
- **Current `focus`:** The reader first follows faint paths on foot. Only later does the history of the railway explain why an entire community has to choose which way to lay its next piece of track.
- **Current `limit`:** The opening follows the Canadian excerpt. The railway history is retrospective. The train stops outside the city, with its later movement unresolved. Ann-Hari’s judgment of Judah complicates any account of a rescue.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Iron_Council`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `perdido-street-station` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 5 sources, 2 places, 0 routes, 6 links.
- **Current `focus`:** Two commissions converge in one city. Lin has to capture the appearance of a client, while Isaac has promised to alter the capabilities of another. A third voice changes what the second promise would mean.
- **Current `limit`:** A review and synopsis trace the commissions. The closing letter and Kar’uchai’s account are available through criticism. Isaac’s decision leaves his understanding of garuda justice partly open.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Perdido_Street_Station`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-scar` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 9 sources, 5 places, 1 routes, 7 links.
- **Current `focus`:** A reader’s independence turns out to matter more than a single surviving copy of a book. When the book is lost, the need to consult its author gives Bellis a chance to send a message of her own.
- **Current `limit`:** The departure and several shipboard details have excerpt support. Later decisions follow plot accounts. Hedrigall’s story admits competing interpretations and the last letter cannot put Bellis back home.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Scar_(novel)`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/bas-lag patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/bas-lag-new-crobuzon/`, `data/bas-lag/`, `data/bas-lag-timeline/`, `data/bas-lag-forks/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/bas-lag/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/bas-lag-forks/`, `data/bas-lag/`, `data/bas-lag-timeline/`, `data/bas-lag-new-crobuzon/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/bas-lag.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/bas-lag.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: bas-lag-forks (diagram:forks)
/usr/bin/python3 tools/preview.py --spec data/bas-lag-forks/map.json --out .scratch/bas-lag-forks/full
/usr/bin/python3 tools/preview.py --spec data/bas-lag-forks/map.json --crop 0,0,700,480 --out .scratch/bas-lag-forks/nw
/usr/bin/python3 tools/preview.py --spec data/bas-lag-forks/map.json --crop 700,0,700,480 --out .scratch/bas-lag-forks/ne
/usr/bin/python3 tools/preview.py --spec data/bas-lag-forks/map.json --crop 0,480,700,480 --out .scratch/bas-lag-forks/sw
/usr/bin/python3 tools/preview.py --spec data/bas-lag-forks/map.json --crop 700,480,700,480 --out .scratch/bas-lag-forks/se
/usr/bin/python3 tools/preview.py bas-lag-forks --reader --out .scratch/bas-lag-forks/reader
# Sheet: bas-lag (land)
/usr/bin/python3 tools/preview.py --spec data/bas-lag/map.json --out .scratch/bas-lag/full
/usr/bin/python3 tools/preview.py --spec data/bas-lag/map.json --crop 0,0,700,480 --out .scratch/bas-lag/nw
/usr/bin/python3 tools/preview.py --spec data/bas-lag/map.json --crop 700,0,700,480 --out .scratch/bas-lag/ne
/usr/bin/python3 tools/preview.py --spec data/bas-lag/map.json --crop 0,480,700,480 --out .scratch/bas-lag/sw
/usr/bin/python3 tools/preview.py --spec data/bas-lag/map.json --crop 700,480,700,480 --out .scratch/bas-lag/se
/usr/bin/python3 tools/preview.py bas-lag --reader --out .scratch/bas-lag/reader
# Sheet: bas-lag-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/bas-lag-timeline/map.json --out .scratch/bas-lag-timeline/full
/usr/bin/python3 tools/preview.py --spec data/bas-lag-timeline/map.json --crop 0,0,700,480 --out .scratch/bas-lag-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/bas-lag-timeline/map.json --crop 700,0,700,480 --out .scratch/bas-lag-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/bas-lag-timeline/map.json --crop 0,480,700,480 --out .scratch/bas-lag-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/bas-lag-timeline/map.json --crop 700,480,700,480 --out .scratch/bas-lag-timeline/se
/usr/bin/python3 tools/preview.py bas-lag-timeline --reader --out .scratch/bas-lag-timeline/reader
# Sheet: bas-lag-new-crobuzon (land)
/usr/bin/python3 tools/preview.py --spec data/bas-lag-new-crobuzon/map.json --out .scratch/bas-lag-new-crobuzon/full
/usr/bin/python3 tools/preview.py --spec data/bas-lag-new-crobuzon/map.json --crop 0,0,700,480 --out .scratch/bas-lag-new-crobuzon/nw
/usr/bin/python3 tools/preview.py --spec data/bas-lag-new-crobuzon/map.json --crop 700,0,700,480 --out .scratch/bas-lag-new-crobuzon/ne
/usr/bin/python3 tools/preview.py --spec data/bas-lag-new-crobuzon/map.json --crop 0,480,700,480 --out .scratch/bas-lag-new-crobuzon/sw
/usr/bin/python3 tools/preview.py --spec data/bas-lag-new-crobuzon/map.json --crop 700,480,700,480 --out .scratch/bas-lag-new-crobuzon/se
/usr/bin/python3 tools/preview.py bas-lag-new-crobuzon --reader --out .scratch/bas-lag-new-crobuzon/reader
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
}' bas-lag-new-crobuzon bas-lag bas-lag-timeline bas-lag-forks

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/bas-lag-new-crobuzon/map.json
/usr/bin/node tools/check.js --spec data/bas-lag/map.json
/usr/bin/node tools/check.js --spec data/bas-lag-timeline/map.json
/usr/bin/node tools/check.js --spec data/bas-lag-forks/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/bas-lag-new-crobuzon/map.json --json
/usr/bin/node tools/review.js --spec data/bas-lag/map.json --json
/usr/bin/node tools/review.js --spec data/bas-lag-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/bas-lag-forks/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/bas-lag.test.js

# 8. Validate patches/bas-lag.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/bas-lag.json","utf8"));
if(p.group!=="bas-lag")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/bas-lag.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `bas-lag-forks` (`diagram:forks`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `bas-lag` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `bas-lag-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `bas-lag-new-crobuzon` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `iron-council`:** Complete replacement plate submitted in `patches/bas-lag.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `perdido-street-station`:** Complete replacement plate submitted in `patches/bas-lag.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-scar`:** Complete replacement plate submitted in `patches/bas-lag.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/bas-lag/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/bas-lag.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/bas-lag.json` (NEVER `tools/kit/write.js` or shared register files).
