# Plan 066: Les Misérables (`les-miserables`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `066 / 146` |
| **Source Group** | `les-miserables` (Les Misérables) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.850`) |
| **Subject / Category** | `europe` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/europe.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/les-miserables.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/europe.md#les-miserables`](../../docs/briefs/europe.md#les-miserables) |
| **Readings Guide** | `docs/readings/europe.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/les-miserables.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/les-miserables/` | **P1 (thin)** | `book-01.json` (1.8 KiB), `book-02.json` (3.8 KiB), `book-03.json` (3.3 KiB), `book-04.json` (3.7 KiB), `book-05.json` (5.1 KiB), `geography.json` (91.0 KiB), `land.json` (49.4 KiB), `map.json` (0.5 KiB), `passages.json` (3.7 KiB), `places.json` (6.7 KiB) | `172,786 B` |

- **Group Focused Test(s):** `tests/les-miserables.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/les-miserables.json` (write `{"group":"les-miserables"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/europe.json`, `data/works/europe.json`, `docs/readings/europe.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/les-miserables.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`les-miserables`** (`land`): preserve sheet ID `les-miserables`, book title(s) [“Fantine”, “Cosette”, “Marius”, “Saint-Denis”, “Jean Valjean”], and every valid existing ID (23 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `europe`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `les-miserables` | Les Misérables | Victor Hugo | Isabel F. Hapgood translation · Project Gutenberg 135 | `direct` | `les-miserables` | 44 / 44 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `les-miserables` — *Les Misérables*
- **Research question:** How does Thénardier hand his supposed murder victim proof of a rescue?
- **Current opening:** In V.9.4 the Drapeau Blanc connects Madeleine to Valjean and the Moniteur reports Javert’s suicide. Neither identifies the man in the sewer. Marius names himself before fitting the scrap.
- **Stated reading limit:** Neither newspaper identifies the man in the sewer. Their dates belong to the issues Thénardier produces at the interview.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 135 · Hapgood translation · V.1.16, Luxembourg basin (<https://www.gutenberg.org/cache/epub/135/pg135.txt>)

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
| `research/blueprints/les-miserables.json` | 70.4 KiB | JSON keys: id, title, summary, starter, baseline, confidence, edition, citations[3], evidence{4}, sheets[4] |
| `research/blueprints/les-miserables.md` | 5.1 KiB | Les Misérables · Reading the torn coat · How to read the sheets · A claim to test · Compilation and checks |
| `research/cartography-v2/proj-europe-london-paris.json` | 52.1 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-europe-london-paris.md` | 6.9 KiB | London, Paris and the road to the Alps · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v3/les-miserables.json` | 58.5 KiB | JSON keys: id, title, summary, confidence, citations[3], lineIndex{3}, reading[48], places[19], events[44], cast[20] |
| `research/expansion-v3/les-miserables.md` | 4.1 KiB | Les Misérables · The evidence in the coat · The last witness · Reading key · Preserve the interruptions · Kin and correspondence · Evidence limits |
| `research/unification-v2/late-letters.json` | 30.4 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[8], citations[8] |
| `research/unification-v2/late-letters.md` | 14.7 KiB | Letters That Arrive Too Late · Atlas 19 · Time & Causality · Begin with two closed windows · Follow the document through changes of custody · Test the clock behind each conclusion · Move the comparison into a public reading · Witnesses in reading order · Destinations |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/europe.md#les-miserables`](../../docs/briefs/europe.md#les-miserables) (**Les Misérables**).
- **Brief header:** **Works** `les-miserables` · **Sheet** `les-miserables` new · **Form** city map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Paris in June 1832, drawn twice over: the streets above in warm grey, and under them the sewers in dark brown, a second city that the book walks through for a whole book. A white line runs from a grating behind a wine shop near the Halles, north under the rue Montmartre, west along the Grand Sewer and out at the river beyond the Pont des Invalides: Jean Valjean carrying Marius. Above ground, his five Paris homes are joined in the order he lived in them, from a hovel on the Boulevard de l’Hôpital to a room in the rue de l’Homme-Armé. Beside the map, the barricade of the rue de la Chanvrerie in plan, with its red flag on an omnibus pole. Below, the sewer drawn as one long section, and the road from Toulon and D—— that brought him to Paris.
  > **Why this one.** Hugo gives the city street by street, the sewer gallery by gallery, the barricade paving-stone by paving-stone. Most of those streets have gone. A map that puts the vanished rue de la Chanvrerie, the invented Petit-Picpus and the sewer outlet in their places shows a Paris no reader can visit.
- **Composition note:** North is up. Paris: **x = 14 + (longitude − 2.290) × 8,870, y = 14 + (48.881 − latitude) × 13,460**. About 121 units to a kilometre. Draw the streets of the 1830s from a plan of the time, not from today’s map.
- **Brief completion cues:**
  > - Cover the title: a red flag on an omnibus pole and a white line under the streets to the river name the book.
  > - Every real place in the table sits within ten units. Petit-Picpus and the Gorbeau house say they are guesses.
  > - The sewer shows through the streets on the map and in full in the section.
  > - Choosing “The sewer” lights the grating, the Grand Sewer and the outlet.
  > - Red appears only on the flag.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/les-miserables.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/les-miserables.json`, create `.scratch/les-miserables/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~28 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `les-miserables` | `land` (survey) | `orig` | **P1 (thin)** | `172,786 B` | `74,602 B` | `135,825 B` | `0.850` | 0 | 2 deficit(s): stops: 36 < 60; passages: 24 < 30 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `les-miserables` — Paris above and below (P1, `land`, survey)

- **Directory:** `data/les-miserables/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.850` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Paris in 1832, before Haussmann. The rue de la Chanvrerie disappeared under the rue Rambuteau in 1838. Petit-Picpus is Hugo’s invention, placed where he puts it. The sewer route follows his naming of the galleries. Where he names none, the line is a guess. The streets follow W. B. Clarke’s plan of 1834. The Gorbeau hou…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `172,786 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `10` | `>= 8` | ok | PASS |
| `stops` | `36` | `>= 60` | **+24 needed** | **FAIL** |
| `passages` | `24` | `>= 30` | **+6 needed** | **FAIL** |
| `sources` | `8` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 36 < 60`
- `passages: 24 < 30`

**Current Content Inventory:** places/settlements: 23 (10 major) · estimates: 2 · regions: 5 · titles: 83 · details: 8 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Fantine | 1 | 4 | 4 | 1 | Populated (verify full-arc & ending) |
| `book-02.json` | Cosette | 2 | 8 | 8 | 2 | Populated (verify full-arc & ending) |
| `book-03.json` | Marius | 2 | 7 | 7 | 3 | Populated (verify full-arc & ending) |
| `book-04.json` | Saint-Denis | 2 | 7 | 7 | 5 | Populated (verify full-arc & ending) |
| `book-05.json` | Jean Valjean | 3 | 10 | 10 | 5 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `les-miserables` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `les-miserables`:**
1. **Expand grounded stops (+24 minimum, from 36 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Author routed `passages` (+6 minimum, from 24 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Protect hard `p25` byte floor**: currently `172,786 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/les-miserables patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/europe.json`, `data/plates/europe.json`, `docs/readings/europe.md`, and every existing file in `data/les-miserables/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/les-miserables/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/les-miserables/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/les-miserables.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/les-miserables.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: les-miserables (land)
/usr/bin/python3 tools/preview.py --spec data/les-miserables/map.json --out .scratch/les-miserables/full
/usr/bin/python3 tools/preview.py --spec data/les-miserables/map.json --crop 0,0,700,480 --out .scratch/les-miserables/nw
/usr/bin/python3 tools/preview.py --spec data/les-miserables/map.json --crop 700,0,700,480 --out .scratch/les-miserables/ne
/usr/bin/python3 tools/preview.py --spec data/les-miserables/map.json --crop 0,480,700,480 --out .scratch/les-miserables/sw
/usr/bin/python3 tools/preview.py --spec data/les-miserables/map.json --crop 700,480,700,480 --out .scratch/les-miserables/se
/usr/bin/python3 tools/preview.py les-miserables --reader --out .scratch/les-miserables/reader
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
}' les-miserables

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/les-miserables/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/les-miserables/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/les-miserables.test.js

# 8. Validate patches/les-miserables.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/les-miserables.json","utf8"));
if(p.group!=="les-miserables")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/les-miserables.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/europe.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `les-miserables` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/les-miserables/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/les-miserables.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/les-miserables.json` (NEVER `tools/kit/write.js` or shared register files).
