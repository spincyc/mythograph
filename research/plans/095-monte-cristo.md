# Plan 095: The Count of Monte Cristo (`monte-cristo`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `095 / 146` |
| **Source Group** | `monte-cristo` (The Count of Monte Cristo) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.967`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**1 failing** to expand/remediate; **3 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/monte-cristo.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/monte-cristo.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/monte-cristo/` | **P1 (thin)** | `geography.json` (4.6 KiB), `land.json` (18.4 KiB), `map.json` (0.5 KiB), `mc-01.json` (8.3 KiB), `mc-02.json` (5.2 KiB), `mc-03.json` (12.7 KiB), `passages.json` (6.3 KiB), `places.json` (13.9 KiB) | `71,500 B` |
| `data/monte-cristo-genealogy/` | PASS (protect) | `geography.json` (47.5 KiB), `lineages.json` (6.0 KiB), `map.json` (0.4 KiB), `places.json` (0.5 KiB) | `55,730 B` |
| `data/monte-cristo-timeline/` | PASS (protect) | `geography.json` (59.8 KiB), `map.json` (0.4 KiB), `mc-01.json` (4.6 KiB), `mc-02.json` (3.3 KiB), `mc-03.json` (9.0 KiB), `places.json` (0.5 KiB) | `79,510 B` |
| `data/monte-cristo-board/` | PASS (protect) | `geography.json` (47.7 KiB), `map.json` (0.9 KiB) | `49,764 B` |

