# Plan 038: The Sorcerer's House (`sorcerers-house`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `038 / 146` |
| **Source Group** | `sorcerers-house` (The Sorcerer's House) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.993`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **8 file occurrence(s)** across 6 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/sorcerers-house.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/sorcerers-house.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/sorcerers-house/` | **P1 (thin)** | `geography.json` (57.2 KiB), `land.json` (0.0 KiB), `levels.json` (4.1 KiB), `map.json` (0.4 KiB), `passages.json` (7.6 KiB), `places.json` (8.3 KiB), `sh-01.json` (15.8 KiB) | `95,660 B` |
| `data/sorcerers-house-timeline/` | **P0 (stub)** | `geography.json` (32.9 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-the-sorcerers-house.json` (7.5 KiB) | `42,112 B` |
| `data/sorcerers-house-testimony/` | **P1 (thin)** | `geography.json` (16.6 KiB), `map.json` (0.6 KiB) | `17,643 B` |

- **Group Focused Test(s):** `tests/sorcerers-house.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/sorcerers-house.json` (write `{"group":"sorcerers-house"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/sorcerers-house.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`sorcerers-house`** (`elevation`): preserve sheet ID `sorcerers-house`, book title(s) [“The Sorcerer’s House”], and every valid existing ID (28 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sorcerers-house-timeline`** (`timeline:clock`): preserve sheet ID `sorcerers-house-timeline`, book title(s) [“The Sorcerer’s House”], and every valid existing ID (27 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sorcerers-house-testimony`** (`diagram:testimony`): preserve sheet ID `sorcerers-house-testimony`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-sorcerers-house` | The Sorcerer's House | Gene Wolfe | American epistolary fantasy | `direct` | `sorcerers-house` / The Sorcerer’s House | 16 / 16 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-sorcerers-house` — *The Sorcerer's House*
- **`work.field` (clean):** `Encounters and relationships` — The Duchy of Cumberbatch · Letters 18–21, Letter 20 summary and forest commentary (<https://duchyofcumberbatch.wordpress.com/2015/06/21/the-sorcerers-house-letters-18-21/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **38 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-late-reports.json` | 22.5 KiB | JSON keys: title, targets[3], summary, confidence, scope, evidenceKey{4}, sources[14], citations[14], claims[10], letterIndex{4} |
| `research/chronology/order-late-reports.md` | 8.3 KiB | Letters, broadcasts and the dates of reports · Three controls on projection · Evidence by passage · Tests · Source key |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-correspondence.json` | 51.2 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[6], citations[6], plates[5] |
| `research/diagrams-v2/plates-correspondence.md` | 11.9 KiB | Wolfe and Crowley · The shape of an address · The Wizard Knight · The letter to Ben · The Sorcerer’s House · The means of reply · Pirate Freedom · The interruption after the novitiate · Little, Big · Walking into view · Ægypt · Rose retells the turn · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |

**Additional linked research files (20, grouped by directory):**
- `research/improvements/`: `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `interpretive-evidence.json`, `interpretive-evidence.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Sorcerer's%20House%20Gene%20Wolfe` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 8 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `sorcerers-house` | data/sorcerers-house/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Sorcerer%27s_House` |
| Sheet `sorcerers-house` | data/sorcerers-house/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gene_Wolfe` |
| Sheet `sorcerers-house` | data/sorcerers-house/sh-01.json (“The Sorcerer’s House”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Sorcerer%27s_House` |
| Sheet `sorcerers-house` | data/sorcerers-house/sh-01.json (“The Sorcerer’s House”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gene_Wolfe` |
| Sheet `sorcerers-house` | data/sorcerers-house/sh-01.json (“The Sorcerer’s House”) -> sources[5] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/6783065-the-sorcerer-s-house` |
| Sheet `sorcerers-house-timeline` | data/sorcerers-house-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Sorcerer%27s_House` |
| Sheet `sorcerers-house-timeline` | data/sorcerers-house-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gene_Wolfe` |
| Sheet `sorcerers-house-testimony` | data/sorcerers-house-testimony/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Sorcerer%27s_House` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/sorcerers-house.json`, create `.scratch/sorcerers-house/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~49 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `sorcerers-house` | `elevation` | `orig` | **P1 (thin)** | `95,660 B` | `203,295 B` | `292,050 B` | `0.849` | 3 | 4 deficit(s): structures: 85 < 350; dirBytes: 95660 < historical p25 203295; … |
| `sorcerers-house-timeline` | `timeline:clock` | `orig` | **P0 (stub)** | `42,112 B` | `53,907 B` | `68,539 B` | `0.993` | 2 | 5 deficit(s): events: 27 < 28; letter coverage: 24 < 44; … |
| `sorcerers-house-testimony` | `diagram:testimony` | `orig` | **P1 (thin)** | `17,643 B` | `23,148 B` | `29,005 B` | `0.980` | 1 | 3 deficit(s): dirBytes: 17643 < 20480; dirBytes: 17643 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `sorcerers-house-timeline` — The Sorcerer's House · Timeline (P0, `timeline:clock`)

- **Directory:** `data/sorcerers-house-timeline/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.993` | **Size Band:** `belowP10`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** The 44 letters appear in the order printed by Tor in 2010. The Compiler’s Note follows letter 44. Letter numbers identify accounts, and the events described may have happened earlier.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `42,112 B` | **`53,907 B`** (p50: `68,539 B`) | **+11,795 B needed** | **FAIL** |
| `events` | `27` | `>= 28` | **+1 needed** | **FAIL** |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `10` routes / `89` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `17` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `events: 27 < 28`
- `letter coverage: 24 < 44`
- `passages: 0 < 1`
- `dirBytes: 42112 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 27, tracks: 4, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-sorcerers-house.json` | The Sorcerer’s House | 10 | 89 | 0 | 13 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `sorcerers-house-timeline` (1 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 4 entries in geography.sources: 0 https://en.wikipedia.org/wiki/The_Sorcerer%27s_House, 1 https://en.wikipedia.org/wiki/Gene_Wolfe, 2 https:

**Visual Quality & Composition Standard for `sorcerers-house-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `sorcerers-house-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/sorcerers-house.json`.
2. **Close special corpus scope gate (`letter coverage: 24 < 44`)**: research and populate every missing book/letter/passage explicitly demanded by `tools/depth.js`.
3. **Close special corpus scope gate (`passages: 0 < 1`)**: research and populate every missing book/letter/passage explicitly demanded by `tools/depth.js`.
4. **Expand dated/located timeline events (+1 minimum, from 27 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
5. **Meet hard historical `p25` byte floor (+11,795 B minimum, from 42,112 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Sorcerer’s House”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
7. **Clean up existing `tools/review.js` findings (1 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `sorcerers-house` — Baxendale House · Medicine Man, Illinois (P1, `elevation`)

- **Directory:** `data/sorcerers-house/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.849` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `elder-race` (421,735 B), `stormlight` (419,986 B)
- **Current Sheet Note:** Schematic architectural and magical cross-section of the Black House (styled Baxendale House after inheritor Baxter ‘Bax’ Dunn) in Medicine Man, Illinois, from Gene Wolfe’s epistolary novel The Sorcerer’s House (2010). In letter 41 Bax identifies Zwart with Old Nick. The proposed connection with Goldwurm remains conjec…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `95,660 B` | **`203,295 B`** (p50: `292,050 B`) | **+107,635 B needed** | **FAIL** |
| `structures` | `85` | `>= 350` | **+265 needed** | **FAIL** |
| `routes` | `25` | `>= 6` | ok | PASS |
| `stops` | `166` | `>= 30` | ok | PASS |
| `passages` | `51` | `>= 15` | ok | PASS |
| `sources` | `5` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 85 < 350`
- `dirBytes: 95660 < historical p25 203295`
- `weak_citation: en.wikipedia.org`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** places/settlements: 28 (17 major) · estimates: 0 · regions: 8 · titles: 9 · details: 8 · structures: 85, levels: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `sh-01.json` | The Sorcerer’s House | 25 | 166 | 0 | 15 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `sorcerers-house` (2 total — fix these exact items during your edit):**
- **LOOK: Long note** (`1`): the note of “Baxter “Bax” Dunn” in “The Sorcerer’s House” is 52 words
- **LOOK: Straight quotes** (`1`): 8 texts: “Sorcerer's Sub-Vault”, “Mr. Black's Study”, “Bax's Bedroom” and 5 more

**Visual Quality & Composition Standard for `sorcerers-house` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `sorcerers-house`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/sorcerers-house.json`.
2. **Deepen cutaway architectural geometry (+265 structures minimum, from 85 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
3. **Meet hard historical `p25` byte floor (+107,635 B minimum, from 95,660 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Sorcerer’s House”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (2 total: Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `sorcerers-house-testimony` — The Sorcerer's House · 44 Letters, Copies & Letter 44 Authorship Graph (P1, `diagram:testimony`)

- **Directory:** `data/sorcerers-house-testimony/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.980` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:testimony`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `story-of-an-hour-testimony` (31,226 B), `dracula-testimony` (31,114 B), `house-of-leaves-testimony` (29,190 B)
- **Current Subtitle:** Gene Wolfe (2010) · Epistolary Channels, Deed Revisions, Prison Hearsay & Disputed Letter 44 Authorship
- **Current Sheet Note:** Four-layer PROV-O testimony and correspondence graph tracing how claims circulate across the forty-four epistles of Gene Wolfe’s The Sorcerer’s House—from Bax’s improvised notebook-paper Letter 1 to Shell, through Martha Murrey’s revised deed disclosures and Shell’s secondhand prison report on Alexander Skotos, to the …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,643 B` | **`23,148 B`** (p50: `29,005 B`) | **+5,505 B needed** | **FAIL** |
| `dirBytes` (structural) | `17,643 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +2,837 B | **FAIL** |
| `sources` | `10` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:testimony` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `propositions` | Support | `3` | `>= 1` | PASS | Origin factual or disputed claims whose transmission the text tracks (minimum 1). |
| `carriers` | Support | `5` | `>= 1` | PASS | Material carriers (letters, manuscripts, rumors, reports, artifacts) transmitting claims (minimum 1). |
| `witnesses` | Support | `6` | `>= 1` | PASS | Named characters or narrators observing, receiving, or contesting each carrier (minimum 1). |
| `actions` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Verified PROV-O transmission acts (dispatch, copy, conceal, disclose, misread) with locators. |
| `attributions` | Support | `4` | `>= 1` | PASS | Competing or nested attributions showing who credits which claim to whom (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 17643 < 20480`
- `dirBytes: 17643 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 5/5.

**Current `tools/review.js` Findings on `sorcerers-house-testimony` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 3 https://sf-encyclopedia.com/entry/wolfe_gene, 8 https://duchyofcumberbatch.wordpress.com/2015/06/22/the-so
- **LOOK: Long caption** (`2`): “Gene Wolfe (2010) · Epistolary Channels, Deed Revisions,…” is 13 words ; “The Sorcerer’s House — 44 letters, reports & Letter 44 au…” is 9 words
- **LOOK: Jargon** (`4`): “ledger” in 1 place: “Chronological Disclosure Ledger” ; “matrix” in 2 places: “Witness Access Matrix”, “Witness Access Matrix” ; “provenance” in 1 place: the colophon of “The Sorcerer’s House — 44 letters, reports & Letter 44 au…” *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `sorcerers-house-testimony` (`diagram:testimony`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `sorcerers-house-testimony`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/sorcerers-house.json`.
2. **Meet hard historical `p25` byte floor (+5,505 B minimum, from 17,643 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/sorcerers-house patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/sorcerers-house/`, `data/sorcerers-house-timeline/`, `data/sorcerers-house-testimony/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/sorcerers-house/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/sorcerers-house-timeline/`, `data/sorcerers-house/`, `data/sorcerers-house-testimony/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/sorcerers-house.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/sorcerers-house.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: sorcerers-house-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-timeline/map.json --out .scratch/sorcerers-house-timeline/full
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-timeline/map.json --crop 0,0,700,480 --out .scratch/sorcerers-house-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-timeline/map.json --crop 700,0,700,480 --out .scratch/sorcerers-house-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-timeline/map.json --crop 0,480,700,480 --out .scratch/sorcerers-house-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-timeline/map.json --crop 700,480,700,480 --out .scratch/sorcerers-house-timeline/se
/usr/bin/python3 tools/preview.py sorcerers-house-timeline --reader --out .scratch/sorcerers-house-timeline/reader
# Sheet: sorcerers-house (elevation)
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house/map.json --out .scratch/sorcerers-house/full
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house/map.json --crop 0,0,700,480 --out .scratch/sorcerers-house/nw
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house/map.json --crop 700,0,700,480 --out .scratch/sorcerers-house/ne
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house/map.json --crop 0,480,700,480 --out .scratch/sorcerers-house/sw
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house/map.json --crop 700,480,700,480 --out .scratch/sorcerers-house/se
/usr/bin/python3 tools/preview.py sorcerers-house --reader --out .scratch/sorcerers-house/reader
# Sheet: sorcerers-house-testimony (diagram:testimony)
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-testimony/map.json --out .scratch/sorcerers-house-testimony/full
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-testimony/map.json --crop 0,0,700,480 --out .scratch/sorcerers-house-testimony/nw
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-testimony/map.json --crop 700,0,700,480 --out .scratch/sorcerers-house-testimony/ne
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-testimony/map.json --crop 0,480,700,480 --out .scratch/sorcerers-house-testimony/sw
/usr/bin/python3 tools/preview.py --spec data/sorcerers-house-testimony/map.json --crop 700,480,700,480 --out .scratch/sorcerers-house-testimony/se
/usr/bin/python3 tools/preview.py sorcerers-house-testimony --reader --out .scratch/sorcerers-house-testimony/reader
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
}' sorcerers-house sorcerers-house-timeline sorcerers-house-testimony

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/sorcerers-house/map.json
/usr/bin/node tools/check.js --spec data/sorcerers-house-timeline/map.json
/usr/bin/node tools/check.js --spec data/sorcerers-house-testimony/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/sorcerers-house/map.json --json
/usr/bin/node tools/review.js --spec data/sorcerers-house-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/sorcerers-house-testimony/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/sorcerers-house.test.js

# 8. Validate patches/sorcerers-house.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/sorcerers-house.json","utf8"));
if(p.group!=="sorcerers-house")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/sorcerers-house.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `sorcerers-house-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `sorcerers-house` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `sorcerers-house-testimony` (`diagram:testimony`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/sorcerers-house/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/sorcerers-house.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/sorcerers-house.json` (NEVER `tools/kit/write.js` or shared register files).
