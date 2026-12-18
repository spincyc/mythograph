# Plan 092: The Sun Eater (`sun-eater`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `092 / 146` |
| **Source Group** | `sun-eater` (The Sun Eater) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.957`) |
| **Subject / Category** | `worlds` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **7** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **6 total** (**4 failing** to expand/remediate; **2 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/worlds.json`) |
| **Blocked Citations to Eradicate** | **8 file occurrence(s)** across 3 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/sun-eater.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worlds.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/sun-eater.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/sun-eater/` | PASS (protect) | `geography.json` (10.7 KiB), `land.json` (0.1 KiB), `map.json` (0.5 KiB), `passages.json` (3.8 KiB), `places.json` (18.4 KiB), `sun-01.json` (13.6 KiB), `sun-02.json` (13.1 KiB), `sun-03.json` (14.0 KiB), `sun-04.json` (11.1 KiB), `sun-05.json` (10.7 KiB), `sun-06.json` (12.4 KiB), `sun-07.json` (17.1 KiB) | `128,567 B` |
| `data/sun-eater-emesh/` | **P1 (thin)** | `geography.json` (1.4 KiB), `land.json` (36.5 KiB), `map.json` (0.4 KiB), `passages.json` (3.5 KiB), `places.json` (7.3 KiB) | `50,195 B` |
| `data/sun-eater-worlds/` | **P1 (thin)** | `geography.json` (1.8 KiB), `land.json` (54.8 KiB), `map.json` (0.6 KiB), `passages.json` (5.9 KiB), `places.json` (8.8 KiB) | `73,635 B` |
| `data/sun-eater-genealogy/` | **P1 (thin)** | `geography.json` (34.9 KiB), `lineages.json` (2.8 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `39,402 B` |
| `data/sun-eater-timeline/` | **P2 (thin)** | `geography.json` (60.4 KiB), `map.json` (0.6 KiB), `places.json` (0.5 KiB), `vol-01-empire-of-silence.json` (1.6 KiB), `vol-02-howling-dark.json` (0.9 KiB), `vol-03-demon-in-white.json` (1.9 KiB), `vol-04-kingdoms-of-death.json` (1.0 KiB), `vol-05-ashes-of-man.json` (1.6 KiB), `vol-06-disquiet-gods.json` (1.5 KiB), `vol-07-shadows-upon-time.json` (2.2 KiB) | `73,738 B` |
| `data/sun-eater-board/` | PASS (protect) | `geography.json` (31.6 KiB), `map.json` (0.9 KiB) | `33,270 B` |

- **Group Focused Test(s):** `tests/sun-eater.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/sun-eater.json` (write `{"group":"sun-eater"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worlds.json`, `data/works/worlds.json`, `docs/readings/worlds.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/sun-eater.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`sun-eater`** (`stars`): preserve sheet ID `sun-eater`, book title(s) [“Empire of Silence”, “Howling Dark”, “Demon in White”, “Kingdoms of Death”, “Ashes of Man”, “Disquiet Gods”, “Shadows Upon Time”], and every valid existing ID (173 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sun-eater-emesh`** (`land`): preserve sheet ID `sun-eater-emesh`, book title(s) [“Empire of Silence”], and every valid existing ID (17 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sun-eater-worlds`** (`land`): preserve sheet ID `sun-eater-worlds`, book title(s) [“Empire of Silence”, “Howling Dark”, “Demon in White”, “Kingdoms of Death”, “Ashes of Man”, “Disquiet Gods”, “Shadows Upon Time”], and every valid existing ID (43 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sun-eater-genealogy`** (`genealogy`): preserve sheet ID `sun-eater-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (31 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sun-eater-timeline`** (`timeline:warp`): preserve sheet ID `sun-eater-timeline`, book title(s) [“Empire of Silence”, “Howling Dark”, “Demon in White”, “Kingdoms of Death”, “Ashes of Man”, “Disquiet Gods”, “Shadows Upon Time”], and every valid existing ID (50 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`sun-eater-board`** (`diagram:faction-board`): preserve sheet ID `sun-eater-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **7 work(s)** in subject `worlds`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `empire-of-silence` | Empire of Silence | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater-emesh` / Empire of Silence | 10 / 10 | clean |
| 2 | `howling-dark` | Howling Dark | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater` / Howling Dark | 9 / 9 | clean |
| 3 | `demon-in-white` | Demon in White | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater` / Demon in White | 8 / 8 | clean |
| 4 | `kingdoms-of-death` | Kingdoms of Death | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater` / Kingdoms of Death | 8 / 8 | clean |
| 5 | `ashes-of-man` | Ashes of Man | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater` / Ashes of Man | 9 / 9 | clean |
| 6 | `disquiet-gods` | Disquiet Gods | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater` / Disquiet Gods | 9 / 9 | clean |
| 7 | `shadows-upon-time` | Shadows Upon Time | Christopher Ruocchio | The Sun Eater | `direct` | `sun-eater` / Shadows Upon Time | 8 / 8 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `empire-of-silence` — *Empire of Silence*
- **`work.field` (clean):** `Kinds and names` — Nov Belgaer · Empire of Silence fan summaries, chapters 30, 50 and 56 (<https://www.suneater.wiki/books/novels/page/empire-of-silence-chapter-summaries>)

#### `howling-dark` — *Howling Dark*
- **`work.field` (clean):** `Kinds and names` — The Sun Eater Wiki · Howling Dark chapter summaries, 40–43 (<https://thesuneater.com/books/howling-dark/read>)

#### `demon-in-white` — *Demon in White*
- **`work.field` (clean):** `Encounters and relationships` — The Sun Eater Wiki · Demon in White chapter summaries, 7 and 64–65 (<https://thesuneater.com/books/demon-in-white/read>)

#### `kingdoms-of-death` — *Kingdoms of Death*
- **`work.field` (clean):** `Encounters and relationships` — The Sun Eater Wiki · Kingdoms of Death, chapter 47, The Long Dark · fan summary (<https://thesuneater.com/books/kingdoms-of-death/read>)

#### `ashes-of-man` — *Ashes of Man*
- **`work.field` (clean):** `Encounters and relationships` — The Sun Eater Wiki · Ashes of Man chapter summaries, 34 and 42–43 (<https://thesuneater.com/books/ashes-of-man/read>)

#### `disquiet-gods` — *Disquiet Gods*
- **`work.field` (clean):** `Kinds and names` — BingeBooks · Disquiet Gods excerpt, chapter 2, the palace gardens (<https://bingebooks.com/book/disquiet-gods>)

#### `shadows-upon-time` — *Shadows Upon Time*
- **`work.field` (clean):** `Development and transformation` — The Sun Eater Wiki · Shadows Upon Time chapter summaries 46 and 59 (<https://thesuneater.com/books/shadows-upon-time/read>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **42 linked research file(s)**:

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
| `research/chronology/dual-hadrian.json` | 11.2 KiB | JSON keys: title, targets[1], summary, confidence, scope, conventions{4}, sources[6], citations[6], analyses[1] |
| `research/chronology/dual-hadrian.md` | 6.6 KiB | Hadrian’s age at waking and in exile · Sun Eater · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-authority.json` | 33.4 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-authority.md` | 4.7 KiB | Who can speak for a house, realm or ship? · Dune · Two ways to hold Arrakis · Sun Eater · Reception at Jadd · Valour · A displaced court · Moby-Dick · The three headsmen |
| `research/genealogy/new-empire.json` | 31.4 KiB | JSON keys: title, summary, targets[4], confidence, scope, contract[3], graphs[1] |
| `research/genealogy/new-empire.md` | 7.0 KiB | Sun Eater inheritance across suspended lives · How to read the data · The Sun Eater · Sources |

**Additional linked research files (24, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/scenes/`: `sun-eater.json`, `sun-eater.md`
- `research/studies-v2/`: `winds.json`, `winds.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Empire%20of%20Silence%20Christopher%20Ruocchio` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 8 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `sun-eater-genealogy` | data/sun-eater-genealogy/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/empire-of-silence/chapters-34-44-summary/` |
| Sheet `sun-eater-genealogy` | data/sun-eater-genealogy/geography.json -> sources[13] | `reddit.com` | `https://www.reddit.com/r/sollanempire/comments/1em39ip` |
| Sheet `sun-eater-genealogy` | data/sun-eater-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[10] | `supersummary.com` | `https://www.supersummary.com/empire-of-silence/chapters-34-44-summary/` |
| Sheet `sun-eater-timeline` | data/sun-eater-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Christopher_Ruocchio` |
| Sheet `sun-eater-timeline` | data/sun-eater-timeline/vol-01-empire-of-silence.json (“Empire of Silence”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Christopher_Ruocchio` |
| Sheet `sun-eater-timeline` | data/sun-eater-timeline/vol-03-demon-in-white.json (“Demon in White”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Christopher_Ruocchio` |
| Sheet `sun-eater-timeline` | data/sun-eater-timeline/vol-05-ashes-of-man.json (“Ashes of Man”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Christopher_Ruocchio` |
| Sheet `sun-eater-timeline` | data/sun-eater-timeline/vol-06-disquiet-gods.json (“Disquiet Gods”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Christopher_Ruocchio` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/sun-eater.json`, create `.scratch/sun-eater/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~46 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **6 atlas sheet(s)** (**4 failing**, **2 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `sun-eater` | `stars` | `orig` | PASS | `128,567 B` | `42,365 B` | `62,881 B` | `1.000` | 0 | Protect from regression |
| `sun-eater-emesh` | `land` | `orig` | **P1 (thin)** | `50,195 B` | `74,602 B` | `135,825 B` | `0.957` | 0 | 3 deficit(s): passages: 17 < 18; coastVertices: 4 < 5; … |
| `sun-eater-worlds` | `land` | `orig` | **P1 (thin)** | `73,635 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 73635 < historical p25 74602 |
| `sun-eater-genealogy` | `genealogy` | `orig` | **P1 (thin)** | `39,402 B` | `40,861 B` | `55,608 B` | `1.000` | 2 | 5 deficit(s): distinct routes: 3 < 4; distinct stops: 19 < 20; … |
| `sun-eater-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `73,738 B` | `53,907 B` | `68,539 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `sun-eater-board` | `diagram:faction-board` | `orig` | PASS | `33,270 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `sun-eater-emesh` — Emesh (P1, `land`)

- **Directory:** `data/sun-eater-emesh/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.957` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Two-scale schematic chart of Emesh in the Veil of Marinus (Norma Arm). The main panel (left) depicts Borosevo, a five-million-strong canal city built on deep steel pilings over a ring-shaped atoll around a central tidal lagoon. The planetary panel (right) shows the Emeshian Sea, the volcanic outcrop island of Ulakiel, …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `50,195 B` | **`74,602 B`** (p50: `135,825 B`) | **+24,407 B needed** | **FAIL** |
| `routes` | `34` | `>= 8` | ok | PASS |
| `stops` | `142` | `>= 40` | ok | PASS |
| `passages` | `17` | `>= 18` | **+1 needed** | **FAIL** |
| `sources` | `5` | `>= 5` | ok | PASS |
| `relief` | `6` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (18 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `passages: 17 < 18`
- `coastVertices: 4 < 5`
- `dirBytes: 50195 < historical p25 74602`

**Current Content Inventory:** places/settlements: 17 (12 major) · estimates: 2 · regions: 4 · titles: 10 · details: 13 · rivers: 1, hills: 0, ridges: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/emesh-01.json` | Empire of Silence | 34 | 142 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `sun-eater-emesh` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 3 of 34 in “Empire of Silence”: Gila, Ligeia Vas, Raine Smythe
- **LOOK: Place no journey visits** (`1`): 2 places: “Borosevo Harbor”, “Springdeep Castle”
- **LOOK: Long note** (`1`): the note of “Hadrian Marlowe” in “Empire of Silence” is 47 words
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Tanaran” in “Empire of Silence”
- **LOOK: Straight quotes** (`1`): 1 text: “Gila's Reclamation Pier”

**Visual Quality & Composition Standard for `sun-eater-emesh` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `sun-eater-emesh`:**
1. **Author routed `passages` (+1 minimum, from 17 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Meet hard historical `p25` byte floor (+24,407 B minimum, from 50,195 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Empire of Silence”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `sun-eater-genealogy` — The Sun Eater · House Marlowe, Kephalos & Imperial Succession (P1, `genealogy`)

- **Directory:** `data/sun-eater-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Maps House Marlowe, House Kephalos, Imperial House Avent, House Mataro and Brethren/Orphan while keeping gestation groups, birth ordinals, political adoption proposals and attributed testimony strictly separate.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `39,402 B` | **`40,861 B`** (p50: `55,608 B`) | **+1,459 B needed** | **FAIL** |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `21` | `>= 20` | ok | PASS |
| `sources` | `14` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `39,402 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `distinct routes: 3 < 4`
- `distinct stops: 19 < 20`
- `dirBytes: 39402 < historical p25 40861`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 31, unions: 3, houses: 5, edges: 19.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 4 | 21 | 0 | 11 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `sun-eater-genealogy` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “Lineages & Key Threads”: 8 https://www.highmatterbooks.com/sun-eater/short-stories-info
- **LOOK: Jargon** (`1`): “ontological” in 1 place: “Organic machine origin (ontological)”

**Visual Quality & Composition Standard for `sun-eater-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `sun-eater-genealogy`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/sun-eater.json`.
2. **Resolve `tools/depth.js` integrity failure (`distinct routes: 3 < 4`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
3. **Resolve `tools/depth.js` integrity failure (`distinct stops: 19 < 20`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
4. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
5. **Meet hard historical `p25` byte floor (+1,459 B minimum, from 39,402 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
7. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `sun-eater-worlds` — Worlds of the Imperium (P1, `land`)

- **Directory:** `data/sun-eater-worlds/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Six independent planetary charts tracing surface journeys across all seven novels of The Sun Eater: Delos, Forum’s floating Eternal City, Colchis, Vorgossos, Berenike, and Sabratha. Each panel uses its own schematic scale and orientation; no distance is implied between panels. Inter-panel dotted arcs denote starship tr…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `73,635 B` | **`74,602 B`** (p50: `135,825 B`) | **+967 B needed** | **FAIL** |
| `routes` | `106` | `>= 8` | ok | PASS |
| `stops` | `450` | `>= 40` | ok | PASS |
| `passages` | `37` | `>= 18` | ok | PASS |
| `sources` | `13` | `>= 5` | ok | PASS |
| `relief` | `16` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `11` (18 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 73635 < historical p25 74602`

**Current Content Inventory:** places/settlements: 43 (32 major) · estimates: 4 · regions: 6 · titles: 17 · details: 17 · rivers: 3, hills: 0, ridges: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/worlds-01.json` | Empire of Silence | 13 | 29 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/worlds-02.json` | Howling Dark | 18 | 67 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/worlds-03.json` | Demon in White | 25 | 152 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/worlds-04.json` | Kingdoms of Death | 6 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/worlds-05.json` | Ashes of Man | 6 | 19 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/worlds-06.json` | Disquiet Gods | 26 | 138 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/worlds-07.json` | Shadows Upon Time | 12 | 31 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `sun-eater-worlds` (8 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`6`): 8 of 13 in “Empire of Silence”: Liliana Kephalos-Marlowe, Aleister Marlowe, Tor Gibson, Demetri Arello, Juno Arello, Bassem, Saltus, Sarric ; 1 of 18 in “Howling Dark”: Brethren ; 2 of 25 in “Demon in White”: Syriani Dorayaica, Urbaine *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 2 places: “Artemia”, “Markov Station”
- **LOOK: Straight quotes** (`1`): 5 texts: “Devil's Rest”, “Sun King's Hall”, “Gabriel's Archive” and 2 more

**Visual Quality & Composition Standard for `sun-eater-worlds` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `sun-eater-worlds`:**
1. **Meet hard historical `p25` byte floor (+967 B minimum, from 73,635 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Empire of Silence”, “Howling Dark”, “Demon in White”, “Kingdoms of Death”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
3. **Clean up existing `tools/review.js` findings (8 total: Journey with one stop, Place no journey visits, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `sun-eater-timeline` — The Sun Eater · Timeline (P2, `timeline:warp`)

- **Directory:** `data/sun-eater-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Imperial dates measure calendar time. Hadrian spends some voyages asleep in fugue and others awake. In The Fangs of Oannos, on Jadd, he puts his lived age at nearly 600 years. The two tracks show selected episodes with breaks, so their widths cannot be used to calculate age.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `73,738 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `50` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `17` | `>= 4` | ok | PASS |
| `routes / stops` | `23` routes / `100` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `19` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 50, tracks: 5, links: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-empire-of-silence.json` | Empire of Silence | 3 | 14 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-howling-dark.json` | Howling Dark | 2 | 9 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-03-demon-in-white.json` | Demon in White | 4 | 17 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-04-kingdoms-of-death.json` | Kingdoms of Death | 2 | 9 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-05-ashes-of-man.json` | Ashes of Man | 4 | 14 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-06-disquiet-gods.json` | Disquiet Gods | 3 | 14 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-07-shadows-upon-time.json` | Shadows Upon Time | 5 | 23 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `sun-eater-timeline` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`5`): 1 entry in geography.sources: 0 https://en.wikipedia.org/wiki/Christopher_Ruocchio ; 2 entries in the sources of “Empire of Silence”: 0 https://en.wikipedia.org/wiki/Christopher_Ruocchio, 1 https://www.baen.com/the-fangs-of-o ; 2 entries in the sources of “Demon in White”: 0 https://en.wikipedia.org/wiki/Christopher_Ruocchio, 1 https://www.highmatterbooks.com/sun-ea *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`1`): the note of “Awake on Pharaoh” is 49 words
- **LOOK: Long caption** (`1`): “Kingdoms of Death & Ashes of Man (Vols. 4–5)” is 8 words

**Visual Quality & Composition Standard for `sun-eater-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `sun-eater-timeline`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/sun-eater.json`.
2. **Protect hard `p25` byte floor**: currently `73,738 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“Empire of Silence”, “Howling Dark”, “Demon in White”, “Kingdoms of Death”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Long note, Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `sun-eater` (`stars`): `128,567 B` >= p25 `42,365 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `sun-eater-board` (`diagram:faction-board`): `33,270 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/sun-eater patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worlds.json`, `data/plates/worlds.json`, `docs/readings/worlds.md`, and every existing file in `data/sun-eater/`, `data/sun-eater-emesh/`, `data/sun-eater-worlds/`, `data/sun-eater-genealogy/`, `data/sun-eater-timeline/`, `data/sun-eater-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/sun-eater/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/sun-eater-emesh/`, `data/sun-eater-genealogy/`, `data/sun-eater-worlds/`, `data/sun-eater-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/sun-eater.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/sun-eater.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: sun-eater-emesh (land)
/usr/bin/python3 tools/preview.py --spec data/sun-eater-emesh/map.json --out .scratch/sun-eater-emesh/full
/usr/bin/python3 tools/preview.py --spec data/sun-eater-emesh/map.json --crop 0,0,700,480 --out .scratch/sun-eater-emesh/nw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-emesh/map.json --crop 700,0,700,480 --out .scratch/sun-eater-emesh/ne
/usr/bin/python3 tools/preview.py --spec data/sun-eater-emesh/map.json --crop 0,480,700,480 --out .scratch/sun-eater-emesh/sw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-emesh/map.json --crop 700,480,700,480 --out .scratch/sun-eater-emesh/se
/usr/bin/python3 tools/preview.py sun-eater-emesh --reader --out .scratch/sun-eater-emesh/reader
# Sheet: sun-eater-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/sun-eater-genealogy/map.json --out .scratch/sun-eater-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/sun-eater-genealogy/map.json --crop 0,0,700,480 --out .scratch/sun-eater-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-genealogy/map.json --crop 700,0,700,480 --out .scratch/sun-eater-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/sun-eater-genealogy/map.json --crop 0,480,700,480 --out .scratch/sun-eater-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-genealogy/map.json --crop 700,480,700,480 --out .scratch/sun-eater-genealogy/se
/usr/bin/python3 tools/preview.py sun-eater-genealogy --reader --out .scratch/sun-eater-genealogy/reader
# Sheet: sun-eater-worlds (land)
/usr/bin/python3 tools/preview.py --spec data/sun-eater-worlds/map.json --out .scratch/sun-eater-worlds/full
/usr/bin/python3 tools/preview.py --spec data/sun-eater-worlds/map.json --crop 0,0,700,480 --out .scratch/sun-eater-worlds/nw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-worlds/map.json --crop 700,0,700,480 --out .scratch/sun-eater-worlds/ne
/usr/bin/python3 tools/preview.py --spec data/sun-eater-worlds/map.json --crop 0,480,700,480 --out .scratch/sun-eater-worlds/sw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-worlds/map.json --crop 700,480,700,480 --out .scratch/sun-eater-worlds/se
/usr/bin/python3 tools/preview.py sun-eater-worlds --reader --out .scratch/sun-eater-worlds/reader
# Sheet: sun-eater-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/sun-eater-timeline/map.json --out .scratch/sun-eater-timeline/full
/usr/bin/python3 tools/preview.py --spec data/sun-eater-timeline/map.json --crop 0,0,700,480 --out .scratch/sun-eater-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-timeline/map.json --crop 700,0,700,480 --out .scratch/sun-eater-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/sun-eater-timeline/map.json --crop 0,480,700,480 --out .scratch/sun-eater-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/sun-eater-timeline/map.json --crop 700,480,700,480 --out .scratch/sun-eater-timeline/se
/usr/bin/python3 tools/preview.py sun-eater-timeline --reader --out .scratch/sun-eater-timeline/reader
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
}' sun-eater sun-eater-emesh sun-eater-worlds sun-eater-genealogy sun-eater-timeline sun-eater-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/sun-eater/map.json
/usr/bin/node tools/check.js --spec data/sun-eater-emesh/map.json
/usr/bin/node tools/check.js --spec data/sun-eater-worlds/map.json
/usr/bin/node tools/check.js --spec data/sun-eater-genealogy/map.json
/usr/bin/node tools/check.js --spec data/sun-eater-timeline/map.json
/usr/bin/node tools/check.js --spec data/sun-eater-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/sun-eater/map.json --json
/usr/bin/node tools/review.js --spec data/sun-eater-emesh/map.json --json
/usr/bin/node tools/review.js --spec data/sun-eater-worlds/map.json --json
/usr/bin/node tools/review.js --spec data/sun-eater-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/sun-eater-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/sun-eater-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/sun-eater.test.js

# 8. Validate patches/sun-eater.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/sun-eater.json","utf8"));
if(p.group!=="sun-eater")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/sun-eater.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worlds.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `sun-eater-emesh` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `sun-eater-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `sun-eater-worlds` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `sun-eater-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `sun-eater`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `sun-eater-board`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/sun-eater/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/sun-eater.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/sun-eater.json` (NEVER `tools/kit/write.js` or shared register files).
