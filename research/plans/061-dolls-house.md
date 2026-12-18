# Plan 061: A Doll’s House (`dolls-house`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `061 / 146` |
| **Source Group** | `dolls-house` (A Doll’s House) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.840`) |
| **Subject / Category** | `stage` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stage.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/helmer-flat.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stage.md#dolls-house`](../../docs/briefs/stage.md#dolls-house) |
| **Readings Guide** | `docs/readings/stage.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dolls-house.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/helmer-flat/` | **P1 (thin)** | `book-01.json` (8.5 KiB), `book-02.json` (10.6 KiB), `book-03.json` (12.0 KiB), `geography.json` (249.9 KiB), `map.json` (0.3 KiB), `passages.json` (4.9 KiB), `places.json` (4.4 KiB) | `297,573 B` |

- **Group Focused Test(s):** `tests/helmer-flat.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dolls-house.json` (write `{"group":"dolls-house"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stage.json`, `data/works/stage.json`, `docs/readings/stage.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dolls-house.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`helmer-flat`** (`elevation`): preserve sheet ID `helmer-flat`, book title(s) [“Act I”, “Act II”, “Act III”], and every valid existing ID (11 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stage`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `a-dolls-house` | A Doll’s House | Henrik Ibsen | R. Farquharson Sharp translation · Project Gutenberg 2542 | `direct` | `helmer-flat` | 51 / 51 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `a-dolls-house` — *A Doll’s House*
- **Research question:** How does Nora delay one letter while Helmer takes the next straight from the maid?
- **Current opening:** Mrs Linde sees Krogstad’s letter through glass. Helmer holds the key. In Sharp’s Act II the opening bars of the Tarantella stop him in an unspecified doorway before rehearsal begins.
- **Stated reading limit:** Sharp leaves the first doorway unspecified. Only the first letter needs a key and a collection from the box.
- **`work.field` (clean):** `Another question` — Project Gutenberg 2542 · Sharp translation, Act I Christmas money and Act II appeal for Krogstad (<https://www.gutenberg.org/files/2542/2542-h/2542-h.htm>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **1 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v6/dolls-house.json` | 65.2 KiB | JSON keys: id, title, summary, targets[3], baseline, confidence, source{6}, indexRule, acts[3], anchors[51] |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stage.md#dolls-house`](../../docs/briefs/stage.md#dolls-house) (**A Doll’s House**).
- **Brief header:** **Works** `a-dolls-house` · **Sheet** `helmer-flat` new · **Form** cutaway · **Order** A · **Size** M
- **Brief visual concept excerpt:**
  > The building cut open like a toy doll’s house with its front taken off. In the middle storey is the one room of the play, drawn exactly as Ibsen’s stage direction lays it out: two doors in the back wall, one in each side wall, the piano, the stove, the stripped Christmas tree. Around it, the rooms the doors lead to: Helmer’s study, the nursery, the hall with its glass-fronted letter-box. Upstairs the neighbours’ fancy-dress ball. Downstairs the street door. In each doorway stand the people who come through it. In the middle of the room Nora, in everyday dress with a shawl, walks toward the hall.
  > **Why this one.** The play never leaves this room, and everything that matters arrives through a door or a slot: visitors, a letter, two visiting cards with black crosses, a bond. A doll’s house with its front off is the play’s own image, and the letter-box, with a letter showing through its glass, is the trap.
- **Composition note:** Three storeys under a roof. The middle storey takes most of the sheet. The room is a stage box seen from the stalls: draw the back wall flat and the side walls and floor as trapezoids, as below.
- **Brief completion cues:**
  > - Cover the title: the stripped tree, the stove and the letter showing through the glass of the letter-box name the play.
  > - The room’s furniture stands where Ibsen’s direction puts it, and its four doors are labelled with where they lead.
  > - Red appears only on the letter, the bond and their line.
  > - The street door at bottom right is shut and carries the last stage direction.
  > - Choosing “Act II” lights the letter-box, the back stairs and the piano.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/dolls-house.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dolls-house.json`, create `.scratch/dolls-house/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `helmer-flat` | `elevation` | `orig` | **P1 (thin)** | `297,573 B` | `203,295 B` | `292,050 B` | `0.840` | 0 | 1 deficit(s): sources: 1 < 5 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `helmer-flat` — The Helmers’ Flat (P1, `elevation`)

- **Directory:** `data/helmer-flat/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.840` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Every scene of the play happens in one room, laid out here as Ibsen’s stage direction describes it. The rooms beyond its doors, the flat upstairs and the street door are named or suggested in the play but never seen, so their shape is a guess. Red marks Krogstad’s letter and the bond it threatens to expose. The little …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `297,573 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1169` | `>= 350` | ok | PASS |
| `routes` | `19` | `>= 6` | ok | PASS |
| `stops` | `75` | `>= 30` | ok | PASS |
| `passages` | `29` | `>= 15` | ok | PASS |
| `sources` | `1` | `>= 5` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 5`

**Current Content Inventory:** places/settlements: 11 (6 major) · estimates: 4 · regions: 6 · titles: 36 · details: 12 · structures: 1169, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Act I | 6 | 20 | 20 | 1 | Populated (verify full-arc & ending) |
| `book-02.json` | Act II | 6 | 26 | 26 | 1 | Populated (verify full-arc & ending) |
| `book-03.json` | Act III | 7 | 29 | 29 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `helmer-flat` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `helmer-flat`:**
1. **Expand primary bibliography (+4 minimum, from 1 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `297,573 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dolls-house patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stage.json`, `data/plates/stage.json`, `docs/readings/stage.md`, and every existing file in `data/helmer-flat/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dolls-house/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/helmer-flat/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/dolls-house.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/helmer-flat.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: helmer-flat (elevation)
/usr/bin/python3 tools/preview.py --spec data/helmer-flat/map.json --out .scratch/helmer-flat/full
/usr/bin/python3 tools/preview.py --spec data/helmer-flat/map.json --crop 0,0,700,480 --out .scratch/helmer-flat/nw
/usr/bin/python3 tools/preview.py --spec data/helmer-flat/map.json --crop 700,0,700,480 --out .scratch/helmer-flat/ne
/usr/bin/python3 tools/preview.py --spec data/helmer-flat/map.json --crop 0,480,700,480 --out .scratch/helmer-flat/sw
/usr/bin/python3 tools/preview.py --spec data/helmer-flat/map.json --crop 700,480,700,480 --out .scratch/helmer-flat/se
/usr/bin/python3 tools/preview.py helmer-flat --reader --out .scratch/helmer-flat/reader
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
}' helmer-flat

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/helmer-flat/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/helmer-flat/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/helmer-flat.test.js

# 8. Validate patches/dolls-house.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dolls-house.json","utf8"));
if(p.group!=="dolls-house")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dolls-house.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stage.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `helmer-flat` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/dolls-house/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dolls-house.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dolls-house.json` (NEVER `tools/kit/write.js` or shared register files).
