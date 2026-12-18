# Plan 043: Hyperion Cantos (`hyperion`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `043 / 146` |
| **Source Group** | `hyperion` (Hyperion Cantos) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **5 total** (**5 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **69 file occurrence(s)** across 27 unique sheet URL(s), 3 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/hyperion.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/hyperion.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/hyperion-web/` | **P2 (thin)** | `geography.json` (13.9 KiB), `map.json` (0.4 KiB), `passages.json` (25.0 KiB), `places.json` (9.9 KiB) | `50,347 B` |
| `data/hyperion/` | **P0 (stub)** | `geography.json` (5.2 KiB), `land.json` (13.8 KiB), `map.json` (0.4 KiB), `passages.json` (9.2 KiB), `places.json` (10.1 KiB) | `39,670 B` |
| `data/hyperion-genealogy/` | **P1 (thin)** | `geography.json` (34.0 KiB), `lineages.json` (3.1 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB) | `38,794 B` |
| `data/hyperion-timeline/` | **P2 (thin)** | `geography.json` (56.8 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-hyperion.json` (3.4 KiB), `vol-02-the-fall-of-hyperion.json` (3.7 KiB), `vol-03-endymion.json` (2.5 KiB), `vol-04-the-rise-of-endymion.json` (2.6 KiB) | `71,684 B` |
| `data/hyperion-epistemic/` | **P2 (thin)** | `geography.json` (25.1 KiB), `map.json` (0.6 KiB) | `26,262 B` |

- **Group Focused Test(s):** `tests/hyperion.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/hyperion.json` (write `{"group":"hyperion"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/hyperion.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`hyperion-web`** (`stars`): preserve sheet ID `hyperion-web`, book title(s) [“Hyperion”, “The Fall of Hyperion”, “Endymion”, “The Rise of Endymion”], and every valid existing ID (29 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hyperion`** (`land`): preserve sheet ID `hyperion`, book title(s) [“Hyperion”, “The Fall of Hyperion”, “Endymion”, “The Rise of Endymion”], and every valid existing ID (17 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hyperion-genealogy`** (`genealogy`): preserve sheet ID `hyperion-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (24 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hyperion-timeline`** (`timeline:cycle`): preserve sheet ID `hyperion-timeline`, book title(s) [“Hyperion”, “The Fall of Hyperion”, “Endymion”, “The Rise of Endymion”], and every valid existing ID (44 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`hyperion-epistemic`** (`diagram:epistemic`): preserve sheet ID `hyperion-epistemic`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `hyperion` | Hyperion | Dan Simmons | Hyperion Cantos | `direct` | `hyperion` / Hyperion | 10 / 10 | clean |
| 2 | `the-fall-of-hyperion` | The Fall of Hyperion | Dan Simmons | Hyperion | `direct` | `hyperion-web` / The Fall of Hyperion | 10 / 10 | **BLOCKED — MUST REPLACE** |
| 3 | `endymion` | Endymion | Dan Simmons | Hyperion Cantos | `direct` | `hyperion` / Endymion | 11 / 11 | clean |
| 4 | `the-rise-of-endymion` | The Rise of Endymion | Dan Simmons | Endymion | `direct` | `hyperion-web` / The Rise of Endymion | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `hyperion` — *Hyperion*
- **`work.field` (clean):** `Habitats and boundaries` — Penguin Random House Higher Education · Hyperion, prologue excerpt (<https://penguinrandomhousehighereducation.com/book/?isbn=9780307781888>)

#### `the-fall-of-hyperion` — *The Fall of Hyperion*
- **BLOCKED `work.field` (MUST FIX via `patches/hyperion.json`):** Category `Encounters and relationships` currently cites `SuperSummary · Plot summary, Hoyt’s death and Duré’s return` (https://www.supersummary.com/the-fall-of-hyperion/summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/memory.md` prose update in `.scratch/report.md`.

#### `endymion` — *Endymion*
- **`work.field` (clean):** `Encounters and relationships` — Dan Simmons · Endymion, chapter 2 · Everand ebook preview (<https://www.everand.com/book/769547914/Endymion>)

#### `the-rise-of-endymion` — *The Rise of Endymion*
- **`work.field` (clean):** `Kinds and names` — Jules Otero’s PhD Research Vault · About Alien Fauna, Ouster pod excerpt, p. 836 (<https://otero-dissertation-reading-vault.netlify.app/primary-bibliography/3-simmons/2-2-the-rise-of-endymion/>)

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
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/dual-delay.json` | 17.0 KiB | JSON keys: title, targets[3], summary, confidence, scope, conventions{4}, sources[10], citations[10], analyses[2] |
| `research/chronology/dual-delay.md` | 10.3 KiB | How old is the news, how old is the traveler? · Firefall · Hyperion Cantos · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/orbital-systems.json` | 40.9 KiB | JSON keys: title, summary, targets[5], confidence, baseline, citations[10], sheets[2], selfCheck |
| `research/companions-v2/orbital-systems.md` | 5.6 KiB | Which paths survive a change of era? · Which bodies orbit what? · Who can still cross? · Renderer and controls |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-witnesses.json` | 39.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-witnesses.md` | 5.1 KiB | Recognition, interpretation and testimony · Odyssey · Four ways to recognise a returning man · Mrs Dalloway · The crowd reads two signs · Hyperion · Seven selected, one suspected · Blindsight · Rules, meaning and the observer |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (26, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`, `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Hyperion%20Dan%20Simmons` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 69 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `hyperion-web` | data/hyperion-web/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-web` | data/hyperion-web/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-web` | data/hyperion-web/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-web` | data/hyperion-web/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-web` | data/hyperion-web/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-01.json (“Hyperion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-01.json (“Hyperion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-02.json (“The Fall of Hyperion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-02.json (“The Fall of Hyperion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-03.json (“Endymion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-03.json (“Endymion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-04.json (“The Rise of Endymion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-web` | data/hyperion-web/books/web-04.json (“The Rise of Endymion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion` | data/hyperion/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion` | data/hyperion/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion` | data/hyperion/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion` | data/hyperion/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion` | data/hyperion/books/hyp-01.json (“Hyperion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion` | data/hyperion/books/hyp-02.json (“The Fall of Hyperion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion` | data/hyperion/books/hyp-02.json (“The Fall of Hyperion”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion` | data/hyperion/books/hyp-03.json (“Endymion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion` | data/hyperion/books/hyp-04.json (“The Rise of Endymion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion` | data/hyperion/books/hyp-04.json (“The Rise of Endymion”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[8] | `supersummary.com` | `https://www.supersummary.com/hyperion/character-list/` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/hyperion/chapter-6-epilogue-summary/` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/the-fall-of-hyperion/summary/` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[8] | `supersummary.com` | `https://www.supersummary.com/hyperion/character-list/` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[9] | `supersummary.com` | `https://www.supersummary.com/hyperion/chapter-6-epilogue-summary/` |
| Sheet `hyperion-genealogy` | data/hyperion-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[17] | `supersummary.com` | `https://www.supersummary.com/the-fall-of-hyperion/summary/` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[8] | `supersummary.com` | `https://www.supersummary.com/the-fall-of-hyperion/summary/` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/endymion/summary/` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-01-hyperion.json (“Hyperion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-01-hyperion.json (“Hyperion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-01-hyperion.json (“Hyperion”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-01-hyperion.json (“Hyperion”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-01-hyperion.json (“Hyperion”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-02-the-fall-of-hyperion.json (“The Fall of Hyperion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-02-the-fall-of-hyperion.json (“The Fall of Hyperion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-02-the-fall-of-hyperion.json (“The Fall of Hyperion”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-02-the-fall-of-hyperion.json (“The Fall of Hyperion”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-02-the-fall-of-hyperion.json (“The Fall of Hyperion”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-03-endymion.json (“Endymion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-03-endymion.json (“Endymion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-03-endymion.json (“Endymion”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-04-the-rise-of-endymion.json (“The Rise of Endymion”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-04-the-rise-of-endymion.json (“The Rise of Endymion”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Endymion_(Simmons_novel)` |
| Sheet `hyperion-timeline` | data/hyperion-timeline/vol-04-the-rise-of-endymion.json (“The Rise of Endymion”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Sheet `hyperion-epistemic` | data/hyperion-epistemic/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Sheet `hyperion-epistemic` | data/hyperion-epistemic/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_Cantos` |
| Plate `hyperion` | data/plates/memory.json -> hyperion.sources[1] (1-based #2; cited by #9 (Scholar’s Tale: A daughter’s illness), #10 (Scholar’s Tale: The cost of a morning)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)` |
| Plate `the-fall-of-hyperion` | data/plates/memory.json -> the-fall-of-hyperion.sources[0] (1-based #1; cited by #1 (Opening: A constructed witness), #2 (Sandstorm: Hoyt enters), #3 (Sandstorm: A wound), #4 (Sandstorm: An unsuccessful intervention), #5 (Aftermath: An unexpected return), #6 (Poet’s detour: A manuscript resumes), #7 (Poet’s detour: A seizure)) | `supersummary.com` | `https://www.supersummary.com/the-fall-of-hyperion/summary/` |
| Plate `the-fall-of-hyperion` | data/plates/memory.json -> the-fall-of-hyperion.sources[1] (1-based #2; cited by #8 (Opening of the Tombs: Two ages together), #10 (Crossing: A father follows)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)` |
| Plate `the-rise-of-endymion` | data/plates/memory.json -> the-rise-of-endymion.sources[1] (1-based #2; cited by #3 (Proclamation: A different papal name), #4 (Disclosure: A life already lived), #6 (Shared Moment: An experience in common), #7 (Escape: The first destination), #8 (Return: An intermediate stop), #9 (Return: The onward crossing)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Rise_of_Endymion` |
| Work `the-fall-of-hyperion` field | data/works/memory.json -> the-fall-of-hyperion.field (“Encounters and relationships”) | `supersummary.com` | `https://www.supersummary.com/the-fall-of-hyperion/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/hyperion.json`, create `.scratch/hyperion/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~102 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **5 atlas sheet(s)** (**5 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `hyperion-web` | `stars` | `orig` | **P2 (thin)** | `50,347 B` | `42,365 B` | `62,881 B` | `1.000` | 5 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `hyperion` | `land` | `orig` | **P0 (stub)** | `39,670 B` | `74,602 B` | `135,825 B` | `1.000` | 5 | 2 deficit(s): dirBytes: 39670 < historical p25 74602; weak_citation: en.wikipedia.org |
| `hyperion-genealogy` | `genealogy` | `orig` | **P1 (thin)** | `38,794 B` | `40,861 B` | `55,608 B` | `1.000` | 8 | 3 deficit(s): dirBytes: 38794 < historical p25 40861; weak_citation: en.wikipedia.org; … |
| `hyperion-timeline` | `timeline:cycle` | `orig` | **P2 (thin)** | `71,684 B` | `53,907 B` | `68,539 B` | `1.000` | 7 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `hyperion-epistemic` | `diagram:epistemic` | `orig` | **P2 (thin)** | `26,262 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `hyperion` — Hyperion (P0, `land`)

- **Directory:** `data/hyperion/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Illustrative planetary relief map of Hyperion across all four novels of Dan Simmons’s Hyperion Cantos (2732–3014 AD). Because Simmons describes continental relationships, rivers, and biomes narratively without an official coordinate grid, every location is schematic (allEstimated: true). Equus holds the northern Valley…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `39,670 B` | **`74,602 B`** (p50: `135,825 B`) | **+34,932 B needed** | **FAIL** |
| `routes` | `66` | `>= 8` | ok | PASS |
| `stops` | `271` | `>= 40` | ok | PASS |
| `passages` | `61` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `20` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `5` (5 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 39670 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 17 (7 major) · estimates: 7 · regions: 8 · titles: 19 · details: 18 · rivers: 7, hills: 6, ridges: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/hyp-01.json` | Hyperion | 18 | 128 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/hyp-02.json` | The Fall of Hyperion | 17 | 61 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/hyp-03.json` | Endymion | 16 | 47 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/hyp-04.json` | The Rise of Endymion | 15 | 35 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `hyperion` (8 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 2 of 18 in “Hyperion”: Theo Lane, Meina Gladstone ; 1 of 17 in “The Fall of Hyperion”: Joseph Severn ; 3 of 16 in “Endymion”: Rhadamanth Nemes, Pope Julius XIV, Cardinal Lourdusamy *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 1 place: “Jade Tomb”
- **LOOK: Jargon** (`2`): “vector” in 1 place: the limits of “Endymion” ; “witness” in 1 place: the note of “Martin Silenus” in “The Rise of Endymion”
- **LOOK: Straight quotes** (`1`): 3 texts: “Poets' City”, “Sad King Billy's Villa”, “Poets' City & Northern Flame Forests”

**Visual Quality & Composition Standard for `hyperion` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `hyperion`:**
1. **Eradicate all 10 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/hyperion.json`.
2. **Meet hard historical `p25` byte floor (+34,932 B minimum, from 39,670 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Hyperion”, “The Fall of Hyperion”, “Endymion”, “The Rise of Endymion”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (8 total: Journey with one stop, Place no journey visits, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `hyperion-genealogy` — Hyperion Cantos · Genealogy (P1, `genealogy`)

- **Directory:** `data/hyperion-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** The diagram follows Rachel Weintraub’s transformation into Moneta, the family of Brawne Lamia and Johnny, and the Consul’s descent from Siri and Merin. Two cruciforms tie the fates of priests Paul Duré and Lenar Hoyt together.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `38,794 B` | **`40,861 B`** (p50: `55,608 B`) | **+2,067 B needed** | **FAIL** |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `21` | `>= 20` | ok | PASS |
| `sources` | `20` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `38,794 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 38794 < historical p25 40861`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 24, unions: 6, houses: 5, edges: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 4 | 21 | 0 | 20 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `hyperion-genealogy` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 1 entry in geography.sources: 0 https://en.wikipedia.org/wiki/Hyperion_Cantos ; 7 entries in the sources of “Lineages & Key Threads”: 0 https://en.wikipedia.org/wiki/Hyperion_Cantos, 8 https://www.supersummary.com/hyperi
- **LOOK: Jargon** (`2`): “ontological” in 1 place: “Keats Cybrids & Aenea Ontological” ; “witness” in 1 place: the note of “Raul Endymion”

**Visual Quality & Composition Standard for `hyperion-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `hyperion-genealogy`:**
1. **Eradicate all 16 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/hyperion.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Meet hard historical `p25` byte floor (+2,067 B minimum, from 38,794 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `hyperion-epistemic` — Hyperion Cantos · Seven Selected, One Suspected (P2, `diagram:epistemic`)

- **Directory:** `data/hyperion-epistemic/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:epistemic`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Who Knows Which Pilgrim to Suspect? — Procedural Selection, Set-Bound Suspicion, Consul Reflection & Ouster Scope (Hyperion · Prologue)
- **Current Sheet Note:** Maps the exact epistemic boundaries available in the Prologue of Dan Simmons’s Hyperion (Penguin Random House excerpt, ISBN 9780307781888). Contrasts the procedural certainty of choosing seven pilgrims (Shrike Church selection confirmed by the All Thing) against the intelligence caveat that at least one Ouster agent si…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `26,262 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `26,262 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:epistemic` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `containers` | Support | `5` | `>= 1` | PASS | Nested or overlapping Euler epistemic containers (who knows what, hidden vs shared spaces) (minimum 1). |
| `entities` | **Core** | `12` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `transfers` | Support | `8` | `>= 1` | PASS | Directional knowledge/secret disclosure vectors crossing container boundaries with locators (minimum 1). |
| `tiers` | Support | `3` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `key.boundaries` | Support | `3` | `>= 1` | PASS | Legend entries defining container boundary stroke styles and epistemic certainty tiers (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 5/5.

**Current `tools/review.js` Findings on `hyperion-epistemic` (5 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “Who Knows Which Pilgrim to Suspect? — Procedural Selectio…” is 16 words ; “Lower bound only (>=1) — no agent count or name” is 9 words
- **LOOK: Jargon** (`3`): “archetype” in 1 place: the footerRight of “Hyperion · Seven Selected, One Suspected” ; “epistemic” in 4 places: the sheet’s note, the kicker of “Hyperion Cantos · Seven Selected, One Suspected”, the footerRight of “Hyperion · S ; “ledger” in 2 places: the ledgerTitle of “Hyperion · Seven Selected, One Suspected”, “Three-Tier Prologue Confidence Ledger”

**Visual Quality & Composition Standard for `hyperion-epistemic` (`diagram:epistemic`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `hyperion-epistemic`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/hyperion.json`.
2. **Protect hard `p25` byte floor**: currently `26,262 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (5 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `hyperion-timeline` — Hyperion Cantos · Timeline (P2, `timeline:cycle`)

- **Directory:** `data/hyperion-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Repeating / looped temporal architecture (`timeline:cycle`): distinguishes iterations/cycles clearly while cross-linking causal echoes across loops.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`
- **Current Sheet Note:** Read across the Fall for public history. Follow the links for journeys that cross it. Era widths are schematic and the far future has no fixed date.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `71,684 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `44` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `19` | `>= 4` | ok | PASS |
| `routes / stops` | `20` routes / `145` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `14` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 44, tracks: 5, links: 19.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-hyperion.json` | Hyperion | 6 | 33 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `vol-02-the-fall-of-hyperion.json` | The Fall of Hyperion | 6 | 43 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-03-endymion.json` | Endymion | 4 | 34 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-04-the-rise-of-endymion.json` | The Rise of Endymion | 4 | 35 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `hyperion-timeline` (6 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`5`): 2 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Hyperion_Cantos, 5 https://hyperioncantos.fandom.com/wiki/Timeline ; 2 entries in the sources of “Hyperion”: 0 https://en.wikipedia.org/wiki/Hyperion_Cantos, 2 https://www.penguinrandomhouse.com/books/167466/e ; 1 entry in the sources of “The Fall of Hyperion”: 0 https://en.wikipedia.org/wiki/Hyperion_Cantos *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “vector” in 3 places: the date of “Return to the Tethys”, the note of “Return to the Tethys”, the note of “Flight begins”

**Visual Quality & Composition Standard for `hyperion-timeline` (`timeline:cycle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `hyperion-timeline`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/hyperion.json`.
2. **Protect hard `p25` byte floor**: currently `71,684 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Hyperion”, “The Fall of Hyperion”, “Endymion”, “The Rise of Endymion”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `hyperion-web` — The Web of Worlds (P2, `stars`)

- **Directory:** `data/hyperion-web/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Schematic galactic chart of Dan Simmons’s Hyperion Cantos spanning 2732–3014 AD across the Hegemony WorldWeb, the Fall of the Farcasters, and the Pax Imperium. Because Farcaster portals collapsed interstellar distance to a single step while Hawking-drive voyages incurred relativistic time-debt, stellar positions are sc…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `50,347 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `76` | `>= 10` | ok | PASS |
| `stops` | `345` | `>= 45` | ok | PASS |
| `passages` | `131` | `>= 15` | ok | PASS |
| `sources` | `11` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 29 (17 major) · estimates: 7 · regions: 7 · titles: 10 · details: 19.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/web-01.json` | Hyperion | 19 | 76 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/web-02.json` | The Fall of Hyperion | 19 | 73 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/web-03.json` | Endymion | 18 | 96 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/web-04.json` | The Rise of Endymion | 20 | 100 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `hyperion-web` (11 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 1 of 19 in “Hyperion”: The Shrike ; 2 of 19 in “The Fall of Hyperion”: Martin Silenus, Het Masteen ; 3 of 18 in “Endymion”: Pope Julius XIV, Martin Silenus, Father Glaucus *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`2`): the note of “Raul Endymion” in “The Rise of Endymion” is 49 words ; the note of “Aenea” in “The Rise of Endymion” is 49 words
- **LOOK: Jargon** (`4`): “regime” in 1 place: the note of “Sergeant Gregorius” in “The Rise of Endymion” ; “topology” in 1 place: “Schematic · Farcaster & Hawking-Drive Topology” ; “vector” in 6 places: “Renaissance Vector”, the limits of “Endymion”, the note of “Endymion Flight Party” in “Endymion” and 3 more *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 7 texts: “God's Grove”, “Barnard's World”, “Barnard's World” and 4 more

**Visual Quality & Composition Standard for `hyperion-web` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `hyperion-web`:**
1. **Eradicate all 13 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/hyperion.json`.
2. **Protect hard `p25` byte floor**: currently `50,347 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Hyperion”, “The Fall of Hyperion”, “Endymion”, “The Rise of Endymion”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (11 total: Journey with one stop, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/hyperion.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/hyperion.json` **COMPLETELY REPLACES** the work's object in `data/plates/memory.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `hyperion` (`data/plates/memory.json`)
- **Current metrics:** 10 events, 2 sources, 3 places, 0 routes, 6 links.
- **Current `focus`:** Gladstone’s message contains three different lists. Seven have permission to travel, two are named to the Consul, and the intelligence warning supplies no name at all.
- **Current `limit`:** The prologue establishes a proposed rendezvous. The Scholar’s Tale supplies Rachel’s history through her father. Later explanations of her future are outside this volume.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Hyperion_(Simmons_novel)`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-fall-of-hyperion` (`data/plates/memory.json`)
- **Current metrics:** 10 events, 3 sources, 3 places, 0 routes, 7 links.
- **Current `focus`:** Two returns take different forms at the Tombs. Hoyt’s body produces another priest, while Sol sees two ages of his daughter together.
- **Current `limit`:** A scene summary supplies the intercut accounts. Sol’s order of encounter differs from Rachel’s life order. Neither priest nor daughter represents a second biological lineage.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/The_Fall_of_Hyperion_(novel)`, `https://www.supersummary.com/the-fall-of-hyperion/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-rise-of-endymion` (`data/plates/memory.json`)
- **Current metrics:** 10 events, 4 sources, 5 places, 3 routes, 6 links.
- **Current `focus`:** A papal name hides a succession of deaths. A disclosure on T’ien Shan hides a meeting that has happened for Aenea and lies ahead for Raul.
- **Current `limit`:** The opening identifies Julius XIV. The later travels rely on scene accounts. The shared experience of Aenea’s death crosses worlds without specifying a traveller’s course.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Rise_of_Endymion`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/hyperion patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/hyperion-web/`, `data/hyperion/`, `data/hyperion-genealogy/`, `data/hyperion-timeline/`, `data/hyperion-epistemic/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/hyperion/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/hyperion/`, `data/hyperion-genealogy/`, `data/hyperion-epistemic/`, `data/hyperion-timeline/`, `data/hyperion-web/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/hyperion.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/hyperion.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: hyperion (land)
/usr/bin/python3 tools/preview.py --spec data/hyperion/map.json --out .scratch/hyperion/full
/usr/bin/python3 tools/preview.py --spec data/hyperion/map.json --crop 0,0,700,480 --out .scratch/hyperion/nw
/usr/bin/python3 tools/preview.py --spec data/hyperion/map.json --crop 700,0,700,480 --out .scratch/hyperion/ne
/usr/bin/python3 tools/preview.py --spec data/hyperion/map.json --crop 0,480,700,480 --out .scratch/hyperion/sw
/usr/bin/python3 tools/preview.py --spec data/hyperion/map.json --crop 700,480,700,480 --out .scratch/hyperion/se
/usr/bin/python3 tools/preview.py hyperion --reader --out .scratch/hyperion/reader
# Sheet: hyperion-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/hyperion-genealogy/map.json --out .scratch/hyperion-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/hyperion-genealogy/map.json --crop 0,0,700,480 --out .scratch/hyperion-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/hyperion-genealogy/map.json --crop 700,0,700,480 --out .scratch/hyperion-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/hyperion-genealogy/map.json --crop 0,480,700,480 --out .scratch/hyperion-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/hyperion-genealogy/map.json --crop 700,480,700,480 --out .scratch/hyperion-genealogy/se
/usr/bin/python3 tools/preview.py hyperion-genealogy --reader --out .scratch/hyperion-genealogy/reader
# Sheet: hyperion-epistemic (diagram:epistemic)
/usr/bin/python3 tools/preview.py --spec data/hyperion-epistemic/map.json --out .scratch/hyperion-epistemic/full
/usr/bin/python3 tools/preview.py --spec data/hyperion-epistemic/map.json --crop 0,0,700,480 --out .scratch/hyperion-epistemic/nw
/usr/bin/python3 tools/preview.py --spec data/hyperion-epistemic/map.json --crop 700,0,700,480 --out .scratch/hyperion-epistemic/ne
/usr/bin/python3 tools/preview.py --spec data/hyperion-epistemic/map.json --crop 0,480,700,480 --out .scratch/hyperion-epistemic/sw
/usr/bin/python3 tools/preview.py --spec data/hyperion-epistemic/map.json --crop 700,480,700,480 --out .scratch/hyperion-epistemic/se
/usr/bin/python3 tools/preview.py hyperion-epistemic --reader --out .scratch/hyperion-epistemic/reader
# Sheet: hyperion-timeline (timeline:cycle)
/usr/bin/python3 tools/preview.py --spec data/hyperion-timeline/map.json --out .scratch/hyperion-timeline/full
/usr/bin/python3 tools/preview.py --spec data/hyperion-timeline/map.json --crop 0,0,700,480 --out .scratch/hyperion-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/hyperion-timeline/map.json --crop 700,0,700,480 --out .scratch/hyperion-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/hyperion-timeline/map.json --crop 0,480,700,480 --out .scratch/hyperion-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/hyperion-timeline/map.json --crop 700,480,700,480 --out .scratch/hyperion-timeline/se
/usr/bin/python3 tools/preview.py hyperion-timeline --reader --out .scratch/hyperion-timeline/reader
# Sheet: hyperion-web (stars)
/usr/bin/python3 tools/preview.py --spec data/hyperion-web/map.json --out .scratch/hyperion-web/full
/usr/bin/python3 tools/preview.py --spec data/hyperion-web/map.json --crop 0,0,700,480 --out .scratch/hyperion-web/nw
/usr/bin/python3 tools/preview.py --spec data/hyperion-web/map.json --crop 700,0,700,480 --out .scratch/hyperion-web/ne
/usr/bin/python3 tools/preview.py --spec data/hyperion-web/map.json --crop 0,480,700,480 --out .scratch/hyperion-web/sw
/usr/bin/python3 tools/preview.py --spec data/hyperion-web/map.json --crop 700,480,700,480 --out .scratch/hyperion-web/se
/usr/bin/python3 tools/preview.py hyperion-web --reader --out .scratch/hyperion-web/reader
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
}' hyperion-web hyperion hyperion-genealogy hyperion-timeline hyperion-epistemic

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/hyperion-web/map.json
/usr/bin/node tools/check.js --spec data/hyperion/map.json
/usr/bin/node tools/check.js --spec data/hyperion-genealogy/map.json
/usr/bin/node tools/check.js --spec data/hyperion-timeline/map.json
/usr/bin/node tools/check.js --spec data/hyperion-epistemic/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/hyperion-web/map.json --json
/usr/bin/node tools/review.js --spec data/hyperion/map.json --json
/usr/bin/node tools/review.js --spec data/hyperion-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/hyperion-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/hyperion-epistemic/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/hyperion.test.js

# 8. Validate patches/hyperion.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/hyperion.json","utf8"));
if(p.group!=="hyperion")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/hyperion.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `hyperion` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `hyperion-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `hyperion-epistemic` (`diagram:epistemic`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `hyperion-timeline` (`timeline:cycle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `hyperion-web` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `hyperion`:** Complete replacement plate submitted in `patches/hyperion.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-fall-of-hyperion`:** Complete replacement plate submitted in `patches/hyperion.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-rise-of-endymion`:** Complete replacement plate submitted in `patches/hyperion.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `the-fall-of-hyperion` `field`:** Blocked URL replaced in `patches/hyperion.json` (preserving category `Encounters and relationships`) with matching `docs/readings/memory.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/hyperion/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/hyperion.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/hyperion.json` (NEVER `tools/kit/write.js` or shared register files).
