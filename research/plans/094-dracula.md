# Plan 094: Dracula (`dracula`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `094 / 146` |
| **Source Group** | `dracula` (Dracula) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.967`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**1 failing** to expand/remediate; **2 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dracula.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/dracula/` | **P1 (thin)** | `dracula-01.json` (5.4 KiB), `dracula-02.json` (7.6 KiB), `dracula-03.json` (5.7 KiB), `geography.json` (4.9 KiB), `land.json` (17.4 KiB), `map.json` (0.4 KiB), `passages.json` (4.1 KiB), `places.json` (11.1 KiB) | `58,007 B` |
| `data/dracula-timeline/` | PASS (protect) | `dracula-tl-01.json` (2.8 KiB), `dracula-tl-02.json` (3.6 KiB), `dracula-tl-03.json` (1.8 KiB), `geography.json` (51.5 KiB), `map.json` (0.4 KiB), `places.json` (0.5 KiB) | `61,909 B` |
| `data/dracula-testimony/` | PASS (protect) | `geography.json` (29.5 KiB), `map.json` (0.9 KiB) | `31,114 B` |

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dracula.json` (write `{"group":"dracula"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dracula.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`dracula`** (`land`): preserve sheet ID `dracula`, book title(s) [“Part I: Transylvania & the Demeter”, “Part II: Whitby, Carfax & London”, “Part III: Varna, Galatz & Borgo Pass Pursuit”], and every valid existing ID (35 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dracula-timeline`** (`timeline:chronicle`): preserve sheet ID `dracula-timeline`, book title(s) [“Part I: Transylvania & the Demeter”, “Part II: Whitby, Carfax & London”, “Part III: Varna, Galatz & Borgo Pass Pursuit”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dracula-testimony`** (`diagram:testimony`): preserve sheet ID `dracula-testimony`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `dracula` | Dracula | Bram Stoker | Victorian epistolary Gothic | `direct` | `dracula` | 43 / 43 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `dracula` — *Dracula*
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Dracula, chapter 6, Dr. Seward’s diary, 5 June–20 July (<https://www.gutenberg.org/files/345/345-h/345-h.htm#chap06>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **52 linked research file(s)**:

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
| `research/companions-v2/dracula-cutaway.json` | 27.1 KiB | JSON keys: id, title, summary, targets[3], confidence, citations[5], chart, allEstimated, observations[18], levels[7] |
| `research/companions-v2/dracula-cutaway.md` | 4.3 KiB | Castle Dracula and the Demeter / Doors, hatches and testimony · A cut across two kinds of confinement · The lower register · Import · Evidence limits |
| `research/companions-v2/dracula-genealogy.json` | 32.3 KiB | JSON keys: title, summary, confidence, targets[4], baseline, citations[16], id, nodes[24], unions[4], edges[34] |
| `research/companions-v2/dracula-genealogy.md` | 4.5 KiB | Who counts as kin in Dracula? · Reading routes · Build and replay |
| `research/companions-v3/urban-insets/dracula.json` | 46.0 KiB | JSON keys: id, title, targets[1], baseline, summary, confidence, sources{9}, scope, scenes{36}, controls[33] |
| `research/companions-v3/urban-insets/dracula.md` | 12.8 KiB | Dracula · Two sixes and a missing ninth · Five views · Evidence and replay · Registration controls · Primary locators |
| `research/diagrams-v3/isochrone.json` | 29.5 KiB | JSON keys: title, summary, confidence, grammar, number, targets[5], baseline, citations[11], schema{7}, datasets[3] |
| `research/diagrams-v3/isochrone.md` | 7.2 KiB | 17 · What can arrive before the traveller? · Three plates · Import and layout · Interaction and print |
| `research/expansion/dracula.json` | 59.2 KiB | JSON keys: title, targets[1], confidence, summary, conventions{4}, edition, sourceHtmlSha256, sources[27], citations[27], gazetteer[56] |
| `research/expansion/dracula.md` | 9.5 KiB | Dracula · Reading the warp · Projection tests · Evidence and limits · Scene register |

**Additional linked research files (34, grouped by directory):**
- `research/expansion/`: `ranking.json`, `ranking.md`
- `research/studies-v2/`: `winds.json`, `winds.md`
- `research/tours-v2/`: `archives.json`, `archives.md`, `enclosure.json`, `enclosure.md`, `news.json`, `news.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/unification-v2/`: `chroniclers.json`, `chroniclers.md`, `late-letters.json`, `late-letters.md`, `law.json`, `law.md`, `shipwrecks.json`, `shipwrecks.md`
- `research/unification-v4/`: `frontiers.json`, `frontiers.md`, `mirrors.json`, `mirrors.md`, `palaces.json`, `palaces.md`, `subterranean.json`, `subterranean.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `legacy-expansion-oracles.json`, `legacy-expansion-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/dracula.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dracula.json`, create `.scratch/dracula/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**1 failing**, **2 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `dracula` | `land` | `orig` | **P1 (thin)** | `58,007 B` | `74,602 B` | `135,825 B` | `0.967` | 0 | 2 deficit(s): coastVertices: 4 < 5; dirBytes: 58007 < historical p25 74602 |
| `dracula-timeline` | `timeline:chronicle` | `orig` | PASS | `61,909 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `dracula-testimony` | `diagram:testimony` | `orig` | PASS | `31,114 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `dracula` — Europe & Transylvania (1893 by convention) (P1, `land`)

- **Directory:** `data/dracula/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** European and Mediterranean map with true aspect local to 46° N (43.24 drawing units per degree of latitude). The scale shows 250 statute miles near that parallel. Historical cities, rivers and straits are approximate anchors. Castle Dracula, Seward’s asylum and the wagon approach are reconstructed. Stoker gives no year…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `58,007 B` | **`74,602 B`** (p50: `135,825 B`) | **+16,595 B needed** | **FAIL** |
| `routes` | `22` | `>= 8` | ok | PASS |
| `stops` | `155` | `>= 40` | ok | PASS |
| `passages` | `20` | `>= 18` | ok | PASS |
| `sources` | `27` | `>= 5` | ok | PASS |
| `relief` | `20` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (11 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `dirBytes: 58007 < historical p25 74602`

**Current Content Inventory:** places/settlements: 35 (15 major) · estimates: 3 · regions: 5 · titles: 21 · details: 8 · rivers: 11, hills: 0, ridges: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `dracula-01.json` | Part I: Transylvania & the Demeter | 7 | 46 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `dracula-02.json` | Part II: Whitby, Carfax & London | 8 | 51 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `dracula-03.json` | Part III: Varna, Galatz & Borgo Pass Pursuit | 7 | 58 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dracula` (14 total — fix these exact items during your edit):**
- **LOOK: Long note** (`11`): the note of “Jonathan Harker” in “Part I: Transylvania & the Demeter” is 60 words ; the note of “The Demeter & 50 Earth-Boxes” in “Part I: Transylvania & the Demeter” is 50 words ; the note of “Mina Murray / Harker” in “Part I: Transylvania & the Demeter” is 57 words *(+8 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “ledger” in 1 place: the limits of “Part II: Whitby, Carfax & London” ; “witness” in 1 place: the note of “Mina Murray / Harker” in “Part III: Varna, Galatz & Borgo Pass Pursuit”
- **LOOK: Straight quotes** (`1`): 1 text: “Doolittle's Wharf”

**Visual Quality & Composition Standard for `dracula` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `dracula`:**
1. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
2. **Meet hard historical `p25` byte floor (+16,595 B minimum, from 58,007 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Part I: Transylvania & the Demeter”, “Part II: Whitby, Carfax & London”, “Part III: Varna, Galatz & Borgo Pass Pursuit”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (14 total: Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `dracula-timeline` (`timeline:chronicle`): `61,909 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `dracula-testimony` (`diagram:testimony`): `31,114 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dracula patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/dracula/`, `data/dracula-timeline/`, `data/dracula-testimony/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dracula/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/dracula/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/dracula.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: dracula (land)
/usr/bin/python3 tools/preview.py --spec data/dracula/map.json --out .scratch/dracula/full
/usr/bin/python3 tools/preview.py --spec data/dracula/map.json --crop 0,0,700,480 --out .scratch/dracula/nw
/usr/bin/python3 tools/preview.py --spec data/dracula/map.json --crop 700,0,700,480 --out .scratch/dracula/ne
/usr/bin/python3 tools/preview.py --spec data/dracula/map.json --crop 0,480,700,480 --out .scratch/dracula/sw
/usr/bin/python3 tools/preview.py --spec data/dracula/map.json --crop 700,480,700,480 --out .scratch/dracula/se
/usr/bin/python3 tools/preview.py dracula --reader --out .scratch/dracula/reader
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
}' dracula dracula-timeline dracula-testimony

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/dracula/map.json
/usr/bin/node tools/check.js --spec data/dracula-timeline/map.json
/usr/bin/node tools/check.js --spec data/dracula-testimony/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/dracula/map.json --json
/usr/bin/node tools/review.js --spec data/dracula-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dracula-testimony/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 8. Validate patches/dracula.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dracula.json","utf8"));
if(p.group!=="dracula")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dracula.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `dracula` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `dracula-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `dracula-testimony`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/dracula/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dracula.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dracula.json` (NEVER `tools/kit/write.js` or shared register files).
