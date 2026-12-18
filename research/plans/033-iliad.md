# Plan 033: The Iliad (`iliad`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `033 / 146` |
| **Source Group** | `iliad` (The Iliad) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.955`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**2 failing** to expand/remediate; **2 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **6 file occurrence(s)** across 5 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/iliad.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/iliad.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/iliad/` | **P1 (thin)** | `geography.json` (2.9 KiB), `iliad-00.json` (11.0 KiB), `iliad-01.json` (5.4 KiB), `iliad-02.json` (4.6 KiB), `iliad-03.json` (5.0 KiB), `land.json` (6.0 KiB), `map.json` (0.4 KiB), `passages.json` (4.6 KiB), `places.json` (6.3 KiB) | `47,274 B` |
| `data/iliad-genealogy/` | PASS (protect) | `geography.json` (46.0 KiB), `lineages.json` (3.7 KiB), `map.json` (0.3 KiB), `places.json` (0.5 KiB) | `51,747 B` |
| `data/iliad-timeline/` | PASS (protect) | `geography.json` (50.3 KiB), `map.json` (0.5 KiB), `places.json` (0.4 KiB), `vol-01-the-iliad-full-poem-books-i-xxiv.json` (8.5 KiB), `vol-02-quarrel-and-wall-books-i-xii.json` (4.1 KiB), `vol-03-patroclus-and-return-books-xiii-xviii.json` (2.5 KiB), `vol-04-hector-and-ransom-books-xix-xxiv.json` (3.7 KiB) | `71,621 B` |
| `data/iliad-ledger/` | **P0 (stub)** | `geography.json` (14.0 KiB), `map.json` (0.6 KiB) | `14,939 B` |

