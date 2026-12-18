# Plan 021: Les Liaisons dangereuses (`liaisons`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `021 / 146` |
| **Source Group** | `liaisons` (Les Liaisons dangereuses) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.833`) |
| **Subject / Category** | `stories` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stories.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/liaisons.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/liaisons.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/stories.md#liaisons`](../../docs/briefs/stories.md#liaisons) |
| **Readings Guide** | `docs/readings/stories.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/liaisons.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/liaisons/` | **P1 (thin)** | `book-01.json` (0.5 KiB), `geography.json` (85.0 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `87,915 B` |
| `data/liaisons-timeline/` | **P0 (stub)** | `book-01.json` (2.1 KiB), `geography.json` (32.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `35,836 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/liaisons.js` — run `/usr/bin/node tools/generators/liaisons.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/liaisons.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/liaisons.json` (write `{"group":"liaisons"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stories.json`, `data/works/stories.json`, `docs/readings/stories.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/liaisons.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`liaisons`** (`diagram:board`): preserve sheet ID `liaisons`, book title(s) [“Les Liaisons dangereuses”], and every valid existing ID (202 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`liaisons-timeline`** (`timeline:clock`): preserve sheet ID `liaisons-timeline`, book title(s) [“Les Liaisons dangereuses”], and every valid existing ID (47 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `stories`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `les-liaisons-dangereuses` | Les Liaisons dangereuses | Pierre Choderlos de Laclos | French text · 1913 edition · Project Gutenberg 52006 | `direct` | `liaisons` / Les Liaisons dangereuses | 59 / 59 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `les-liaisons-dangereuses` — *Les Liaisons dangereuses*
- **Research question:** How does Merteuil’s private boast become public evidence in Prévan’s defence?
- **Current opening:** Volanges reports rumours of letters circulating across Paris and doubts Merteuil caused the quarrel. Danceny blames Merteuil alone and admits publishing two letters. Note 54 identifies LXXXI and LXXXV.
- **Stated reading limit:** Danceny blames Merteuil alone, while Volanges doubts her role. His account of two disclosures cannot verify every rumour in Paris.
- **`work.field` (clean):** `Another question` — Project Gutenberg 52006 · French text, letter LXXXV, Merteuil to Valmont on the garden gate (<https://www.gutenberg.org/cache/epub/52006/pg52006.txt>)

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
| `research/expansion-v6/liaisons.json` | 86.0 KiB | JSON keys: id, title, baseline, summary, targets[4], confidence, source{6}, cast[17], segments[176], anchors[59] |
| `research/expansion-v6/liaisons.md` | 3.5 KiB | Les Liaisons dangereuses / Who else read the letter? · Interlace · One letter interrupts itself · Testimony · Follow Cécile’s missing letter · Stemma · What reached the archive? |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/stories.md#liaisons`](../../docs/briefs/stories.md#liaisons) (**Les Liaisons dangereuses**).
- **Brief header:** **Works** `les-liaisons-dangereuses` · **Sheet** `liaisons` new · **Form** board · **Order** A · **Size** M
- **Brief visual concept excerpt:**
  > All 175 letters of the novel, each drawn as one thin upright line. Across, the letters in the order printed, from 3 August to 14 January. Down, the nine people who write or receive them, with Merteuil and Valmont in the middle two rows. Each line starts with a small tick on the writer’s row and ends on the reader’s row. Because half the book passes between the two libertines, their rows are joined by a dense comb of short strokes that runs nearly the whole width and then stops dead in early December. After that only the bystanders write: Mme de Volanges, Mme de Rosemonde, a valet, a stranger.
  > One red thread runs through it. Merteuil’s letters 81 and 85, her own life story and the trap she set for Prévan, go to Valmont in September. The red line runs along Valmont’s row while he keeps them, rises to Danceny’s row on 7 December when Valmont gives him his papers as he dies, and ends in a red diamond: published, and all Paris reads them.
  > **Why this one.** The novel is nothing but letters, and its plot is who writes to whom, who reads whose, and who gets hold of them in the end. A map of Paris and a country house would show nothing. The comb shows at a glance who carries the book, when
- **Composition note:** Chart `board`. Across: letter number. Down: people.
- **Brief completion cues:**
  > - Cover the title: the comb between two middle rows, stopping in December, and one red thread name the book.
  > - 175 strokes are drawn, and the counts per writer match the totals above.
  > - Red appears on three strokes, the thread and one diamond, and nowhere else.
  > - Every caption’s leader runs straight down without crossing another caption.
  > - Selecting Valmont’s shape or any key letter opens its note with letter number and date.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/liaisons.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/liaisons.json`, create `.scratch/liaisons/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~16 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `liaisons` | `diagram:board` | `new` | **P1 (thin)** | `87,915 B` | `23,148 B` | `29,005 B` | `0.625` | 0 | 1 deficit(s): sources: 1 < 4 |
| `liaisons-timeline` | `timeline:clock` | `new` | **P0 (stub)** | `35,836 B` | `53,907 B` | `68,539 B` | `0.833` | 0 | 2 deficit(s): sources: 1 < 6; dirBytes: 35836 < historical p25 53907 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `liaisons-timeline` — When the letters surface (P0, `timeline:clock`)

- **Directory:** `data/liaisons-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.833` | **Size Band:** `belowP10`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** Read across by letter number and down by writer. Unrolled follows the dates at the foot of the letters. Look for the enclosures in LXVI. The draft for Volanges and the open letter for Cécile travel together, yet carry different dates. At the end, compare the two accounts addressed to Rosemonde on 11 and 12 December.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `35,836 B` | **`53,907 B`** (p50: `68,539 B`) | **+18,071 B needed** | **FAIL** |
| `events` | `47` | `>= 28` | ok | PASS |
| `tracks` | `6` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `47` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +0 | PASS (aim for both) |
| `sources` | `1` | `>= 6` | **+5 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 6`
- `dirBytes: 35836 < historical p25 53907`

**Current Content Inventory:** events: 47, tracks: 6, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Les Liaisons dangereuses | 1 | 47 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `liaisons-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `liaisons-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `47` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand primary bibliography (+5 minimum, from 1 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+18,071 B minimum, from 35,836 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Les Liaisons dangereuses”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `liaisons` — Two letters exposed (P1, `diagram:board`)

- **Directory:** `data/liaisons/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.625` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** 175 letters · 176 passages
- **Current Sheet Note:** Each dot opens a letter in print order. XL bridges two enclosures. The ring marks Merteuil’s reply on Valmont’s own page in CLIII. Follow the two diamonds from Merteuil’s row to the originals Danceny keeps. Each star opens his reason for making a letter public. Compare the servants in LXXXV with the same servants in LX…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `87,915 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `222` | `>= 50` | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`

**Current Content Inventory:** primitives: 222, mark types (7): text, card, link, axis, band, dot, shape, sourced claims: 202.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Les Liaisons dangereuses | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `liaisons` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `liaisons`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `87,915 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/liaisons patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stories.json`, `data/plates/stories.json`, `docs/readings/stories.md`, and every existing file in `data/liaisons/`, `data/liaisons-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/liaisons/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/liaisons.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/liaisons.js
   git diff --stat
   /usr/bin/node tools/generators/liaisons.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/liaisons.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/liaisons.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: liaisons-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/liaisons-timeline/map.json --out .scratch/liaisons-timeline/full
/usr/bin/python3 tools/preview.py --spec data/liaisons-timeline/map.json --crop 0,0,700,480 --out .scratch/liaisons-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/liaisons-timeline/map.json --crop 700,0,700,480 --out .scratch/liaisons-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/liaisons-timeline/map.json --crop 0,480,700,480 --out .scratch/liaisons-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/liaisons-timeline/map.json --crop 700,480,700,480 --out .scratch/liaisons-timeline/se
/usr/bin/python3 tools/preview.py liaisons-timeline --reader --out .scratch/liaisons-timeline/reader
# Sheet: liaisons (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/liaisons/map.json --out .scratch/liaisons/full
/usr/bin/python3 tools/preview.py --spec data/liaisons/map.json --crop 0,0,700,480 --out .scratch/liaisons/nw
/usr/bin/python3 tools/preview.py --spec data/liaisons/map.json --crop 700,0,700,480 --out .scratch/liaisons/ne
/usr/bin/python3 tools/preview.py --spec data/liaisons/map.json --crop 0,480,700,480 --out .scratch/liaisons/sw
/usr/bin/python3 tools/preview.py --spec data/liaisons/map.json --crop 700,480,700,480 --out .scratch/liaisons/se
/usr/bin/python3 tools/preview.py liaisons --reader --out .scratch/liaisons/reader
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
}' liaisons liaisons-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/liaisons/map.json
/usr/bin/node tools/check.js --spec data/liaisons-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/liaisons/map.json --json
/usr/bin/node tools/review.js --spec data/liaisons-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/liaisons.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/liaisons.js && git diff --stat

# 8. Validate patches/liaisons.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/liaisons.json","utf8"));
if(p.group!=="liaisons")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/liaisons.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stories.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `liaisons-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `liaisons` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/liaisons.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/liaisons/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/liaisons.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/liaisons.json` (NEVER `tools/kit/write.js` or shared register files).
