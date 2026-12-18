# Plan 096: War and Peace (`war-and-peace`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `096 / 146` |
| **Source Group** | `war-and-peace` (War and Peace) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.967`) |
| **Subject / Category** | `europe` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/europe.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/war-and-peace-roads.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/europe.md#war-and-peace`](../../docs/briefs/europe.md#war-and-peace) |
| **Readings Guide** | `docs/readings/europe.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/war-and-peace.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/war-and-peace-roads/` | **P1 (thin)** | `book-01.json` (33.1 KiB), `geography.json` (104.6 KiB), `land.json` (21.1 KiB), `map.json` (0.4 KiB), `passages.json` (13.0 KiB), `places.json` (6.8 KiB) | `183,314 B` |

- **Group Focused Test(s):** `tests/war-and-peace-roads.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/war-and-peace.json` (write `{"group":"war-and-peace"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/europe.json`, `data/works/europe.json`, `docs/readings/europe.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/war-and-peace.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`war-and-peace-roads`** (`land`): preserve sheet ID `war-and-peace-roads`, book title(s) [“War and Peace”], and every valid existing ID (45 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `europe`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `war-and-peace` | War and Peace | Leo Tolstoy | Louise and Aylmer Maude translation · Project Gutenberg 2600 | `direct` | `war-and-peace-roads` / War and Peace | 67 / 67 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `war-and-peace` — *War and Peace*
- **Research question:** Why does Pierre’s surname disappear just as we experience his rescue with him?
- **Current opening:** In XIV.11 Denisov remembers Petya offering raisins before the narrator names Bezukhov among the rescued. After three chapters retracing the march, Pierre embraces a soldier in XIV.15. Only the first account uses his surname.
- **Stated reading limit:** The two accounts describe one liberation. A count of surnames cannot measure a character’s presence in a scene.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 2600 · Maude translation · Book VI, chapters 1 and 3 · primary text (<https://www.gutenberg.org/cache/epub/2600/pg2600-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **18 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/blueprints/war-and-peace.json` | 73.1 KiB | JSON keys: id, title, summary, starter, baseline, confidence, edition, citations[1], evidence{4}, sheets[4] |
| `research/blueprints/war-and-peace.md` | 5.7 KiB | War and Peace · Carts, captives and names · How to read the sheets · A claim to test · Compilation and checks |
| `research/cartography-v2/proj-russia-nordic-central-europe.json` | 44.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-russia-nordic-central-europe.md` | 6.9 KiB | Russia, Iceland, the Rhine and northern Italy · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/diagrams-v3/minard.json` | 44.9 KiB | JSON keys: title, summary, confidence, targets[3], baseline, citations[9], grammar, number, schema{5}, datasets[3] |
| `research/diagrams-v3/minard.md` | 6.4 KiB | When a narrowing ribbon means rescue · Read the three fixtures · Compilation and drawing |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/expansion-v2/war-and-peace.json` | 192.3 KiB | JSON keys: title, targets[1], summary, confidence, scope, conventions{5}, sources[2], citations[2], readingIndex[365], gazetteer[37] |
| `research/expansion-v2/war-and-peace.md` | 5.1 KiB | War and Peace · Who arrives before the news? · Keep a place for the messenger · A denominator for the five houses · Three regression tests · Views to build · Commands, civilians and captives · itinerary-marey · Which family is actually on the page? · matrix · Two Moscow households · testimony-graph |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |
| `research/verification/pace-oracles.json` | 6.7 KiB | JSON keys: title, targets[2], summary, confidence, citations[3], sources[3], observations[3], conversion{5}, oracles[3], program |
| `research/verification/pace-oracles.md` | 2.5 KiB | How far can a marching column go? · An upper bound and an independent counterexample · A second guard on the denominator |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/europe.md#war-and-peace`](../../docs/briefs/europe.md#war-and-peace) (**War and Peace**).
- **Brief header:** **Works** `war-and-peace` · **Sheet** `war-and-peace-roads` new · **Form** map · **Order** B · **Size** L
- **Brief visual concept excerpt:**
  > Western Russia in 1812, from the Niemen to the Volga, with the families and the armies on the same roads. Napoleon’s army comes east along the Smolensk road as a wide grey band and goes back as a thin one. Five coloured lines, in the same colours as the figure, run beside it, cross it and leave it: Andrew finds Bald Hills empty, Pierre rides out from Mozhaysk to watch the battle, the Rostovs’ carts with the wounded go north-east as Moscow burns behind them, Mary and Nicholas meet at Voronezh, Andrew dies at Yaroslavl. Three insets: the 1805 campaign in Austria and Moravia, the field of Borodino, and Moscow.
  > **Why this one.** The figure shows when each person is at war. It cannot show that the war came down the road past their own gates. Bald Hills is two miles off the highway the French use. The house on the Povarskaya takes in the wounded from the battle. That nearness is the book.
- **Composition note:** North is up. Main map: **x = 14 + (longitude − 23.5) × 80, y = 14 + (58.0 − latitude) × 141**. One hundred units are about 80 kilometres. Take rivers and coast from Natural Earth. Draw the 1812 roads only: the Smolensk road, the Kaluga road, the Ryazan road, the Troitsa and Yaroslavl road.
- **Brief completion cues:**
  > - Cover the title: the oak drawn twice, two miles between Bald Hills and the French road, and the glow seen from Mytishchi name the book.
  > - Each colour matches the figure.
  > - Every coordinate is within ten units, and the three invented estates say “a guess”.
  > - Choosing “Andrew, 1812” lights nine stops ending at Yaroslavl.
  > - The 1805 inset and the Borodino inset each show their major place in the first look.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/war-and-peace.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/war-and-peace.json`, create `.scratch/war-and-peace/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `war-and-peace-roads` | `land` | `orig` | **P1 (thin)** | `183,314 B` | `74,602 B` | `135,825 B` | `0.967` | 0 | 2 deficit(s): coastVertices: 4 < 5; scope: no located visits for book 4 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `war-and-peace-roads` — The roads of 1812 (P1, `land`)

- **Directory:** `data/war-and-peace-roads/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The war of 1812 on the roads the families used. Lines in the five colours follow the people of the figure “War and home”. Bald Hills, Bogucharovo and Otradnoe are invented estates placed where the novel puts them, and their exact spots are guesses. The armies are drawn without numbers. The broad and narrow bands distin…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `183,314 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `12` | `>= 8` | ok | PASS |
| `stops` | `88` | `>= 40` | ok | PASS |
| `passages` | `76` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `28` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (3 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `scope: no located visits for book 4`

**Current Content Inventory:** places/settlements: 45 (7 major) · estimates: 14 · regions: 5 · titles: 63 · details: 0 · rivers: 28, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | War and Peace | 12 | 88 | 88 | 2 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `war-and-peace-roads` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `war-and-peace-roads`:**
1. **Close special corpus scope gate (`scope: no located visits for book 4`)**: research and populate every missing book/letter/passage explicitly demanded by `tools/depth.js`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `183,314 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/war-and-peace patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/europe.json`, `data/plates/europe.json`, `docs/readings/europe.md`, and every existing file in `data/war-and-peace-roads/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/war-and-peace/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/war-and-peace-roads/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/war-and-peace.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/war-and-peace-roads.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: war-and-peace-roads (land)
/usr/bin/python3 tools/preview.py --spec data/war-and-peace-roads/map.json --out .scratch/war-and-peace-roads/full
/usr/bin/python3 tools/preview.py --spec data/war-and-peace-roads/map.json --crop 0,0,700,480 --out .scratch/war-and-peace-roads/nw
/usr/bin/python3 tools/preview.py --spec data/war-and-peace-roads/map.json --crop 700,0,700,480 --out .scratch/war-and-peace-roads/ne
/usr/bin/python3 tools/preview.py --spec data/war-and-peace-roads/map.json --crop 0,480,700,480 --out .scratch/war-and-peace-roads/sw
/usr/bin/python3 tools/preview.py --spec data/war-and-peace-roads/map.json --crop 700,480,700,480 --out .scratch/war-and-peace-roads/se
/usr/bin/python3 tools/preview.py war-and-peace-roads --reader --out .scratch/war-and-peace-roads/reader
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
}' war-and-peace-roads

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/war-and-peace-roads/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/war-and-peace-roads/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/war-and-peace-roads.test.js

# 8. Validate patches/war-and-peace.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/war-and-peace.json","utf8"));
if(p.group!=="war-and-peace")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/war-and-peace.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/europe.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `war-and-peace-roads` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/war-and-peace/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/war-and-peace.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/war-and-peace.json` (NEVER `tools/kit/write.js` or shared register files).
