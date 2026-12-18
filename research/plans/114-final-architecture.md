# Plan 114: The Final Architecture (`final-architecture`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `114 / 146` |
| **Source Group** | `final-architecture` (The Final Architecture) |
| **Priority Tier** | **P1 Reading-Access Gap** (lowest depthScore: `1.000`) |
| **Subject / Category** | `tchaikovsky` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **6 total** (**2 failing** to expand/remediate; **4 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/tchaikovsky.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/final-architecture.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/final-architecture.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/tchaikovsky.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/final-architecture.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/final-architecture/` | PASS (protect) | `book-01.json` (21.8 KiB), `book-02.json` (12.5 KiB), `book-03.json` (8.0 KiB), `geography.json` (7.2 KiB), `map.json` (1.9 KiB), `passages.json` (6.6 KiB), `places.json` (5.2 KiB) | `64,905 B` |
| `data/final-architecture-signals/` | PASS (protect) | `book-01.json` (0.7 KiB), `book-02.json` (0.5 KiB), `book-03.json` (0.7 KiB), `geography.json` (22.0 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `24,904 B` |
| `data/final-architecture-timeline/` | PASS (protect) | `book-01.json` (3.5 KiB), `book-02.json` (2.6 KiB), `book-03.json` (2.4 KiB), `geography.json` (74.1 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `84,937 B` |
| `data/final-architecture-child/` | PASS (protect) | `book-01.json` (1.0 KiB), `geography.json` (22.2 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,028 B` |
| `data/final-architecture-child-flight/` | **P1 (thin)** | `book-01.json` (32.9 KiB), `geography.json` (5.7 KiB), `map.json` (1.6 KiB), `passages.json` (4.9 KiB), `places.json` (4.5 KiB) | `50,872 B` |
| `data/final-architecture-child-timeline/` | **P1 (thin)** | `book-01.json` (6.4 KiB), `geography.json` (58.0 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `66,236 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/final-architecture.js` — run `/usr/bin/node tools/generators/final-architecture.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/final-architecture.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/final-architecture.json` (write `{"group":"final-architecture"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/tchaikovsky.json`, `data/works/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/final-architecture.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`final-architecture`** (`stars`): preserve sheet ID `final-architecture`, book title(s) [“Shards of Earth”, “Eyes of the Void”, “Lords of Uncreation”], and every valid existing ID (61 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`final-architecture-signals`** (`diagram:board`): preserve sheet ID `final-architecture-signals`, book title(s) [“Shards of Earth”, “Eyes of the Void”, “Lords of Uncreation”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`final-architecture-timeline`** (`timeline:chronicle`): preserve sheet ID `final-architecture-timeline`, book title(s) [“Shards of Earth”, “Eyes of the Void”, “Lords of Uncreation”], and every valid existing ID (101 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`final-architecture-child`** (`diagram:board`): preserve sheet ID `final-architecture-child`, book title(s) [“Salvation’s Child”], and every valid existing ID (17 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`final-architecture-child-flight`** (`stars`): preserve sheet ID `final-architecture-child-flight`, book title(s) [“Salvation’s Child”], and every valid existing ID (48 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`final-architecture-child-timeline`** (`timeline:chronicle`): preserve sheet ID `final-architecture-child-timeline`, book title(s) [“Salvation’s Child”], and every valid existing ID (74 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `tchaikovsky`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `shards-of-earth` | Shards of Earth | Adrian Tchaikovsky | The Final Architecture · Book 1 · 2021 · BingeBooks opening and Orbit ebook passages | `direct` | `final-architecture` / Shards of Earth | 18 / 18 | clean |
| 2 | `eyes-of-the-void` | Eyes of the Void | Adrian Tchaikovsky | The Final Architecture · Book 2 · 2022 · English opening and Spanish translation | `direct` | `final-architecture` / Eyes of the Void | 17 / 17 | clean |
| 3 | `lords-of-uncreation` | Lords of Uncreation | Adrian Tchaikovsky | The Final Architecture · Book 3 · 2023 · English opening and Hungarian translation | `direct` | `final-architecture` / Lords of Uncreation | 18 / 18 | clean |
| 4 | `salvations-child` | Salvation’s Child | Adrian Tchaikovsky and Mike Collins | The Final Architecture · Graphic novel · 2026 · Previews, pp. 7–11, 35–40 and 59–61 | `direct` | `final-architecture-child` / Salvation’s Child | 21 / 21 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `shards-of-earth` — *Shards of Earth*
- **Research question:** How long has Earth been gone when Idris catches up with the Gamin?
- **Current opening:** The preview dates Amraji’s evacuation to 51 years after Earth fell. The Cartography Corps finds the missing freighter over seventy years later. The Vulture God arrives another year on, ruling out the publisher’s eighty.
- **Stated reading limit:** The unknown excess over seventy years rules out an exact salvage date. Solace’s estimate of the Architects’ absence and the author’s estimate from peace use different starting events.
- **`work.field` (clean):** `Kinds and names` — BingeBooks · Shards of Earth excerpt, Solace meets Ash on the dry-dock gantry (<https://bingebooks.com/book/shards-of-earth>)

#### `eyes-of-the-void` — *Eyes of the Void*
- **Research question:** Where do Idris’s captors take him, and how much farther can he see?
- **Current opening:** The ruins press on unspace. Idris feels it at Arc Pallator. Taken to Criccieth’s Hell, he finds a working Machine and, with Ahab, sees where the Architects form. When the light threatens the laboratory, he takes a piece of the building into orbit.
- **Stated reading limit:** The later scenes follow the Spanish translation. The picture of the Temple’s survivors leaves a gap before Idris wakes in the laboratory. Neither forty years of absence nor eighty years of peace in the descriptions agrees with Havaer’s half century.
- **`work.field` (clean):** `Kinds and names` — BingeBooks · Eyes of the Void, chapter 1, Havaer at Drill 17 · novel excerpt (<https://bingebooks.com/book/eyes-of-the-void>)

#### `lords-of-uncreation` — *Lords of Uncreation*
- **Research question:** Andecka hears the Architect’s plea at Assur. Is it meant for her and Grave?
- **Current opening:** Andecka hears the plea in chapter one without knowing whom it addresses. Chapter 32 distinguishes the Presence from the masters. Idris draws the Presence towards them. When Andecka next encounters it, she hears other Intermediaries through it.
- **Stated reading limit:** The Hungarian closing chapters distinguish the Presence from the masters, contrary to the review. They leave the listener at Assur and the precise nature of Idris’s final connection to the Presence open.
- **`work.field` (clean):** `Kinds and names` — SciFiNow · chapter 1, p. 5, Castigar freighter transmission · novel excerpt (<https://www.scifinow.co.uk/wp-content/uploads/2022/12/Lords-Of-Uncreation-Chapter-One-SciFiNow.pdf>)

#### `salvations-child` — *Salvation’s Child*
- **Research question:** How long does the reader have to take the child’s warning on trust?
- **Current opening:** One panel separates the warning from the sight of an Architect. The girl speaks in the middle of page 59. The crew reports a breach in the last panel. Turn to page 60 and a single picture fills the page. By page 61 the crew wants to know how she knew.
- **Stated reading limit:** Pages 7–11, 35–40 and 59–61 leave the Ayou’s launch, the landings and the aftermath of the blast unseen. The novels date the later rescue at Forthbridge. That date cannot be assigned to the warning at the window.
- **`work.field` (clean):** `Kinds and names` — Geek Vibes Nation · Tchaikovsky’s character notes and Collins’s sketches for the Architect, Castigar and Hannilambra (<https://geekvibesnation.com/salvations-child-character-designs-mike-collins-adrian-tchaikovsky/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **5 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/tchaikovsky/final-architecture.json` | 17.0 KiB | JSON keys: id, title, summary, confidence, targets[4], baseline, books[4], sources[12], anchors[17], reading[2] |
| `research/tchaikovsky/final-architecture.md` | 8.6 KiB | The Final Architecture · Routes to recognition · Reading order and source boundaries · Shards of Earth (2021) · novel · Eyes of the Void (2022) · novel · Lords of Uncreation (2023) · novel · Salvation’s Child (2026) · graphic novel · earlier war · Reading the routes · Three proposed plates · inferred |
| `research/tchaikovsky/series-guide.json` | 8.9 KiB | JSON keys: id, title, summary, confidence, targets[12], sources[4], catalogue[12], titles, observations, asOf |
| `research/tchaikovsky/series-guide.md` | 5.0 KiB | Adrian Tchaikovsky / A reader’s guide to the series · From Myna to the Winter Runners · Which human account should survive? · Occupation and expertise · Short works that change a longer reading · Boundaries of the catalogue · Register |
| `research/volume-review/reading-access.md` | 67.9 KiB | Readings awaiting primary evidence · A Taste of Lightning · Noblesse Oblige · Reynard Triumphant · The Expert System’s Fall · The Grave of Perfection · Guy Gavriel Kay’s editorial, radio and screen credits · Home and Away · Collected Writings |

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern / Mid-20th-Century Edition Research (with Open-Archive Checks Where Public Domain Applies)**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Shards%20of%20Earth%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/final-architecture.json`, create `.scratch/final-architecture/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **6 atlas sheet(s)** (**2 failing**, **4 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `final-architecture` | `stars` | `new` | PASS | `64,905 B` | `42,365 B` | `62,881 B` | `1.000` | 0 | Protect from regression |
| `final-architecture-signals` | `diagram:board` | `new` | PASS | `24,904 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `final-architecture-timeline` | `timeline:chronicle` | `new` | PASS | `84,937 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `final-architecture-child` | `diagram:board` | `new` | PASS | `24,028 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `final-architecture-child-flight` | `stars` | `new` | **P1 (thin)** | `50,872 B` | `42,365 B` | `62,881 B` | `1.000` | 0 | 1 deficit(s): reading access: Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath |
| `final-architecture-child-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `66,236 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `final-architecture-child-flight` — Two flights from home (P1, `stars`)

- **Directory:** `data/final-architecture-child-flight/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** The two curves at the top trace whole populations during the first war. The oval holds Mars and Titan together. Below, read three excerpts at separate scales. Follow the woman to the Ayou, the family to work with the Castigar, then the rescue at the window. The excerpts omit the Ayou’s launch, the landing after page 40…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `50,872 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `12` | `>= 10` | ok | PASS |
| `stops` | `49` | `>= 45` | ok | PASS |
| `passages` | `37` | `>= 15` | ok | PASS |
| `sources` | `12` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath

**Current Content Inventory:** places/settlements: 48 (48 major) · estimates: 0 · regions: 0 · titles: 22 · details: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Salvation’s Child | 12 | 49 | 49 | 12 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `final-architecture-child-flight` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `final-architecture-child-flight`:**
1. **Address the open `reading-access.md` coverage gap**: _Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `50,872 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `final-architecture-child-timeline` — Who sounds the alarm? (P1, `timeline:chronicle`)

- **Directory:** `data/final-architecture-child-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The opening siren sounds before a woman opens her eyes. In the later emergency a child speaks before the crew. Follow selected moments in reading order. The first three stretches cover the comic excerpts. The last two compare the record in the novels, where Tchaikovsky first wrote about Xavi. Neither the transport’s di…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `66,236 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `74` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `15` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `96` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `14` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath

**Current Content Inventory:** events: 74, tracks: 4, links: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Salvation’s Child | 9 | 96 | 0 | 14 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `final-architecture-child-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `final-architecture-child-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _Salvation’s Child pp. 12–34, 41–58 and 62 to the end, including the launch, refuges, rescue and aftermath_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `66,236 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Salvation’s Child”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/final-architecture.js`):

- `final-architecture` (`stars`): `64,905 B` >= p25 `42,365 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `final-architecture-signals` (`diagram:board`): `24,904 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `final-architecture-timeline` (`timeline:chronicle`): `84,937 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `final-architecture-child` (`diagram:board`): `24,028 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/final-architecture patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/tchaikovsky.json`, `data/plates/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, and every existing file in `data/final-architecture/`, `data/final-architecture-signals/`, `data/final-architecture-timeline/`, `data/final-architecture-child/`, `data/final-architecture-child-flight/`, `data/final-architecture-child-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/final-architecture/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/final-architecture.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/final-architecture.js
   git diff --stat
   /usr/bin/node tools/generators/final-architecture.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/final-architecture.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/final-architecture.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: final-architecture-child-flight (stars)
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-flight/map.json --out .scratch/final-architecture-child-flight/full
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-flight/map.json --crop 0,0,700,480 --out .scratch/final-architecture-child-flight/nw
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-flight/map.json --crop 700,0,700,480 --out .scratch/final-architecture-child-flight/ne
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-flight/map.json --crop 0,480,700,480 --out .scratch/final-architecture-child-flight/sw
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-flight/map.json --crop 700,480,700,480 --out .scratch/final-architecture-child-flight/se
/usr/bin/python3 tools/preview.py final-architecture-child-flight --reader --out .scratch/final-architecture-child-flight/reader
# Sheet: final-architecture-child-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-timeline/map.json --out .scratch/final-architecture-child-timeline/full
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-timeline/map.json --crop 0,0,700,480 --out .scratch/final-architecture-child-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-timeline/map.json --crop 700,0,700,480 --out .scratch/final-architecture-child-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-timeline/map.json --crop 0,480,700,480 --out .scratch/final-architecture-child-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/final-architecture-child-timeline/map.json --crop 700,480,700,480 --out .scratch/final-architecture-child-timeline/se
/usr/bin/python3 tools/preview.py final-architecture-child-timeline --reader --out .scratch/final-architecture-child-timeline/reader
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
}' final-architecture final-architecture-signals final-architecture-timeline final-architecture-child final-architecture-child-flight final-architecture-child-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/final-architecture/map.json
/usr/bin/node tools/check.js --spec data/final-architecture-signals/map.json
/usr/bin/node tools/check.js --spec data/final-architecture-timeline/map.json
/usr/bin/node tools/check.js --spec data/final-architecture-child/map.json
/usr/bin/node tools/check.js --spec data/final-architecture-child-flight/map.json
/usr/bin/node tools/check.js --spec data/final-architecture-child-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/final-architecture/map.json --json
/usr/bin/node tools/review.js --spec data/final-architecture-signals/map.json --json
/usr/bin/node tools/review.js --spec data/final-architecture-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/final-architecture-child/map.json --json
/usr/bin/node tools/review.js --spec data/final-architecture-child-flight/map.json --json
/usr/bin/node tools/review.js --spec data/final-architecture-child-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/final-architecture.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/final-architecture.js && git diff --stat

# 8. Validate patches/final-architecture.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/final-architecture.json","utf8"));
if(p.group!=="final-architecture")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/final-architecture.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/tchaikovsky.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `final-architecture-child-flight` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `final-architecture-child-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `final-architecture`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `final-architecture-signals`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `final-architecture-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `final-architecture-child`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Generator `tools/generators/final-architecture.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/final-architecture/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/final-architecture.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/final-architecture.json` (NEVER `tools/kit/write.js` or shared register files).
