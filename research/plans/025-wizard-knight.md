# Plan 025: The Wizard Knight (`wizard-knight`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `025 / 146` |
| **Source Group** | `wizard-knight` (The Wizard Knight) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.845`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **24 file occurrence(s)** across 11 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/wizard-knight.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/wizard-knight.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/wizard-knight-worlds/` | **P0 (stub)** | `geography.json` (57.9 KiB), `land.json` (0.0 KiB), `map.json` (0.4 KiB), `passages.json` (5.0 KiB), `places.json` (6.3 KiB) | `71,310 B` |
| `data/wizard-knight-mythgarthr/` | **P0 (stub)** | `geography.json` (2.0 KiB), `land.json` (17.2 KiB), `map.json` (0.4 KiB), `passages.json` (6.0 KiB), `places.json` (6.5 KiB) | `32,949 B` |
| `data/wizard-knight-timeline/` | **P1 (thin)** | `geography.json` (40.9 KiB), `map.json` (0.4 KiB), `places.json` (0.3 KiB), `vol-01-the-knight.json` (3.9 KiB), `vol-02-the-wizard.json` (4.9 KiB) | `51,591 B` |
| `data/wizard-knight-cosmology/` | **P2 (thin)** | `geography.json` (27.5 KiB), `map.json` (0.6 KiB) | `28,758 B` |

