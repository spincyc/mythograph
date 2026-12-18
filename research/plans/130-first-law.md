# Plan 130: The First Law (`first-law`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `130 / 146` |
| **Source Group** | `first-law` (The First Law) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `kingdoms` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **10** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**4 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **8 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/kingdoms.json`) |
| **Blocked Citations to Eradicate** | **39 file occurrence(s)** across 17 unique sheet URL(s), 8 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/first-law.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/kingdoms.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/first-law.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/first-law/` | **P2 (thin)** | `book-01.json` (10.3 KiB), `book-02.json` (11.2 KiB), `book-03.json` (11.1 KiB), `book-04.json` (6.3 KiB), `book-05.json` (7.6 KiB), `book-06.json` (5.9 KiB), `book-07.json` (6.3 KiB), `book-08.json` (10.8 KiB), `book-09.json` (12.0 KiB), `book-10.json` (9.1 KiB), `geography.json` (1.9 KiB), `land.json` (66.4 KiB), `map.json` (0.6 KiB), `passages.json` (9.8 KiB), `places.json` (19.3 KiB) | `193,021 B` |
| `data/first-law-theaters/` | PASS (protect) | `book-01.json` (41.9 KiB), `book-02.json` (30.7 KiB), `book-03.json` (46.8 KiB), `book-04.json` (4.4 KiB), `book-05.json` (3.7 KiB), `geography.json` (218.7 KiB), `map.json` (0.5 KiB), `passages.json` (23.0 KiB), `places.json` (11.3 KiB) | `390,024 B` |
| `data/first-law-genealogy/` | **P2 (thin)** | `geography.json` (46.1 KiB), `lineages.json` (5.2 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB) | `53,262 B` |
| `data/first-law-timeline/` | **P2 (thin)** | `geography.json` (68.9 KiB), `map.json` (0.7 KiB), `places.json` (0.5 KiB), `vol-01-the-blade-itself.json` (1.8 KiB), `vol-02-before-they-are-hanged.json` (0.8 KiB), `vol-03-last-argument-of-kings.json` (2.3 KiB), `vol-04-best-served-cold.json` (1.3 KiB), `vol-05-the-heroes.json` (0.7 KiB), `vol-06-red-country.json` (1.3 KiB), `vol-07-sharp-ends.json` (2.2 KiB), `vol-08-a-little-hatred.json` (1.8 KiB), `vol-09-the-trouble-with-peace.json` (1.5 KiB), `vol-10-the-wisdom-of-crowds.json` (2.1 KiB) | `87,827 B` |
| `data/first-law-board/` | **P2 (thin)** | `geography.json` (38.8 KiB), `map.json` (0.9 KiB) | `40,607 B` |

