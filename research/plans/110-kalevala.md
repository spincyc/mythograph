# Plan 110: Kalevala (`kalevala`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `110 / 146` |
| **Source Group** | `kalevala` (Kalevala) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `sacred` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**1 failing** to expand/remediate; **3 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/sacred.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/kalevala.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/kalevala.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/sacred.md#kalevala`](../../docs/briefs/sacred.md#kalevala) |
| **Readings Guide** | `docs/readings/sacred.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/kalevala` (detached `8d8fcacd`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/kalevala` on older commit `8d8fcacd`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/kalevala.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/kalevala/` | PASS (protect) | `book-01.json` (28.4 KiB), `geography.json` (84.6 KiB), `land.json` (5.2 KiB), `map.json` (1.2 KiB), `passages.json` (6.4 KiB), `places.json` (4.2 KiB) | `133,046 B` |
| `data/kalevala-kin/` | PASS (protect) | `book-01.json` (16.5 KiB), `geography.json` (31.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `49,030 B` |
| `data/kalevala-lid/` | **P1 (thin)** | `book-01.json` (1.2 KiB), `geography.json` (20.9 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `22,935 B` |
| `data/kalevala-timeline/` | PASS (protect) | `book-01.json` (6.6 KiB), `geography.json` (48.8 KiB), `map.json` (0.3 KiB), `places.json` (0.2 KiB) | `57,336 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/kalevala.js` — run `/usr/bin/node tools/generators/kalevala.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/kalevala.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/kalevala.json` (write `{"group":"kalevala"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/sacred.json`, `data/works/sacred.json`, `docs/readings/sacred.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/kalevala.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`kalevala`** (`land`): preserve sheet ID `kalevala`, book title(s) [“Kalevala”], and every valid existing ID (33 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`kalevala-kin`** (`genealogy`): preserve sheet ID `kalevala-kin`, book title(s) [“Kalevala”], and every valid existing ID (28 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`kalevala-lid`** (`diagram:board`): preserve sheet ID `kalevala-lid`, book title(s) [“Kalevala”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`kalevala-timeline`** (`timeline:chronicle`): preserve sheet ID `kalevala-timeline`, book title(s) [“Kalevala”], and every valid existing ID (72 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `sacred`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `kalevala` | Kalevala | Elias Lönnrot, compiler | John Martin Crawford · English translation, 1888 · Project Gutenberg 5186 | `direct` | `kalevala` / Kalevala | 70 / 70 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `kalevala` — *Kalevala*
- **Research question:** How can Louhi carry the Sampo’s lid home when pieces wash ashore in Wainola?
- **Current opening:** In Crawford’s Rune XLIII the Sampo’s lid sinks, fragments drift to Wainola and Louhi takes the lid to Pohya, leaving the handle at sea. The account never says how much of the lid she carries.
- **Stated reading limit:** The account never says how much of the lid Louhi carries. The singer’s forecast leaves the Sampo in pieces for now.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 5186 · Crawford translation · Runes II and VII, clearing and rescue (<https://www.gutenberg.org/cache/epub/5186/pg5186.txt>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **4 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/expansion-v7/kalevala.json` | 24.0 KiB | JSON keys: id, title, baseline, summary, targets[3], confidence, edition{7}, sources{2}, cast[6], places[9] |
| `research/expansion-v7/kalevala.md` | 6.5 KiB | Kalevala / Who receives the Sampo? · Which text travels? · A promise nobody else can keep · Three proposed plates · Evidence register · Replay |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/sacred.md#kalevala`](../../docs/briefs/sacred.md#kalevala) (**Kalevala**).
- **Brief header:** **Works** `kalevala` · **Sheet** `kalevala` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Two shores facing each other across a cold sea. Kalevala, the land of Wainola, fills the lower left: fields, birches, a smithy. Pohyola, the dark Northland, fills the top: Louhi’s halls and the copper mountain where the Sampo is locked behind nine locks. Along the right edge runs a black river, and beyond it Tuonela, the land of the dead, fades off the sheet. One gold line is the Sampo: forged in the north, locked in the mountain, carried south in a ship, broken in the sea, its pieces washing up on Wainola’s shore while Louhi flies home with the lid.
  > **Why this one.** The poem is a long traffic between two shores. Every hero goes north to woo, steal or fight, and comes back by sea, sledge, wind or on an eagle. The Sampo is the one thing that makes the round trip, and it does not survive it. Five seconds should show a north and a south and a treasure lost between them.
- **Composition note:** North is up. All places are estimates, and the note says so: the poem gives directions and days, never distances.
- **Brief completion cues:**
  > - The gold line can be followed with a finger from the forge to the break, and it splits there into the pieces and the lid.
  > - North and south are obvious at a glance, and the sea between them is the largest single area.
  > - Tuonela runs off the right edge behind its black river, and three weeks of forest lead to it.
  > - Choosing “Wainamoinen to Tuonela” lights a path that never touches the sea.
  > - Every place has a rune number in its note, and the sheet note says that the positions are guesses.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/kalevala.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/kalevala.json`, create `.scratch/kalevala/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**1 failing**, **3 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `kalevala` | `land` | `new` | PASS | `133,046 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `kalevala-kin` | `genealogy` | `new` | PASS | `49,030 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `kalevala-lid` | `diagram:board` | `new` | **P1 (thin)** | `22,935 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 22935 < historical p25 23148 |
| `kalevala-timeline` | `timeline:chronicle` | `new` | PASS | `57,336 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `kalevala-lid` — Three accounts of the lid (P1, `diagram:board`)

- **Directory:** `data/kalevala-lid/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Sheet Note:** Read the three arms as passages in one rune. The repeated scrap of colour stands for the same word each time. Its shape, size and colours are imagined. In Wainola the singer forecasts a harvest and prays for plenty. The narrator speaks directly of wealth at sea and famine in the north. Only later, in XLV, does Louhi he…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `22,935 B` | **`23,148 B`** (p50: `29,005 B`) | **+213 B needed** | **FAIL** |
| `spec` | `56` | `>= 50` | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 22935 < historical p25 23148`

**Current Content Inventory:** primitives: 56, mark types (6): text, card, link, key, rule, shape, sourced claims: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Kalevala | 0 | 0 | 0 | 7 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `kalevala-lid` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `kalevala-lid`:**
1. **Meet hard historical `p25` byte floor (+213 B minimum, from 22,935 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/kalevala.js`):

- `kalevala` (`land`): `133,046 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `kalevala-kin` (`genealogy`): `49,030 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `kalevala-timeline` (`timeline:chronicle`): `57,336 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/kalevala patches
git status --short
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/sacred.json`, `data/plates/sacred.json`, `docs/readings/sacred.md`, and every existing file in `data/kalevala/`, `data/kalevala-kin/`, `data/kalevala-lid/`, `data/kalevala-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/kalevala/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/kalevala.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/kalevala.js
   git diff --stat
   /usr/bin/node tools/generators/kalevala.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/kalevala.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/kalevala.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: kalevala-lid (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/kalevala-lid/map.json --out .scratch/kalevala-lid/full
/usr/bin/python3 tools/preview.py --spec data/kalevala-lid/map.json --crop 0,0,700,480 --out .scratch/kalevala-lid/nw
/usr/bin/python3 tools/preview.py --spec data/kalevala-lid/map.json --crop 700,0,700,480 --out .scratch/kalevala-lid/ne
/usr/bin/python3 tools/preview.py --spec data/kalevala-lid/map.json --crop 0,480,700,480 --out .scratch/kalevala-lid/sw
/usr/bin/python3 tools/preview.py --spec data/kalevala-lid/map.json --crop 700,480,700,480 --out .scratch/kalevala-lid/se
/usr/bin/python3 tools/preview.py kalevala-lid --reader --out .scratch/kalevala-lid/reader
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
}' kalevala kalevala-kin kalevala-lid kalevala-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/kalevala/map.json
/usr/bin/node tools/check.js --spec data/kalevala-kin/map.json
/usr/bin/node tools/check.js --spec data/kalevala-lid/map.json
/usr/bin/node tools/check.js --spec data/kalevala-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/kalevala/map.json --json
/usr/bin/node tools/review.js --spec data/kalevala-kin/map.json --json
/usr/bin/node tools/review.js --spec data/kalevala-lid/map.json --json
/usr/bin/node tools/review.js --spec data/kalevala-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/kalevala.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/kalevala.js && git diff --stat

# 8. Validate patches/kalevala.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/kalevala.json","utf8"));
if(p.group!=="kalevala")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/kalevala.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/sacred.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `kalevala-lid` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `kalevala`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `kalevala-kin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `kalevala-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Generator `tools/generators/kalevala.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/kalevala/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/kalevala.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/kalevala.json` (NEVER `tools/kit/write.js` or shared register files).
