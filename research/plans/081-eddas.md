# Plan 081: Poetic and Prose Eddas (`eddas`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `081 / 146` |
| **Source Group** | `eddas` (Poetic and Prose Eddas) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.920`) |
| **Subject / Category** | `legends` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**1 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/legends.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/yggdrasil.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/legends.md#eddas`](../../docs/briefs/legends.md#eddas) |
| **Readings Guide** | `docs/readings/legends.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/eddas.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/yggdrasil/` | **P1 (thin)** | `book-01.json` (13.9 KiB), `book-02.json` (10.3 KiB), `geography.json` (262.1 KiB), `map.json` (0.4 KiB), `passages.json` (9.3 KiB), `places.json` (3.6 KiB) | `306,735 B` |
| `data/eddas-kin/` | PASS (protect) | `book-01.json` (0.3 KiB), `book-02.json` (0.3 KiB), `geography.json` (30.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `32,239 B` |

- **Group Focused Test(s):** `tests/yggdrasil.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/eddas.json` (write `{"group":"eddas"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/legends.json`, `data/works/legends.json`, `docs/readings/legends.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/eddas.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`yggdrasil`** (`elevation`): preserve sheet ID `yggdrasil`, book title(s) [“Poetic Edda”, “Prose Edda”], and every valid existing ID (0 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`eddas-kin`** (`diagram:board`): preserve sheet ID `eddas-kin`, book title(s) [“Poetic Edda”, “Prose Edda”], and every valid existing ID (63 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `legends`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `poetic-edda` | Poetic Edda | Anonymous Norse poets | Benjamin Thorpe · English selections · Project Gutenberg 14726 | `direct` | `yggdrasil` / Poetic Edda | 23 / 23 | clean |
| 2 | `prose-edda` | Prose Edda | Snorri Sturluson | I. A. Blackwell · English selections · Project Gutenberg 14726 | `direct` | `yggdrasil` / Prose Edda | 40 / 40 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `poetic-edda` — *Poetic Edda*
- **Research question:** Can three speakers agree on nine worlds without sharing a map?
- **Current opening:** In Thorpe’s selection the seer remembers nine worlds, while Vafthrudnir and Alvis claim to have travelled through nine. Vafthrudnir names Niflhel. None of the three lists all nine.
- **Stated reading limit:** No speaker lists all nine. Substituting Niflheim for the giant’s Niflhel would erase a difference between the poem and a proposed map.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Thorpe translation · The Lay of Grimnir, stanzas 31–35 (<https://www.gutenberg.org/files/14726/14726-h/14726-h.htm>)

#### `prose-edda` — *Prose Edda*
- **Research question:** Does Gylfi ever see the plain where the gods will meet again?
- **Current opening:** In Blackwell’s §67 Har foretells a gathering on Ida where Asgard stood. When the hall vanishes, Gylfi sees an unnamed plain. The resemblance invites a comparison the text leaves unresolved.
- **Stated reading limit:** Gylfi hears of Ida in a forecast. Nothing identifies the plain before him or places him among the survivors.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 14726 · Blackwell’s Prose Edda §§2, 17 and 67 · primary translation (<https://www.gutenberg.org/files/14726/14726-h/14726-h.htm>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **10 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/eddas.json` | 79.4 KiB | JSON keys: title, targets[1], summary, confidence, scope, sources[3], citations[3], conventions, readingIndex[83], gazetteer[26] |
| `research/expansion-v2/eddas.md` | 17.7 KiB | Poetic and Prose Eddas · Nine worlds, three roots and several endings · Reading the witnesses · Comparisons to preserve · Plates to test · What are we counting to nine? · cosmology · One god across two communities · epistemic · How Ragnarök is told · performance-score · Passage ledger |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/unification-deep/atlases-time.json` | 124.7 KiB | JSON keys: title, targets[36], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[58] |
| `research/unification-deep/atlases-time.md` | 28.2 KiB | Time in transit · Feedback, deep time, delay, voyages and missing days · Bootstrap and predestination loops · Deep time and dying earths · Relativistic flight and light-lag · Maritime and riverine odysseys · Calendars, ephemerides and missing days |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/legends.md#eddas`](../../docs/briefs/legends.md#eddas) (**Poetic Edda and Prose Edda**).
- **Brief header:** **Works** `poetic-edda` `prose-edda` · **Sheet** `yggdrasil` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > One ash tree, higher than heaven, with its roots in three places. The land is cut open so that we see under it. The tree is being eaten. A hart bites the top, the side of the trunk rots, and a dragon gnaws a root. Three women carry water to it every day.
  > **Why this one.** Everyone knows the tree as a chart of nine worlds in circles. The books hold no such chart. No poem lists nine worlds and Snorri does not either. What they give is better: animals, wells, rivers, halls and roads, each tied to a branch or a root. This sheet draws only what they tie. Where the two books disagree about a root, the reader can switch from one to the other.
- **Composition note:** The tree stands in the middle and is the only green thing on the sheet. One band of land and sea crosses it at two thirds of the height.
- **Brief completion cues:**
  > - The tree fills the height of the sheet, and the eye reads three roots going to three different lights.
  > - The damage to the tree is visible at top, side and foot.
  > - Choosing a book changes what is lit at the left and right roots.
  > - The line of water from the hart’s horns to the kettle can be followed without a break.
  > - No number nine and no list of worlds appears on the drawing.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/eddas.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/eddas.json`, create `.scratch/eddas/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**1 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `yggdrasil` | `elevation` | `orig` | **P1 (thin)** | `306,735 B` | `203,295 B` | `292,050 B` | `0.920` | 0 | 1 deficit(s): sources: 3 < 5 |
| `eddas-kin` | `diagram:board` | `orig` | PASS | `32,239 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `yggdrasil` — The Ash Yggdrasil (P1, `elevation`)

- **Directory:** `data/yggdrasil/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.920` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Two books describe this tree. The poems are older, and Snorri explains them in prose. They agree on the animals. They do not agree on the roots. Nothing here is added from other books. Both speak of nine worlds and neither names all nine, so the sheet does not count them. Daylight under the left root stands for heaven …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `306,735 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `765` | `>= 350` | ok | PASS |
| `routes` | `9` | `>= 6` | ok | PASS |
| `stops` | `58` | `>= 30` | ok | PASS |
| `passages` | `49` | `>= 15` | ok | PASS |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 5`

**Current Content Inventory:** places/settlements: 0 (0 major) · estimates: 35 · regions: 7 · titles: 45 · details: 0 · structures: 765, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Poetic Edda | 5 | 34 | 34 | 2 | Populated (verify full-arc & ending) |
| `book-02.json` | Prose Edda | 4 | 24 | 24 | 2 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `yggdrasil` (1 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`1`): “What the two books put in the tree” is 8 words

**Visual Quality & Composition Standard for `yggdrasil` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `yggdrasil`:**
1. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `306,735 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (1 total: Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `eddas-kin` (`diagram:board`): `32,239 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/eddas patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/legends.json`, `data/plates/legends.json`, `docs/readings/legends.md`, and every existing file in `data/yggdrasil/`, `data/eddas-kin/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/eddas/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/yggdrasil/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/eddas.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/yggdrasil.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: yggdrasil (elevation)
/usr/bin/python3 tools/preview.py --spec data/yggdrasil/map.json --out .scratch/yggdrasil/full
/usr/bin/python3 tools/preview.py --spec data/yggdrasil/map.json --crop 0,0,700,480 --out .scratch/yggdrasil/nw
/usr/bin/python3 tools/preview.py --spec data/yggdrasil/map.json --crop 700,0,700,480 --out .scratch/yggdrasil/ne
/usr/bin/python3 tools/preview.py --spec data/yggdrasil/map.json --crop 0,480,700,480 --out .scratch/yggdrasil/sw
/usr/bin/python3 tools/preview.py --spec data/yggdrasil/map.json --crop 700,480,700,480 --out .scratch/yggdrasil/se
/usr/bin/python3 tools/preview.py yggdrasil --reader --out .scratch/yggdrasil/reader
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
}' yggdrasil eddas-kin

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/yggdrasil/map.json
/usr/bin/node tools/check.js --spec data/eddas-kin/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/yggdrasil/map.json --json
/usr/bin/node tools/review.js --spec data/eddas-kin/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/yggdrasil.test.js

# 8. Validate patches/eddas.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/eddas.json","utf8"));
if(p.group!=="eddas")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/eddas.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/legends.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `yggdrasil` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `eddas-kin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Evidence & arc integrity:** `.scratch/eddas/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/eddas.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/eddas.json` (NEVER `tools/kit/write.js` or shared register files).
