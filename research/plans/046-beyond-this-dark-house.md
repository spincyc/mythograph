# Plan 046: Beyond This Dark House (`beyond-this-dark-house`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `046 / 146` |
| **Source Group** | `beyond-this-dark-house` (Beyond This Dark House) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.565`) |
| **Subject / Category** | `kay` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/kay.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/beyond-this-dark-house.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/beyond-this-dark-house.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/kay.md#beyond-this-dark-house`](../../docs/briefs/kay.md#beyond-this-dark-house) |
| **Readings Guide** | `docs/readings/kay.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/beyond-this-dark-house.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/beyond-this-dark-house/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `geography.json` (28.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `29,615 B` |
| `data/beyond-this-dark-house-mathers/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `geography.json` (16.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `17,758 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/beyond-this-dark-house.js` — run `/usr/bin/node tools/generators/beyond-this-dark-house.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/beyond-this-dark-house.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/beyond-this-dark-house.json` (write `{"group":"beyond-this-dark-house"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kay.json`, `data/works/kay.json`, `docs/readings/kay.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/beyond-this-dark-house.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`beyond-this-dark-house`** (`diagram:board`): preserve sheet ID `beyond-this-dark-house`, book title(s) [“Beyond This Dark House”], and every valid existing ID (33 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`beyond-this-dark-house-mathers`** (`diagram:board`): preserve sheet ID `beyond-this-dark-house-mathers`, book title(s) [“Beyond This Dark House”], and every valid existing ID (17 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `kay`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `beyond-this-dark-house` | Beyond This Dark House | Guy Gavriel Kay | Poetry collection · Night Drive · Author’s posted text | `direct` | `beyond-this-dark-house` / Beyond This Dark House | 29 / 29 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `beyond-this-dark-house` — *Beyond This Dark House*
- **Research question:** When does the reader recognize the father in the way his son drives?
- **Current opening:** Kay’s posted Night Drive shows the son steering in stanza 8 and recalls his father doing likewise in 13. For Being Orpheus, excerpts support a shared voice but leave the precise shift uncertain. Guinevere’s perspective comes through criticism.
- **Stated reading limit:** The present drive is in autumn. The remembered ride allows summer or autumn. Line numbers follow the posted poem.
- **`work.field` (clean):** `Development and transformation` — Guy Gavriel Kay · Father’s Day · Night Drive, stanzas 2–3 · authorized poem (<https://brightweavings.com/journal/2016/06/19/fathers-day/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **2 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/kay/beyond-this-dark-house.json` | 17.9 KiB | JSON keys: id, title, baseline, summary, targets[2], confidence, sources{10}, anchors[29], edition{6}, readings[2] |
| `research/kay/beyond-this-dark-house.md` | 9.3 KiB | Beyond This Dark House / Two ways of returning · A score for two elegies · What belongs to the book · Evidence register · Replay |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/kay.md#beyond-this-dark-house`](../../docs/briefs/kay.md#beyond-this-dark-house) (**Beyond This Dark House**).
- **Brief header:** **Works** `beyond-this-dark-house` · **Sheet** `night-drive` new · **Form** city map · **Order** C · **Size** S
- **Brief visual concept excerpt:**
  > The south and centre of Winnipeg at night, from open map data, with one car’s route through it: the drive in “Night Drive: Elegy”, the first poem of the collection. Kay drives past the houses of his childhood after his father’s death, and each street brings back a memory. The streets the poem names are lit. Everything else is dark. A book of lyric poems has no other ground to draw, and this poem is the one Kay posted in full himself, on Father’s Day 2016.
- **Brief completion cues:**
  > - The eleven places stand on their real streets, lit, in a dark city.
  > - Each has a note of two sentences in plain words and the line numbers.
  > - Nothing invented: no house numbers, no hospital name.
  > - The title box says “Night Drive”, “Beyond This Dark House”, “Guy Gavriel Kay”.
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Beyond%20This%20Dark%20House%20Guy%20Gavriel%20Kay` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/beyond-this-dark-house.json`, create `.scratch/beyond-this-dark-house/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~22 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `beyond-this-dark-house` | `diagram:board` | `new` | **P1 (thin)** | `29,615 B` | `23,148 B` | `29,005 B` | `0.625` | 0 | 1 deficit(s): sources: 1 < 4 |
| `beyond-this-dark-house-mathers` | `diagram:board` | `new` | **P1 (thin)** | `17,758 B` | `23,148 B` | `29,005 B` | `0.565` | 0 | 3 deficit(s): spec: 44 < 50; sources: 1 < 4; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `beyond-this-dark-house-mathers` — The finish line (P1, `diagram:board`)

- **Directory:** `data/beyond-this-dark-house-mathers/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.565` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Night Drive · Winnipeg
- **Current Sheet Note:** Follow the named turns down the left in reading order. The arrows join continuous passages and gaps leave out unstated connections. Select the bicycle or car to connect two views of the race, forty years apart. The bicycle and car are emblems. Their shapes and positions are illustrative. The diagram gives no street bea…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,758 B` | **`23,148 B`** (p50: `29,005 B`) | **+5,390 B needed** | **FAIL** |
| `spec` | `44` | `>= 50` | **+6 needed** | **FAIL** |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `spec: 44 < 50`
- `sources: 1 < 4`
- `dirBytes: 17758 < historical p25 23148`

**Current Content Inventory:** primitives: 44, mark types (7): band, rule, text, dot, link, shape, card, sourced claims: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Beyond This Dark House | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `beyond-this-dark-house-mathers` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `beyond-this-dark-house-mathers`:**
1. **Expand composed board primitives (+6 minimum, from 44 to >=50)**: add meaningful visual marks across `>= 2` mark types (bands, rules, cards, dots, links, shapes, key) with sourced interactive claims (`id`, `note`, `locator`, `refs`), keeping text `>= 11` and cards collision-free.
2. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+5,390 B minimum, from 17,758 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `beyond-this-dark-house` — At the wheel (P1, `diagram:board`)

- **Directory:** `data/beyond-this-dark-house/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.625` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Winnipeg · Fifteen stanzas
- **Current Sheet Note:** Read across in stanza order. Each large mark opens a passage. Select either wheel to compare the two drivers. The blue arc joins the last stanza to the first. Rows distinguish tonight’s drive from recollection, family accounts and guesswork. The wheels illustrate a gesture. Kay leaves the cars’ appearance and the choic…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,615 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `120` | `>= 50` | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`

**Current Content Inventory:** primitives: 120, mark types (6): band, shape, text, link, rule, dot, sourced claims: 33.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Beyond This Dark House | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `beyond-this-dark-house` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `beyond-this-dark-house`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `29,615 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/beyond-this-dark-house patches
git status --short
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kay.json`, `data/plates/kay.json`, `docs/readings/kay.md`, and every existing file in `data/beyond-this-dark-house/`, `data/beyond-this-dark-house-mathers/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/beyond-this-dark-house/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/beyond-this-dark-house.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/beyond-this-dark-house.js
   git diff --stat
   /usr/bin/node tools/generators/beyond-this-dark-house.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/beyond-this-dark-house.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/beyond-this-dark-house.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: beyond-this-dark-house-mathers (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house-mathers/map.json --out .scratch/beyond-this-dark-house-mathers/full
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house-mathers/map.json --crop 0,0,700,480 --out .scratch/beyond-this-dark-house-mathers/nw
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house-mathers/map.json --crop 700,0,700,480 --out .scratch/beyond-this-dark-house-mathers/ne
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house-mathers/map.json --crop 0,480,700,480 --out .scratch/beyond-this-dark-house-mathers/sw
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house-mathers/map.json --crop 700,480,700,480 --out .scratch/beyond-this-dark-house-mathers/se
/usr/bin/python3 tools/preview.py beyond-this-dark-house-mathers --reader --out .scratch/beyond-this-dark-house-mathers/reader
# Sheet: beyond-this-dark-house (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house/map.json --out .scratch/beyond-this-dark-house/full
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house/map.json --crop 0,0,700,480 --out .scratch/beyond-this-dark-house/nw
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house/map.json --crop 700,0,700,480 --out .scratch/beyond-this-dark-house/ne
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house/map.json --crop 0,480,700,480 --out .scratch/beyond-this-dark-house/sw
/usr/bin/python3 tools/preview.py --spec data/beyond-this-dark-house/map.json --crop 700,480,700,480 --out .scratch/beyond-this-dark-house/se
/usr/bin/python3 tools/preview.py beyond-this-dark-house --reader --out .scratch/beyond-this-dark-house/reader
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
}' beyond-this-dark-house beyond-this-dark-house-mathers

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/beyond-this-dark-house/map.json
/usr/bin/node tools/check.js --spec data/beyond-this-dark-house-mathers/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/beyond-this-dark-house/map.json --json
/usr/bin/node tools/review.js --spec data/beyond-this-dark-house-mathers/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/beyond-this-dark-house.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/beyond-this-dark-house.js && git diff --stat

# 8. Validate patches/beyond-this-dark-house.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/beyond-this-dark-house.json","utf8"));
if(p.group!=="beyond-this-dark-house")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/beyond-this-dark-house.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kay.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `beyond-this-dark-house-mathers` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `beyond-this-dark-house` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/beyond-this-dark-house.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/beyond-this-dark-house/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/beyond-this-dark-house.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/beyond-this-dark-house.json` (NEVER `tools/kit/write.js` or shared register files).
