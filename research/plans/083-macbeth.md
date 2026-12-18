# Plan 083: Macbeth (`macbeth`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `083 / 146` |
| **Source Group** | `macbeth` (Macbeth) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.925`) |
| **Subject / Category** | `stage` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stage.json`) |
| **Blocked Citations to Eradicate** | **20 file occurrence(s)** across 12 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/macbeth.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stage.md#macbeth`](../../docs/briefs/stage.md#macbeth) |
| **Readings Guide** | `docs/readings/stage.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/macbeth.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/macbeth/` | **P1 (thin)** | `book-01.json` (9.7 KiB), `book-02.json` (5.1 KiB), `book-03.json` (3.0 KiB), `book-04.json` (3.6 KiB), `book-05.json` (7.0 KiB), `geography.json` (129.4 KiB), `land.json` (32.8 KiB), `map.json` (0.4 KiB), `passages.json` (3.8 KiB), `places.json` (4.1 KiB) | `203,568 B` |

- **Group Focused Test(s):** `tests/macbeth.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/macbeth.json` (write `{"group":"macbeth"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stage.json`, `data/works/stage.json`, `docs/readings/stage.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/macbeth.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`macbeth`** (`land`): preserve sheet ID `macbeth`, book title(s) [“Act 1”, “Act 2”, “Act 3”, “Act 4”, “Act 5”], and every valid existing ID (10 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stage`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `macbeth` | Macbeth | William Shakespeare | Folger Shakespeare Library · Reading text | `direct` | `macbeth` | 58 / 58 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `macbeth` — *Macbeth*
- **Research question:** How can Macbeth’s chair be occupied and still available to him?
- **Current opening:** In the Folger edition Banquo’s ghost takes Macbeth’s seat just after 3.4.41, before Macbeth declares the table full and Lennox offers him a place. Lady Macbeth’s account of recurring fits proves no diagnosis.
- **Stated reading limit:** An actor playing Banquo can embody either a visiting spirit or Macbeth’s fear. The hostess supplies no independent diagnosis.
- **`work.field` (clean):** `Encounters and relationships` — Folger Shakespeare Library · Macbeth 1.6.4–12 · Banquo’s speech (<https://www.folger.edu/explore/shakespeares-works/macbeth/read/1/6/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **6 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v3/macbeth.json` | 68.0 KiB | JSON keys: id, title, targets[6], summary, confidence, citations[3], bounds[4], reading[28], events[58], places[18] |
| `research/expansion-v3/macbeth.md` | 2.7 KiB | Macbeth / A crown promised, a king acclaimed · Counting a reign · Reading the map · Evidence limits |
| `research/unification-v2/feasts.json` | 24.7 KiB | JSON keys: id, ordinal, domain, title, question, methodNote, entries[12], citations[12], targets[10], summary |
| `research/unification-v2/feasts.md` | 9.8 KiB | Feasts, Banquets & Poisoned Cups · Who can explain what the guests see, and whose word can change the meaning of a public meal? · Witness table · Interaction and checks · Evidence limits · Destination register |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stage.md#macbeth`](../../docs/briefs/stage.md#macbeth) (**Macbeth**).
- **Brief header:** **Works** `macbeth` · **Sheet** `macbeth` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Macbeth’s Scotland, on real ground, with every one of the witches’ promises pinned to the place it names. Glamis and Cawdor are castles a reader can find. The crown is at Scone. Macduff is Fife. The last promise names two places twelve miles apart, Birnam Wood and Dunsinane Hill, and in a panel beside the main map, at a far larger scale, the wood walks from one to the other.
  > **Why this one.** The witches speak in place names, and Macbeth reads each one as a promise. A real map shows how ordinary those places are, and the panel shows the one promise that moves. Covered, the sheet still says Macbeth: no other book sends a forest to a hill.
- **Composition note:** Chart `land` with `"survey": true` and `"panels": { "x": [910] }`. North is up in both panels. Write “Scales differ” under the title.
- **Brief completion cues:**
  > - Seven red promises can be read at their places, and no other red is on the sheet.
  > - The mountains between Inverness and Scone are the largest mass on the main map.
  > - The green arrow in the inset runs from Birnam across the Tay to the hill, and the three-mile circle is visible round the castle.
  > - Every guessed place has a dashed badge and says so in its note.
  > - Choosing “The wood” lights the inset and not the north.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/macbeth.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 20 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inverness` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Forres` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cawdor_Castle` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Glamis_Castle` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dunsinane_Hill` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Birnam_Oak` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dunkeld` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Scone_Palace` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Perth,_Scotland` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Macduff%27s_Castle` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inchcolm` |
| Sheet `macbeth` | data/macbeth/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iona` |
| Sheet `macbeth` | data/macbeth/book-01.json (“Act 1”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Glamis_Castle` |
| Sheet `macbeth` | data/macbeth/book-01.json (“Act 1”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cawdor_Castle` |
| Sheet `macbeth` | data/macbeth/book-01.json (“Act 1”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Scone_Palace` |
| Sheet `macbeth` | data/macbeth/book-01.json (“Act 1”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inchcolm` |
| Sheet `macbeth` | data/macbeth/book-04.json (“Act 4”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Macduff%27s_Castle` |
| Sheet `macbeth` | data/macbeth/book-05.json (“Act 5”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Birnam_Oak` |
| Sheet `macbeth` | data/macbeth/book-05.json (“Act 5”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dunsinane_Hill` |
| Sheet `macbeth` | data/macbeth/book-05.json (“Act 5”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Scone_Palace` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/macbeth.json`, create `.scratch/macbeth/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~36 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `macbeth` | `land` (survey) | `orig` | **P1 (thin)** | `203,568 B` | `74,602 B` | `135,825 B` | `0.925` | 12 | 3 deficit(s): stops: 52 < 60; passages: 25 < 30; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `macbeth` — Birnam Wood to Dunsinane (P1, `land`, survey)

- **Directory:** `data/macbeth/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.925` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Macbeth’s Scotland, to scale. The witches’ promises are numbered where the places they name stand. Glamis and Cawdor stand for titles. The inset covers the thirteen miles from Birnam Wood to Dunsinane Hill. The watchman sees the wood within three miles. The roads and the crossing of the Tay are guesses. Dashed badges m…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `203,568 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `20` | `>= 8` | ok | PASS |
| `stops` | `52` | `>= 60` | **+8 needed** | **FAIL** |
| `passages` | `25` | `>= 30` | **+5 needed** | **FAIL** |
| `sources` | `19` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `12` | `0` | **remove 12 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 52 < 60`
- `passages: 25 < 30`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 10 (7 major) · estimates: 10 · regions: 5 · titles: 47 · details: 0 · rivers: 45, hills: 18, ridges: 25.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Act 1 | 6 | 19 | 19 | 15 | Populated (verify full-arc & ending) |
| `book-02.json` | Act 2 | 5 | 10 | 10 | 6 | Populated (verify full-arc & ending) |
| `book-03.json` | Act 3 | 2 | 5 | 5 | 6 | Populated (verify full-arc & ending) |
| `book-04.json` | Act 4 | 3 | 6 | 6 | 7 | Populated (verify full-arc & ending) |
| `book-05.json` | Act 5 | 4 | 12 | 12 | 17 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `macbeth` (1 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 3 in “Act 4”: Lady Macduff and her son

**Visual Quality & Composition Standard for `macbeth` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `macbeth`:**
1. **Eradicate all 20 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/macbeth.json`.
2. **Expand grounded stops (+8 minimum, from 52 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+5 minimum, from 25 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Protect hard `p25` byte floor**: currently `203,568 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
5. **Clean up existing `tools/review.js` findings (1 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/macbeth patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stage.json`, `data/plates/stage.json`, `docs/readings/stage.md`, and every existing file in `data/macbeth/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/macbeth/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/macbeth/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/macbeth.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/macbeth.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: macbeth (land)
/usr/bin/python3 tools/preview.py --spec data/macbeth/map.json --out .scratch/macbeth/full
/usr/bin/python3 tools/preview.py --spec data/macbeth/map.json --crop 0,0,700,480 --out .scratch/macbeth/nw
/usr/bin/python3 tools/preview.py --spec data/macbeth/map.json --crop 700,0,700,480 --out .scratch/macbeth/ne
/usr/bin/python3 tools/preview.py --spec data/macbeth/map.json --crop 0,480,700,480 --out .scratch/macbeth/sw
/usr/bin/python3 tools/preview.py --spec data/macbeth/map.json --crop 700,480,700,480 --out .scratch/macbeth/se
/usr/bin/python3 tools/preview.py macbeth --reader --out .scratch/macbeth/reader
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
}' macbeth

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/macbeth/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/macbeth/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/macbeth.test.js

# 8. Validate patches/macbeth.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/macbeth.json","utf8"));
if(p.group!=="macbeth")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/macbeth.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stage.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `macbeth` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/macbeth/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/macbeth.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/macbeth.json` (NEVER `tools/kit/write.js` or shared register files).
