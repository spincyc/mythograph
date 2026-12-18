# Plan 068: The Master and Margarita (`master-and-margarita`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `068 / 146` |
| **Source Group** | `master-and-margarita` (The Master and Margarita) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.867`) |
| **Subject / Category** | `europe` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/europe.json`) |
| **Blocked Citations to Eradicate** | **2 file occurrence(s)** across 1 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/master-and-margarita.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/europe.md#master-and-margarita`](../../docs/briefs/europe.md#master-and-margarita) |
| **Readings Guide** | `docs/readings/europe.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/master-and-margarita.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/master-and-margarita/` | **P1 (thin)** | `book-01.json` (17.5 KiB), `geography.json` (416.3 KiB), `land.json` (56.5 KiB), `map.json` (0.4 KiB), `passages.json` (4.1 KiB), `places.json` (6.2 KiB) | `513,100 B` |

- **Group Focused Test(s):** `tests/master-and-margarita.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/master-and-margarita.json` (write `{"group":"master-and-margarita"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/europe.json`, `data/works/europe.json`, `docs/readings/europe.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/master-and-margarita.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`master-and-margarita`** (`land`): preserve sheet ID `master-and-margarita`, book title(s) [“The Master and Margarita”], and every valid existing ID (22 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `europe`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-master-and-margarita` | The Master and Margarita | Mikhail Bulgakov | Russian text · Moscow, 1984 | `direct` | `master-and-margarita` / The Master and Margarita | 46 / 46 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-master-and-margarita` — *The Master and Margarita*
- **Research question:** How can one cavalry crossing have two hours and two dawns share a sentence?
- **Current opening:** Pilate heads for the garden around ten just after the cavalry passes. Woland repeats the hour during a Moscow evening. Chapter 16 places both the crossing and Pilate’s proclamation near noon.
- **Stated reading limit:** The two hour readings conflict. The shared sentence connects a scene to its reader without establishing that the two dawns coincide.
- **`work.field` (clean):** `Encounters and relationships` — Bulgakov · Russian text, Moscow 1984 · chapter 2, pp. 32–33 (<https://www.bulgakov.ru/pdf/Master-i-Margarita.pdf#page=32>)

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
| `research/expansion-v2/master-and-margarita.json` | 41.8 KiB | JSON keys: title, targets[1], summary, confidence, sources[3], citations[3], scope, conventions{4}, readingIndex{2}, gazetteer[26] |
| `research/expansion-v2/master-and-margarita.md` | 12.8 KiB | The Master and Margarita · The hour repeated, the dawn reread · Three ways into the other history · A positive test for simultaneity · Reading keys and limits · Proposed plates · When two dawns touch · Three storms and two awakenings · Who claims the apartment? |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/europe.md#master-and-margarita`](../../docs/briefs/europe.md#master-and-margarita) (**The Master and Margarita**).
- **Brief header:** **Works** `the-master-and-margarita` · **Sheet** `master-and-margarita` new · **Form** city map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Central Moscow on a night of full moon, in the 1930s, between the Garden Ring and the river. One yellow line crosses it: Margarita’s flight on a floor brush, out of her window in the Arbat lanes. Every place where Woland’s party does damage is marked: the ponds where the tram turns, the flat at 302-bis, the Variety, the writers’ restaurant, the foreign-currency shop, the terrace from which they watch it all burn. Beside the map stands the house at 302-bis cut open, with a ballroom far larger than the building opening out of Flat No. 50. Below that, the other city of the book: Yershalaim on one day in Nisan, with the palace, the hill and the garden.
  > **Why this one.** The book is two cities that echo each other: a storm, a full moon and a death in each. Its Moscow is a real city, walked street by street, with invented names laid over real houses. Readers still go to Patriarch’s Ponds and climb the stairs at Bolshaya Sadovaya 10. A map that gets the addresses right, and a cutaway that shows a flat bigger inside than out, could belong to no other novel.
- **Composition note:** North is up. Use this rule for every real place in the Moscow map: **x = 14 + (longitude − 37.570) × 14,900 and y = 14 + (55.7720 − latitude) × 26,500**. One hundred units are 420 metres. Take streets, the river and the boulevards from OpenStreetMap with its licence line, and change them as Traps says.
- **Brief completion cues:**
  > - Cover the title: the tram turn at the ponds, the yellow flight over the Arbat and the ballroom inside a flat name the book.
  > - Every Moscow place sits within ten units of its coordinate, and every guess says so.
  > - Yellow appears only for Margarita.
  > - The ballroom is visibly larger than the house that holds it.
  > - Choosing “Margarita, the flight” lights her house, the Dramlit House and 302-bis.
  > - Yershalaim shows all seven places in the table, with Bald Mountain outside the walls.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern / Mid-20th-Century Edition Research (with Open-Archive Checks Where Public Domain Applies)**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Master%20and%20Margarita%20Mikhail%20Bulgakov` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 2 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `master-and-margarita` | data/master-and-margarita/geography.json -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-master-and-margarita/` |
| Sheet `master-and-margarita` | data/master-and-margarita/book-01.json (“The Master and Margarita”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/the-master-and-margarita/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/master-and-margarita.json`, create `.scratch/master-and-margarita/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~30 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `master-and-margarita` | `land` (survey) | `orig` | **P1 (thin)** | `513,100 B` | `74,602 B` | `135,825 B` | `0.867` | 1 | 3 deficit(s): stops: 36 < 60; passages: 26 < 30; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `master-and-margarita` — Moscow and Yershalaim (P1, `land`, survey)

- **Directory:** `data/master-and-margarita/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.867` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Bulgakov sets his Moscow chapters on real streets and gives invented names to real buildings. The places are drawn where the book and its readers put them. Where guides disagree, the place is marked as a guess. Yershalaim is drawn as Bulgakov describes it, not as the city was. Buildings are enlarged. The ballroom, flat…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `513,100 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `10` | `>= 8` | ok | PASS |
| `stops` | `36` | `>= 60` | **+24 needed** | **FAIL** |
| `passages` | `26` | `>= 30` | **+4 needed** | **FAIL** |
| `sources` | `20` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 36 < 60`
- `passages: 26 < 30`
- `weak_citation: litcharts.com`

**Current Content Inventory:** places/settlements: 22 (5 major) · estimates: 4 · regions: 6 · titles: 69 · details: 0 · rivers: 2, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Master and Margarita | 10 | 36 | 36 | 18 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `master-and-margarita` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `master-and-margarita`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/master-and-margarita.json`.
2. **Expand grounded stops (+24 minimum, from 36 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+4 minimum, from 26 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Protect hard `p25` byte floor**: currently `513,100 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/master-and-margarita patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/europe.json`, `data/plates/europe.json`, `docs/readings/europe.md`, and every existing file in `data/master-and-margarita/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/master-and-margarita/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/master-and-margarita/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/master-and-margarita.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/master-and-margarita.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: master-and-margarita (land)
/usr/bin/python3 tools/preview.py --spec data/master-and-margarita/map.json --out .scratch/master-and-margarita/full
/usr/bin/python3 tools/preview.py --spec data/master-and-margarita/map.json --crop 0,0,700,480 --out .scratch/master-and-margarita/nw
/usr/bin/python3 tools/preview.py --spec data/master-and-margarita/map.json --crop 700,0,700,480 --out .scratch/master-and-margarita/ne
/usr/bin/python3 tools/preview.py --spec data/master-and-margarita/map.json --crop 0,480,700,480 --out .scratch/master-and-margarita/sw
/usr/bin/python3 tools/preview.py --spec data/master-and-margarita/map.json --crop 700,480,700,480 --out .scratch/master-and-margarita/se
/usr/bin/python3 tools/preview.py master-and-margarita --reader --out .scratch/master-and-margarita/reader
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
}' master-and-margarita

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/master-and-margarita/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/master-and-margarita/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/master-and-margarita.test.js

# 8. Validate patches/master-and-margarita.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/master-and-margarita.json","utf8"));
if(p.group!=="master-and-margarita")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/master-and-margarita.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/europe.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `master-and-margarita` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/master-and-margarita/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/master-and-margarita.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/master-and-margarita.json` (NEVER `tools/kit/write.js` or shared register files).
