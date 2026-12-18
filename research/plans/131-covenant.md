# Plan 131: The Chronicles of Thomas Covenant (`covenant`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `131 / 146` |
| **Source Group** | `covenant` (The Chronicles of Thomas Covenant) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `annals` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **10** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/annals.json`) |
| **Blocked Citations to Eradicate** | **40 file occurrence(s)** across 18 unique sheet URL(s), 3 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/covenant.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/annals.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/covenant.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/covenant/` | **P2 (thin)** | `first-01.json` (10.7 KiB), `first-02.json` (13.4 KiB), `first-03.json` (9.8 KiB), `geography.json` (3.0 KiB), `land.json` (59.8 KiB), `last-01.json` (11.3 KiB), `last-02.json` (10.0 KiB), `last-03.json` (10.2 KiB), `last-04.json` (8.5 KiB), `map.json` (0.6 KiB), `passages.json` (13.2 KiB), `places.json` (19.7 KiB), `second-01.json` (11.0 KiB), `second-02.json` (12.7 KiB), `second-03.json` (12.9 KiB) | `211,761 B` |
| `data/covenant-timeline/` | **P2 (thin)** | `geography.json` (66.5 KiB), `map.json` (0.7 KiB), `places.json` (0.3 KiB), `vol-01-lord-fouls-bane.json` (1.4 KiB), `vol-02-the-illearth-war.json` (2.2 KiB), `vol-03-the-power-that-preserves.json` (1.1 KiB), `vol-04-the-wounded-land.json` (2.3 KiB), `vol-05-the-one-tree.json` (1.5 KiB), `vol-06-white-gold-wielder.json` (1.7 KiB), `vol-07-the-runes-of-the-earth.json` (1.8 KiB), `vol-08-fatal-revenant.json` (1.5 KiB), `vol-09-against-all-things-ending.json` (1.7 KiB), `vol-10-the-last-dark.json` (2.3 KiB) | `87,169 B` |
| `data/covenant-phase/` | **P2 (thin)** | `geography.json` (28.2 KiB), `map.json` (0.6 KiB) | `29,501 B` |

