# Plan 098: The Cemetery of Forgotten Books (`zafon`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `098 / 146` |
| **Source Group** | `zafon` (The Cemetery of Forgotten Books) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.975`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **3 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **93 file occurrence(s)** across 46 unique sheet URL(s), 3 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/zafon.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/zafon.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/zafon/` | **P1 (thin)** | `angels-game.json` (12.9 KiB), `geography.json` (2.9 KiB), `labyrinth-of-the-spirits.json` (16.4 KiB), `land.json` (150.5 KiB), `map.json` (0.5 KiB), `passages.json` (7.2 KiB), `places.json` (17.6 KiB), `prisoner-of-heaven.json` (10.8 KiB), `shadow-of-the-wind.json` (17.2 KiB) | `241,587 B` |
| `data/zafon-genealogy/` | **P1 (thin)** | `geography.json` (33.5 KiB), `lineages.json` (4.6 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `39,751 B` |
| `data/zafon-timeline/` | **P2 (thin)** | `geography.json` (58.2 KiB), `map.json` (0.5 KiB), `places.json` (0.4 KiB), `vol-01-the-shadow-of-the-wind.json` (3.3 KiB), `vol-02-the-angels-game.json` (2.2 KiB), `vol-03-the-prisoner-of-heaven.json` (3.1 KiB), `vol-04-the-labyrinth-of-the-spirits.json` (3.2 KiB) | `72,636 B` |
| `data/zafon-epistemic/` | **P2 (thin)** | `geography.json` (27.2 KiB), `map.json` (0.6 KiB) | `28,492 B` |

- **Group Focused Test(s):** `tests/zafon.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/zafon.json` (write `{"group":"zafon"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/zafon.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`zafon`** (`land`): preserve sheet ID `zafon`, book title(s) [“The Shadow of the Wind”, “The Angel’s Game”, “The Prisoner of Heaven”, “The Labyrinth of the Spirits”], and every valid existing ID (39 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`zafon-genealogy`** (`genealogy`): preserve sheet ID `zafon-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (23 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`zafon-timeline`** (`timeline:warp`): preserve sheet ID `zafon-timeline`, book title(s) [“The Shadow of the Wind”, “The Angel’s Game”, “The Prisoner of Heaven”, “The Labyrinth of the Spirits”], and every valid existing ID (47 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`zafon-epistemic`** (`diagram:epistemic`): preserve sheet ID `zafon-epistemic`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-shadow-of-the-wind` | The Shadow of the Wind | Carlos Ruiz Zafón | The Cemetery of Forgotten Books | `direct` | `zafon` / The Shadow of the Wind | 10 / 10 | clean |
| 2 | `the-angels-game` | The Angel's Game | Carlos Ruiz Zafón | The Cemetery of Forgotten Books | `direct` | `zafon` / The Angel’s Game | 9 / 9 | **BLOCKED — MUST REPLACE** |
| 3 | `the-prisoner-of-heaven` | The Prisoner of Heaven | Carlos Ruiz Zafón | The Cemetery of Forgotten Books | `direct` | `zafon` / The Prisoner of Heaven | 11 / 11 | clean |
| 4 | `the-labyrinth-of-the-spirits` | The Labyrinth of the Spirits | Carlos Ruiz Zafón | The Cemetery of Forgotten Books | `direct` | `zafon` / The Labyrinth of the Spirits | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-shadow-of-the-wind` — *The Shadow of the Wind*
- **`work.field` (clean):** `Another question` — Penguin Random House · chapter 1 excerpt, Daniel and his father examine the imprint (<https://www.penguinrandomhouse.com/articles/the-shadow-of-the-wind-excerpt/>)

#### `the-angels-game` — *The Angel's Game*
- **BLOCKED `work.field` (MUST FIX via `patches/zafon.json`):** Category `Development and transformation` currently cites `SuperSummary · Plot summary, frozen lake and 1945 epilogue` (https://www.supersummary.com/the-angels-game/summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Development and transformation`, and write the matching one-line `docs/readings/memory.md` prose update in `.scratch/report.md`.

#### `the-prisoner-of-heaven` — *The Prisoner of Heaven*
- **`work.field` (clean):** `Another question` — The Prisoner of Heaven · Lucia Graves translation, Phoenix excerpt, part one, chapter 3, pp. 9–10 (<https://media.public.gr/Books-PDF/9781780222851-0944290.pdf>)

#### `the-labyrinth-of-the-spirits` — *The Labyrinth of the Spirits*
- **`work.field` (clean):** `Another question` — Editorial Planeta · El libro de Daniel, chapter 1, p. 11 · Spanish excerpt (<https://www.carlosruizzafon.com/descargas_web/primer_capitol/Fragmento-EL_LABERINTO_DE_LOS_ESPIRITUS.pdf#page=6>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **46 linked research file(s)**:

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
| `research/chronology/order-frames.json` | 15.0 KiB | JSON keys: title, targets[5], summary, confidence, scope, evidenceKey{4}, sources[10], citations[10], claims[9], identityBindings[2] |
| `research/chronology/order-frames.md` | 7.3 KiB | Names, objects and the dates inside books · Three ways of preserving sequence · Evidence by passage · Tests · Source key |
| `research/chronology/projections.json` | 25.3 KiB | JSON keys: title, targets[5], confidence, summary, snapshot, evidence, basis, baseline{5}, sources[9], correction{9} |
| `research/chronology/projections.md` | 2.8 KiB | Two orders, five plots and a chapter inversion · A reproducible correction · Reading tests |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/zafon-genealogy.json` | 41.7 KiB | JSON keys: title, baseline, summary, confidence, id, proposedId, targets[3], citations[4], access, nodes[27] |
| `research/companions-v2/zafon-genealogy.md` | 4.3 KiB | The Cemetery of Forgotten Books / The porter’s son and the two birth years · Start at San Gabriel · Reopen the birth date · Keep names attached to their witnesses |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |

**Additional linked research files (28, grouped by directory):**
- `research/diagrams-v2/`: `plates-traces.json`, `plates-traces.md`
- `research/genealogy/`: `form-windows.json`, `form-windows.md`, `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Shadow%20of%20the%20Wind%20Carlos%20Ruiz%20Zaf%C3%B3n` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 93 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `zafon` | data/zafon/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon` | data/zafon/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Wind` |
| Sheet `zafon` | data/zafon/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Angel%27s_Game` |
| Sheet `zafon` | data/zafon/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Prisoner_of_Heaven` |
| Sheet `zafon` | data/zafon/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Labyrinth_of_the_Spirits` |
| Sheet `zafon` | data/zafon/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Montju%C3%AFc_Castle` |
| Sheet `zafon` | data/zafon/shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Wind` |
| Sheet `zafon` | data/zafon/shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon` | data/zafon/angels-game.json (“The Angel’s Game”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Angel%27s_Game` |
| Sheet `zafon` | data/zafon/angels-game.json (“The Angel’s Game”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon` | data/zafon/angels-game.json (“The Angel’s Game”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |
| Sheet `zafon` | data/zafon/angels-game.json (“The Angel’s Game”) -> sources[8] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/important-quotes/` |
| Sheet `zafon` | data/zafon/angels-game.json (“The Angel’s Game”) -> sources[9] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1e78mov/discussion_the_labyrinth_of_the_spirits_the/` |
| Sheet `zafon` | data/zafon/prisoner-of-heaven.json (“The Prisoner of Heaven”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Prisoner_of_Heaven` |
| Sheet `zafon` | data/zafon/prisoner-of-heaven.json (“The Prisoner of Heaven”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Montju%C3%AFc_Castle` |
| Sheet `zafon` | data/zafon/prisoner-of-heaven.json (“The Prisoner of Heaven”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Labyrinth_of_the_Spirits` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Via_Laietana` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[6] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1ecvzkp/discussion_the_labyrinth_of_the_spirits_agnus_dei/` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[7] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1ei9csb/discussion_the_labyrinth_of_the_spirits_by_carlos/` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[9] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1e78mov/discussion_the_labyrinth_of_the_spirits_the/` |
| Sheet `zafon` | data/zafon/labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[11] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Wind` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Angel%27s_Game` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Prisoner_of_Heaven` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Labyrinth_of_the_Spirits` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[7] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/julian-carax` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[12] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/summary` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[15] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/penelope-aldaya` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[18] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/ricardo-aldaya-mr-aldaya` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[19] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/sophie-carax` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[20] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/antonio-fortuny` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/geography.json -> sources[22] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/jorge-aldaya` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Wind` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Angel%27s_Game` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Prisoner_of_Heaven` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Labyrinth_of_the_Spirits` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/summary` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[10] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/julian-carax` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[13] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[14] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/penelope-aldaya` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[15] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/ricardo-aldaya-mr-aldaya` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/sophie-carax` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/antonio-fortuny` |
| Sheet `zafon-genealogy` | data/zafon-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[18] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Wind` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Angel%27s_Game` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Prisoner_of_Heaven` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Labyrinth_of_the_Spirits` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Montju%C3%AFc_Castle` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/summary` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/part-3-chapter-15-epilogue/` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[15] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/julian-carax` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/ricardo-aldaya-mr-aldaya` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[17] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/penelope-aldaya` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[18] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/jorge-aldaya` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[28] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1ecvzkp/discussion_the_labyrinth_of_the_spirits_agnus_dei/` |
| Sheet `zafon-timeline` | data/zafon-timeline/geography.json -> sources[29] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1ei9csb/discussion_the_labyrinth_of_the_spirits_by_carlos/` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Wind` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[2] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/summary` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[4] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/julian-carax` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/ricardo-aldaya-mr-aldaya` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[6] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/penelope-aldaya` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-01-the-shadow-of-the-wind.json (“The Shadow of the Wind”) -> sources[7] | `litcharts.com` | `https://www.litcharts.com/lit/the-shadow-of-the-wind/characters/jorge-aldaya` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-02-the-angels-game.json (“The Angel’s Game”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-02-the-angels-game.json (“The Angel’s Game”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Angel%27s_Game` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-02-the-angels-game.json (“The Angel’s Game”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-02-the-angels-game.json (“The Angel’s Game”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/the-angels-game/part-3-chapter-15-epilogue/` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-03-the-prisoner-of-heaven.json (“The Prisoner of Heaven”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-03-the-prisoner-of-heaven.json (“The Prisoner of Heaven”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Prisoner_of_Heaven` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-03-the-prisoner-of-heaven.json (“The Prisoner of Heaven”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-04-the-labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-timeline` | data/zafon-timeline/vol-04-the-labyrinth-of-the-spirits.json (“The Labyrinth of the Spirits”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Labyrinth_of_the_Spirits` |
| Sheet `zafon-epistemic` | data/zafon-epistemic/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books` |
| Sheet `zafon-epistemic` | data/zafon-epistemic/geography.json -> sources[6] | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Plate `the-angels-game` | data/plates/memory.json -> the-angels-game.sources[0] (1-based #1; cited by #1 (Early career: A contract), #2 (Early career: An invented author), #3 (Early career: A private workplace), #6 (Cristina’s flight: A loss on the ice), #7 (Return: A photograph), #9 (Epilogue: The cost of a gift)) | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |
| Plate `the-angels-game` | data/plates/memory.json -> the-angels-game.sources[1] (1-based #2; cited by #4 (Act I · ch. 7: A name abandoned), #5 (Act I · ch. 24: Belief as a commission)) | `supersummary.com` | `https://www.supersummary.com/the-angels-game/important-quotes/` |
| Plate `the-labyrinth-of-the-spirits` | data/plates/memory.json -> the-labyrinth-of-the-spirits.sources[2] (1-based #3; cited by #5 (Agnus Dei: A witness)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1e78mov/discussion_the_labyrinth_of_the_spirits_the/` |
| Plate `the-labyrinth-of-the-spirits` | data/plates/memory.json -> the-labyrinth-of-the-spirits.sources[3] (1-based #4; cited by #6 (Isabella’s notebook: A requested delivery), #7 (Isabella’s notebook: Two fathers), #8 (A second message: Inside an angel)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1ecvzkp/discussion_the_labyrinth_of_the_spirits_agnus_dei/` |
| Plate `the-labyrinth-of-the-spirits` | data/plates/memory.json -> the-labyrinth-of-the-spirits.sources[4] (1-based #5; cited by #9 (Final encounter: An open door), #10 (After the release: An unrecognized death), #11 (Burial: A common grave)) | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1ei9csb/discussion_the_labyrinth_of_the_spirits_by_carlos/` |
| Plate `the-prisoner-of-heaven` | data/plates/memory.json -> the-prisoner-of-heaven.sources[1] (1-based #2; cited by #3 (Prison recollection: Writing under pressure), #4 (Prison recollection: A request), #5 (Prison recollection: Tea before escape), #6 (Prison recollection: In the sack), #8 (Later account: The news arrives), #10 (Same delivery: A variant year), #11 (Wedding · February 1958: An uncertain glimpse)) | `supersummary.com` | `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/` |
| Work `the-angels-game` field | data/works/memory.json -> the-angels-game.field (“Development and transformation”) | `supersummary.com` | `https://www.supersummary.com/the-angels-game/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/zafon.json`, create `.scratch/zafon/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~128 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **3 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `zafon` | `land` (survey) | `orig` | **P1 (thin)** | `241,587 B` | `74,602 B` | `135,825 B` | `0.975` | 13 | 4 deficit(s): passages: 27 < 30; weak_citation: en.wikipedia.org; … |
| `zafon-genealogy` | `genealogy` | `orig` | **P1 (thin)** | `39,751 B` | `40,861 B` | `55,608 B` | `1.000` | 15 | 4 deficit(s): dirBytes: 39751 < historical p25 40861; weak_citation: en.wikipedia.org; … |
| `zafon-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `72,636 B` | `53,907 B` | `68,539 B` | `1.000` | 16 | 4 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `zafon-epistemic` | `diagram:epistemic` | `orig` | **P2 (thin)** | `28,492 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `zafon` — Barcelona · 1917–1960s (P1, `land`, survey)

- **Directory:** `data/zafon/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.975` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-scale conformal survey of pre-1992 Barcelona (1917–1960s; tangent 41.388° N, 80 du/km = 12.5 m/du) depicting historic Port Vell, the Rompeolas breakwater, Somorrostro beachfront, industrial Poblenou along the Ramal de Marina coastal railway, and the pre-2004 Llobregat mouth. The right-hand column (x > 1060) houses…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `241,587 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `92` | `>= 8` | ok | PASS |
| `stops` | `551` | `>= 60` | ok | PASS |
| `passages` | `27` | `>= 30` | **+3 needed** | **FAIL** |
| `sources` | `23` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `13` | `0` | **remove 13 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `passages: 27 < 30`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 39 (22 major) · estimates: 37 · regions: 14 · titles: 16 · details: 36 · rivers: 5, hills: 0, ridges: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `shadow-of-the-wind.json` | The Shadow of the Wind | 25 | 173 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `angels-game.json` | The Angel’s Game | 22 | 123 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `prisoner-of-heaven.json` | The Prisoner of Heaven | 19 | 94 | 0 | 13 | **NO `route.visits` — add cited visits** |
| `labyrinth-of-the-spirits.json` | The Labyrinth of the Spirits | 26 | 161 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `zafon` (21 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 3 of 19 in “The Prisoner of Heaven”: Isaac Monfort, Bebo, Armando ; 1 of 26 in “The Labyrinth of the Spirits”: Isaac Monfort
- **LOOK: Place no journey visits** (`1`): 1 place: “La Barceloneta”
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “The Shadow of the Wind”: 4 https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books
- **LOOK: Long note** (`13`): the note of “Daniel Sempere” in “The Shadow of the Wind” is 86 words ; the note of “Fermín Romero de Torres” in “The Shadow of the Wind” is 63 words ; the note of “Beatriz Aguilar” in “The Shadow of the Wind” is 54 words *(+10 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`3`): “provenance” in 1 place: the note of “Isaac Monfort” in “The Prisoner of Heaven” ; “regime” in 3 places: the note of “Francisco Javier Fumero” in “The Shadow of the Wind”, the note of “Leandro Montalvo” in “The Labyrinth of ; “witness” in 1 place: the note of “Isaac Monfort” in “The Angel’s Game”
- **LOOK: Straight quotes** (`1`): 2 texts: “Plaça d'Espanya”, “L'Eixample”

**Visual Quality & Composition Standard for `zafon` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `zafon`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/zafon.json`.
2. **Author routed `passages` (+3 minimum, from 27 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Protect hard `p25` byte floor**: currently `241,587 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Shadow of the Wind”, “The Angel’s Game”, “The Prisoner of Heaven”, “The Labyrinth of the Spirits”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (21 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `zafon-genealogy` — The Cemetery of Forgotten Books · Genealogy (P1, `genealogy`)

- **Directory:** `data/zafon-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Follow the two generations of booksellers into Isabella’s account of Daniel’s birth. The novelist Julián Carax and the younger Julián Sempere have separate cards. The stolen sisters each appear once under both of their names.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `39,751 B` | **`40,861 B`** (p50: `55,608 B`) | **+1,110 B needed** | **FAIL** |
| `routes` | `5` | `>= 4` | ok | PASS |
| `stops` | `27` | `>= 20` | ok | PASS |
| `sources` | `28` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `39,751 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `15` | `0` | **remove 15 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 39751 < historical p25 40861`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 23, unions: 8, houses: 3, edges: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 5 | 27 | 0 | 26 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `zafon-genealogy` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 7 entries in geography.sources: 0 https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books, 1 https://en.wikipedia.org/wiki/The_Shadow_ ; 6 entries in the sources of “Lineages & Key Threads”: 0 https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books, 1 https://en.wikipedi

**Visual Quality & Composition Standard for `zafon-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `zafon-genealogy`:**
1. **Eradicate all 29 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/zafon.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 23 (aim >=24 where text supports); houses 3 (aim >=4); edges 9 (aim >=11)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Meet hard historical `p25` byte floor (+1,110 B minimum, from 39,751 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (2 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `zafon-epistemic` — The Cemetery of Forgotten Books · Nested Barcelona Testimonies (P2, `diagram:epistemic`)

- **Directory:** `data/zafon-epistemic/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:epistemic`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Who tells Daniel what happened to Carax?
- **Current Sheet Note:** Nuria Monfort’s manuscript takes Daniel back to 1936, when Miquel died carrying Carax’s passport. Later books change what Daniel knows of his own family. Read Fermín’s answer in 1957 beside Isabella’s notebook, recovered in 1960. The Paris date of 1992 belongs to the books.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `28,492 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `28,492 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:epistemic` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `containers` | Support | `6` | `>= 1` | PASS | Nested or overlapping Euler epistemic containers (who knows what, hidden vs shared spaces) (minimum 1). |
| `entities` | **Core** | `12` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `transfers` | Support | `10` | `>= 1` | PASS | Directional knowledge/secret disclosure vectors crossing container boundaries with locators (minimum 1). |
| `tiers` | Support | `3` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `key.boundaries` | Support | `3` | `>= 1` | PASS | Legend entries defining container boundary stroke styles and epistemic certainty tiers (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 5/5.

**Visual Quality & Composition Standard for `zafon-epistemic` (`diagram:epistemic`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `zafon-epistemic`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/zafon.json`.
2. **Protect hard `p25` byte floor**: currently `28,492 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 4: `zafon-timeline` — The Cemetery of Forgotten Books · Timeline (P2, `timeline:warp`)

- **Directory:** `data/zafon-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Across the page the novels follow publication order. Within each novel the arc follows the telling through memories, documents and returns to the present. The vertical scale approximates the dates described.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `72,636 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `47` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `13` | `>= 4` | ok | PASS |
| `routes / stops` | `16` routes / `107` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `30` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `16` | `0` | **remove 16 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 47, tracks: 4, links: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-shadow-of-the-wind.json` | The Shadow of the Wind | 4 | 36 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-02-the-angels-game.json` | The Angel’s Game | 3 | 17 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-03-the-prisoner-of-heaven.json` | The Prisoner of Heaven | 5 | 26 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-04-the-labyrinth-of-the-spirits.json` | The Labyrinth of the Spirits | 4 | 28 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `zafon-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 6 entries in geography.sources: 0 https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books, 1 https://en.wikipedia.org/wiki/The_Shadow_
- **LOOK: Jargon** (`2`): “provenance” in 1 place: the note of “A Parcel for Daniel” ; “witness” in 5 places: “Barcelona Witness Chains”, the limits of “The Shadow of the Wind”, the limits of “The Angel’s Game” and 2 more
- **LOOK: Straight quotes** (`1`): 1 text: “The Angel's Game”

**Visual Quality & Composition Standard for `zafon-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `zafon-timeline`:**
1. **Eradicate all 32 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/zafon.json`.
2. **Protect hard `p25` byte floor**: currently `72,636 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Shadow of the Wind”, “The Angel’s Game”, “The Prisoner of Heaven”, “The Labyrinth of the Spirits”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/zafon.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/zafon.json` **COMPLETELY REPLACES** the work's object in `data/plates/memory.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-angels-game` (`data/plates/memory.json`)
- **Current metrics:** 9 events, 3 sources, 4 places, 1 routes, 6 links.
- **Current `focus`:** A discarded commercial name and a child bearing the name of a lost woman bracket David’s work for Corelli. The narrator can provide a date for the meeting on the shore more readily than an independent witness.
- **Current `limit`:** Act references come from the English guides. The 1945 shore is David’s account, with no secure beach name. Cristina’s later identification is contested.
- **Blocked URLs to eradicate (2):** `https://www.supersummary.com/the-angels-game/important-quotes/`, `https://www.supersummary.com/the-angels-game/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-labyrinth-of-the-spirits` (`data/plates/memory.json`)
- **Current metrics:** 11 events, 5 sources, 6 places, 1 routes, 10 links.
- **Current `focus`:** At the opening door Daniel cannot make himself heard. Later a notebook and a concealed message reach him by two indirect paths and answer quite different questions about his father and his mother.
- **Current `limit`:** The dream follows the publisher’s Spanish excerpt. The later handovers and deaths depend on chapter accounts. The man released from the cell is alive at that point.
- **Blocked URLs to eradicate (3):** `https://www.reddit.com/r/bookclub/comments/1e78mov/discussion_the_labyrinth_of_the_spirits_the/`, `https://www.reddit.com/r/bookclub/comments/1ecvzkp/discussion_the_labyrinth_of_the_spirits_agnus_dei/`, `https://www.reddit.com/r/bookclub/comments/1ei9csb/discussion_the_labyrinth_of_the_spirits_by_carlos/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-prisoner-of-heaven` (`data/plates/memory.json`)
- **Current metrics:** 11 events, 3 sources, 7 places, 2 routes, 7 links.
- **Current `focus`:** A cup of tea, an escape and a later report have to be separated to understand what Fermín could know. Isaac’s account of a delivery has a similar gap between witness and date.
- **Current `limit`:** The Spanish transcription and English guide disagree about the year of a single New Year’s Eve delivery. The Spanish transcription’s editorial history is uncertain.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/the-prisoner-of-heaven-carlos-ruiz-zafon/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/zafon patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/zafon/`, `data/zafon-genealogy/`, `data/zafon-timeline/`, `data/zafon-epistemic/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/zafon/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/zafon/`, `data/zafon-genealogy/`, `data/zafon-epistemic/`, `data/zafon-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/zafon.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/zafon.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: zafon (land)
/usr/bin/python3 tools/preview.py --spec data/zafon/map.json --out .scratch/zafon/full
/usr/bin/python3 tools/preview.py --spec data/zafon/map.json --crop 0,0,700,480 --out .scratch/zafon/nw
/usr/bin/python3 tools/preview.py --spec data/zafon/map.json --crop 700,0,700,480 --out .scratch/zafon/ne
/usr/bin/python3 tools/preview.py --spec data/zafon/map.json --crop 0,480,700,480 --out .scratch/zafon/sw
/usr/bin/python3 tools/preview.py --spec data/zafon/map.json --crop 700,480,700,480 --out .scratch/zafon/se
/usr/bin/python3 tools/preview.py zafon --reader --out .scratch/zafon/reader
# Sheet: zafon-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/zafon-genealogy/map.json --out .scratch/zafon-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/zafon-genealogy/map.json --crop 0,0,700,480 --out .scratch/zafon-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/zafon-genealogy/map.json --crop 700,0,700,480 --out .scratch/zafon-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/zafon-genealogy/map.json --crop 0,480,700,480 --out .scratch/zafon-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/zafon-genealogy/map.json --crop 700,480,700,480 --out .scratch/zafon-genealogy/se
/usr/bin/python3 tools/preview.py zafon-genealogy --reader --out .scratch/zafon-genealogy/reader
# Sheet: zafon-epistemic (diagram:epistemic)
/usr/bin/python3 tools/preview.py --spec data/zafon-epistemic/map.json --out .scratch/zafon-epistemic/full
/usr/bin/python3 tools/preview.py --spec data/zafon-epistemic/map.json --crop 0,0,700,480 --out .scratch/zafon-epistemic/nw
/usr/bin/python3 tools/preview.py --spec data/zafon-epistemic/map.json --crop 700,0,700,480 --out .scratch/zafon-epistemic/ne
/usr/bin/python3 tools/preview.py --spec data/zafon-epistemic/map.json --crop 0,480,700,480 --out .scratch/zafon-epistemic/sw
/usr/bin/python3 tools/preview.py --spec data/zafon-epistemic/map.json --crop 700,480,700,480 --out .scratch/zafon-epistemic/se
/usr/bin/python3 tools/preview.py zafon-epistemic --reader --out .scratch/zafon-epistemic/reader
# Sheet: zafon-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/zafon-timeline/map.json --out .scratch/zafon-timeline/full
/usr/bin/python3 tools/preview.py --spec data/zafon-timeline/map.json --crop 0,0,700,480 --out .scratch/zafon-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/zafon-timeline/map.json --crop 700,0,700,480 --out .scratch/zafon-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/zafon-timeline/map.json --crop 0,480,700,480 --out .scratch/zafon-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/zafon-timeline/map.json --crop 700,480,700,480 --out .scratch/zafon-timeline/se
/usr/bin/python3 tools/preview.py zafon-timeline --reader --out .scratch/zafon-timeline/reader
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
}' zafon zafon-genealogy zafon-timeline zafon-epistemic

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/zafon/map.json
/usr/bin/node tools/check.js --spec data/zafon-genealogy/map.json
/usr/bin/node tools/check.js --spec data/zafon-timeline/map.json
/usr/bin/node tools/check.js --spec data/zafon-epistemic/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/zafon/map.json --json
/usr/bin/node tools/review.js --spec data/zafon-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/zafon-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/zafon-epistemic/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/zafon.test.js

# 8. Validate patches/zafon.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/zafon.json","utf8"));
if(p.group!=="zafon")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/zafon.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `zafon` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `zafon-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `zafon-epistemic` (`diagram:epistemic`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `zafon-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-angels-game`:** Complete replacement plate submitted in `patches/zafon.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-labyrinth-of-the-spirits`:** Complete replacement plate submitted in `patches/zafon.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-prisoner-of-heaven`:** Complete replacement plate submitted in `patches/zafon.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `the-angels-game` `field`:** Blocked URL replaced in `patches/zafon.json` (preserving category `Development and transformation`) with matching `docs/readings/memory.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/zafon/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/zafon.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/zafon.json` (NEVER `tools/kit/write.js` or shared register files).
