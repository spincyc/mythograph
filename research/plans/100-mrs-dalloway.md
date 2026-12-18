# Plan 100: Mrs Dalloway (`mrs-dalloway`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `100 / 146` |
| **Source Group** | `mrs-dalloway` (Mrs Dalloway) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.981`) |
| **Subject / Category** | `modern` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**3 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/modern.json`) |
| **Blocked Citations to Eradicate** | **39 file occurrence(s)** across 11 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/modern.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/mrs-dalloway.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/mrs-dalloway/` | **P2 (thin)** | `dalloway-00.json` (18.3 KiB), `dalloway-01.json` (8.8 KiB), `dalloway-02.json` (10.7 KiB), `dalloway-03.json` (11.9 KiB), `geography.json` (6.8 KiB), `land.json` (73.4 KiB), `map.json` (0.5 KiB), `passages.json` (12.6 KiB), `places.json` (15.8 KiB) | `162,611 B` |
| `data/mrs-dalloway-timeline/` | **P2 (thin)** | `geography.json` (52.3 KiB), `map.json` (0.6 KiB), `places.json` (0.3 KiB), `vol-01-a-day-in-june-full-day-10-00-03-00.json` (12.9 KiB), `vol-02-morning-walks-the-motor-car-10-00-11-30.json` (4.6 KiB), `vol-03-regents-park-whitehall-harley-street-11-.json` (5.3 KiB), `vol-04-afternoon-bloomsbury-clarissas-party-15-.json` (7.5 KiB) | `85,453 B` |
| `data/mrs-dalloway-mandala/` | PASS (protect) | `geography.json` (43.2 KiB), `map.json` (0.6 KiB) | `44,845 B` |
| `data/mrs-dalloway-score/` | **P1 (thin)** | `geography.json` (17.2 KiB), `map.json` (0.6 KiB) | `18,179 B` |

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/mrs-dalloway.json` (write `{"group":"mrs-dalloway"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/modern.json`, `data/works/modern.json`, `docs/readings/modern.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/mrs-dalloway.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`mrs-dalloway`** (`land`): preserve sheet ID `mrs-dalloway`, book title(s) [“A Day in June — Full Day”, “Morning Walks & The Motor Car”, “Regent’s Park, Whitehall & Harley Street (11:30–15:30)”, “Afternoon, Bloomsbury & Clarissa’s Party”], and every valid existing ID (35 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mrs-dalloway-timeline`** (`timeline:clock`): preserve sheet ID `mrs-dalloway-timeline`, book title(s) [“A Day in June — Full Day”, “Morning Walks & The Motor Car”, “Regent’s Park, Whitehall & Harley Street (11:30–15:30)”, “Afternoon, Bloomsbury & Clarissa’s Party”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mrs-dalloway-mandala`** (`diagram:mandala`): preserve sheet ID `mrs-dalloway-mandala`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mrs-dalloway-score`** (`diagram:score`): preserve sheet ID `mrs-dalloway-score`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `modern`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `mrs-dalloway` | Mrs Dalloway | Virginia Woolf | English modernism | `direct` | `mrs-dalloway` | 32 / 32 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `mrs-dalloway` — *Mrs Dalloway*
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 71865 · Regent’s Park, pp. 35–39, primary text (<https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_36>)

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
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/clock-dalloway.json` | 23.5 KiB | JSON keys: title, summary, targets[1], confidence, observations[16], memoryThreads[3], method{4}, rules[3], wave, track |
| `research/chronology/clock-dalloway.md` | 2.7 KiB | Mrs Dalloway / Which clock sounded? · A correction for the next encoding pass · Three returns |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/urban-insets/mrs-dalloway.json` | 69.8 KiB | JSON keys: id, baseline, title, summary, targets[3], confidence, sources[5], registration{5}, policy, controls[41] |
| `research/companions-v3/urban-insets/mrs-dalloway.md` | 3.8 KiB | Mrs Dalloway / A house in Brook Street · Four panels · Calibration and replay |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-witnesses.json` | 39.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-witnesses.md` | 5.1 KiB | Recognition, interpretation and testimony · Odyssey · Four ways to recognise a returning man · Mrs Dalloway · The crowd reads two signs · Hyperion · Seven selected, one suspected · Blindsight · Rules, meaning and the observer |

**Additional linked research files (26, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/studies-v2/`: `clocks.json`, `clocks.md`
- `research/tours-v2/`: `days.json`, `days.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `late-letters.json`, `late-letters.md`
- `research/unification-v4/`: `signals.json`, `signals.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/mrs-dalloway.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 39 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bond_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Regent%27s_Park` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Harley_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/St_James%27s_Park` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Army_%26_Navy_Stores_(United_Kingdom)` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cenotaph,_Whitehall` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dean%27s_Yard` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-00.json (“A Day in June — Full Day”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-00.json (“A Day in June — Full Day”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bond_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-00.json (“A Day in June — Full Day”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Regent%27s_Park` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-00.json (“A Day in June — Full Day”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Harley_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-00.json (“A Day in June — Full Day”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Army_%26_Navy_Stores_(United_Kingdom)` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-00.json (“A Day in June — Full Day”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cenotaph,_Whitehall` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-01.json (“Morning Walks & The Motor Car”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-01.json (“Morning Walks & The Motor Car”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bond_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-01.json (“Morning Walks & The Motor Car”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Regent%27s_Park` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-01.json (“Morning Walks & The Motor Car”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Harley_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-01.json (“Morning Walks & The Motor Car”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Army_%26_Navy_Stores_(United_Kingdom)` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-01.json (“Morning Walks & The Motor Car”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cenotaph,_Whitehall` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-02.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-02.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bond_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-02.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Regent%27s_Park` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-02.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Harley_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-02.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Army_%26_Navy_Stores_(United_Kingdom)` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-02.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cenotaph,_Whitehall` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-03.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-03.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bond_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-03.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Regent%27s_Park` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-03.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Harley_Street` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-03.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Army_%26_Navy_Stores_(United_Kingdom)` |
| Sheet `mrs-dalloway` | data/mrs-dalloway/dalloway-03.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cenotaph,_Whitehall` |
| Sheet `mrs-dalloway-timeline` | data/mrs-dalloway-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway-timeline` | data/mrs-dalloway-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cenotaph,_Whitehall` |
| Sheet `mrs-dalloway-timeline` | data/mrs-dalloway-timeline/vol-01-a-day-in-june-full-day-10-00-03-00.json (“A Day in June — Full Day”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway-timeline` | data/mrs-dalloway-timeline/vol-02-morning-walks-the-motor-car-10-00-11-30.json (“Morning Walks & The Motor Car”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway-timeline` | data/mrs-dalloway-timeline/vol-03-regents-park-whitehall-harley-street-11-.json (“Regent’s Park, Whitehall & Harley Street (11:30–15:30)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway-timeline` | data/mrs-dalloway-timeline/vol-04-afternoon-bloomsbury-clarissas-party-15-.json (“Afternoon, Bloomsbury & Clarissa’s Party”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |
| Sheet `mrs-dalloway-score` | data/mrs-dalloway-score/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mrs_Dalloway` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/mrs-dalloway.json`, create `.scratch/mrs-dalloway/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~42 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**3 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `mrs-dalloway` | `land` (survey) | `orig` | **P2 (thin)** | `162,611 B` | `74,602 B` | `135,825 B` | `1.000` | 8 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `mrs-dalloway-timeline` | `timeline:clock` | `orig` | **P2 (thin)** | `85,453 B` | `53,907 B` | `68,539 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `mrs-dalloway-mandala` | `diagram:mandala` | `orig` | PASS | `44,845 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `mrs-dalloway-score` | `diagram:score` | `orig` | **P1 (thin)** | `18,179 B` | `23,148 B` | `29,005 B` | `0.981` | 1 | 3 deficit(s): dirBytes: 18179 < 20480; dirBytes: 18179 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `mrs-dalloway-score` — Mrs Dalloway · Big Ben, St Margaret's & Inner-Voice Acoustic Score (P1, `diagram:score`)

- **Directory:** `data/mrs-dalloway-score/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.981` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:score`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Virginia Woolf (1925) · Big Ben’s Leaden Circles, St Margaret’s After-Chime, Street Cues & Inner Echoes
- **Current Sheet Note:** Four-stave acoustic and focalization score across Virginia Woolf’s Mrs Dalloway aligned by Harcourt 1925 page position (never synthesizing uniform clock tempo). Separates external sound attacks (Big Ben, motor car backfire, skywriting plane, ambulance bell), secondary chimes (St Margaret’s and Oxford Street shop clock)…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `18,179 B` | **`23,148 B`** (p50: `29,005 B`) | **+4,969 B needed** | **FAIL** |
| `dirBytes` (structural) | `18,179 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +2,301 B | **FAIL** |
| `sources` | `27` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:score` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `sections` | Support | `4` | `>= 1` | PASS | Structural musical/dramatic movements or scenes segmenting the score ruler (minimum 1). |
| `staves` | Support | `4` | `>= 1` | PASS | Horizontal staves separating external cues, spoken/sung voices, and internal recollections (minimum 1). |
| `cues` | **Core** | `15` | `>= 4` | PASS | CORE (>=4): Timed acoustic, visual, spoken, or stage cues anchored to exact scene/line locators. |
| `anchors` | Support | `6` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 18179 < 20480`
- `dirBytes: 18179 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 4/4.

**Current `tools/review.js` Findings on `mrs-dalloway-score` (3 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Virginia Woolf (1925) · Big Ben’s Leaden Circles, St Marg…” is 14 words ; “Mrs Dalloway — Big Ben, St Margaret’s & inner-voice acous…” is 9 words ; “Harcourt 1925 pagination (pp. 4–296) · External Strikes,…” is 14 words

**Visual Quality & Composition Standard for `mrs-dalloway-score` (`diagram:score`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `mrs-dalloway-score`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/mrs-dalloway.json`.
2. **Meet hard historical `p25` byte floor (+4,969 B minimum, from 18,179 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (3 total: Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `mrs-dalloway` — London · A Day in June 1923 (P2, `land`, survey)

- **Directory:** `data/mrs-dalloway/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B), `made-things-land` (323,430 B)
- **Current Sheet Note:** True-scale 1:1 conformal 1923 Ordnance Survey projection of Central London (tangent 51.514° N; 280 units = 1 statute mile, 5.75 m/unit) depicting a single Wednesday in mid-June 1923 as traced across Virginia Woolf’s Mrs Dalloway. Dean’s Yard marks Richard’s approach to the Dalloways’ Westminster home. The house itself …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `162,611 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `52` | `>= 8` | ok | PASS |
| `stops` | `256` | `>= 60` | ok | PASS |
| `passages` | `59` | `>= 30` | ok | PASS |
| `sources` | `80` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 35 (16 major) · estimates: 1 · regions: 9 · titles: 22 · details: 45 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `dalloway-00.json` | A Day in June — Full Day | 16 | 118 | 0 | 49 | **NO `route.visits` — add cited visits** |
| `dalloway-01.json` | Morning Walks & The Motor Car | 10 | 50 | 0 | 29 | **NO `route.visits` — add cited visits** |
| `dalloway-02.json` | Regent’s Park, Whitehall & Harley Street (11:30–15:30) | 12 | 48 | 0 | 34 | **NO `route.visits` — add cited visits** |
| `dalloway-03.json` | Afternoon, Bloomsbury & Clarissa’s Party | 14 | 40 | 0 | 41 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `mrs-dalloway` (26 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 2 of 16 in “A Day in June — Full Day”: Sally Seton (Lady Rosseter), Clarissa’s Evening Party ; 1 of 10 in “Morning Walks & The Motor Car”: Peter Walsh ; 6 of 12 in “Regent’s Park, Whitehall & Harley Street (11:30–15:30)”: Sir William Bradshaw, The Singing Beggar Woman, Carrie Dempster, Lady M *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Source never cited** (`3`): 3 entries in the sources of “Morning Walks & The Motor Car”: 7 https://en.wikipedia.org/wiki/Harley_Street, 8 https://en.wikipedia.org/wiki/ ; 1 entry in the sources of “Regent’s Park, Whitehall & Harley Street (11:30–15:30)”: 8 https://en.wikipedia.org/wiki/Army_%26_Navy_Stores_(Un ; 3 entries in the sources of “Afternoon, Bloomsbury & Clarissa’s Party”: 5 https://en.wikipedia.org/wiki/Bond_Street, 6 https://en.wikipedia.
- **LOOK: Long note** (`19`): the note of “Clarissa Dalloway” in “A Day in June — Full Day” is 77 words ; the note of “Septimus Warren Smith” in “A Day in June — Full Day” is 78 words ; the note of “Lucrezia Warren Smith” in “A Day in June — Full Day” is 56 words *(+16 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `mrs-dalloway` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `mrs-dalloway`:**
1. **Eradicate all 32 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/mrs-dalloway.json`.
2. **Protect hard `p25` byte floor**: currently `162,611 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“A Day in June — Full Day”, “Morning Walks & The Motor Car”, “Regent’s Park, Whitehall & Harley Street (11:30–15:30)”, “Afternoon, Bloomsbury & Clarissa’s Party”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (26 total: Journey with one stop, Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `mrs-dalloway-timeline` — Mrs Dalloway · Timeline (P2, `timeline:clock`)

- **Directory:** `data/mrs-dalloway-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** The bells fix several moments, including eleven during the skywriting, half past eleven as Peter leaves, and noon on Harley Street. Tildes mark estimated scene times. The party has no stated closing time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `85,453 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `35` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `11` | `>= 4` | ok | PASS |
| `routes / stops` | `32` routes / `206` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `69` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 35, tracks: 5, links: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-a-day-in-june-full-day-10-00-03-00.json` | A Day in June — Full Day | 9 | 103 | 0 | 59 | **NO `route.visits` — add cited visits** |
| `vol-02-morning-walks-the-motor-car-10-00-11-30.json` | Morning Walks & The Motor Car | 7 | 24 | 0 | 14 | **NO `route.visits` — add cited visits** |
| `vol-03-regents-park-whitehall-harley-street-11-.json` | Regent’s Park, Whitehall & Harley Street (11:30–15:30) | 7 | 31 | 0 | 19 | **NO `route.visits` — add cited visits** |
| `vol-04-afternoon-bloomsbury-clarissas-party-15-.json` | Afternoon, Bloomsbury & Clarissa’s Party | 9 | 48 | 0 | 29 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `mrs-dalloway-timeline` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Mrs_Dalloway, 2 https://www.bl.uk/works/mrs-dalloway, 3 https://mappingmrsda
- **LOOK: Long note** (`2`): the uncertainty of “Mrs Dalloway · Timeline” is 49 words ; the note of “Afternoon · The Neighbour” is 61 words

**Visual Quality & Composition Standard for `mrs-dalloway-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `mrs-dalloway-timeline`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/mrs-dalloway.json`.
2. **Protect hard `p25` byte floor**: currently `85,453 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“A Day in June — Full Day”, “Morning Walks & The Motor Car”, “Regent’s Park, Whitehall & Harley Street (11:30–15:30)”, “Afternoon, Bloomsbury & Clarissa’s Party”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `mrs-dalloway-mandala` (`diagram:mandala`): `44,845 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/mrs-dalloway patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/modern.json`, `data/plates/modern.json`, `docs/readings/modern.md`, and every existing file in `data/mrs-dalloway/`, `data/mrs-dalloway-timeline/`, `data/mrs-dalloway-mandala/`, `data/mrs-dalloway-score/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/mrs-dalloway/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/mrs-dalloway-score/`, `data/mrs-dalloway/`, `data/mrs-dalloway-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/mrs-dalloway.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: mrs-dalloway-score (diagram:score)
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-score/map.json --out .scratch/mrs-dalloway-score/full
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-score/map.json --crop 0,0,700,480 --out .scratch/mrs-dalloway-score/nw
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-score/map.json --crop 700,0,700,480 --out .scratch/mrs-dalloway-score/ne
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-score/map.json --crop 0,480,700,480 --out .scratch/mrs-dalloway-score/sw
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-score/map.json --crop 700,480,700,480 --out .scratch/mrs-dalloway-score/se
/usr/bin/python3 tools/preview.py mrs-dalloway-score --reader --out .scratch/mrs-dalloway-score/reader
# Sheet: mrs-dalloway (land)
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway/map.json --out .scratch/mrs-dalloway/full
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway/map.json --crop 0,0,700,480 --out .scratch/mrs-dalloway/nw
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway/map.json --crop 700,0,700,480 --out .scratch/mrs-dalloway/ne
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway/map.json --crop 0,480,700,480 --out .scratch/mrs-dalloway/sw
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway/map.json --crop 700,480,700,480 --out .scratch/mrs-dalloway/se
/usr/bin/python3 tools/preview.py mrs-dalloway --reader --out .scratch/mrs-dalloway/reader
# Sheet: mrs-dalloway-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-timeline/map.json --out .scratch/mrs-dalloway-timeline/full
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-timeline/map.json --crop 0,0,700,480 --out .scratch/mrs-dalloway-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-timeline/map.json --crop 700,0,700,480 --out .scratch/mrs-dalloway-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-timeline/map.json --crop 0,480,700,480 --out .scratch/mrs-dalloway-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/mrs-dalloway-timeline/map.json --crop 700,480,700,480 --out .scratch/mrs-dalloway-timeline/se
/usr/bin/python3 tools/preview.py mrs-dalloway-timeline --reader --out .scratch/mrs-dalloway-timeline/reader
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
}' mrs-dalloway mrs-dalloway-timeline mrs-dalloway-mandala mrs-dalloway-score

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/mrs-dalloway/map.json
/usr/bin/node tools/check.js --spec data/mrs-dalloway-timeline/map.json
/usr/bin/node tools/check.js --spec data/mrs-dalloway-mandala/map.json
/usr/bin/node tools/check.js --spec data/mrs-dalloway-score/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/mrs-dalloway/map.json --json
/usr/bin/node tools/review.js --spec data/mrs-dalloway-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/mrs-dalloway-mandala/map.json --json
/usr/bin/node tools/review.js --spec data/mrs-dalloway-score/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 8. Validate patches/mrs-dalloway.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/mrs-dalloway.json","utf8"));
if(p.group!=="mrs-dalloway")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/mrs-dalloway.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/modern.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `mrs-dalloway-score` (`diagram:score`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `mrs-dalloway` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `mrs-dalloway-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `mrs-dalloway-mandala`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/mrs-dalloway/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/mrs-dalloway.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/mrs-dalloway.json` (NEVER `tools/kit/write.js` or shared register files).
