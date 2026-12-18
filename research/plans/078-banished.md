# Plan 078: The Faithful and the Fallen (`banished`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `078 / 146` |
| **Source Group** | `banished` (The Faithful and the Fallen) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.900`) |
| **Subject / Category** | `kingdoms` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **7** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/kingdoms.json`) |
| **Blocked Citations to Eradicate** | **18 file occurrence(s)** across 8 unique sheet URL(s), 1 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/banished.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kingdoms.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/banished.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/banished/` | **P1 (thin)** | `blood.json` (10.4 KiB), `courage.json` (10.7 KiB), `dread.json` (10.2 KiB), `geography.json` (0.5 KiB), `land.json` (91.4 KiB), `malice.json` (50.1 KiB), `map.json` (0.4 KiB), `passages.json` (11.2 KiB), `places.json` (13.3 KiB), `ruin.json` (44.9 KiB), `valour.json` (47.8 KiB), `wrath.json` (44.0 KiB) | `343,119 B` |
| `data/banished-timeline/` | **P2 (thin)** | `geography.json` (57.9 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-malice.json` (2.0 KiB), `vol-02-valour.json` (1.8 KiB), `vol-03-ruin.json` (2.6 KiB), `vol-04-wrath.json` (1.9 KiB), `vol-05-a-time-of-dread.json` (2.4 KiB), `vol-06-a-time-of-blood.json` (1.7 KiB), `vol-07-a-time-of-courage.json` (2.4 KiB) | `75,381 B` |
| `data/banished-hierarchy/` | **P2 (thin)** | `geography.json` (24.9 KiB), `map.json` (0.8 KiB) | `26,315 B` |