- **Group Focused Test(s):** `tests/covenant.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/covenant.json` (write `{"group":"covenant"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/annals.json`, `data/works/annals.json`, `docs/readings/annals.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/covenant.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`covenant`** (`land`): preserve sheet ID `covenant`, book title(s) [“Lord Foul’s Bane”, “The Illearth War”, “The Power That Preserves”, “The Wounded Land”, “The One Tree”, “White Gold Wielder”, “The Runes of the Earth”, “Fatal Revenant”, “Against All Things Ending”, “The Last Dark”], and every valid existing ID (45 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`covenant-timeline`** (`timeline:warp`): preserve sheet ID `covenant-timeline`, book title(s) [“Lord Foul’s Bane”, “The Illearth War”, “The Power That Preserves”, “The Wounded Land”, “The One Tree”, “White Gold Wielder”, “The Runes of the Earth”, “Fatal Revenant”, “Against All Things Ending”, “The Last Dark”], and every valid existing ID (58 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`covenant-phase`** (`diagram:phase-space`): preserve sheet ID `covenant-phase`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **10 work(s)** in subject `annals`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `lord-fouls-bane` | Lord Foul's Bane | Stephen R. Donaldson | The First Chronicles | `direct` | `covenant` / Lord Foul’s Bane | 7 / 7 | clean |
| 2 | `the-illearth-war` | The Illearth War | Stephen R. Donaldson | The First Chronicles | `direct` | `covenant` / The Illearth War | 6 / 6 | clean |
| 3 | `the-power-that-preserves` | The Power That Preserves | Stephen R. Donaldson | The First Chronicles | `direct` | `covenant` / The Power That Preserves | 6 / 6 | clean |
| 4 | `the-wounded-land` | The Wounded Land | Stephen R. Donaldson | The Second Chronicles | `direct` | `covenant` / The Wounded Land | 7 / 7 | clean |
| 5 | `the-one-tree` | The One Tree | Stephen R. Donaldson | The Second Chronicles | `direct` | `covenant` / The One Tree | 7 / 7 | clean |
| 6 | `white-gold-wielder` | White Gold Wielder | Stephen R. Donaldson | The Second Chronicles | `direct` | `covenant` / White Gold Wielder | 6 / 6 | clean |
| 7 | `the-runes-of-the-earth` | The Runes of the Earth | Stephen R. Donaldson | The Last Chronicles | `direct` | `covenant-timeline` / The Runes of the Earth | 7 / 7 | clean |
| 8 | `fatal-revenant` | Fatal Revenant | Stephen R. Donaldson | The Last Chronicles | `direct` | `covenant` / Fatal Revenant | 8 / 8 | clean |
| 9 | `against-all-things-ending` | Against All Things Ending | Stephen R. Donaldson | The Last Chronicles | `direct` | `covenant` / Against All Things Ending | 7 / 7 | clean |
| 10 | `the-last-dark` | The Last Dark | Stephen R. Donaldson | The Last Chronicles | `direct` | `covenant` / The Last Dark | 7 / 7 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `lord-fouls-bane` — *Lord Foul's Bane*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Fatal Revenant, What Has Gone Before, PDF pp. 2–3 · author’s recap of Lord Foul’s Bane (<https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=2>)

#### `the-illearth-war` — *The Illearth War*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Fatal Revenant, What Has Gone Before · author’s recap of The Illearth War, PDF page 4 (<https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=4>)

#### `the-power-that-preserves` — *The Power That Preserves*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Gradual Interview, 4 June 2006 · reply to John Thorpe, question 1 (<https://www.stephenrdonaldson.com/fromtheauthor/gi_view.php?Month=06&NewWindow=yes&Year=2006>)

#### `the-wounded-land` — *The Wounded Land*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Fatal Revenant, What Has Gone Before · The Wounded Land recap, PDF pp. 5–6 (<https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=5>)

#### `the-one-tree` — *The One Tree*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Fatal Revenant, What Has Gone Before · author’s recap of The One Tree, pp. 5–6 (<https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=6>)

#### `white-gold-wielder` — *White Gold Wielder*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Fatal Revenant, What Has Gone Before · author’s recap, PDF pp. 5 and 7 (<https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=7>)

#### `the-runes-of-the-earth` — *The Runes of the Earth*
- **`work.field` (clean):** `Kinds and names` — Stephen R. Donaldson · Fatal Revenant, What Has Gone Before · The Runes of the Earth recap, PDF p. 9 (<https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=9>)

#### `fatal-revenant` — *Fatal Revenant*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · Fatal Revenant, Part I, chapter 1, Reunion, manuscript excerpt pp. 1, 3–4 (<https://www.stephenrdonaldson.com/281776FatalRevenantChapter1a.pdf#page=4>)

#### `against-all-things-ending` — *Against All Things Ending*
- **`work.field` (clean):** `Kinds and names` — Penguin Random House · The Last Dark, chapter 1 excerpt recalling the bone construct (<https://www.penguinrandomhouseretail.com/book/?isbn=9780425270059>)

#### `the-last-dark` — *The Last Dark*
- **`work.field` (clean):** `Encounters and relationships` — Stephen R. Donaldson · The Last Dark, part I, chapter 3, manuscript excerpt pp. 1 and 5 (<https://www.stephenrdonaldson.com/108387812TheLastDarkChapter3.pdf#page=6>)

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
| `research/chronology/dual-realms.json` | 20.6 KiB | JSON keys: title, targets[2], summary, confidence, scope, conventions{4}, sources[18], citations[18], analyses[2] |
| `research/chronology/dual-realms.md` | 13.4 KiB | A day above, a year below · Journey to the West · The Chronicles of Thomas Covenant · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/covenant-genealogy.json` | 69.5 KiB | JSON keys: id, title, baseline, summary, confidence, targets[4], citations[11], witnesses{37}, nodes[60], edges[91] |
| `research/companions-v3/lineages/covenant-genealogy.md` | 4.1 KiB | Who inherits the Land? · Six ways to read the graph · Implementation |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-realms.json` | 41.7 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{7}, sources[4], citations[4], plates[4] |
| `research/diagrams-v2/plates-realms.md` | 9.8 KiB | Four ways to reckon with another world · Thomas Covenant · Acting under Unbelief · Elric · A forest with two calendars · Coldfire · The assessment that overran · Dying Earth · Return to Shanglestone Strand · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (20, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `narrative-projections.json`, `narrative-projections.md`
- `research/ui-presentation/`: `controls.json`, `controls.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Lord%20Foul's%20Bane%20Stephen%20R.%20Donaldson` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 40 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `covenant` | data/covenant/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Atlas_of_the_Land` |
| Sheet `covenant` | data/covenant/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant` | data/covenant/last-01.json (“The Runes of the Earth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Runes_of_the_Earth` |
| Sheet `covenant` | data/covenant/last-01.json (“The Runes of the Earth”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant` | data/covenant/last-02.json (“Fatal Revenant”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fatal_Revenant` |
| Sheet `covenant` | data/covenant/last-02.json (“Fatal Revenant”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant` | data/covenant/last-04.json (“The Last Dark”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Last_Dark` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lord_Foul%27s_Bane` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Illearth_War` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Power_That_Preserves` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wounded_Land` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fatal_Revenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Last_Dark` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Power_that_Preserves` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[20] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_One_Tree` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[22] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Gold_Wielder` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[24] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Runes_of_the_Earth` |
| Sheet `covenant-timeline` | data/covenant-timeline/geography.json -> sources[26] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Against_All_Things_Ending` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-01-lord-fouls-bane.json (“Lord Foul’s Bane”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-01-lord-fouls-bane.json (“Lord Foul’s Bane”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lord_Foul%27s_Bane` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-02-the-illearth-war.json (“The Illearth War”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Illearth_War` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-03-the-power-that-preserves.json (“The Power That Preserves”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Power_that_Preserves` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-04-the-wounded-land.json (“The Wounded Land”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-04-the-wounded-land.json (“The Wounded Land”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fatal_Revenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-05-the-one-tree.json (“The One Tree”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_One_Tree` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-06-white-gold-wielder.json (“White Gold Wielder”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Gold_Wielder` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-07-the-runes-of-the-earth.json (“The Runes of the Earth”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-07-the-runes-of-the-earth.json (“The Runes of the Earth”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Runes_of_the_Earth` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-08-fatal-revenant.json (“Fatal Revenant”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-08-fatal-revenant.json (“Fatal Revenant”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fatal_Revenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-09-against-all-things-ending.json (“Against All Things Ending”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Against_All_Things_Ending` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-09-against-all-things-ending.json (“Against All Things Ending”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Last_Dark` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-10-the-last-dark.json (“The Last Dark”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-10-the-last-dark.json (“The Last Dark”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fatal_Revenant` |
| Sheet `covenant-timeline` | data/covenant-timeline/vol-10-the-last-dark.json (“The Last Dark”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Last_Dark` |
| Sheet `covenant-phase` | data/covenant-phase/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant` |
| Plate `the-illearth-war` | data/plates/annals.json -> the-illearth-war.sources[1] (1-based #2; cited by #2 (Opening · competing account: A longer interval)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Illearth_War` |
| Plate `the-last-dark` | data/plates/annals.json -> the-last-dark.sources[1] (1-based #2; cited by #3 (The Raver: Clyme’s last stand), #4 (Jeremiah’s refuge: Two encounters), #5 (The earlier forest: Another Forestal), #6 (Return: After the confrontation), #7 (The last encounter: Two roles)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Last_Dark` |
| Plate `the-power-that-preserves` | data/plates/annals.json -> the-power-that-preserves.sources[0] (1-based #1; cited by #1 (First call: An interrupted summons), #2 (The woods: Time to intervene), #3 (Second call: Two callers)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Power_that_Preserves` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/covenant.json`, create `.scratch/covenant/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~60 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `covenant` | `land` | `orig` | **P2 (thin)** | `211,761 B` | `74,602 B` | `135,825 B` | `1.000` | 5 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `covenant-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `87,169 B` | `53,907 B` | `68,539 B` | `1.000` | 12 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `covenant-phase` | `diagram:phase-space` | `orig` | **P2 (thin)** | `29,501 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `covenant` — The Land & The Sunbirth Sea (P2, `land`)

- **Directory:** `data/covenant/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Dual-scale composite chart uniting Stephen R. Donaldson’s official endpaper maps and Karen Wynn Fonstad’s The Atlas of the Land across all three Chronicles. The Land (western continent, scaled at 200 leagues) preserves full watershed, forest, and escarpment detail across the Westron Mountains, Upper Land, Landsdrop, Mo…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `211,761 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `211` | `>= 8` | ok | PASS |
| `stops` | `1104` | `>= 40` | ok | PASS |
| `passages` | `65` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `33` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `14` (19 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 45 (14 major) · estimates: 24 · regions: 19 · titles: 32 · details: 38 · rivers: 8, hills: 8, ridges: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `first-01.json` | Lord Foul’s Bane | 20 | 112 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `first-02.json` | The Illearth War | 24 | 172 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `first-03.json` | The Power That Preserves | 19 | 98 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `second-01.json` | The Wounded Land | 21 | 118 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `second-02.json` | The One Tree | 22 | 145 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `second-03.json` | White Gold Wielder | 22 | 158 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `last-01.json` | The Runes of the Earth | 23 | 97 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `last-02.json` | Fatal Revenant | 22 | 76 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `last-03.json` | Against All Things Ending | 22 | 69 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `last-04.json` | The Last Dark | 16 | 59 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `covenant` (12 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`8`): 2 of 20 in “Lord Foul’s Bane”: Trell, Lord Shetra ; 1 of 24 in “The Illearth War”: Lena ; 1 of 19 in “The Power That Preserves”: Lord Foul *(+5 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`1`): the note of “Thomas Covenant” in “Lord Foul’s Bane” is 46 words
- **LOOK: Jargon** (`2`): “canonical” in 1 place: the sheet’s note ; “witness” in 4 places: the note of “Triock” in “Lord Foul’s Bane”, the note of “Thomas Covenant” in “The Illearth War”, the note of “Bannor”
- **LOOK: Straight quotes** (`1`): 22 texts: “Doom's Retreat”, “Kevin's Watch”, “Treacher's Gorge” and 19 more

**Visual Quality & Composition Standard for `covenant` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `covenant`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/covenant.json`.
2. **Protect hard `p25` byte floor**: currently `211,761 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 10 volume(s) currently lacking visit callouts** (“Lord Foul’s Bane”, “The Illearth War”, “The Power That Preserves”, “The Wounded Land”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (12 total: Journey with one stop, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `covenant-phase` — The Chronicles of Thomas Covenant · Earth Days vs Land Ages (P2, `diagram:phase-space`)

- **Directory:** `data/covenant-phase/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:phase-space`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** One Earth day ≈ one Land year
- **Current Sheet Note:** Dual-clock phase-space plate comparing subjective Earth elapsed intervals (horizontal) against Land epochs across the Arch of Time (vertical). Grounded in Stephen R. Donaldson’s Fatal Revenant ‘What Has Gone Before’ recap (pp. 4-9), Gradual Interviews (Feb & Nov 2004), and original Holt Rinehart Winston jacket copy. Pr…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,501 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `29,501 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:phase-space` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `xAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated horizontal axis bands grounded in explicit textual dimensions (minimum 1). |
| `yAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated vertical axis bands grounded in explicit textual dimensions (minimum 1). |
| `quadrants` | Support | `4` | `>= 1` | PASS | Named phase-space regions emerging from the intersection of X and Y axes (minimum 1). |
| `contours` | Support | `2` | `>= 1` | PASS | Boundary curves or equilibrium regimes drawn across the phase space (minimum 1). |
| `frontiers` | Support | `1` | `>= 1` | PASS | Threshold lines marking irreversible narrative or physical state transitions (minimum 1). |
| `entities` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `vectors` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `legend` | Support | `5` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |
| `strip.milestones` | Support | `5` | `>= 1` | PASS | Synchronized bottom milestone strip anchoring phase transitions to chapter locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 15, populated layers: 9/9.

**Current `tools/review.js` Findings on `covenant-phase` (11 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`6`): “Vertical plunges into past eras without Earth drift” is 8 words ; “1 EARTH DAY ≈ 1 LAND YEAR DESIGN SLOPE” is 8 words ; “III · FIVE TEMPORAL REGIMES ACROSS THE ARCH OF TIME” is 9 words *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`5`): “archetype” in 1 place: the footerRight of “THOMAS COVENANT: EARTH DAYS VS. LAND AGES” ; “dossier” in 2 places: the footerRight of “THOMAS COVENANT: EARTH DAYS VS. LAND AGES”, “Time Ratio & Dispute Dossier” ; “provenance” in 1 place: the note of “Land-Only Caesure Jumps” *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `covenant-phase` (`diagram:phase-space`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `covenant-phase`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/covenant.json`.
2. **Protect hard `p25` byte floor**: currently `29,501 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (11 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `covenant-timeline` — The Chronicles of Thomas Covenant · Timeline (P2, `timeline:warp`)

- **Directory:** `data/covenant-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Donaldson gives one Earth day to a Land year as a rule of thumb. The two decade-long gaps each span over 3,500 Land years. The rows use separate scales with breaks between visits.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `87,169 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `58` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `10` | `>= 4` | ok | PASS |
| `routes / stops` | `28` routes / `135` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `28` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `12` | `0` | **remove 12 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 58, tracks: 3, links: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-lord-fouls-bane.json` | Lord Foul’s Bane | 2 | 11 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-the-illearth-war.json` | The Illearth War | 4 | 10 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-03-the-power-that-preserves.json` | The Power That Preserves | 2 | 8 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-04-the-wounded-land.json` | The Wounded Land | 3 | 15 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `vol-05-the-one-tree.json` | The One Tree | 3 | 14 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-06-white-gold-wielder.json` | White Gold Wielder | 3 | 12 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-07-the-runes-of-the-earth.json` | The Runes of the Earth | 2 | 12 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-08-fatal-revenant.json` | Fatal Revenant | 2 | 12 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-09-against-all-things-ending.json` | Against All Things Ending | 3 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-10-the-last-dark.json` | The Last Dark | 4 | 27 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `covenant-timeline` (6 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`5`): 2 entries in geography.sources: 3 https://en.wikipedia.org/wiki/The_Power_That_Preserves, 4 https://en.wikipedia.org/wiki/The_Wounded_Land ; 4 entries in the sources of “The Wounded Land”: 0 https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant, 1 https://en.wikipedia.or ; 2 entries in the sources of “The Runes of the Earth”: 0 https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant, 2 https://www.steph *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Berek Learns the Words”, the properLabel of “Berek Learns the Words”

**Visual Quality & Composition Standard for `covenant-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `covenant-timeline`:**
1. **Eradicate all 29 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/covenant.json`.
2. **Protect hard `p25` byte floor**: currently `87,169 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 10 volume(s) currently lacking visit callouts** (“Lord Foul’s Bane”, “The Illearth War”, “The Power That Preserves”, “The Wounded Land”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/covenant.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/covenant.json` **COMPLETELY REPLACES** the work's object in `data/plates/annals.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-illearth-war` (`data/plates/annals.json`)
- **Current metrics:** 6 events, 3 sources, 4 places, 0 routes, 6 links.
- **Current `focus`:** Two appeals to powers older than the Council have opposite effects. Troy can negotiate the cost of saving an army. Elena cannot control the consequences of calling the Dead.
- **Current `limit`:** Forty years pass in the Land. The Earth interval differs between the Holt jacket and the later synopsis. The two undertakings overlap.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Illearth_War`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-last-dark` (`data/plates/annals.json`)
- **Current metrics:** 7 events, 2 sources, 5 places, 0 routes, 9 links.
- **Current `focus`:** Brinn can describe a distant danger from the promontory. The people who face the danger at the Sarangrave form a smaller travelling party by the time they reach Jeremiah.
- **Current `limit`:** The opening distinguishes what Covenant sees from Brinn’s account of the Tree. Late movements follow synopses. The journey into the past interrupts the events at the shrine.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Last_Dark`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-power-that-preserves` (`data/plates/annals.json`)
- **Current metrics:** 6 events, 3 sources, 5 places, 0 routes, 7 links.
- **Current `focus`:** The first summons ends so that Covenant can act on Earth. The second brings him back to the Land. Two distinct objects also break in the course of the ensuing struggle.
- **Current `limit`:** The author’s recollection explains the horses’ response. Later plot accounts distinguish the summonses without establishing a bargain between the two worlds.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Power_that_Preserves`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/covenant patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/annals.json`, `data/plates/annals.json`, `docs/readings/annals.md`, and every existing file in `data/covenant/`, `data/covenant-timeline/`, `data/covenant-phase/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/covenant/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/covenant/`, `data/covenant-phase/`, `data/covenant-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/covenant.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/covenant.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: covenant (land)
/usr/bin/python3 tools/preview.py --spec data/covenant/map.json --out .scratch/covenant/full
/usr/bin/python3 tools/preview.py --spec data/covenant/map.json --crop 0,0,700,480 --out .scratch/covenant/nw
/usr/bin/python3 tools/preview.py --spec data/covenant/map.json --crop 700,0,700,480 --out .scratch/covenant/ne
/usr/bin/python3 tools/preview.py --spec data/covenant/map.json --crop 0,480,700,480 --out .scratch/covenant/sw
/usr/bin/python3 tools/preview.py --spec data/covenant/map.json --crop 700,480,700,480 --out .scratch/covenant/se
/usr/bin/python3 tools/preview.py covenant --reader --out .scratch/covenant/reader
# Sheet: covenant-phase (diagram:phase-space)
/usr/bin/python3 tools/preview.py --spec data/covenant-phase/map.json --out .scratch/covenant-phase/full
/usr/bin/python3 tools/preview.py --spec data/covenant-phase/map.json --crop 0,0,700,480 --out .scratch/covenant-phase/nw
/usr/bin/python3 tools/preview.py --spec data/covenant-phase/map.json --crop 700,0,700,480 --out .scratch/covenant-phase/ne
/usr/bin/python3 tools/preview.py --spec data/covenant-phase/map.json --crop 0,480,700,480 --out .scratch/covenant-phase/sw
/usr/bin/python3 tools/preview.py --spec data/covenant-phase/map.json --crop 700,480,700,480 --out .scratch/covenant-phase/se
/usr/bin/python3 tools/preview.py covenant-phase --reader --out .scratch/covenant-phase/reader
# Sheet: covenant-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/covenant-timeline/map.json --out .scratch/covenant-timeline/full
/usr/bin/python3 tools/preview.py --spec data/covenant-timeline/map.json --crop 0,0,700,480 --out .scratch/covenant-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/covenant-timeline/map.json --crop 700,0,700,480 --out .scratch/covenant-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/covenant-timeline/map.json --crop 0,480,700,480 --out .scratch/covenant-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/covenant-timeline/map.json --crop 700,480,700,480 --out .scratch/covenant-timeline/se
/usr/bin/python3 tools/preview.py covenant-timeline --reader --out .scratch/covenant-timeline/reader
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
}' covenant covenant-timeline covenant-phase

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/covenant/map.json
/usr/bin/node tools/check.js --spec data/covenant-timeline/map.json
/usr/bin/node tools/check.js --spec data/covenant-phase/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/covenant/map.json --json
/usr/bin/node tools/review.js --spec data/covenant-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/covenant-phase/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/covenant.test.js

# 8. Validate patches/covenant.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/covenant.json","utf8"));
if(p.group!=="covenant")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/covenant.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/annals.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `covenant` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `covenant-phase` (`diagram:phase-space`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `covenant-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-illearth-war`:** Complete replacement plate submitted in `patches/covenant.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-last-dark`:** Complete replacement plate submitted in `patches/covenant.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-power-that-preserves`:** Complete replacement plate submitted in `patches/covenant.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/covenant/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/covenant.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/covenant.json` (NEVER `tools/kit/write.js` or shared register files).
