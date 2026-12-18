# Plan 032: Moby-Dick (`moby-dick`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `032 / 146` |
| **Source Group** | `moby-dick` (Moby-Dick) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.944`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **6 total** (**6 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **41 file occurrence(s)** across 16 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/moby-dick.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/moby-dick.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/moby-dick/` | **P2 (thin)** | `geography.json` (3.0 KiB), `land.json` (39.6 KiB), `map.json` (0.4 KiB), `md-01.json` (11.5 KiB), `md-02.json` (13.6 KiB), `md-03.json` (12.5 KiB), `passages.json` (9.6 KiB), `places.json` (11.6 KiB) | `104,255 B` |
| `data/moby-dick-timeline/` | **P2 (thin)** | `geography.json` (53.5 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-loomings-the-atlantic-crossing-ch-1-50.json` (5.5 KiB), `vol-02-the-cape-indian-ocean-the-gams-ch-51-108.json` (5.1 KiB), `vol-03-the-pacific-typhoon-three-day-chase-ch-1.json` (7.2 KiB) | `73,961 B` |
| `data/moby-dick-matrix/` | **P2 (thin)** | `geography.json` (40.3 KiB), `map.json` (0.7 KiB) | `41,962 B` |
| `data/moby-dick-hierarchy/` | **P2 (thin)** | `geography.json` (25.0 KiB), `map.json` (0.5 KiB) | `26,115 B` |
| `data/moby-dick-ledger/` | **P0 (stub)** | `geography.json` (12.8 KiB), `map.json` (0.5 KiB) | `13,601 B` |
| `data/moby-dick-concordance/` | **P0 (stub)** | `geography.json` (12.7 KiB), `map.json` (0.6 KiB) | `13,584 B` |

- **Group Focused Test(s):** `tests/moby-dick.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/moby-dick.json` (write `{"group":"moby-dick"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/moby-dick.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`moby-dick`** (`land`): preserve sheet ID `moby-dick`, book title(s) [“Loomings & The Atlantic Crossing (Ch. 1–50)”, “The Cape, Indian Ocean & The Gams (Ch. 51–108)”, “The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”], and every valid existing ID (19 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`moby-dick-timeline`** (`timeline:chronicle`): preserve sheet ID `moby-dick-timeline`, book title(s) [“Loomings & The Atlantic Crossing (Ch. 1–50)”, “The Cape, Indian Ocean & The Gams (Ch. 51–108)”, “The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”], and every valid existing ID (46 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`moby-dick-matrix`** (`diagram:matrix`): preserve sheet ID `moby-dick-matrix`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`moby-dick-hierarchy`** (`diagram:cast-hierarchy`): preserve sheet ID `moby-dick-hierarchy`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`moby-dick-ledger`** (`diagram:ledger`): preserve sheet ID `moby-dick-ledger`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`moby-dick-concordance`** (`diagram:concordance`): preserve sheet ID `moby-dick-concordance`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `moby-dick` | Moby-Dick | Herman Melville | American maritime romance | `direct` | `moby-dick` | 27 / 27 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `moby-dick` — *Moby-Dick*
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg · Moby-Dick, chapter 32, Cetology · primary text (<https://www.gutenberg.org/files/2701/2701-h/2701-h.htm>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **70 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/clock-america.json` | 24.0 KiB | JSON keys: title, targets[6], confidence, summary, works[6], scope, wave, track, citations[13], sources[13] |
| `research/chronology/clock-america.md` | 3.3 KiB | Six American narratives / When an interval has two endpoints · Local constraints for six existing timelines · Verification cases |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/moby-dick-genealogy.json` | 43.6 KiB | JSON keys: id, title, summary, confidence, baseline, targets[3], citations[1], nodes[46], edges[60], eras[6] |
| `research/companions-v2/moby-dick-genealogy.md` | 4.1 KiB | Who owns the Pequod, and who can speak for it? · Three routes through the graph · Projection and integration |
| `research/companions-v2/pequod-cutaway.json` | 25.9 KiB | JSON keys: id, title, summary, baseline, targets[3], confidence, citations[16], map{6}, bounds[4], geography{7} |
| `research/companions-v2/pequod-cutaway.md` | 4.7 KiB | Aboard the *Pequod* · Reading the section · Assembly contract |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |

**Additional linked research files (52, grouped by directory):**
- `research/craft/`: `print-editions.json`, `print-editions.md`
- `research/diagrams/`: `grammar-itinerary-ledger.json`, `grammar-itinerary-ledger.md`, `grammar-score-concordance.json`, `grammar-score-concordance.md`, `plates-authority.json`, `plates-authority.md`
- `research/diagrams-v3/`: `minard.json`, `minard.md`
- `research/diagrams-v4/`: `census.json`, `census.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/scenes-v2/`: `moby-dick.json`, `moby-dick.md`
- `research/tours-v2/`: `deep-time.json`, `deep-time.md`, `honour.json`, `honour.md`, `shadow.json`, `shadow.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `late-letters.json`, `late-letters.md`, `objects.json`, `objects.md`, `omens.json`, `omens.md`, `shipwrecks.json`, `shipwrecks.md`
- `research/unification-v4/`: `inheritances.json`, `inheritances.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/moby-dick.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 41 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nantucket` |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/New_Bedford,_Massachusetts` |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sunda_Strait` |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crozet_Islands` |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mocha_Dick` |
| Sheet `moby-dick` | data/moby-dick/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Essex_(whaleship)` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nantucket` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/New_Bedford,_Massachusetts` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sunda_Strait` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crozet_Islands` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mocha_Dick` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Essex_(whaleship)` |
| Sheet `moby-dick` | data/moby-dick/md-01.json (“Loomings & The Atlantic Crossing (Ch. 1–50)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Matthew_Fontaine_Maury` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nantucket` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/New_Bedford,_Massachusetts` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sunda_Strait` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crozet_Islands` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mocha_Dick` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Essex_(whaleship)` |
| Sheet `moby-dick` | data/moby-dick/md-02.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Matthew_Fontaine_Maury` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nantucket` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/New_Bedford,_Massachusetts` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sunda_Strait` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crozet_Islands` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mocha_Dick` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Essex_(whaleship)` |
| Sheet `moby-dick` | data/moby-dick/md-03.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Matthew_Fontaine_Maury` |
| Sheet `moby-dick-timeline` | data/moby-dick-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick-timeline` | data/moby-dick-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nantucket` |
| Sheet `moby-dick-timeline` | data/moby-dick-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mocha_Dick` |
| Sheet `moby-dick-timeline` | data/moby-dick-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Essex_(whaleship)` |
| Sheet `moby-dick-timeline` | data/moby-dick-timeline/vol-02-the-cape-indian-ocean-the-gams-ch-51-108.json (“The Cape, Indian Ocean & The Gams (Ch. 51–108)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick-timeline` | data/moby-dick-timeline/vol-03-the-pacific-typhoon-three-day-chase-ch-1.json (“The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick-matrix` | data/moby-dick-matrix/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |
| Sheet `moby-dick-matrix` | data/moby-dick-matrix/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Essex_(whaleship)` |
| Sheet `moby-dick-matrix` | data/moby-dick-matrix/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mocha_Dick` |
| Sheet `moby-dick-hierarchy` | data/moby-dick-hierarchy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moby-Dick` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/moby-dick.json`, create `.scratch/moby-dick/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~72 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **6 atlas sheet(s)** (**6 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `moby-dick` | `land` | `orig` | **P2 (thin)** | `104,255 B` | `74,602 B` | `135,825 B` | `0.967` | 8 | 2 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org |
| `moby-dick-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `73,961 B` | `53,907 B` | `68,539 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `moby-dick-matrix` | `diagram:matrix` | `orig` | **P2 (thin)** | `41,962 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `moby-dick-hierarchy` | `diagram:cast-hierarchy` | `orig` | **P2 (thin)** | `26,115 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `moby-dick-ledger` | `diagram:ledger` | `orig` | **P0 (stub)** | `13,601 B` | `23,148 B` | `29,005 B` | `0.944` | 0 | 2 deficit(s): dirBytes: 13601 < 20480; dirBytes: 13601 < historical p25 23148 |
| `moby-dick-concordance` | `diagram:concordance` | `orig` | **P0 (stub)** | `13,584 B` | `23,148 B` | `29,005 B` | `0.944` | 0 | 2 deficit(s): dirBytes: 13584 < 20480; dirBytes: 13584 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 6: `moby-dick-concordance` — Moby-Dick · Doubloon, White Whale & Try-Works Motif Concordance (P0, `diagram:concordance`)

- **Directory:** `data/moby-dick-concordance/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.944` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:concordance`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** When does the coin become a doubloon?
- **Current Sheet Note:** The five chapters contain 15,494 tokens from the body paragraphs of Gutenberg HTML 2701. Chapter 36 introduces the reward with five uses of “gold” and one of “coin”. Neither “doubloon” nor “doubloons” occurs there or in Chapter 96. In Chapter 99 the eleven singular and six plural hits make seventeen when the two forms …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `13,584 B` | **`23,148 B`** (p50: `29,005 B`) | **+9,564 B needed** | **FAIL** |
| `dirBytes` (structural) | `13,584 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +6,896 B | **FAIL** |
| `sources` | `5` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:concordance` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `motifs` | **Core** | `6` | `>= 4` | PASS | CORE (>=4): Tracked recurring lexical terms, symbols, or structural motifs with token rules. |
| `excerpts` | Support | `4` | `>= 1` | PASS | Short calibrated primary-text passage references/locators powering the excerpt bar (minimum 1). |
| `anchors` | Support | `4` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `rows` | **Core** | `5` | `>= 4` | PASS | CORE (>=4): Distinct structural strands, motifs, characters, or concordance rows. |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 13584 < 20480`
- `dirBytes: 13584 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 4/4.

**Visual Quality & Composition Standard for `moby-dick-concordance` (`diagram:concordance`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `moby-dick-concordance`:**
1. **Meet hard historical `p25` byte floor (+9,564 B minimum, from 13,584 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 6: `moby-dick-ledger` — Moby-Dick · The Gold Doubloon & Whale-Oil Lays Ledger (P0, `diagram:ledger`)

- **Directory:** `data/moby-dick-ledger/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.944` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:ledger`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Who gets Ahab’s gold?
- **Current Sheet Note:** Peleg and Bildad promise Ishmael and Queequeg shares of the voyage’s profits, called lays (Chs. 16–18). Ahab nails a gold doubloon to the mainmast (Ch. 36), where the crew study it in Ch. 99. He claims it himself in Ch. 133 but leaves it there. If he sights Moby Dick first on the day of the kill, the men will share ten…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `13,601 B` | **`23,148 B`** (p50: `29,005 B`) | **+9,547 B needed** | **FAIL** |
| `dirBytes` (structural) | `13,601 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +6,879 B | **FAIL** |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:ledger` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `accounts` | Support | `6` | `>= 1` | PASS | Distinct holders, estates, institutions, or custodial accounts tracked in the ledger (minimum 1). |
| `entries` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Verified transfer, debt, valuation, or consequence rows — never inventing fake totals. |
| `anchors` | Support | `4` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `notes` | Support | `4` | `>= 1` | PASS | Editorial caveats separating verified transfers from unverified valuations or missing balances (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 13601 < 20480`
- `dirBytes: 13601 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 9, populated layers: 4/4.

**Visual Quality & Composition Standard for `moby-dick-ledger` (`diagram:ledger`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `moby-dick-ledger`:**
1. **Meet hard historical `p25` byte floor (+9,547 B minimum, from 13,601 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 6: `moby-dick` — The Whaling Grounds · Voyage of the Pequod (P2, `land`)

- **Directory:** `data/moby-dick/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Global 1851 Maury-style Mercator whaling chart (102° W eastward to 152° W, 68° N to 62° S) reflecting pre-Suez and pre-Panama maritime geography as navigated by the Nantucket whaleship Pequod in Herman Melville’s Moby-Dick (1851). Rio de Janeiro and Japan give bearings for the voyage. The Pequod makes no port call at e…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `104,255 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `49` | `>= 8` | ok | PASS |
| `stops` | `258` | `>= 40` | ok | PASS |
| `passages` | `43` | `>= 18` | ok | PASS |
| `sources` | `27` | `>= 5` | ok | PASS |
| `relief` | `42` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (40 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 19 (15 major) · estimates: 9 · regions: 10 · titles: 23 · details: 30 · rivers: 17, hills: 6, ridges: 19.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `md-01.json` | Loomings & The Atlantic Crossing (Ch. 1–50) | 15 | 63 | 0 | 40 | **NO `route.visits` — add cited visits** |
| `md-02.json` | The Cape, Indian Ocean & The Gams (Ch. 51–108) | 18 | 107 | 0 | 31 | **NO `route.visits` — add cited visits** |
| `md-03.json` | The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue) | 16 | 88 | 0 | 31 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `moby-dick` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 3 of 15 in “Loomings & The Atlantic Crossing (Ch. 1–50)”: Father Mapple, Elijah, Captain Peleg & Captain Bildad ; 1 of 18 in “The Cape, Indian Ocean & The Gams (Ch. 51–108)”: The Jeroboam ; 2 of 16 in “The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”: The Delight, The Pequod’s Whaleboats (Three-Day Chase)
- **LOOK: Place no journey visits** (`1`): 2 places: “Rio de Janeiro”, “Japan”
- **LOOK: Source never cited** (`3`): 2 entries in the sources of “Loomings & The Atlantic Crossing (Ch. 1–50)”: 5 https://en.wikipedia.org/wiki/Sunda_Strait, 6 https://en.wikipe ; 3 entries in the sources of “The Cape, Indian Ocean & The Gams (Ch. 51–108)”: 3 https://en.wikipedia.org/wiki/Nantucket, 4 https://en.wikipe ; 5 entries in the sources of “The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”: 3 https://en.wikipedia.org/wiki/Nantucket, 4 https:

**Visual Quality & Composition Standard for `moby-dick` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `moby-dick`:**
1. **Eradicate all 31 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/moby-dick.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `104,255 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Loomings & The Atlantic Crossing (Ch. 1–50)”, “The Cape, Indian Ocean & The Gams (Ch. 51–108)”, “The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Place no journey visits, Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 6: `moby-dick-hierarchy` — Moby-Dick · The Three Headsmen & Quarterdeck Order (P2, `diagram:cast-hierarchy`)

- **Directory:** `data/moby-dick-hierarchy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cast-hierarchy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Who shares each mate’s boat?
- **Current Sheet Note:** In “Knights and Squires” (Chs. 26–27), Ishmael names three mates under Ahab. Read across for rank, then down to see who shares each boat. Starbuck chooses Queequeg, Stubb takes Tashtego and Flask takes Daggoo. Ahab’s own crew of five appears at the close of Chapter 47. Chapter 48 gives Fedallah his name.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `26,115 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `26,115 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `12` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cast-hierarchy` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `3` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `tiers` | Support | `5` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `vectors` | **Core** | `4` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `splitPanel.columns` | Support | `2` | `>= 1` | PASS | Comparative schism or patronage split-panel columns contrasting rival orders (minimum 1). |
| `matrixPanel.rows` | Support | `4` | `>= 1` | PASS | Structured correspondence or vulnerability matrix rows anchored to primary passages (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 18, populated layers: 5/5.

**Visual Quality & Composition Standard for `moby-dick-hierarchy` (`diagram:cast-hierarchy`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `moby-dick-hierarchy`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/moby-dick.json`.
2. **Protect hard `p25` byte floor**: currently `26,115 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 5 of 6: `moby-dick-matrix` — Moby-Dick · Gam & Cetology Matrix (P2, `diagram:matrix`)

- **Directory:** `data/moby-dick-matrix/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:matrix`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Which reports reach Ahab?
- **Current Sheet Note:** Nine ships cross the Pequod’s path between the Albatross off the Crozet Islands (Ch. 52) and the Delight (Ch. 131). Chapter 53 defines a gam. The chart also counts brief encounters and failed hails. The first nine chapter links follow the columns in order. The meter compares what the crews report about Moby Dick. Its v…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `41,962 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `41,962 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `36` | `>= 4` | ok | PASS |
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
| `substrip.items` | Support | `12` | `>= 1` | PASS | Synchronized bottom substrip markers highlighting episode/chapter landmarks (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 8/8.

**Visual Quality & Composition Standard for `moby-dick-matrix` (`diagram:matrix`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `moby-dick-matrix`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/moby-dick.json`.
2. **Protect hard `p25` byte floor**: currently `41,962 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 6 of 6: `moby-dick-timeline` — Moby-Dick · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/moby-dick-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The Pequod sails at Christmas. An earlier voyage, the telling of a story and the event inside that story can have different positions here.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `73,961 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `46` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `13` | `>= 4` | ok | PASS |
| `routes / stops` | `20` routes / `140` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `64` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 46, tracks: 4, links: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-loomings-the-atlantic-crossing-ch-1-50.json` | Loomings & The Atlantic Crossing (Ch. 1–50) | 6 | 37 | 0 | 20 | **NO `route.visits` — add cited visits** |
| `vol-02-the-cape-indian-ocean-the-gams-ch-51-108.json` | The Cape, Indian Ocean & The Gams (Ch. 51–108) | 5 | 38 | 0 | 22 | **NO `route.visits` — add cited visits** |
| `vol-03-the-pacific-typhoon-three-day-chase-ch-1.json` | The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue) | 9 | 65 | 0 | 21 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `moby-dick-timeline` (1 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 6 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Moby-Dick, 1 https://www.gutenberg.org/ebooks/2701, 2 https://melville.elect

**Visual Quality & Composition Standard for `moby-dick-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `moby-dick-timeline`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/moby-dick.json`.
2. **Protect hard `p25` byte floor**: currently `73,961 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Loomings & The Atlantic Crossing (Ch. 1–50)”, “The Cape, Indian Ocean & The Gams (Ch. 51–108)”, “The Pacific, Typhoon & Three-Day Chase (Ch. 109–Epilogue)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (1 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/moby-dick patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/moby-dick/`, `data/moby-dick-timeline/`, `data/moby-dick-matrix/`, `data/moby-dick-hierarchy/`, `data/moby-dick-ledger/`, `data/moby-dick-concordance/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/moby-dick/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/moby-dick-concordance/`, `data/moby-dick-ledger/`, `data/moby-dick/`, `data/moby-dick-hierarchy/`, `data/moby-dick-matrix/`, `data/moby-dick-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/moby-dick.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/moby-dick.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: moby-dick-concordance (diagram:concordance)
/usr/bin/python3 tools/preview.py --spec data/moby-dick-concordance/map.json --out .scratch/moby-dick-concordance/full
/usr/bin/python3 tools/preview.py --spec data/moby-dick-concordance/map.json --crop 0,0,700,480 --out .scratch/moby-dick-concordance/nw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-concordance/map.json --crop 700,0,700,480 --out .scratch/moby-dick-concordance/ne
/usr/bin/python3 tools/preview.py --spec data/moby-dick-concordance/map.json --crop 0,480,700,480 --out .scratch/moby-dick-concordance/sw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-concordance/map.json --crop 700,480,700,480 --out .scratch/moby-dick-concordance/se
/usr/bin/python3 tools/preview.py moby-dick-concordance --reader --out .scratch/moby-dick-concordance/reader
# Sheet: moby-dick-ledger (diagram:ledger)
/usr/bin/python3 tools/preview.py --spec data/moby-dick-ledger/map.json --out .scratch/moby-dick-ledger/full
/usr/bin/python3 tools/preview.py --spec data/moby-dick-ledger/map.json --crop 0,0,700,480 --out .scratch/moby-dick-ledger/nw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-ledger/map.json --crop 700,0,700,480 --out .scratch/moby-dick-ledger/ne
/usr/bin/python3 tools/preview.py --spec data/moby-dick-ledger/map.json --crop 0,480,700,480 --out .scratch/moby-dick-ledger/sw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-ledger/map.json --crop 700,480,700,480 --out .scratch/moby-dick-ledger/se
/usr/bin/python3 tools/preview.py moby-dick-ledger --reader --out .scratch/moby-dick-ledger/reader
# Sheet: moby-dick (land)
/usr/bin/python3 tools/preview.py --spec data/moby-dick/map.json --out .scratch/moby-dick/full
/usr/bin/python3 tools/preview.py --spec data/moby-dick/map.json --crop 0,0,700,480 --out .scratch/moby-dick/nw
/usr/bin/python3 tools/preview.py --spec data/moby-dick/map.json --crop 700,0,700,480 --out .scratch/moby-dick/ne
/usr/bin/python3 tools/preview.py --spec data/moby-dick/map.json --crop 0,480,700,480 --out .scratch/moby-dick/sw
/usr/bin/python3 tools/preview.py --spec data/moby-dick/map.json --crop 700,480,700,480 --out .scratch/moby-dick/se
/usr/bin/python3 tools/preview.py moby-dick --reader --out .scratch/moby-dick/reader
# Sheet: moby-dick-hierarchy (diagram:cast-hierarchy)
/usr/bin/python3 tools/preview.py --spec data/moby-dick-hierarchy/map.json --out .scratch/moby-dick-hierarchy/full
/usr/bin/python3 tools/preview.py --spec data/moby-dick-hierarchy/map.json --crop 0,0,700,480 --out .scratch/moby-dick-hierarchy/nw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-hierarchy/map.json --crop 700,0,700,480 --out .scratch/moby-dick-hierarchy/ne
/usr/bin/python3 tools/preview.py --spec data/moby-dick-hierarchy/map.json --crop 0,480,700,480 --out .scratch/moby-dick-hierarchy/sw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-hierarchy/map.json --crop 700,480,700,480 --out .scratch/moby-dick-hierarchy/se
/usr/bin/python3 tools/preview.py moby-dick-hierarchy --reader --out .scratch/moby-dick-hierarchy/reader
# Sheet: moby-dick-matrix (diagram:matrix)
/usr/bin/python3 tools/preview.py --spec data/moby-dick-matrix/map.json --out .scratch/moby-dick-matrix/full
/usr/bin/python3 tools/preview.py --spec data/moby-dick-matrix/map.json --crop 0,0,700,480 --out .scratch/moby-dick-matrix/nw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-matrix/map.json --crop 700,0,700,480 --out .scratch/moby-dick-matrix/ne
/usr/bin/python3 tools/preview.py --spec data/moby-dick-matrix/map.json --crop 0,480,700,480 --out .scratch/moby-dick-matrix/sw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-matrix/map.json --crop 700,480,700,480 --out .scratch/moby-dick-matrix/se
/usr/bin/python3 tools/preview.py moby-dick-matrix --reader --out .scratch/moby-dick-matrix/reader
# Sheet: moby-dick-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/moby-dick-timeline/map.json --out .scratch/moby-dick-timeline/full
/usr/bin/python3 tools/preview.py --spec data/moby-dick-timeline/map.json --crop 0,0,700,480 --out .scratch/moby-dick-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-timeline/map.json --crop 700,0,700,480 --out .scratch/moby-dick-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/moby-dick-timeline/map.json --crop 0,480,700,480 --out .scratch/moby-dick-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/moby-dick-timeline/map.json --crop 700,480,700,480 --out .scratch/moby-dick-timeline/se
/usr/bin/python3 tools/preview.py moby-dick-timeline --reader --out .scratch/moby-dick-timeline/reader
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
}' moby-dick moby-dick-timeline moby-dick-matrix moby-dick-hierarchy moby-dick-ledger moby-dick-concordance

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/moby-dick/map.json
/usr/bin/node tools/check.js --spec data/moby-dick-timeline/map.json
/usr/bin/node tools/check.js --spec data/moby-dick-matrix/map.json
/usr/bin/node tools/check.js --spec data/moby-dick-hierarchy/map.json
/usr/bin/node tools/check.js --spec data/moby-dick-ledger/map.json
/usr/bin/node tools/check.js --spec data/moby-dick-concordance/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/moby-dick/map.json --json
/usr/bin/node tools/review.js --spec data/moby-dick-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/moby-dick-matrix/map.json --json
/usr/bin/node tools/review.js --spec data/moby-dick-hierarchy/map.json --json
/usr/bin/node tools/review.js --spec data/moby-dick-ledger/map.json --json
/usr/bin/node tools/review.js --spec data/moby-dick-concordance/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/moby-dick.test.js

# 8. Validate patches/moby-dick.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/moby-dick.json","utf8"));
if(p.group!=="moby-dick")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/moby-dick.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `moby-dick-concordance` (`diagram:concordance`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `moby-dick-ledger` (`diagram:ledger`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `moby-dick` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `moby-dick-hierarchy` (`diagram:cast-hierarchy`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `moby-dick-matrix` (`diagram:matrix`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `moby-dick-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/moby-dick/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/moby-dick.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/moby-dick.json` (NEVER `tools/kit/write.js` or shared register files).
