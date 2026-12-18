# Plan 105: The Odyssey (`odyssey`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `105 / 146` |
| **Source Group** | `odyssey` (The Odyssey) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**5 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **45 file occurrence(s)** across 19 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/odyssey.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/odyssey.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/odyssey/` | **P2 (thin)** | `geography.json` (3.5 KiB), `land.json` (43.7 KiB), `map.json` (0.5 KiB), `odyssey-00.json` (19.4 KiB), `odyssey-01.json` (9.7 KiB), `odyssey-02.json` (12.0 KiB), `odyssey-03.json` (12.2 KiB), `passages.json` (14.7 KiB), `places.json` (17.3 KiB) | `136,145 B` |
| `data/odyssey-genealogy/` | **P2 (thin)** | `geography.json` (65.4 KiB), `lineages.json` (6.8 KiB), `map.json` (0.3 KiB), `places.json` (0.5 KiB) | `74,726 B` |
| `data/odyssey-timeline/` | **P2 (thin)** | `geography.json` (62.5 KiB), `map.json` (0.5 KiB), `places.json` (0.3 KiB), `vol-01-the-odyssey-full-poem-books-i-xxiv.json` (10.4 KiB), `vol-02-the-telemachy-books-i-iv.json` (3.7 KiB), `vol-03-the-great-wanderings-apologoi-books-v-xi.json` (3.9 KiB), `vol-04-the-return-ithaca-books-xiii-xxiv.json` (6.3 KiB) | `89,670 B` |
| `data/odyssey-matrix/` | **P2 (thin)** | `geography.json` (39.5 KiB), `map.json` (0.6 KiB) | `41,073 B` |
| `data/odyssey-itinerary/` | **P1 (thin)** | `geography.json` (20.4 KiB), `map.json` (0.6 KiB) | `21,502 B` |

- **Group Focused Test(s):** `tests/odyssey.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/odyssey.json` (write `{"group":"odyssey"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/odyssey.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`odyssey`** (`land`): preserve sheet ID `odyssey`, book title(s) [“The Odyssey — Full Poem (Books I–XXIV)”, “The Telemachy (Books I–IV)”, “The Great Wanderings & Apologoi (Books V–XII)”, “The Return & Ithaca (Books XIII–XXIV)”], and every valid existing ID (32 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`odyssey-genealogy`** (`genealogy`): preserve sheet ID `odyssey-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (59 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`odyssey-timeline`** (`timeline:warp`): preserve sheet ID `odyssey-timeline`, book title(s) [“The Odyssey — Full Poem (Books I–XXIV)”, “The Telemachy (Books I–IV)”, “The Great Wanderings & Apologoi (Books V–XII)”, “The Return & Ithaca (Books XIII–XXIV)”], and every valid existing ID (46 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`odyssey-matrix`** (`diagram:matrix`): preserve sheet ID `odyssey-matrix`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`odyssey-itinerary`** (`diagram:itinerary`): preserve sheet ID `odyssey-itinerary`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-odyssey` | The Odyssey | Homer | English translation by Samuel Butler | `direct` | `odyssey` | 380 / 380 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-odyssey` — *The Odyssey*
- **`work.field` (clean):** `Encounters and relationships` — Internet Classics Archive · Samuel Butler’s Odyssey, Book XIV · opening description of Eumaeus’s yard (<https://classics.mit.edu/Homer/odyssey.14.xiv.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **96 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-odyssey.json` | 36.2 KiB | JSON keys: title, targets[1], summary, confidence, scope, evidenceKey{4}, sources[24], citations[24], claims[6], books[24] |
| `research/chronology/order-odyssey.md` | 8.0 KiB | The Odyssey’s many tellings of one homecoming · Passage index · Evidence by passage · Tests · Source key |
| `research/chronology/projections.json` | 25.3 KiB | JSON keys: title, targets[5], confidence, summary, snapshot, evidence, basis, baseline{5}, sources[9], correction{9} |
| `research/chronology/projections.md` | 2.8 KiB | Two orders, five plots and a chapter inversion · A reproducible correction · Reading tests |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/epic-interop.json` | 113.8 KiB | JSON keys: id, baseline, title, summary, targets[6], confidence, editions[3], anchors[37], access, integration{6} |
| `research/companions-v3/lineages/epic-interop.md` | 4.5 KiB | Three epic families / Who can cross the page? · A route for Odysseus · Where a match ends · Reader regression and replay |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/grammar-itinerary-ledger.json` | 24.7 KiB | JSON keys: title, summary, targets[5], confidence, sources[8], limits, wave, status, contract{6}, archetypes[2] |
| `research/diagrams/grammar-itinerary-ledger.md` | 6.0 KiB | When did the traveller stop, and what actually changed hands? · Marey space–time itinerary · Reading tests · Invariants · Resource and consequence ledger · Reading tests · Invariants · Encoding and scope |

**Additional linked research files (78, grouped by directory):**
- `research/diagrams/`: `plates-witnesses.json`, `plates-witnesses.md`
- `research/genealogy/`: `form-windows.json`, `form-windows.md`, `odyssey-appearances.json`, `odyssey-appearances.md`, `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`, `narrative-projections.json`, `narrative-projections.md`
- `research/scenes-v2/`: `homer.json`, `homer.md`
- `research/studies-v2/`: `doubles.json`, `doubles.md`, `winds.json`, `winds.md`
- `research/tours-v2/`: `campaigns.json`, `campaigns.md`, `days.json`, `days.md`, `enclosure.json`, `enclosure.md`, `loops.json`, `loops.md`, `news.json`, `news.md`, `sea.json`, `sea.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`, `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `chroniclers.json`, `chroniclers.md`, `feasts.json`, `feasts.md`, `homecomings.json`, `homecomings.md`, `omens.json`, `omens.md`, `shipwrecks.json`, `shipwrecks.md`, `underworlds.json`, `underworlds.md`
- `research/unification-v4/`: `ciphers.json`, `ciphers.md`, `islands.json`, `islands.md`, `last-stands.json`, `last-stands.md`, `migrations.json`, `migrations.md`, `palaces.json`, `palaces.md`, `scarcity.json`, `scarcity.md`, `signals.json`, `signals.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/odyssey.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 45 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Geography_of_the_Odyssey` |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Troy` |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ithaca` |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Palace_of_Nestor` |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Strabo` |
| Sheet `odyssey` | data/odyssey/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Victor_B%C3%A9rard` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Geography_of_the_Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachy` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odysseus` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachus` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Penelope` |
| Sheet `odyssey` | data/odyssey/odyssey-00.json (“The Odyssey — Full Poem (Books I–XXIV)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nostoi` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Geography_of_the_Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachy` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odysseus` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachus` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Penelope` |
| Sheet `odyssey` | data/odyssey/odyssey-01.json (“The Telemachy (Books I–IV)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nostoi` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Geography_of_the_Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachy` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odysseus` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachus` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Penelope` |
| Sheet `odyssey` | data/odyssey/odyssey-02.json (“The Great Wanderings & Apologoi (Books V–XII)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nostoi` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Geography_of_the_Odyssey` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachy` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odysseus` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachus` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Penelope` |
| Sheet `odyssey` | data/odyssey/odyssey-03.json (“The Return & Ithaca (Books XIII–XXIV)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nostoi` |
| Sheet `odyssey-genealogy` | data/odyssey-genealogy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey-genealogy` | data/odyssey-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odysseus` |
| Sheet `odyssey-genealogy` | data/odyssey-genealogy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Atreus` |
| Sheet `odyssey-genealogy` | data/odyssey-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey-genealogy` | data/odyssey-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odysseus` |
| Sheet `odyssey-genealogy` | data/odyssey-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Atreus` |
| Sheet `odyssey-timeline` | data/odyssey-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |
| Sheet `odyssey-timeline` | data/odyssey-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachy` |
| Sheet `odyssey-timeline` | data/odyssey-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nostoi` |
| Sheet `odyssey-matrix` | data/odyssey-matrix/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Odyssey` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/odyssey.json`, create `.scratch/odyssey/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~66 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**5 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `odyssey` | `land` | `orig` | **P2 (thin)** | `136,145 B` | `74,602 B` | `135,825 B` | `0.967` | 12 | 2 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org |
| `odyssey-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `74,726 B` | `40,861 B` | `55,608 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `odyssey-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `89,670 B` | `53,907 B` | `68,539 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `odyssey-matrix` | `diagram:matrix` | `orig` | **P2 (thin)** | `41,073 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `odyssey-itinerary` | `diagram:itinerary` | `orig` | **P1 (thin)** | `21,502 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 21502 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `odyssey-itinerary` — The Odyssey · Marey Space-Time Stops & Dwells (P1, `diagram:itinerary`)

- **Directory:** `data/odyssey-itinerary/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Homer (Books I–XVI) · Calibrated Local Clocks, Confirmed Dwells, Offshore Sightings & Invitations
- **Current Sheet Note:** Marey space-time itinerary separating Homer’s distinct temporal regimes across four aligned panels divided by explicit scale breaks: retrospective Apologoi months on Aeaea and Thrinacia, Ogygia’s four-day raft construction clock, the sighting of Scheria on day eighteen and Odysseus’s later account of twenty days at sea…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `21,502 B` | **`23,148 B`** (p50: `29,005 B`) | **+1,646 B needed** | **FAIL** |
| `dirBytes` (structural) | `21,502 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `15` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `2` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `4` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `15` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 21502 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 4/4.

**Current `tools/review.js` Findings on `odyssey-itinerary` (5 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “Homer (Books I–XVI) · Calibrated Local Clocks, Confirmed…” is 11 words ; “The Odyssey — space-time stops, local clocks & confirmed…” is 8 words
- **LOOK: Jargon** (`3`): “audit” in 1 place: “Confirmed Dwell Audit & Dossier” ; “dossier” in 1 place: “Confirmed Dwell Audit & Dossier” ; “regime” in 1 place: the sheet’s note

**Visual Quality & Composition Standard for `odyssey-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `odyssey-itinerary`:**
1. **Meet hard historical `p25` byte floor (+1,646 B minimum, from 21,502 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Clean up existing `tools/review.js` findings (5 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `odyssey` — The Mediterranean & The Wine-Dark Sea (P2, `land`)

- **Directory:** `data/odyssey/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Conformal Mercator projection of the classical Mediterranean basin (8.5° W to 36.2° E, centered on 37.5° N; scale bar calibrated at 37.5° N) spanning from the River Oceanus beyond the Pillars of Heracles east to Troy, Sidon, and the Nile Delta. Historical Bronze Age and Archaic Greek sites (Troy/Ilium, Ismarus, Mount O…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `136,145 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `68` | `>= 8` | ok | PASS |
| `stops` | `305` | `>= 40` | ok | PASS |
| `passages` | `69` | `>= 18` | ok | PASS |
| `sources` | `24` | `>= 5` | ok | PASS |
| `relief` | `53` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (41 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `12` | `0` | **remove 12 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 32 (12 major) · estimates: 12 · regions: 11 · titles: 36 · details: 31 · rivers: 17, hills: 10, ridges: 26.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `odyssey-00.json` | The Odyssey — Full Poem (Books I–XXIV) | 21 | 121 | 0 | 32 | **NO `route.visits` — add cited visits** |
| `odyssey-01.json` | The Telemachy (Books I–IV) | 15 | 50 | 0 | 14 | **NO `route.visits` — add cited visits** |
| `odyssey-02.json` | The Great Wanderings & Apologoi (Books V–XII) | 16 | 85 | 0 | 20 | **NO `route.visits` — add cited visits** |
| `odyssey-03.json` | The Return & Ithaca (Books XIII–XXIV) | 16 | 49 | 0 | 22 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `odyssey` (44 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 3 of 21 in “The Odyssey — Full Poem (Books I–XXIV)”: Penelope, Laertes, Eurycleia ; 3 of 15 in “The Telemachy (Books I–IV)”: Proteus (Old Man of the Sea), Penelope, Eurymachus ; 8 of 16 in “The Great Wanderings & Apologoi (Books V–XII)”: Calypso, Ino (Leucothea), Nausicaa, Alcinous, Circe, Tiresias, Polyphemus, Aeolu *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 6 places: “Cythera”, “Corinth”, “Delos”, “Messina Strait”, “Thesprotia”, “Pillars of Heracles”
- **LOOK: Source never cited** (`3`): 2 entries in the sources of “The Telemachy (Books I–IV)”: 4 https://www.britannica.com/topic/Odyssey-epic-by-Homer, 6 https://en.wikipedia.o ; 4 entries in the sources of “The Great Wanderings & Apologoi (Books V–XII)”: 5 https://en.wikipedia.org/wiki/Telemachy, 7 https://en.wikiped ; 2 entries in the sources of “The Return & Ithaca (Books XIII–XXIV)”: 5 https://en.wikipedia.org/wiki/Telemachy, 9 https://en.wikipedia.org/w
- **LOOK: Long note** (`35`): the sheet’s note is 219 words ; the note of “Odysseus” in “The Odyssey — Full Poem (Books I–XXIV)” is 157 words ; the note of “Telemachus” in “The Odyssey — Full Poem (Books I–XXIV)” is 91 words *(+32 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 6 texts: “Eumaeus's Farm”, “Laertes's Orchard”, “Arethusa's Spring” and 3 more

**Visual Quality & Composition Standard for `odyssey` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `odyssey`:**
1. **Eradicate all 35 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/odyssey.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `136,145 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Odyssey — Full Poem (Books I–XXIV)”, “The Telemachy (Books I–IV)”, “The Great Wanderings & Apologoi (Books V–XII)”, “The Return & Ithaca (Books XIII–XXIV)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (44 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `odyssey-genealogy` — The Odyssey · Genealogy (P2, `genealogy`)

- **Directory:** `data/odyssey-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Greek names head the cards. Samuel Butler often uses Roman forms such as Jove and Ulysses. Disguises belong to the character wearing them. Sources outside the Odyssey are identified where another tradition extends or changes the family tree.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `74,726 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 4` | ok | PASS |
| `stops` | `36` | `>= 20` | ok | PASS |
| `sources` | `49` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `74,726 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 59, unions: 10, houses: 6, edges: 50.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 8 | 36 | 0 | 43 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `odyssey-genealogy` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 6 entries in geography.sources: 0 https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.013, 1 https://www.gutenberg.org/ebooks ; 6 entries in the sources of “Lineages & Key Threads”: 0 https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.013, 1 https://ww
- **LOOK: Long note** (`2`): the note of “Odysseus” is 50 words ; the note of “Polyphemus” is 48 words
- **LOOK: Straight quotes** (`1`): 1 text: “Poseidon's Mortal Lines · Scheria & Pylos”

**Visual Quality & Composition Standard for `odyssey-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `odyssey-genealogy`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/odyssey.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `74,726 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `odyssey-matrix` — The Odyssey · Four Ways to Recognise a Returning Man (P2, `diagram:matrix`)

- **Directory:** `data/odyssey-matrix/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:matrix`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Homer (The Odyssey · Books XVI, XIX, XXIII, XXIV) — Which Signs Are Shared, and Who Sets the Test?
- **Current Sheet Note:** Structural evidence matrix tracing the four overt recognition scenes of Odysseus on Ithaca in Book order: Telemachus (Book XVI), Eurycleia (Book XIX), Penelope (Book XXIII), and Laertes (Book XXIV), based on Homer’s Odyssey (Samuel Butler translation, Project Gutenberg 1727). Each witness moves across three stages — En…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `41,073 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `41,073 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `8` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:matrix` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `4` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `columns` | **Core** | `12` | `>= 4` | PASS | CORE (>=4): Ordered textual/structural columns (episodes, chapters, books, acts) across the matrix. |
| `rows` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Distinct structural strands, motifs, characters, or concordance rows. |
| `cells.phase` | Support | `12` | `>= 1` | PASS | Phase-coded cell states marking structural alignment across rows and columns (minimum 1). |
| `cells.swatch` | Support | `12` | `>= 1` | PASS | Swatch-coded visual cells encoding secondary categorical properties (minimum 1). |
| `ribbons.tracks` | Support | `4` | `>= 1` | PASS | Horizontal continuity ribbons connecting recurring entities across matrix columns (minimum 1). |
| `motifs.lanes` | Support | `4` | `>= 1` | PASS | Synchronized motif recurrence lanes running beneath or across matrix columns (minimum 1). |
| `substrip.items` | Support | `8` | `>= 1` | PASS | Synchronized bottom substrip markers highlighting episode/chapter landmarks (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 8/8.

**Current `tools/review.js` Findings on `odyssey-matrix` (10 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`6`): “Homer (The Odyssey · Books XVI, XIX, XXIII, XXIV) — Which…” is 17 words ; “The Odyssey — Four Ways to Recognise a Returning Man” is 9 words ; “Evidence Nodes (Divine XVI · Scar XIX · Bed XXIII · Scar+…” is 10 words *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`4`): “archetype” in 1 place: the right of “The Odyssey — Four Ways to Recognise a Returning Man” ; “ledger” in 1 place: “WITNESS LEDGER” ; “matrix” in 4 places: the sheet’s note, the kicker of “The Odyssey · Four Ways to Recognise a Returning Man”, the right of “The Odyssey — Fo *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `odyssey-matrix` (`diagram:matrix`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `odyssey-matrix`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/odyssey.json`.
2. **Protect hard `p25` byte floor**: currently `41,073 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (10 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `odyssey-timeline` — The Odyssey · Timeline (P2, `timeline:warp`)

- **Directory:** `data/odyssey-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Books I–XXIV run left to right. Read upward for the events as the characters experienced them. One point can stand for a story told more than once.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `89,670 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `46` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `18` | `>= 4` | ok | PASS |
| `routes / stops` | `29` routes / `270` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `32` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 46, tracks: 4, links: 18.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-odyssey-full-poem-books-i-xxiv.json` | The Odyssey — Full Poem (Books I–XXIV) | 10 | 134 | 0 | 25 | **NO `route.visits` — add cited visits** |
| `vol-02-the-telemachy-books-i-iv.json` | The Telemachy (Books I–IV) | 6 | 30 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-03-the-great-wanderings-apologoi-books-v-xi.json` | The Great Wanderings & Apologoi (Books V–XII) | 4 | 45 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `vol-04-the-return-ithaca-books-xiii-xxiv.json` | The Return & Ithaca (Books XIII–XXIV) | 9 | 61 | 0 | 13 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `odyssey-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 6 entries in geography.sources: 0 https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.013, 1 https://www.gutenberg.org/ebooks
- **LOOK: Long note** (`3`): the note of “Wooden Horse & Sack of Troy” is 48 words ; the note of “Achilles Asks About His Son” is 50 words ; the note of “Proteus on Pharos” is 67 words

**Visual Quality & Composition Standard for `odyssey-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `odyssey-timeline`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/odyssey.json`.
2. **Protect hard `p25` byte floor**: currently `89,670 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Odyssey — Full Poem (Books I–XXIV)”, “The Telemachy (Books I–IV)”, “The Great Wanderings & Apologoi (Books V–XII)”, “The Return & Ithaca (Books XIII–XXIV)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/odyssey patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/odyssey/`, `data/odyssey-genealogy/`, `data/odyssey-timeline/`, `data/odyssey-matrix/`, `data/odyssey-itinerary/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/odyssey/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/odyssey-itinerary/`, `data/odyssey/`, `data/odyssey-genealogy/`, `data/odyssey-matrix/`, `data/odyssey-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/odyssey.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/odyssey.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: odyssey-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/odyssey-itinerary/map.json --out .scratch/odyssey-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/odyssey-itinerary/map.json --crop 0,0,700,480 --out .scratch/odyssey-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/odyssey-itinerary/map.json --crop 700,0,700,480 --out .scratch/odyssey-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/odyssey-itinerary/map.json --crop 0,480,700,480 --out .scratch/odyssey-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/odyssey-itinerary/map.json --crop 700,480,700,480 --out .scratch/odyssey-itinerary/se
/usr/bin/python3 tools/preview.py odyssey-itinerary --reader --out .scratch/odyssey-itinerary/reader
# Sheet: odyssey (land)
/usr/bin/python3 tools/preview.py --spec data/odyssey/map.json --out .scratch/odyssey/full
/usr/bin/python3 tools/preview.py --spec data/odyssey/map.json --crop 0,0,700,480 --out .scratch/odyssey/nw
/usr/bin/python3 tools/preview.py --spec data/odyssey/map.json --crop 700,0,700,480 --out .scratch/odyssey/ne
/usr/bin/python3 tools/preview.py --spec data/odyssey/map.json --crop 0,480,700,480 --out .scratch/odyssey/sw
/usr/bin/python3 tools/preview.py --spec data/odyssey/map.json --crop 700,480,700,480 --out .scratch/odyssey/se
/usr/bin/python3 tools/preview.py odyssey --reader --out .scratch/odyssey/reader
# Sheet: odyssey-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/odyssey-genealogy/map.json --out .scratch/odyssey-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/odyssey-genealogy/map.json --crop 0,0,700,480 --out .scratch/odyssey-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/odyssey-genealogy/map.json --crop 700,0,700,480 --out .scratch/odyssey-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/odyssey-genealogy/map.json --crop 0,480,700,480 --out .scratch/odyssey-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/odyssey-genealogy/map.json --crop 700,480,700,480 --out .scratch/odyssey-genealogy/se
/usr/bin/python3 tools/preview.py odyssey-genealogy --reader --out .scratch/odyssey-genealogy/reader
# Sheet: odyssey-matrix (diagram:matrix)
/usr/bin/python3 tools/preview.py --spec data/odyssey-matrix/map.json --out .scratch/odyssey-matrix/full
/usr/bin/python3 tools/preview.py --spec data/odyssey-matrix/map.json --crop 0,0,700,480 --out .scratch/odyssey-matrix/nw
/usr/bin/python3 tools/preview.py --spec data/odyssey-matrix/map.json --crop 700,0,700,480 --out .scratch/odyssey-matrix/ne
/usr/bin/python3 tools/preview.py --spec data/odyssey-matrix/map.json --crop 0,480,700,480 --out .scratch/odyssey-matrix/sw
/usr/bin/python3 tools/preview.py --spec data/odyssey-matrix/map.json --crop 700,480,700,480 --out .scratch/odyssey-matrix/se
/usr/bin/python3 tools/preview.py odyssey-matrix --reader --out .scratch/odyssey-matrix/reader
# Sheet: odyssey-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/odyssey-timeline/map.json --out .scratch/odyssey-timeline/full
/usr/bin/python3 tools/preview.py --spec data/odyssey-timeline/map.json --crop 0,0,700,480 --out .scratch/odyssey-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/odyssey-timeline/map.json --crop 700,0,700,480 --out .scratch/odyssey-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/odyssey-timeline/map.json --crop 0,480,700,480 --out .scratch/odyssey-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/odyssey-timeline/map.json --crop 700,480,700,480 --out .scratch/odyssey-timeline/se
/usr/bin/python3 tools/preview.py odyssey-timeline --reader --out .scratch/odyssey-timeline/reader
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
}' odyssey odyssey-genealogy odyssey-timeline odyssey-matrix odyssey-itinerary

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/odyssey/map.json
/usr/bin/node tools/check.js --spec data/odyssey-genealogy/map.json
/usr/bin/node tools/check.js --spec data/odyssey-timeline/map.json
/usr/bin/node tools/check.js --spec data/odyssey-matrix/map.json
/usr/bin/node tools/check.js --spec data/odyssey-itinerary/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/odyssey/map.json --json
/usr/bin/node tools/review.js --spec data/odyssey-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/odyssey-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/odyssey-matrix/map.json --json
/usr/bin/node tools/review.js --spec data/odyssey-itinerary/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/odyssey.test.js

# 8. Validate patches/odyssey.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/odyssey.json","utf8"));
if(p.group!=="odyssey")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/odyssey.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `odyssey-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `odyssey` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `odyssey-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `odyssey-matrix` (`diagram:matrix`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `odyssey-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/odyssey/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/odyssey.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/odyssey.json` (NEVER `tools/kit/write.js` or shared register files).
