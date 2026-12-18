# Plan 072: Hamlet (`hamlet`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `072 / 146` |
| **Source Group** | `hamlet` (Hamlet) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.880`) |
| **Subject / Category** | `stage` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stage.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/elsinore.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stage.md#hamlet`](../../docs/briefs/stage.md#hamlet) |
| **Readings Guide** | `docs/readings/stage.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/hamlet.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/elsinore/` | **P1 (thin)** | `book-01.json` (4.2 KiB), `book-02.json` (2.2 KiB), `book-03.json` (5.3 KiB), `book-04.json` (3.7 KiB), `book-05.json` (4.6 KiB), `geography.json` (262.8 KiB), `map.json` (0.4 KiB), `passages.json` (3.9 KiB), `places.json` (2.4 KiB) | `296,502 B` |

- **Group Focused Test(s):** `tests/elsinore.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/hamlet.json` (write `{"group":"hamlet"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stage.json`, `data/works/stage.json`, `docs/readings/stage.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/hamlet.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`elsinore`** (`elevation`): preserve sheet ID `elsinore`, book title(s) [“Act 1”, “Act 2”, “Act 3”, “Act 4”, “Act 5”], and every valid existing ID (0 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stage`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `hamlet` | Hamlet | William Shakespeare | Folger Shakespeare Library · Reading text | `direct` | `elsinore` | 38 / 38 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `hamlet` — *Hamlet*
- **Research question:** Why does Claudius call for light only after the second poisoning?
- **Current opening:** The mime passes without interruption. Before the repeat, Hamlet names Lucianus as the king’s nephew. Claudius might recognize his crime or sense a threat from his own nephew.
- **Stated reading limit:** Claudius could recognize his deed or feel threatened by his nephew. His confession leaves the method and the Ghost’s identity open.
- **`work.field` (clean):** `Encounters and relationships` — Folger Shakespeare Library · Hamlet 4.3.19–35, reading text and Second Quarto brackets (<https://www.folger.edu/explore/shakespeares-works/hamlet/read/4/3/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **22 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/blueprints/hamlet.json` | 67.7 KiB | JSON keys: id, title, summary, starter, baseline, confidence, edition, citations[1], evidence{4}, sheets[4] |
| `research/blueprints/hamlet.md` | 5.5 KiB | Hamlet · A murder in three accounts · How to read the sheets · A claim to test · Compilation and checks |
| `research/diagrams-v3/blocking.json` | 48.5 KiB | JSON keys: title, grammar, number, summary, confidence, targets[3], baseline, citations[6], schema{5}, datasets[3] |
| `research/diagrams-v3/blocking.md` | 6.7 KiB | 19 · Blocking · Read the three experiments · Compile each snapshot · Layout and controls |
| `research/diagrams-v3/stemma.json` | 32.6 KiB | JSON keys: title, grammar, summary, confidence, targets[3], citations[11], schema{5}, datasets[3], palette[4], selfCheck |
| `research/diagrams-v3/stemma.md` | 5.4 KiB | Stemma and parallel readings · 16 · Read across first, then down · Layout and interaction · Evidence limits |
| `research/expansion/hamlet.json` | 43.5 KiB | JSON keys: title, targets[1], summary, confidence, sources[2], citations[2], scope, editionNote{3}, conventions{5}, gazetteer[23] |
| `research/expansion/hamlet.md` | 2.9 KiB | Hamlet · Who can know what happened? · How to read the evidence · Encoding the starter · Limits and sources |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/unification-v2/chroniclers.json` | 35.5 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[7], citations[7] |
| `research/unification-v2/chroniclers.md` | 17.7 KiB | Unreliable Chroniclers & Forged Archives · Atlas 22 · Reading, Witnesses & Architecture · Ask whose name makes a document work · Open the prison file twice · Count independent witnesses before counting copies · End with three acts of record keeping · The evidence and the inference · Destinations |
| `research/unification-v2/feasts.json` | 24.7 KiB | JSON keys: id, ordinal, domain, title, question, methodNote, entries[12], citations[12], targets[10], summary |
| `research/unification-v2/feasts.md` | 9.8 KiB | Feasts, Banquets & Poisoned Cups · Who can explain what the guests see, and whose word can change the meaning of a public meal? · Witness table · Interaction and checks · Evidence limits · Destination register |
| `research/unification-v2/underworlds.json` | 26.4 KiB | JSON keys: id, ordinal, domain, title, question, summary, methodNote, confidence, citations[10], entries[12] |
| `research/unification-v2/underworlds.md` | 8.7 KiB | Underworlds & Katabases · Who moves when the dead answer? · The return test · Projection and evidence · Evidence limits · Destination register |

**Additional linked research files (4, grouped by directory):**
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `legacy-expansion-oracles.json`, `legacy-expansion-oracles.md`

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stage.md#hamlet`](../../docs/briefs/stage.md#hamlet) (**Hamlet**).
- **Brief header:** **Works** `hamlet` · **Sheet** `elsinore` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Elsinore, cut open on its rock above the sea. Sixteen rooms and places, and in almost every one somebody is hidden from somebody else. The hidden one is always drawn in solid red and everybody else in quiet colours, so the reader can go from room to room and find him. In the last room nobody hides. What is red there is the point of a sword and a cup.
  > **Why this one.** Polonius names the game himself: he and the King will watch “seeing, unseen” (3.1.36). Hamlet plays it better than they do, and the play ends when the hidden thing is poison. A floor plan or a list of deaths would show none of this.
- **Composition note:** The sea is on the left, the castle in the middle, open ground on the right. All rooms share walls 10 units thick.
- **Brief completion cues:**
  > - With the title covered, a reader names the play from the arras or the skull.
  > - There are ten red figures, one red blade and one red cup, and no other red.
  > - The great hall is the largest room, and all four of its dead can be named.
  > - Choosing “The poison” lights the orchard, the stage and the cup.
  > - Every place in the table has a note with act and scene.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/hamlet.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/hamlet.json`, create `.scratch/hamlet/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `elsinore` | `elevation` | `orig` | **P1 (thin)** | `296,502 B` | `203,295 B` | `292,050 B` | `0.880` | 0 | 2 deficit(s): sources: 2 < 5; distinct stops: 21 < 30 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `elsinore` — Seeing, Unseen (P1, `elevation`)

- **Directory:** `data/elsinore/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.880` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** The rooms are the ones the play uses. How they join is a guess. Look for the red figure in each room. Somebody there does not know about him. The little rays give the same clue in black and white. The orchard, the brook and the voyage are only told to us, so they are drawn faintly. Some rooms show more than one moment.…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `296,502 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1029` | `>= 350` | ok | PASS |
| `routes` | `18` | `>= 6` | ok | PASS |
| `stops` | `31` | `>= 30` | ok | PASS |
| `passages` | `22` | `>= 15` | ok | PASS |
| `sources` | `2` | `>= 5` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 5`
- `distinct stops: 21 < 30`

**Current Content Inventory:** places/settlements: 0 (0 major) · estimates: 18 · regions: 7 · titles: 28 · details: 0 · structures: 1029, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Act 1 | 3 | 7 | 7 | 5 | Populated (verify full-arc & ending) |
| `book-02.json` | Act 2 | 3 | 3 | 3 | 1 | Populated (verify full-arc & ending) |
| `book-03.json` | Act 3 | 4 | 9 | 9 | 4 | Populated (verify full-arc & ending) |
| `book-04.json` | Act 4 | 4 | 5 | 5 | 6 | Populated (verify full-arc & ending) |
| `book-05.json` | Act 5 | 4 | 7 | 7 | 6 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `elsinore` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 1 of 3 in “Act 1”: Polonius ; 3 of 3 in “Act 2”: Hamlet, Polonius, Ophelia ; 1 of 4 in “Act 3”: The Ghost *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `elsinore` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `elsinore`:**
1. **Expand primary bibliography (+3 minimum, from 2 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Resolve `tools/depth.js` integrity failure (`distinct stops: 21 < 30`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
3. **Protect hard `p25` byte floor**: currently `296,502 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
4. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/hamlet patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stage.json`, `data/plates/stage.json`, `docs/readings/stage.md`, and every existing file in `data/elsinore/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/hamlet/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/elsinore/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/hamlet.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/elsinore.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: elsinore (elevation)
/usr/bin/python3 tools/preview.py --spec data/elsinore/map.json --out .scratch/elsinore/full
/usr/bin/python3 tools/preview.py --spec data/elsinore/map.json --crop 0,0,700,480 --out .scratch/elsinore/nw
/usr/bin/python3 tools/preview.py --spec data/elsinore/map.json --crop 700,0,700,480 --out .scratch/elsinore/ne
/usr/bin/python3 tools/preview.py --spec data/elsinore/map.json --crop 0,480,700,480 --out .scratch/elsinore/sw
/usr/bin/python3 tools/preview.py --spec data/elsinore/map.json --crop 700,480,700,480 --out .scratch/elsinore/se
/usr/bin/python3 tools/preview.py elsinore --reader --out .scratch/elsinore/reader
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
}' elsinore

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/elsinore/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/elsinore/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/elsinore.test.js

# 8. Validate patches/hamlet.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/hamlet.json","utf8"));
if(p.group!=="hamlet")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/hamlet.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stage.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `elsinore` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/hamlet/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/hamlet.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/hamlet.json` (NEVER `tools/kit/write.js` or shared register files).
