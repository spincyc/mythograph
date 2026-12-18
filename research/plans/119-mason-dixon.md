# Plan 119: Mason & Dixon (`mason-dixon`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `119 / 146` |
| **Source Group** | `mason-dixon` (Mason & Dixon) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `0.967`) |
| **Subject / Category** | `pynchon` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/pynchon.json`) |
| **Blocked Citations to Eradicate** | **62 file occurrence(s)** across 21 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/mason-dixon.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/pynchon.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/mason-dixon.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/mason-dixon/` | **P2 (thin)** | `geography.json` (4.8 KiB), `land.json` (25.5 KiB), `map.json` (0.5 KiB), `md-01.json` (10.2 KiB), `md-02.json` (15.4 KiB), `md-03.json` (9.3 KiB), `passages.json` (13.4 KiB), `places.json` (12.9 KiB) | `94,111 B` |
| `data/mason-dixon-timeline/` | **P2 (thin)** | `geography.json` (50.2 KiB), `map.json` (0.5 KiB), `places.json` (0.4 KiB), `vol-01-part-i-latitudes-and-departures.json` (3.8 KiB), `vol-02-part-ii-america.json` (5.0 KiB), `vol-03-part-iii-last-transit.json` (3.7 KiB) | `65,023 B` |
| `data/mason-dixon-itinerary/` | **P2 (thin)** | `geography.json` (22.3 KiB), `map.json` (0.5 KiB) | `23,414 B` |

