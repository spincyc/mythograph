# Plan 077: Franz Kafka, The Trial and The Castle (`kafka`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `077 / 146` |
| **Source Group** | `kafka` (Franz Kafka, The Trial and The Castle) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.895`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**1 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/trial-attics.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#kafka`](../../docs/briefs/media.md#kafka) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/kafka.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/trial-attics/` | PASS (protect) | `book-01.json` (15.0 KiB), `geography.json` (231.8 KiB), `map.json` (0.3 KiB), `passages.json` (2.4 KiB), `places.json` (4.4 KiB) | `260,109 B` |
| `data/castle-village/` | **P1 (thin)** | `book-01.json` (12.1 KiB), `geography.json` (209.0 KiB), `land.json` (1.4 KiB), `map.json` (0.4 KiB), `passages.json` (2.1 KiB), `places.json` (2.9 KiB) | `233,286 B` |

- **Group Focused Test(s):** `tests/trial-attics.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/kafka.json` (write `{"group":"kafka"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/kafka.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`trial-attics`** (`elevation`): preserve sheet ID `trial-attics`, book title(s) [“The Trial”], and every valid existing ID (14 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`castle-village`** (`land`): preserve sheet ID `castle-village`, book title(s) [“The Castle”], and every valid existing ID (12 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-trial` | The Trial | Franz Kafka | Der Prozess · Max Brod’s 1925 German edition | `direct` | `trial-attics` / The Trial | 19 / 19 | clean |
| 2 | `the-castle` | The Castle | Franz Kafka | Das Schloß · Max Brod’s 1926 German edition | `direct` | `castle-village` / The Castle | 25 / 25 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-trial` — *The Trial*
- **Research question:** What separates Josef’s exit from the countryman’s open gate?
- **Current opening:** Josef K. draws back, then climbs over Titorelli’s bed into court offices on pages 287–288. In the cathedral parable the countryman pleads and bribes but never tests passage. The gate’s openness cannot settle whether he could enter.
- **Stated reading limit:** The open gate leaves the possibility of entry untested. The printed ending also leaves Josef’s formal verdict unstated.
- **`work.field` (clean):** `Encounters and relationships` — German Wikisource · Der Prozess (1925), chapter 9, page 377 · primary text (<https://de.wikisource.org/wiki/Der_Prozess/9._Kapitel>)

#### `the-castle` — *The Castle*
- **Research question:** Why does a letter praise K. for surveying he says he isn’t doing?
- **Current opening:** Schwarzer denounces K. after one call. K. infers appointment from the next. The village head later vouches for the hum but doubts anyone can reliably reach the responsible office.
- **Stated reading limit:** This printing stops at a closing door on page 491. Neither employment nor completed surveying has been confirmed.
- **`work.field` (clean):** `Encounters and relationships` — German Wikisource · Das Schloß, 1926, chapter 1, pages 13–14 · primary text (<https://de.wikisource.org/wiki/Das_Schlo%C3%9F/Das_erste_Kapitel>)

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
| `research/expansion-v3/kafka.json` | 60.9 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[31], reading[28], events[44], places[22], cast[25] |
| `research/expansion-v3/kafka.md` | 4.7 KiB | Kafka · The Trial and The Castle · Two editions, two unfinished works · What the maps can show · Evidence limits |
| `research/studies-v2/impossible.json` | 34.6 KiB | JSON keys: id, title, summary, confidence, targets[7], citations[10], rows[26], sections[7], plates[4], integration{8} |
| `research/studies-v2/impossible.md` | 8.2 KiB | Impossible Architecture & Vertical Worlds · Begin with a failed arrival · What the eye acquires · The artist stays below · A counted room can still be inaccessible · The observer loses the view · When the ruler changes hands · Repeat the question at the threshold |
| `research/unification-v2/law.json` | 29.1 KiB | JSON keys: id, ordinal, title, domain, targets[9], citations[9], entries[12], summary, question, methodNote |
| `research/unification-v2/law.md` | 10.0 KiB | Labyrinths of Law & Bureaucracy · Atlas 23 · Power & Institutions · Read in four passes · What each authority does · Projection and acceptance · Evidence limits · Destination register |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#kafka`](../../docs/briefs/media.md#kafka) (**Kafka**).
- **Brief header:** **Works** `the-trial` · **Sheet** `trial-attics` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > One long street of tall grey houses, cut open from the cellar to the roof, with K.’s year inside. On the far left is a tenement in a poor suburb, where a courtroom fills a flat on the fifth floor. On the far right is a tenement in the opposite suburb, where a painter lives in a wooden box under the roof. Between them are the respectable rooms: the boarding house, the bank, the lawyer’s flat, the cathedral. Above every roof runs one continuous band of low, airless rooms: the court offices. The painter says it plainly: “Gerichtskanzleien sind doch fast auf jedem Dachboden” (there are court offices in almost every attic). At the right-hand end the street stops at the fields, and there is a small quarry in the moonlight.
  > **Why this one.** The court has no building of its own. It lives in attics and lumber rooms, and it turns up in the bedrooms, the bank and the church. A cutaway shows all of that at once: the ordinary rooms below, and the court over everyone’s head.
- **Composition note:** Person 24 units tall. Storeys 72 units high. Left to right is not a map. The book puts the court offices and the painter in two suburbs “vollständig entgegengesetzt” (entirely opposite), so they go at the two ends, with the city between.
- **Brief completion cues:**
  > - With the labels covered, a reader can follow the gold band from the tenement on the left to the painter’s bed on the right.
  > - Every person stands 24 units tall and every storey is 72 units high.
  > - Gold appears in every building by chapter 10.
  > - The courtroom gallery is visibly too low to stand up in.
  > - The window over the quarry is open and lit by the moon, and the figure in it is too small to identify.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/kafka.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/kafka.json`, create `.scratch/kafka/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~18 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**1 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `trial-attics` | `elevation` | `orig` | PASS | `260,109 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | Protect from regression |
| `castle-village` | `land` | `orig` | **P1 (thin)** | `233,286 B` | `74,602 B` | `135,825 B` | `0.895` | 0 | 3 deficit(s): stops: 26 < 40; passages: 16 < 18; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `castle-village` — The Village (P1, `land`)

- **Directory:** `data/castle-village/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.895` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The castle of Count Westwest. The book gives no measured distances or compass bearings for this walk, so every position is a guess. The wooden bridge leads from the highway. The school stands behind the church, and the Herrenhof is close to Barnabas’s house. The street comes near the hill and turns aside. The lighted v…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `233,286 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `9` | `>= 8` | ok | PASS |
| `stops` | `26` | `>= 40` | **+14 needed** | **FAIL** |
| `passages` | `16` | `>= 18` | **+2 needed** | **FAIL** |
| `sources` | `12` | `>= 5` | ok | PASS |
| `relief` | `5` | `>= 6` | **+1 needed** | **FAIL** |
| `coastVertices` (min polygon) | `44` (1 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 26 < 40`
- `passages: 16 < 18`
- `relief: 5 < 6`

**Current Content Inventory:** places/settlements: 12 (5 major) · estimates: 4 · regions: 6 · titles: 16 · details: 6 · rivers: 1, hills: 4, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Castle | 9 | 26 | 26 | 12 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `castle-village` (1 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 9 in “The Castle”: The crows

**Visual Quality & Composition Standard for `castle-village` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `castle-village`:**
1. **Expand grounded stops (+14 minimum, from 26 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Author routed `passages` (+2 minimum, from 16 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Build grounded physical terrain relief (+1 minimum, from 5 to >=6)**: add distinct text-verified `rivers`, `hills`, and `ridges` in `land.json` that shape the journeys and reflect the book's actual geography.
4. **Protect hard `p25` byte floor**: currently `233,286 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
5. **Clean up existing `tools/review.js` findings (1 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `trial-attics` (`elevation`): `260,109 B` >= p25 `203,295 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/kafka patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/trial-attics/`, `data/castle-village/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/kafka/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/castle-village/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/kafka.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/trial-attics.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: castle-village (land)
/usr/bin/python3 tools/preview.py --spec data/castle-village/map.json --out .scratch/castle-village/full
/usr/bin/python3 tools/preview.py --spec data/castle-village/map.json --crop 0,0,700,480 --out .scratch/castle-village/nw
/usr/bin/python3 tools/preview.py --spec data/castle-village/map.json --crop 700,0,700,480 --out .scratch/castle-village/ne
/usr/bin/python3 tools/preview.py --spec data/castle-village/map.json --crop 0,480,700,480 --out .scratch/castle-village/sw
/usr/bin/python3 tools/preview.py --spec data/castle-village/map.json --crop 700,480,700,480 --out .scratch/castle-village/se
/usr/bin/python3 tools/preview.py castle-village --reader --out .scratch/castle-village/reader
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
}' trial-attics castle-village

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/trial-attics/map.json
/usr/bin/node tools/check.js --spec data/castle-village/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/trial-attics/map.json --json
/usr/bin/node tools/review.js --spec data/castle-village/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/trial-attics.test.js

# 8. Validate patches/kafka.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/kafka.json","utf8"));
if(p.group!=="kafka")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/kafka.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `castle-village` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `trial-attics`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Evidence & arc integrity:** `.scratch/kafka/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/kafka.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/kafka.json` (NEVER `tools/kit/write.js` or shared register files).