- **Group Focused Test(s):** `tests/first-law.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/first-law.json` (write `{"group":"first-law"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/kingdoms.json`, `data/works/kingdoms.json`, `docs/readings/kingdoms.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/first-law.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`first-law`** (`land`): preserve sheet ID `first-law`, book title(s) [“The Blade Itself”, “Before They Are Hanged”, “Last Argument of Kings”, “Best Served Cold”, “The Heroes”, “Red Country”, “Sharp Ends”, “A Little Hatred”, “The Trouble with Peace”, “The Wisdom of Crowds”], and every valid existing ID (70 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`first-law-theaters`** (`elevation`): preserve sheet ID `first-law-theaters`, book title(s) [“Best Served Cold”, “The Heroes”, “Red Country”, “Sharp Ends”, “The Trouble with Peace”], and every valid existing ID (52 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`first-law-genealogy`** (`genealogy`): preserve sheet ID `first-law-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (36 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`first-law-timeline`** (`timeline:braid`): preserve sheet ID `first-law-timeline`, book title(s) [“The Blade Itself”, “Before They Are Hanged”, “Last Argument of Kings”, “Best Served Cold”, “The Heroes”, “Red Country”, “Sharp Ends”, “A Little Hatred”, “The Trouble with Peace”, “The Wisdom of Crowds”], and every valid existing ID (48 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`first-law-board`** (`diagram:faction-board`): preserve sheet ID `first-law-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **10 work(s)** in subject `kingdoms`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-blade-itself` | The Blade Itself | Joe Abercrombie | The First Law Trilogy | `direct` | `first-law` / The Blade Itself | 8 / 8 | clean |
| 2 | `before-they-are-hanged` | Before They Are Hanged | Joe Abercrombie | The First Law Trilogy | `direct` | `first-law` / Before They Are Hanged | 8 / 8 | clean |
| 3 | `last-argument-of-kings` | Last Argument of Kings | Joe Abercrombie | The First Law Trilogy | `direct` | `first-law` / Last Argument of Kings | 8 / 8 | clean |
| 4 | `best-served-cold` | Best Served Cold | Joe Abercrombie | The Great Leveller | `direct` | `first-law-theaters` / Best Served Cold | 10 / 10 | clean |
| 5 | `the-heroes` | The Heroes | Joe Abercrombie | The Great Leveller | `direct` | `first-law` / The Heroes | 7 / 7 | clean |
| 6 | `red-country` | Red Country | Joe Abercrombie | The Great Leveller | `direct` | `first-law-theaters` / Red Country | 8 / 8 | clean |
| 7 | `sharp-ends` | Sharp Ends | Joe Abercrombie | The First Law · Short story collection | `direct` | `first-law` / Sharp Ends | 17 / 17 | clean |
| 8 | `a-little-hatred` | A Little Hatred | Joe Abercrombie | The Age of Madness | `direct` | `first-law` / A Little Hatred | 11 / 11 | clean |
| 9 | `the-trouble-with-peace` | The Trouble with Peace | Joe Abercrombie | The Age of Madness | `direct` | `first-law` / The Trouble with Peace | 8 / 8 | clean |
| 10 | `the-wisdom-of-crowds` | The Wisdom of Crowds | Joe Abercrombie | The Age of Madness | `direct` | `first-law` / The Wisdom of Crowds | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-blade-itself` — *The Blade Itself*
- **`work.field` (clean):** `Habitats and boundaries` — Joe Abercrombie · The Blade Itself, author’s sample chapters · No Choice at All (<https://joeabercrombie.com/extracts/TheBladeItself-SampleChapters-JoeAbercrombie.pdf#page=22>)

#### `before-they-are-hanged` — *Before They Are Hanged*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · “Questions” excerpt, Dagoska landing and ascent to the Citadel (<https://joeabercrombie.com/books/before-they-are-hanged/>)

#### `last-argument-of-kings` — *Last Argument of Kings*
- **`work.field` (clean):** `Another question` — Joe Abercrombie · Being Chief, Uffrith excerpt (<https://joeabercrombie.com/books/last-argument-of-kings/>)

#### `best-served-cold` — *Best Served Cold*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · Best Served Cold · author’s excerpt, Benna Murcatto Saves A Life (<https://joeabercrombie.com/books/best-served-cold/>)

#### `the-heroes` — *The Heroes*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · The Heroes · “Casualties” author excerpt, Lasmark and Lightsleep (<https://joeabercrombie.com/books/the-heroes/>)

#### `red-country` — *Red Country*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · Red Country sample, Some Kind of Coward, PDF pp. 12–14 (<https://joeabercrombie.com/extracts/RedCountry-SampleChapters-JoeAbercrombie.pdf#page=12>)

#### `sharp-ends` — *Sharp Ends*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · Sharp Ends · Two’s Company, opening bridge scene, author’s excerpt (<https://joeabercrombie.com/books/sharp-ends/>)

#### `a-little-hatred` — *A Little Hatred*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · A Little Hatred recap, the Broads’ flight to Valbeck (<https://joeabercrombie.com/previously-in-the-age-of-madness/>)

#### `the-trouble-with-peace` — *The Trouble with Peace*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · “With the Wind” opening excerpt (<https://joeabercrombie.com/books/the-trouble-with-peace/>)

#### `the-wisdom-of-crowds` — *The Wisdom of Crowds*
- **`work.field` (clean):** `Encounters and relationships` — Joe Abercrombie · Like a King, opening chapter excerpt (<https://joeabercrombie.com/books/the-wisdom-of-crowds/>)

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
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-other-fantasy.json` | 15.9 KiB | JSON keys: title, targets[8], summary, confidence, scope, evidenceKey{4}, sources[12], citations[12], claims[14], readingComparisons[6] |
| `research/chronology/order-other-fantasy.md` | 10.0 KiB | Six tests for dates, memory and office · Highest-value changes · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v3/lineages/first-law-genealogy.json` | 72.6 KiB | JSON keys: id, title, summary, baseline, confidence, targets[4], citations[12], witnesses{94}, nodes[74], edges[78] |
| `research/companions-v3/lineages/first-law-genealogy.md` | 3.7 KiB | The First Law / Who inherits the North? · Reading the graph · Witness limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |
| `research/genealogy/ranks.json` | 39.1 KiB | JSON keys: title, targets[18], confidence, summary, evidence, snapshot, method[4], sheets{18}, controls[3] |
| `research/genealogy/ranks.md` | 3.7 KiB | Generation rulers for eighteen pedigrees · Run the solver twice |

**Additional linked research files (24, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`, `interpretive-evidence.json`, `interpretive-evidence.md`, `scale-breaks.json`, `scale-breaks.md`
- `research/scenes-v2/`: `first-law.json`, `first-law.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `kingdoms-oracles.json`, `kingdoms-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Blade%20Itself%20Joe%20Abercrombie` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 39 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `first-law` | data/first-law/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_First_Law` |
| Sheet `first-law` | data/first-law/book-02.json (“Before They Are Hanged”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/before-they-are-hanged/summary/` |
| Sheet `first-law` | data/first-law/book-03.json (“Last Argument of Kings”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/last-argument-of-kings/summary/` |
| Sheet `first-law` | data/first-law/book-04.json (“Best Served Cold”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/best-served-cold/summary/` |
| Sheet `first-law` | data/first-law/book-06.json (“Red Country”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/red-country/summary/` |
| Sheet `first-law` | data/first-law/book-09.json (“The Trouble with Peace”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |
| Sheet `first-law` | data/first-law/book-10.json (“The Wisdom of Crowds”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |
| Sheet `first-law-genealogy` | data/first-law-genealogy/geography.json -> sources[21] | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |
| Sheet `first-law-genealogy` | data/first-law-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[13] | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[15] | `supersummary.com` | `https://www.supersummary.com/last-argument-of-kings/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[16] | `supersummary.com` | `https://www.supersummary.com/sharp-ends/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/the-blade-itself/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[18] | `supersummary.com` | `https://www.supersummary.com/before-they-are-hanged/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[19] | `supersummary.com` | `https://www.supersummary.com/best-served-cold/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[20] | `supersummary.com` | `https://www.supersummary.com/the-heroes/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[24] | `supersummary.com` | `https://www.supersummary.com/red-country/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/geography.json -> sources[25] | `supersummary.com` | `https://www.supersummary.com/a-little-hatred/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-01-the-blade-itself.json (“The Blade Itself”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/last-argument-of-kings/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-01-the-blade-itself.json (“The Blade Itself”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-blade-itself/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-02-before-they-are-hanged.json (“Before They Are Hanged”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/before-they-are-hanged/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-03-last-argument-of-kings.json (“Last Argument of Kings”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/last-argument-of-kings/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-04-best-served-cold.json (“Best Served Cold”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/best-served-cold/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-04-best-served-cold.json (“Best Served Cold”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/sharp-ends/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-05-the-heroes.json (“The Heroes”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/the-heroes/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-06-red-country.json (“Red Country”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/red-country/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-07-sharp-ends.json (“Sharp Ends”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/sharp-ends/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-07-sharp-ends.json (“Sharp Ends”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/best-served-cold/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-08-a-little-hatred.json (“A Little Hatred”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/a-little-hatred/summary/` |
| Sheet `first-law-timeline` | data/first-law-timeline/vol-10-the-wisdom-of-crowds.json (“The Wisdom of Crowds”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |
| Sheet `first-law-board` | data/first-law-board/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_First_Law` |
| Plate `before-they-are-hanged` | data/plates/kingdoms.json -> before-they-are-hanged.sources[1] (1-based #2; cited by #7 (Siege financing: A conditional offer)) | `supersummary.com` | `https://www.supersummary.com/before-they-are-hanged/summary/` |
| Plate `best-served-cold` | data/plates/kingdoms.json -> best-served-cold.sources[1] (1-based #2; cited by #5 (Cardotti’s: Fire), #6 (Visserine: Another cost), #7 (Near Puranti: Loss of Day), #8 (Return to the fortress: Orso’s reckoning)) | `supersummary.com` | `https://www.supersummary.com/best-served-cold/summary/` |
| Plate `last-argument-of-kings` | data/plates/kingdoms.json -> last-argument-of-kings.sources[4] (1-based #5; cited by #8 (After the siege: A new superior)) | `supersummary.com` | `https://www.supersummary.com/last-argument-of-kings/summary/` |
| Plate `red-country` | data/plates/kingdoms.json -> red-country.sources[1] (1-based #2; cited by #4 (The return from town: A broken household), #5 (The westward journey: A new base), #6 (Dragon People: A transaction)) | `supersummary.com` | `https://www.supersummary.com/red-country/summary/` |
| Plate `sharp-ends` | data/plates/kingdoms.json -> sharp-ends.sources[1] (1-based #2; cited by #2 (2 · Autumn 573: Small Kindnesses), #3 (3 · Autumn 574: The Fool Jobs), #6 (Hell · choice: Kahdia’s offer), #9 (7 · Spring 580: Wrong Place, Wrong Time), #11 (8 · Summer 584: Some Desperado), #15 (12 · Spring 592: Tough Times All Over), #16 (13 · Summer 570 in the contents: Made a Monster)) | `supersummary.com` | `https://www.supersummary.com/sharp-ends/summary/` |
| Plate `the-blade-itself` | data/plates/kingdoms.json -> the-blade-itself.sources[2] (1-based #3; cited by #7 (Contest final: An unseen intervention), #8 (House of the Maker: A second test)) | `supersummary.com` | `https://www.supersummary.com/the-blade-itself/summary/` |
| Plate `the-heroes` | data/plates/kingdoms.json -> the-heroes.sources[1] (1-based #2; cited by #6 (Challenge: Dow’s fall), #7 (Settlement: A divided victory)) | `supersummary.com` | `https://www.supersummary.com/the-heroes/summary/` |
| Plate `the-wisdom-of-crowds` | data/plates/kingdoms.json -> the-wisdom-of-crowds.sources[2] (1-based #3; cited by #5 (Surrender: Change of power), #10 (After the coup: A father’s explanation)) | `supersummary.com` | `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/first-law.json`, create `.scratch/first-law/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~82 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**4 failing**, **1 passing to protect**) + **8 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `first-law` | `land` | `orig` | **P2 (thin)** | `193,021 B` | `74,602 B` | `135,825 B` | `1.000` | 6 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `first-law-theaters` | `elevation` | `orig` | PASS | `390,024 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | Protect from regression |
| `first-law-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `53,262 B` | `40,861 B` | `55,608 B` | `1.000` | 1 | 1 deficit(s): weak_citation: supersummary.com |
| `first-law-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `87,827 B` | `53,907 B` | `68,539 B` | `1.000` | 9 | 1 deficit(s): weak_citation: supersummary.com |
| `first-law-board` | `diagram:faction-board` | `orig` | **P2 (thin)** | `40,607 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `first-law` — The Circle of the World (P2, `land`)

- **Directory:** `data/first-law/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** World atlas of Joe Abercrombie’s The First Law universe spanning all ten books across The First Law Trilogy, The Great Leveller standalones (including Sharp Ends), and The Age of Madness (575–606 AU). Traces Midderland, Angland, The North, Styria, Kanta and the Gurkish Empire, Starikland, the Near and Far Country, the …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `193,021 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `218` | `>= 8` | ok | PASS |
| `stops` | `768` | `>= 40` | ok | PASS |
| `passages` | `44` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `36` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `10` (25 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 70 (24 major) · estimates: 0 · regions: 11 · titles: 26 · details: 20 · rivers: 14, hills: 11, ridges: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Blade Itself | 27 | 77 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-02.json` | Before They Are Hanged | 27 | 112 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `book-03.json` | Last Argument of Kings | 28 | 80 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `book-04.json` | Best Served Cold | 12 | 70 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `book-05.json` | The Heroes | 18 | 77 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-06.json` | Red Country | 12 | 61 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `book-07.json` | Sharp Ends | 15 | 29 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `book-08.json` | A Little Hatred | 28 | 97 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `book-09.json` | The Trouble with Peace | 28 | 110 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `book-10.json` | The Wisdom of Crowds | 23 | 55 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `first-law` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`8`): 9 of 27 in “The Blade Itself”: Sand dan Glokta, Jezal dan Luthar, Ardee West, Arch Lector Sult, Severard, Frost, Bremer dan Gorst, Brother L ; 2 of 27 in “Before They Are Hanged”: Carlot dan Eider, Ardee West ; 9 of 28 in “Last Argument of Kings”: Bayaz’s Return Party, Ferro Maljinn, Bayaz, Yulwei, Brother Longfoot, Ardee West, Arch Lector Sult, Sev *(+5 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 25 places: “Holsthorm”, “Brock”, “Ratshoff”, “Black Well”, “Slorfa”, “Heonan”, “Musselia”, “Muris” and 17 more
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “The Blade Itself”: 2 https://firstlaw.fandom.com/wiki/Circle_of_the_World
- **LOOK: Long caption** (`1`): “Bayaz’s Fellowship to the Edge of the World” is 8 words
- **LOOK: Long note** (`1`): the note of “Monza Murcatto” in “Best Served Cold” is 46 words
- **LOOK: Jargon** (`1`): “regime” in 1 place: the note of “Ardee West” in “The Trouble with Peace”
- **LOOK: Straight quotes** (`1`): 6 texts: “Maker's Bridge”, “Skarling's Hall”, “Cardotti's House of Leisure” and 3 more

**Visual Quality & Composition Standard for `first-law` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `first-law`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/first-law.json`.
2. **Protect hard `p25` byte floor**: currently `193,021 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 10 volume(s) currently lacking visit callouts** (“The Blade Itself”, “Before They Are Hanged”, “Last Argument of Kings”, “Best Served Cold”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Source never cited, Long caption, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `first-law-board` — The First Law · Valint & Balk Debt Board (P2, `diagram:faction-board`)

- **Directory:** `data/first-law-board/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:faction-board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `monte-cristo-board` (49,764 B), `sun-eater-board` (33,270 B)
- **Current Subtitle:** Valint & Balk, Bayaz’s Five Imperial Levers & the Circle of the World Counter-Plots
- **Current Sheet Note:** Archival geopolitical and financial leverage plate synthesizing all ten volumes of Joe Abercrombie’s The First Law (The First Law trilogy, Best Served Cold, The Heroes, Red Country, Sharp Ends, and The Age of Madness). Centers on Bayaz, First of the Magi, and his banking empire Valint & Balk across five institutional l…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `40,607 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `40,607 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:faction-board` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `edgeTypes` | Support | `5` | `>= 1` | PASS | Typed relationship taxonomy (alliance, betrayal, custody, patronage, rivalry) (minimum 1). |
| `hub.facets` | Support | `5` | `>= 1` | PASS | Central focal facets of the polymorphic hub or contested institution (minimum 1). |
| `zones` | Support | `4` | `>= 1` | PASS | Spatial arenas/territories grouping factions on the evidence board (minimum 1). |
| `edges` | **Core** | `27` | `>= 4` | PASS | CORE (>=4): Verified directional/typed edges linking factions or actors with chapter locators. |
| `ledgers` | Support | `3` | `>= 1` | PASS | Side evidence panels listing disputed claims, transfers, or faction states (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 5/5.

**Current `tools/review.js` Findings on `first-law-board` (10 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`4`): “Valint & Balk, Bayaz’s Five Imperial Levers & the Circle…” is 12 words ; “Valint & Balk, Bayaz’s Five Imperial Levers & the Circle…” is 12 words ; “Great Change defaults Crown debt · Adua & North expel Val…” is 12 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`1`): the note of “The First Law · Valint & Balk Debt Board” is 52 words
- **LOOK: Jargon** (`4`): “archival” in 1 place: the sheet’s note ; “audit” in 1 place: the footer of “UNION PROPAGANDA VS. BAYAZ’S HIDDEN HAND” ; “ledger” in 3 places: the numeral of “THE DEBT LEASH OF ADUA (1 AU TO BANKRUPTCY)”, the numeral of “UNION PROPAGANDA VS. BAYAZ’S HIDDEN HAND *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 2 texts: “Valint & Balk · Bayaz's Five Levers”, “Zone III · The Weaver's Counter-Plot”

**Visual Quality & Composition Standard for `first-law-board` (`diagram:faction-board`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `first-law-board`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/first-law.json`.
2. **Protect hard `p25` byte floor**: currently `40,607 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (10 total: Long caption, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `first-law-genealogy` — The First Law · Genealogy (P2, `genealogy`)

- **Directory:** `data/first-law-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Jezal fathers Savine and Glokta raises her. The younger Harod and Ardee inherit their grandparents’ names. Bayaz uses different names across reigns, while Tolomei takes the appearance of a separate person.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `53,262 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `6` | `>= 4` | ok | PASS |
| `stops` | `38` | `>= 20` | ok | PASS |
| `sources` | `41` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `53,262 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 36, unions: 8, houses: 6, edges: 22.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 6 | 38 | 0 | 35 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `first-law-genealogy` (1 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Juvens”, the note of “Glustrod”

**Visual Quality & Composition Standard for `first-law-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `first-law-genealogy`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/first-law.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `53,262 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (1 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `first-law-timeline` — The First Law · Timeline (P2, `timeline:braid`)

- **Directory:** `data/first-law-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Follow the books in story time, using the Sharp Ends chronology and Adam Whitehead’s 2019 revision. The short stories interrupt both the trilogy and the standalone novels. The final two books follow the campaigns of Orso and Rikke without assigning seasons to simultaneous fronts.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `87,827 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `48` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `27` routes / `88` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `26` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `9` | `0` | **remove 9 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 48, strands: 7, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-blade-itself.json` | The Blade Itself | 3 | 10 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-before-they-are-hanged.json` | Before They Are Hanged | 1 | 3 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-03-last-argument-of-kings.json` | Last Argument of Kings | 4 | 15 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-04-best-served-cold.json` | Best Served Cold | 2 | 4 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-05-the-heroes.json` | The Heroes | 1 | 3 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-06-red-country.json` | Red Country | 2 | 6 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-07-sharp-ends.json` | Sharp Ends | 3 | 15 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-08-a-little-hatred.json` | A Little Hatred | 4 | 9 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-09-the-trouble-with-peace.json` | The Trouble with Peace | 3 | 8 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-10-the-wisdom-of-crowds.json` | The Wisdom of Crowds | 4 | 15 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `first-law-timeline` (6 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 6 entries in geography.sources: 0 https://firstlaw.fandom.com/wiki/Timeline, 1 https://firstlaw.fandom.com/wiki/The_Blade_Itself, 3 https:// ; 4 entries in the sources of “Sharp Ends”: 4 https://fantlab.ru/edition254861, 5 https://www.fantasybooksummaries.com/books/sharp-ends-abercr
- **LOOK: Long caption** (`1`): “Made a Monster Variant Date (565 vs. 570 AU)” is 9 words
- **LOOK: Jargon** (`2`): “regime” in 1 place: the note of “The Great Change” ; “witness” in 4 places: the note of “Kahdia’s choice”, the note of “Orso betrays Monza”, the note of “Fire at Cardotti’s” and 1 more
- **LOOK: Straight quotes** (`1`): 1 text: “Gurkish War & Bethod's Rise”

**Visual Quality & Composition Standard for `first-law-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `first-law-timeline`:**
1. **Eradicate all 21 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/first-law.json`.
2. **Protect hard `p25` byte floor**: currently `87,827 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 10 volume(s) currently lacking visit callouts** (“The Blade Itself”, “Before They Are Hanged”, “Last Argument of Kings”, “Best Served Cold”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Source never cited, Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `first-law-theaters` (`elevation`): `390,024 B` >= p25 `203,295 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/first-law.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/first-law.json` **COMPLETELY REPLACES** the work's object in `data/plates/kingdoms.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `before-they-are-hanged` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 3 sources, 6 places, 4 routes, 5 links.
- **Current `focus`:** The first test of Glokta’s commission is a gate inside Dagoska. The ascent gives Harker time to explain who may enter the upper district and whose testimony he discounts.
- **Current `limit`:** The author’s opening locates the climb. The bank agreement and the western expedition follow a guide and a brief preview. The stone at Shabulyan leaves Bayaz’s prior knowledge unsettled.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/before-they-are-hanged/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `best-served-cold` (`data/plates/kingdoms.json`)
- **Current metrics:** 10 events, 5 sources, 9 places, 3 routes, 4 links.
- **Current `focus`:** The ride up to Fontezarmo gives the siblings time to count enemies. Separate changes of place later distinguish a fire, a disfiguring injury and two very different claims to rule.
- **Current `limit`:** The ascent follows Abercrombie’s extract. Later locations rely on summaries. The use of a ducal title in camp cannot date formal accession or establish authority over all Styria.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/best-served-cold/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `last-argument-of-kings` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 5 sources, 8 places, 1 routes, 5 links.
- **Current `focus`:** The Dogman can divide a town into jobs because some of his men know it. At the opposite end of the book Glokta finally learns how much of Adua can answer to one creditor.
- **Current `limit`:** Uffrith’s assignments describe intentions. The harbour scene establishes a return to Adua but supplies no detailed reverse itinerary through the Old Empire.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/last-argument-of-kings/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `red-country` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 4 sources, 6 places, 3 routes, 5 links.
- **Current `focus`:** Clay and Shy can bargain over what the farm produces. The people they find missing on their return have also entered a market, with a destination and a price.
- **Current `limit`:** The opening uses the author’s sample. Later stops follow a plot guide. The closing store scene gives no precise coordinates and Lamb’s next destination remains open.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/red-country/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `sharp-ends` (`data/plates/kingdoms.json`)
- **Current metrics:** 17 events, 6 sources, 11 places, 0 routes, 6 links.
- **Current `focus`:** An edition’s contents give a place and season for each story. The movement from a clerk’s desk to a witness at Cardotti’s shows how much can happen after one of those headings.
- **Current `limit`:** The sequence retains all thirteen Orbit headings in publication order. The final one gives summer 570. Adam Whitehead reports a correction to about 565, which would put it before the opening story.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/sharp-ends/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-blade-itself` (`data/plates/kingdoms.json`)
- **Current metrics:** 8 events, 3 sources, 7 places, 3 routes, 5 links.
- **Current `focus`:** Two men measure a drop differently. Logen catches a root above the river. Glokta has to plan where every foot will fall on a staircase before he can question an old acquaintance.
- **Current `limit`:** The opening scenes come from Abercrombie’s samples. The later public contest and the private demonstration in the House follow a chapter summary. Jezal cannot see who assists him.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/the-blade-itself/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-heroes` (`data/plates/kingdoms.json`)
- **Current metrics:** 7 events, 2 sources, 4 places, 0 routes, 4 links.
- **Current `focus`:** A ring delays Lightsleep for a few moments while the fighting moves past him. The shifting point of view makes the barley field look different to a captain, a scavenger and a man calling him onward.
- **Current `limit`:** The excerpt gives two directions of movement. Osrung is the company’s intended destination. The hill and the post-battle succession come into focus through a separate account.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/the-heroes/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-wisdom-of-crowds` (`data/plates/kingdoms.json`)
- **Current metrics:** 10 events, 6 sources, 6 places, 0 routes, 9 links.
- **Current `focus`:** Orso looks back along the column. Leo hears unrest ahead. Savine sees the crowd through broken glass. The same procession gives king and prisoners three different readings of the city.
- **Current `limit`:** The opening viewpoints overlap. The later embassy has firmer support than Orso’s exact escape route. Hildi’s account and the fuller guide favour a meeting in Adua.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/the-wisdom-of-crowds-joe-abercrombie/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/first-law patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/kingdoms.json`, `data/plates/kingdoms.json`, `docs/readings/kingdoms.md`, and every existing file in `data/first-law/`, `data/first-law-theaters/`, `data/first-law-genealogy/`, `data/first-law-timeline/`, `data/first-law-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/first-law/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/first-law/`, `data/first-law-board/`, `data/first-law-genealogy/`, `data/first-law-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/first-law.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/first-law.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: first-law (land)
/usr/bin/python3 tools/preview.py --spec data/first-law/map.json --out .scratch/first-law/full
/usr/bin/python3 tools/preview.py --spec data/first-law/map.json --crop 0,0,700,480 --out .scratch/first-law/nw
/usr/bin/python3 tools/preview.py --spec data/first-law/map.json --crop 700,0,700,480 --out .scratch/first-law/ne
/usr/bin/python3 tools/preview.py --spec data/first-law/map.json --crop 0,480,700,480 --out .scratch/first-law/sw
/usr/bin/python3 tools/preview.py --spec data/first-law/map.json --crop 700,480,700,480 --out .scratch/first-law/se
/usr/bin/python3 tools/preview.py first-law --reader --out .scratch/first-law/reader
# Sheet: first-law-board (diagram:faction-board)
/usr/bin/python3 tools/preview.py --spec data/first-law-board/map.json --out .scratch/first-law-board/full
/usr/bin/python3 tools/preview.py --spec data/first-law-board/map.json --crop 0,0,700,480 --out .scratch/first-law-board/nw
/usr/bin/python3 tools/preview.py --spec data/first-law-board/map.json --crop 700,0,700,480 --out .scratch/first-law-board/ne
/usr/bin/python3 tools/preview.py --spec data/first-law-board/map.json --crop 0,480,700,480 --out .scratch/first-law-board/sw
/usr/bin/python3 tools/preview.py --spec data/first-law-board/map.json --crop 700,480,700,480 --out .scratch/first-law-board/se
/usr/bin/python3 tools/preview.py first-law-board --reader --out .scratch/first-law-board/reader
# Sheet: first-law-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/first-law-genealogy/map.json --out .scratch/first-law-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/first-law-genealogy/map.json --crop 0,0,700,480 --out .scratch/first-law-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/first-law-genealogy/map.json --crop 700,0,700,480 --out .scratch/first-law-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/first-law-genealogy/map.json --crop 0,480,700,480 --out .scratch/first-law-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/first-law-genealogy/map.json --crop 700,480,700,480 --out .scratch/first-law-genealogy/se
/usr/bin/python3 tools/preview.py first-law-genealogy --reader --out .scratch/first-law-genealogy/reader
# Sheet: first-law-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/first-law-timeline/map.json --out .scratch/first-law-timeline/full
/usr/bin/python3 tools/preview.py --spec data/first-law-timeline/map.json --crop 0,0,700,480 --out .scratch/first-law-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/first-law-timeline/map.json --crop 700,0,700,480 --out .scratch/first-law-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/first-law-timeline/map.json --crop 0,480,700,480 --out .scratch/first-law-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/first-law-timeline/map.json --crop 700,480,700,480 --out .scratch/first-law-timeline/se
/usr/bin/python3 tools/preview.py first-law-timeline --reader --out .scratch/first-law-timeline/reader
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
}' first-law first-law-theaters first-law-genealogy first-law-timeline first-law-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/first-law/map.json
/usr/bin/node tools/check.js --spec data/first-law-theaters/map.json
/usr/bin/node tools/check.js --spec data/first-law-genealogy/map.json
/usr/bin/node tools/check.js --spec data/first-law-timeline/map.json
/usr/bin/node tools/check.js --spec data/first-law-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/first-law/map.json --json
/usr/bin/node tools/review.js --spec data/first-law-theaters/map.json --json
/usr/bin/node tools/review.js --spec data/first-law-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/first-law-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/first-law-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/first-law.test.js

# 8. Validate patches/first-law.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/first-law.json","utf8"));
if(p.group!=="first-law")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/first-law.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/kingdoms.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `first-law` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `first-law-board` (`diagram:faction-board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `first-law-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `first-law-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `first-law-theaters`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Plate `before-they-are-hanged`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `best-served-cold`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `last-argument-of-kings`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `red-country`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `sharp-ends`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-blade-itself`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-heroes`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-wisdom-of-crowds`:** Complete replacement plate submitted in `patches/first-law.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/first-law/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/first-law.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/first-law.json` (NEVER `tools/kit/write.js` or shared register files).
