# Plan 014: The Rifters Trilogy (`rifters`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `014 / 146` |
| **Source Group** | `rifters` (The Rifters Trilogy) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.753`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **23 file occurrence(s)** across 11 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/rifters.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/rifters` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/rifters` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/rifters.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/rifters-abyss/` | **P0 (stub)** | `abyss-01.json` (4.1 KiB), `abyss-02.json` (0.7 KiB), `abyss-03.json` (1.7 KiB), `geography.json` (19.7 KiB), `levels.json` (4.5 KiB), `map.json` (0.5 KiB), `passages.json` (2.2 KiB), `places.json` (6.0 KiB) | `40,254 B` |
| `data/rifters/` | **P1 (thin)** | `geography.json` (2.6 KiB), `land.json` (13.0 KiB), `map.json` (0.4 KiB), `passages.json` (11.6 KiB), `places.json` (8.6 KiB), `rif-01.json` (3.5 KiB), `rif-02.json` (9.2 KiB), `rif-03.json` (8.3 KiB) | `58,604 B` |
| `data/rifters-timeline/` | **P2 (thin)** | `geography.json` (42.7 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-starfish.json` (2.5 KiB), `vol-02-maelstrom.json` (2.7 KiB), `vol-03-ehemoth.json` (4.0 KiB) | `53,919 B` |
| `data/rifters-flow/` | **P2 (thin)** | `geography.json` (28.4 KiB), `map.json` (0.6 KiB) | `29,739 B` |

- **Group Focused Test(s):** `tests/rifters.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/rifters.json` (write `{"group":"rifters"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/rifters.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`rifters-abyss`** (`elevation`): preserve sheet ID `rifters-abyss`, book title(s) [“Starfish”, “Maelstrom”, “βehemoth”], and every valid existing ID (19 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`rifters`** (`land`): preserve sheet ID `rifters`, book title(s) [“Starfish”, “Maelstrom”, “βehemoth”], and every valid existing ID (19 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`rifters-timeline`** (`timeline:chronicle`): preserve sheet ID `rifters-timeline`, book title(s) [“Starfish”, “Maelstrom”, “βehemoth”], and every valid existing ID (39 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`rifters-flow`** (`diagram:flow`): preserve sheet ID `rifters-flow`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `starfish` | Starfish | Peter Watts | The Rifters Trilogy | `direct` | `rifters-abyss` / Starfish | 10 / 10 | clean |
| 2 | `maelstrom` | Maelstrom | Peter Watts | The Rifters Trilogy | `direct` | `rifters-timeline` / Maelstrom | 9 / 9 | clean |
| 3 | `behemoth` | βehemoth | Peter Watts | The Rifters Trilogy · β-Max and Seppuku | `direct` | `rifters-abyss` / βehemoth | 12 / 12 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `starfish` — *Starfish*
- **`work.field` (clean):** `Encounters and relationships` — Peter Watts · Starfish, Crush, pp. 68–70 · author’s PDF (<https://www.rifters.com/real/shorts/PeterWatts_Starfish.pdf#page=68>)

#### `maelstrom` — *Maelstrom*
- **`work.field` (clean):** `Descent and its limits` — Peter Watts, Maelstrom · Physalia, chapter V, Punctuated Equilibrium (p. 137) (<https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Maelstrom.pdf#page=137>)

#### `behemoth` — *βehemoth*
- **`work.field` (clean):** `Encounters and relationships` — Macmillan · β-Max, Counterstrike · opening excerpt (<https://us.macmillan.com/books/9781466881136/behemothbmax/>)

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
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/dual-eras.json` | 22.4 KiB | JSON keys: title, targets[6], summary, confidence, scope, conventions{4}, sources[14], citations[14], analyses[6] |
| `research/chronology/dual-eras.md` | 13.5 KiB | Which year is it for whom? · Dune · Foundation · The Expanse · Red Rising · Rifters · The Solar Cycle · Editions and witnesses |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-traces.json` | 56.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[10], citations[10], plates[5] |
| `research/diagrams-v2/plates-traces.md` | 13.2 KiB | Traces · What survives a broken sequence · Rifters · Two ways to count five years · Broken Earth · Voices bracketing an interlude · Bas-Lag · A credential acquired in arrears · Between Two Fires · Bread, burial and the barn · Zafón · Copies that carry messages · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Starfish%20Peter%20Watts` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 23 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `rifters` | data/rifters/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters` | data/rifters/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Juan_de_Fuca_Ridge` |
| Sheet `rifters` | data/rifters/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cascadia_subduction_zone` |
| Sheet `rifters` | data/rifters/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `rifters` | data/rifters/rif-01.json (“Starfish”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters` | data/rifters/rif-01.json (“Starfish”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Juan_de_Fuca_Ridge` |
| Sheet `rifters` | data/rifters/rif-01.json (“Starfish”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `rifters` | data/rifters/rif-02.json (“Maelstrom”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters` | data/rifters/rif-02.json (“Maelstrom”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cascadia_subduction_zone` |
| Sheet `rifters` | data/rifters/rif-02.json (“Maelstrom”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `rifters` | data/rifters/rif-03.json (“βehemoth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters` | data/rifters/rif-03.json (“βehemoth”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `rifters` | data/rifters/rif-03.json (“βehemoth”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Juan_de_Fuca_Ridge` |
| Sheet `rifters-timeline` | data/rifters-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters-timeline` | data/rifters-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Maelstrom_(Watts_novel)` |
| Sheet `rifters-timeline` | data/rifters-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Behemoth_(Watts_novel)` |
| Sheet `rifters-timeline` | data/rifters-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `rifters-timeline` | data/rifters-timeline/vol-01-starfish.json (“Starfish”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters-timeline` | data/rifters-timeline/vol-02-maelstrom.json (“Maelstrom”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters-timeline` | data/rifters-timeline/vol-03-ehemoth.json (“βehemoth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters-flow` | data/rifters-flow/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Starfish_(novel)` |
| Sheet `rifters-flow` | data/rifters-flow/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Maelstrom_(Watts_novel)` |
| Sheet `rifters-flow` | data/rifters-flow/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Behemoth_(Watts_novel)` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/rifters.json`, create `.scratch/rifters/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~54 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `rifters-abyss` | `elevation` | `orig` | **P0 (stub)** | `40,254 B` | `203,295 B` | `292,050 B` | `0.753` | 0 | 3 deficit(s): structures: 34 < 350; passages: 10 < 15; … |
| `rifters` | `land` | `orig` | **P1 (thin)** | `58,604 B` | `74,602 B` | `135,825 B` | `0.967` | 4 | 3 deficit(s): coastVertices: 4 < 5; dirBytes: 58604 < historical p25 74602; … |
| `rifters-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `53,919 B` | `53,907 B` | `68,539 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `rifters-flow` | `diagram:flow` | `orig` | **P2 (thin)** | `29,739 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `rifters-abyss` — Beebe Station & Atlantis (P0, `elevation`)

- **Directory:** `data/rifters-abyss/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.753` | **Size Band:** `belowP10`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Clarke lives three kilometres down at Beebe on the Juan de Fuca Ridge. Her station floats above the seabed on tethers. The ocean bands are compressed and the habitat is enlarged. The arrangement of the rooms, generators, shore cable and rock layers is illustrative. The separate Atlantic inset follows the opening of β-M…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `40,254 B` | **`203,295 B`** (p50: `292,050 B`) | **+163,041 B needed** | **FAIL** |
| `structures` | `34` | `>= 350` | **+316 needed** | **FAIL** |
| `routes` | `12` | `>= 6` | ok | PASS |
| `stops` | `56` | `>= 30` | ok | PASS |
| `passages` | `10` | `>= 15` | **+5 needed** | **FAIL** |
| `sources` | `5` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 34 < 350`
- `passages: 10 < 15`
- `dirBytes: 40254 < historical p25 203295`

**Current Content Inventory:** places/settlements: 19 (12 major) · estimates: 2 · regions: 8 · titles: 9 · details: 3 · structures: 34, levels: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `abyss-01.json` | Starfish | 8 | 40 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `abyss-02.json` | Maelstrom | 1 | 4 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `abyss-03.json` | βehemoth | 3 | 12 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `rifters-abyss` (2 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 2 of 8 in “Starfish”: Beebe Station Crew, Ken Lubin
- **LOOK: Place no journey visits** (`1`): 7 places: “Surface Support Platform”, “Epipelagic Thermocline”, “Mesopelagic Scattering Layer”, “Bathypelagic Cable Midpoint”, “Continental

**Visual Quality & Composition Standard for `rifters-abyss` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `rifters-abyss`:**
1. **Author routed `passages` (+5 minimum, from 10 to >=15)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
2. **Deepen cutaway architectural geometry (+316 structures minimum, from 34 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
3. **Meet hard historical `p25` byte floor (+163,041 B minimum, from 40,254 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Starfish”, “Maelstrom”, “βehemoth”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (2 total: Journey with one stop, Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `rifters` — Pacific Northwest & The Maelstrom (P1, `land`)

- **Directory:** `data/rifters/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-aspect regional chart of the Northeast Pacific and North American West Coast (31.8°–51.2° N, 101.2°–139.0° W) across Peter Watts’s The Rifters Trilogy (Starfish, Maelstrom, and βehemoth). Real geographic coastlines, Vancouver Island, Puget Sound, the Cascade–Sierra–Rocky Mountain cordilleras, and coastal cities si…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `58,604 B` | **`74,602 B`** (p50: `135,825 B`) | **+15,998 B needed** | **FAIL** |
| `routes` | `36` | `>= 8` | ok | PASS |
| `stops` | `171` | `>= 40` | ok | PASS |
| `passages` | `70` | `>= 18` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (4 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `dirBytes: 58604 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 19 (11 major) · estimates: 9 · regions: 8 · titles: 7 · details: 16 · rivers: 8, hills: 4, ridges: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `rif-01.json` | Starfish | 6 | 26 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rif-02.json` | Maelstrom | 15 | 99 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rif-03.json` | βehemoth | 15 | 46 | 0 | 8 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `rifters` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 1 of 6 in “Starfish”: βehemoth Microbe ; 6 of 15 in “βehemoth”: Patricia Rowan, Corporate Elites (“Corpses”), βehemoth Microbe, Seppuku Retrovirus Vector, Maelstrom Smart-Gels, Deep
- **LOOK: Jargon** (`3`): “dossier” in 1 place: the note of “Yves Scanlon” in “Maelstrom” ; “vector” in 1 place: “Seppuku Retrovirus Vector” ; “witness” in 1 place: the note of “Alice Jovellanos” in “βehemoth”

**Visual Quality & Composition Standard for `rifters` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `rifters`:**
1. **Eradicate all 13 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/rifters.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Meet hard historical `p25` byte floor (+15,998 B minimum, from 58,604 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Starfish”, “Maelstrom”, “βehemoth”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `rifters-flow` — The Rifters Trilogy · βehemoth Contagion, Bandwidth & Quarantine Flow (P2, `diagram:flow`)

- **Directory:** `data/rifters-flow/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:flow`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow` (36,296 B)
- **Current Subtitle:** The blast destroys Beebe. βehemoth reaches Oregon.
- **Current Sheet Note:** After the strike at Beebe Station on the Juan de Fuca Ridge, βehemoth spreads along the Oregon shore. In Maelstrom, electronic wildlife spreads Clarke’s name. Murphy visits Rowan the next day, just sixteen hours later (p. 10). Lubin waits more than a month on an island (p. 117). By the time Clarke reaches Atlantis, she…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,739 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `29,739 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `8` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:flow` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `strands` | Support | `3` | `>= 1` | PASS | Parallel participant or resource bands flowing across stages (minimum 1). |
| `counterThreads` | Support | `1` | `>= 1` | PASS | Opposing or intersecting narrative/enemy counter-flows crossing primary strands (minimum 1). |
| `artifacts` | Support | `2` | `>= 1` | PASS | Tracked physical objects, letters, weapons, or currencies moving through the flow (minimum 1). |
| `metricSeries.biomes` | Support | `4` | `>= 1` | PASS | Grounded environmental or quantitative band series aligned with stages (minimum 1). |
| `ledger.phases` | Support | `4` | `>= 1` | PASS | Phase summary ledger entries explaining attrition, turnings, or outcomes per stage (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 21, populated layers: 6/6.

**Current `tools/review.js` Findings on `rifters-flow` (7 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`5`): “Carrier path from Juan de Fuca -> Oregon -> Atlantis -> S…” is 11 words ; “Ken Lubin · > 1 month island wait & spared pursuit” is 8 words ; “Lower-bound island survival -> boardroom hunt -> ally at…” is 8 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “audit” in 4 places: “CHRONOLOGY AUDIT · 16H SHIFT & TWO 5-YR ORIGINS”, the sublabel of “MAELSTROM & TIME CLOCKS”, the lowerCardTag of “βEHE ; “vector” in 2 places: “BIOLOGICAL VECTOR · βEHEMOTH MICROBE”, the sublabel of “BIOSPHERE & QUARANTINE”

**Visual Quality & Composition Standard for `rifters-flow` (`diagram:flow`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `rifters-flow`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/rifters.json`.
2. **Protect hard `p25` byte floor**: currently `29,739 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `rifters-timeline` — The Rifters Trilogy · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/rifters-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** After Maelstrom, five years pass before β-Max opens at Atlantis on the Mid-Atlantic Ridge. Seppuku continues the story on land. The break marks that gap. Within each volume the chart shows sequence rather than calendar years.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `53,919 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `39` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `13` | `>= 4` | ok | PASS |
| `routes / stops` | `19` routes / `99` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `18` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 39, tracks: 4, links: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-starfish.json` | Starfish | 5 | 23 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-maelstrom.json` | Maelstrom | 6 | 28 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-03-ehemoth.json` | βehemoth | 8 | 48 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `rifters-timeline` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`4`): 7 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Starfish_(novel), 1 https://en.wikipedia.org/wiki/Maelstrom_(Watts_novel), 2 ; 6 entries in the sources of “Starfish”: 0 https://en.wikipedia.org/wiki/Starfish_(novel), 1 https://www.rifters.com/starfish/s_main.htm, 2 h ; 5 entries in the sources of “Maelstrom”: 0 https://en.wikipedia.org/wiki/Starfish_(novel), 1 https://books.google.com/books?id=LTNBzQEACAAJ, *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “The Replacement”

**Visual Quality & Composition Standard for `rifters-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `rifters-timeline`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/rifters.json`.
2. **Protect hard `p25` byte floor**: currently `53,919 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Starfish”, “Maelstrom”, “βehemoth”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/rifters patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/rifters-abyss/`, `data/rifters/`, `data/rifters-timeline/`, `data/rifters-flow/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/rifters/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/rifters-abyss/`, `data/rifters/`, `data/rifters-flow/`, `data/rifters-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/rifters.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/rifters.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: rifters-abyss (elevation)
/usr/bin/python3 tools/preview.py --spec data/rifters-abyss/map.json --out .scratch/rifters-abyss/full
/usr/bin/python3 tools/preview.py --spec data/rifters-abyss/map.json --crop 0,0,700,480 --out .scratch/rifters-abyss/nw
/usr/bin/python3 tools/preview.py --spec data/rifters-abyss/map.json --crop 700,0,700,480 --out .scratch/rifters-abyss/ne
/usr/bin/python3 tools/preview.py --spec data/rifters-abyss/map.json --crop 0,480,700,480 --out .scratch/rifters-abyss/sw
/usr/bin/python3 tools/preview.py --spec data/rifters-abyss/map.json --crop 700,480,700,480 --out .scratch/rifters-abyss/se
/usr/bin/python3 tools/preview.py rifters-abyss --reader --out .scratch/rifters-abyss/reader
# Sheet: rifters (land)
/usr/bin/python3 tools/preview.py --spec data/rifters/map.json --out .scratch/rifters/full
/usr/bin/python3 tools/preview.py --spec data/rifters/map.json --crop 0,0,700,480 --out .scratch/rifters/nw
/usr/bin/python3 tools/preview.py --spec data/rifters/map.json --crop 700,0,700,480 --out .scratch/rifters/ne
/usr/bin/python3 tools/preview.py --spec data/rifters/map.json --crop 0,480,700,480 --out .scratch/rifters/sw
/usr/bin/python3 tools/preview.py --spec data/rifters/map.json --crop 700,480,700,480 --out .scratch/rifters/se
/usr/bin/python3 tools/preview.py rifters --reader --out .scratch/rifters/reader
# Sheet: rifters-flow (diagram:flow)
/usr/bin/python3 tools/preview.py --spec data/rifters-flow/map.json --out .scratch/rifters-flow/full
/usr/bin/python3 tools/preview.py --spec data/rifters-flow/map.json --crop 0,0,700,480 --out .scratch/rifters-flow/nw
/usr/bin/python3 tools/preview.py --spec data/rifters-flow/map.json --crop 700,0,700,480 --out .scratch/rifters-flow/ne
/usr/bin/python3 tools/preview.py --spec data/rifters-flow/map.json --crop 0,480,700,480 --out .scratch/rifters-flow/sw
/usr/bin/python3 tools/preview.py --spec data/rifters-flow/map.json --crop 700,480,700,480 --out .scratch/rifters-flow/se
/usr/bin/python3 tools/preview.py rifters-flow --reader --out .scratch/rifters-flow/reader
# Sheet: rifters-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/rifters-timeline/map.json --out .scratch/rifters-timeline/full
/usr/bin/python3 tools/preview.py --spec data/rifters-timeline/map.json --crop 0,0,700,480 --out .scratch/rifters-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/rifters-timeline/map.json --crop 700,0,700,480 --out .scratch/rifters-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/rifters-timeline/map.json --crop 0,480,700,480 --out .scratch/rifters-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/rifters-timeline/map.json --crop 700,480,700,480 --out .scratch/rifters-timeline/se
/usr/bin/python3 tools/preview.py rifters-timeline --reader --out .scratch/rifters-timeline/reader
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
}' rifters-abyss rifters rifters-timeline rifters-flow

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/rifters-abyss/map.json
/usr/bin/node tools/check.js --spec data/rifters/map.json
/usr/bin/node tools/check.js --spec data/rifters-timeline/map.json
/usr/bin/node tools/check.js --spec data/rifters-flow/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/rifters-abyss/map.json --json
/usr/bin/node tools/review.js --spec data/rifters/map.json --json
/usr/bin/node tools/review.js --spec data/rifters-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/rifters-flow/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/rifters.test.js

# 8. Validate patches/rifters.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/rifters.json","utf8"));
if(p.group!=="rifters")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/rifters.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `rifters-abyss` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `rifters` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `rifters-flow` (`diagram:flow`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `rifters-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/rifters/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/rifters.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/rifters.json` (NEVER `tools/kit/write.js` or shared register files).
