# Plan 024: The Thousand and One Nights (`thousand-nights`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `024 / 146` |
| **Source Group** | `thousand-nights` (The Thousand and One Nights) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.837`) |
| **Subject / Category** | `asia` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/asia.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/thousand-nights.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/thousand-nights.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/asia.md#thousand-nights`](../../docs/briefs/asia.md#thousand-nights) |
| **Readings Guide** | `docs/readings/asia.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/thousand-nights.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/thousand-nights/` | **P1 (thin)** | `book-01.json` (0.4 KiB), `geography.json` (29.6 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `31,078 B` |
| `data/thousand-nights-timeline/` | **P0 (stub)** | `book-01.json` (1.4 KiB), `geography.json` (32.8 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `35,315 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/thousand-nights.js` — run `/usr/bin/node tools/generators/thousand-nights.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/thousand-nights.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/thousand-nights.json` (write `{"group":"thousand-nights"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/asia.json`, `data/works/asia.json`, `docs/readings/asia.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/thousand-nights.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`thousand-nights`** (`diagram:board`): preserve sheet ID `thousand-nights`, book title(s) [“The Thousand and One Nights”], and every valid existing ID (24 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`thousand-nights-timeline`** (`timeline:clock`): preserve sheet ID `thousand-nights-timeline`, book title(s) [“The Thousand and One Nights”], and every valid existing ID (50 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `asia`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `thousand-and-one-nights` | The Thousand and One Nights | Anonymous storytellers and compilers | Richard F. Burton · English translation · volume I, Nights 33–34 | `direct` | `thousand-nights` / The Thousand and One Nights | 25 / 25 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `thousand-and-one-nights` — *The Thousand and One Nights*
- **Research question:** When Shahrazad resumes the imagined wedding, in which story does the glass break?
- **Current opening:** In Burton’s first volume, pages 335–338, dawn interrupts the imagined wedding. The bride’s display appears again when Shahrazad resumes her tale. A gesture by the Barber’s fifth brother topples his real tray of glass.
- **Stated reading limit:** The glass breaks in the brother’s present. His projected fortune and marriage never acquire the same standing.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg · Burton I, Hasan’s wedding, pp. 220–221 · primary translation (<https://www.gutenberg.org/cache/epub/51252/pg51252-images.html#Page_220>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **8 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/diagrams-v4/recursion.json` | 37.2 KiB | JSON keys: id, number, grammar, title, summary, confidence, targets[3], baseline, citations[2], policy{4} |
| `research/diagrams-v4/recursion.md` | 6.2 KiB | Recursion / Where does the listener return? · Count acts of telling · Compile one event stream · Three rehearsals · Draw and navigate |
| `research/expansion-v3/thousand-nights.json` | 115.4 KiB | JSON keys: id, title, summary, confidence, targets[4], citations[5], reading[36], frames[44], breaks[34], events[25] |
| `research/expansion-v3/thousand-nights.md` | 5.3 KiB | The Thousand and One Nights · A dawn inside a story · A dawn inside an imagined wedding · Three plates and their tests · Evidence limits |
| `research/studies-v2/frames.json` | 41.7 KiB | JSON keys: id, title, summary, confidence, targets[6], citations[9], sections[6], rows[38], plates[3], ledgers[6] |
| `research/studies-v2/frames.md` | 22.9 KiB | Nested Frames & Recursive Narrators · Reading sequence · At dawn, whose sentence breaks? · Two listeners for the barber · A listener asks for more · The subject takes the pen · The letter kept in the house · What a title page can prove |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/asia.md#thousand-nights`](../../docs/briefs/asia.md#thousand-nights) (**The Thousand and One Nights**).
- **Brief header:** **Works** `thousand-and-one-nights` · **Sheet** `nights-and-dawns` new · **Form** board · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > The first thirty-four nights of Burton’s first volume, as a page of contents turned into a board. Nights run down the sheet, one thin row each. Depth runs across: Shahrazad and the King at the left, her tales in the next column, the tales her characters tell in the next, then the tales inside those, and at the far right the Barber’s brothers, four voices deep. Each tale is a bar in its column, as long as the nights it lasts. At the end of every night a fine black line runs in from the left and stops, with a small sun, at the deepest voice still speaking when dawn came. The lines are short when she stops inside her own tale and long when she stops four tellers down. Twelve bars are vermilion: the tales told by someone to save a life.
  > **Why this one.** No other book stops its story every morning, wherever it has got to, and goes on that night. The board makes both shapes visible at once: how deep the nesting goes, and where each dawn cuts it. And it shows that Shahrazad is not alone. Inside her tales, merchants, beggars and a tailor also talk for their lives.
- **Composition note:** Board: `"chart": "diagram", "archetype": "board"`. Start from `examples/board/frankenstein.json`, which also draws voices inside voices.
- **Brief completion cues:**
  > - There are thirty-three dawn lines, and the two longest end at nights 31 and 32 in column E.
  > - Twelve bars are vermilion: three shaykhs, three kalandars, the Envier and the Envied, Ja‘afar’s tale and four for the King of China.
  > - Every bar starts and ends in the nights listed, and no two bars in one column overlap.
  > - The fifth brother’s dashed cloud holds the end of the dawn line for night 32.
  > - Every bar name can be read at full view, inside its bar or just to its right.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/thousand-nights.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/thousand-nights.json`, create `.scratch/thousand-nights/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~16 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `thousand-nights` | `diagram:board` | `new` | **P1 (thin)** | `31,078 B` | `23,148 B` | `29,005 B` | `0.625` | 0 | 1 deficit(s): sources: 1 < 4 |
| `thousand-nights-timeline` | `timeline:clock` | `new` | **P0 (stub)** | `35,315 B` | `53,907 B` | `68,539 B` | `0.837` | 0 | 3 deficit(s): routes: 1 < 5 and stops: 34 < 40; sources: 2 < 6; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `thousand-nights-timeline` — Thirty-four dawns (P0, `timeline:clock`)

- **Directory:** `data/thousand-nights-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.837` | **Size Band:** `belowP10`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** Find a night number and read down. The top row gives the new tales Shahrazad begins. Below it, a circle marks the deepest account open at dawn. Diamonds pick out brief detours and returns. Open any dawn to see the voices that resume.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `35,315 B` | **`53,907 B`** (p50: `68,539 B`) | **+18,592 B needed** | **FAIL** |
| `events` | `50` | `>= 28` | ok | PASS |
| `tracks` | `6` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `34` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +6 | **FAIL** |
| `sources` | `2` | `>= 6` | **+4 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 1 < 5 and stops: 34 < 40`
- `sources: 2 < 6`
- `dirBytes: 35315 < historical p25 53907`

**Current Content Inventory:** events: 50, tracks: 6, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Thousand and One Nights | 1 | 34 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `thousand-nights-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `thousand-nights-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `34` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand primary bibliography (+4 minimum, from 2 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+18,592 B minimum, from 35,315 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Thousand and One Nights”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `thousand-nights` — A wedding above a tray (P1, `diagram:board`)

- **Directory:** `data/thousand-nights/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.625` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Sheet Note:** Read up from the royal chamber, then across dawn. The dotted brackets hold open every voice Shahrazad needs to resume. Dashes follow the brother’s thoughts. His foot moves on the solid row below. Compare the two gifts of five hundred dinars.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `31,078 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `120` | `>= 50` | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`

**Current Content Inventory:** primitives: 120, mark types (5): text, rule, shape, card, link, sourced claims: 24.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Thousand and One Nights | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `thousand-nights` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `thousand-nights`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `31,078 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/thousand-nights patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/asia.json`, `data/plates/asia.json`, `docs/readings/asia.md`, and every existing file in `data/thousand-nights/`, `data/thousand-nights-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/thousand-nights/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/thousand-nights.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/thousand-nights.js
   git diff --stat
   /usr/bin/node tools/generators/thousand-nights.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/thousand-nights.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/thousand-nights.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: thousand-nights-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/thousand-nights-timeline/map.json --out .scratch/thousand-nights-timeline/full
/usr/bin/python3 tools/preview.py --spec data/thousand-nights-timeline/map.json --crop 0,0,700,480 --out .scratch/thousand-nights-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/thousand-nights-timeline/map.json --crop 700,0,700,480 --out .scratch/thousand-nights-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/thousand-nights-timeline/map.json --crop 0,480,700,480 --out .scratch/thousand-nights-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/thousand-nights-timeline/map.json --crop 700,480,700,480 --out .scratch/thousand-nights-timeline/se
/usr/bin/python3 tools/preview.py thousand-nights-timeline --reader --out .scratch/thousand-nights-timeline/reader
# Sheet: thousand-nights (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/thousand-nights/map.json --out .scratch/thousand-nights/full
/usr/bin/python3 tools/preview.py --spec data/thousand-nights/map.json --crop 0,0,700,480 --out .scratch/thousand-nights/nw
/usr/bin/python3 tools/preview.py --spec data/thousand-nights/map.json --crop 700,0,700,480 --out .scratch/thousand-nights/ne
/usr/bin/python3 tools/preview.py --spec data/thousand-nights/map.json --crop 0,480,700,480 --out .scratch/thousand-nights/sw
/usr/bin/python3 tools/preview.py --spec data/thousand-nights/map.json --crop 700,480,700,480 --out .scratch/thousand-nights/se
/usr/bin/python3 tools/preview.py thousand-nights --reader --out .scratch/thousand-nights/reader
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
}' thousand-nights thousand-nights-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/thousand-nights/map.json
/usr/bin/node tools/check.js --spec data/thousand-nights-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/thousand-nights/map.json --json
/usr/bin/node tools/review.js --spec data/thousand-nights-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/thousand-nights.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/thousand-nights.js && git diff --stat

# 8. Validate patches/thousand-nights.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/thousand-nights.json","utf8"));
if(p.group!=="thousand-nights")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/thousand-nights.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/asia.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `thousand-nights-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `thousand-nights` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/thousand-nights.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/thousand-nights/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/thousand-nights.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/thousand-nights.json` (NEVER `tools/kit/write.js` or shared register files).
