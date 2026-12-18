# Plan 088: Rashomon (`rashomon`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `088 / 146` |
| **Source Group** | `rashomon` (Rashomon) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.940`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **2 file occurrence(s)** across 1 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/rashomon.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#rashomon`](../../docs/briefs/media.md#rashomon) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/rashomon.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/rashomon/` | **P1 (thin)** | `book-01.json` (9.8 KiB), `geography.json` (236.4 KiB), `map.json` (0.4 KiB), `passages.json` (1.6 KiB), `places.json` (5.6 KiB) | `259,908 B` |

- **Group Focused Test(s):** `tests/rashomon.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/rashomon.json` (write `{"group":"rashomon"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/rashomon.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`rashomon`** (`elevation`): preserve sheet ID `rashomon`, book title(s) [“Rashomon”], and every valid existing ID (6 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `rashomon` | Rashomon | Akira Kurosawa and Shinobu Hashimoto | 1950 · English continuity script · Shots 1–407 | `direct` | `rashomon` / Rashomon | 43 / 43 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `rashomon` — *Rashomon*
- **Research question:** Which witnesses agree about who freed the husband, then part company over his death?
- **Current opening:** At shots 251–252 the wife moves offscreen, then reports fainting. The English continuity script credits the woodcutter during her testimony at 234 and the commoner for the account of watching from cover at 310. Both labels warrant scrutiny.
- **Stated reading limit:** Agreement about the release cannot settle the death. The printed speaker labels at shots 234 and 310 are also in doubt.
- **`work.field` (clean):** `Kinds and names` — Rashomon · English continuity script, shots 69, 96 and 373, published in Donald Richie, ed., Rashomon: Akira Kurosawa, Director (Rutgers University Press, 1987); checked against an unofficial copy that names no edition (unlinked print)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **14 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/diagrams-v3/blocking.json` | 48.5 KiB | JSON keys: title, grammar, number, summary, confidence, targets[3], baseline, citations[6], schema{5}, datasets[3] |
| `research/diagrams-v3/blocking.md` | 6.7 KiB | 19 · Blocking · Read the three experiments · Compile each snapshot · Layout and controls |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/expansion-v2/rashomon.json` | 46.5 KiB | JSON keys: title, targets[1], summary, confidence, scope, sources[3], citations[3], conventions{5}, gazetteer[9], topology[8] |
| `research/expansion-v2/rashomon.md` | 5.7 KiB | Rashomon · Four accounts and a fifth voice · The question the camera cannot settle · Two cuts that change the graph · A second shot count · Plates and acceptance checks · Who speaks for whom? · How do versions agree in part? · When does an utterance cross a cut? |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#rashomon`](../../docs/briefs/media.md#rashomon) (**Rashomon**).
- **Brief header:** **Works** `rashomon` · **Sheet** `rashomon` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > A folding screen of four tall leaves, with the same clearing in the woods painted on each by a different hand. The bandit paints it in fat black strokes under a glaring sun. The wife paints it pale and leaves a white hole in the middle. The dead man paints it at dusk, almost empty. The woodcutter draws it in thin, plain, clumsy lines. Below the screen runs the white sand of the court where three of them knelt to tell it. Below that stands the ruined gate in black rain, where the fourth is made to.
  > **Why this one.** The film has three sets, and Kurosawa stacked them: rain, court, wood. The picture stacks them too. The story is that one patch of ground, one rope, one dagger and one body give four deaths. Draw the ground once and the deaths four times, and any reader will start to compare.
- **Composition note:** | Part | Box (x, y, w, h) | What it holds | | --- | --- | --- | | Leaf 1 | 40, 36, 318, 430 | Tajomaru, the bandit | | Leaf 2 | 374, 36, 318, 430 | The wife | | Leaf 3 | 708, 36, 318, 430 | The husband, through a medium | | Leaf 4 | 1042, 36, 318, 430 | The woodcutter | | Court | 40, 482, 1320, 104 | White sand and a long low wall. One teller kneels under each of the first three leaves. | | Gate | 436, 606, 528, 330 | The gate from the front, 16 units to a metre | | Things found | 40, 606, 376,
- **Brief completion cues:**
  > - Covering the titles, a reader can say which leaf is by the boaster and which by the dead man.
  > - The cedar, stump and bush sit at the same place on all four leaves.
  > - Dull red appears only on daggers, three filled and one empty.
  > - The table has four rows and four columns, all filled.
  > - The baby is in two places: behind the partition and going home.
  > - Nobody is drawn being raped, and the note says it happened.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern Editions & Multi-Witness Corroboration**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Rashomon%20Akira%20Kurosawa%20and%20Shinobu%20Hashimoto` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 2 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `rashomon` | data/rashomon/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rashomon` |
| Sheet `rashomon` | data/rashomon/book-01.json (“Rashomon”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rashomon` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/rashomon.json`, create `.scratch/rashomon/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `rashomon` | `elevation` | `orig` | **P1 (thin)** | `259,908 B` | `203,295 B` | `292,050 B` | `0.940` | 1 | 2 deficit(s): stops: 21 < 30; weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `rashomon` — Four Clearings (P1, `elevation`)

- **Directory:** `data/rashomon/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.940` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** The ground is the same in all four pictures. The people on it are placed as each teller tells it. In every version the bandit has already raped the wife. The film never says who is right, and neither does this drawing. The gate’s size is that of the set built in Kyoto. At the gate, 16 units stand for a metre. The trees…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `259,908 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1264` | `>= 350` | ok | PASS |
| `routes` | `6` | `>= 6` | ok | PASS |
| `stops` | `21` | `>= 30` | **+9 needed** | **FAIL** |
| `passages` | `15` | `>= 15` | ok | PASS |
| `sources` | `7` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 21 < 30`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 6 (3 major) · estimates: 15 · regions: 8 · titles: 44 · details: 13 · structures: 1264, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Rashomon | 6 | 21 | 21 | 6 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `rashomon` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `rashomon`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/rashomon.json`.
2. **Expand grounded stops (+9 minimum, from 21 to >=30)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Protect hard `p25` byte floor**: currently `259,908 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/rashomon patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/rashomon/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/rashomon/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/rashomon/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/rashomon.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/rashomon.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: rashomon (elevation)
/usr/bin/python3 tools/preview.py --spec data/rashomon/map.json --out .scratch/rashomon/full
/usr/bin/python3 tools/preview.py --spec data/rashomon/map.json --crop 0,0,700,480 --out .scratch/rashomon/nw
/usr/bin/python3 tools/preview.py --spec data/rashomon/map.json --crop 700,0,700,480 --out .scratch/rashomon/ne
/usr/bin/python3 tools/preview.py --spec data/rashomon/map.json --crop 0,480,700,480 --out .scratch/rashomon/sw
/usr/bin/python3 tools/preview.py --spec data/rashomon/map.json --crop 700,480,700,480 --out .scratch/rashomon/se
/usr/bin/python3 tools/preview.py rashomon --reader --out .scratch/rashomon/reader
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
}' rashomon

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/rashomon/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/rashomon/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/rashomon.test.js

# 8. Validate patches/rashomon.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/rashomon.json","utf8"));
if(p.group!=="rashomon")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/rashomon.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `rashomon` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/rashomon/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/rashomon.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/rashomon.json` (NEVER `tools/kit/write.js` or shared register files).