- **Group Focused Test(s):** `tests/iliad.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/iliad.json` (write `{"group":"iliad"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/iliad.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`iliad`** (`land`): preserve sheet ID `iliad`, book title(s) [“The Iliad — Full Poem (Books I–XXIV)”, “Books I–XII · The Quarrel & Assault on the Wall”, “Books XIII–XVIII · Patroclus’s Aristeia & Achilles’ Return”, “Books XIX–XXIV · Hector’s Death & Priam’s Ransom”], and every valid existing ID (32 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`iliad-genealogy`** (`genealogy`): preserve sheet ID `iliad-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (52 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`iliad-timeline`** (`timeline:chronicle`): preserve sheet ID `iliad-timeline`, book title(s) [“The Iliad — Full Poem (Books I–XXIV)”, “Books I–XII · The Quarrel & Assault on the Wall”, “Books XIII–XVIII · Patroclus’s Aristeia & Achilles’ Return”, “Books XIX–XXIV · Hector’s Death & Priam’s Ransom”], and every valid existing ID (33 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`iliad-ledger`** (`diagram:ledger`): preserve sheet ID `iliad-ledger`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-iliad` | The Iliad | Homer | English translation by Samuel Butler | `direct` | `iliad` | 508 / 508 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-iliad` — *The Iliad*
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Samuel Butler’s Iliad, Book XXI, Vulcan’s fire, and Book XXIV, the return to Troy (<https://www.gutenberg.org/files/2199/2199-h/2199-h.htm>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **58 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/audit-v2/epics-audit.json` | 48.7 KiB | JSON keys: title, targets[8], baseline, summary, confidence, citations[38], scope, findings[25], coordinates[24], mercator{3} |
| `research/audit-v2/epics-audit.md` | 15.0 KiB | Two futures in the Iliad and Aeneid · Preserve the two projections · Patch register · Reading the measurements · Coverage and replay · Witness key |
| `research/audit-v2/new-collections-audit.json` | 75.2 KiB | JSON keys: title, targets[18], summary, confidence, citations[6], anchors{28}, controls{4}, sheets[18], patches[4], selfCheck |
| `research/audit-v2/new-collections-audit.md` | 3.2 KiB | Five collections at map scale · What resolves · What the bars would tell a reader · Evidence limits |
| `research/companions-v3/lineages/epic-interop.json` | 113.8 KiB | JSON keys: id, baseline, title, summary, targets[6], confidence, editions[3], anchors[37], access, integration{6} |
| `research/companions-v3/lineages/epic-interop.md` | 4.5 KiB | Three epic families / Who can cross the page? · A route for Odysseus · Where a match ends · Reader regression and replay |
| `research/diagrams-v4/census.json` | 40.9 KiB | JSON keys: grammar, number, id, title, summary, baseline, targets[3], confidence, schema{6}, datasets[3] |
| `research/diagrams-v4/census.md` | 7.8 KiB | 23 · Census / Who still holds the office? · Contract and replay · Three tests of the denominator · A book with more entries than death scenes · A vacancy reconstructed after the wreck · Three commands at the muster · Drawing and interaction |
| `research/expansion/iliad.json` | 74.3 KiB | JSON keys: title, targets[1], summary, confidence, sources[2], citations[2], scope, editionNote{3}, conventions{5}, gazetteer[34] |
| `research/expansion/iliad.md` | 2.7 KiB | The Iliad · Two ransom journeys and a wall out of time · How to read the evidence · Encoding the starter · Limits and sources |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/scenes-v2/homer.json` | 509.9 KiB | JSON keys: id, baseline, title, targets[6], confidence, sources[6], fields{8}, catalogue[29], panels[18], books[48] |
| `research/scenes-v2/homer.md` | 8.2 KiB | Homer / Two counts at the muster, two times at the hearth · The muster · Where the eye stops and time moves · Filter the appearances · How to read a locator · Replay the witnesses |

**Additional linked research files (40, grouped by directory):**
- `research/studies-v2/`: `catalogues.json`, `catalogues.md`
- `research/studies-v3/`: `sieges.json`, `sieges.md`
- `research/tours-v2/`: `campaigns.json`, `campaigns.md`, `deep-time.json`, `deep-time.md`, `futures.json`, `futures.md`, `honour.json`, `honour.md`, `vertical.json`, `vertical.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/unification-v2/`: `feasts.json`, `feasts.md`, `homecomings.json`, `homecomings.md`, `law.json`, `law.md`, `omens.json`, `omens.md`
- `research/unification-v4/`: `inheritances.json`, `inheritances.md`, `last-stands.json`, `last-stands.md`, `palaces.json`, `palaces.md`, `signals.json`, `signals.md`
- `research/ux-v3/`: `dispute-inspector-ux.json`, `dispute-inspector-ux.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `legacy-expansion-oracles.json`, `legacy-expansion-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/iliad.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 6 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `iliad` | data/iliad/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iliad` |
| Sheet `iliad` | data/iliad/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Troy` |
| Sheet `iliad` | data/iliad/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Troad` |
| Sheet `iliad` | data/iliad/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Scamander` |
| Sheet `iliad` | data/iliad/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mount_Ida_(Turkey)` |
| Sheet `iliad` | data/iliad/iliad-00.json (“The Iliad — Full Poem (Books I–XXIV)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iliad` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/iliad.json`, create `.scratch/iliad/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~34 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**2 failing**, **2 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `iliad` | `land` | `orig` | **P1 (thin)** | `47,274 B` | `74,602 B` | `135,825 B` | `1.000` | 5 | 2 deficit(s): dirBytes: 47274 < historical p25 74602; weak_citation: en.wikipedia.org |
| `iliad-genealogy` | `genealogy` | `orig` | PASS | `51,747 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `iliad-timeline` | `timeline:chronicle` | `orig` | PASS | `71,621 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `iliad-ledger` | `diagram:ledger` | `orig` | **P0 (stub)** | `14,939 B` | `23,148 B` | `29,005 B` | `0.955` | 0 | 2 deficit(s): dirBytes: 14939 < 20480; dirBytes: 14939 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `iliad-ledger` — The Iliad · Ransom, Spoils & Honour Ledger (P0, `diagram:ledger`)

- **Directory:** `data/iliad-ledger/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.955` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:ledger`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Two fathers bring ransom to the ships
- **Current Sheet Note:** Agamemnon refuses Chryses’ ransom in Book I. Apollo’s plague forces him to give up Chryseis, so he takes Briseis, Achilles’ prize of honour (geras), to replace her. In Book XXIV Achilles accepts Priam’s ransom and gives him Hector’s body. Homer never says how much wealth each household held at the outset.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `14,939 B` | **`23,148 B`** (p50: `29,005 B`) | **+8,209 B needed** | **FAIL** |
| `dirBytes` (structural) | `14,939 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +5,541 B | **FAIL** |
| `sources` | `14` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:ledger` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `accounts` | Support | `6` | `>= 1` | PASS | Distinct holders, estates, institutions, or custodial accounts tracked in the ledger (minimum 1). |
| `entries` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Verified transfer, debt, valuation, or consequence rows — never inventing fake totals. |
| `anchors` | Support | `5` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `notes` | Support | `2` | `>= 1` | PASS | Editorial caveats separating verified transfers from unverified valuations or missing balances (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 14939 < 20480`
- `dirBytes: 14939 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 8, populated layers: 4/4.

**Current `tools/review.js` Findings on `iliad-ledger` (2 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`2`): “analytical” in 1 place: “Double-Entry Analytical Register” ; “audit” in 2 places: the note of “Full Ledger”, “Custody Audit & Non-Transfer Rail”

**Visual Quality & Composition Standard for `iliad-ledger` (`diagram:ledger`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `iliad-ledger`:**
1. **Meet hard historical `p25` byte floor (+8,209 B minimum, from 14,939 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Clean up existing `tools/review.js` findings (2 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 2: `iliad` — The Troad & The Trojan Plain (P1, `land`)

- **Directory:** `data/iliad/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Regional cartographic theater of the Troad, the Hellespont, and the Northern Aegean for Homer’s Iliad (Books I–XXIV). The alluvial Trojan Plain between Cape Sigeum, Cape Rhoeteum, and the ridge of Troy (Ilium / Hisarlik) is expanded so the Achaean camp, Wall and Trench, Scamander (Xanthus) and Simois rivers, Great Tomb…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `47,274 B` | **`74,602 B`** (p50: `135,825 B`) | **+27,328 B needed** | **FAIL** |
| `routes` | `33` | `>= 8` | ok | PASS |
| `stops` | `176` | `>= 40` | ok | PASS |
| `passages` | `39` | `>= 18` | ok | PASS |
| `sources` | `22` | `>= 5` | ok | PASS |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `7` (8 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 47274 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 32 (12 major) · estimates: 4 · regions: 7 · titles: 12 · details: 10 · rivers: 6, hills: 6, ridges: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `iliad-00.json` | The Iliad — Full Poem (Books I–XXIV) | 12 | 85 | 0 | 26 | **NO `route.visits` — add cited visits** |
| `iliad-01.json` | Books I–XII · The Quarrel & Assault on the Wall | 8 | 34 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `iliad-02.json` | Books XIII–XVIII · Patroclus’s Aristeia & Achilles’ Return | 7 | 28 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `iliad-03.json` | Books XIX–XXIV · Hector’s Death & Priam’s Ransom | 6 | 29 | 0 | 14 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `iliad` (21 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 6 in “Books XIX–XXIV · Hector’s Death & Priam’s Ransom”: Aeneas
- **LOOK: Place no journey visits** (`1`): 9 places: “Temple of Athena”, “Imbros”, “Tenedos”, “Thebe”, “Lesbos”, “Abydos”, “Sestos”, “Percote” and 1 more
- **LOOK: Source never cited** (`1`): 2 entries in the sources of “The Iliad — Full Poem (Books I–XXIV)”: 2 https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.013
- **LOOK: Long note** (`16`): the sheet’s note is 161 words ; the note of “Achilles” in “The Iliad — Full Poem (Books I–XXIV)” is 88 words ; the note of “Hector” in “The Iliad — Full Poem (Books I–XXIV)” is 97 words *(+13 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Patroclus” in “The Iliad — Full Poem (Books I–XXIV)”
- **LOOK: Straight quotes** (`1`): 4 texts: “Achilles' Tent”, “Priam's Palace”, “Hector's Mound” and 1 more

**Visual Quality & Composition Standard for `iliad` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `iliad`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/iliad.json`.
2. **Meet hard historical `p25` byte floor (+27,328 B minimum, from 47,274 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Iliad — Full Poem (Books I–XXIV)”, “Books I–XII · The Quarrel & Assault on the Wall”, “Books XIII–XVIII · Patroclus’s Aristeia & Achilles’ Return”, “Books XIX–XXIV · Hector’s Death & Priam’s Ransom”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (21 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `iliad-genealogy` (`genealogy`): `51,747 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `iliad-timeline` (`timeline:chronicle`): `71,621 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/iliad patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/iliad/`, `data/iliad-genealogy/`, `data/iliad-timeline/`, `data/iliad-ledger/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/iliad/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/iliad-ledger/`, `data/iliad/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/iliad.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/iliad.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: iliad-ledger (diagram:ledger)
/usr/bin/python3 tools/preview.py --spec data/iliad-ledger/map.json --out .scratch/iliad-ledger/full
/usr/bin/python3 tools/preview.py --spec data/iliad-ledger/map.json --crop 0,0,700,480 --out .scratch/iliad-ledger/nw
/usr/bin/python3 tools/preview.py --spec data/iliad-ledger/map.json --crop 700,0,700,480 --out .scratch/iliad-ledger/ne
/usr/bin/python3 tools/preview.py --spec data/iliad-ledger/map.json --crop 0,480,700,480 --out .scratch/iliad-ledger/sw
/usr/bin/python3 tools/preview.py --spec data/iliad-ledger/map.json --crop 700,480,700,480 --out .scratch/iliad-ledger/se
/usr/bin/python3 tools/preview.py iliad-ledger --reader --out .scratch/iliad-ledger/reader
# Sheet: iliad (land)
/usr/bin/python3 tools/preview.py --spec data/iliad/map.json --out .scratch/iliad/full
/usr/bin/python3 tools/preview.py --spec data/iliad/map.json --crop 0,0,700,480 --out .scratch/iliad/nw
/usr/bin/python3 tools/preview.py --spec data/iliad/map.json --crop 700,0,700,480 --out .scratch/iliad/ne
/usr/bin/python3 tools/preview.py --spec data/iliad/map.json --crop 0,480,700,480 --out .scratch/iliad/sw
/usr/bin/python3 tools/preview.py --spec data/iliad/map.json --crop 700,480,700,480 --out .scratch/iliad/se
/usr/bin/python3 tools/preview.py iliad --reader --out .scratch/iliad/reader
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
}' iliad iliad-genealogy iliad-timeline iliad-ledger

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/iliad/map.json
/usr/bin/node tools/check.js --spec data/iliad-genealogy/map.json
/usr/bin/node tools/check.js --spec data/iliad-timeline/map.json
/usr/bin/node tools/check.js --spec data/iliad-ledger/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/iliad/map.json --json
/usr/bin/node tools/review.js --spec data/iliad-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/iliad-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/iliad-ledger/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/iliad.test.js

# 8. Validate patches/iliad.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/iliad.json","utf8"));
if(p.group!=="iliad")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/iliad.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `iliad-ledger` (`diagram:ledger`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `iliad` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `iliad-genealogy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `iliad-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/iliad/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/iliad.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/iliad.json` (NEVER `tools/kit/write.js` or shared register files).
