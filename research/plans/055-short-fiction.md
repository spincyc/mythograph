# Plan 055: Guy Gavriel Kay’s two Pixel Project drabbles (`short-fiction`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `055 / 146` |
| **Source Group** | `short-fiction` (Guy Gavriel Kay’s two Pixel Project drabbles) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.750`) |
| **Subject / Category** | `kayextras` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/kayextras.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/short-fiction.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/short-fiction.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kayextras.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/short-fiction.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/short-fiction/` | **P1 (thin)** | `book-01.json` (0.5 KiB), `book-02.json` (0.4 KiB), `geography.json` (41.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `43,800 B` |
| `data/short-fiction-bedsides/` | **P1 (thin)** | `book-01.json` (0.5 KiB), `book-02.json` (0.4 KiB), `geography.json` (26.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,292 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/short-fiction.js` — run `/usr/bin/node tools/generators/short-fiction.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/short-fiction.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/short-fiction.json` (write `{"group":"short-fiction"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kayextras.json`, `data/works/kayextras.json`, `docs/readings/kayextras.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/short-fiction.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`short-fiction`** (`diagram:board`): preserve sheet ID `short-fiction`, book title(s) [“A Name”, “Aliana in the West”], and every valid existing ID (24 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`short-fiction-bedsides`** (`diagram:board`): preserve sheet ID `short-fiction-bedsides`, book title(s) [“A Name”, “Aliana in the West”], and every valid existing ID (32 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `kayextras`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `aliana-in-the-west` | Aliana in the West | Guy Gavriel Kay | Pixel Project · © 2014 · BrightWeavings, 4 October 2025 | `direct` | `short-fiction` / Aliana in the West | 5 / 5 | clean |
| 2 | `kay-a-name` | A Name | Guy Gavriel Kay | Pixel Project · © 2014 · BrightWeavings, 4 October 2025 | `direct` | `short-fiction` / A Name | 7 / 7 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `aliana-in-the-west` — *Aliana in the West*
- **Research question:** How long can two loves sound like one?
- **Current opening:** In the complete 2025 posting, the opening repeats a term of affection. Paragraph two places Crispin beside the dreamer and Petrus in remembered Sarantium. No 2014 donor copy was compared.
- **Stated reading limit:** The inward cry could suggest grief or pregnancy. Only one daughter is certain. The word count includes the isolated dash in the 2025 posting. The 2014 donor text remains unchecked.
- **`work.field` (clean):** `Another question` — BrightWeavings · Aliana in the West, paragraphs 1–3, complete authorized text (<https://brightweavings.com/drabbles/>)

#### `kay-a-name` — *A Name*
- **Research question:** What changes between the mother’s first Jennifer and the father’s last?
- **Current opening:** A proposed ban on Jenny gives way to silence, then a promise to help Jennifer choose her future. The 2025 posting preserves the 2014 copyright. No donor copy was compared.
- **Stated reading limit:** The parents imagine a future before The Summer Tree. The mother remains unnamed. These positions refer to the public posting, with no comparison to a donor copy.
- **`work.field` (clean):** `Another question` — BrightWeavings · A Name, paragraphs 10–11 · authorized text (<https://brightweavings.com/drabbles/>)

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
| `research/kay/short-fiction.json` | 15.8 KiB | JSON keys: id, title, baseline, summary, targets[4], confidence, sources{9}, anchors[22], edition{4}, works[2] |
| `research/kay/short-fiction.md` | 7.9 KiB | Two drabbles / What can a parent choose? · Two rooms, two delayed identifications · Counting pieces · Evidence register · Replay |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Aliana%20in%20the%20West%20Guy%20Gavriel%20Kay` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/short-fiction.json`, create `.scratch/short-fiction/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `short-fiction` | `diagram:board` | `new` | **P1 (thin)** | `43,800 B` | `23,148 B` | `29,005 B` | `0.750` | 0 | 1 deficit(s): sources: 2 < 4 |
| `short-fiction-bedsides` | `diagram:board` | `new` | **P1 (thin)** | `28,292 B` | `23,148 B` | `29,005 B` | `0.750` | 0 | 1 deficit(s): sources: 2 < 4 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `short-fiction` — At the sixth word (P1, `diagram:board`)

- **Directory:** `data/short-fiction/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.750` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** One mark for every word
- **Current Sheet Note:** Start with A Name. Opening words 54 and 60 in Aliana in the West reveals spoilers for Lord of Emperors. Each strip counts its own hundred words from the first line of the story in BrightWeavings, 4 October 2025. Spaces divide the words. The arcs connect readings of a phrase, and the bands show paragraph breaks.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `43,800 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `258` | `>= 50` | ok | PASS |
| `sources` | `2` | `>= 4` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 4`

**Current Content Inventory:** primitives: 258, mark types (7): band, rule, text, card, dot, shape, link, sourced claims: 24.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | A Name | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |
| `book-02.json` | Aliana in the West | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `short-fiction` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `short-fiction`:**
1. **Expand primary bibliography (+2 minimum, from 2 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `43,800 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `short-fiction-bedsides` — Two bedsides (P1, `diagram:board`)

- **Directory:** `data/short-fiction-bedsides/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.750` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Speech, touch and a cry
- **Current Sheet Note:** The numbers follow paragraphs of A Name. The exchange pauses for a gesture. In Aliana in the West, follow the solid arrow from the hall. Dashes carry a memory and dots leave the inward cry open to two readings. The beds stand for listening positions. No distance or duration is known. The pictures of river and stars sho…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `28,292 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `78` | `>= 50` | ok | PASS |
| `sources` | `2` | `>= 4` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 4`

**Current Content Inventory:** primitives: 78, mark types (6): rule, text, dot, link, shape, card, sourced claims: 32.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | A Name | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |
| `book-02.json` | Aliana in the West | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `short-fiction-bedsides` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `short-fiction-bedsides`:**
1. **Expand primary bibliography (+2 minimum, from 2 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `28,292 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/short-fiction patches
git status --short
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kayextras.json`, `data/plates/kayextras.json`, `docs/readings/kayextras.md`, and every existing file in `data/short-fiction/`, `data/short-fiction-bedsides/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/short-fiction/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/short-fiction.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/short-fiction.js
   git diff --stat
   /usr/bin/node tools/generators/short-fiction.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/short-fiction.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/short-fiction.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: short-fiction (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/short-fiction/map.json --out .scratch/short-fiction/full
/usr/bin/python3 tools/preview.py --spec data/short-fiction/map.json --crop 0,0,700,480 --out .scratch/short-fiction/nw
/usr/bin/python3 tools/preview.py --spec data/short-fiction/map.json --crop 700,0,700,480 --out .scratch/short-fiction/ne
/usr/bin/python3 tools/preview.py --spec data/short-fiction/map.json --crop 0,480,700,480 --out .scratch/short-fiction/sw
/usr/bin/python3 tools/preview.py --spec data/short-fiction/map.json --crop 700,480,700,480 --out .scratch/short-fiction/se
/usr/bin/python3 tools/preview.py short-fiction --reader --out .scratch/short-fiction/reader
# Sheet: short-fiction-bedsides (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/short-fiction-bedsides/map.json --out .scratch/short-fiction-bedsides/full
/usr/bin/python3 tools/preview.py --spec data/short-fiction-bedsides/map.json --crop 0,0,700,480 --out .scratch/short-fiction-bedsides/nw
/usr/bin/python3 tools/preview.py --spec data/short-fiction-bedsides/map.json --crop 700,0,700,480 --out .scratch/short-fiction-bedsides/ne
/usr/bin/python3 tools/preview.py --spec data/short-fiction-bedsides/map.json --crop 0,480,700,480 --out .scratch/short-fiction-bedsides/sw
/usr/bin/python3 tools/preview.py --spec data/short-fiction-bedsides/map.json --crop 700,480,700,480 --out .scratch/short-fiction-bedsides/se
/usr/bin/python3 tools/preview.py short-fiction-bedsides --reader --out .scratch/short-fiction-bedsides/reader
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
}' short-fiction short-fiction-bedsides

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/short-fiction/map.json
/usr/bin/node tools/check.js --spec data/short-fiction-bedsides/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/short-fiction/map.json --json
/usr/bin/node tools/review.js --spec data/short-fiction-bedsides/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/short-fiction.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/short-fiction.js && git diff --stat

# 8. Validate patches/short-fiction.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/short-fiction.json","utf8"));
if(p.group!=="short-fiction")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/short-fiction.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kayextras.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `short-fiction` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `short-fiction-bedsides` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/short-fiction.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/short-fiction/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/short-fiction.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/short-fiction.json` (NEVER `tools/kit/write.js` or shared register files).