- **Group Focused Test(s):** `tests/banished.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/banished.json` (write `{"group":"banished"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kingdoms.json`, `data/works/kingdoms.json`, `docs/readings/kingdoms.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/banished.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`banished`** (`land`): preserve sheet ID `banished`, book title(s) [“Malice”, “Valour”, “Ruin”, “Wrath”, “A Time of Dread”, “A Time of Blood”, “A Time of Courage”], and every valid existing ID (25 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`banished-timeline`** (`timeline:braid`): preserve sheet ID `banished-timeline`, book title(s) [“Malice”, “Valour”, “Ruin”, “Wrath”, “A Time of Dread”, “A Time of Blood”, “A Time of Courage”], and every valid existing ID (43 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`banished-hierarchy`** (`diagram:cast-hierarchy`): preserve sheet ID `banished-hierarchy`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **7 work(s)** in subject `kingdoms`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `malice` | Malice | John Gwynne | The Faithful and the Fallen | `direct` | `banished` / Malice | 12 / 12 | **BLOCKED — MUST REPLACE** |
| 2 | `valour` | Valour | John Gwynne | The Faithful and the Fallen | `direct` | `banished` / Valour | 8 / 8 | clean |
| 3 | `ruin` | Ruin | John Gwynne | The Faithful and the Fallen | `direct` | `banished` / Ruin | 9 / 9 | clean |
| 4 | `wrath` | Wrath | John Gwynne | The Faithful and the Fallen | `direct` | `banished` / Wrath | 9 / 9 | clean |
| 5 | `a-time-of-dread` | A Time of Dread | John Gwynne | Of Blood and Bone | `direct` | `banished` / A Time of Dread | 9 / 9 | clean |
| 6 | `a-time-of-blood` | A Time of Blood | John Gwynne | Of Blood and Bone | `direct` | `banished` / A Time of Blood | 9 / 9 | clean |
| 7 | `a-time-of-courage` | A Time of Courage | John Gwynne | Of Blood and Bone | `direct` | `banished` / A Time of Courage | 12 / 12 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `malice` — *Malice*
- **BLOCKED `work.field` (MUST FIX via `patches/banished.json`):** Category `Development and transformation` currently cites `SuperSummary · Malice chapter summaries 14 and 18` (https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Development and transformation`, and write the matching one-line `docs/readings/kingdoms.md` prose update in `.scratch/report.md`.

#### `valour` — *Valour*
- **`work.field` (clean):** `Encounters and relationships` — Tor excerpt via Waterstones · chapters 2 and 5, Cambren camp on page 31 (<https://cdn.waterstones.com/special/pdf/9780230758469.pdf#page=42>)

#### `ruin` — *Ruin*
- **`work.field` (clean):** `Habitats and boundaries` — Pan Macmillan · Ruin publisher synopsis, Edana in Ardan and the journey to Drassil (<https://www.panmacmillan.com/authors/john-gwynne/ruin/9781447259640>)

#### `wrath` — *Wrath*
- **`work.field` (clean):** `Encounters and relationships` — Pan Macmillan · Wrath publisher synopsis, Corban’s captivity (<https://www.panmacmillan.com/authors/john-gwynne/wrath/9781447259701>)

#### `a-time-of-dread` — *A Time of Dread*
- **`work.field` (clean):** `Encounters and relationships` — John Gwynne · chapter two, Drem · Booksprens blog tour extract (<https://booksprens.wordpress.com/2018/01/16/review-a-time-of-dread-of-blood-and-bone-1-by-john-gwynne-a-time-of-dread-blog-tour/>)

#### `a-time-of-blood` — *A Time of Blood*
- **`work.field` (clean):** `Encounters and relationships` — BingeBooks · A Time of Blood opening excerpt, Drem’s first camp and dawn departure (<https://bingebooks.com/book/a-time-of-blood>)

#### `a-time-of-courage` — *A Time of Courage*
- **`work.field` (clean):** `Encounters and relationships` — BingeBooks · Orbit excerpt, Drem at the mine in Hound’s Moon (<https://bingebooks.com/book/a-time-of-courage>)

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
| `research/chronology/order-other-fantasy.json` | 15.9 KiB | JSON keys: title, targets[8], summary, confidence, scope, evidenceKey{4}, sources[12], citations[12], claims[14], readingComparisons[6] |
| `research/chronology/order-other-fantasy.md` | 10.0 KiB | Six tests for dates, memory and office · Highest-value changes · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v3/lineages/banished-genealogy.json` | 85.7 KiB | JSON keys: id, baseline, title, summary, confidence, targets[4], scope, citations[8], witnesses{28}, eras[7] |
| `research/companions-v3/lineages/banished-genealogy.md` | 6.7 KiB | The Banished Lands · Who is Riv’s sister? · The three registers · Who killed Erdene? · Integration · Access and references · Verification |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-authority.json` | 33.4 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-authority.md` | 4.7 KiB | Who can speak for a house, realm or ship? · Dune · Two ways to hold Arrakis · Sun Eater · Reception at Jadd · Valour · A displaced court · Moby-Dick · The three headsmen |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `kingdoms-oracles.json`, `kingdoms-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Malice%20John%20Gwynne` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 18 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `banished` | data/banished/malice.json (“Malice”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished` | data/banished/ruin.json (“Ruin”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished` | data/banished/wrath.json (“Wrath”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished` | data/banished/dread.json (“A Time of Dread”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished` | data/banished/blood.json (“A Time of Blood”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished` | data/banished/courage.json (“A Time of Courage”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished` | data/banished/courage.json (“A Time of Courage”) -> sources[8] | `reddit.com` | `https://www.reddit.com/r/Fantasy/comments/fxbtiy/a_time_of_courage_by_john_gwynne_holy_shit/` |
| Sheet `banished-timeline` | data/banished-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Sheet `banished-timeline` | data/banished-timeline/geography.json -> sources[6] | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary/` |
| Sheet `banished-timeline` | data/banished-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/summary/` |
| Sheet `banished-timeline` | data/banished-timeline/geography.json -> sources[26] | `reddit.com` | `https://www.reddit.com/r/Fantasy/comments/fxbtiy ; rewritten summary of https://www.reddit.com/r/Fantasy/comments/fxbtiy/a_time_of_courage_b` |
| Sheet `banished-timeline` | data/banished-timeline/vol-01-malice.json (“Malice”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary/` |
| Sheet `banished-timeline` | data/banished-timeline/vol-01-malice.json (“Malice”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/summary/` |
| Sheet `banished-timeline` | data/banished-timeline/vol-07-a-time-of-courage.json (“A Time of Courage”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/Fantasy/comments/fxbtiy ; rewritten summary of https://www.reddit.com/r/Fantasy/comments/fxbtiy/a_time_of_courage_b` |
| Sheet `banished-hierarchy` | data/banished-hierarchy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Gwynne_(author)` |
| Plate `malice` | data/plates/kingdoms.json -> malice.sources[0] (1-based #1; cited by #1 (First prologue · Wolf Moon 1122: A bargain), #2 (Second prologue: A much older event)) | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/epigraph-chapter-11-summary/` |
| Plate `malice` | data/plates/kingdoms.json -> malice.sources[2] (1-based #3; cited by #4 (Ch. 13: A private promise), #5 (Ch. 14: A reason for the bargain), #6 (Ch. 15: A second interest in a cauldron), #7 (Ch. 18: The council), #8 (Ch. 19: An unauthorized audience), #9 (Ch. 20: A column of ants), #10 (Ch. 21: A bone comb), #11 (Ch. 23: A confession), #12 (Ch. 23 · nameday: A visible difference)) | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary/` |
| Work `malice` field | data/works/kingdoms.json -> malice.field (“Development and transformation”) | `supersummary.com` | `https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/banished.json`, create `.scratch/banished/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~32 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `banished` | `land` | `orig` | **P1 (thin)** | `343,119 B` | `74,602 B` | `135,825 B` | `0.900` | 2 | 3 deficit(s): sources: 2 < 5; weak_citation: en.wikipedia.org; … |
| `banished-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `75,381 B` | `53,907 B` | `68,539 B` | `1.000` | 5 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `banished-hierarchy` | `diagram:cast-hierarchy` | `orig` | **P2 (thin)** | `26,315 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `banished` — The Banished Lands (P1, `land`)

- **Directory:** `data/banished/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.900` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Relative positions follow Fred van Deelen’s map in the Tor preview of Valour. Unmapped scenes use nearby landmarks or estimated positions. The northern and eastern land extends beyond the frame.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `343,119 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `509` | `>= 8` | ok | PASS |
| `stops` | `1869` | `>= 40` | ok | PASS |
| `passages` | `122` | `>= 18` | ok | PASS |
| `sources` | `2` | `>= 5` | **+3 needed** | **FAIL** |
| `relief` | `38` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `22` (7 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 2 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`

**Current Content Inventory:** places/settlements: 25 (14 major) · estimates: 47 · regions: 24 · titles: 28 · details: 33 · rivers: 20, hills: 2, ridges: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `malice.json` | Malice | 121 | 463 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `valour.json` | Valour | 108 | 418 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `ruin.json` | Ruin | 110 | 354 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `wrath.json` | Wrath | 111 | 352 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `dread.json` | A Time of Dread | 20 | 77 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `blood.json` | A Time of Blood | 20 | 99 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `courage.json` | A Time of Courage | 19 | 106 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `banished` (13 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`6`): 32 of 121 in “Malice”: Ventos, Rafe, Helfach, Fain, Crain, Glyn, Buddai, Braen and 24 more ; 25 of 108 in “Valour”: Haf, Eremon, Maeve, Pendathran, Daria, Gramm, Wulf, Nemain and 17 more ; 23 of 110 in “Ruin”: Teca, Gorsedd, Hamil, Akar, Buddai, Brogan, Pendathran, Madoc and 15 more *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 4 places: “Dun Cadlas”, “Dun Bagul”, “Nardus”, “Ultas”
- **LOOK: Source never cited** (`6`): 2 entries in the sources of “Malice”: 2 https://cdn.waterstones.com/special/pdf/9780230758469.pdf, 4 https://en.wikipedia.org/wiki/John_Gwyn ; 2 entries in the sources of “Ruin”: 2 https://thefaithfulandthefallen.fandom.com/wiki/Ruin, 4 https://winteriscoming.net/book-review-john-gw ; 2 entries in the sources of “Wrath”: 2 https://www.publishersweekly.com/9780316386340, 4 https://en.wikipedia.org/wiki/John_Gwynne_(author) *(+3 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `banished` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `banished`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/banished.json`.
2. **Expand primary bibliography (+3 minimum, from 2 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `343,119 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Malice”, “Valour”, “Ruin”, “Wrath”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (13 total: Journey with one stop, Place no journey visits, Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `banished-hierarchy` — The Faithful and the Fallen · Valour & A Displaced Court (P2, `diagram:cast-hierarchy`)

- **Directory:** `data/banished-hierarchy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cast-hierarchy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** John Gwynne’s Valour — A Displaced Court, Cross-Realm Service, Filial Rupture & Domhain Brother Divergence
- **Current Sheet Note:** Grounded strictly in John Gwynne’s Valour (Tor, 2014), Cast of Characters printed pp. ix–xi (Waterstones preview): asks whether a person’s home realm predicts service after the sack of Dun Carreg. Arranges the nine cast entries vertically across Royal Position, Household Office, and Other Ties while tracing how Evnis’s…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `26,315 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `26,315 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cast-hierarchy` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `3` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `tiers` | Support | `5` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `vectors` | **Core** | `4` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `splitPanel.columns` | Support | `2` | `>= 1` | PASS | Comparative schism or patronage split-panel columns contrasting rival orders (minimum 1). |
| `matrixPanel.rows` | Support | `9` | `>= 1` | PASS | Structured correspondence or vulnerability matrix rows anchored to primary passages (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 17, populated layers: 5/5.

**Current `tools/review.js` Findings on `banished-hierarchy` (5 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “John Gwynne’s Valour — A Displaced Court, Cross-Realm Ser…” is 13 words ; “Does a Person’s Home Realm Predict Service? · Household O…” is 12 words
- **LOOK: Jargon** (`3`): “analytical” in 2 places: “Analytical Rule · Household Service Beats Home Realm”, the nullLabel of “Register layer” ; “audit” in 3 places: “III · VALOUR CAST REGISTER AUDIT (PP. IX–XI)”, “Valour Cast Register Audit (pp. ix–xi)”, “Valour Cast Register Audit ( ; “vector” in 4 places: the pyramidSubtitle of “VALOUR · A DISPLACED COURT”, the note of “Other Ties · Follow Vonn & Divergence”, the note of

**Visual Quality & Composition Standard for `banished-hierarchy` (`diagram:cast-hierarchy`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `banished-hierarchy`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/banished.json`.
2. **Protect hard `p25` byte floor**: currently `26,315 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (5 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `banished-timeline` — The Faithful and the Fallen · Timeline (P2, `timeline:braid`)

- **Directory:** `data/banished-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Malice opens with a pact in 1122 and jumps eighteen years to Corban’s youth. The next books use campaign milestones. Gwynne places A Time of Dread 130 years after Wrath.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `75,381 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `43` | `>= 28` | ok | PASS |
| `strands` | `6` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `24` routes / `88` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `31` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 43, strands: 6, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-malice.json` | Malice | 3 | 14 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-valour.json` | Valour | 3 | 9 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-03-ruin.json` | Ruin | 4 | 17 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-04-wrath.json` | Wrath | 3 | 13 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-05-a-time-of-dread.json` | A Time of Dread | 4 | 13 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-06-a-time-of-blood.json` | A Time of Blood | 3 | 8 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-07-a-time-of-courage.json` | A Time of Courage | 4 | 14 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `banished-timeline` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`4`): 5 entries in geography.sources: 0 https://faithfulandthefallen.fandom.com/wiki/The_Faithful_and_the_Fall, 1 https://faithfulandthefallen.fan ; 1 entry in the sources of “Malice”: 0 https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary ; 1 entry in the sources of “Ruin”: 4 https://sobrief.com/books/wrath *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 3 places: the note of “Gulla returns”, the note of “Sig” in “A Time of Dread”, the note of “Drem” in “A Time of Dread”

**Visual Quality & Composition Standard for `banished-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `banished-timeline`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/banished.json`.
2. **Protect hard `p25` byte floor**: currently `75,381 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Malice”, “Valour”, “Ruin”, “Wrath”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/banished.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/banished.json` **COMPLETELY REPLACES** the work's object in `data/plates/kingdoms.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `malice` (`data/plates/kingdoms.json`)
- **Current metrics:** 12 events, 3 sources, 7 places, 1 routes, 7 links.
- **Current `focus`:** A dare sends Corban to a healer’s cottage. The penalty gives him another teacher. By his nameday the training that seemed secret has become visible to complete strangers.
- **Current `limit`:** The two prologues run in different directions in time. Eighteen years separate the pact and the fair. Halvor’s more distant account has no date on that scale. The later scenes follow a chapter guide.
- **Blocked URLs to eradicate (2):** `https://www.supersummary.com/malice-john-gwynne/chapters-12-24-summary/`, `https://www.supersummary.com/malice-john-gwynne/epigraph-chapter-11-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/banished patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kingdoms.json`, `data/plates/kingdoms.json`, `docs/readings/kingdoms.md`, and every existing file in `data/banished/`, `data/banished-timeline/`, `data/banished-hierarchy/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/banished/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/banished/`, `data/banished-hierarchy/`, `data/banished-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/banished.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/banished.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: banished (land)
/usr/bin/python3 tools/preview.py --spec data/banished/map.json --out .scratch/banished/full
/usr/bin/python3 tools/preview.py --spec data/banished/map.json --crop 0,0,700,480 --out .scratch/banished/nw
/usr/bin/python3 tools/preview.py --spec data/banished/map.json --crop 700,0,700,480 --out .scratch/banished/ne
/usr/bin/python3 tools/preview.py --spec data/banished/map.json --crop 0,480,700,480 --out .scratch/banished/sw
/usr/bin/python3 tools/preview.py --spec data/banished/map.json --crop 700,480,700,480 --out .scratch/banished/se
/usr/bin/python3 tools/preview.py banished --reader --out .scratch/banished/reader
# Sheet: banished-hierarchy (diagram:cast-hierarchy)
/usr/bin/python3 tools/preview.py --spec data/banished-hierarchy/map.json --out .scratch/banished-hierarchy/full
/usr/bin/python3 tools/preview.py --spec data/banished-hierarchy/map.json --crop 0,0,700,480 --out .scratch/banished-hierarchy/nw
/usr/bin/python3 tools/preview.py --spec data/banished-hierarchy/map.json --crop 700,0,700,480 --out .scratch/banished-hierarchy/ne
/usr/bin/python3 tools/preview.py --spec data/banished-hierarchy/map.json --crop 0,480,700,480 --out .scratch/banished-hierarchy/sw
/usr/bin/python3 tools/preview.py --spec data/banished-hierarchy/map.json --crop 700,480,700,480 --out .scratch/banished-hierarchy/se
/usr/bin/python3 tools/preview.py banished-hierarchy --reader --out .scratch/banished-hierarchy/reader
# Sheet: banished-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/banished-timeline/map.json --out .scratch/banished-timeline/full
/usr/bin/python3 tools/preview.py --spec data/banished-timeline/map.json --crop 0,0,700,480 --out .scratch/banished-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/banished-timeline/map.json --crop 700,0,700,480 --out .scratch/banished-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/banished-timeline/map.json --crop 0,480,700,480 --out .scratch/banished-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/banished-timeline/map.json --crop 700,480,700,480 --out .scratch/banished-timeline/se
/usr/bin/python3 tools/preview.py banished-timeline --reader --out .scratch/banished-timeline/reader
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
}' banished banished-timeline banished-hierarchy

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/banished/map.json
/usr/bin/node tools/check.js --spec data/banished-timeline/map.json
/usr/bin/node tools/check.js --spec data/banished-hierarchy/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/banished/map.json --json
/usr/bin/node tools/review.js --spec data/banished-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/banished-hierarchy/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/banished.test.js

# 8. Validate patches/banished.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/banished.json","utf8"));
if(p.group!=="banished")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/banished.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kingdoms.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `banished` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `banished-hierarchy` (`diagram:cast-hierarchy`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `banished-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `malice`:** Complete replacement plate submitted in `patches/banished.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `malice` `field`:** Blocked URL replaced in `patches/banished.json` (preserving category `Development and transformation`) with matching `docs/readings/kingdoms.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/banished/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/banished.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/banished.json` (NEVER `tools/kit/write.js` or shared register files).
