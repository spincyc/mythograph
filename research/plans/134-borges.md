# Plan 134: Jorge Luis Borges, Ficciones and Labyrinths (`borges`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `134 / 146` |
| **Source Group** | `borges` (Jorge Luis Borges, Ficciones and Labyrinths) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **35 file occurrence(s)** across 14 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/borges-labyrinths.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#borges`](../../docs/briefs/media.md#borges) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/borges.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/borges-labyrinths/` | **P2 (thin)** | `book-01.json` (15.9 KiB), `book-02.json` (20.9 KiB), `geography.json` (260.3 KiB), `map.json` (0.4 KiB), `passages.json` (3.9 KiB), `places.json` (5.5 KiB) | `314,242 B` |

- **Group Focused Test(s):** `tests/borges-labyrinths.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/borges.json` (write `{"group":"borges"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/borges.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`borges-labyrinths`** (`elevation`): preserve sheet ID `borges-labyrinths`, book title(s) [“Ficciones”, “Labyrinths”], and every valid existing ID (31 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `ficciones` | Ficciones | Jorge Luis Borges | Expanded Spanish collection · 1956 postscript · PDF leaves | `direct` | `borges-labyrinths` / Ficciones | 44 / 44 | clean |
| 2 | `labyrinths` | Labyrinths | Jorge Luis Borges | New Directions augmented English edition · Edited by Donald A. Yates and James E. Irby | `direct` | `borges-labyrinths` / Labyrinths | 66 / 66 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `ficciones` — *Ficciones*
- **Research question:** How can nine pasts end on one railway platform, and when can two histories both be true?
- **Current opening:** In the fictional review of Quain’s April March, the opening conversation comes last in time. Its possible yesterdays exclude one another. In the Garden, Stephen Albert proposes times that coexist and sometimes meet.
- **Stated reading limit:** The nine routes belong to the fictional review. Albert’s theory supplies no finite count of possible histories.
- **`work.field` (clean):** `Habitats and boundaries` — Borges, El Sur · Duke bilingual text, opening memory, southbound train and walk from the station (<https://people.duke.edu/~garci/garcitextos/bilingues/BORGES-JL/CUENTOS/EL-SUR.HTM>)

#### `labyrinths` — *Labyrinths*
- **Research question:** What keeps Asterion inside when every door stands open?
- **Current opening:** The augmented English Labyrinths places The House of Asterion between Emma Zunz and Deutsches Requiem. Asterion claims never to leave, then recalls a trip outside. His repeated galleries supply no reliable floor plan.
- **Stated reading limit:** Asterion gives a reason for returning. His descriptions of repeating galleries cannot tell us how many rooms he crossed.
- **`work.field` (clean):** `Encounters and relationships` — Labyrinths · The God’s Script, pp. 166–168 · L. A. Murillo translation (<https://pages.sandpoints.org/ubu50/library/Jorge%20Luis%20Borges/Labyrinths_%20Selected%20Stories%20and%20Other%20Writings%20%28155%29/Labyrinths_%20Selected%20Stories%20and%20Other%20Wri%20-%20Jorge%20Luis%20Borges.pdf#page=166>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **14 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/borges.json` | 70.7 KiB | JSON keys: title, targets[1], summary, confidence, scope, conventions{4}, sources[4], citations[4], readingIndex[58], gazetteer[29] |
| `research/expansion-v2/borges.md` | 6.4 KiB | Ficciones and Labyrinths · Branches, copies and witnesses · Two collections, two sorts · Three falsifiable layouts · A clock that should not be synchronized · Views to build · Two ways time can branch · fork-tree · When a second text changes a first · testimony-graph · The fourth point · matrix |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/unification-deep/atlases-time.json` | 124.7 KiB | JSON keys: title, targets[36], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[58] |
| `research/unification-deep/atlases-time.md` | 28.2 KiB | Time in transit · Feedback, deep time, delay, voyages and missing days · Bootstrap and predestination loops · Deep time and dying earths · Relativistic flight and light-lag · Maritime and riverine odysseys · Calendars, ephemerides and missing days |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#borges`](../../docs/briefs/media.md#borges) (**Borges**).
- **Brief header:** **Works** `ficciones` `labyrinths` · **Sheet** `borges-labyrinths` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Eight labyrinths on one sheet, each one cut open. In the middle, from top to bottom, is the Library of Babel: a wall of hexagonal rooms in section, storey on storey, the air shafts lined up like a spine, spiral stairs in the halls, and a dead librarian falling down a shaft that has no bottom. To the left are three labyrinths that both books contain: a city whose murders draw a triangle, a garden reached by always turning left, and a ring of ruins where a man dreams a son. To the right are the ones only *Labyrinths* has: the Minotaur’s house with every door open, the City of the Immortals with its stairs that go nowhere, and a stone cell shared with a jaguar. Below them, a small tree shows the one book that only *Ficciones* has here, Herbert Quain’s *April March*. Every labyrinth has a place that someone is walking toward. That place, and only that place, is crimson.
  > **Why this one.** Borges wrote about places that are also arguments. Each story has a plan that can be drawn from its own words, and the plan is the story. A single sheet lets a reader compare them: a library that is the universe, a city that is a trap, a house that is a man.
- **Composition note:** All eight panels are sections or plans at their own scale. Where a person stands, draw them 22 units tall.
- **Brief completion cues:**
  > - With labels covered, a reader can count the shelves on a wall and the books on a shelf in the Library.
  > - The Library’s storeys are drawn at a librarian’s height and run off the top and bottom of the panel.
  > - Each panel has exactly one crimson place.
  > - The triangle in Death and the Compass is equilateral, and the dotted fourth point makes a rhombus.
  > - Each volume lights the panels in its row of the table, and no others.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Ficciones%20Jorge%20Luis%20Borges` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 35 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Library_of_Babel` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/12-death-and-the-compass` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death_and_the_Compass` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/8-the-garden-of-forking-paths` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Garden_of_Forking_Paths` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Circular_Ruins` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/4-the-circular-ruins` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_House_of_Asterion` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Immortal_(short_story)` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[22] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Writing_of_the_God` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[23] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/6-an-examination-of-the-work-of-herbert-quain` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[26] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/An_Examination_of_the_Work_of_Herbert_Quain` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[27] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ficciones` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/geography.json -> sources[28] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Labyrinths_(short_story_collection)` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ficciones` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Circular_Ruins` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/4-the-circular-ruins` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/6-an-examination-of-the-work-of-herbert-quain` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/An_Examination_of_the_Work_of_Herbert_Quain` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Library_of_Babel` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/8-the-garden-of-forking-paths` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Garden_of_Forking_Paths` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/12-death-and-the-compass` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-01.json (“Ficciones”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death_and_the_Compass` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Labyrinths_(short_story_collection)` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/8-the-garden-of-forking-paths` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Garden_of_Forking_Paths` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Circular_Ruins` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/4-the-circular-ruins` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Library_of_Babel` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/ficciones/12-death-and-the-compass` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Death_and_the_Compass` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Immortal_(short_story)` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_House_of_Asterion` |
| Sheet `borges-labyrinths` | data/borges-labyrinths/book-02.json (“Labyrinths”) -> sources[23] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Writing_of_the_God` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/borges.json`, create `.scratch/borges/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~32 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `borges-labyrinths` | `elevation` | `orig` | **P2 (thin)** | `314,242 B` | `203,295 B` | `292,050 B` | `1.000` | 14 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `borges-labyrinths` — Labyrinths (P2, `elevation`)

- **Directory:** `data/borges-labyrinths/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Every plan here comes from the stories’ own words. Where Borges gives a number, it is drawn: five shelves, 32 books, 410 pages, fourteen courtyards, nine men, thirteen chapters. Where he gives none, the drawing chooses, and the panel’s note says so. Crimson marks the place each labyrinth leads to. The numbers under the…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `314,242 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `994` | `>= 350` | ok | PASS |
| `routes` | `20` | `>= 6` | ok | PASS |
| `stops` | `69` | `>= 30` | ok | PASS |
| `passages` | `33` | `>= 15` | ok | PASS |
| `sources` | `29` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `14` | `0` | **remove 14 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** places/settlements: 31 (8 major) · estimates: 0 · regions: 8 · titles: 55 · details: 0 · structures: 994, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Ficciones | 9 | 29 | 29 | 19 | Populated (verify full-arc & ending) |
| `book-02.json` | Labyrinths | 11 | 40 | 40 | 24 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `borges-labyrinths` (2 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “Each one cut open, at its own scale” is 8 words ; “Read from the top, the story runs backward” is 8 words

**Visual Quality & Composition Standard for `borges-labyrinths` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `borges-labyrinths`:**
1. **Eradicate all 35 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/borges.json`.
2. **Protect hard `p25` byte floor**: currently `314,242 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (2 total: Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/borges patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/borges-labyrinths/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/borges/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/borges-labyrinths/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/borges.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/borges-labyrinths.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: borges-labyrinths (elevation)
/usr/bin/python3 tools/preview.py --spec data/borges-labyrinths/map.json --out .scratch/borges-labyrinths/full
/usr/bin/python3 tools/preview.py --spec data/borges-labyrinths/map.json --crop 0,0,700,480 --out .scratch/borges-labyrinths/nw
/usr/bin/python3 tools/preview.py --spec data/borges-labyrinths/map.json --crop 700,0,700,480 --out .scratch/borges-labyrinths/ne
/usr/bin/python3 tools/preview.py --spec data/borges-labyrinths/map.json --crop 0,480,700,480 --out .scratch/borges-labyrinths/sw
/usr/bin/python3 tools/preview.py --spec data/borges-labyrinths/map.json --crop 700,480,700,480 --out .scratch/borges-labyrinths/se
/usr/bin/python3 tools/preview.py borges-labyrinths --reader --out .scratch/borges-labyrinths/reader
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
}' borges-labyrinths

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/borges-labyrinths/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/borges-labyrinths/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/borges-labyrinths.test.js

# 8. Validate patches/borges.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/borges.json","utf8"));
if(p.group!=="borges")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/borges.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `borges-labyrinths` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/borges/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/borges.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/borges.json` (NEVER `tools/kit/write.js` or shared register files).
