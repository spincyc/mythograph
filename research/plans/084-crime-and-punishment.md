# Plan 084: Crime and Punishment (`crime-and-punishment`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `084 / 146` |
| **Source Group** | `crime-and-punishment` (Crime and Punishment) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.925`) |
| **Subject / Category** | `europe` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/europe.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/crime-and-punishment.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/europe.md#crime-and-punishment`](../../docs/briefs/europe.md#crime-and-punishment) |
| **Readings Guide** | `docs/readings/europe.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/crime-and-punishment.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/crime-and-punishment/` | **P1 (thin)** | `book-01.json` (17.8 KiB), `geography.json` (235.1 KiB), `land.json` (10.2 KiB), `map.json` (0.4 KiB), `passages.json` (5.0 KiB), `places.json` (4.7 KiB) | `279,843 B` |

- **Group Focused Test(s):** `tests/crime-and-punishment.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/crime-and-punishment.json` (write `{"group":"crime-and-punishment"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/europe.json`, `data/works/europe.json`, `docs/readings/europe.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/crime-and-punishment.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`crime-and-punishment`** (`land`): preserve sheet ID `crime-and-punishment`, book title(s) [“Crime and Punishment”], and every valid existing ID (19 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `europe`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `crime-and-punishment` | Crime and Punishment | Fyodor Dostoevsky | Constance Garnett translation · Project Gutenberg 2554 | `direct` | `crime-and-punishment` / Crime and Punishment | 58 / 58 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `crime-and-punishment` — *Crime and Punishment*
- **Research question:** How can Lebeziatnikov name the value of a banknote he could barely distinguish from the window?
- **Current opening:** In Garnett’s V.3 Lebeziatnikov says he recognized the hundred-rouble note up close during the visit in V.1. From farther away he followed the folded note from Luzhin’s right hand to his left and into Sonia’s pocket.
- **Stated reading limit:** Lebeziatnikov concedes how hard it would have been to read the denomination from the window. His identification depends on the earlier view.
- **`work.field` (clean):** `Habitats and boundaries` — Project Gutenberg · Garnett translation · Epilogue II, riverbank before Sonia arrives (<https://www.gutenberg.org/cache/epub/2554/pg2554-images.html#link2H_EPIL>)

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
| `research/cartography-v2/proj-russia-nordic-central-europe.json` | 44.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-russia-nordic-central-europe.md` | 6.9 KiB | Russia, Iceland, the Rhine and northern Italy · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v3/crime-and-punishment.json` | 58.1 KiB | JSON keys: id, title, summary, confidence, targets[4], citations[2], reading[41], events[58], bounds[4], projection |
| `research/expansion-v3/crime-and-punishment.md` | 4.1 KiB | Crime and Punishment · Who heard what in Petersburg? · Read by scene, compare by day · Three plate builds · Evidence limits |
| `research/unification-v2/feasts.json` | 24.7 KiB | JSON keys: id, ordinal, domain, title, question, methodNote, entries[12], citations[12], targets[10], summary |
| `research/unification-v2/feasts.md` | 9.8 KiB | Feasts, Banquets & Poisoned Cups · Who can explain what the guests see, and whose word can change the meaning of a public meal? · Witness table · Interaction and checks · Evidence limits · Destination register |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/europe.md#crime-and-punishment`](../../docs/briefs/europe.md#crime-and-punishment) (**Crime and Punishment**).
- **Brief header:** **Works** `crime-and-punishment` · **Sheet** `crime-and-punishment` new · **Form** city map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > The few hot streets round the Haymarket in Petersburg, wrapped in the bends of a canal, drawn so close that seven hundred and thirty steps cross a third of the map. One line runs from a garret to a pawnbroker’s house. Beside the map a tall staircase stands cut open on the evening of the murder. The old woman’s flat is at the top, two men are pulling at her bell, and one floor above the ground an empty flat is being painted, its door wide open.
  > **Why this one.** The book is a set of walks made by a man who cannot stay in his room, and it gives their length. Nearly everything he fears lies within ten minutes of his door: the pawnbroker, the police, Sonia, the square where he kneels. The staircase is the most frightening quarter of an hour in the novel, and only a section can show who is on which landing.
- **Composition note:** The map fills the left two thirds. North is up. Use this rule for every real place, and take the canals and streets from OpenStreetMap with its licence line: **x = 14 + (longitude − 30.2985) × 36,800 and y = 14 + (59.9320 − latitude) × 73,500**. One hundred units are 152 metres.
- **Brief completion cues:**
  > - Cover the title: the staircase with two men at the bell gives it away.
  > - The garret and the pawnbroker’s house stand about 360 units apart on the map, and the number 730 is on the line between them.
  > - Red appears only for the murder.
  > - All three yellow rooms are visibly the same yellow.
  > - Every invented or disputed address is marked as a guess.
  > - Choosing “Raskolnikov, with the axe” lights the map and the staircase together.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/crime-and-punishment.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/crime-and-punishment.json`, create `.scratch/crime-and-punishment/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~22 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `crime-and-punishment` | `land` (survey) | `orig` | **P1 (thin)** | `279,843 B` | `74,602 B` | `135,825 B` | `0.925` | 0 | 2 deficit(s): stops: 42 < 60; distinct routes: 7 < 8 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `crime-and-punishment` — Seven Hundred and Thirty Steps (P1, `land`, survey)

- **Directory:** `data/crime-and-punishment/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.925` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The streets are those of the 1860s as far as they survive. Dostoevsky gives only initials for most streets, so the houses are placed where later readers have looked for them, and some are guesses. In a straight line the garret and the pawnbroker’s house are about 550 metres apart, which is close to 730 steps. The dotte…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `279,843 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 8` | ok | PASS |
| `stops` | `42` | `>= 60` | **+18 needed** | **FAIL** |
| `passages` | `34` | `>= 30` | ok | PASS |
| `sources` | `12` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 42 < 60`
- `distinct routes: 7 < 8`

**Current Content Inventory:** places/settlements: 19 (4 major) · estimates: 8 · regions: 4 · titles: 57 · details: 0 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Crime and Punishment | 8 | 42 | 42 | 12 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `crime-and-punishment` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `crime-and-punishment`:**
1. **Expand grounded stops (+18 minimum, from 42 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Resolve `tools/depth.js` integrity failure (`distinct routes: 7 < 8`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
3. **Protect hard `p25` byte floor**: currently `279,843 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/crime-and-punishment patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/europe.json`, `data/plates/europe.json`, `docs/readings/europe.md`, and every existing file in `data/crime-and-punishment/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/crime-and-punishment/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/crime-and-punishment/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/crime-and-punishment.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/crime-and-punishment.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: crime-and-punishment (land)
/usr/bin/python3 tools/preview.py --spec data/crime-and-punishment/map.json --out .scratch/crime-and-punishment/full
/usr/bin/python3 tools/preview.py --spec data/crime-and-punishment/map.json --crop 0,0,700,480 --out .scratch/crime-and-punishment/nw
/usr/bin/python3 tools/preview.py --spec data/crime-and-punishment/map.json --crop 700,0,700,480 --out .scratch/crime-and-punishment/ne
/usr/bin/python3 tools/preview.py --spec data/crime-and-punishment/map.json --crop 0,480,700,480 --out .scratch/crime-and-punishment/sw
/usr/bin/python3 tools/preview.py --spec data/crime-and-punishment/map.json --crop 700,480,700,480 --out .scratch/crime-and-punishment/se
/usr/bin/python3 tools/preview.py crime-and-punishment --reader --out .scratch/crime-and-punishment/reader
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
}' crime-and-punishment

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/crime-and-punishment/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/crime-and-punishment/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/crime-and-punishment.test.js

# 8. Validate patches/crime-and-punishment.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/crime-and-punishment.json","utf8"));
if(p.group!=="crime-and-punishment")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/crime-and-punishment.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/europe.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `crime-and-punishment` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/crime-and-punishment/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/crime-and-punishment.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/crime-and-punishment.json` (NEVER `tools/kit/write.js` or shared register files).
