# Plan 118: Gravity's Rainbow (`gravitys-rainbow`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `118 / 146` |
| **Source Group** | `gravitys-rainbow` (Gravity's Rainbow) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `0.967`) |
| **Subject / Category** | `pynchon` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/pynchon.json`) |
| **Blocked Citations to Eradicate** | **79 file occurrence(s)** across 23 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/gravitys-rainbow.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/pynchon.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/gravitys-rainbow.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/gravitys-rainbow/` | **P2 (thin)** | `geography.json` (5.7 KiB), `gr-01.json` (9.9 KiB), `gr-02.json` (7.4 KiB), `gr-03.json` (14.5 KiB), `gr-04.json` (8.8 KiB), `land.json` (29.2 KiB), `map.json` (0.5 KiB), `passages.json` (12.6 KiB), `places.json` (12.7 KiB) | `103,768 B` |
| `data/gravitys-rainbow-timeline/` | **P2 (thin)** | `geography.json` (54.9 KiB), `map.json` (0.5 KiB), `places.json` (0.6 KiB), `vol-01-part-i-beyond-the-zero.json` (2.9 KiB), `vol-02-part-ii-un-perm-au-casino-hermann-goerin.json` (1.7 KiB), `vol-03-part-iii-in-the-zone.json` (3.1 KiB), `vol-04-part-iv-the-counterforce.json` (3.3 KiB) | `68,625 B` |
| `data/gravitys-rainbow-phase/` | **P2 (thin)** | `geography.json` (25.7 KiB), `map.json` (0.7 KiB) | `26,973 B` |

- **Group Focused Test(s):** `tests/gravitys-rainbow.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/gravitys-rainbow.json` (write `{"group":"gravitys-rainbow"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/pynchon.json`, `data/works/pynchon.json`, `docs/readings/pynchon.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/gravitys-rainbow.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`gravitys-rainbow`** (`land`): preserve sheet ID `gravitys-rainbow`, book title(s) [“Part I: Beyond the Zero”, “Part II: Un Perm’ au Casino Hermann Goering”, “Part III: In the Zone”, “Part IV: The Counterforce”], and every valid existing ID (28 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gravitys-rainbow-timeline`** (`timeline:cycle`): preserve sheet ID `gravitys-rainbow-timeline`, book title(s) [“Part I: Beyond the Zero”, “Part II: Un Perm’ au Casino Hermann Goering”, “Part III: In the Zone”, “Part IV: The Counterforce”], and every valid existing ID (45 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gravitys-rainbow-phase`** (`diagram:phase-space`): preserve sheet ID `gravitys-rainbow-phase`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `pynchon`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `gravitys-rainbow` | Gravity's Rainbow | Thomas Pynchon | American postmodern war fiction | `direct` | `gravitys-rainbow` | 21 / 21 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `gravitys-rainbow` — *Gravity's Rainbow*
- **`work.field` (clean):** `Encounters and relationships` — Penguin Random House excerpt · Part I, Pointsman and Spectro discuss Grigori (<https://penguinrandomhouselibrary.com/book/?isbn=9781101594650>)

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
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/clock-pynchon.json` | 10.0 KiB | JSON keys: title, summary, targets[2], confidence, civil{7}, frames[4], readingStack[4], stackRule, calendar[7], integration[4] |
| `research/chronology/clock-pynchon.md` | 3.0 KiB | Pynchon / Missing labels and contested dates · Two dates in one room · The church year as a removable reading |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/gravitys-rainbow-genealogy.json` | 32.3 KiB | JSON keys: title, summary, confidence, targets[3], id, baseline, citations[8], nodes[38], unions[2], edges[40] |
| `research/companions-v2/gravitys-rainbow-genealogy.md` | 4.7 KiB | Who paid for Harvard? · Five readings · Projection contract · Witnesses and limits |
| `research/companions-v3/urban-insets/gravitys-rainbow.json` | 35.1 KiB | JSON keys: id, baseline, title, summary, targets[2], confidence, citations[19], sources[2], controls[31], panels[6] |
| `research/companions-v3/urban-insets/gravitys-rainbow.md` | 4.3 KiB | Gravity’s Rainbow / Chelsea, the paper city and the ring · From a roof to a paper city · London’s civil record · Dora and the unnamed woman · Evidence and replay |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |

**Additional linked research files (20, grouped by directory):**
- `research/diagrams/`: `plates-conflicts.json`, `plates-conflicts.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Gravity's%20Rainbow%20Thomas%20Pynchon` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 79 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/V-2_rocket` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Center` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mittelwerk` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Operation_Backfire_(World_War_II)` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/L%C3%BCneburg_Heath` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/V-2_rocket` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Center` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mittelwerk` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Operation_Backfire_(World_War_II)` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Allied-occupied_Germany` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/L%C3%BCneburg_Heath` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-01.json (“Part I: Beyond the Zero”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/V-2_rocket` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Center` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mittelwerk` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Operation_Backfire_(World_War_II)` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Allied-occupied_Germany` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/L%C3%BCneburg_Heath` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-02.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[11] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-2-summary/` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/V-2_rocket` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Center` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mittelwerk` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Operation_Backfire_(World_War_II)` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Allied-occupied_Germany` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/L%C3%BCneburg_Heath` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-03.json (“Part III: In the Zone”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/V-2_rocket` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Center` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mittelwerk` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Operation_Backfire_(World_War_II)` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Allied-occupied_Germany` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/L%C3%BCneburg_Heath` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow` | data/gravitys-rainbow/gr-04.json (“Part IV: The Counterforce”) -> sources[11] | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/140kqle` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/V-2_rocket` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mittelwerk` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/L%C3%BCneburg_Heath` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-1-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[12] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-2-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[13] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-1-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[14] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-2-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/geography.json -> sources[15] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-4-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-01-part-i-beyond-the-zero.json (“Part I: Beyond the Zero”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-1-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-01-part-i-beyond-the-zero.json (“Part I: Beyond the Zero”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-01-part-i-beyond-the-zero.json (“Part I: Beyond the Zero”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-2-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-01-part-i-beyond-the-zero.json (“Part I: Beyond the Zero”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-1-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-02-part-ii-un-perm-au-casino-hermann-goerin.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-2-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-02-part-ii-un-perm-au-casino-hermann-goerin.json (“Part II: Un Perm’ au Casino Hermann Goering”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-03-part-iii-in-the-zone.json (“Part III: In the Zone”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-03-part-iii-in-the-zone.json (“Part III: In the Zone”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-2-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-03-part-iii-in-the-zone.json (“Part III: In the Zone”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Herero_and_Nama_genocide` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-03-part-iii-in-the-zone.json (“Part III: In the Zone”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-1-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-03-part-iii-in-the-zone.json (“Part III: In the Zone”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Potsdam_Conference` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-04-part-iv-the-counterforce.json (“Part IV: The Counterforce”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-4-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-04-part-iv-the-counterforce.json (“Part IV: The Counterforce”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-1-summary/` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-04-part-iv-the-counterforce.json (“Part IV: The Counterforce”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Sheet `gravitys-rainbow-timeline` | data/gravitys-rainbow-timeline/vol-04-part-iv-the-counterforce.json (“Part IV: The Counterforce”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-1-summary/` |
| Sheet `gravitys-rainbow-phase` | data/gravitys-rainbow-phase/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gravity%27s_Rainbow` |
| Plate `gravitys-rainbow` | data/plates/pynchon.json -> gravitys-rainbow.sources[1] (1-based #2; cited by #3 (I · the White Visitation: Two ways of reading a cluster), #5 (I · recollection: A house in another country), #7 (I · Christmas: A congregation in wartime), #20 (IV · 00000: Gottfried’s enclosure)) | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/summary/` |
| Plate `gravitys-rainbow` | data/plates/pynchon.json -> gravitys-rainbow.sources[43] (1-based #44; cited by #21 (IV · Orpheus: An unfinished invitation)) | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-4-summary/` |
| Plate `gravitys-rainbow` | data/plates/pynchon.json -> gravitys-rainbow.sources[44] (1-based #45; cited by #4 (I · the camera: Before the beach), #6 (I · Darlene: An encounter and a strike)) | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-1-summary/` |
| Plate `gravitys-rainbow` | data/plates/pynchon.json -> gravitys-rainbow.sources[45] (1-based #46; cited by #8 (II · Casino: A rescue with spectators), #9 (II · materials: A name planted), #10 (II · departure: Slipping the watchers), #11 (II · Switzerland: A transaction in records)) | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-2-summary/` |
| Plate `gravitys-rainbow` | data/plates/pynchon.json -> gravitys-rainbow.sources[46] (1-based #47; cited by #12 (III · train to Nordhausen: The file reopened), #14 (III · Dora: The cost of development)) | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-1-summary/` |
| Plate `gravitys-rainbow` | data/plates/pynchon.json -> gravitys-rainbow.sources[47] (1-based #48; cited by #15 (III · the Zone: A disputed passenger), #16 (III · the barge: A rescue changes the task)) | `supersummary.com` | `https://www.supersummary.com/gravitys-rainbow/part-3-section-2-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/gravitys-rainbow.json`, create `.scratch/gravitys-rainbow/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~62 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `gravitys-rainbow` | `land` | `orig` | **P2 (thin)** | `103,768 B` | `74,602 B` | `135,825 B` | `0.967` | 11 | 4 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org; … |
| `gravitys-rainbow-timeline` | `timeline:cycle` | `orig` | **P2 (thin)** | `68,625 B` | `53,907 B` | `68,539 B` | `1.000` | 11 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `gravitys-rainbow-phase` | `diagram:phase-space` | `orig` | **P2 (thin)** | `26,973 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `gravitys-rainbow` — Wartime London & The Zone (1944–1945) (P2, `land`)

- **Directory:** `data/gravitys-rainbow/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Equirectangular Western and Central European Theater chart (1944–1945, spanning 6.5° W to 19.5° E and 42.6° N to 55.8° N; scale bar calibrated near mid-latitude Germany) tracing Thomas Pynchon’s Gravity’s Rainbow from V-2 bombarded London (ACHTUNG offices, Pirate Prentice’s Chelsea maisonette, St. Veronica’s Hospital) …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `103,768 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `66` | `>= 8` | ok | PASS |
| `stops` | `256` | `>= 40` | ok | PASS |
| `passages` | `83` | `>= 18` | ok | PASS |
| `sources` | `12` | `>= 5` | ok | PASS |
| `relief` | `44` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (9 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 28 (17 major) · estimates: 9 · regions: 10 · titles: 32 · details: 21 · rivers: 21, hills: 9, ridges: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `gr-01.json` | Part I: Beyond the Zero | 16 | 50 | 0 | 14 | **NO `route.visits` — add cited visits** |
| `gr-02.json` | Part II: Un Perm’ au Casino Hermann Goering | 12 | 48 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `gr-03.json` | Part III: In the Zone | 23 | 113 | 0 | 14 | **NO `route.visits` — add cited visits** |
| `gr-04.json` | Part IV: The Counterforce | 15 | 45 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `gravitys-rainbow` (17 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 2 of 16 in “Part I: Beyond the Zero”: Brigadier Ernest Pudding, Gottfried ; 1 of 23 in “Part III: In the Zone”: Byron the Bulb ; 1 of 15 in “Part IV: The Counterforce”: Captain Weissmann (Blicero)
- **LOOK: Source never cited** (`3`): 4 entries in the sources of “Part I: Beyond the Zero”: 5 https://en.wikipedia.org/wiki/Operation_Backfire_(World_War_II), 6 https://en.wikip ; 3 entries in the sources of “Part II: Un Perm’ au Casino Hermann Goering”: 3 https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Cen ; 4 entries in the sources of “Part IV: The Counterforce”: 3 https://en.wikipedia.org/wiki/Peenem%C3%BCnde_Army_Research_Center, 4 https://en.
- **LOOK: Long note** (`7`): the sheet’s note is 165 words ; the note of “Tyrone Slothrop” in “Part I: Beyond the Zero” is 54 words ; the note of “Pirate Prentice” in “Part I: Beyond the Zero” is 56 words *(+4 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`3`): “apparatus” in 2 places: the note of “Edward Pointsman” in “Part II: Un Perm’ au Casino Hermann Goering”, the note of “Osbie Feel” in “Part  ; “dossier” in 1 place: the note of “Tyrone Slothrop” in “Part III: In the Zone” ; “witness” in 4 places: the note of “Vaslav Tchitcherine” in “Part III: In the Zone”, the note of “Geli Tripping” in “Part III: In the Zone”,
- **LOOK: Straight quotes** (`1`): 3 texts: “Pirate's Maisonette (Chelsea)”, “St. Veronica's Hospital”, “Nice / Cap d'Antibes”

**Visual Quality & Composition Standard for `gravitys-rainbow` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `gravitys-rainbow`:**
1. **Eradicate all 46 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gravitys-rainbow.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `103,768 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Part I: Beyond the Zero”, “Part II: Un Perm’ au Casino Hermann Goering”, “Part III: In the Zone”, “Part IV: The Counterforce”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (17 total: Journey with one stop, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `gravitys-rainbow-phase` — Gravity's Rainbow · Two Maps & the Excluded Middle (P2, `diagram:phase-space`)

- **Directory:** `data/gravitys-rainbow-phase/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:phase-space`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Thomas Pynchon — Two Maps, Pavlovian Binary (0/1), Poisson Squares & the Excluded Middle (GR 64)
- **Current Sheet Note:** Epistemic phase-space plate grounded in Thomas Pynchon’s Gravity’s Rainbow (Part I, Beyond the Zero) and Nina Engelhardt’s mathematical gloss on GR 64: asks what happens when a character asks a map for more than it records. Charts Bloat’s literal photograph of Slothrop’s star-marked office wall, Edward Pointsman’s bina…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `26,973 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `26,973 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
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
| `vectors` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `legend` | Support | `6` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |
| `strip.milestones` | Support | `5` | `>= 1` | PASS | Synchronized bottom milestone strip anchoring phase transitions to chapter locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 16, populated layers: 9/9.

**Current `tools/review.js` Findings on `gravitys-rainbow-phase` (12 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`4`): “Thomas Pynchon — Two Maps, Pavlovian Binary (0/1), Poisso…” is 14 words ; “III · FROM WALL INSCRIPTION TO MATHEMATICAL REFUSAL (PART…” is 11 words ; “HOW COPYING, BINARY CAUSATION, POISSON DISTRIBUTION & CRI…” is 9 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`8`): “analytical” in 1 place: the kicker of “Gravity's Rainbow · Two Maps & the Excluded Middle” ; “archetype” in 1 place: the footerRight of “GRAVITY’S RAINBOW: TWO MAPS & THE EXCLUDED MIDDLE” ; “archival” in 1 place: “Archival Copy (Bloat)” *(+5 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `gravitys-rainbow-phase` (`diagram:phase-space`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `gravitys-rainbow-phase`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gravitys-rainbow.json`.
2. **Protect hard `p25` byte floor**: currently `26,973 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (12 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `gravitys-rainbow-timeline` — Gravity's Rainbow · Timeline (P2, `timeline:cycle`)

- **Directory:** `data/gravitys-rainbow-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Repeating / looped temporal architecture (`timeline:cycle`): distinguishes iterations/cycles clearly while cross-linking causal echoes across loops.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`
- **Current Sheet Note:** Part IV retells a spring launch after the September scenes. The dates for Dora distinguish Pökler’s fictional visit from the liberation by US forces.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `68,625 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `45` | `>= 28` | ok | PASS |
| `tracks` | `6` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `20` routes / `99` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `17` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 45, tracks: 6, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-part-i-beyond-the-zero.json` | Part I: Beyond the Zero | 6 | 24 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-02-part-ii-un-perm-au-casino-hermann-goerin.json` | Part II: Un Perm’ au Casino Hermann Goering | 3 | 15 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-03-part-iii-in-the-zone.json` | Part III: In the Zone | 4 | 36 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-04-part-iv-the-counterforce.json` | Part IV: The Counterforce | 7 | 24 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `gravitys-rainbow-timeline` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 4 entries in geography.sources: 1 https://gravitys-rainbow.pynchonwiki.com/, 2 https://en.wikipedia.org/wiki/V-2_rocket, 3 https://en.wikipe
- **LOOK: Long caption** (`1`): “Part II: Un Perm’ au Casino Hermann Goering · Arc” is 9 words
- **LOOK: Jargon** (`1`): “dossier” in 4 places: “The Zürich Dossier”, the note of “The Zürich Dossier”, the note of “Part II: Un Perm’ au Casino Hermann Goering · Ar

**Visual Quality & Composition Standard for `gravitys-rainbow-timeline` (`timeline:cycle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `gravitys-rainbow-timeline`:**
1. **Eradicate all 26 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/gravitys-rainbow.json`.
2. **Protect hard `p25` byte floor**: currently `68,625 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Part I: Beyond the Zero”, “Part II: Un Perm’ au Casino Hermann Goering”, “Part III: In the Zone”, “Part IV: The Counterforce”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/gravitys-rainbow.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/gravitys-rainbow.json` **COMPLETELY REPLACES** the work's object in `data/plates/pynchon.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `gravitys-rainbow` (`data/plates/pynchon.json`)
- **Current metrics:** 21 events, 48 sources, 31 places, 0 routes, 42 links.
- **Current `focus`:** The London map has an author, a photographer and several incompatible readers. A second map can place a station or memorial without locating a private encounter, proving causation or filling a gap in anyone’s memory.
- **Current `limit`:** Page references follow the Viking and Penguin concordance. The GeoNames radii give a sense of scale around London landmarks and memorials at Dora and Ellrich. The critical calendar leaves a second launch and the instant after the broken word open.
- **Blocked URLs to eradicate (6):** `https://www.supersummary.com/gravitys-rainbow/part-1-summary/`, `https://www.supersummary.com/gravitys-rainbow/part-2-summary/`, `https://www.supersummary.com/gravitys-rainbow/part-3-section-1-summary/`, `https://www.supersummary.com/gravitys-rainbow/part-3-section-2-summary/`, `https://www.supersummary.com/gravitys-rainbow/part-4-summary/`, `https://www.supersummary.com/gravitys-rainbow/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/gravitys-rainbow patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/pynchon.json`, `data/plates/pynchon.json`, `docs/readings/pynchon.md`, and every existing file in `data/gravitys-rainbow/`, `data/gravitys-rainbow-timeline/`, `data/gravitys-rainbow-phase/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/gravitys-rainbow/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/gravitys-rainbow/`, `data/gravitys-rainbow-phase/`, `data/gravitys-rainbow-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/gravitys-rainbow.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/gravitys-rainbow.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: gravitys-rainbow (land)
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow/map.json --out .scratch/gravitys-rainbow/full
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow/map.json --crop 0,0,700,480 --out .scratch/gravitys-rainbow/nw
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow/map.json --crop 700,0,700,480 --out .scratch/gravitys-rainbow/ne
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow/map.json --crop 0,480,700,480 --out .scratch/gravitys-rainbow/sw
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow/map.json --crop 700,480,700,480 --out .scratch/gravitys-rainbow/se
/usr/bin/python3 tools/preview.py gravitys-rainbow --reader --out .scratch/gravitys-rainbow/reader
# Sheet: gravitys-rainbow-phase (diagram:phase-space)
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-phase/map.json --out .scratch/gravitys-rainbow-phase/full
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-phase/map.json --crop 0,0,700,480 --out .scratch/gravitys-rainbow-phase/nw
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-phase/map.json --crop 700,0,700,480 --out .scratch/gravitys-rainbow-phase/ne
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-phase/map.json --crop 0,480,700,480 --out .scratch/gravitys-rainbow-phase/sw
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-phase/map.json --crop 700,480,700,480 --out .scratch/gravitys-rainbow-phase/se
/usr/bin/python3 tools/preview.py gravitys-rainbow-phase --reader --out .scratch/gravitys-rainbow-phase/reader
# Sheet: gravitys-rainbow-timeline (timeline:cycle)
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-timeline/map.json --out .scratch/gravitys-rainbow-timeline/full
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-timeline/map.json --crop 0,0,700,480 --out .scratch/gravitys-rainbow-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-timeline/map.json --crop 700,0,700,480 --out .scratch/gravitys-rainbow-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-timeline/map.json --crop 0,480,700,480 --out .scratch/gravitys-rainbow-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/gravitys-rainbow-timeline/map.json --crop 700,480,700,480 --out .scratch/gravitys-rainbow-timeline/se
/usr/bin/python3 tools/preview.py gravitys-rainbow-timeline --reader --out .scratch/gravitys-rainbow-timeline/reader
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
}' gravitys-rainbow gravitys-rainbow-timeline gravitys-rainbow-phase

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/gravitys-rainbow/map.json
/usr/bin/node tools/check.js --spec data/gravitys-rainbow-timeline/map.json
/usr/bin/node tools/check.js --spec data/gravitys-rainbow-phase/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/gravitys-rainbow/map.json --json
/usr/bin/node tools/review.js --spec data/gravitys-rainbow-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/gravitys-rainbow-phase/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/gravitys-rainbow.test.js

# 8. Validate patches/gravitys-rainbow.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/gravitys-rainbow.json","utf8"));
if(p.group!=="gravitys-rainbow")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/gravitys-rainbow.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/pynchon.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `gravitys-rainbow` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gravitys-rainbow-phase` (`diagram:phase-space`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gravitys-rainbow-timeline` (`timeline:cycle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `gravitys-rainbow`:** Complete replacement plate submitted in `patches/gravitys-rainbow.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/gravitys-rainbow/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/gravitys-rainbow.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/gravitys-rainbow.json` (NEVER `tools/kit/write.js` or shared register files).
