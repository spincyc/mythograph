# Plan 057: Wuthering Heights (`wuthering-heights`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `057 / 146` |
| **Source Group** | `wuthering-heights` (Wuthering Heights) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.796`) |
| **Subject / Category** | `britain` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/britain.json`) |
| **Blocked Citations to Eradicate** | **2 file occurrence(s)** across 1 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/wuthering-heights.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/britain.md#wuthering-heights`](../../docs/briefs/britain.md#wuthering-heights) |
| **Readings Guide** | `docs/readings/britain.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/wuthering-heights.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/wuthering-heights/` | **P1 (thin)** | `book-01.json` (1.9 KiB), `geography.json` (74.9 KiB), `map.json` (0.4 KiB), `places.json` (0.3 KiB) | `79,214 B` |

- **Group Focused Test(s):** `tests/wuthering-heights.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/wuthering-heights.json` (write `{"group":"wuthering-heights"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/britain.json`, `data/works/britain.json`, `docs/readings/britain.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/wuthering-heights.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`wuthering-heights`** (`genealogy`): preserve sheet ID `wuthering-heights`, book title(s) [“Wuthering Heights”], and every valid existing ID (16 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `britain`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `wuthering-heights` | Wuthering Heights | Emily Brontë | Project Gutenberg 768 · Chapters I–XXXIV | `direct` | `wuthering-heights` / Wuthering Heights | 63 / 63 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `wuthering-heights` — *Wuthering Heights*
- **Research question:** How can three names on one window ledge fit two Catherines?
- **Current opening:** In XIV Nelly calls Isabella Mrs Heathcliff. Lockwood closes the chapter thinking of the younger Catherine Heathcliff, long before Nelly recounts her marriage in XXVIII. The scratches alone establish no marriage.
- **Stated reading limit:** The scratches alone prove no marriage. The child at the window in Lockwood’s dream has no secure place in this family tree.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg 768 · XII, torn pillow, and XIV, Nelly’s visit and Lockwood’s closing reflection · novel (<https://www.gutenberg.org/files/768/768-h/768-h.htm>)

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
| `research/blueprints/wuthering-heights.json` | 67.1 KiB | JSON keys: id, title, baseline, starter, summary, confidence, evidence{4}, edition, citations[1], cartography{3} |
| `research/blueprints/wuthering-heights.md` | 4.1 KiB | Wuthering Heights · Reading the ledge · Reading the sheets · Two orders for one record · Compilation and checks |
| `research/cartography-v2/proj-europe-london-paris.json` | 52.1 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-europe-london-paris.md` | 6.9 KiB | London, Paris and the road to the Alps · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/diagrams-v4/recursion.json` | 37.2 KiB | JSON keys: id, number, grammar, title, summary, confidence, targets[3], baseline, citations[2], policy{4} |
| `research/diagrams-v4/recursion.md` | 6.2 KiB | Recursion / Where does the listener return? · Count acts of telling · Compile one event stream · Three rehearsals · Draw and navigate |
| `research/expansion-v3/wuthering-heights.json` | 58.4 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[1], reading[34], places[13], cast[15], relations[15] |
| `research/expansion-v3/wuthering-heights.md` | 5.2 KiB | Wuthering Heights · The two Catherines · Reading the house · Which event comes first? · Three plates and a route · Evidence limits |
| `research/studies-v2/frames.json` | 41.7 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[9], sections[6], rows[38], plates[3], ledgers[6] |
| `research/studies-v2/frames.md` | 22.9 KiB | Nested Frames & Recursive Narrators · Reading sequence · At dawn, whose sentence breaks? · Two listeners for the barber · A listener asks for more · The subject takes the pen · The letter kept in the house · What a title page can prove |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/britain.md#wuthering-heights`](../../docs/briefs/britain.md#wuthering-heights) (**Wuthering Heights**).
- **Brief header:** **Works** `wuthering-heights` · **Sheet** `wuthering-heights` new · **Form** family tree · **Order** A · **Size** M
- **Brief visual concept excerpt:**
  > Two houses four miles apart, and two families who marry across the gap twice. On the left are the Earnshaws of Wuthering Heights, on the right the Lintons of Thrushcross Grange. In the middle stands Heathcliff, black. He has no parents on the tree, only a dashed line from the Earnshaw children: a child brought home from the streets of Liverpool. From his card two black arrows rise, one to each house. Under each house a row of small chips names its owners in turn, and Heathcliff’s chip is the only black one in both rows. Across the top runs the window ledge Lockwood reads in the oak closet, with its three scratched names. Under them, the two Catherines show which names each of them bore. The mother was born an Earnshaw and married a Linton. The daughter was born a Linton, married a Heathcliff, and is to marry an Earnshaw.
  > **Why this one.** The book is a story of inheritance told by a servant to a tenant. A reader loses track of who is whose cousin, and how a foundling ends up owning both houses. A tree with the property beside it shows both at once. The names on the ledge are the book’s own diagram of it, and Lockwood reads them in chapter III, long before he can understand them.
- **Composition note:** Chart `genealogy`. Earnshaws left, Lintons right, Heathcliff in the middle. Generations run down. Cards 34 high. Heathcliff, both Catherines, Edgar, Hindley, Hareton and Linton Heathcliff get `major` and larger cards.
- **Brief completion cues:**
  > - At a squint, a black card in the middle reaches into both top corners.
  > - The three ledge names, and the dots and rings under them, can be read without the text.
  > - Catherine’s marriage line passes over Heathcliff, and her daughter’s two husbands stand on either side of her.
  > - Every year on a card follows from the text or is shown as “about”.
  > - Heathcliff’s chip is black in both owner rows, and nothing else is black.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/wuthering-heights.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 2 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `wuthering-heights` | data/wuthering-heights/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wuthering_Heights` |
| Sheet `wuthering-heights` | data/wuthering-heights/book-01.json (“Wuthering Heights”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wuthering_Heights` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/wuthering-heights.json`, create `.scratch/wuthering-heights/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `wuthering-heights` | `genealogy` | `orig` | **P1 (thin)** | `79,214 B` | `40,861 B` | `55,608 B` | `0.796` | 1 | 3 deficit(s): stops: 17 < 20; sources: 2 < 6; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `wuthering-heights` — Wuthering Heights: Two Houses (P1, `genealogy`)

- **Directory:** `data/wuthering-heights/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.796` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Mr Earnshaw brings home a foundling and names him Heathcliff after a son who died. Thirty years later Heathcliff holds both houses. At the Heights he takes possession on Hindley’s debts. At the Grange he claims the land after his son Linton dies. Nelly doubts his right to it. When Heathcliff dies, she collects rent for…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `79,214 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `17` | `>= 20` | **+3 needed** | **FAIL** |
| `sources` | `2` | `>= 6` | **+4 needed** | **FAIL** |
| `dirBytes` (structural) | `79,214 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 17 < 20`
- `sources: 2 < 6`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 16, unions: 6, houses: 3, edges: 3.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Wuthering Heights | 4 | 17 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `wuthering-heights` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `wuthering-heights`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wuthering-heights.json`.
2. **Expand grounded stops (+3 minimum, from 17 to >=20)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Expand primary bibliography (+4 minimum, from 2 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 16 (aim >=24 where text supports); houses 3 (aim >=4); edges 3 (aim >=11)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
5. **Protect hard `p25` byte floor**: currently `79,214 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
6. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Wuthering Heights”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
7. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/wuthering-heights patches
git status --short
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/britain.json`, `data/plates/britain.json`, `docs/readings/britain.md`, and every existing file in `data/wuthering-heights/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/wuthering-heights/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/wuthering-heights/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/wuthering-heights.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/wuthering-heights.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: wuthering-heights (genealogy)
/usr/bin/python3 tools/preview.py --spec data/wuthering-heights/map.json --out .scratch/wuthering-heights/full
/usr/bin/python3 tools/preview.py --spec data/wuthering-heights/map.json --crop 0,0,700,480 --out .scratch/wuthering-heights/nw
/usr/bin/python3 tools/preview.py --spec data/wuthering-heights/map.json --crop 700,0,700,480 --out .scratch/wuthering-heights/ne
/usr/bin/python3 tools/preview.py --spec data/wuthering-heights/map.json --crop 0,480,700,480 --out .scratch/wuthering-heights/sw
/usr/bin/python3 tools/preview.py --spec data/wuthering-heights/map.json --crop 700,480,700,480 --out .scratch/wuthering-heights/se
/usr/bin/python3 tools/preview.py wuthering-heights --reader --out .scratch/wuthering-heights/reader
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
}' wuthering-heights

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/wuthering-heights/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/wuthering-heights/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/wuthering-heights.test.js

# 8. Validate patches/wuthering-heights.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/wuthering-heights.json","utf8"));
if(p.group!=="wuthering-heights")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/wuthering-heights.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/britain.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `wuthering-heights` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/wuthering-heights/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/wuthering-heights.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/wuthering-heights.json` (NEVER `tools/kit/write.js` or shared register files).
