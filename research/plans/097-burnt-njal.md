# Plan 097: The Story of Burnt Njal (`burnt-njal`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `097 / 146` |
| **Source Group** | `burnt-njal` (The Story of Burnt Njal) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.967`) |
| **Subject / Category** | `legends` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/legends.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/njal-burning.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/legends.md#burnt-njal`](../../docs/briefs/legends.md#burnt-njal) |
| **Readings Guide** | `docs/readings/legends.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/burnt-njal.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/njal-burning/` | **P1 (thin)** | `book-01.json` (12.2 KiB), `geography.json` (317.5 KiB), `map.json` (0.4 KiB), `passages.json` (2.3 KiB), `places.json` (4.5 KiB) | `344,901 B` |

- **Group Focused Test(s):** `tests/njal-burning.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/burnt-njal.json` (write `{"group":"burnt-njal"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/legends.json`, `data/works/legends.json`, `docs/readings/legends.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/burnt-njal.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`njal-burning`** (`elevation`): preserve sheet ID `njal-burning`, book title(s) [“The Story of Burnt Njal”], and every valid existing ID (16 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `legends`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `burnt-njal` | The Story of Burnt Njal | Anonymous Icelandic saga | George Webbe Dasent · English translation · Project Gutenberg 597 | `direct` | `njal-burning` / The Story of Burnt Njal | 61 / 61 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `burnt-njal` — *The Story of Burnt Njal*
- **Research question:** How can Gunnar get his silver back while the killings continue?
- **Current opening:** In Dasent’s chapters 36–37 Gunnar recognizes the twelve ounces he paid for Swart when Njal compensates him for Kol. Later matching awards establish only equal value.
- **Stated reading limit:** Only the first two payments can be traced to the same coins. The other Thord in the closing list is Hildigunna’s son.
- **`work.field` (clean):** `Encounters and relationships` — Icelandic Saga Database · Dasent translation, chapters 36 and 38 (<https://sagadb.org/brennu-njals_saga.en#36>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **4 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/cartography-v2/proj-russia-nordic-central-europe.json` | 44.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-russia-nordic-central-europe.md` | 6.9 KiB | Russia, Iceland, the Rhine and northern Italy · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v4/burnt-njal.json` | 75.2 KiB | JSON keys: id, title, baseline, summary, targets[6], confidence, source{6}, readingIndex[158], sections[8], sectionsBasis |
| `research/expansion-v4/burnt-njal.md` | 5.3 KiB | Burnt Njal / What survives a settlement? · Read the two households · Place the journeys · Three plates · Replay |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/legends.md#burnt-njal`](../../docs/briefs/legends.md#burnt-njal) (**The Story of Burnt Njal**).
- **Brief header:** **Works** `burnt-njal` · **Sheet** `njal-burning` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > One house on one night: Njal’s hall at Bergthorsknoll, cut open along its length, burning from the top down. An old couple lie in bed under an ox hide with a child between them. One man runs up a fallen beam with his hair on fire and goes out through the roof. Another stands at the gable and cannot follow.
  > **Why this one.** The book is named after this night. A hundred chapters lead into the house and the last thirty lead out of it. The saga says where each person stands, what each one carries, and which way the smoke blows. A map of farms could belong to any saga. This can only be Njal’s.
- **Composition note:** Night at the end of summer, so the sky is deep blue and not black. Everything bright is fire. The wind blows from left to right, and all the smoke leaves to the right.
- **Brief completion cues:**
  > - Without reading a word you can tell that the fire came from above.
  > - The bed is the calmest place on the sheet and can be found in a second.
  > - Kari’s way out can be followed from the hall to the hollow, and it lies under the smoke.
  > - All twelve numbers are there, in places where the action makes sense.
  > - The inset coast is recognisably the south of Iceland, drawn from coordinates.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/burnt-njal.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/burnt-njal.json`, create `.scratch/burnt-njal/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `njal-burning` | `elevation` | `orig` | **P1 (thin)** | `344,901 B` | `203,295 B` | `292,050 B` | `0.967` | 0 | 1 deficit(s): stops: 25 < 30 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `njal-burning` — The Burning at Bergthorsknoll (P1, `elevation`)

- **Directory:** `data/njal-burning/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** A hundred and twenty men gather to swear an oath. Ingialld stays away when Flosi and his men burn Njal’s house with his sons inside it. The sheet shows the whole night at once, and the numbers give the order. The saga says who stood where. The plan of the house is a guess from what they do in it. The colours and clothe…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `344,901 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `936` | `>= 350` | ok | PASS |
| `routes` | `6` | `>= 6` | ok | PASS |
| `stops` | `25` | `>= 30` | **+5 needed** | **FAIL** |
| `passages` | `16` | `>= 15` | ok | PASS |
| `sources` | `12` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 25 < 30`

**Current Content Inventory:** places/settlements: 16 (4 major) · estimates: 0 · regions: 5 · titles: 27 · details: 8 · structures: 936, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Story of Burnt Njal | 6 | 25 | 25 | 12 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `njal-burning` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `njal-burning`:**
1. **Expand grounded stops (+5 minimum, from 25 to >=30)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Protect hard `p25` byte floor**: currently `344,901 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/burnt-njal patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/legends.json`, `data/plates/legends.json`, `docs/readings/legends.md`, and every existing file in `data/njal-burning/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/burnt-njal/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/njal-burning/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/burnt-njal.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/njal-burning.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: njal-burning (elevation)
/usr/bin/python3 tools/preview.py --spec data/njal-burning/map.json --out .scratch/njal-burning/full
/usr/bin/python3 tools/preview.py --spec data/njal-burning/map.json --crop 0,0,700,480 --out .scratch/njal-burning/nw
/usr/bin/python3 tools/preview.py --spec data/njal-burning/map.json --crop 700,0,700,480 --out .scratch/njal-burning/ne
/usr/bin/python3 tools/preview.py --spec data/njal-burning/map.json --crop 0,480,700,480 --out .scratch/njal-burning/sw
/usr/bin/python3 tools/preview.py --spec data/njal-burning/map.json --crop 700,480,700,480 --out .scratch/njal-burning/se
/usr/bin/python3 tools/preview.py njal-burning --reader --out .scratch/njal-burning/reader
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
}' njal-burning

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/njal-burning/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/njal-burning/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/njal-burning.test.js

# 8. Validate patches/burnt-njal.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/burnt-njal.json","utf8"));
if(p.group!=="burnt-njal")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/burnt-njal.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/legends.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `njal-burning` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/burnt-njal/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/burnt-njal.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/burnt-njal.json` (NEVER `tools/kit/write.js` or shared register files).
