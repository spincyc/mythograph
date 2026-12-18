# Plan 138: A Tale of Two Cities (`tale-two-cities`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `138 / 146` |
| **Source Group** | `tale-two-cities` (A Tale of Two Cities) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `britain` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/britain.json`) |
| **Blocked Citations to Eradicate** | **15 file occurrence(s)** across 10 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/two-cities.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/britain.md#tale-two-cities`](../../docs/briefs/britain.md#tale-two-cities) |
| **Readings Guide** | `docs/readings/britain.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/tale-two-cities.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/two-cities/` | **P2 (thin)** | `book-01.json` (6.2 KiB), `book-02.json` (9.4 KiB), `book-03.json` (16.0 KiB), `geography.json` (165.0 KiB), `land.json` (57.5 KiB), `map.json` (0.4 KiB), `passages.json` (7.4 KiB), `places.json` (5.5 KiB) | `273,799 B` |

- **Group Focused Test(s):** `tests/two-cities.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/tale-two-cities.json` (write `{"group":"tale-two-cities"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/britain.json`, `data/works/britain.json`, `docs/readings/britain.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/tale-two-cities.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`two-cities`** (`land`): preserve sheet ID `two-cities`, book title(s) [“Recalled to Life”, “The Golden Thread”, “The Track of a Storm”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `britain`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `a-tale-of-two-cities` | A Tale of Two Cities | Charles Dickens | Project Gutenberg 98 · Three books | `direct` | `two-cities` | 56 / 56 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `a-tale-of-two-cities` — *A Tale of Two Cities*
- **Research question:** How can Manette help free Darnay and then appear among his accusers?
- **Current opening:** Manette’s prison name directs Defarge to cell 105. Defarge tells the tribunal he found the paper behind a chimney stone and hands it to the President. Dickens leaves the reader unnamed.
- **Stated reading limit:** Dickens leaves the reader of the paper unnamed. The accusers extend guilt to the next generation.
- **`work.field` (clean):** `Encounters and relationships` — Dickens · Project Gutenberg 98 · Book II, chapter 6 · primary text (<https://www.gutenberg.org/files/98/98-h/98-h.htm#link2H_4_0014>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **12 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/expansion/tale-two-cities.json` | 74.8 KiB | JSON keys: title, targets[1], confidence, summary, conventions{4}, edition, sourceHtmlSha256, sources[45], citations[45], gazetteer[44] |
| `research/expansion/tale-two-cities.md` | 11.9 KiB | A Tale of Two Cities · Reading the braid · Projection tests · Evidence and limits · Scene register |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/unification-v2/law.json` | 29.1 KiB | JSON keys: id, ordinal, title, domain, targets[9], citations[9], entries[12], summary, question, methodNote |
| `research/unification-v2/law.md` | 10.0 KiB | Labyrinths of Law & Bureaucracy · Atlas 23 · Power & Institutions · Read in four passes · What each authority does · Projection and acceptance · Evidence limits · Destination register |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |
| `research/verification/legacy-expansion-oracles.json` | 170.2 KiB | JSON keys: title, targets[12], summary, confidence, wave, cohort, coverage[12], counts{11}, contract{7}, operators{9} |
| `research/verification/legacy-expansion-oracles.md` | 8.3 KiB | Wave 5 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/britain.md#tale-two-cities`](../../docs/briefs/britain.md#tale-two-cities) (**A Tale of Two Cities**).
- **Brief header:** **Works** `a-tale-of-two-cities` · **Sheet** `two-cities` new · **Form** city map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > London on the left and Paris on the right, drawn to one scale, face each other across a narrow middle panel that holds the road between them. Each city has the same set of places: a bank, a court, a prison, a home, a crowd. In London they are drawn in ink. In Paris the same kinds of place are stained red: wine running in the gutter of Saint Antoine, a word written on a wall in it, the Bastille, the guillotine. Darnay is tried in both cities. Carton walks in both.
  > **Why this one.** The title is the picture. Dickens pairs the cities chapter by chapter, and the plot moves people between them along one road. At one scale the reader can compare the walks that matter: from Soho to the Old Bailey, and from La Force to the guillotine.
- **Composition note:** Chart `land`, `survey` true, `layout` urban, `"panels": { "x": [560, 840] }`. Write “Scales differ” under the title: the two cities share one scale, the road does not.
- **Brief completion cues:**
  > - London and Paris have the same scale bar, and the two panels can be compared street for street.
  > - Red appears in Paris only, in four places.
  > - Darnay can be found at three trials: one in London, two in Paris.
  > - Choosing “The Track of a Storm” lights the road and Paris, and leaves London dark except Soho and the Temple.
  > - Every estimate has a dashed badge and a note that says which district Dickens gives.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/tale-two-cities.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 15 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wall_of_the_Fermiers_g%C3%A9n%C3%A9raux` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/La_Force_Prison` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Place_de_la_Concorde` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Route_nationale_1` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dover` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calais` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Beauvais` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vauxhall_Gardens` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Moulin_de_la_Galette` |
| Sheet `two-cities` | data/two-cities/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London_Bridge` |
| Sheet `two-cities` | data/two-cities/book-02.json (“The Golden Thread”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vauxhall_Gardens` |
| Sheet `two-cities` | data/two-cities/book-03.json (“The Track of a Storm”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wall_of_the_Fermiers_g%C3%A9n%C3%A9raux` |
| Sheet `two-cities` | data/two-cities/book-03.json (“The Track of a Storm”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Route_nationale_1` |
| Sheet `two-cities` | data/two-cities/book-03.json (“The Track of a Storm”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/La_Force_Prison` |
| Sheet `two-cities` | data/two-cities/book-03.json (“The Track of a Storm”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Place_de_la_Concorde` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/tale-two-cities.json`, create `.scratch/tale-two-cities/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~24 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `two-cities` | `land` (survey) | `orig` | **P2 (thin)** | `273,799 B` | `74,602 B` | `135,825 B` | `1.000` | 10 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `two-cities` — Two Cities (P2, `land`, survey)

- **Directory:** `data/two-cities/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** London and Paris at one scale. The streets are from plans of the period. Dickens names the bank, the courts, the prisons and the quarters, but not the street-corner in Soho, the wine-shop or the lodging, so these are placed in the districts he names. The road between is drawn smaller. The ground rises at Ludgate Hill i…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `273,799 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `17` | `>= 8` | ok | PASS |
| `stops` | `71` | `>= 60` | ok | PASS |
| `passages` | `49` | `>= 30` | ok | PASS |
| `sources` | `17` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 18 (4 major) · estimates: 13 · regions: 5 · titles: 67 · details: 0 · rivers: 0, hills: 4, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Recalled to Life | 3 | 14 | 14 | 3 | Populated (verify full-arc & ending) |
| `book-02.json` | The Golden Thread | 7 | 19 | 19 | 3 | Populated (verify full-arc & ending) |
| `book-03.json` | The Track of a Storm | 7 | 38 | 38 | 6 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `two-cities` (1 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 2 places: “Vauxhall Gardens”, “The Abbaye”

**Visual Quality & Composition Standard for `two-cities` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `two-cities`:**
1. **Eradicate all 15 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/tale-two-cities.json`.
2. **Protect hard `p25` byte floor**: currently `273,799 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (1 total: Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/tale-two-cities patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/britain.json`, `data/plates/britain.json`, `docs/readings/britain.md`, and every existing file in `data/two-cities/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/tale-two-cities/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/two-cities/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/tale-two-cities.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/two-cities.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: two-cities (land)
/usr/bin/python3 tools/preview.py --spec data/two-cities/map.json --out .scratch/two-cities/full
/usr/bin/python3 tools/preview.py --spec data/two-cities/map.json --crop 0,0,700,480 --out .scratch/two-cities/nw
/usr/bin/python3 tools/preview.py --spec data/two-cities/map.json --crop 700,0,700,480 --out .scratch/two-cities/ne
/usr/bin/python3 tools/preview.py --spec data/two-cities/map.json --crop 0,480,700,480 --out .scratch/two-cities/sw
/usr/bin/python3 tools/preview.py --spec data/two-cities/map.json --crop 700,480,700,480 --out .scratch/two-cities/se
/usr/bin/python3 tools/preview.py two-cities --reader --out .scratch/two-cities/reader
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
}' two-cities

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/two-cities/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/two-cities/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/two-cities.test.js

# 8. Validate patches/tale-two-cities.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/tale-two-cities.json","utf8"));
if(p.group!=="tale-two-cities")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/tale-two-cities.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/britain.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `two-cities` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/tale-two-cities/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/tale-two-cities.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/tale-two-cities.json` (NEVER `tools/kit/write.js` or shared register files).