- **Group Focused Test(s):** `tests/mason-dixon.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/mason-dixon.json` (write `{"group":"mason-dixon"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/pynchon.json`, `data/works/pynchon.json`, `docs/readings/pynchon.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/mason-dixon.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`mason-dixon`** (`land`): preserve sheet ID `mason-dixon`, book title(s) [“Part I: Latitudes and Departures”, “Part II: America”, “Part III: Last Transit”], and every valid existing ID (32 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mason-dixon-timeline`** (`timeline:warp`): preserve sheet ID `mason-dixon-timeline`, book title(s) [“Part I: Latitudes and Departures”, “Part II: America”, “Part III: Last Transit”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`mason-dixon-itinerary`** (`diagram:itinerary`): preserve sheet ID `mason-dixon-itinerary`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `pynchon`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `mason-dixon` | Mason & Dixon | Thomas Pynchon | American postmodern historical fiction | `direct` | `mason-dixon` | 18 / 18 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `mason-dixon` — *Mason & Dixon*
- **`work.field` (clean):** `Encounters and relationships` — Toby Levy · reading notes on chapters 3, 66 and 77, PDF pp. 3–4, 79 and 92 (<https://shipwrecklibrary.com/wp-content/uploads/levy_mason_and_dixon.pdf#page=79>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **40 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/clock-pynchon.json` | 10.0 KiB | JSON keys: title, summary, targets[2], confidence, civil{7}, frames[4], readingStack[4], stackRule, calendar[7], integration[4] |
| `research/chronology/clock-pynchon.md` | 3.0 KiB | Pynchon / Missing labels and contested dates · Two dates in one room · The church year as a removable reading |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/mason-dixon-genealogy.json` | 40.9 KiB | JSON keys: title, summary, baseline, id, targets[3], confidence, citations[3], nodes[57], unions[12], edges[73] |
| `research/companions-v2/mason-dixon-genealogy.md` | 4.5 KiB | Mason & Dixon / The two Marys and the two commissions · Read the family stories · Follow the work · Implementation and limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-public-records.json` | 63.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[5], citations[5], plates[5], coverage{7} |
| `research/diagrams-v2/plates-public-records.md` | 15.7 KiB | McCarthy and Pynchon · From a trace to a public account · Border Trilogy · The first winter’s tracks · Suttree · How John finds the houseboat · Outer Dark · A visitor within earshot · Mason & Dixon · Who controls the guest’s history? · Vineland · A public act finds its venue · Coverage of the 53 timelines · Testing the projection |

**Additional linked research files (22, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/studies-v2/`: `deceptive-maps.json`, `deceptive-maps.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/unification-v4/`: `frontiers.json`, `frontiers.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Mason%20%26%20Dixon%20Thomas%20Pynchon` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 62 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jeremiah_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nevil_Maskelyne` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/HMS_Seahorse_(1748)` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twelve-Mile_Circle` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paxton_Boys` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Saint_Helena` |
| Sheet `mason-dixon` | data/mason-dixon/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Royal_Observatory,_Greenwich` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jeremiah_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nevil_Maskelyne` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/HMS_Seahorse_(1748)` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twelve-Mile_Circle` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paxton_Boys` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Saint_Helena` |
| Sheet `mason-dixon` | data/mason-dixon/md-01.json (“Part I: Latitudes and Departures”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Royal_Observatory,_Greenwich` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jeremiah_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nevil_Maskelyne` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/HMS_Seahorse_(1748)` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twelve-Mile_Circle` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paxton_Boys` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Saint_Helena` |
| Sheet `mason-dixon` | data/mason-dixon/md-02.json (“Part II: America”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Royal_Observatory,_Greenwich` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jeremiah_Dixon` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nevil_Maskelyne` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/HMS_Seahorse_(1748)` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twelve-Mile_Circle` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paxton_Boys` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Saint_Helena` |
| Sheet `mason-dixon` | data/mason-dixon/md-03.json (“Part III: Last Transit”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Royal_Observatory,_Greenwich` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calendar_(New_Style)_Act_1750` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jeremiah_Dixon` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paxton_Boys` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-01-part-i-latitudes-and-departures.json (“Part I: Latitudes and Departures”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-01-part-i-latitudes-and-departures.json (“Part I: Latitudes and Departures”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-02-part-ii-america.json (“Part II: America”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-02-part-ii-america.json (“Part II: America”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Paxton_Boys` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-03-part-iii-last-transit.json (“Part III: Last Transit”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Transit_of_Venus` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-03-part-iii-last-transit.json (“Part III: Last Transit”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jeremiah_Dixon` |
| Sheet `mason-dixon-timeline` | data/mason-dixon-timeline/vol-03-part-iii-last-transit.json (“Part III: Last Transit”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charles_Mason` |
| Sheet `mason-dixon-itinerary` | data/mason-dixon-itinerary/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason_%26_Dixon` |
| Sheet `mason-dixon-itinerary` | data/mason-dixon-itinerary/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line` |
| Sheet `mason-dixon-itinerary` | data/mason-dixon-itinerary/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calendar_(New_Style)_Act_1750` |
| Plate `mason-dixon` | data/plates/pynchon.json -> mason-dixon.sources[9] (1-based #10; cited by #17 (III · ch. 77: A gathering and a loss of sight)) | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/p3jl87` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/mason-dixon.json`, create `.scratch/mason-dixon/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~58 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `mason-dixon` | `land` | `orig` | **P2 (thin)** | `94,111 B` | `74,602 B` | `135,825 B` | `0.967` | 11 | 2 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org |
| `mason-dixon-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `65,023 B` | `53,907 B` | `68,539 B` | `1.000` | 7 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `mason-dixon-itinerary` | `diagram:itinerary` | `orig` | **P2 (thin)** | `23,414 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `mason-dixon` — Transatlantic Voyages & The Survey of the Line (1760–1786) (P2, `land`)

- **Directory:** `data/mason-dixon/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Two-panel 18th-century cartographic survey plate for Thomas Pynchon’s Mason & Dixon (1760–1786). Left Panel (x = 0–560) charts the Atlantic, North Sea, and Indian Ocean theater of the 1761 and 1769 Transits of Venus—linking Greenwich Observatory, London, Bisley (Gloucestershire), Cockfield (Durham), Portsmouth, Plymout…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `94,111 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `46` | `>= 8` | ok | PASS |
| `stops` | `270` | `>= 40` | ok | PASS |
| `passages` | `75` | `>= 18` | ok | PASS |
| `sources` | `17` | `>= 5` | ok | PASS |
| `relief` | `41` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (13 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 32 (12 major) · estimates: 6 · regions: 9 · titles: 29 · details: 21 · rivers: 22, hills: 7, ridges: 12.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `md-01.json` | Part I: Latitudes and Departures | 14 | 75 | 0 | 16 | **NO `route.visits` — add cited visits** |
| `md-02.json` | Part II: America | 20 | 135 | 0 | 20 | **NO `route.visits` — add cited visits** |
| `md-03.json` | Part III: Last Transit | 12 | 60 | 0 | 16 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `mason-dixon` (15 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 1 of 20 in “Part II: America”: Gershom ; 1 of 12 in “Part III: Last Transit”: William Emerson
- **LOOK: Source never cited** (`3`): 3 entries in the sources of “Part I: Latitudes and Departures”: 2 https://en.wikipedia.org/wiki/Mason%E2%80%93Dixon_line, 8 https://en.wikip ; 5 entries in the sources of “Part II: America”: 5 https://en.wikipedia.org/wiki/Transit_of_Venus, 6 https://en.wikipedia.org/wiki/Nevil_Mask ; 4 entries in the sources of “Part III: Last Transit”: 7 https://en.wikipedia.org/wiki/HMS_Seahorse_(1748), 8 https://en.wikipedia.org/wiki/T
- **LOOK: Long note** (`5`): the sheet’s note is 195 words ; the note of “Charles Mason” in “Part I: Latitudes and Departures” is 57 words ; the note of “Captain James Smith (HMS Seahorse)” in “Part I: Latitudes and Departures” is 49 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`1`): “The Western Line (Blue Ridge to Warrior Path)” is 8 words
- **LOOK: Jargon** (`3`): “audit” in 1 place: the note of “Lord Baltimore & Penn Commissioners” in “Part II: America” ; “trajectory” in 1 place: the note of “HMS Seahorse Intended Track (Sumatra)” in “Part I: Latitudes and Departures” ; “witness” in 2 places: the note of “Charles Mason” in “Part II: America”, the time of “Rev. Wicks Cherrycoke” in “Part II: America”
- **LOOK: Straight quotes** (`1`): 3 texts: “Star-Gazers' Stone (Harlan's Farm)”, “Harris's Ferry (Paxton)”, “Brown's Hill (233rd Milepost)”

**Visual Quality & Composition Standard for `mason-dixon` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `mason-dixon`:**
1. **Eradicate all 44 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/mason-dixon.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `94,111 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Part I: Latitudes and Departures”, “Part II: America”, “Part III: Last Transit”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (15 total: Journey with one stop, Source never cited, Long note, Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `mason-dixon-itinerary` — Mason & Dixon · Visto Stations, Survey Stops & the Missing 11 Days (P2, `diagram:itinerary`)

- **Directory:** `data/mason-dixon-itinerary/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Visto Stations, Transit Observatories, the Missing Eleven Days & Cherrycoke’s Christmastide 1786 Frame
- **Current Sheet Note:** Marey space-time survey itinerary for Thomas Pynchon’s Mason & Dixon (1997), spanning Britain’s 1752 calendar shift (Sept 2 -> Sept 14), the 1761 Cape Town and St. Helena Transit of Venus expedition, the American Visto survey (1763–1768 from Philadelphia through Harlan’s Farm, Post Mark’d West, Lancaster, and the Octob…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `23,414 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `23,414 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `3` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `4` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `15` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 4/4.

**Current `tools/review.js` Findings on `mason-dixon-itinerary` (6 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “Visto Stations, Transit Observatories, the Missing Eleven…” is 12 words ; “VISTO STATIONS, SURVEY STOPS & THE MISSING 11 DAYS” is 8 words ; “Marey Survey Schedule Separating Historical Stations, Fra…” is 10 words
- **LOOK: Jargon** (`3`): “audit” in 1 place: “Survey Dossier & Calendar Audit” ; “dossier” in 1 place: “Survey Dossier & Calendar Audit” ; “trajectory” in 1 place: the note of “Charles Mason · Greenwich to Philadelphia”

**Visual Quality & Composition Standard for `mason-dixon-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `mason-dixon-itinerary`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/mason-dixon.json`.
2. **Protect hard `p25` byte floor**: currently `23,414 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (6 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `mason-dixon-timeline` — Mason & Dixon · Timeline (P2, `timeline:warp`)

- **Directory:** `data/mason-dixon-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Two observations of Venus bracket the American survey. Cherrycoke’s listeners interrupt his account and dispute what he can know.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `65,023 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `35` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `15` routes / `99` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `48` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 35, tracks: 5, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-part-i-latitudes-and-departures.json` | Part I: Latitudes and Departures | 5 | 28 | 0 | 13 | **NO `route.visits` — add cited visits** |
| `vol-02-part-ii-america.json` | Part II: America | 5 | 44 | 0 | 20 | **NO `route.visits` — add cited visits** |
| `vol-03-part-iii-last-transit.json` | Part III: Last Transit | 5 | 27 | 0 | 14 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `mason-dixon-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 4 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Mason_%26_Dixon, 1 https://masondixon.pynchonwiki.com/, 2 https://en.wikiped ; 1 entry in the sources of “Part II: America”: 0 https://en.wikipedia.org/wiki/Mason_%26_Dixon

**Visual Quality & Composition Standard for `mason-dixon-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `mason-dixon-timeline`:**
1. **Eradicate all 14 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/mason-dixon.json`.
2. **Protect hard `p25` byte floor**: currently `65,023 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Part I: Latitudes and Departures”, “Part II: America”, “Part III: Last Transit”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/mason-dixon.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/mason-dixon.json` **COMPLETELY REPLACES** the work's object in `data/plates/pynchon.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `mason-dixon` (`data/plates/pynchon.json`)
- **Current metrics:** 18 events, 10 sources, 0 places, 0 routes, 85 links.
- **Current `focus`:** A family audience can interrupt the story of two surveyors. The line on the ground also has listeners and opponents, and a legal authorization cannot carry the party past every boundary.
- **Current `limit`:** The voyages unfold inside Cherrycoke’s Christmastide story. The family lines include marriages known through recollection or report. The historical contract has its own witnesses. PDF pages follow the indexed transcription.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/ThomasPynchon/comments/p3jl87`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/mason-dixon patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/pynchon.json`, `data/plates/pynchon.json`, `docs/readings/pynchon.md`, and every existing file in `data/mason-dixon/`, `data/mason-dixon-timeline/`, `data/mason-dixon-itinerary/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/mason-dixon/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/mason-dixon/`, `data/mason-dixon-itinerary/`, `data/mason-dixon-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/mason-dixon.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/mason-dixon.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: mason-dixon (land)
/usr/bin/python3 tools/preview.py --spec data/mason-dixon/map.json --out .scratch/mason-dixon/full
/usr/bin/python3 tools/preview.py --spec data/mason-dixon/map.json --crop 0,0,700,480 --out .scratch/mason-dixon/nw
/usr/bin/python3 tools/preview.py --spec data/mason-dixon/map.json --crop 700,0,700,480 --out .scratch/mason-dixon/ne
/usr/bin/python3 tools/preview.py --spec data/mason-dixon/map.json --crop 0,480,700,480 --out .scratch/mason-dixon/sw
/usr/bin/python3 tools/preview.py --spec data/mason-dixon/map.json --crop 700,480,700,480 --out .scratch/mason-dixon/se
/usr/bin/python3 tools/preview.py mason-dixon --reader --out .scratch/mason-dixon/reader
# Sheet: mason-dixon-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-itinerary/map.json --out .scratch/mason-dixon-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-itinerary/map.json --crop 0,0,700,480 --out .scratch/mason-dixon-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-itinerary/map.json --crop 700,0,700,480 --out .scratch/mason-dixon-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-itinerary/map.json --crop 0,480,700,480 --out .scratch/mason-dixon-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-itinerary/map.json --crop 700,480,700,480 --out .scratch/mason-dixon-itinerary/se
/usr/bin/python3 tools/preview.py mason-dixon-itinerary --reader --out .scratch/mason-dixon-itinerary/reader
# Sheet: mason-dixon-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-timeline/map.json --out .scratch/mason-dixon-timeline/full
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-timeline/map.json --crop 0,0,700,480 --out .scratch/mason-dixon-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-timeline/map.json --crop 700,0,700,480 --out .scratch/mason-dixon-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-timeline/map.json --crop 0,480,700,480 --out .scratch/mason-dixon-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/mason-dixon-timeline/map.json --crop 700,480,700,480 --out .scratch/mason-dixon-timeline/se
/usr/bin/python3 tools/preview.py mason-dixon-timeline --reader --out .scratch/mason-dixon-timeline/reader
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
}' mason-dixon mason-dixon-timeline mason-dixon-itinerary

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/mason-dixon/map.json
/usr/bin/node tools/check.js --spec data/mason-dixon-timeline/map.json
/usr/bin/node tools/check.js --spec data/mason-dixon-itinerary/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/mason-dixon/map.json --json
/usr/bin/node tools/review.js --spec data/mason-dixon-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/mason-dixon-itinerary/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/mason-dixon.test.js

# 8. Validate patches/mason-dixon.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/mason-dixon.json","utf8"));
if(p.group!=="mason-dixon")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/mason-dixon.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/pynchon.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `mason-dixon` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `mason-dixon-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `mason-dixon-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `mason-dixon`:** Complete replacement plate submitted in `patches/mason-dixon.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/mason-dixon/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/mason-dixon.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/mason-dixon.json` (NEVER `tools/kit/write.js` or shared register files).