- **Group Focused Test(s):** `tests/monte-cristo.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/monte-cristo.json` (write `{"group":"monte-cristo"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/monte-cristo.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`monte-cristo`** (`land`): preserve sheet ID `monte-cristo`, book title(s) [“Part I · Marseille, Betrayal & Château d’If (1815–1829)”, “Part II · Monte Cristo, Disguises & Rome (1829–1838)”, “Part III · The Paris Reckoning & Departure (1838)”], and every valid existing ID (47 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`monte-cristo-genealogy`** (`genealogy`): preserve sheet ID `monte-cristo-genealogy`, book title(s) [“Households & Secret Parentage”], and every valid existing ID (29 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`monte-cristo-timeline`** (`timeline:chronicle`): preserve sheet ID `monte-cristo-timeline`, book title(s) [“Part I · Marseille, Betrayal & Château d’If (1815–1829)”, “Part II · Monte Cristo, Disguises & Rome (1829–1838)”, “Part III · The Paris Reckoning & Departure (1838)”], and every valid existing ID (39 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`monte-cristo-board`** (`diagram:faction-board`): preserve sheet ID `monte-cristo-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-count-of-monte-cristo` | The Count of Monte Cristo | Alexandre Dumas | 117-chapter English text | `direct` | `monte-cristo` | 135 / 135 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-count-of-monte-cristo` — *The Count of Monte Cristo*
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Chapter 25, The Unknown (<https://www.gutenberg.org/files/1184/1184-h/1184-h.htm#linkC2HCH0025>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **60 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/audit-v2/new-collections-audit.json` | 75.2 KiB | JSON keys: title, targets[18], summary, confidence, citations[6], anchors{28}, controls{4}, sheets[18], patches[4], selfCheck |
| `research/audit-v2/new-collections-audit.md` | 3.2 KiB | Five collections at map scale · What resolves · What the bars would tell a reader · Evidence limits |
| `research/audit-v2/novels-audit.json` | 56.2 KiB | JSON keys: title, summary, confidence, baseline, targets[7], citations[4], access, exactFragments{2}, findings[34], disputes[4] |
| `research/audit-v2/novels-audit.md` | 5.9 KiB | Two ports, two letters and four disputed dates · Which clock should move? · Dumas and the cost of choosing a single date · Geographic controls and replay |
| `research/expansion/monte-cristo.json` | 190.0 KiB | JSON keys: title, targets[1], confidence, summary, conventions{4}, edition, sourceHtmlSha256, sources[117], citations[117], gazetteer[106] |
| `research/expansion/monte-cristo.md` | 28.4 KiB | The Count of Monte Cristo · Reading the braid · Projection tests · Evidence and limits · Scene register |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/studies-v2/doubles.json` | 32.6 KiB | JSON keys: id, title, summary, confidence, citations[12], rows[30], sections[6], plates[3], integration{6}, anchors[10] |
| `research/studies-v2/doubles.md` | 14.1 KiB | Impostors, Doubles & Borrowed Faces · Two interviews, one source · Who received the proof? · Two people in a room · A ceremony can succeed in front of someone who knows · Where does a resemblance live? · The absent correspondent · Exhibit register |
| `research/tours-v2/archives.json` | 13.3 KiB | JSON keys: id, title, summary, confidence, conclusion, steps[9], plainTextEditions{1}, baseline, spoilersHidden, targets[7] |
| `research/tours-v2/archives.md` | 7.5 KiB | Unreliable Chroniclers & Forged Archives · Read in order · 1. [`bible.html#2TH/2:2`](https://spincyc.github.io/mythograph/bible.html#2TH/2:2) · 2. [`#dracula-timeline?event=dr-postdated`](https://spincyc.github.io/mythograph/#dracula-timeline?event=dr-postdated) · 3. [`#dracula`](https://spincyc.github.io/mythograph/#dracula) · 4. [`#dracula-testimony?preset=dr-shorthand-provenance`](https://spincyc.github.io/mythograph/#dracula-testimony?preset=dr-shorthand-provenance) · 5. [`#monte-cristo-timeline?event=mc-cavalcanti-briefing`](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-cavalcanti-briefing) · 6. [`#monte-cristo-board?preset=janina-morcerf-fall`](https://spincyc.github.io/mythograph/#monte-cristo-board?preset=janina-morcerf-fall) |
| `research/tours-v2/enclosure.json` | 13.7 KiB | JSON keys: id, title, summary, confidence, conclusion, steps[10], baseline, spoilersHidden, targets[8], order[10] |
| `research/tours-v2/enclosure.md` | 7.8 KiB | Architecture of Enclosure · Read in order · 1. [`bible.html#GEN/7:16`](https://spincyc.github.io/mythograph/bible.html#GEN/7:16) · 2. [`#odyssey-timeline?event=od-polyphemus`](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-polyphemus) · 3. [`#dracula`](https://spincyc.github.io/mythograph/#dracula) · 4. [`#dracula-testimony?preset=dr-gaps-and-coercion`](https://spincyc.github.io/mythograph/#dracula-testimony?preset=dr-gaps-and-coercion) · 5. [`#monte-cristo-timeline?event=mc-faria-tunnel`](https://spincyc.github.io/mythograph/#monte-cristo-timeline?event=mc-faria-tunnel) · 6. [`#monte-cristo`](https://spincyc.github.io/mythograph/#monte-cristo) |

**Additional linked research files (42, grouped by directory):**
- `research/tours-v2/`: `honour.json`, `honour.md`, `loops.json`, `loops.md`, `news.json`, `news.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/unification-v2/`: `chroniclers.json`, `chroniclers.md`, `feasts.json`, `feasts.md`, `homecomings.json`, `homecomings.md`, `law.json`, `law.md`, `objects.json`, `objects.md`, `trials.json`, `trials.md`
- `research/unification-v4/`: `ciphers.json`, `ciphers.md`, `inheritances.json`, `inheritances.md`, `islands.json`, `islands.md`, `lost-books.json`, `lost-books.md`, `mirrors.json`, `mirrors.md`, `subterranean.json`, `subterranean.md`
- `research/ux-v3/`: `dispute-inspector-ux.json`, `dispute-inspector-ux.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `legacy-expansion-oracles.json`, `legacy-expansion-oracles.md`, `pace-oracles.json`, `pace-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/monte-cristo.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/monte-cristo.json`, create `.scratch/monte-cristo/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**1 failing**, **3 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `monte-cristo` | `land` | `orig` | **P1 (thin)** | `71,500 B` | `74,602 B` | `135,825 B` | `0.967` | 0 | 2 deficit(s): coastVertices: 4 < 5; dirBytes: 71500 < historical p25 74602 |
| `monte-cristo-genealogy` | `genealogy` | `orig` | PASS | `55,730 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `monte-cristo-timeline` | `timeline:chronicle` | `orig` | PASS | `79,510 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `monte-cristo-board` | `diagram:faction-board` | `orig` | PASS | `49,764 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `monte-cristo` — France & the Mediterranean (1815–1838) (P1, `land`)

- **Directory:** `data/monte-cristo/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** In 1815 the Pharaon brings Dantès home to Marseille from Elba to face arrest. In 1829 he sails from Genoa to Monte Cristo, loads the treasure and heads for Marseille to learn who betrayed him (Ch. 25–28). Calais, Lyon and Florence help orient the journeys. Barcelona is a coastal landmark. The operator who sends the fal…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `71,500 B` | **`74,602 B`** (p50: `135,825 B`) | **+3,102 B needed** | **FAIL** |
| `routes` | `23` | `>= 8` | ok | PASS |
| `stops` | `127` | `>= 40` | ok | PASS |
| `passages` | `26` | `>= 18` | ok | PASS |
| `sources` | `27` | `>= 5` | ok | PASS |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (13 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `dirBytes: 71500 < historical p25 74602`

**Current Content Inventory:** places/settlements: 47 (16 major) · estimates: 0 · regions: 6 · titles: 16 · details: 12 · rivers: 10, hills: 2, ridges: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `mc-01.json` | Part I · Marseille, Betrayal & Château d’If (1815–1829) | 8 | 40 | 0 | 30 | **NO `route.visits` — add cited visits** |
| `mc-02.json` | Part II · Monte Cristo, Disguises & Rome (1829–1838) | 5 | 27 | 0 | 18 | **NO `route.visits` — add cited visits** |
| `mc-03.json` | Part III · The Paris Reckoning & Departure (1838) | 10 | 60 | 0 | 51 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `monte-cristo` (13 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 3 places: “Calais”, “Lyon”, “Florence”
- **LOOK: Long note** (`10`): the note of “Edmond Dantès / Count of Monte Cristo” in “Part I · Marseille, Betrayal & Château d’If (1815–1829)” is 89 words ; the note of “Abbé Faria” in “Part I · Marseille, Betrayal & Château d’If (1815–1829)” is 46 words ; the note of “Fernand Mondego” in “Part I · Marseille, Betrayal & Château d’If (1815–1829)” is 46 words *(+7 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Maximilien Morrel” in “Part II · Monte Cristo, Disguises & Rome (1829–1838)”, the note of “Haydée” in “P
- **LOOK: Straight quotes** (`1`): 4 texts: “Champs-Élysées (Count's House)”, “Chaussée d'Antin (Danglars House)”, “Château d'If” and 1 more

**Visual Quality & Composition Standard for `monte-cristo` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `monte-cristo`:**
1. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
2. **Meet hard historical `p25` byte floor (+3,102 B minimum, from 71,500 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Part I · Marseille, Betrayal & Château d’If (1815–1829)”, “Part II · Monte Cristo, Disguises & Rome (1829–1838)”, “Part III · The Paris Reckoning & Departure (1838)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (13 total: Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `monte-cristo-genealogy` (`genealogy`): `55,730 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `monte-cristo-timeline` (`timeline:chronicle`): `79,510 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `monte-cristo-board` (`diagram:faction-board`): `49,764 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/monte-cristo patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/monte-cristo/`, `data/monte-cristo-genealogy/`, `data/monte-cristo-timeline/`, `data/monte-cristo-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/monte-cristo/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/monte-cristo/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/monte-cristo.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/monte-cristo.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: monte-cristo (land)
/usr/bin/python3 tools/preview.py --spec data/monte-cristo/map.json --out .scratch/monte-cristo/full
/usr/bin/python3 tools/preview.py --spec data/monte-cristo/map.json --crop 0,0,700,480 --out .scratch/monte-cristo/nw
/usr/bin/python3 tools/preview.py --spec data/monte-cristo/map.json --crop 700,0,700,480 --out .scratch/monte-cristo/ne
/usr/bin/python3 tools/preview.py --spec data/monte-cristo/map.json --crop 0,480,700,480 --out .scratch/monte-cristo/sw
/usr/bin/python3 tools/preview.py --spec data/monte-cristo/map.json --crop 700,480,700,480 --out .scratch/monte-cristo/se
/usr/bin/python3 tools/preview.py monte-cristo --reader --out .scratch/monte-cristo/reader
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
}' monte-cristo monte-cristo-genealogy monte-cristo-timeline monte-cristo-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/monte-cristo/map.json
/usr/bin/node tools/check.js --spec data/monte-cristo-genealogy/map.json
/usr/bin/node tools/check.js --spec data/monte-cristo-timeline/map.json
/usr/bin/node tools/check.js --spec data/monte-cristo-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/monte-cristo/map.json --json
/usr/bin/node tools/review.js --spec data/monte-cristo-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/monte-cristo-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/monte-cristo-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/monte-cristo.test.js

# 8. Validate patches/monte-cristo.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/monte-cristo.json","utf8"));
if(p.group!=="monte-cristo")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/monte-cristo.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `monte-cristo` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `monte-cristo-genealogy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `monte-cristo-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `monte-cristo-board`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/monte-cristo/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/monte-cristo.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/monte-cristo.json` (NEVER `tools/kit/write.js` or shared register files).
