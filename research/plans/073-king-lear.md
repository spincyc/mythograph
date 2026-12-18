# Plan 073: King Lear (`king-lear`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `073 / 146` |
| **Source Group** | `king-lear` (King Lear) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.880`) |
| **Subject / Category** | `stage` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stage.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/lear.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stage.md#king-lear`](../../docs/briefs/stage.md#king-lear) |
| **Readings Guide** | `docs/readings/stage.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/king-lear.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/lear/` | **P1 (thin)** | `book-01.json` (4.7 KiB), `book-02.json` (1.7 KiB), `book-03.json` (5.4 KiB), `book-04.json` (4.9 KiB), `book-05.json` (3.6 KiB), `geography.json` (294.1 KiB), `map.json` (0.4 KiB), `passages.json` (2.7 KiB), `places.json` (5.2 KiB) | `330,309 B` |

- **Group Focused Test(s):** `tests/lear.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/king-lear.json` (write `{"group":"king-lear"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stage.json`, `data/works/stage.json`, `docs/readings/stage.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/king-lear.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`lear`** (`elevation`): preserve sheet ID `lear`, book title(s) [“Act 1”, “Act 2”, “Act 3”, “Act 4”, “Act 5”], and every valid existing ID (4 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stage`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `king-lear` | King Lear | William Shakespeare | Folger reading text · Internet Shakespeare Editions, 1608 Quarto and 1623 Folio | `direct` | `lear` | 47 / 47 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `king-lear` — *King Lear*
- **Research question:** How does Edgar conjure a cliff for his father, and who gets the last word?
- **Current opening:** Gloucester feels level ground in 4.6. Edgar invents the drop and explains his purpose in an aside. The Folio gives Edgar the play’s closing lines. In the Quarto the last speaker is called Duke.
- **Stated reading limit:** Edgar’s words supply the drop. The five checked comparisons between texts establish neither a real descent nor a settled succession.
- **`work.field` (clean):** `Encounters and relationships` — Folger Shakespeare Library · King Lear 4.4.1–16, reading text (<https://www.folger.edu/explore/shakespeares-works/king-lear/read/4/4/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **8 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v3/king-lear.json` | 48.5 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[4], reading[26], events[47], cast[15], relations[15] |
| `research/expansion-v3/king-lear.md` | 4.7 KiB | King Lear · A kingdom on paper · Three line systems · Five places to change witness · Build the collection · Evidence limits |
| `research/unification-v2/chroniclers.json` | 35.5 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[7], citations[7] |
| `research/unification-v2/chroniclers.md` | 17.7 KiB | Unreliable Chroniclers & Forged Archives · Atlas 22 · Reading, Witnesses & Architecture · Ask whose name makes a document work · Open the prison file twice · Count independent witnesses before counting copies · End with three acts of record keeping · The evidence and the inference · Destinations |
| `research/unification-v2/omens.json` | 36.3 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[10], citations[11] |
| `research/unification-v2/omens.md` | 15.2 KiB | Eclipses, Storms & Omens · What did anyone perceive, and who supplied the meaning? · Which skies qualify? · What could someone check? · Where does the inference enter? · Evidence register · Reading controls · Acceptance tests |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stage.md#king-lear`](../../docs/briefs/stage.md#king-lear) (**King Lear**).
- **Brief header:** **Works** `king-lear` · **Sheet** `lear` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > One long landscape, cut open, read from left to right. Lear starts in the tallest building on the sheet, his throne room, with the map of the kingdom on a table. Each house he goes to after that is lower and smaller than the one before, and each door shuts behind him: his daughter’s hall, Gloucester’s little castle, a hovel in the storm, a farmhouse. At Dover there is no roof at all, only a field of corn and the edge of a chalk cliff. Under the road runs a count of his followers, from a hundred knights to none.
  > **Why this one.** The play turns on what Lear gives away and what is taken from him in return: land, knights, roof, clothes, sight for Gloucester. The falling roofline shows it before a word is read. A map cannot carry it, because the play places nothing except Dover. Five seconds with the sheet should show a king walking downhill from a palace into the rain.
- **Composition note:** Ground line at y = 660 from the left edge to x = 1224. There the chalk ends in a cliff that drops to a beach at y = 900. Above the ground, five scenes stand side by side with no frames between them, joined by one road.
- **Brief completion cues:**
  > - Cover the title: the throne with the map and the bareheaded king in the rain name the play.
  > - The roofs step down from left to right, and the field at Dover has none.
  > - Gold appears on Lear and the coronet only, and he can be found in every scene by it.
  > - The count under the road reads 100, 50, 25, 10, 5, 1, none, then three, then 36, then a hundred soldiers.
  > - Gloucester kneels on flat grass with a clear gap before the edge, and Edgar’s view is drawn in pale line.
  > - Choosing “Gloucester” lights his castle, the cliff place and the tree, and not the court.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/king-lear.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/king-lear.json`, create `.scratch/king-lear/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `lear` | `elevation` | `orig` | **P1 (thin)** | `330,309 B` | `203,295 B` | `292,050 B` | `0.880` | 0 | 2 deficit(s): sources: 2 < 5; distinct stops: 16 < 30 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `lear` — Shut Up Your Doors (P1, `elevation`)

- **Directory:** `data/lear/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.880` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Lear gives away his kingdom and keeps a hundred knights. Then he goes from house to house, each lower than the last, until he has no roof. Below the road are his followers as the play counts them. The play gives us the map, the straw and the chair. The rooms, poses, clothes and boundaries are imagined. The play never s…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `330,309 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `994` | `>= 350` | ok | PASS |
| `routes` | `21` | `>= 6` | ok | PASS |
| `stops` | `30` | `>= 30` | ok | PASS |
| `passages` | `20` | `>= 15` | ok | PASS |
| `sources` | `2` | `>= 5` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 5`
- `distinct stops: 16 < 30`

**Current Content Inventory:** places/settlements: 4 (3 major) · estimates: 11 · regions: 6 · titles: 45 · details: 24 · structures: 994, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Act 1 | 5 | 7 | 7 | 6 | Populated (verify full-arc & ending) |
| `book-02.json` | Act 2 | 2 | 2 | 2 | 2 | Populated (verify full-arc & ending) |
| `book-03.json` | Act 3 | 4 | 9 | 9 | 8 | Populated (verify full-arc & ending) |
| `book-04.json` | Act 4 | 5 | 7 | 7 | 6 | Populated (verify full-arc & ending) |
| `book-05.json` | Act 5 | 5 | 5 | 5 | 3 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `lear` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 3 of 5 in “Act 1”: Gloucester, Edgar, Cordelia ; 2 of 2 in “Act 2”: Lear, Kent ; 1 of 4 in “Act 3”: Gloucester *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `lear` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `lear`:**
1. **Expand primary bibliography (+3 minimum, from 2 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Resolve `tools/depth.js` integrity failure (`distinct stops: 16 < 30`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
3. **Protect hard `p25` byte floor**: currently `330,309 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
4. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/king-lear patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stage.json`, `data/plates/stage.json`, `docs/readings/stage.md`, and every existing file in `data/lear/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/king-lear/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/lear/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/king-lear.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/lear.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: lear (elevation)
/usr/bin/python3 tools/preview.py --spec data/lear/map.json --out .scratch/lear/full
/usr/bin/python3 tools/preview.py --spec data/lear/map.json --crop 0,0,700,480 --out .scratch/lear/nw
/usr/bin/python3 tools/preview.py --spec data/lear/map.json --crop 700,0,700,480 --out .scratch/lear/ne
/usr/bin/python3 tools/preview.py --spec data/lear/map.json --crop 0,480,700,480 --out .scratch/lear/sw
/usr/bin/python3 tools/preview.py --spec data/lear/map.json --crop 700,480,700,480 --out .scratch/lear/se
/usr/bin/python3 tools/preview.py lear --reader --out .scratch/lear/reader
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
}' lear

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/lear/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/lear/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/lear.test.js

# 8. Validate patches/king-lear.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/king-lear.json","utf8"));
if(p.group!=="king-lear")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/king-lear.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stage.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `lear` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/king-lear/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/king-lear.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/king-lear.json` (NEVER `tools/kit/write.js` or shared register files).
