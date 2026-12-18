# Plan 120: The Tempest (`tempest`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `120 / 146` |
| **Source Group** | `tempest` (The Tempest) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `0.967`) |
| **Subject / Category** | `stage` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stage.json`) |
| **Blocked Citations to Eradicate** | **1 file occurrence(s)** across 1 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/prosperos-island.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stage.md#tempest`](../../docs/briefs/stage.md#tempest) |
| **Readings Guide** | `docs/readings/stage.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/tempest.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/prosperos-island/` | **P2 (thin)** | `book-01.json` (4.5 KiB), `book-02.json` (4.0 KiB), `book-03.json` (4.1 KiB), `book-04.json` (4.2 KiB), `book-05.json` (7.0 KiB), `geography.json` (163.7 KiB), `land.json` (9.6 KiB), `map.json` (0.5 KiB), `passages.json` (3.3 KiB), `places.json` (3.4 KiB) | `209,215 B` |

- **Group Focused Test(s):** `tests/prosperos-island.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/tempest.json` (write `{"group":"tempest"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stage.json`, `data/works/stage.json`, `docs/readings/stage.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/tempest.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`prosperos-island`** (`land`): preserve sheet ID `prosperos-island`, book title(s) [“Act 1”, “Act 2”, “Act 3”, “Act 4”, “Act 5”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stage`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-tempest` | The Tempest | William Shakespeare | Folger Shakespeare Library · Reading text | `direct` | `prosperos-island` | 33 / 33 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-tempest` — *The Tempest*
- **Research question:** When can Alonso finally trust that the son he sees is alive?
- **Current opening:** Ariel reports the prince safe in 1.2, then sings to him of his father’s drowning. Even seeing Ferdinand at chess in 5.1 leaves Alonso fearing another illusion.
- **Stated reading limit:** The blessing makes recognition public. Alonso gives no exact moment when his private doubt ends.
- **`work.field` (clean):** `Encounters and relationships` — Folger Shakespeare Library · The Tempest 2.2.154–178 · play text (<https://www.folger.edu/explore/shakespeares-works/the-tempest/read/2/2/>)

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
| `research/diagrams-v3/blocking.json` | 48.5 KiB | JSON keys: title, grammar, number, summary, confidence, targets[3], baseline, citations[6], schema{5}, datasets[3] |
| `research/diagrams-v3/blocking.md` | 6.7 KiB | 19 · Blocking · Read the three experiments · Compile each snapshot · Layout and controls |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/expansion/tempest.json` | 41.2 KiB | JSON keys: title, targets[1], summary, confidence, sources[2], citations[2], scope, editionNote{3}, conventions{5}, gazetteer[23] |
| `research/expansion/tempest.md` | 2.7 KiB | The Tempest · An island made of reports · How to read the evidence · Encoding the starter · Limits and sources |
| `research/unification-deep/atlases-time.json` | 124.7 KiB | JSON keys: title, targets[36], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[58] |
| `research/unification-deep/atlases-time.md` | 28.2 KiB | Time in transit · Feedback, deep time, delay, voyages and missing days · Bootstrap and predestination loops · Deep time and dying earths · Relativistic flight and light-lag · Maritime and riverine odysseys · Calendars, ephemerides and missing days |
| `research/unification-v2/homecomings.json` | 25.5 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, entries[13], targets[10], citations[13] |
| `research/unification-v2/homecomings.md` | 10.3 KiB | Exiles & Contested Homecomings · 25 · Who gets to decide whether someone has come home? · From the bed to the door · Who may stay and who may rule? · Three boundaries · Evidence and route register · Reader contract · Sources |
| `research/unification-v2/shipwrecks.json` | 31.3 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[9], citations[10] |
| `research/unification-v2/shipwrecks.md` | 13.7 KiB | Shipwrecks & Castaways · Who can say what was lost when a vessel and the people aboard it part company? · Who left whom? · Look at the people twice · Which object remains? · Whose voice came back? · Evidence register · Reading controls |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |
| `research/verification/legacy-expansion-oracles.json` | 170.2 KiB | JSON keys: title, targets[12], summary, confidence, wave, cohort, coverage[12], counts{11}, contract{7}, operators{9} |
| `research/verification/legacy-expansion-oracles.md` | 8.3 KiB | Wave 5 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stage.md#tempest`](../../docs/briefs/stage.md#tempest) (**The Tempest**).
- **Brief header:** **Works** `the-tempest` · **Sheet** `prosperos-island` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Prospero’s island, filling the sheet, with four parties of survivors cast ashore at four different points, each sure the others are drowned. Their four coloured paths wander inland for one afternoon, through a lush meadow, a maze of paths, a thorn brake and a stinking pool, and meet only at the end, at the cell. A thin silver line for Ariel runs among all of them. A small framed inset in the sea shows the real Mediterranean, with Milan, Naples, Tunis and Argier, and no island on it.
  > **Why this one.** The play is a single afternoon in which one man arranges where everyone else walks. A map is the only form that shows the arrangement: four groups kept apart, then gathered. The island’s things (the cloven pine, Caliban’s rock, the pile of logs, the clothes on the line) make it this island and no other.
- **Composition note:** Chart `land`, `"allEstimated": true`. Nothing on the island has a known position, so every place is an estimate built to fit the text. North is up.
- **Brief completion cues:**
  > - Cover the title: the cloven pine, the hidden ship in the nook and the clowns in the pool name the play.
  > - Four coloured paths start at four different shores and meet only at the circle in front of the cell.
  > - Violet appears only on the cell, the circle and the staff.
  > - The island is longer than wide, with a deep inlet, a bay and cliffs, and no smooth egg shape.
  > - Choosing “Stephano, Trinculo and Caliban” lights the beach, the brake, the pool and the line, and not the north-west.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/tempest.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 1 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `prosperos-island` | data/prosperos-island/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=coordinates&titles=Milan%7CNaples%7CTunis%7CAlgiers` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/tempest.json`, create `.scratch/tempest/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `prosperos-island` | `land` | `orig` | **P2 (thin)** | `209,215 B` | `74,602 B` | `135,825 B` | `0.967` | 1 | 2 deficit(s): sources: 4 < 5; weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `prosperos-island` — The Isle Is Full of Noises (P2, `land`)

- **Directory:** `data/prosperos-island/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The play gives the island no shape and no place in the sea. Everything here is placed to fit what its people say. The grove shelters the cell, the pool lies beyond it, the ship hides in a deep nook and Ferdinand sits alone in an odd angle. Ariel separates four parties. Ferdinand and his father each think the other drow…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `209,215 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `16` | `>= 8` | ok | PASS |
| `stops` | `42` | `>= 40` | ok | PASS |
| `passages` | `25` | `>= 18` | ok | PASS |
| `sources` | `4` | `>= 5` | **+1 needed** | **FAIL** |
| `relief` | `6` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `587` (1 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 4 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 24 (8 major) · estimates: 0 · regions: 5 · titles: 18 · details: 1 · rivers: 1, hills: 5, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Act 1 | 3 | 8 | 8 | 3 | Populated (verify full-arc & ending) |
| `book-02.json` | Act 2 | 3 | 6 | 6 | 5 | Populated (verify full-arc & ending) |
| `book-03.json` | Act 3 | 3 | 7 | 7 | 4 | Populated (verify full-arc & ending) |
| `book-04.json` | Act 4 | 2 | 8 | 8 | 4 | Populated (verify full-arc & ending) |
| `book-05.json` | Act 5 | 5 | 13 | 13 | 5 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `prosperos-island` (1 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 7 places: “Cloven pine”, “Fresh springs”, “Brine pits”, “Milan”, “Naples”, “Tunis”, “Argier”

**Visual Quality & Composition Standard for `prosperos-island` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `prosperos-island`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/tempest.json`.
2. **Expand primary bibliography (+1 minimum, from 4 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `209,215 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Clean up existing `tools/review.js` findings (1 total: Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/tempest patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stage.json`, `data/plates/stage.json`, `docs/readings/stage.md`, and every existing file in `data/prosperos-island/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/tempest/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/prosperos-island/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/tempest.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/prosperos-island.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: prosperos-island (land)
/usr/bin/python3 tools/preview.py --spec data/prosperos-island/map.json --out .scratch/prosperos-island/full
/usr/bin/python3 tools/preview.py --spec data/prosperos-island/map.json --crop 0,0,700,480 --out .scratch/prosperos-island/nw
/usr/bin/python3 tools/preview.py --spec data/prosperos-island/map.json --crop 700,0,700,480 --out .scratch/prosperos-island/ne
/usr/bin/python3 tools/preview.py --spec data/prosperos-island/map.json --crop 0,480,700,480 --out .scratch/prosperos-island/sw
/usr/bin/python3 tools/preview.py --spec data/prosperos-island/map.json --crop 700,480,700,480 --out .scratch/prosperos-island/se
/usr/bin/python3 tools/preview.py prosperos-island --reader --out .scratch/prosperos-island/reader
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
}' prosperos-island

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/prosperos-island/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/prosperos-island/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/prosperos-island.test.js

# 8. Validate patches/tempest.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/tempest.json","utf8"));
if(p.group!=="tempest")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/tempest.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stage.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `prosperos-island` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/tempest/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/tempest.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/tempest.json` (NEVER `tools/kit/write.js` or shared register files).
