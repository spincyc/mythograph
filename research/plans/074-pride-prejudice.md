# Plan 074: Pride and Prejudice (`pride-prejudice`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `074 / 146` |
| **Source Group** | `pride-prejudice` (Pride and Prejudice) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.883`) |
| **Subject / Category** | `britain` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/britain.json`) |
| **Blocked Citations to Eradicate** | **34 file occurrence(s)** across 34 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/pride-prejudice.test.js`, `tests/pride-and-prejudice.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/britain.md#pride-prejudice`](../../docs/briefs/britain.md#pride-prejudice) |
| **Readings Guide** | `docs/readings/britain.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/pride-prejudice.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/pride-and-prejudice/` | **P1 (thin)** | `book-01.json` (26.4 KiB), `geography.json` (194.6 KiB), `land.json` (4.3 KiB), `map.json` (0.4 KiB), `passages.json` (5.7 KiB), `places.json` (7.4 KiB) | `244,511 B` |

- **Group Focused Test(s):** `tests/pride-prejudice.test.js`, `tests/pride-and-prejudice.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/pride-prejudice.json` (write `{"group":"pride-prejudice"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/britain.json`, `data/works/britain.json`, `docs/readings/britain.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/pride-prejudice.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`pride-and-prejudice`** (`land`): preserve sheet ID `pride-and-prejudice`, book title(s) [“Pride and Prejudice”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `britain`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `pride-and-prejudice` | Pride and Prejudice | Jane Austen | George Allen illustrated edition · Project Gutenberg 1342 | `direct` | `pride-and-prejudice` / Pride and Prejudice | 72 / 72 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `pride-and-prejudice` — *Pride and Prejudice*
- **Research question:** When Elizabeth jokes that she fell for Darcy’s grounds, what else happened during that visit?
- **Current opening:** In chapter 43 Elizabeth imagines owning Pemberley but doubts she could welcome the Gardiners there. Darcy then invites her uncle to fish. Her chapter 59 joke leaves several motives in play.
- **Stated reading limit:** The joke leaves open what mattered most to Elizabeth and when her feelings changed.
- **`work.field` (clean):** `Encounters and relationships` — Jane Austen, Pride and Prejudice · Project Gutenberg 1342 · chapter 43, Pemberley walk · primary text (<https://www.gutenberg.org/files/1342/1342-h/1342-h.htm#CHAPTER_XLIII>)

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
| `research/expansion/pride-prejudice.json` | 88.4 KiB | JSON keys: title, targets[1], confidence, summary, conventions{4}, edition, sourceHtmlSha256, sources[61], citations[61], gazetteer[40] |
| `research/expansion/pride-prejudice.md` | 14.0 KiB | Pride and Prejudice · Reading the warp · Projection tests · Evidence and limits · Scene register |
| `research/expansion/ranking.json` | 21.5 KiB | JSON keys: title, targets[36], confidence, summary, baseline, weights{5}, rubric, ties[3], candidates[36] |
| `research/expansion/ranking.md` | 8.8 KiB | What the next twelve works would let readers test · How to read the scores · Sensitivity |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/unification-v2/late-letters.json` | 30.4 KiB | JSON keys: id, ordinal, title, domain, summary, question, methodNote, confidence, targets[8], citations[8] |
| `research/unification-v2/late-letters.md` | 14.7 KiB | Letters That Arrive Too Late · Atlas 19 · Time & Causality · Begin with two closed windows · Follow the document through changes of custody · Test the clock behind each conclusion · Move the comparison into a public reading · Witnesses in reading order · Destinations |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |
| `research/verification/legacy-expansion-oracles.json` | 170.2 KiB | JSON keys: title, targets[12], summary, confidence, wave, cohort, coverage[12], counts{11}, contract{7}, operators{9} |
| `research/verification/legacy-expansion-oracles.md` | 8.3 KiB | Wave 5 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/britain.md#pride-prejudice`](../../docs/briefs/britain.md#pride-prejudice) (**Pride and Prejudice**).
- **Brief header:** **Works** `pride-and-prejudice` · **Sheet** `pride-and-prejudice` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Three maps side by side. On the left, Longbourn and the fields round it, where Elizabeth walks: one mile to Meryton, three miles to Netherfield, over stiles and through mud. On the right, the park at Pemberley, as she sees it in chapter 43, from the lodge up through the wood to the place where the wood stops and the house appears across the valley. In the middle, England from Brighton to the Peak, with the roads that join the two estates and every journey the plot needs. One scarlet line runs through all three panels: Wickham’s, from the steward’s house at Pemberley to Meryton, Brighton, a lodging in London and the road north to Newcastle.
  > **Why this one.** The novel is about who can go where, and at whose cost. Elizabeth goes where other people’s carriages take her. Darcy calls fifty miles “little more than half a day’s journey”. Lydia’s flight is a road that the searchers lose at Clapham. The tour that should have gone to the Lakes is cut short, which is why Elizabeth is at Pemberley on the day Darcy comes home early. The home she will lose by the entail stands on the left, and the house she might be mistress of stands on the right.
- **Composition note:** Chart `land`, `"panels": { "x": [370, 1030] }`. Write “Scales differ” under the title. North is up in all three panels.
- **Brief completion cues:**
  > - The scarlet line can be followed through all three panels without lifting a finger, except at the Ramsgate and Newcastle edge arrows.
  > - In the right panel the house, the valley and the wood stand one above the other, and the eminence faces the house.
  > - Clapham, the dashed line north and the word “Gretna” are readable without zooming.
  > - Every guessed place is an estimate with a dashed badge, and the left panel shows the three distances in words.
  > - Choosing “Elizabeth and the Gardiners” lights the centre and the right panels.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/pride-prejudice.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 34 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bakewell` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Birmingham` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blenheim_Palace` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Brighton` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cambridge` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chatsworth_House` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chipping_Barnet` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Clapham` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dovedale` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Epsom` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Great_North_Road_(Great_Britain)` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gretna_Green` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hatfield,_Hertfordshire` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kenilworth` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lake_District` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Matlock,_Derbyshire` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Newcastle_upon_Tyne` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[20] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Oxford` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[21] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ramsgate` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[22] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Stamford,_Lincolnshire` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[23] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Stevenage` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[24] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Warwick` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[25] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Westerham` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[26] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Alconbury` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[27] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wansford,_Cambridgeshire` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[28] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Colsterworth` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[29] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Grantham` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[30] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Newark-on-Trent` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[31] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Retford` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[32] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Baldock` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[33] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Biggleswade` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[34] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gracechurch_Street` |
| Sheet `pride-and-prejudice` | data/pride-and-prejudice/geography.json -> sources[35] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/City_of_London` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/pride-prejudice.json`, create `.scratch/pride-prejudice/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~72 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `pride-and-prejudice` | `land` | `orig` | **P1 (thin)** | `244,511 B` | `74,602 B` | `135,825 B` | `0.883` | 34 | 3 deficit(s): relief: 3 < 6; coastVertices: 4 < 5; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `pride-and-prejudice` — Longbourn to Pemberley (P1, `land`)

- **Directory:** `data/pride-and-prejudice/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.883` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Three scales. England is real, and the towns stand where they are. Austen names Westerham, Bakewell, Clapham and Epsom but never places Longbourn, Meryton, Lambton or Pemberley, so those are guesses, kept to her distances. One mile to Meryton, three miles to Netherfield, twenty-four miles to London, within five miles o…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `244,511 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 8` | ok | PASS |
| `stops` | `71` | `>= 40` | ok | PASS |
| `passages` | `52` | `>= 18` | ok | PASS |
| `sources` | `36` | `>= 5` | ok | PASS |
| `relief` | `3` | `>= 6` | **+3 needed** | **FAIL** |
| `coastVertices` (min polygon) | `4` (6 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `34` | `0` | **remove 34 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `relief: 3 < 6`
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 18 (4 major) · estimates: 37 · regions: 5 · titles: 67 · details: 15 · rivers: 1, hills: 2, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Pride and Prejudice | 8 | 71 | 71 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `pride-and-prejudice` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `pride-and-prejudice`:**
1. **Eradicate all 34 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/pride-prejudice.json`.
2. **Build grounded physical terrain relief (+3 minimum, from 3 to >=6)**: add distinct text-verified `rivers`, `hills`, and `ridges` in `land.json` that shape the journeys and reflect the book's actual geography.
3. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
4. **Protect hard `p25` byte floor**: currently `244,511 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/pride-prejudice patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/britain.json`, `data/plates/britain.json`, `docs/readings/britain.md`, and every existing file in `data/pride-and-prejudice/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/pride-prejudice/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/pride-and-prejudice/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/pride-prejudice.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/pride-prejudice.test.js`, `tests/pride-and-prejudice.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: pride-and-prejudice (land)
/usr/bin/python3 tools/preview.py --spec data/pride-and-prejudice/map.json --out .scratch/pride-and-prejudice/full
/usr/bin/python3 tools/preview.py --spec data/pride-and-prejudice/map.json --crop 0,0,700,480 --out .scratch/pride-and-prejudice/nw
/usr/bin/python3 tools/preview.py --spec data/pride-and-prejudice/map.json --crop 700,0,700,480 --out .scratch/pride-and-prejudice/ne
/usr/bin/python3 tools/preview.py --spec data/pride-and-prejudice/map.json --crop 0,480,700,480 --out .scratch/pride-and-prejudice/sw
/usr/bin/python3 tools/preview.py --spec data/pride-and-prejudice/map.json --crop 700,480,700,480 --out .scratch/pride-and-prejudice/se
/usr/bin/python3 tools/preview.py pride-and-prejudice --reader --out .scratch/pride-and-prejudice/reader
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
}' pride-and-prejudice

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/pride-and-prejudice/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/pride-and-prejudice/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/pride-prejudice.test.js
/usr/bin/node --test tests/pride-and-prejudice.test.js

# 8. Validate patches/pride-prejudice.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/pride-prejudice.json","utf8"));
if(p.group!=="pride-prejudice")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/pride-prejudice.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/britain.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `pride-and-prejudice` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/pride-prejudice/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/pride-prejudice.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/pride-prejudice.json` (NEVER `tools/kit/write.js` or shared register files).
