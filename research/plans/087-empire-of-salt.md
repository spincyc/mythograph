# Plan 087: Empire of Salt (`empire-of-salt`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `087 / 146` |
| **Source Group** | `empire-of-salt` (Empire of Salt) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.933`) |
| **Subject / Category** | `kingdoms` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/kingdoms.json`) |
| **Blocked Citations to Eradicate** | **11 file occurrence(s)** across 7 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/empire-of-salt.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kingdoms.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/empire-of-salt.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/empire-of-salt/` | **P1 (thin)** | `book-1-darien.json` (12.1 KiB), `book-2-shiang.json` (15.0 KiB), `book-3-the-sword-saint.json` (21.9 KiB), `geography.json` (2.1 KiB), `land.json` (119.0 KiB), `map.json` (0.4 KiB), `passages.json` (7.4 KiB), `places.json` (7.2 KiB) | `189,590 B` |
| `data/empire-of-salt-darien/` | **P2 (thin)** | `book-1-darien.json` (7.0 KiB), `book-2-shiang.json` (6.0 KiB), `book-3-the-sword-saint.json` (8.2 KiB), `geography.json` (1.9 KiB), `land.json` (59.9 KiB), `map.json` (0.4 KiB), `passages.json` (9.0 KiB), `places.json` (7.5 KiB) | `102,470 B` |
| `data/empire-of-salt-timeline/` | **P1 (thin)** | `geography.json` (37.4 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-darien.json` (2.9 KiB), `vol-02-shiang.json` (1.5 KiB), `vol-03-the-sword-saint.json` (2.6 KiB) | `46,313 B` |
| `data/empire-of-salt-board/` | **P2 (thin)** | `geography.json` (29.7 KiB), `map.json` (0.7 KiB) | `31,137 B` |

