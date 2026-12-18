# Plan 019: Children of Time (`children-of-time`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `019 / 146` |
| **Source Group** | `children-of-time` (Children of Time) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.806`) |
| **Subject / Category** | `tchaikovsky` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **5** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/tchaikovsky.json`) |
| **Blocked Citations to Eradicate** | **6 file occurrence(s)** across 3 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/children-of-time.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/children-of-time.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/tchaikovsky.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/children-of-time` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/children-of-time` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/children-of-time.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/children-of-time/` | **P0 (stub)** | `book-01.json` (4.1 KiB), `book-02.json` (2.6 KiB), `book-03.json` (2.9 KiB), `book-04.json` (2.6 KiB), `book-05.json` (2.7 KiB), `geography.json` (3.5 KiB), `map.json` (0.9 KiB), `passages.json` (1.2 KiB), `places.json` (2.2 KiB) | `23,308 B` |
| `data/children-of-time-thresholds/` | **P2 (thin)** | `book-01.json` (0.4 KiB), `book-02.json` (0.4 KiB), `book-03.json` (0.4 KiB), `book-04.json` (0.5 KiB), `book-05.json` (0.3 KiB), `geography.json` (49.6 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `53,312 B` |
| `data/children-of-time-timeline/` | **P0 (stub)** | `book-01.json` (0.9 KiB), `book-02.json` (0.8 KiB), `book-03.json` (0.8 KiB), `book-04.json` (0.9 KiB), `book-05.json` (0.7 KiB), `geography.json` (24.7 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `29,902 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/children-of-time.js` — run `/usr/bin/node tools/generators/children-of-time.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/children-of-time.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/children-of-time.json` (write `{"group":"children-of-time"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/tchaikovsky.json`, `data/works/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/children-of-time.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`children-of-time`** (`stars`): preserve sheet ID `children-of-time`, book title(s) [“Children of Time”, “Children of Ruin”, “Children of Memory”, “Children of Strife”, “Marduk’s Long War”], and every valid existing ID (17 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`children-of-time-thresholds`** (`diagram:board`): preserve sheet ID `children-of-time-thresholds`, book title(s) [“Children of Time”, “Children of Ruin”, “Children of Memory”, “Children of Strife”, “Marduk’s Long War”], and every valid existing ID (36 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`children-of-time-timeline`** (`timeline:warp`): preserve sheet ID `children-of-time-timeline`, book title(s) [“Children of Time”, “Children of Ruin”, “Children of Memory”, “Children of Strife”, “Marduk’s Long War”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **5 work(s)** in subject `tchaikovsky`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `children-of-time` | Children of Time | Adrian Tchaikovsky | Children of Time · Novel 1 · 2015 | `direct` | `children-of-time` / Children of Time | 10 / 10 | clean |
| 2 | `children-of-ruin` | Children of Ruin | Adrian Tchaikovsky | Children of Time · Novel 2 · 2019 | `direct` | `children-of-time` / Children of Ruin | 10 / 10 | clean |
| 3 | `children-of-memory` | Children of Memory | Adrian Tchaikovsky | Children of Time · Novel 3 · 2022 | `direct` | `children-of-time` / Children of Memory | 9 / 9 | clean |
| 4 | `children-of-strife` | Children of Strife | Adrian Tchaikovsky | Children of Time · Novel 4 · 2026 · Orbit, Pantheon of Five | `direct` | `children-of-time` / Children of Strife | 12 / 12 | clean |
| 5 | `marduks-long-war` | Marduk’s Long War | Adrian Tchaikovsky | Children of Strife · Deleted chapter published separately online | `direct` | `children-of-time` / Marduk’s Long War | 12 / 12 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `children-of-time` — *Children of Time*
- **Research question:** How does a virus meant for monkeys come to help humans understand spiders?
- **Current opening:** Kern watches the Barrel burn with the monkeys while the Flask delivers the virus. Tchaikovsky’s recap traces Portiid evolution. The Children of Memory preface confirms that Portiids later infect the Gilgamesh humans. Mutual recognition leaves consent unresolved.
- **Stated reading limit:** Kern’s forecast cannot date Portiid development. The later mutual recognition leaves the humans’ consent unresolved.
- **`work.field` (clean):** `Encounters and relationships` — BingeBooks · Children of Time, Brin 2 forecast and opening spider hunt · novel excerpt (<https://bingebooks.com/book/children-of-time>)

#### `children-of-ruin` — *Children of Ruin*
- **Research question:** What crossed from Nod to Damascus after the radios fell silent?
- **Current opening:** Baltiel shows the crew an ecosystem their orders would erase. The next novel’s preface distinguishes the organism’s spread from uploaded Kern’s later appeal to its curiosity. Only the author’s recap dates the crossing after Senkovi’s death.
- **Stated reading limit:** Only the author’s recap places the crossing after Senkovi’s death. The organism’s arrival supplies no itinerary for Baltiel’s crew.
- **`work.field` (clean):** `Development and transformation` — BingeBooks · Children of Ruin novel excerpt · Baltiel’s drone footage aboard the Aegean (<https://bingebooks.com/book/children-of-ruin>)

#### `children-of-memory` — *Children of Memory*
- **Research question:** How can Liff help Miranda escape a village that was never built?
- **Current opening:** In the opening sample Holt names Imir centuries before Enkidu reaches orbit. Tchaikovsky’s recap compresses that interval and finally retracts the settlement. The shuttle crashes and Liff’s simulated origin still rely on that recap.
- **Stated reading limit:** The closing account comes from the author’s recap. It gives Liff a role in Miranda’s escape without requiring a child born on the surface or an earlier biological original.
- **`work.field` (clean):** `Encounters and relationships` — BingeBooks · Children of Memory opening excerpt, first orbital survey and Gembel’s terrarium (<https://bingebooks.com/book/children-of-memory>)

#### `children-of-strife` — *Children of Strife*
- **Research question:** Why does Kott race to a door the reader has already seen open?
- **Current opening:** In §1.1 Domus announces a conference. Opening the soundproof door lets Kott hear Hartmand and Dorcheson already arguing. Only §1.3 reveals her earlier discovery at Pil’s displays. The synopsis leaves the missing crew’s fate open.
- **Stated reading limit:** The section order delays the discovery at the displays. The argument has no known starting time, and the separate search on Marduk leaves the missing crew’s fate open.
- **`work.field` (clean):** `Descent and its limits` — Orbit novel excerpt · Pantheon of Five §§1.2–1.3, soil model and mission hub (<https://www.hachettebookgroup.com/orbit-books/excerpt-children-of-strife-by-adrian-tchaikovsky/>)

#### `marduks-long-war` — *Marduk’s Long War*
- **Research question:** Why does Acceptance burn flowers in defiance while Dragon Hill gives the wilds its former Deputy?
- **Current opening:** Tchaikovsky posted this chapter separately after cutting it from Children of Strife. Flowers and fungi dislodge grave markers. Mourners cast plants onto Bartilow’s pyre. Giorg recalls Dragon Hill banning offerings before the Nights of Troubles.
- **Stated reading limit:** The towns give opposite meanings to their rites. Giorg’s memory of a ban supplies no date for its reversal, and this separately posted chapter stands outside the published novel.
- **`work.field` (clean):** `Encounters and relationships` — Adrian Tchaikovsky · deleted chapter · Generation 2, Jesper’s crop records (<https://adriantchaikovsky.com/marduk_long_war.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **4 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/tchaikovsky/children-of-time.json` | 14.8 KiB | JSON keys: id, title, summary, confidence, targets[4], baseline, books[5], sources[6], anchors[16], reading[2] |
| `research/tchaikovsky/children-of-time.md` | 8.0 KiB | Children of Time · Who inherits a world? · Reading order and source boundaries · Children of Time (2015) · novel · Children of Ruin (2019) · novel · Children of Memory (2022) · novel · Children of Strife (2026) · novel · Marduk’s Long War · deleted chapter · online companion · Reading the routes |
| `research/tchaikovsky/series-guide.json` | 8.9 KiB | JSON keys: id, title, summary, confidence, targets[12], sources[4], catalogue[12], titles, observations, asOf |
| `research/tchaikovsky/series-guide.md` | 5.0 KiB | Adrian Tchaikovsky / A reader’s guide to the series · From Myna to the Winter Runners · Which human account should survive? · Occupation and expertise · Short works that change a longer reading · Boundaries of the catalogue · Register |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Children%20of%20Time%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 6 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `children-of-time` | data/children-of-time/geography.json -> sources[5] | `supersummary.com` | `https://www.supersummary.com/children-of-strife/summary/` |
| Sheet `children-of-time` | data/children-of-time/book-04.json (“Children of Strife”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/children-of-strife/summary/` |
| Sheet `children-of-time-thresholds` | data/children-of-time-thresholds/book-04.json (“Children of Strife”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/children-of-strife/summary/` |
| Sheet `children-of-time-timeline` | data/children-of-time-timeline/geography.json -> sources[5] | `supersummary.com` | `https://www.supersummary.com/children-of-strife/summary/` |
| Sheet `children-of-time-timeline` | data/children-of-time-timeline/book-04.json (“Children of Strife”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/children-of-strife/summary/` |
| Plate `children-of-strife` | data/plates/tchaikovsky.json -> children-of-strife.sources[1] (1-based #2; cited by #4 (First Age · collapse: Beyond the ship), #5 (Second Age · ark: A recording inherited), #6 (Second Age · survey: The old ship found), #7 (Second Age · evacuation: The ark is lost), #8 (Third Age · awakening: The absent companions), #9 (Third Age · recovery: Two researchers together), #10 (Surface: The settlement), #11 (Contact: A borrowed sense), #12 (Aftermath: A choice of futures)) | `supersummary.com` | `https://www.supersummary.com/children-of-strife/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/children-of-time.json`, create `.scratch/children-of-time/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~61 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `children-of-time` | `stars` | `new` | **P0 (stub)** | `23,308 B` | `42,365 B` | `62,881 B` | `0.806` | 1 | 4 deficit(s): stops: 22 < 45; passages: 11 < 15; … |
| `children-of-time-thresholds` | `diagram:board` | `new` | **P2 (thin)** | `53,312 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: supersummary.com |
| `children-of-time-timeline` | `timeline:warp` | `new` | **P0 (stub)** | `29,902 B` | `53,907 B` | `68,539 B` | `1.000` | 1 | 2 deficit(s): dirBytes: 29902 < historical p25 53907; weak_citation: supersummary.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `children-of-time` — Who reaches the surface? (P0, `stars`)

- **Directory:** `data/children-of-time/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.806` | **Size Band:** `belowP10`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Four destinations and a separate pair of walks. The arcs show arrivals, including the Barrel’s failed descent. Sizes, colours, courses and positions are schematic. The Nodan organism crosses after radio silence. No trail leads to Liff’s village. The walks at lower right belong only to the deleted chapter, at a separate…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `23,308 B` | **`42,365 B`** (p50: `62,881 B`) | **+19,057 B needed** | **FAIL** |
| `routes` | `11` | `>= 10` | ok | PASS |
| `stops` | `22` | `>= 45` | **+23 needed** | **FAIL** |
| `passages` | `11` | `>= 15` | **+4 needed** | **FAIL** |
| `sources` | `7` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 22 < 45`
- `passages: 11 < 15`
- `dirBytes: 23308 < historical p25 42365`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 17 (15 major) · estimates: 0 · regions: 5 · titles: 14 · details: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Children of Time | 3 | 6 | 6 | 3 | Populated (verify full-arc & ending) |
| `book-02.json` | Children of Ruin | 2 | 4 | 4 | 3 | Populated (verify full-arc & ending) |
| `book-03.json` | Children of Memory | 2 | 4 | 4 | 2 | Populated (verify full-arc & ending) |
| `book-04.json` | Children of Strife | 2 | 4 | 4 | 2 | Populated (verify full-arc & ending) |
| `book-05.json` | Marduk’s Long War | 2 | 4 | 4 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `children-of-time` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `children-of-time`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/children-of-time.json`.
2. **Expand grounded stops (+23 minimum, from 22 to >=45)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+4 minimum, from 11 to >=15)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Meet hard historical `p25` byte floor (+19,057 B minimum, from 23,308 B to >=42,365 B; comfortable quality target ~46,602 B)**: achieve this **exclusively** through full-arc ship/character routes across ALL volumes with cited `route.visits`, curved transit `passages`, characterized planetary bodies/insets, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `children-of-time-timeline` — What we learn late (P0, `timeline:warp`)

- **Directory:** `data/children-of-time-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Read each column from left to right. Height shows earlier and later scenes within that account. Look for the drop from Miranda’s escape to the crash, then the turn back from Hartmand’s door. Across a double bar the curve resets for another account.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,902 B` | **`53,907 B`** (p50: `68,539 B`) | **+24,005 B needed** | **FAIL** |
| `events` | `35` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `6` | `>= 4` | ok | PASS |
| `routes / stops` | `5` routes / `35` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +0 / stops +5 | PASS (aim for both) |
| `sources` | `8` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 29902 < historical p25 53907`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 35, tracks: 5, links: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Children of Time | 1 | 7 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-02.json` | Children of Ruin | 1 | 7 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-03.json` | Children of Memory | 1 | 6 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `book-04.json` | Children of Strife | 1 | 7 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-05.json` | Marduk’s Long War | 1 | 8 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `children-of-time-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `children-of-time-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/children-of-time.json`.
2. **Expand timeline journeys & stops** (currently `5` routes / `35` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
3. **Meet hard historical `p25` byte floor (+24,005 B minimum, from 29,902 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 5 volume(s) currently lacking visit callouts** (“Children of Time”, “Children of Ruin”, “Children of Memory”, “Children of Strife”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `children-of-time-thresholds` — What gets through? (P2, `diagram:board`)

- **Directory:** `data/children-of-time-thresholds/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Two infections and a shared world
- **Current Sheet Note:** Follow the virus along the thick arrows. A plan for monkeys ends in an intervention on humans. Below, compare what survives silence, a crash and a closed door. The last pair of rites belongs only to the deleted chapter. The spider and the burning flower are emblems.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `53,312 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `134` | `>= 50` | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: supersummary.com`

**Current Content Inventory:** primitives: 134, mark types (5): shape, text, card, link, rule, sourced claims: 36.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Children of Time | 0 | 0 | 0 | 3 | **EMPTY — add journeys** |
| `book-02.json` | Children of Ruin | 0 | 0 | 0 | 3 | **EMPTY — add journeys** |
| `book-03.json` | Children of Memory | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |
| `book-04.json` | Children of Strife | 0 | 0 | 0 | 3 | **EMPTY — add journeys** |
| `book-05.json` | Marduk’s Long War | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `children-of-time-thresholds` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `children-of-time-thresholds`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/children-of-time.json`.
2. **Protect hard `p25` byte floor**: currently `53,312 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/children-of-time.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/children-of-time.json` **COMPLETELY REPLACES** the work's object in `data/plates/tchaikovsky.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `children-of-strife` (`data/plates/tchaikovsky.json`)
- **Current metrics:** 12 events, 2 sources, 6 places, 3 routes, 6 links.
- **Current `focus`:** Hartland, the ark Marduk and the world its passengers call Marduk share one disaster. In each era a different observer gains access through a channel somebody else controls.
- **Current `limit`:** The publisher excerpt establishes the threshold and display scenes. Later disclosures and the ending follow a secondary plot guide, grouped by age. The separately posted deleted chapter supplies no extra events here.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/children-of-strife/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/children-of-time patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/tchaikovsky.json`, `data/plates/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, and every existing file in `data/children-of-time/`, `data/children-of-time-thresholds/`, `data/children-of-time-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/children-of-time/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/children-of-time.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/children-of-time.js
   git diff --stat
   /usr/bin/node tools/generators/children-of-time.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/children-of-time.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/children-of-time.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: children-of-time (stars)
/usr/bin/python3 tools/preview.py --spec data/children-of-time/map.json --out .scratch/children-of-time/full
/usr/bin/python3 tools/preview.py --spec data/children-of-time/map.json --crop 0,0,700,480 --out .scratch/children-of-time/nw
/usr/bin/python3 tools/preview.py --spec data/children-of-time/map.json --crop 700,0,700,480 --out .scratch/children-of-time/ne
/usr/bin/python3 tools/preview.py --spec data/children-of-time/map.json --crop 0,480,700,480 --out .scratch/children-of-time/sw
/usr/bin/python3 tools/preview.py --spec data/children-of-time/map.json --crop 700,480,700,480 --out .scratch/children-of-time/se
/usr/bin/python3 tools/preview.py children-of-time --reader --out .scratch/children-of-time/reader
# Sheet: children-of-time-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/children-of-time-timeline/map.json --out .scratch/children-of-time-timeline/full
/usr/bin/python3 tools/preview.py --spec data/children-of-time-timeline/map.json --crop 0,0,700,480 --out .scratch/children-of-time-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/children-of-time-timeline/map.json --crop 700,0,700,480 --out .scratch/children-of-time-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/children-of-time-timeline/map.json --crop 0,480,700,480 --out .scratch/children-of-time-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/children-of-time-timeline/map.json --crop 700,480,700,480 --out .scratch/children-of-time-timeline/se
/usr/bin/python3 tools/preview.py children-of-time-timeline --reader --out .scratch/children-of-time-timeline/reader
# Sheet: children-of-time-thresholds (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/children-of-time-thresholds/map.json --out .scratch/children-of-time-thresholds/full
/usr/bin/python3 tools/preview.py --spec data/children-of-time-thresholds/map.json --crop 0,0,700,480 --out .scratch/children-of-time-thresholds/nw
/usr/bin/python3 tools/preview.py --spec data/children-of-time-thresholds/map.json --crop 700,0,700,480 --out .scratch/children-of-time-thresholds/ne
/usr/bin/python3 tools/preview.py --spec data/children-of-time-thresholds/map.json --crop 0,480,700,480 --out .scratch/children-of-time-thresholds/sw
/usr/bin/python3 tools/preview.py --spec data/children-of-time-thresholds/map.json --crop 700,480,700,480 --out .scratch/children-of-time-thresholds/se
/usr/bin/python3 tools/preview.py children-of-time-thresholds --reader --out .scratch/children-of-time-thresholds/reader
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
}' children-of-time children-of-time-thresholds children-of-time-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/children-of-time/map.json
/usr/bin/node tools/check.js --spec data/children-of-time-thresholds/map.json
/usr/bin/node tools/check.js --spec data/children-of-time-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/children-of-time/map.json --json
/usr/bin/node tools/review.js --spec data/children-of-time-thresholds/map.json --json
/usr/bin/node tools/review.js --spec data/children-of-time-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/children-of-time.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/children-of-time.js && git diff --stat

# 8. Validate patches/children-of-time.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/children-of-time.json","utf8"));
if(p.group!=="children-of-time")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/children-of-time.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/tchaikovsky.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `children-of-time` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `children-of-time-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `children-of-time-thresholds` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `children-of-strife`:** Complete replacement plate submitted in `patches/children-of-time.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Generator `tools/generators/children-of-time.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/children-of-time/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/children-of-time.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/children-of-time.json` (NEVER `tools/kit/write.js` or shared register files).
