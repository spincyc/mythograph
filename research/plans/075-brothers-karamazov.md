# Plan 075: The Brothers Karamazov (`brothers-karamazov`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `075 / 146` |
| **Source Group** | `brothers-karamazov` (The Brothers Karamazov) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.887`) |
| **Subject / Category** | `europe` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/europe.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/brothers-karamazov.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/europe.md#brothers-karamazov`](../../docs/briefs/europe.md#brothers-karamazov) |
| **Readings Guide** | `docs/readings/europe.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/brothers-karamazov.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/brothers-karamazov/` | **P1 (thin)** | `book-01.json` (15.2 KiB), `geography.json` (264.6 KiB), `map.json` (0.4 KiB), `passages.json` (4.3 KiB), `places.json` (5.4 KiB) | `296,859 B` |

- **Group Focused Test(s):** `tests/brothers-karamazov.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/brothers-karamazov.json` (write `{"group":"brothers-karamazov"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/europe.json`, `data/works/europe.json`, `docs/readings/europe.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/brothers-karamazov.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`brothers-karamazov`** (`elevation`): preserve sheet ID `brothers-karamazov`, book title(s) [“The Brothers Karamazov”], and every valid existing ID (26 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `europe`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-brothers-karamazov` | The Brothers Karamazov | Fyodor Dostoevsky | Constance Garnett translation · Project Gutenberg 28054 | `direct` | `brothers-karamazov` / The Brothers Karamazov | 46 / 46 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-brothers-karamazov` — *The Brothers Karamazov*
- **Research question:** Did Grigory see Dmitri run through the house door?
- **Current opening:** In VIII.4 Grigory notices the open gate and window. Searchers find the house door open later. Already in IX.6 the prosecutor relays Grigory’s claim about the door but concedes he never saw Dmitri cross it.
- **Stated reading limit:** The later search can establish only the state of the door after the pursuit. No eyewitness places Dmitri in the doorway.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 28054 · Garnett translation · Book VIII, chapter 4, In the Dark (<https://www.gutenberg.org/cache/epub/28054/pg28054-images.html#chap49>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **12 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/brothers-karamazov.json` | 57.3 KiB | JSON keys: title, targets[1], summary, confidence, sources[2], citations[2], scope, conventions{4}, readingIndex{2}, gazetteer[26] |
| `research/expansion-v2/brothers-karamazov.md` | 14.0 KiB | The Brothers Karamazov · Three openings in the garden · A town named by news · The omission at the window · Reading keys and limits · Proposed plates · Which opening did he see? · When was the pledge? · Did the notes come from the envelope? |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/unification-v2/trials.json` | 30.0 KiB | JSON keys: id, ordinal, domain, title, summary, question, methodNote, confidence, citations[10], entries[13] |
| `research/unification-v2/trials.md` | 9.7 KiB | Trials, Inquisitions & Confessions · Who can decide the case? · Keep both witnesses on the page · Put the decision on the correct side of the statement · Reading and verification · Evidence limits · Destination register |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/europe.md#brothers-karamazov`](../../docs/briefs/europe.md#brothers-karamazov) (**The Brothers Karamazov**).
- **Brief header:** **Works** `the-brothers-karamazov` · **Sheet** `brothers-karamazov` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > One autumn night, and where each of four sons is while their father is killed. The middle of the sheet is the old man’s house with its garden front taken off, and the dark garden running down from it to a high fence and an empty lane. Two tracks cross that garden. Dmitri’s goes from the fence to the lighted window and back to the fence, where the old servant falls. Smerdyakov’s goes from his bed in the lodge to the same window, through the door, and out to a hollow apple-tree. At the side Ivan sits awake in a night train and Alyosha lies on the ground under the stars. Along the bottom Dmitri’s cart gallops to the inn at Mokroe.
  > **Why this one.** Dostoevsky says it himself: it was “the very night, and perhaps the very hour” in which Alyosha fell on the earth (8.6). Every argument in the book leads to this garden, and the trial turns on one door, open or shut. The reader is told Dmitri’s track in Book 8 and the murderer’s only in Book 11, hundreds of pages later.
- **Composition note:** | Part | Box (x, y, w, h) | What fills it | | --- | --- | --- | | House, yard and garden | 330, 40, 740, 650 | Half the sheet. House at the top, garden below it as a tilted plan, fence and lane at the bottom. | | The house | 470, 70, 460, 260 | Two storeys, grey walls, iron roof. Garden door at the left end of the ground floor, the bedroom and its window next to it. | | The lodge in the yard | 340, 190, 118, 150 | One storey, opened: two beds and a partition | | The garden | 470, 330, 590, 310 |
- **Brief completion cues:**
  > - Cover the title: a lit window, a man on a fence and a hollow tree tell the book.
  > - The garden takes up half the sheet, and nothing but grass lies in its middle.
  > - Two tracks can be followed with a finger without mistaking one for the other.
  > - The door is drawn both ways.
  > - All four sons can be found, each in a different light.
  > - Choosing “Smerdyakov, as he tells it” lights up the bedroom and the apple-tree and leaves Dmitri’s road dark.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/brothers-karamazov.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/brothers-karamazov.json`, create `.scratch/brothers-karamazov/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `brothers-karamazov` | `elevation` | `orig` | **P1 (thin)** | `296,859 B` | `203,295 B` | `292,050 B` | `0.887` | 0 | 2 deficit(s): routes: 5 < 6; sources: 3 < 5 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `brothers-karamazov` — One Night in the Garden (P1, `elevation`)

- **Directory:** `data/brothers-karamazov/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.887` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** The night on which Fyodor Karamazov is killed. The solid line follows Dmitri’s footsteps in Book 8. The dashed line is Smerdyakov’s confession to Ivan two months later. The house, yard and garden follow the book. Dmitri and Alyosha meet earlier in the summer-house next door (3.3). I borrow its open lawn and border of t…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `296,859 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1255` | `>= 350` | ok | PASS |
| `routes` | `5` | `>= 6` | **+1 needed** | **FAIL** |
| `stops` | `31` | `>= 30` | ok | PASS |
| `passages` | `26` | `>= 15` | ok | PASS |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 5 < 6`
- `sources: 3 < 5`

**Current Content Inventory:** places/settlements: 26 (10 major) · estimates: 0 · regions: 4 · titles: 34 · details: 9 · structures: 1255, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Brothers Karamazov | 5 | 31 | 31 | 20 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `brothers-karamazov` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `brothers-karamazov`:**
1. **Expand character/campaign routes (+1 minimum, from 5 to >=6)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `296,859 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/brothers-karamazov patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/europe.json`, `data/plates/europe.json`, `docs/readings/europe.md`, and every existing file in `data/brothers-karamazov/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/brothers-karamazov/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/brothers-karamazov/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/brothers-karamazov.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/brothers-karamazov.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: brothers-karamazov (elevation)
/usr/bin/python3 tools/preview.py --spec data/brothers-karamazov/map.json --out .scratch/brothers-karamazov/full
/usr/bin/python3 tools/preview.py --spec data/brothers-karamazov/map.json --crop 0,0,700,480 --out .scratch/brothers-karamazov/nw
/usr/bin/python3 tools/preview.py --spec data/brothers-karamazov/map.json --crop 700,0,700,480 --out .scratch/brothers-karamazov/ne
/usr/bin/python3 tools/preview.py --spec data/brothers-karamazov/map.json --crop 0,480,700,480 --out .scratch/brothers-karamazov/sw
/usr/bin/python3 tools/preview.py --spec data/brothers-karamazov/map.json --crop 700,480,700,480 --out .scratch/brothers-karamazov/se
/usr/bin/python3 tools/preview.py brothers-karamazov --reader --out .scratch/brothers-karamazov/reader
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
}' brothers-karamazov

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/brothers-karamazov/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/brothers-karamazov/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/brothers-karamazov.test.js

# 8. Validate patches/brothers-karamazov.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/brothers-karamazov.json","utf8"));
if(p.group!=="brothers-karamazov")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/brothers-karamazov.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/europe.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `brothers-karamazov` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/brothers-karamazov/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/brothers-karamazov.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/brothers-karamazov.json` (NEVER `tools/kit/write.js` or shared register files).
