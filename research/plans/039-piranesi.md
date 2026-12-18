# Plan 039: Piranesi (`piranesi`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `039 / 146` |
| **Source Group** | `piranesi` (Piranesi) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **51 file occurrence(s)** across 34 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/piranesi.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/piranesi.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/piranesi/` | **P2 (thin)** | `geography.json` (384.5 KiB), `land.json` (0.0 KiB), `map.json` (0.4 KiB), `passages.json` (13.4 KiB), `piranesi.json` (19.9 KiB), `places.json` (12.7 KiB) | `441,235 B` |
| `data/piranesi-timeline/` | **P0 (stub)** | `geography.json` (32.7 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB), `vol-01-piranesi.json` (4.6 KiB) | `38,935 B` |
| `data/piranesi-epistemic/` | **P2 (thin)** | `geography.json` (27.7 KiB), `map.json` (0.7 KiB) | `29,093 B` |
| `data/piranesi-concordance/` | **P1 (thin)** | `geography.json` (21.9 KiB), `map.json` (0.4 KiB) | `22,895 B` |

- **Group Focused Test(s):** `tests/piranesi.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/piranesi.json` (write `{"group":"piranesi"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/piranesi.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`piranesi`** (`elevation`): preserve sheet ID `piranesi`, book title(s) [“Piranesi”], and every valid existing ID (27 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`piranesi-timeline`** (`timeline:clock`): preserve sheet ID `piranesi-timeline`, book title(s) [“Piranesi”], and every valid existing ID (29 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`piranesi-epistemic`** (`diagram:epistemic`): preserve sheet ID `piranesi-epistemic`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`piranesi-concordance`** (`diagram:concordance`): preserve sheet ID `piranesi-concordance`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `piranesi` | Piranesi | Susanna Clarke | British labyrinth fantasy | `direct` | `piranesi` / Piranesi | 15 / 15 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `piranesi` — *Piranesi*
- **Research question:** How do the lost pages of Piranesi’s journal find their way back through the House?
- **`work.field` (clean):** `Encounters and relationships` — Clarke · first day of the ninth month, Times of India excerpt (<https://timesofindia.indiatimes.com/life-style/books/features/exclusive-excerpt-piranesi-by-susanna-clarke/articleshow/78364526.cms>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **44 linked research file(s)**:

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
| `research/chronology/clock-piranesi.json` | 11.6 KiB | JSON keys: title, targets[2], summary, confidence, journals[10], yearCandidates[7], readings[4], joins[2], tests[4], limits[4] |
| `research/chronology/clock-piranesi.md` | 2.3 KiB | Piranesi / Date the journal before dating the House · A reversible conversion · A different clock for each record |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/craft/print-editions.json` | 49.1 KiB | JSON keys: title, targets[5], summary, confidence, sources[18], citations[18], conventions{4}, evidence[4], plans[3], examples[5] |
| `research/craft/print-editions.md` | 9.5 KiB | From a settled view to a measured wall folio · One master, three compositions · Freeze the dynamic reading · Press and proof · A wall from smaller sheets · What the archive can claim |
| `research/diagrams-v3/plan-section.json` | 41.7 KiB | JSON keys: title, grammar, number, summary, confidence, targets[3], baseline, citations[8], schema{5}, datasets[3] |
| `research/diagrams-v3/plan-section.md` | 9.0 KiB | 15 · Plan and section · Three reading tests · Contract · Layout and rendering · Navigation, access and print · Reproduce |

**Additional linked research files (26, grouped by directory):**
- `research/diagrams/`: `plates-transitions.json`, `plates-transitions.md`
- `research/diagrams-v4/`: `topology.json`, `topology.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/studies-v2/`: `impossible.json`, `impossible.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `thresholds-oracles.json`, `thresholds-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Piranesi%20Susanna%20Clarke` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 51 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `piranesi` | data/piranesi/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Piranesi_(novel)` |
| Sheet `piranesi` | data/piranesi/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giovanni_Battista_Piranesi` |
| Sheet `piranesi` | data/piranesi/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Battersea_Park` |
| Sheet `piranesi` | data/piranesi/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Whalley_Range,_Manchester` |
| Sheet `piranesi` | data/piranesi/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Manchester_Town_Hall` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Piranesi_(novel)` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Susanna_Clarke` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giovanni_Battista_Piranesi` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/piranesi/` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Battersea_Park` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Whalley_Range,_Manchester` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Manchester_Town_Hall` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-4` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[15] | `supersummary.com` | `https://www.supersummary.com/piranesi/part-4/` |
| Sheet `piranesi` | data/piranesi/piranesi.json (“Piranesi”) -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-6` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Piranesi_(novel)` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Susanna_Clarke` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[3] | `supersummary.com` | `https://www.supersummary.com/piranesi/` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-1` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-2` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-3` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-4` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[11] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-5` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-6` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-7` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/characters` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/piranesi/part-4/` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/geography.json -> sources[18] | `supersummary.com` | `https://www.supersummary.com/piranesi/important-quotes/` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[0] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-1` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[1] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-5` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-6` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-7` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-3` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-4` |
| Sheet `piranesi-timeline` | data/piranesi-timeline/vol-01-piranesi.json (“Piranesi”) -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/characters` |
| Sheet `piranesi-epistemic` | data/piranesi-epistemic/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Piranesi_(novel)` |
| Sheet `piranesi-epistemic` | data/piranesi-epistemic/geography.json -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-4` |
| Sheet `piranesi-epistemic` | data/piranesi-epistemic/geography.json -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-5` |
| Sheet `piranesi-epistemic` | data/piranesi-epistemic/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-6` |
| Sheet `piranesi-epistemic` | data/piranesi-epistemic/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-7` |
| Sheet `piranesi-concordance` | data/piranesi-concordance/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Piranesi_(novel)` |
| Sheet `piranesi-concordance` | data/piranesi-concordance/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Susanna_Clarke` |
| Sheet `piranesi-concordance` | data/piranesi-concordance/geography.json -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi` |
| Sheet `piranesi-concordance` | data/piranesi-concordance/geography.json -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-5` |
| Plate `piranesi` | data/plates/memory.json -> piranesi.sources[1] (1-based #2; cited by #5 (Part 4 · p. 132: First inference)) | `supersummary.com` | `https://www.supersummary.com/piranesi/important-quotes/` |
| Plate `piranesi` | data/plates/memory.json -> piranesi.sources[2] (1-based #3; cited by #6 (Part 4: Colour as evidence)) | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-4` |
| Plate `piranesi` | data/plates/memory.json -> piranesi.sources[3] (1-based #4; cited by #7 (Part 5 · recovered interview: A date restored), #8 (Part 5 · recovered interview: The order of disclosure)) | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-5` |
| Plate `piranesi` | data/plates/memory.json -> piranesi.sources[5] (1-based #6; cited by #10 (Part 6: Second warning)) | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-6` |
| Plate `piranesi` | data/plates/memory.json -> piranesi.sources[9] (1-based #10; cited by #14 (Part 7 · 26 November 2018: A report after return), #15 (Part 7: A later visit)) | `litcharts.com` | `https://www.litcharts.com/lit/piranesi/part-7` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/piranesi.json`, create `.scratch/piranesi/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~104 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `piranesi` | `elevation` | `orig` | **P2 (thin)** | `441,235 B` | `203,295 B` | `292,050 B` | `1.000` | 11 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `piranesi-timeline` | `timeline:clock` | `orig` | **P0 (stub)** | `38,935 B` | `53,907 B` | `68,539 B` | `1.000` | 14 | 4 deficit(s): dirBytes: 38935 < historical p25 53907; weak_citation: en.wikipedia.org; … |
| `piranesi-epistemic` | `diagram:epistemic` | `orig` | **P2 (thin)** | `29,093 B` | `23,148 B` | `29,005 B` | `1.000` | 5 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |
| `piranesi-concordance` | `diagram:concordance` | `orig` | **P1 (thin)** | `22,895 B` | `23,148 B` | `29,005 B` | `1.000` | 4 | 3 deficit(s): dirBytes: 22895 < historical p25 23148; weak_citation: en.wikipedia.org; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `piranesi-timeline` — Piranesi · Timeline (P0, `timeline:clock`)

- **Directory:** `data/piranesi-timeline/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** Matthew’s account of entering the House survives in pieces. Piranesi reads it years after the visit, just before the four tides meet.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `38,935 B` | **`53,907 B`** (p50: `68,539 B`) | **+14,972 B needed** | **FAIL** |
| `events` | `29` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `71` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `19` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `14` | `0` | **remove 14 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 38935 < historical p25 53907`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 29, tracks: 3, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-piranesi.json` | Piranesi | 6 | 71 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `piranesi-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Piranesi_(novel), 1 https://en.wikipedia.org/wiki/Susanna_Clarke, 2 https://
- **LOOK: Straight quotes** (`1`): 1 text: “Piranesi's Named Years”

**Visual Quality & Composition Standard for `piranesi-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `piranesi-timeline`:**
1. **Eradicate all 21 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/piranesi.json`.
2. **Meet hard historical `p25` byte floor (+14,972 B minimum, from 38,935 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Piranesi”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `piranesi-concordance` — Piranesi · The torn pages · Scene index (P1, `diagram:concordance`)

- **Directory:** `data/piranesi-concordance/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:concordance`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** How does a gull’s nest restore an interview from years before?
- **Current Sheet Note:** The seven published parts follow the order of disclosure. Journal 2 belongs to the story. The interview in Battersea took place in 2012, years before Piranesi recovered the pages. Scene locators are inferred unless marked otherwise.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `22,895 B` | **`23,148 B`** (p50: `29,005 B`) | **+253 B needed** | **FAIL** |
| `dirBytes` (structural) | `22,895 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:concordance` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `motifs` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Tracked recurring lexical terms, symbols, or structural motifs with token rules. |
| `excerpts` | Support | `4` | `>= 1` | PASS | Short calibrated primary-text passage references/locators powering the excerpt bar (minimum 1). |
| `anchors` | Support | `7` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `units` | Support | `7` | `>= 1` | PASS | Calibrated textual units (chapters, letters, cantos, acts) forming concordance columns (minimum 1). |
| `cells` | Support | `49` | `>= 1` | PASS | Unit × motif occurrence cells with positional token-offset ticks and counts (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 22895 < historical p25 23148`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 5/5.

**Current `tools/review.js` Findings on `piranesi-concordance` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Piranesi_(novel), 1 https://en.wikipedia.org/wiki/Susanna_Clarke, 2 https://
- **LOOK: Long caption** (`2`): “How does a gull’s nest restore an interview from years be…” is 11 words ; “How does a gull’s nest restore an interview from years be…” is 11 words
- **LOOK: Jargon** (`1`): “audit” in 1 place: the note of “erasure / trace”

**Visual Quality & Composition Standard for `piranesi-concordance` (`diagram:concordance`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `piranesi-concordance`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/piranesi.json`.
2. **Meet hard historical `p25` byte floor (+253 B minimum, from 22,895 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `piranesi` — The House (P2, `elevation`)

- **Directory:** `data/piranesi/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `sorcerers-house`, `elder-race` (421,735 B), `stormlight` (419,986 B)
- **Current Sheet Note:** Multi-panel Piranesian architectural cross-section of The House (Upper Cloud Halls, Middle Halls with their statues & western vista to infinity, Lower Imprisoned Ocean & Drowned Halls) paired with an octagonal eight-axis planimetric key and The Other World (Modern Britain & Casale del Pino, Perugia). From the First Sou…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `441,235 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `399` | `>= 350` | ok | PASS |
| `routes` | `18` | `>= 6` | ok | PASS |
| `stops` | `132` | `>= 30` | ok | PASS |
| `passages` | `69` | `>= 15` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 27 (12 major) · estimates: 11 · regions: 11 · titles: 30 · details: 21 · structures: 399, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `piranesi.json` | Piranesi | 18 | 132 | 3 | 18 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `piranesi` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 2 of 18 in “Piranesi”: The Folded-Up Child (#15), The Fish-Leather Man (People of the Alcove)
- **LOOK: Long note** (`10`): the note of “Piranesi (Matthew Rose Sorensen)” in “Piranesi” is 202 words ; the note of “Valentine Ketterley (The Other)” in “Piranesi” is 58 words ; the note of “Sarah Raphael (16)” in “Piranesi” is 80 words *(+7 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “canonical” in 2 places: the limits of “Piranesi”, the note of “The Albatross” in “Piranesi” ; “trajectory” in 3 places: the note of “Sylvia D’Agostino” in “Piranesi”, the note of “Stanley Ovenden” in “Piranesi”, the note of “Maurizio
- **LOOK: Straight quotes** (`1`): 1 text: “Ketterley's House (Battersea)”

**Visual Quality & Composition Standard for `piranesi` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `piranesi`:**
1. **Eradicate all 16 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/piranesi.json`.
2. **Protect hard `p25` byte floor**: currently `441,235 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `piranesi-epistemic` — Piranesi · The Sixteen & Memory Ledger (P2, `diagram:epistemic`)

- **Directory:** `data/piranesi-epistemic/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:epistemic`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** The Sixteen People, Overlapping Worlds, Excised Journals & Reconstructed Memory (1987–2019)
- **Current Sheet Note:** Reconciles Piranesi’s devout cosmology of The House and his numbered roster of Sixteen People (#1–#16) against empirical British chronology (1987–2019), Laurence Arne-Sayles’s occult circle, and Matthew Rose Sorensen’s excised 2012 journals.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,093 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `29,093 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `10` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:epistemic` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `containers` | Support | `7` | `>= 1` | PASS | Nested or overlapping Euler epistemic containers (who knows what, hidden vs shared spaces) (minimum 1). |
| `entities` | **Core** | `13` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `transfers` | Support | `6` | `>= 1` | PASS | Directional knowledge/secret disclosure vectors crossing container boundaries with locators (minimum 1). |
| `tiers` | Support | `3` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `key.boundaries` | Support | `3` | `>= 1` | PASS | Legend entries defining container boundary stroke styles and epistemic certainty tiers (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 5/5.

**Current `tools/review.js` Findings on `piranesi-epistemic` (7 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “The Sixteen People, Overlapping Worlds, Excised Journals…” is 10 words ; “Cult victims among the skeletons (#3, #4 & 1987)” is 8 words
- **LOOK: Jargon** (`4`): “archetype” in 1 place: the footerRight of “Piranesi · The Sixteen & Memory Ledger” ; “audit” in 1 place: the ledgerTitle of “Piranesi · The Sixteen & Memory Ledger” ; “canonical” in 1 place: the footerLeft of “Piranesi · The Sixteen & Memory Ledger” *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 1 text: “The House & Piranesi's Cosmology”

**Visual Quality & Composition Standard for `piranesi-epistemic` (`diagram:epistemic`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `piranesi-epistemic`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/piranesi.json`.
2. **Protect hard `p25` byte floor**: currently `29,093 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/piranesi.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/piranesi.json` **COMPLETELY REPLACES** the work's object in `data/plates/memory.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `piranesi` (`data/plates/memory.json`)
- **Current metrics:** 15 events, 10 sources, 3 places, 0 routes, 6 links.
- **Current `focus`:** The opening flood teaches the reader to distinguish observation from prediction. When a much larger wave arrives, the warning can be read, erased, replaced and finally drowned out.
- **Current `limit`:** Interview time and recovery time differ. The November 2018 entry dates an account after the crossing. The surviving pages cannot convert all House years into outside dates.
- **Blocked URLs to eradicate (5):** `https://www.litcharts.com/lit/piranesi/part-4`, `https://www.litcharts.com/lit/piranesi/part-5`, `https://www.litcharts.com/lit/piranesi/part-6`, `https://www.litcharts.com/lit/piranesi/part-7`, `https://www.supersummary.com/piranesi/important-quotes/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/piranesi patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/piranesi/`, `data/piranesi-timeline/`, `data/piranesi-epistemic/`, `data/piranesi-concordance/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/piranesi/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/piranesi-timeline/`, `data/piranesi-concordance/`, `data/piranesi/`, `data/piranesi-epistemic/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/piranesi.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/piranesi.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: piranesi-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/piranesi-timeline/map.json --out .scratch/piranesi-timeline/full
/usr/bin/python3 tools/preview.py --spec data/piranesi-timeline/map.json --crop 0,0,700,480 --out .scratch/piranesi-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/piranesi-timeline/map.json --crop 700,0,700,480 --out .scratch/piranesi-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/piranesi-timeline/map.json --crop 0,480,700,480 --out .scratch/piranesi-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/piranesi-timeline/map.json --crop 700,480,700,480 --out .scratch/piranesi-timeline/se
/usr/bin/python3 tools/preview.py piranesi-timeline --reader --out .scratch/piranesi-timeline/reader
# Sheet: piranesi-concordance (diagram:concordance)
/usr/bin/python3 tools/preview.py --spec data/piranesi-concordance/map.json --out .scratch/piranesi-concordance/full
/usr/bin/python3 tools/preview.py --spec data/piranesi-concordance/map.json --crop 0,0,700,480 --out .scratch/piranesi-concordance/nw
/usr/bin/python3 tools/preview.py --spec data/piranesi-concordance/map.json --crop 700,0,700,480 --out .scratch/piranesi-concordance/ne
/usr/bin/python3 tools/preview.py --spec data/piranesi-concordance/map.json --crop 0,480,700,480 --out .scratch/piranesi-concordance/sw
/usr/bin/python3 tools/preview.py --spec data/piranesi-concordance/map.json --crop 700,480,700,480 --out .scratch/piranesi-concordance/se
/usr/bin/python3 tools/preview.py piranesi-concordance --reader --out .scratch/piranesi-concordance/reader
# Sheet: piranesi (elevation)
/usr/bin/python3 tools/preview.py --spec data/piranesi/map.json --out .scratch/piranesi/full
/usr/bin/python3 tools/preview.py --spec data/piranesi/map.json --crop 0,0,700,480 --out .scratch/piranesi/nw
/usr/bin/python3 tools/preview.py --spec data/piranesi/map.json --crop 700,0,700,480 --out .scratch/piranesi/ne
/usr/bin/python3 tools/preview.py --spec data/piranesi/map.json --crop 0,480,700,480 --out .scratch/piranesi/sw
/usr/bin/python3 tools/preview.py --spec data/piranesi/map.json --crop 700,480,700,480 --out .scratch/piranesi/se
/usr/bin/python3 tools/preview.py piranesi --reader --out .scratch/piranesi/reader
# Sheet: piranesi-epistemic (diagram:epistemic)
/usr/bin/python3 tools/preview.py --spec data/piranesi-epistemic/map.json --out .scratch/piranesi-epistemic/full
/usr/bin/python3 tools/preview.py --spec data/piranesi-epistemic/map.json --crop 0,0,700,480 --out .scratch/piranesi-epistemic/nw
/usr/bin/python3 tools/preview.py --spec data/piranesi-epistemic/map.json --crop 700,0,700,480 --out .scratch/piranesi-epistemic/ne
/usr/bin/python3 tools/preview.py --spec data/piranesi-epistemic/map.json --crop 0,480,700,480 --out .scratch/piranesi-epistemic/sw
/usr/bin/python3 tools/preview.py --spec data/piranesi-epistemic/map.json --crop 700,480,700,480 --out .scratch/piranesi-epistemic/se
/usr/bin/python3 tools/preview.py piranesi-epistemic --reader --out .scratch/piranesi-epistemic/reader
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
}' piranesi piranesi-timeline piranesi-epistemic piranesi-concordance

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/piranesi/map.json
/usr/bin/node tools/check.js --spec data/piranesi-timeline/map.json
/usr/bin/node tools/check.js --spec data/piranesi-epistemic/map.json
/usr/bin/node tools/check.js --spec data/piranesi-concordance/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/piranesi/map.json --json
/usr/bin/node tools/review.js --spec data/piranesi-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/piranesi-epistemic/map.json --json
/usr/bin/node tools/review.js --spec data/piranesi-concordance/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/piranesi.test.js

# 8. Validate patches/piranesi.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/piranesi.json","utf8"));
if(p.group!=="piranesi")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/piranesi.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `piranesi-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `piranesi-concordance` (`diagram:concordance`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `piranesi` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `piranesi-epistemic` (`diagram:epistemic`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `piranesi`:** Complete replacement plate submitted in `patches/piranesi.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/piranesi/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/piranesi.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/piranesi.json` (NEVER `tools/kit/write.js` or shared register files).