- **Group Focused Test(s):** `tests/wizard-knight.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/wizard-knight.json` (write `{"group":"wizard-knight"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/wizard-knight.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`wizard-knight-worlds`** (`elevation`): preserve sheet ID `wizard-knight-worlds`, book title(s) [“The Knight”, “The Wizard”], and every valid existing ID (16 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`wizard-knight-mythgarthr`** (`land`): preserve sheet ID `wizard-knight-mythgarthr`, book title(s) [“The Knight”, “The Wizard”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`wizard-knight-timeline`** (`timeline:warp`): preserve sheet ID `wizard-knight-timeline`, book title(s) [“The Knight”, “The Wizard”], and every valid existing ID (38 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`wizard-knight-cosmology`** (`diagram:cosmology`): preserve sheet ID `wizard-knight-cosmology`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-knight` | The Knight | Gene Wolfe | The Wizard Knight | `direct` | `wizard-knight-worlds` / The Knight | 14 / 14 | clean |
| 2 | `the-wizard` | The Wizard | Gene Wolfe | The Wizard Knight | `direct` | `wizard-knight-mythgarthr` / The Wizard | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-knight` — *The Knight*
- **`work.field` (clean):** `Kinds and names` — The Duchy of Cumberbatch · Knight Notes, chapters 68–69, commentary (<https://duchyofcumberbatch.wordpress.com/2015/03/11/wk-commentaries-the-knight-chapters-68-69/>)

#### `the-wizard` — *The Wizard*
- **`work.field` (clean):** `Another question` — Knight Notes · The Wizard, chapter 38, The Dragon Soldiers · commentary (<https://duchyofcumberbatch.wordpress.com/2015/03/25/wk-commentaries-the-wizard-chapters-38-40/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **34 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/dual-histories.json` | 17.8 KiB | JSON keys: title, targets[4], summary, confidence, scope, conventions{4}, sources[12], citations[12], analyses[2] |
| `research/chronology/dual-histories.md` | 10.5 KiB | Two rulers can carry more than two histories · The Wizard Knight · The Ægypt Cycle · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/wizard-knight-genealogy.json` | 89.7 KiB | JSON keys: id, title, baseline, summary, confidence, targets[5], citations[5], witnesses{40}, nodes[102], edges[147] |
| `research/companions-v3/lineages/wizard-knight-genealogy.md` | 4.4 KiB | Two Ables, two brothers and a letter · Follow the names · Six companion views · Build and verify |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-correspondence.json` | 51.2 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[6], citations[6], plates[5] |
| `research/diagrams-v2/plates-correspondence.md` | 11.9 KiB | Wolfe and Crowley · The shape of an address · The Wizard Knight · The letter to Ben · The Sorcerer’s House · The means of reply · Pirate Freedom · The interruption after the novitiate · Little, Big · Walking into view · Ægypt · Rose retells the turn · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `thresholds-oracles.json`, `thresholds-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Knight%20Gene%20Wolfe` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 24 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_(novel)` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/books/wk-01.json (“The Knight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/books/wk-01.json (“The Knight”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/books/wk-02.json (“The Wizard”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/books/wk-02.json (“The Wizard”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-worlds` | data/wizard-knight-worlds/books/wk-02.json (“The Wizard”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_(novel)` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_(novel)` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/books/wk-01.json (“The Knight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/books/wk-01.json (“The Knight”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/books/wk-02.json (“The Wizard”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/books/wk-02.json (“The Wizard”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-mythgarthr` | data/wizard-knight-mythgarthr/books/wk-02.json (“The Wizard”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_(novel)` |
| Sheet `wizard-knight-timeline` | data/wizard-knight-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-timeline` | data/wizard-knight-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-timeline` | data/wizard-knight-timeline/vol-01-the-knight.json (“The Knight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-timeline` | data/wizard-knight-timeline/vol-01-the-knight.json (“The Knight”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-timeline` | data/wizard-knight-timeline/vol-02-the-wizard.json (“The Wizard”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-cosmology` | data/wizard-knight-cosmology/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_Knight` |
| Sheet `wizard-knight-cosmology` | data/wizard-knight-cosmology/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Knight_(novel)` |
| Sheet `wizard-knight-cosmology` | data/wizard-knight-cosmology/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wizard_(novel)` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/wizard-knight.json`, create `.scratch/wizard-knight/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~62 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `wizard-knight-worlds` | `elevation` | `orig` | **P0 (stub)** | `71,310 B` | `203,295 B` | `292,050 B` | `0.845` | 3 | 3 deficit(s): structures: 78 < 350; dirBytes: 71310 < historical p25 203295; … |
| `wizard-knight-mythgarthr` | `land` | `orig` | **P0 (stub)** | `32,949 B` | `74,602 B` | `135,825 B` | `1.000` | 3 | 2 deficit(s): dirBytes: 32949 < historical p25 74602; weak_citation: en.wikipedia.org |
| `wizard-knight-timeline` | `timeline:warp` | `orig` | **P1 (thin)** | `51,591 B` | `53,907 B` | `68,539 B` | `1.000` | 2 | 2 deficit(s): dirBytes: 51591 < historical p25 53907; weak_citation: en.wikipedia.org |
| `wizard-knight-cosmology` | `diagram:cosmology` | `orig` | **P2 (thin)** | `28,758 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `wizard-knight-worlds` — The Seven Worlds (P0, `elevation`)

- **Directory:** `data/wizard-knight-worlds/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.845` | **Size Band:** `belowP10`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Schematic vertical cross-section of Gene Wolfe’s seven-tiered cosmos (Elysion, Kleos, Skai, Mythgarthr, Aelfrice, Muspel, Niflheim) with Tier-4 parallel realms (America, Dream). Wolfe published no official maps; tier proportions, vertical portals (Tower of Glas, Well of Eterne, Burning Mountain), and time-dilation tran…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `71,310 B` | **`203,295 B`** (p50: `292,050 B`) | **+131,985 B needed** | **FAIL** |
| `structures` | `78` | `>= 350` | **+272 needed** | **FAIL** |
| `routes` | `38` | `>= 6` | ok | PASS |
| `stops` | `122` | `>= 30` | ok | PASS |
| `passages` | `28` | `>= 15` | ok | PASS |
| `sources` | `6` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 78 < 350`
- `dirBytes: 71310 < historical p25 203295`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 16 (8 major) · estimates: 4 · regions: 5 · titles: 24 · details: 6 · structures: 78, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/wk-01.json` | The Knight | 20 | 50 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `books/wk-02.json` | The Wizard | 18 | 72 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `wizard-knight-worlds` (8 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 9 of 20 in “The Knight”: Sir Ravd of Redhall, Svon, Bold Berthold, Mani, Disira, Ossar, Gylf, Old Man Toug and 1 more
- **LOOK: Place no journey visits** (`1`): 1 place: “Parka's Loom”
- **LOOK: Source never cited** (`2`): 1 entry in the sources of “The Knight”: 2 https://sf-encyclopedia.com/entry/wolfe_gene ; 3 entries in the sources of “The Wizard”: 1 https://en.wikipedia.org/wiki/The_Knight_(novel), 2 https://en.wikipedia.org/wiki/The_Wizard_(no
- **LOOK: Long note** (`2`): the note of “Sir Able of the High Heart” in “The Knight” is 85 words ; the note of “Sir Able of the High Heart” in “The Wizard” is 84 words
- **LOOK: Jargon** (`1`): “liminal” in 1 place: the limits of “The Wizard”
- **LOOK: Straight quotes** (`1`): 5 texts: “Parka's Loom”, “Valfather's Castle”, “Kulili's Deep” and 2 more

**Visual Quality & Composition Standard for `wizard-knight-worlds` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `wizard-knight-worlds`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wizard-knight.json`.
2. **Deepen cutaway architectural geometry (+272 structures minimum, from 78 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
3. **Meet hard historical `p25` byte floor (+131,985 B minimum, from 71,310 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“The Knight”, “The Wizard”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (8 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `wizard-knight-mythgarthr` — Mythgarthr (P0, `land`)

- **Directory:** `data/wizard-knight-mythgarthr/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Interpretive horizontal geography of Mythgarthr — western Celidon (Irring River, Forcetti, Sheerwall Castle, Redhall, Kingsdoom), northern Jotunland (Utgard, Jotunhome, Fog Labyrinth), western threshold isles (Bluestone Island, Isle of Glas), and eastern Osterland. Gene Wolfe included no maps in either novel; coastline…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `32,949 B` | **`74,602 B`** (p50: `135,825 B`) | **+41,653 B needed** | **FAIL** |
| `routes` | `38` | `>= 8` | ok | PASS |
| `stops` | `134` | `>= 40` | ok | PASS |
| `passages` | `37` | `>= 18` | ok | PASS |
| `sources` | `6` | `>= 5` | ok | PASS |
| `relief` | `26` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `10` (6 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 32949 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 18 (10 major) · estimates: 3 · regions: 5 · titles: 17 · details: 8 · rivers: 7, hills: 5, ridges: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/wk-01.json` | The Knight | 20 | 64 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `books/wk-02.json` | The Wizard | 18 | 70 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `wizard-knight-mythgarthr` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 3 of 20 in “The Knight”: Queen Disiri, Disira, Ossar
- **LOOK: Source never cited** (`2`): 1 entry in the sources of “The Knight”: 2 https://sf-encyclopedia.com/entry/wolfe_gene ; 3 entries in the sources of “The Wizard”: 1 https://en.wikipedia.org/wiki/The_Knight_(novel), 2 https://en.wikipedia.org/wiki/The_Wizard_(no
- **LOOK: Long note** (`2`): the note of “Sir Able of the High Heart” in “The Knight” is 73 words ; the note of “Sir Able of the High Heart” in “The Wizard” is 64 words
- **LOOK: Jargon** (`1`): “liminal” in 1 place: the limits of “The Wizard”
- **LOOK: Straight quotes** (`1`): 2 texts: “King Gilling's Hall”, “Lord Escan's Library”

**Visual Quality & Composition Standard for `wizard-knight-mythgarthr` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `wizard-knight-mythgarthr`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wizard-knight.json`.
2. **Meet hard historical `p25` byte floor (+41,653 B minimum, from 32,949 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“The Knight”, “The Wizard”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `wizard-knight-timeline` — The Wizard Knight · Timeline (P1, `timeline:warp`)

- **Directory:** `data/wizard-knight-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Able recounts the two volumes in a letter to Ben. The rows compare the time he experiences with the time his friends spend waiting. A chapter can return to another strand of the same journey.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `51,591 B` | **`53,907 B`** (p50: `68,539 B`) | **+2,316 B needed** | **FAIL** |
| `events` | `38` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `17` routes / `104` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `16` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 51591 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 38, tracks: 4, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-knight.json` | The Knight | 8 | 42 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-the-wizard.json` | The Wizard | 9 | 62 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `wizard-knight-timeline` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 2 entries in geography.sources: 2 https://sf-encyclopedia.com/entry/wolfe_gene, 3 https://www.wolfewiki.com/ ; 1 entry in the sources of “The Knight”: 2 https://us.macmillan.com/books/9781429915540/thewizard/
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Toug” in “The Knight”

**Visual Quality & Composition Standard for `wizard-knight-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `wizard-knight-timeline`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wizard-knight.json`.
2. **Meet hard historical `p25` byte floor (+2,316 B minimum, from 51,591 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“The Knight”, “The Wizard”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `wizard-knight-cosmology` — The Wizard Knight · The Seven Worlds from Niflheim to Kleos (P2, `diagram:cosmology`)

- **Directory:** `data/wizard-knight-cosmology/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cosmology`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Niflheim to Elysion — Vertical Hierarchy, Inter-World Time Dilation & the Letter to Ben
- **Current Sheet Note:** Cosmological atlas of Gene Wolfe’s seven-tiered universe in The Wizard Knight (The Knight and The Wizard): Tier 1 Niflheim (Most Low God), Tier 2 Muspel (Outer Hell), Tier 3 Aelfrice (Realm of the Aelf), Tier 4 Mythgarthr (Middle World, parallel to America and Dream), Tier 5 Skai (Overcyns and Valfather), Tier 6 Kleos …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `28,758 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `28,758 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cosmology` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `astrolabe.rings` | Support | `2` | `>= 1` | PASS | Concentric cosmological spheres/planes of the world model (minimum 1; aim for 3–6). |
| `astrolabe.nodes` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Named entities, realms, or phenomena positioned on their verified cosmological rings. |
| `spine.steps` | Support | `5` | `>= 1` | PASS | Ordered vertical/linear cosmological or narrative progression steps beside the astrolabe (minimum 1). |
| `matrix.rows` | Support | `7` | `>= 1` | PASS | CORE (>=4): Distinct structural categories, realms, or factions forming matrix rows. |
| `matrix.columns` | Support | `4` | `>= 1` | PASS | CORE (>=4): Distinct attributes, eras, or system axes forming matrix columns. |
| `legend` | Support | `3` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 6/6.

**Current `tools/review.js` Findings on `wizard-knight-cosmology` (7 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Niflheim to Elysion — Vertical Hierarchy, Inter-World Tim…” is 12 words ; “Wolfe’s Seven-Tiered Cosmos, Asymmetric Dilation & the Di…” is 13 words ; “ABLE’S VERTICAL & LATERAL CROSSINGS · FROM MINNESOTA CABI…” is 10 words
- **LOOK: Jargon** (`3`): “analytical” in 1 place: “ANALYTICAL QUESTION” ; “audit” in 1 place: “Seven-Tier Concordance & Time-Dilation Audit” ; “matrix” in 1 place: “Seven-World Taxonomic Matrix”
- **LOOK: Straight quotes** (`1`): 1 text: “Able's Vertical Ascent & Descent Spine”

**Visual Quality & Composition Standard for `wizard-knight-cosmology` (`diagram:cosmology`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `wizard-knight-cosmology`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wizard-knight.json`.
2. **Protect hard `p25` byte floor**: currently `28,758 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/wizard-knight patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/wizard-knight-worlds/`, `data/wizard-knight-mythgarthr/`, `data/wizard-knight-timeline/`, `data/wizard-knight-cosmology/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/wizard-knight/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/wizard-knight-worlds/`, `data/wizard-knight-mythgarthr/`, `data/wizard-knight-timeline/`, `data/wizard-knight-cosmology/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/wizard-knight.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/wizard-knight.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: wizard-knight-worlds (elevation)
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-worlds/map.json --out .scratch/wizard-knight-worlds/full
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-worlds/map.json --crop 0,0,700,480 --out .scratch/wizard-knight-worlds/nw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-worlds/map.json --crop 700,0,700,480 --out .scratch/wizard-knight-worlds/ne
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-worlds/map.json --crop 0,480,700,480 --out .scratch/wizard-knight-worlds/sw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-worlds/map.json --crop 700,480,700,480 --out .scratch/wizard-knight-worlds/se
/usr/bin/python3 tools/preview.py wizard-knight-worlds --reader --out .scratch/wizard-knight-worlds/reader
# Sheet: wizard-knight-mythgarthr (land)
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-mythgarthr/map.json --out .scratch/wizard-knight-mythgarthr/full
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-mythgarthr/map.json --crop 0,0,700,480 --out .scratch/wizard-knight-mythgarthr/nw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-mythgarthr/map.json --crop 700,0,700,480 --out .scratch/wizard-knight-mythgarthr/ne
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-mythgarthr/map.json --crop 0,480,700,480 --out .scratch/wizard-knight-mythgarthr/sw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-mythgarthr/map.json --crop 700,480,700,480 --out .scratch/wizard-knight-mythgarthr/se
/usr/bin/python3 tools/preview.py wizard-knight-mythgarthr --reader --out .scratch/wizard-knight-mythgarthr/reader
# Sheet: wizard-knight-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-timeline/map.json --out .scratch/wizard-knight-timeline/full
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-timeline/map.json --crop 0,0,700,480 --out .scratch/wizard-knight-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-timeline/map.json --crop 700,0,700,480 --out .scratch/wizard-knight-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-timeline/map.json --crop 0,480,700,480 --out .scratch/wizard-knight-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-timeline/map.json --crop 700,480,700,480 --out .scratch/wizard-knight-timeline/se
/usr/bin/python3 tools/preview.py wizard-knight-timeline --reader --out .scratch/wizard-knight-timeline/reader
# Sheet: wizard-knight-cosmology (diagram:cosmology)
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-cosmology/map.json --out .scratch/wizard-knight-cosmology/full
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-cosmology/map.json --crop 0,0,700,480 --out .scratch/wizard-knight-cosmology/nw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-cosmology/map.json --crop 700,0,700,480 --out .scratch/wizard-knight-cosmology/ne
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-cosmology/map.json --crop 0,480,700,480 --out .scratch/wizard-knight-cosmology/sw
/usr/bin/python3 tools/preview.py --spec data/wizard-knight-cosmology/map.json --crop 700,480,700,480 --out .scratch/wizard-knight-cosmology/se
/usr/bin/python3 tools/preview.py wizard-knight-cosmology --reader --out .scratch/wizard-knight-cosmology/reader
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
}' wizard-knight-worlds wizard-knight-mythgarthr wizard-knight-timeline wizard-knight-cosmology

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/wizard-knight-worlds/map.json
/usr/bin/node tools/check.js --spec data/wizard-knight-mythgarthr/map.json
/usr/bin/node tools/check.js --spec data/wizard-knight-timeline/map.json
/usr/bin/node tools/check.js --spec data/wizard-knight-cosmology/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/wizard-knight-worlds/map.json --json
/usr/bin/node tools/review.js --spec data/wizard-knight-mythgarthr/map.json --json
/usr/bin/node tools/review.js --spec data/wizard-knight-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/wizard-knight-cosmology/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/wizard-knight.test.js

# 8. Validate patches/wizard-knight.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/wizard-knight.json","utf8"));
if(p.group!=="wizard-knight")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/wizard-knight.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `wizard-knight-worlds` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `wizard-knight-mythgarthr` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `wizard-knight-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `wizard-knight-cosmology` (`diagram:cosmology`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/wizard-knight/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/wizard-knight.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/wizard-knight.json` (NEVER `tools/kit/write.js` or shared register files).