- **Group Focused Test(s):** `tests/empire-of-salt.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/empire-of-salt.json` (write `{"group":"empire-of-salt"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kingdoms.json`, `data/works/kingdoms.json`, `docs/readings/kingdoms.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/empire-of-salt.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`empire-of-salt`** (`land`): preserve sheet ID `empire-of-salt`, book title(s) [“Darien”, “Shiang”, “The Sword Saint”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`empire-of-salt-darien`** (`land`): preserve sheet ID `empire-of-salt-darien`, book title(s) [“Darien”, “Shiang”, “The Sword Saint”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`empire-of-salt-timeline`** (`timeline:braid`): preserve sheet ID `empire-of-salt-timeline`, book title(s) [“Darien”, “Shiang”, “The Sword Saint”], and every valid existing ID (29 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`empire-of-salt-board`** (`diagram:faction-board`): preserve sheet ID `empire-of-salt-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `kingdoms`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `darien` | Darien | C. F. Iggulden | Empire of Salt | `direct` | `empire-of-salt` / Darien | 13 / 13 | clean |
| 2 | `shiang` | Shiang | C. F. Iggulden | Empire of Salt | `direct` | `empire-of-salt` / Shiang | 9 / 9 | clean |
| 3 | `the-sword-saint` | The Sword Saint | C. F. Iggulden | Empire of Salt | `direct` | `empire-of-salt` / The Sword Saint | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `darien` — *Darien*
- **`work.field` (clean):** `Encounters and relationships` — Darien · Gustavo Mesquita’s Portuguese translation, chapter 1, Risco, read via Scribd · publisher listing linked (<https://www.record.com.br/products/darien/>)

#### `shiang` — *Shiang*
- **`work.field` (clean):** `Another question` — Pages And Tea · Shiang review, My Thoughts on the return from the grey land (<https://pagesandteablog.wordpress.com/2019/09/13/book-review-shiang-empire-of-salt-2-by-c-f-iggulden/>)

#### `the-sword-saint` — *The Sword Saint*
- **`work.field` (clean):** `Another question` — Pages And Tea · review of The Sword Saint, the company on the road (<https://pagesandteablog.wordpress.com/2019/09/23/book-review-the-sword-saint-empire-of-salt-3-by-c-f-iggulden/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **32 linked research file(s)**:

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
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-office.json` | 40.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[7], citations[7], plates[4] |
| `research/diagrams-v2/plates-office.md` | 9.8 KiB | Who keeps the record, and who inherits the office? · Elderlings · A memory with several possible authors · Black Company · A gap in the Annals · Green Bone · The offices of No Peak · Empire of Salt · Two kinds of estimate in Darien · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |

**Additional linked research files (14, grouped by directory):**
- `research/improvements/`: `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Darien%20C.%20F.%20Iggulden` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 11 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `empire-of-salt` | data/empire-of-salt/geography.json -> sources[7] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/38470191-shiang` |
| Sheet `empire-of-salt` | data/empire-of-salt/book-1-darien.json (“Darien”) -> sources[9] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/33245839-darien` |
| Sheet `empire-of-salt` | data/empire-of-salt/book-2-shiang.json (“Shiang”) -> sources[3] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/38470191-shiang` |
| Sheet `empire-of-salt` | data/empire-of-salt/book-3-the-sword-saint.json (“The Sword Saint”) -> sources[4] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/44293428-the-sword-saint` |
| Sheet `empire-of-salt-darien` | data/empire-of-salt-darien/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Conn_Iggulden` |
| Sheet `empire-of-salt-darien` | data/empire-of-salt-darien/geography.json -> sources[6] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/33245839-darien` |
| Sheet `empire-of-salt-darien` | data/empire-of-salt-darien/book-1-darien.json (“Darien”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Conn_Iggulden` |
| Sheet `empire-of-salt-darien` | data/empire-of-salt-darien/book-2-shiang.json (“Shiang”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Conn_Iggulden` |
| Sheet `empire-of-salt-darien` | data/empire-of-salt-darien/book-3-the-sword-saint.json (“The Sword Saint”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Conn_Iggulden` |
| Sheet `empire-of-salt-timeline` | data/empire-of-salt-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Conn_Iggulden` |
| Sheet `empire-of-salt-board` | data/empire-of-salt-board/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Conn_Iggulden` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/empire-of-salt.json`, create `.scratch/empire-of-salt/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~38 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `empire-of-salt` | `land` (survey) | `orig` | **P1 (thin)** | `189,590 B` | `74,602 B` | `135,825 B` | `0.933` | 3 | 2 deficit(s): passages: 22 < 30; weak_citation: goodreads.com/book/show/ |
| `empire-of-salt-darien` | `land` (survey) | `orig` | **P2 (thin)** | `102,470 B` | `74,602 B` | `135,825 B` | `1.000` | 2 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: goodreads.com/book/show/ |
| `empire-of-salt-timeline` | `timeline:braid` | `orig` | **P1 (thin)** | `46,313 B` | `53,907 B` | `68,539 B` | `1.000` | 1 | 2 deficit(s): dirBytes: 46313 < historical p25 53907; weak_citation: en.wikipedia.org |
| `empire-of-salt-board` | `diagram:faction-board` | `orig` | **P2 (thin)** | `31,137 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `empire-of-salt` — The Empire of Salt (P1, `land`, survey)

- **Directory:** `data/empire-of-salt/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.933` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Darien and the country round it are on the left, with north at the top. Shiang is on the right. The panel between them is the road, drawn in strips like John Ogilby’s road maps of 1675 and read from the bottom strip to the top. Nothing is to scale, and the order of the marks on the road is a guess. The novels have no m…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `189,590 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `32` | `>= 8` | ok | PASS |
| `stops` | `99` | `>= 60` | ok | PASS |
| `passages` | `22` | `>= 30` | **+8 needed** | **FAIL** |
| `sources` | `10` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `passages: 22 < 30`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** places/settlements: 18 (4 major) · estimates: 1 · regions: 5 · titles: 18 · details: 8 · rivers: 1, hills: 10, ridges: 1.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-1-darien.json` | Darien | 8 | 22 | 21 | 11 | Populated (verify full-arc & ending) |
| `book-2-shiang.json` | Shiang | 11 | 30 | 30 | 7 | Populated (verify full-arc & ending) |
| `book-3-the-sword-saint.json` | The Sword Saint | 13 | 47 | 47 | 9 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `empire-of-salt` (10 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 2 of 8 in “Darien”: Tellius, Arthur Quick ; 1 of 11 in “Shiang”: Tellius ; 1 of 13 in “The Sword Saint”: Arthur Quick
- **LOOK: Source never cited** (`3`): 2 entries in the sources of “Darien”: 2 https://web.archive.org/web/20220817083716/https://www.penguin.co.uk/a, 6 https://openlibrary.org/is ; 1 entry in the sources of “Shiang”: 6 https://samples.overdrive.com/?crid=fc682edb-911a-4b3a-a867-c81f43249c ; 1 entry in the sources of “The Sword Saint”: 6 https://openlibrary.org/isbn/9780718186814
- **LOOK: Long note** (`2`): the sheet’s note is 224 words ; the note of “The pit under the hill” in “The Sword Saint” is 53 words
- **LOOK: Long caption** (`1`): “a dozen fiefdoms and cities, made one in a few years” is 11 words
- **LOOK: Straight quotes** (`1`): 8 texts: “Justan's Legion Camp”, “Father Cormac's Temple”, “Xi-Hue's Camp” and 5 more

**Visual Quality & Composition Standard for `empire-of-salt` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `empire-of-salt`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/empire-of-salt.json`.
2. **Author routed `passages` (+8 minimum, from 22 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Protect hard `p25` byte floor**: currently `189,590 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Clean up existing `tools/review.js` findings (10 total: Journey with one stop, Source never cited, Long note, Long caption, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `empire-of-salt-timeline` — Empire of Salt · Timeline (P1, `timeline:braid`)

- **Directory:** `data/empire-of-salt-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** The opening bands show the existing government and Tellius’s exile. Penguin places the fall of the old order between sunset and dawn, after three separate journeys have drawn together.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `46,313 B` | **`53,907 B`** (p50: `68,539 B`) | **+7,594 B needed** | **FAIL** |
| `events` | `29` | `>= 28` | ok | PASS |
| `strands` | `5` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `13` routes / `61` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `17` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 46313 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 29, strands: 5, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-darien.json` | Darien | 5 | 25 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-shiang.json` | Shiang | 3 | 14 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-03-the-sword-saint.json` | The Sword Saint | 5 | 22 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `empire-of-salt-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 4 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Conn_Iggulden, 1 https://www.fantasticfiction.com/i/c-f-iggulden/empire-of-s
- **LOOK: Long caption** (`1`): “The sword saint & siege of River Gate (book 3)” is 9 words

**Visual Quality & Composition Standard for `empire-of-salt-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `empire-of-salt-timeline`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/empire-of-salt.json`.
2. **Meet hard historical `p25` byte floor (+7,594 B minimum, from 46,313 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Darien”, “Shiang”, “The Sword Saint”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `empire-of-salt-board` — Empire of Salt · The Twelve Families & Darien Conspiracies (P2, `diagram:faction-board`)

- **Directory:** `data/empire-of-salt-board/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:faction-board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `monte-cristo-board` (49,764 B), `sun-eater-board` (33,270 B)
- **Current Subtitle:** The Twelve Families defend Darien
- **Current Sheet Note:** Each of the Twelve Families guards its own relics. On Reapers’ Eve, Justan holds Elias’s daughters hostage to force him into the palace plot. Deeds kills the king, and Lady Sallet offers the crown to Arthur, secretly a golem. Four masters from Shiang come looking for Arthur’s protector, Tellius. When Gabriel and the ot…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `31,137 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `31,137 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:faction-board` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `edgeTypes` | Support | `5` | `>= 1` | PASS | Typed relationship taxonomy (alliance, betrayal, custody, patronage, rivalry) (minimum 1). |
| `hub.facets` | Support | `5` | `>= 1` | PASS | Central focal facets of the polymorphic hub or contested institution (minimum 1). |
| `zones` | Support | `4` | `>= 1` | PASS | Spatial arenas/territories grouping factions on the evidence board (minimum 1). |
| `edges` | **Core** | `14` | `>= 4` | PASS | CORE (>=4): Verified directional/typed edges linking factions or actors with chapter locators. |
| `ledgers` | Support | `3` | `>= 1` | PASS | Side evidence panels listing disputed claims, transfers, or faction states (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 5/5.

**Current `tools/review.js` Findings on `empire-of-salt-board` (3 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`1`): “Darien Hub · Rule of the Twelve & Five Crises” is 8 words
- **LOOK: Jargon** (`2`): “ledger” in 3 places: the numeral of “FROM REAPERS’ EVE TO RIVER GATE TRUCE”, the numeral of “TWO KINDS OF ESTIMATE IN DARIEN (I.1–I.2)”, th ; “vector” in 5 places: the group of “Family Pact / Throne”, the group of “Assassination / Plot”, the group of “Hostage / Force” and 2 more

**Visual Quality & Composition Standard for `empire-of-salt-board` (`diagram:faction-board`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `empire-of-salt-board`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/empire-of-salt.json`.
2. **Protect hard `p25` byte floor**: currently `31,137 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (3 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `empire-of-salt-darien` — City of Darien (P2, `land`, survey)

- **Directory:** `data/empire-of-salt-darien/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Schematic urban survey of the inland walled hilltop river-city of Darien (‘a bonfire on the hill’, ~250,000 inhabitants) across C. F. Iggulden’s Empire of Salt trilogy (Darien 2017, Shiang 2018, The Sword Saint 2019). No official printed map or fandom wiki accompanies the novels; the concentric fortifications, hilltop …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `102,470 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `36` | `>= 8` | ok | PASS |
| `stops` | `216` | `>= 60` | ok | PASS |
| `passages` | `44` | `>= 30` | ok | PASS |
| `sources` | `7` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** places/settlements: 24 (16 major) · estimates: 0 · regions: 6 · titles: 10 · details: 12 · rivers: 2, hills: 6, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-1-darien.json` | Darien | 12 | 71 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `book-2-shiang.json` | Shiang | 11 | 66 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `book-3-the-sword-saint.json` | The Sword Saint | 13 | 79 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `empire-of-salt-darien` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 13 in “The Sword Saint”: Arthur Quick
- **LOOK: Place no journey visits** (`1`): 4 places: “House Canis”, “House Bracken”, “House Aeris”, “House Generes”
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “The Sword Saint”: 2 https://en.wikipedia.org/wiki/Conn_Iggulden
- **LOOK: Long note** (`1`): the note of “King Jean Brieland” in “The Sword Saint” is 47 words
- **LOOK: Straight quotes** (`1`): 3 texts: “Tellius's Workshop”, “Justan's Legion Camp”, “Basker's Taproom”

**Visual Quality & Composition Standard for `empire-of-salt-darien` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `empire-of-salt-darien`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/empire-of-salt.json`.
2. **Protect hard `p25` byte floor**: currently `102,470 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Darien”, “Shiang”, “The Sword Saint”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/empire-of-salt patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kingdoms.json`, `data/plates/kingdoms.json`, `docs/readings/kingdoms.md`, and every existing file in `data/empire-of-salt/`, `data/empire-of-salt-darien/`, `data/empire-of-salt-timeline/`, `data/empire-of-salt-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/empire-of-salt/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/empire-of-salt/`, `data/empire-of-salt-timeline/`, `data/empire-of-salt-board/`, `data/empire-of-salt-darien/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/empire-of-salt.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/empire-of-salt.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: empire-of-salt (land)
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt/map.json --out .scratch/empire-of-salt/full
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt/map.json --crop 0,0,700,480 --out .scratch/empire-of-salt/nw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt/map.json --crop 700,0,700,480 --out .scratch/empire-of-salt/ne
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt/map.json --crop 0,480,700,480 --out .scratch/empire-of-salt/sw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt/map.json --crop 700,480,700,480 --out .scratch/empire-of-salt/se
/usr/bin/python3 tools/preview.py empire-of-salt --reader --out .scratch/empire-of-salt/reader
# Sheet: empire-of-salt-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-timeline/map.json --out .scratch/empire-of-salt-timeline/full
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-timeline/map.json --crop 0,0,700,480 --out .scratch/empire-of-salt-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-timeline/map.json --crop 700,0,700,480 --out .scratch/empire-of-salt-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-timeline/map.json --crop 0,480,700,480 --out .scratch/empire-of-salt-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-timeline/map.json --crop 700,480,700,480 --out .scratch/empire-of-salt-timeline/se
/usr/bin/python3 tools/preview.py empire-of-salt-timeline --reader --out .scratch/empire-of-salt-timeline/reader
# Sheet: empire-of-salt-board (diagram:faction-board)
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-board/map.json --out .scratch/empire-of-salt-board/full
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-board/map.json --crop 0,0,700,480 --out .scratch/empire-of-salt-board/nw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-board/map.json --crop 700,0,700,480 --out .scratch/empire-of-salt-board/ne
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-board/map.json --crop 0,480,700,480 --out .scratch/empire-of-salt-board/sw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-board/map.json --crop 700,480,700,480 --out .scratch/empire-of-salt-board/se
/usr/bin/python3 tools/preview.py empire-of-salt-board --reader --out .scratch/empire-of-salt-board/reader
# Sheet: empire-of-salt-darien (land)
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-darien/map.json --out .scratch/empire-of-salt-darien/full
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-darien/map.json --crop 0,0,700,480 --out .scratch/empire-of-salt-darien/nw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-darien/map.json --crop 700,0,700,480 --out .scratch/empire-of-salt-darien/ne
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-darien/map.json --crop 0,480,700,480 --out .scratch/empire-of-salt-darien/sw
/usr/bin/python3 tools/preview.py --spec data/empire-of-salt-darien/map.json --crop 700,480,700,480 --out .scratch/empire-of-salt-darien/se
/usr/bin/python3 tools/preview.py empire-of-salt-darien --reader --out .scratch/empire-of-salt-darien/reader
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
}' empire-of-salt empire-of-salt-darien empire-of-salt-timeline empire-of-salt-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/empire-of-salt/map.json
/usr/bin/node tools/check.js --spec data/empire-of-salt-darien/map.json
/usr/bin/node tools/check.js --spec data/empire-of-salt-timeline/map.json
/usr/bin/node tools/check.js --spec data/empire-of-salt-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/empire-of-salt/map.json --json
/usr/bin/node tools/review.js --spec data/empire-of-salt-darien/map.json --json
/usr/bin/node tools/review.js --spec data/empire-of-salt-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/empire-of-salt-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/empire-of-salt.test.js

# 8. Validate patches/empire-of-salt.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/empire-of-salt.json","utf8"));
if(p.group!=="empire-of-salt")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/empire-of-salt.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kingdoms.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `empire-of-salt` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `empire-of-salt-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `empire-of-salt-board` (`diagram:faction-board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `empire-of-salt-darien` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/empire-of-salt/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/empire-of-salt.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/empire-of-salt.json` (NEVER `tools/kit/write.js` or shared register files).
