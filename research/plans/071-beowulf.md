# Plan 071: Beowulf (`beowulf`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `071 / 146` |
| **Source Group** | `beowulf` (Beowulf) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.880`) |
| **Subject / Category** | `legends` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/legends.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/beowulf.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/legends.md#beowulf`](../../docs/briefs/legends.md#beowulf) |
| **Readings Guide** | `docs/readings/legends.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/beowulf.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/beowulf/` | **P1 (thin)** | `book-01.json` (18.1 KiB), `geography.json` (216.2 KiB), `map.json` (0.3 KiB), `passages.json` (5.1 KiB), `places.json` (3.8 KiB) | `249,289 B` |

- **Group Focused Test(s):** `tests/beowulf.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/beowulf.json` (write `{"group":"beowulf"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/legends.json`, `data/works/legends.json`, `docs/readings/legends.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/beowulf.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`beowulf`** (`elevation`): preserve sheet ID `beowulf`, book title(s) [“Beowulf”], and every valid existing ID (14 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `legends`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `beowulf` | Beowulf | Anonymous Old English poet | J. Lesslie Hall · English verse, 1892 · Project Gutenberg 16328 | `direct` | `beowulf` / Beowulf | 68 / 68 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `beowulf` — *Beowulf*
- **Research question:** What does Heorot hear about one queen’s son just before another queen speaks for hers?
- **Current opening:** In Hall’s XVII–XVIII Hildeburg orders her son laid with Hnæf on the pyre and mourns them both. After Finn dies the Danes take her home. Back at the feast, Wealhtheow voices her hopes for her own sons.
- **Stated reading limit:** The song leaves Hildeburg’s political intentions uncertain. The feast gives Wealhtheow no assurance of her sons’ future.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · J. Lesslie Hall translation, XXI.47–51 and XXII.40–48, verse (<https://www.gutenberg.org/files/16328/16328-h/16328-h.htm>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **14 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/beowulf.json` | 63.5 KiB | JSON keys: title, targets[1], summary, confidence, scope, sources[2], citations[2], conventions, readingIndex[43], gazetteer[19] |
| `research/expansion-v2/beowulf.md` | 14.6 KiB | Beowulf · What a hall can remember · Reading the witnesses · Comparisons to preserve · Plates to test · How far does a feud travel? · testimony-graph · Payment, reward or inheritance? · consequence-ledger · Two histories of the northern conflict · epistemic · Passage ledger |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/unification-v2/feasts.json` | 24.7 KiB | JSON keys: id, ordinal, domain, title, question, methodNote, entries[12], citations[12], targets[10], summary |
| `research/unification-v2/feasts.md` | 9.8 KiB | Feasts, Banquets & Poisoned Cups · Who can explain what the guests see, and whose word can change the meaning of a public meal? · Witness table · Interaction and checks · Evidence limits · Destination register |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/legends.md#beowulf`](../../docs/briefs/legends.md#beowulf) (**Beowulf**).
- **Brief header:** **Works** `beowulf` · **Sheet** `beowulf` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Three halls on one line of ground, cut open. Heorot stands in the air. The hall of Grendel’s mother lies under the water. The dragon’s hall lies inside a hill. A fire burns in each. In the first hall somebody breaks in on Beowulf’s friends. In the second he is the one who breaks in. In the third a thief has broken in before him, and it kills him.
  > **Why this one.** The poem is three fights, and each fight is about who enters whose hall. The poem itself calls the barrow a “hoard-hall”. One unbroken landscape shows what three framed panels would hide: the trail of blood from Heorot over the cliffs to the water, and then fifty years and a sea before the last fight.
- **Composition note:** No frames and no dividing lines. One coast runs from the left edge to the right edge, and everything hangs from it or sits in it.
- **Brief completion cues:**
  > - Three lit rooms can be seen at once from across a room, one in air, one in water, one in earth.
  > - The blood can be followed with a finger from the arm to the bed under the water.
  > - Beowulf is in all three halls, and he is old in the third.
  > - Red appears nowhere except as blood.
  > - Every row of the three tables is drawn, with a note and a section number.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/beowulf.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/beowulf.json`, create `.scratch/beowulf/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `beowulf` | `elevation` | `orig` | **P1 (thin)** | `249,289 B` | `203,295 B` | `292,050 B` | `0.880` | 0 | 1 deficit(s): sources: 2 < 5 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `beowulf` — Three Halls (P1, `elevation`)

- **Directory:** `data/beowulf/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.880` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Three fights in three halls. The first stands in Denmark, the second lies under a lake near it, and the third is inside a hill in Geatland, after fifty years of Beowulf’s reign. The poem gives the halls their fires, their doors and their treasure. It gives no plan, so the rooms and the distances are guesses. The red tr…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `249,289 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `904` | `>= 350` | ok | PASS |
| `routes` | `10` | `>= 6` | ok | PASS |
| `stops` | `43` | `>= 30` | ok | PASS |
| `passages` | `32` | `>= 15` | ok | PASS |
| `sources` | `2` | `>= 5` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 5`

**Current Content Inventory:** places/settlements: 14 (3 major) · estimates: 11 · regions: 4 · titles: 21 · details: 16 · structures: 904, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Beowulf | 10 | 43 | 43 | 2 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `beowulf` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `beowulf`:**
1. **Expand primary bibliography (+3 minimum, from 2 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `249,289 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/beowulf patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/legends.json`, `data/plates/legends.json`, `docs/readings/legends.md`, and every existing file in `data/beowulf/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/beowulf/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/beowulf/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/beowulf.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/beowulf.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: beowulf (elevation)
/usr/bin/python3 tools/preview.py --spec data/beowulf/map.json --out .scratch/beowulf/full
/usr/bin/python3 tools/preview.py --spec data/beowulf/map.json --crop 0,0,700,480 --out .scratch/beowulf/nw
/usr/bin/python3 tools/preview.py --spec data/beowulf/map.json --crop 700,0,700,480 --out .scratch/beowulf/ne
/usr/bin/python3 tools/preview.py --spec data/beowulf/map.json --crop 0,480,700,480 --out .scratch/beowulf/sw
/usr/bin/python3 tools/preview.py --spec data/beowulf/map.json --crop 700,480,700,480 --out .scratch/beowulf/se
/usr/bin/python3 tools/preview.py beowulf --reader --out .scratch/beowulf/reader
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
}' beowulf

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/beowulf/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/beowulf/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/beowulf.test.js

# 8. Validate patches/beowulf.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/beowulf.json","utf8"));
if(p.group!=="beowulf")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/beowulf.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/legends.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `beowulf` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/beowulf/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/beowulf.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/beowulf.json` (NEVER `tools/kit/write.js` or shared register files).
