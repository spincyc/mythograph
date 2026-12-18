# Plan 049: Panchatantra (`panchatantra`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `049 / 146` |
| **Source Group** | `panchatantra` (Panchatantra) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.625`) |
| **Subject / Category** | `sacred` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**1 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/sacred.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/panchatantra.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/panchatantra.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/sacred.md#panchatantra`](../../docs/briefs/sacred.md#panchatantra) |
| **Readings Guide** | `docs/readings/sacred.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/panchatantra.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/panchatantra/` | PASS (protect) | `book-01.json` (1.4 KiB), `geography.json` (27.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `29,926 B` |
| `data/panchatantra-flight/` | **P1 (thin)** | `book-01.json` (0.5 KiB), `geography.json` (21.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `22,923 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/panchatantra.js` — run `/usr/bin/node tools/generators/panchatantra.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/panchatantra.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/panchatantra.json` (write `{"group":"panchatantra"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/sacred.json`, `data/works/sacred.json`, `docs/readings/sacred.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/panchatantra.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`panchatantra`** (`diagram:board`): preserve sheet ID `panchatantra`, book title(s) [“Panchatantra”], and every valid existing ID (28 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`panchatantra-flight`** (`diagram:board`): preserve sheet ID `panchatantra-flight`, book title(s) [“Panchatantra”], and every valid existing ID (11 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `sacred`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `panchatantra` | Panchatantra | Sanskrit fable tradition | Purnabhadra recension · Arthur W. Ryder, 1925 | `direct` | `panchatantra` / Panchatantra | 21 / 21 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `panchatantra` — *Panchatantra*
- **Research question:** How does a crab’s escape teach a crow what to do about a snake?
- **Current opening:** In Ryder’s Book I, pages 76–81 return twice to earlier listeners under the heron heading. The crow needs a trick against a stronger enemy. The Baka Jātaka frames the reversal around rival tailors.
- **Stated reading limit:** The Baka Jātaka frames the reversal around rival tailors. The shared incident alone cannot establish which telling borrowed from the other.
- **`work.field` (clean):** `Encounters and relationships` — Ryder · Book I, The Heron That Liked Crab-Meat, pp. 76–81 · translated text (<https://en.wikisource.org/wiki/The_Panchatantra_%28Purnabhadra%27s_Recension_of_1199_CE%29/Book_1/The_Heron_That_Liked_Crab-Meat>)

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
| `research/expansion-v7/panchatantra.json` | 22.9 KiB | JSON keys: id, title, baseline, summary, targets[3], confidence, edition{7}, sources{17}, cast[26], places[14] |
| `research/expansion-v7/panchatantra.md` | 7.9 KiB | Panchatantra / Where does the crab’s story end? · Which text travels? · The useful end of a story · Three proposed plates · Evidence register · Replay |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/sacred.md#panchatantra`](../../docs/briefs/sacred.md#panchatantra) (**Panchatantra**).
- **Brief header:** **Works** `panchatantra` · **Sheet** `panchatantra` new · **Form** board · **Order** B · **Size** L
- **Brief visual concept excerpt:**
  > All 81 headed tales of Ryder’s *Panchatantra* on one sheet, as cards in five columns, one column per book. Each card is indented by how deep it sits: a tale told by a character inside a tale told by a character inside the book’s own story. The page shows at a glance what nobody can hold in their head while reading. Book I is a thicket of 33 tales. Book IV is almost flat: a monkey on a tree telling a crocodile one story after another. Book V drops five rings down, to a fiend who washes his feet inside a princess with three breasts inside a quarrel between two treasure-seekers inside a Brahman’s wife’s lament.
  > **Why this one.** The *Panchatantra* is a machine for nesting stories. A verse ends with a name, someone asks “How was that?”, and a new tale opens. The tales are known one by one. The shape of the whole is not, and only a board can show it.
- **Composition note:** | Part | Box (x, y, w, h) | What fills it | | --- | --- | --- | | Outer frame | 14, 14, 1372, 80 | A band: Vishnusharman, aged eighty, promises King Immortal-Power to make his three dull sons wise in six months. | | Book I | 14, 110, 446, 700 | Two sub-columns of cards, 17 rows | | Book II | 470, 110, 220, 420 | 9 cards | | Book III | 700, 110, 220, 700 | 17 cards | | Book IV | 930, 110, 220, 500 | 11 cards | | Book V | 1160, 110, 226, 500 | 11 cards | | Title box | 1056, 780, 330, 160 | Bottom
- **Brief completion cues:**
  > - Every one of the 81 titles is on a card, in Ryder’s order, and the counts by ring match the table.
  > - The Book V stair reaches ring 5, and a reader sees it is the deepest point without reading.
  > - Book IV reads as nearly flat.
  > - No card overlaps another, and every nest has its rule.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/panchatantra.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/panchatantra.json`, create `.scratch/panchatantra/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**1 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `panchatantra` | `diagram:board` | `new` | PASS | `29,926 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `panchatantra-flight` | `diagram:board` | `new` | **P1 (thin)** | `22,923 B` | `23,148 B` | `29,005 B` | `0.625` | 0 | 2 deficit(s): sources: 1 < 4; dirBytes: 22923 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `panchatantra-flight` — The heron’s passengers (P1, `diagram:board`)

- **Directory:** `data/panchatantra-flight/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.625` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Book I · pp. 76–81 · Ryder, 1925
- **Current Sheet Note:** Read the promise in the bubble, then follow the double line to the rock. The dotted arrow follows the crab’s gaze. He sees the bones while still aloft and acts before the heron can drop him. A single heavy line brings him back to his own pond.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `22,923 B` | **`23,148 B`** (p50: `29,005 B`) | **+225 B needed** | **FAIL** |
| `spec` | `84` | `>= 50` | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`
- `dirBytes: 22923 < historical p25 23148`

**Current Content Inventory:** primitives: 84, mark types (4): shape, card, text, link, sourced claims: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Panchatantra | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `panchatantra-flight` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `panchatantra-flight`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+225 B minimum, from 22,923 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/panchatantra.js`):

- `panchatantra` (`diagram:board`): `29,926 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/panchatantra patches
git status --short
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/sacred.json`, `data/plates/sacred.json`, `docs/readings/sacred.md`, and every existing file in `data/panchatantra/`, `data/panchatantra-flight/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/panchatantra/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/panchatantra.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/panchatantra.js
   git diff --stat
   /usr/bin/node tools/generators/panchatantra.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/panchatantra.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/panchatantra.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: panchatantra-flight (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/panchatantra-flight/map.json --out .scratch/panchatantra-flight/full
/usr/bin/python3 tools/preview.py --spec data/panchatantra-flight/map.json --crop 0,0,700,480 --out .scratch/panchatantra-flight/nw
/usr/bin/python3 tools/preview.py --spec data/panchatantra-flight/map.json --crop 700,0,700,480 --out .scratch/panchatantra-flight/ne
/usr/bin/python3 tools/preview.py --spec data/panchatantra-flight/map.json --crop 0,480,700,480 --out .scratch/panchatantra-flight/sw
/usr/bin/python3 tools/preview.py --spec data/panchatantra-flight/map.json --crop 700,480,700,480 --out .scratch/panchatantra-flight/se
/usr/bin/python3 tools/preview.py panchatantra-flight --reader --out .scratch/panchatantra-flight/reader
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
}' panchatantra panchatantra-flight

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/panchatantra/map.json
/usr/bin/node tools/check.js --spec data/panchatantra-flight/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/panchatantra/map.json --json
/usr/bin/node tools/review.js --spec data/panchatantra-flight/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/panchatantra.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/panchatantra.js && git diff --stat

# 8. Validate patches/panchatantra.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/panchatantra.json","utf8"));
if(p.group!=="panchatantra")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/panchatantra.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/sacred.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `panchatantra-flight` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `panchatantra`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Generator `tools/generators/panchatantra.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/panchatantra/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/panchatantra.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/panchatantra.json` (NEVER `tools/kit/write.js` or shared register files).
