# Plan 026: Treasure Island (`treasure-island`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `026 / 146` |
| **Source Group** | `treasure-island` (Treasure Island) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.867`) |
| **Subject / Category** | `travel` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/travel.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/treasure-island.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/travel.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/treasure-island.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/treasure-island/` | **P0 (stub)** | `geography.json` (1.0 KiB), `land.json` (3.6 KiB), `map.json` (0.4 KiB), `passages.json` (3.9 KiB), `places.json` (3.4 KiB) | `12,546 B` |

- **Group Focused Test(s):** `tests/treasure-island.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/treasure-island.json` (write `{"group":"treasure-island"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/travel.json`, `data/works/travel.json`, `docs/readings/travel.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/treasure-island.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`treasure-island`** (`land`): preserve sheet ID `treasure-island`, book title(s) [“Treasure Island”], and every valid existing ID (14 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `travel`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `treasure-island` | Treasure Island | Robert Louis Stevenson | Project Gutenberg 120 · Jim Hawkins’s account | `direct` | `treasure-island` / Treasure Island | 42 / 42 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `treasure-island` — *Treasure Island*
- **Research question:** How does Flint’s genuine chart save Silver’s command yet lead him to an empty pit?
- **Current opening:** Chapters 1, 2, 7 and 33 together narrow the interval. Gunn finished moving the hoard after Billy Bones reached the inn and two months before the Hispaniola reached the island. Individual trips remain undated.
- **Stated reading limit:** The dates bracket completion of the move. Gunn’s individual trips remain undated, and the chart also contains directions to another cache.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 120 · chapter 14, The First Blow · primary text (<https://www.gutenberg.org/cache/epub/120/pg120-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **16 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/expansion/treasure-island.json` | 45.2 KiB | JSON keys: title, targets[1], summary, confidence, sources[2], citations[2], scope, editionNote{3}, conventions{5}, gazetteer[35] |
| `research/expansion/treasure-island.md` | 2.6 KiB | Treasure Island · A chart whose value changes · How to read the evidence · Encoding the starter · Limits and sources |
| `research/studies-v2/deceptive-maps.json` | 37.9 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[8], rows[31], sections[8], plates[4], scope{6} |
| `research/studies-v2/deceptive-maps.md` | 9.2 KiB | Maps That Deceive · Start with the coin · Change the owner of the sheet · An itinerary written against a book · A missing instrument · A junction by decree · When a light is enough · Whose ten miles? |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/unification-v2/objects.json` | 27.2 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, entries[13], targets[7], citations[11] |
| `research/unification-v2/objects.md` | 10.3 KiB | Cursed & Circulating Objects · 20 · What can an object’s whereabouts prove about guilt, obligation or a curse? · What survives a change of hands? · What travels with the thing? · Reading sequence and evidence · Reader contract · Editions · Evidence limits |
| `research/unification-v2/shipwrecks.json` | 31.3 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[9], citations[10] |
| `research/unification-v2/shipwrecks.md` | 13.7 KiB | Shipwrecks & Castaways · Who can say what was lost when a vessel and the people aboard it part company? · Who left whom? · Look at the people twice · Which object remains? · Whose voice came back? · Evidence register · Reading controls |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |
| `research/verification/legacy-expansion-oracles.json` | 170.2 KiB | JSON keys: title, targets[12], summary, confidence, wave, cohort, coverage[12], counts{11}, contract{7}, operators{9} |
| `research/verification/legacy-expansion-oracles.md` | 8.3 KiB | Wave 5 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/treasure-island.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/treasure-island.json`, create `.scratch/treasure-island/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `treasure-island` | `land` | `orig` | **P0 (stub)** | `12,546 B` | `74,602 B` | `135,825 B` | `0.867` | 0 | 2 deficit(s): sources: 1 < 5; dirBytes: 12546 < historical p25 74602 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `treasure-island` — Flint’s Island (P0, `land`)

- **Directory:** `data/treasure-island/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.867` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B), `made-things-land` (323,430 B)
- **Current Sheet Note:** Drawn from Jim Hawkins’s words. He gives the island’s size, about nine miles by five, the row of three hills, the two harbours, the order of the western capes and the bearings written on the back of Flint’s chart. This sheet keeps them: from the tall pine, Skeleton Island lies E.S.E. and by E. and the shoulder of the S…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `12,546 B` | **`74,602 B`** (p50: `135,825 B`) | **+62,056 B needed** | **FAIL** |
| `routes` | `9` | `>= 8` | ok | PASS |
| `stops` | `69` | `>= 40` | ok | PASS |
| `passages` | `24` | `>= 18` | ok | PASS |
| `sources` | `1` | `>= 5` | **+4 needed** | **FAIL** |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `10` (2 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 5`
- `dirBytes: 12546 < historical p25 74602`

**Current Content Inventory:** places/settlements: 14 (3 major) · estimates: 3 · regions: 4 · titles: 22 · details: 0 · rivers: 2, hills: 9, ridges: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/treasure-island.json` | Treasure Island | 9 | 69 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `treasure-island` (2 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 2 places: “The bar silver”, “The arms”
- **LOOK: Long note** (`1`): the note of “Jim, taking the ship” in “Treasure Island” is 46 words

**Visual Quality & Composition Standard for `treasure-island` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `treasure-island`:**
1. **Expand primary bibliography (+4 minimum, from 1 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+62,056 B minimum, from 12,546 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Treasure Island”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Place no journey visits, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/treasure-island patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/travel.json`, `data/plates/travel.json`, `docs/readings/travel.md`, and every existing file in `data/treasure-island/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/treasure-island/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/treasure-island/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/treasure-island.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/treasure-island.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: treasure-island (land)
/usr/bin/python3 tools/preview.py --spec data/treasure-island/map.json --out .scratch/treasure-island/full
/usr/bin/python3 tools/preview.py --spec data/treasure-island/map.json --crop 0,0,700,480 --out .scratch/treasure-island/nw
/usr/bin/python3 tools/preview.py --spec data/treasure-island/map.json --crop 700,0,700,480 --out .scratch/treasure-island/ne
/usr/bin/python3 tools/preview.py --spec data/treasure-island/map.json --crop 0,480,700,480 --out .scratch/treasure-island/sw
/usr/bin/python3 tools/preview.py --spec data/treasure-island/map.json --crop 700,480,700,480 --out .scratch/treasure-island/se
/usr/bin/python3 tools/preview.py treasure-island --reader --out .scratch/treasure-island/reader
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
}' treasure-island

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/treasure-island/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/treasure-island/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/treasure-island.test.js

# 8. Validate patches/treasure-island.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/treasure-island.json","utf8"));
if(p.group!=="treasure-island")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/treasure-island.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/travel.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `treasure-island` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/treasure-island/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/treasure-island.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/treasure-island.json` (NEVER `tools/kit/write.js` or shared register files).
