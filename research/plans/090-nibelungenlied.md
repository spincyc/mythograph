# Plan 090: The Nibelungenlied (`nibelungenlied`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `090 / 146` |
| **Source Group** | `nibelungenlied` (The Nibelungenlied) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.946`) |
| **Subject / Category** | `legends` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/legends.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/nibelungenlied.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/legends.md#nibelungenlied`](../../docs/briefs/legends.md#nibelungenlied) |
| **Readings Guide** | `docs/readings/legends.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/nibelungenlied.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/nibelungenlied/` | **P1 (thin)** | `book-01.json` (15.4 KiB), `geography.json` (152.0 KiB), `land.json` (21.8 KiB), `map.json` (0.4 KiB), `passages.json` (2.7 KiB), `places.json` (5.0 KiB) | `202,033 B` |

- **Group Focused Test(s):** `tests/nibelungenlied.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/nibelungenlied.json` (write `{"group":"nibelungenlied"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/legends.json`, `data/works/legends.json`, `docs/readings/legends.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/nibelungenlied.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`nibelungenlied`** (`land`): preserve sheet ID `nibelungenlied`, book title(s) [“The Nibelungenlied”], and every valid existing ID (11 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `legends`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `nibelungenlied` | The Nibelungenlied | Anonymous Middle High German poet | Daniel B. Shumway · English translation, 1909 · Project Gutenberg 1151 | `direct` | `nibelungenlied` / The Nibelungenlied | 65 / 65 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `nibelungenlied` — *The Nibelungenlied*
- **Research question:** Why does Hagen spare the host whom Gernot kills?
- **Current opening:** In Shumway’s Adventure XXXVII, Rudeger honors his oath to Kriemhild while still giving gifts to her enemies. Calling him disloyal would obscure how much his hospitality still binds his guests.
- **Stated reading limit:** Hagen’s promise protects Rudeger alone. His pledge cannot bind Gernot or release their host from service to Kriemhild.
- **`work.field` (clean):** `Kinds and names` — Gutenberg 1151 · Shumway translation, Adventure XVI, dream, hunt and endnotes 1–3 (<https://www.gutenberg.org/cache/epub/1151/pg1151-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **3 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/cartography-v2/proj-russia-nordic-central-europe.json` | 44.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-russia-nordic-central-europe.md` | 6.9 KiB | Russia, Iceland, the Rhine and northern Italy · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v4/nibelungenlied.json` | 47.8 KiB | JSON keys: id, baseline, title, summary, confidence, targets[1], edition{7}, readingIndex[39], scenes{65}, cast{24} |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/legends.md#nibelungenlied`](../../docs/briefs/legends.md#nibelungenlied) (**The Nibelungenlied**).
- **Brief header:** **Works** `nibelungenlied` · **Sheet** `nibelungenlied` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > The two rivers of the poem, the Rhine and the Danube, and one broad band of people that leaves Worms and ends in a hall in Hungary. The band is as wide as the company is large. No band comes back. Only a hair-thin line returns along the bank: the chaplain, on foot and wet. Below the map the hall itself is cut open, and the numbers fall to nothing inside it.
  > **Why this one.** Everybody on the road has been told that nobody will return, and they ride on. The poem gives the stages, the hosts and the head-counts. No other epic lets you draw a journey that has only one direction.
- **Composition note:** A true map fills the upper two thirds. Place towns with the kit’s projection. A plain way to check it: x = 14 + (longitude − 5.5) × 95.9, and y = 14 + (51.95 − latitude) × 146.
- **Brief completion cues:**
  > - The red band is the first thing seen, and it has no way back except one thin line.
  > - The hall reads as a countdown: 1,060, 600, 2, 0.
  > - Every town sits where a modern atlas puts it.
  > - Kriemhild’s gold line and the red band share the river without hiding each other.
  > - The inset of Isenland shows one man doing the work and another getting the credit.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/nibelungenlied.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/nibelungenlied.json`, create `.scratch/nibelungenlied/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `nibelungenlied` | `land` | `orig` | **P1 (thin)** | `202,033 B` | `74,602 B` | `135,825 B` | `0.946` | 0 | 2 deficit(s): routes: 6 < 8; stops: 37 < 40 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `nibelungenlied` — The Ride to Etzel’s Hall (P1, `land`)

- **Directory:** `data/nibelungenlied/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.946` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The red band is the Burgundian company, and its width shows their numbers. The poem counts 1,060 knights and 9,000 squires at Worms. The dark stripe follows the knights. Two water-women tell Hagen that only the chaplain will see home again. Gold follows Kriemhild’s earlier journey. The rivers follow Natural Earth and t…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `202,033 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `6` | `>= 8` | **+2 needed** | **FAIL** |
| `stops` | `37` | `>= 40` | **+3 needed** | **FAIL** |
| `passages` | `27` | `>= 18` | ok | PASS |
| `sources` | `5` | `>= 5` | ok | PASS |
| `relief` | `39` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `51` (1 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 6 < 8`
- `stops: 37 < 40`

**Current Content Inventory:** places/settlements: 11 (5 major) · estimates: 10 · regions: 5 · titles: 69 · details: 0 · rivers: 18, hills: 14, ridges: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Nibelungenlied | 6 | 37 | 37 | 2 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `nibelungenlied` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `nibelungenlied`:**
1. **Expand character/campaign routes (+2 minimum, from 6 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+3 minimum, from 37 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Protect hard `p25` byte floor**: currently `202,033 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/nibelungenlied patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/legends.json`, `data/plates/legends.json`, `docs/readings/legends.md`, and every existing file in `data/nibelungenlied/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/nibelungenlied/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/nibelungenlied/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/nibelungenlied.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/nibelungenlied.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: nibelungenlied (land)
/usr/bin/python3 tools/preview.py --spec data/nibelungenlied/map.json --out .scratch/nibelungenlied/full
/usr/bin/python3 tools/preview.py --spec data/nibelungenlied/map.json --crop 0,0,700,480 --out .scratch/nibelungenlied/nw
/usr/bin/python3 tools/preview.py --spec data/nibelungenlied/map.json --crop 700,0,700,480 --out .scratch/nibelungenlied/ne
/usr/bin/python3 tools/preview.py --spec data/nibelungenlied/map.json --crop 0,480,700,480 --out .scratch/nibelungenlied/sw
/usr/bin/python3 tools/preview.py --spec data/nibelungenlied/map.json --crop 700,480,700,480 --out .scratch/nibelungenlied/se
/usr/bin/python3 tools/preview.py nibelungenlied --reader --out .scratch/nibelungenlied/reader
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
}' nibelungenlied

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/nibelungenlied/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/nibelungenlied/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/nibelungenlied.test.js

# 8. Validate patches/nibelungenlied.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/nibelungenlied.json","utf8"));
if(p.group!=="nibelungenlied")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/nibelungenlied.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/legends.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `nibelungenlied` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/nibelungenlied/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/nibelungenlied.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/nibelungenlied.json` (NEVER `tools/kit/write.js` or shared register files).
