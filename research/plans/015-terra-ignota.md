# Plan 015: Terra Ignota (`terra-ignota`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `015 / 146` |
| **Source Group** | `terra-ignota` (Terra Ignota) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.762`) |
| **Subject / Category** | `series` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **2 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/series.json`) |
| **Blocked Citations to Eradicate** | **5 file occurrence(s)** across 2 unique sheet URL(s), 2 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/terra-ignota.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/terra-ignota.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/series.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/terra-ignota` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/terra-ignota` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/terra-ignota.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/terra-ignota/` | **P0 (stub)** | `book-01.json` (4.6 KiB), `book-02.json` (1.4 KiB), `book-03.json` (1.4 KiB), `book-04.json` (1.1 KiB), `geography.json` (64.4 KiB), `map.json` (0.8 KiB), `passages.json` (0.9 KiB), `places.json` (2.3 KiB) | `78,706 B` |
| `data/terra-ignota-kin/` | **P0 (stub)** | `book-01.json` (0.9 KiB), `book-02.json` (0.5 KiB), `book-03.json` (0.6 KiB), `book-04.json` (0.5 KiB), `geography.json` (24.0 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `27,436 B` |
| `data/terra-ignota-timeline/` | **P0 (stub)** | `book-01.json` (0.7 KiB), `book-02.json` (0.5 KiB), `book-03.json` (0.5 KiB), `book-04.json` (0.7 KiB), `geography.json` (14.7 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `17,966 B` |
| `data/terra-ignota-witnesses/` | **P1 (thin)** | `book-01.json` (0.6 KiB), `book-02.json` (0.5 KiB), `book-03.json` (0.3 KiB), `book-04.json` (0.4 KiB), `geography.json` (15.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `18,058 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/terra-ignota.js` — run `/usr/bin/node tools/generators/terra-ignota.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/terra-ignota.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/terra-ignota.json` (write `{"group":"terra-ignota"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/series.json`, `data/works/series.json`, `docs/readings/series.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/terra-ignota.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`terra-ignota`** (`elevation`): preserve sheet ID `terra-ignota`, book title(s) [“Too Like the Lightning”, “Seven Surrenders”, “The Will to Battle”, “Perhaps the Stars”], and every valid existing ID (12 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terra-ignota-kin`** (`genealogy`): preserve sheet ID `terra-ignota-kin`, book title(s) [“Too Like the Lightning”, “Seven Surrenders”, “The Will to Battle”, “Perhaps the Stars”], and every valid existing ID (14 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terra-ignota-timeline`** (`timeline:chronicle`): preserve sheet ID `terra-ignota-timeline`, book title(s) [“Too Like the Lightning”, “Seven Surrenders”, “The Will to Battle”, “Perhaps the Stars”], and every valid existing ID (15 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terra-ignota-witnesses`** (`diagram:board`): preserve sheet ID `terra-ignota-witnesses`, book title(s) [“Too Like the Lightning”, “Seven Surrenders”, “The Will to Battle”, “Perhaps the Stars”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `series`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `too-like-the-lightning` | Too Like the Lightning | Ada Palmer | Terra Ignota · Book 1 · Tor Books, May 2016 | `direct` | `terra-ignota` / Too Like the Lightning | 13 / 13 | clean |
| 2 | `seven-surrenders` | Seven Surrenders | Ada Palmer | Terra Ignota · Book 2 · Tor, March 2017 | `direct` | `terra-ignota` / Seven Surrenders | 20 / 20 | clean |
| 3 | `the-will-to-battle` | The Will to Battle | Ada Palmer | Terra Ignota · Book 3 · Tor ebook 9781466858763 · Chapter II | `direct` | `terra-ignota` / The Will to Battle | 20 / 20 | clean |
| 4 | `perhaps-the-stars` | Perhaps the Stars | Ada Palmer | Terra Ignota · Book 4 · US ebook 9781466858770 · 2 November 2021 | `direct` | `terra-ignota` / Perhaps the Stars | 24 / 24 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `too-like-the-lightning` — *Too Like the Lightning*
- **Research question:** Which Mycroft hears the cry from below, and what has he already missed?
- **Current opening:** In chapter 2, Canner describes Carlyle seeing a drawing become a glass vial before Canner arrives. The Major supplies the story of Pointer’s encounter with a cat. Canner transmits both accounts, leaving the miracle open to doubt.
- **Stated reading limit:** Canner tells both stories. He never saw the paper change, and the order in which the two visitors landed remains unclear.
- **`work.field` (clean):** `Encounters and relationships` — Worlds Without End · chapter 2 excerpt · maintenance stairs to Thisbe’s door (<https://www.worldswithoutend.com/novel.asp?id=18590>)

#### `seven-surrenders` — *Seven Surrenders*
- **Research question:** What can a notch in Sniper’s tooth settle about the figure at the Rostra?
- **Current opening:** In chapter two Sniper feels the deliberate notch in an upper left molar and rules out being a replica. A hospital summary and Hilliard’s criticism identify the later assailant as a doll animated by Bridger.
- **Stated reading limit:** No witness reports checking the assailant’s teeth. The notch identifies only the person awake inside the box.
- **`work.field` (clean):** `Another question` — Tor publisher excerpt · chapter 2, Sniper on gender and power (<https://us.macmillan.com/books/9781466858756/sevensurrenders/>)

#### `the-will-to-battle` — *The Will to Battle*
- **Research question:** When can Saneer answer the president he hears in jail?
- **Current opening:** In the Chapter II excerpt the screen goes dark before Ancelet reports turnout in person. A quotation from page 291 identifies prosecutor Mycroft Guildbreaker. Only a summary supplies the judge’s name, Xiaoliu, and the order of Prospero’s release and rearrest.
- **Stated reading limit:** Ockham and Prospero Saneer are one person. The heading dates the interview and leaves the inauguration’s calendar date open.
- **`work.field` (clean):** `Another question` — Macmillan · Chapter II, Mycroft explains the plea · publisher excerpt (<https://us.macmillan.com/books/9781466858763/thewilltobattle/>)

#### `perhaps-the-stars` — *Perhaps the Stars*
- **Research question:** How far can Ninth Anonymous see from Romanova, and who can reach across that distance?
- **Current opening:** Chapter 2 pairs daylight in Chile with 9A waking in darkness. A reader index orders the closing addresses. The excerpted conversation with Sniper leaves Mycroft’s return a future possibility.
- **Stated reading limit:** The feed gives no transmission delay. The later address to Mycroft on page 586 supplies no date for a bodily return.
- **`work.field` (clean):** `Another question` — Tor Books · chapter 1, doubts after the bunk bed memory · publisher excerpt (<https://us.macmillan.com/books/9781466858770/perhapsthestars/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **7 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/terra-ignota/series-guide.json` | 7.1 KiB | JSON keys: id, title, summary, confidence, targets[4], sources[2], anchors[12], pairs[2], controls[4], selfCheck |
| `research/terra-ignota/seven-surrenders.json` | 29.4 KiB | JSON keys: id, baseline, title, summary, targets[4], confidence, volume, edition{4}, sources{7}, anchors[46] |
| `research/terra-ignota/seven-surrenders.md` | 18.0 KiB | Seven Surrenders / Where was Sniper at six? · The route a witness can give · An event, an estimate and a signature · Past the verified extract · Proposed plates · From touch to sight · itinerary · Three days on the page · timeline · How many Snipers? · testimony |
| `research/terra-ignota/the-will-to-battle.json` | 36.3 KiB | JSON keys: id, baseline, title, summary, targets[6], confidence, volume, fullTextRead, sources[7], anchors[40] |
| `research/terra-ignota/the-will-to-battle.md` | 14.2 KiB | The Will to Battle · Nineteen hours behind the oath · Follow the sound · A household has more than one register · The historian’s authority · Three proposed plates · Evidence and replay |
| `research/terra-ignota/too-like-the-lightning.json` | 18.0 KiB | JSON keys: id, baseline, title, summary, confidence, targets[3], volume, scope, sources{6}, anchors[24] |
| `research/terra-ignota/too-like-the-lightning.md` | 12.6 KiB | Too Like the Lightning / Two doors into one morning · The lower door · The investigation upstairs · An island after dark · How the accounts fit together · One crossing, two local clocks · The nine names in Martin’s question · Plate proposals · inferred |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Too%20Like%20the%20Lightning%20Ada%20Palmer` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 5 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `terra-ignota-timeline` | data/terra-ignota-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/w/index.php?title=Seven_Surrenders&oldid=1384480988` |
| Sheet `terra-ignota-witnesses` | data/terra-ignota-witnesses/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/w/index.php?title=Seven_Surrenders&oldid=1384480988` |
| Sheet `terra-ignota-witnesses` | data/terra-ignota-witnesses/book-02.json (“Seven Surrenders”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/w/index.php?title=Seven_Surrenders&oldid=1384480988` |
| Plate `seven-surrenders` | data/plates/series.json -> seven-surrenders.sources[1] (1-based #2; cited by #14 (27 March · account resumes: An overhearer), #15 (28 March: An appearance), #16 (28 March: A private gathering), #17 (28 March: Succession), #18 (29 March: A public interruption), #19 (29 March: The assailant), #20 (Closing scene: A meeting)) | `en.wikipedia.org` | `https://en.wikipedia.org/w/index.php?title=Seven_Surrenders&oldid=1384480988` |
| Plate `the-will-to-battle` | data/plates/series.json -> the-will-to-battle.sources[3] (1-based #4; cited by #20 (June sequence: Further custody)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Will_to_Battle` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/terra-ignota.json`, create `.scratch/terra-ignota/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~110 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **2 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `terra-ignota` | `elevation` | `new` | **P0 (stub)** | `78,706 B` | `203,295 B` | `292,050 B` | `0.762` | 0 | 5 deficit(s): structures: 284 < 350; stops: 14 < 30; … |
| `terra-ignota-kin` | `genealogy` | `new` | **P0 (stub)** | `27,436 B` | `40,861 B` | `55,608 B` | `0.914` | 0 | 4 deficit(s): stops: 14 < 20; dirBytes: 27436 < 28672; … |
| `terra-ignota-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `17,966 B` | `53,907 B` | `68,539 B` | `0.867` | 1 | 4 deficit(s): events: 15 < 28; routes: 4 < 5 and stops: 14 < 40; … |
| `terra-ignota-witnesses` | `diagram:board` | `new` | **P1 (thin)** | `18,058 B` | `23,148 B` | `29,005 B` | `0.850` | 1 | 3 deficit(s): spec: 35 < 50; dirBytes: 18058 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `terra-ignota` — Within earshot (P0, `elevation`)

- **Directory:** `data/terra-ignota/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.762` | **Size Band:** `belowP10`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Above, two approaches to a house on the Chilean coast. Follow the cry up the stairs and Canner down them. The lower scenes belong to three other books. Each stands alone. Dress, room shapes, colours and positions are imagined. The sun and moon in the last arch compare light in the lenses with darkness in Romanova. Only…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `78,706 B` | **`203,295 B`** (p50: `292,050 B`) | **+124,589 B needed** | **FAIL** |
| `structures` | `284` | `>= 350` | **+66 needed** | **FAIL** |
| `routes` | `6` | `>= 6` | ok | PASS |
| `stops` | `14` | `>= 30` | **+16 needed** | **FAIL** |
| `passages` | `8` | `>= 15` | **+7 needed** | **FAIL** |
| `sources` | `6` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 284 < 350`
- `stops: 14 < 30`
- `passages: 8 < 15`
- `distinct routes: 5 < 6`
- `dirBytes: 78706 < historical p25 203295`

**Current Content Inventory:** places/settlements: 12 (5 major) · estimates: 0 · regions: 0 · titles: 12 · details: 4 · structures: 284, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Too Like the Lightning | 3 | 9 | 9 | 3 | Populated (verify full-arc & ending) |
| `book-02.json` | Seven Surrenders | 1 | 2 | 2 | 1 | Populated (verify full-arc & ending) |
| `book-03.json` | The Will to Battle | 1 | 2 | 2 | 1 | Populated (verify full-arc & ending) |
| `book-04.json` | Perhaps the Stars | 1 | 1 | 1 | 1 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `terra-ignota` (1 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 1 in “Perhaps the Stars”: Ninth Anonymous

**Visual Quality & Composition Standard for `terra-ignota` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `terra-ignota`:**
1. **Expand grounded stops (+16 minimum, from 14 to >=30)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Author routed `passages` (+7 minimum, from 8 to >=15)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Deepen cutaway architectural geometry (+66 structures minimum, from 284 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
4. **Resolve `tools/depth.js` integrity failure (`distinct routes: 5 < 6`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
5. **Meet hard historical `p25` byte floor (+124,589 B minimum, from 78,706 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Clean up existing `tools/review.js` findings (1 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `terra-ignota-timeline` — The day they wrote it (P0, `timeline:chronicle`)

- **Directory:** `data/terra-ignota-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.867` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The arrows look back from later accounts. Bars span the dates printed together in a heading. Each break changes the scale. Marks on the same day give no order within that day.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,966 B` | **`53,907 B`** (p50: `68,539 B`) | **+35,941 B needed** | **FAIL** |
| `events` | `15` | `>= 28` | **+13 needed** | **FAIL** |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `4` routes / `14` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +1 / stops +26 | **FAIL** |
| `sources` | `9` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `events: 15 < 28`
- `routes: 4 < 5 and stops: 14 < 40`
- `dirBytes: 17966 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 15, tracks: 3, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Too Like the Lightning | 1 | 2 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `book-02.json` | Seven Surrenders | 1 | 2 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-03.json` | The Will to Battle | 1 | 4 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-04.json` | Perhaps the Stars | 1 | 6 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `terra-ignota-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `terra-ignota-timeline`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/terra-ignota.json`.
2. **Expand timeline journeys & stops** (currently `4` routes / `14` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
3. **Expand dated/located timeline events (+13 minimum, from 15 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
4. **Meet hard historical `p25` byte floor (+35,941 B minimum, from 17,966 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Too Like the Lightning”, “Seven Surrenders”, “The Will to Battle”, “Perhaps the Stars”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 4: `terra-ignota-kin` — Who takes the name? (P0, `genealogy`)

- **Directory:** `data/terra-ignota-kin/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.914` | **Size Band:** `belowP10`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Subtitle:** How the office passes to Sniper
- **Current Sheet Note:** Read down from Osten to Prospero, then to Ojiro. The line changes meaning at the prisoner. He calls Osten his mother, but Sniper succeeds him in office. A separate branch follows Bridger’s care. The lower households distinguish adoption, upbringing and named parenthood.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `27,436 B` | **`40,861 B`** (p50: `55,608 B`) | **+13,425 B needed** | **FAIL** |
| `routes` | `5` | `>= 4` | ok | PASS |
| `stops` | `14` | `>= 20` | **+6 needed** | **FAIL** |
| `sources` | `6` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `27,436 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | +1,236 B | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 14 < 20`
- `dirBytes: 27436 < 28672`
- `distinct routes: 3 < 4`
- `dirBytes: 27436 < historical p25 40861`

**Current Content Inventory:** nodes: 14, unions: 2, houses: 3, edges: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Too Like the Lightning | 2 | 7 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `book-02.json` | Seven Surrenders | 1 | 2 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-03.json` | The Will to Battle | 1 | 3 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-04.json` | Perhaps the Stars | 1 | 2 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `terra-ignota-kin` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `terra-ignota-kin`:**
1. **Expand grounded stops (+6 minimum, from 14 to >=20)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Resolve `tools/depth.js` integrity failure (`distinct routes: 3 < 4`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
3. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 14 (aim >=24 where text supports); unions 2 (aim >=3); houses 3 (aim >=4); edges 10 (aim >=11)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
4. **Meet hard historical `p25` byte floor (+13,425 B minimum, from 27,436 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Too Like the Lightning”, “Seven Surrenders”, “The Will to Battle”, “Perhaps the Stars”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 4: `terra-ignota-witnesses` — Within reach (P1, `diagram:board`)

- **Directory:** `data/terra-ignota-witnesses/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.850` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** What can they settle firsthand?
- **Current Sheet Note:** Look for the break between Sniper’s tooth and the Rostra. The private test stops at the box. A broken line marks an account heard or received at a distance. The eye holds the Chilean daylight that 9A can see from Romanova. The shapes stand for the objects, with no claim about their design.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `18,058 B` | **`23,148 B`** (p50: `29,005 B`) | **+5,090 B needed** | **FAIL** |
| `spec` | `35` | `>= 50` | **+15 needed** | **FAIL** |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `spec: 35 < 50`
- `dirBytes: 18058 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** primitives: 35, mark types (4): text, card, shape, link, sourced claims: 20.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Too Like the Lightning | 0 | 0 | 0 | 4 | **EMPTY — add journeys** |
| `book-02.json` | Seven Surrenders | 0 | 0 | 0 | 3 | **EMPTY — add journeys** |
| `book-03.json` | The Will to Battle | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |
| `book-04.json` | Perhaps the Stars | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `terra-ignota-witnesses` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `terra-ignota-witnesses`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/terra-ignota.json`.
2. **Expand composed board primitives (+15 minimum, from 35 to >=50)**: add meaningful visual marks across `>= 2` mark types (bands, rules, cards, dots, links, shapes, key) with sourced interactive claims (`id`, `note`, `locator`, `refs`), keeping text `>= 11` and cards collision-free.
3. **Meet hard historical `p25` byte floor (+5,090 B minimum, from 18,058 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/terra-ignota.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/terra-ignota.json` **COMPLETELY REPLACES** the work's object in `data/plates/series.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `seven-surrenders` (`data/plates/series.json`)
- **Current metrics:** 20 events, 3 sources, 6 places, 1 routes, 7 links.
- **Current `focus`:** Sniper’s chapter moves from a private test of identity to a public signature. The later broadcast makes appearances especially unreliable.
- **Current `limit`:** The March reconstruction follows a reader chronology after the opening sample. A notch in Sniper’s tooth identifies the captive alone. The doll in the hospital report has no comparable dental evidence.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/w/index.php?title=Seven_Surrenders&oldid=1384480988`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-will-to-battle` (`data/plates/series.json`)
- **Current metrics:** 20 events, 4 sources, 4 places, 2 routes, 6 links.
- **Current `focus`:** The scene heading gives an April interview. A July chronicler can put the reader in the cell for an oath already nineteen hours old.
- **Current `limit`:** The excerpt follows the interview closely. The judicial sequence depends on a synopsis beyond the sample. The inauguration’s date cannot be read directly from the cell scene.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Will_to_Battle`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/terra-ignota patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/series.json`, `data/plates/series.json`, `docs/readings/series.md`, and every existing file in `data/terra-ignota/`, `data/terra-ignota-kin/`, `data/terra-ignota-timeline/`, `data/terra-ignota-witnesses/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/terra-ignota/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/terra-ignota.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/terra-ignota.js
   git diff --stat
   /usr/bin/node tools/generators/terra-ignota.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/terra-ignota.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/terra-ignota.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: terra-ignota (elevation)
/usr/bin/python3 tools/preview.py --spec data/terra-ignota/map.json --out .scratch/terra-ignota/full
/usr/bin/python3 tools/preview.py --spec data/terra-ignota/map.json --crop 0,0,700,480 --out .scratch/terra-ignota/nw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota/map.json --crop 700,0,700,480 --out .scratch/terra-ignota/ne
/usr/bin/python3 tools/preview.py --spec data/terra-ignota/map.json --crop 0,480,700,480 --out .scratch/terra-ignota/sw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota/map.json --crop 700,480,700,480 --out .scratch/terra-ignota/se
/usr/bin/python3 tools/preview.py terra-ignota --reader --out .scratch/terra-ignota/reader
# Sheet: terra-ignota-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-timeline/map.json --out .scratch/terra-ignota-timeline/full
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-timeline/map.json --crop 0,0,700,480 --out .scratch/terra-ignota-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-timeline/map.json --crop 700,0,700,480 --out .scratch/terra-ignota-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-timeline/map.json --crop 0,480,700,480 --out .scratch/terra-ignota-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-timeline/map.json --crop 700,480,700,480 --out .scratch/terra-ignota-timeline/se
/usr/bin/python3 tools/preview.py terra-ignota-timeline --reader --out .scratch/terra-ignota-timeline/reader
# Sheet: terra-ignota-kin (genealogy)
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-kin/map.json --out .scratch/terra-ignota-kin/full
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-kin/map.json --crop 0,0,700,480 --out .scratch/terra-ignota-kin/nw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-kin/map.json --crop 700,0,700,480 --out .scratch/terra-ignota-kin/ne
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-kin/map.json --crop 0,480,700,480 --out .scratch/terra-ignota-kin/sw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-kin/map.json --crop 700,480,700,480 --out .scratch/terra-ignota-kin/se
/usr/bin/python3 tools/preview.py terra-ignota-kin --reader --out .scratch/terra-ignota-kin/reader
# Sheet: terra-ignota-witnesses (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-witnesses/map.json --out .scratch/terra-ignota-witnesses/full
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-witnesses/map.json --crop 0,0,700,480 --out .scratch/terra-ignota-witnesses/nw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-witnesses/map.json --crop 700,0,700,480 --out .scratch/terra-ignota-witnesses/ne
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-witnesses/map.json --crop 0,480,700,480 --out .scratch/terra-ignota-witnesses/sw
/usr/bin/python3 tools/preview.py --spec data/terra-ignota-witnesses/map.json --crop 700,480,700,480 --out .scratch/terra-ignota-witnesses/se
/usr/bin/python3 tools/preview.py terra-ignota-witnesses --reader --out .scratch/terra-ignota-witnesses/reader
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
}' terra-ignota terra-ignota-kin terra-ignota-timeline terra-ignota-witnesses

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/terra-ignota/map.json
/usr/bin/node tools/check.js --spec data/terra-ignota-kin/map.json
/usr/bin/node tools/check.js --spec data/terra-ignota-timeline/map.json
/usr/bin/node tools/check.js --spec data/terra-ignota-witnesses/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/terra-ignota/map.json --json
/usr/bin/node tools/review.js --spec data/terra-ignota-kin/map.json --json
/usr/bin/node tools/review.js --spec data/terra-ignota-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/terra-ignota-witnesses/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/terra-ignota.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/terra-ignota.js && git diff --stat

# 8. Validate patches/terra-ignota.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/terra-ignota.json","utf8"));
if(p.group!=="terra-ignota")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/terra-ignota.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/series.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `terra-ignota` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `terra-ignota-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `terra-ignota-kin` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `terra-ignota-witnesses` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `seven-surrenders`:** Complete replacement plate submitted in `patches/terra-ignota.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-will-to-battle`:** Complete replacement plate submitted in `patches/terra-ignota.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Generator `tools/generators/terra-ignota.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/terra-ignota/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/terra-ignota.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/terra-ignota.json` (NEVER `tools/kit/write.js` or shared register files).
