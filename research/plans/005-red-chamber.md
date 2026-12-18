# Plan 005: Dream of the Red Chamber (`red-chamber`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `005 / 146` |
| **Source Group** | `red-chamber` (Dream of the Red Chamber) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.654`) |
| **Subject / Category** | `asia` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/asia.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/red-chamber.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/red-chamber.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/asia.md#red-chamber`](../../docs/briefs/asia.md#red-chamber) |
| **Readings Guide** | `docs/readings/asia.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/red-chamber` (detached `8523c3ee`; WARNING: contains dirty `tools/kit/write.js`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/red-chamber` on older commit `8523c3ee` (with a stale `tools/kit/write.js` diff). Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/red-chamber.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/red-chamber/` | **P1 (thin)** | `book-01.json` (0.8 KiB), `geography.json` (31.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `33,377 B` |
| `data/red-chamber-garden/` | **P1 (thin)** | `book-01.json` (10.2 KiB), `geography.json` (68.2 KiB), `map.json` (0.7 KiB), `passages.json` (0.6 KiB), `places.json` (2.2 KiB) | `83,879 B` |
| `data/red-chamber-kin/` | **P0 (stub)** | `book-01.json` (1.9 KiB), `geography.json` (16.4 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `19,044 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/red-chamber.js` — run `/usr/bin/node tools/generators/red-chamber.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/red-chamber.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/red-chamber.json` (write `{"group":"red-chamber"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/asia.json`, `data/works/asia.json`, `docs/readings/asia.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/red-chamber.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`red-chamber`** (`diagram:board`): preserve sheet ID `red-chamber`, book title(s) [“Dream of the Red Chamber”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-chamber-garden`** (`land`): preserve sheet ID `red-chamber-garden`, book title(s) [“Dream of the Red Chamber”], and every valid existing ID (12 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-chamber-kin`** (`genealogy`): preserve sheet ID `red-chamber-kin`, book title(s) [“Dream of the Red Chamber”], and every valid existing ID (10 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `asia`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `dream-of-the-red-chamber` | Dream of the Red Chamber | Traditionally attributed to Cao Xueqin | Chengjia · 1791 edition edited by Cheng Weiyuan and Gao E | `direct` | `red-chamber` / Dream of the Red Chamber | 42 / 42 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `dream-of-the-red-chamber` — *Dream of the Red Chamber*
- **Research question:** Why can readers connect Daiyu’s death to the wedding while Baoyu cannot?
- **Current opening:** The unveiling leaves Baoyu asking who his bride is until Xiren names Baochai. In Chengjia chapters 97–98, Daiyu’s mourners think they hear music from afar. Their cries never reach the bridal room.
- **Stated reading limit:** The shared hour gives no minute-by-minute order. The attribution of the continuation remains open.
- **`work.field` (clean):** `Encounters and relationships` — Wikisource · Chengjia chapter 56, garden stewards · primary text (<https://zh.wikisource.org/zh-hant/%E7%B4%85%E6%A8%93%E5%A4%A2%EF%BC%88%E7%A8%8B%E7%94%B2%E6%9C%AC%EF%BC%89/%E4%BA%94%E5%8D%81%E5%85%AD>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **6 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/expansion-v3/red-chamber.json` | 107.2 KiB | JSON keys: id, title, summary, confidence, targets[4], citations[5], reading[120], events[42], bounds[4], places[20] |
| `research/expansion-v3/red-chamber.md` | 6.7 KiB | Dream of the Red Chamber / Who lives in the garden? · Choose the witness · Follow Daiyu to the garden · Separate family, protection and custody · Reconnect the two rooms · Evidence limits · A second Chinese chapter index |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/asia.md#red-chamber`](../../docs/briefs/asia.md#red-chamber) (**Dream of the Red Chamber**).
- **Brief header:** **Works** `dream-of-the-red-chamber` · **Sheet** `grand-view-garden` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > A flat plan, as a garden designer would draw it, of the Grand View Garden and the two Jia mansions below it on their street. The garden fills the top two-thirds of the sheet: hills in soft green, one stream winding through all of it, a lake in the middle, and seven walled courts, each with its plant and its girl. Below, the mansions are rows of grey courtyards, crowded and formal. The stream is the strong thing on the sheet. It comes in at a sluice in the north wall, feeds every court and leaves under the south wall by Baoyu’s door.
  > **Why this one.** The novel happens in a garden built for one night’s visit by an imperial consort and then lent to children. Who lives where is who they are: Daiyu among bamboo, Baochai among scentless vines, Li Wan in a fake farm. Three long walks in the book (the naming in chapter 17, Granny Liu in 40–41, the night search in 74) go round it clockwise, and the plan below holds all three.
- **Composition note:** North up. The book gives no plan and no measure of width, only that the ground came to “three and a half li” (chapter 16). Everything is placed from what the characters say and where they walk. The sheet note says so. No scale bar. A compass, because the book gives directions.
- **Brief completion cues:**
  > - The stream can be followed with a finger from the sluice to the south wall, through Daoxiang Village, the lake and Xiaoxiang Lodge.
  > - The three walks of chapters 17, 40 and 74 each go round clockwise without crossing a wall.
  > - Each of the eight residences shows its plant, and the key gives each resident’s kin to Baoyu.
  > - Xiaoxiang Lodge and Yihong Court are both within 200 units of the main gate.
  > - The bridal rooms are in the mansion, outside the garden wall, and Xiaoxiang Lodge is inside it. Both are labelled with their chapter.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/red-chamber.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/red-chamber.json`, create `.scratch/red-chamber/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~82 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `red-chamber` | `diagram:board` | `new` | **P1 (thin)** | `33,377 B` | `23,148 B` | `29,005 B` | `0.875` | 0 | 1 deficit(s): sources: 3 < 4 |
| `red-chamber-garden` | `land` (survey) | `new` | **P1 (thin)** | `83,879 B` | `74,602 B` | `135,825 B` | `0.588` | 0 | 3 deficit(s): stops: 13 < 60; passages: 4 < 30; … |
| `red-chamber-kin` | `genealogy` | `new` | **P0 (stub)** | `19,044 B` | `40,861 B` | `55,608 B` | `0.654` | 0 | 4 deficit(s): routes: 2 < 4; stops: 9 < 20; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `red-chamber-kin` — Baoyu’s two cousins (P0, `genealogy`)

- **Directory:** `data/red-chamber-kin/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.654` | **Size Band:** `belowP10`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Subtitle:** Two lines of kinship, one wedding
- **Current Sheet Note:** Follow Jia Zheng up to his parents and down through his sister to Daiyu. Then start again at Lady Wang and cross to her sister, Baochai’s mother. Both women are Baoyu’s cousins. Only the line to Baochai carries a marriage.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `19,044 B` | **`40,861 B`** (p50: `55,608 B`) | **+21,817 B needed** | **FAIL** |
| `routes` | `2` | `>= 4` | **+2 needed** | **FAIL** |
| `stops` | `9` | `>= 20` | **+11 needed** | **FAIL** |
| `sources` | `6` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `19,044 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | +9,628 B | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 2 < 4`
- `stops: 9 < 20`
- `dirBytes: 19044 < 28672`
- `dirBytes: 19044 < historical p25 40861`

**Current Content Inventory:** nodes: 10, unions: 4, houses: 5, edges: 2.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Dream of the Red Chamber | 2 | 9 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `red-chamber-kin` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `red-chamber-kin`:**
1. **Expand character/campaign routes (+2 minimum, from 2 to >=4)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+11 minimum, from 9 to >=20)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 10 (aim >=24 where text supports); edges 2 (aim >=11)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
4. **Meet hard historical `p25` byte floor (+21,817 B minimum, from 19,044 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Dream of the Red Chamber”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `red-chamber-garden` — Gates and gardens (P1, `land`, survey)

- **Directory:** `data/red-chamber-garden/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.588` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Daiyu passes Ningguo and turns in by the west corner gate of Rongguo. Above the street, follow the numbers in the list of garden homes. Baoyu and Daiyu count on being close. The room beyond hearing on his wedding night is a different one.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `83,879 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `9` | `>= 8` | ok | PASS |
| `stops` | `13` | `>= 60` | **+47 needed** | **FAIL** |
| `passages` | `4` | `>= 30` | **+26 needed** | **FAIL** |
| `sources` | `9` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 13 < 60`
- `passages: 4 < 30`
- `distinct routes: 2 < 8`

**Current Content Inventory:** places/settlements: 12 (12 major) · estimates: 0 · regions: 3 · titles: 17 · details: 0 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Dream of the Red Chamber | 9 | 13 | 13 | 9 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `red-chamber-garden` (1 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 7 of 9 in “Dream of the Red Chamber”: Baochai’s residence, Daiyu’s residence, Yingchun’s residence, Tanchun’s residence, Xichun’s residence,

**Visual Quality & Composition Standard for `red-chamber-garden` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `red-chamber-garden`:**
1. **Expand grounded stops (+47 minimum, from 13 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Author routed `passages` (+26 minimum, from 4 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Resolve `tools/depth.js` integrity failure (`distinct routes: 2 < 8`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
4. **Protect hard `p25` byte floor**: currently `83,879 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
5. **Clean up existing `tools/review.js` findings (1 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `red-chamber` — Out of earshot (P1, `diagram:board`)

- **Directory:** `data/red-chamber/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.875` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Who can hear whom?
- **Current Sheet Note:** Why can readers connect Daiyu’s death to the wedding while Baoyu cannot? The narrator brings the two rooms into one hour. No cry crosses the gap. At the foot of the picture follow the order of the telling. Baochai gives Baoyu the news before the narrator takes us back to the lodge.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `33,377 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `86` | `>= 50` | ok | PASS |
| `sources` | `3` | `>= 4` | **+1 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 4`

**Current Content Inventory:** primitives: 86, mark types (5): text, card, rule, shape, link, sourced claims: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Dream of the Red Chamber | 0 | 0 | 0 | 3 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `red-chamber` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `red-chamber`:**
1. **Expand primary bibliography (+1 minimum, from 3 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Protect hard `p25` byte floor**: currently `33,377 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/red-chamber patches
git status --short
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/asia.json`, `data/plates/asia.json`, `docs/readings/asia.md`, and every existing file in `data/red-chamber/`, `data/red-chamber-garden/`, `data/red-chamber-kin/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/red-chamber/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/red-chamber.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/red-chamber.js
   git diff --stat
   /usr/bin/node tools/generators/red-chamber.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/red-chamber.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/red-chamber.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: red-chamber-kin (genealogy)
/usr/bin/python3 tools/preview.py --spec data/red-chamber-kin/map.json --out .scratch/red-chamber-kin/full
/usr/bin/python3 tools/preview.py --spec data/red-chamber-kin/map.json --crop 0,0,700,480 --out .scratch/red-chamber-kin/nw
/usr/bin/python3 tools/preview.py --spec data/red-chamber-kin/map.json --crop 700,0,700,480 --out .scratch/red-chamber-kin/ne
/usr/bin/python3 tools/preview.py --spec data/red-chamber-kin/map.json --crop 0,480,700,480 --out .scratch/red-chamber-kin/sw
/usr/bin/python3 tools/preview.py --spec data/red-chamber-kin/map.json --crop 700,480,700,480 --out .scratch/red-chamber-kin/se
/usr/bin/python3 tools/preview.py red-chamber-kin --reader --out .scratch/red-chamber-kin/reader
# Sheet: red-chamber-garden (land)
/usr/bin/python3 tools/preview.py --spec data/red-chamber-garden/map.json --out .scratch/red-chamber-garden/full
/usr/bin/python3 tools/preview.py --spec data/red-chamber-garden/map.json --crop 0,0,700,480 --out .scratch/red-chamber-garden/nw
/usr/bin/python3 tools/preview.py --spec data/red-chamber-garden/map.json --crop 700,0,700,480 --out .scratch/red-chamber-garden/ne
/usr/bin/python3 tools/preview.py --spec data/red-chamber-garden/map.json --crop 0,480,700,480 --out .scratch/red-chamber-garden/sw
/usr/bin/python3 tools/preview.py --spec data/red-chamber-garden/map.json --crop 700,480,700,480 --out .scratch/red-chamber-garden/se
/usr/bin/python3 tools/preview.py red-chamber-garden --reader --out .scratch/red-chamber-garden/reader
# Sheet: red-chamber (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/red-chamber/map.json --out .scratch/red-chamber/full
/usr/bin/python3 tools/preview.py --spec data/red-chamber/map.json --crop 0,0,700,480 --out .scratch/red-chamber/nw
/usr/bin/python3 tools/preview.py --spec data/red-chamber/map.json --crop 700,0,700,480 --out .scratch/red-chamber/ne
/usr/bin/python3 tools/preview.py --spec data/red-chamber/map.json --crop 0,480,700,480 --out .scratch/red-chamber/sw
/usr/bin/python3 tools/preview.py --spec data/red-chamber/map.json --crop 700,480,700,480 --out .scratch/red-chamber/se
/usr/bin/python3 tools/preview.py red-chamber --reader --out .scratch/red-chamber/reader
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
}' red-chamber red-chamber-garden red-chamber-kin

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/red-chamber/map.json
/usr/bin/node tools/check.js --spec data/red-chamber-garden/map.json
/usr/bin/node tools/check.js --spec data/red-chamber-kin/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/red-chamber/map.json --json
/usr/bin/node tools/review.js --spec data/red-chamber-garden/map.json --json
/usr/bin/node tools/review.js --spec data/red-chamber-kin/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/red-chamber.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/red-chamber.js && git diff --stat

# 8. Validate patches/red-chamber.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/red-chamber.json","utf8"));
if(p.group!=="red-chamber")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/red-chamber.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/asia.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `red-chamber-kin` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `red-chamber-garden` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `red-chamber` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/red-chamber.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/red-chamber/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/red-chamber.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/red-chamber.json` (NEVER `tools/kit/write.js` or shared register files).
