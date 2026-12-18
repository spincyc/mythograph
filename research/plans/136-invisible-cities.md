# Plan 136: Invisible Cities (`invisible-cities`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `136 / 146` |
| **Source Group** | `invisible-cities` (Invisible Cities) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **20 file occurrence(s)** across 10 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/invisible-cities.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#invisible-cities`](../../docs/briefs/media.md#invisible-cities) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/invisible-cities.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/invisible-cities/` | **P2 (thin)** | `book-01.json` (2.0 KiB), `geography.json` (67.2 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `71,221 B` |

- **Group Focused Test(s):** `tests/invisible-cities.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/invisible-cities.json` (write `{"group":"invisible-cities"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/invisible-cities.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`invisible-cities`** (`diagram:board`): preserve sheet ID `invisible-cities`, book title(s) [“Invisible Cities”], and every valid existing ID (62 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `invisible-cities` | Invisible Cities | Italo Calvino | William Weaver’s English translation · Chapter V | `direct` | `invisible-cities` / Invisible Cities | 62 / 62 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `invisible-cities` — *Invisible Cities*
- **Research question:** What stays behind when a household moves in the two cities flanking Baucis?
- **Current opening:** In chapter V, Ersilia’s strings survive dismantled houses. In Leandra the Penates follow families while the Lares stay with houses. The cities flank Baucis in reading order alone.
- **Stated reading limit:** Ersilia and Leandra are equally far from Baucis in the sequence of descriptions. Their physical separation is unknown.
- **`work.field` (clean):** `Descent and its limits` — Italo Calvino, Invisible Cities, tr. William Weaver (Harcourt Brace, 1974), chapter IX, Hidden Cities 4, pp. 159–160; checked against an unofficial scan (unlinked print)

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
| `research/expansion-v2/invisible-cities.json` | 73.4 KiB | JSON keys: title, targets[1], summary, confidence, scope, conventions{4}, sources[3], citations[3], readingIndex[73], gazetteer[68] |
| `research/expansion-v2/invisible-cities.md` | 4.6 KiB | Invisible Cities · Reading the diagonals · A reversible index · The authority of the frame · Views to build · Fifty-five addresses · matrix · What counts as another city? · epistemic · Three networks with different persistence · flow · Sources and limits |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#invisible-cities`](../../docs/briefs/media.md#invisible-cities) (**Invisible Cities**).
- **Brief header:** **Works** `invisible-cities` · **Sheet** `invisible-cities` new · **Form** board · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Fifty-five small cities, each drawn as a tiny emblem, step down the sheet from the top left to the bottom right. Across is the order of the book, nine chapters. Down are Calvino’s eleven kinds of city, from Cities & Memory at the top to Hidden Cities at the bottom. Each kind has five cities, and the book deals them out in a fixed pattern, so the cities fall into a band of short diagonal steps, with a triangle at each end. Above the band, in the empty space, are the things Marco Polo and Kublai Khan talk over between the cities: a bag of objects, a bridge, a canal, a chessboard, an atlas.
  > **Why this one.** Calvino built the book on this pattern, and it is easy to miss while reading. A map cannot help: the cities have no positions. The board shows the one real structure in the book, and the drawings let each city be what it is.
- **Composition note:** Across: chapters, in reading order. Down: kinds.
- **Brief completion cues:**
  > - Squinting, a reader sees a band stepping down from the top left to the bottom right, with a triangle at each end.
  > - Each row holds five emblems, in the series’ own order from left to right.
  > - No two names collide, and no name runs into an emblem.
  > - Vermilion appears only on the chapter rules and the frame objects.
  > - With the names covered, a reader can still pick out Octavia’s net, Valdrada’s reflection and Baucis on its stilts.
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Invisible%20Cities%20Italo%20Calvino` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 20 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Invisible_Cities#Structure` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-1` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-2` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-3` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-4` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-5` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-6` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-7` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-8` |
| Sheet `invisible-cities` | data/invisible-cities/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-9` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Invisible_Cities#Structure` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-1` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-2` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-3` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-4` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-5` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-6` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-7` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-8` |
| Sheet `invisible-cities` | data/invisible-cities/book-01.json (“Invisible Cities”) -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/invisible-cities/chapter-9` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/invisible-cities.json`, create `.scratch/invisible-cities/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~24 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `invisible-cities` | `diagram:board` | `orig` | **P2 (thin)** | `71,221 B` | `23,148 B` | `29,005 B` | `1.000` | 10 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `invisible-cities` — Invisible Cities (P2, `diagram:board`)

- **Directory:** `data/invisible-cities/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Fifty-five cities, eleven kinds, nine chapters
- **Current Sheet Note:** Each city belongs to one of eleven series of five. Calvino dealt them out so that each chapter from II to VIII takes one city from each of five series, as one series ends and a new one begins. Chapters I and IX hold the opening and the closing of the pattern. Read in order, the cities step down this sheet. Between the …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `71,221 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `216` | `>= 50` | ok | PASS |
| `sources` | `23` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** primitives: 216, mark types (3): shape, link, text, sourced claims: 62.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Invisible Cities | 0 | 0 | 0 | 23 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `invisible-cities` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `invisible-cities`:**
1. **Eradicate all 20 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/invisible-cities.json`.
2. **Protect hard `p25` byte floor**: currently `71,221 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/invisible-cities patches
git status --short
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/invisible-cities/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/invisible-cities/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/invisible-cities/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/invisible-cities.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/invisible-cities.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: invisible-cities (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/invisible-cities/map.json --out .scratch/invisible-cities/full
/usr/bin/python3 tools/preview.py --spec data/invisible-cities/map.json --crop 0,0,700,480 --out .scratch/invisible-cities/nw
/usr/bin/python3 tools/preview.py --spec data/invisible-cities/map.json --crop 700,0,700,480 --out .scratch/invisible-cities/ne
/usr/bin/python3 tools/preview.py --spec data/invisible-cities/map.json --crop 0,480,700,480 --out .scratch/invisible-cities/sw
/usr/bin/python3 tools/preview.py --spec data/invisible-cities/map.json --crop 700,480,700,480 --out .scratch/invisible-cities/se
/usr/bin/python3 tools/preview.py invisible-cities --reader --out .scratch/invisible-cities/reader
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
}' invisible-cities

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/invisible-cities/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/invisible-cities/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/invisible-cities.test.js

# 8. Validate patches/invisible-cities.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/invisible-cities.json","utf8"));
if(p.group!=="invisible-cities")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/invisible-cities.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `invisible-cities` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/invisible-cities/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/invisible-cities.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/invisible-cities.json` (NEVER `tools/kit/write.js` or shared register files).
