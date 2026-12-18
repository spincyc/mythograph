# Plan 093: Red Rising (`red-rising`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `093 / 146` |
| **Source Group** | `red-rising` (Red Rising) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.967`) |
| **Subject / Category** | `worlds` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **6** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **6 total** (**5 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **5 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/worlds.json`) |
| **Blocked Citations to Eradicate** | **54 file occurrence(s)** across 30 unique sheet URL(s), 5 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/red-rising.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worlds.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/red-rising.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/red-rising/` | **P2 (thin)** | `geography.json` (10.1 KiB), `land.json` (0.0 KiB), `map.json` (0.5 KiB), `passages.json` (14.3 KiB), `places.json` (11.2 KiB), `rr-01.json` (14.5 KiB), `rr-02.json` (14.3 KiB), `rr-03.json` (14.8 KiB), `rr-04.json` (13.4 KiB), `rr-05.json` (15.9 KiB), `rr-06.json` (16.7 KiB) | `128,838 B` |
| `data/red-rising-mars/` | **P1 (thin)** | `geography.json` (5.1 KiB), `land.json` (36.4 KiB), `map.json` (0.5 KiB), `passages.json` (9.1 KiB), `places.json` (8.5 KiB) | `61,065 B` |
| `data/red-rising-mercury/` | **P2 (thin)** | `geography.json` (5.2 KiB), `land.json` (62.2 KiB), `map.json` (0.4 KiB), `passages.json` (7.1 KiB), `places.json` (7.1 KiB) | `83,955 B` |
| `data/red-rising-genealogy/` | PASS (protect) | `geography.json` (77.6 KiB), `lineages.json` (7.3 KiB), `map.json` (0.3 KiB), `places.json` (0.5 KiB) | `87,712 B` |
| `data/red-rising-timeline/` | **P2 (thin)** | `geography.json` (72.0 KiB), `map.json` (0.5 KiB), `places.json` (0.4 KiB), `vol-01-red-rising.json` (2.7 KiB), `vol-02-golden-son.json` (1.9 KiB), `vol-03-morning-star.json` (4.1 KiB), `vol-04-iron-gold.json` (3.7 KiB), `vol-05-dark-age.json` (3.2 KiB), `vol-06-light-bringer.json` (4.0 KiB) | `94,785 B` |
| `data/red-rising-hierarchy/` | **P2 (thin)** | `geography.json` (29.8 KiB), `map.json` (0.7 KiB) | `31,302 B` |

- **Group Focused Test(s):** `tests/red-rising.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/red-rising.json` (write `{"group":"red-rising"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worlds.json`, `data/works/worlds.json`, `docs/readings/worlds.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/red-rising.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`red-rising`** (`stars`): preserve sheet ID `red-rising`, book title(s) [“Red Rising”, “Golden Son”, “Morning Star”, “Iron Gold”, “Dark Age”, “Light Bringer”], and every valid existing ID (28 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-rising-mars`** (`land`): preserve sheet ID `red-rising-mars`, book title(s) [“Red Rising”, “Golden Son”, “Morning Star”, “Iron Gold”, “Dark Age”, “Light Bringer”], and every valid existing ID (26 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-rising-mercury`** (`land`): preserve sheet ID `red-rising-mercury`, book title(s) [“Iron Gold”, “Dark Age”, “Light Bringer”], and every valid existing ID (34 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-rising-genealogy`** (`genealogy`): preserve sheet ID `red-rising-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (59 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-rising-timeline`** (`timeline:braid`): preserve sheet ID `red-rising-timeline`, book title(s) [“Red Rising”, “Golden Son”, “Morning Star”, “Iron Gold”, “Dark Age”, “Light Bringer”], and every valid existing ID (51 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`red-rising-hierarchy`** (`diagram:cast-hierarchy`): preserve sheet ID `red-rising-hierarchy`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **6 work(s)** in subject `worlds`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `red-rising` | Red Rising | Pierce Brown | Red Rising Trilogy | `direct` | `red-rising` / Red Rising | 10 / 10 | clean |
| 2 | `golden-son` | Golden Son | Pierce Brown | Red Rising Trilogy | `direct` | `red-rising` / Golden Son | 10 / 10 | **BLOCKED — MUST REPLACE** |
| 3 | `morning-star` | Morning Star | Pierce Brown | Red Rising Trilogy | `direct` | `red-rising-mars` / Morning Star | 9 / 9 | clean |
| 4 | `iron-gold` | Iron Gold | Pierce Brown | Iron Gold Tetralogy | `direct` | `red-rising` / Iron Gold | 11 / 11 | clean |
| 5 | `dark-age` | Dark Age | Pierce Brown | Iron Gold Tetralogy | `direct` | `red-rising-mercury` / Dark Age | 9 / 9 | clean |
| 6 | `light-bringer` | Light Bringer | Pierce Brown | Iron Gold Tetralogy | `direct` | `red-rising` / Light Bringer | 9 / 9 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `red-rising` — *Red Rising*
- **`work.field` (clean):** `Descent and its limits` — Penguin Random House Secondary Education · chapter 1, Helldiver · publisher excerpt (<https://penguinrandomhousesecondaryeducation.com/book/?isbn=9780345539809>)

#### `golden-son` — *Golden Son*
- **BLOCKED `work.field` (MUST FIX via `patches/red-rising.json`):** Category `Kinds and names` currently cites `SuperSummary · Golden Son chapter summaries 26 and 28` (https://www.supersummary.com/golden-son-brown/part-3-chapters-25-29-summary/) — blocked domain(s): `supersummary.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Kinds and names`, and write the matching one-line `docs/readings/worlds.md` prose update in `.scratch/report.md`.

#### `morning-star` — *Morning Star*
- **`work.field` (clean):** `Encounters and relationships` — Mana Toast · Morning Star chapter recap, chapters 26–27, 35 and 39–40 (<https://manatoastmedia.com/morning-star-recap/>)

#### `iron-gold` — *Iron Gold*
- **`work.field` (clean):** `Habitats and boundaries` — Pierce Brown, Iron Gold · Everand excerpt, The Fall of Mercury, The City (<https://www.everand.com/book/769887304/Iron-Gold>)

#### `dark-age` — *Dark Age*
- **`work.field` (clean):** `Encounters and relationships` — Mana Toast · Dark Age chapter recap, 38–39 (<https://manatoastmedia.com/dark-age-recap/>)

#### `light-bringer` — *Light Bringer*
- **`work.field` (clean):** `Encounters and relationships` — Mana Toast · Light Bringer chapter recap, chapters 43 and 87–88 (<https://manatoastmedia.com/light-bringer-recap/>)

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
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/dual-eras.json` | 22.4 KiB | JSON keys: title, targets[6], summary, confidence, scope, conventions{4}, sources[14], citations[14], analyses[6] |
| `research/chronology/dual-eras.md` | 13.5 KiB | Which year is it for whom? · Dune · Foundation · The Expanse · Red Rising · Rifters · The Solar Cycle · Editions and witnesses |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v2/outer-worlds.json` | 154.5 KiB | JSON keys: title, targets[4], summary, confidence, citations[15], sheets[2], selfCheck, baseline |
| `research/companions-v2/outer-worlds.md` | 5.7 KiB | Outer worlds / Urth, Yesod and the moons of the Rim · The Book of the New Sun and its coda · Red Rising · Who actually stops in the Rim? · Reproduce the ledger · Draw and test · Evidence limits |
| `research/companions-v3/lineages/red-rising-genealogy.json` | 102.0 KiB | JSON keys: id, title, baseline, summary, confidence, targets[4], nodes[96], edges[100], unions[15], presets[6] |
| `research/companions-v3/lineages/red-rising-genealogy.md` | 3.6 KiB | Red Rising / Two Storm Knights and the sons of Atlas · Three paths through the graph · Integration and access |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (22, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Red%20Rising%20Pierce%20Brown` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 54 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `red-rising` | data/red-rising/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising` | data/red-rising/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising` | data/red-rising/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising` | data/red-rising/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Gold` |
| Sheet `red-rising` | data/red-rising/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(novel)` |
| Sheet `red-rising` | data/red-rising/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Sheet `red-rising` | data/red-rising/rr-01.json (“Red Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising` | data/red-rising/rr-02.json (“Golden Son”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising` | data/red-rising/rr-03.json (“Morning Star”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising` | data/red-rising/rr-04.json (“Iron Gold”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Gold` |
| Sheet `red-rising` | data/red-rising/rr-05.json (“Dark Age”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(novel)` |
| Sheet `red-rising` | data/red-rising/rr-06.json (“Light Bringer”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Sheet `red-rising` | data/red-rising/rr-06.json (“Light Bringer”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/light-bringer/maps-part-1-summary/` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Gold` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(novel)` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Valles_Marineris` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Olympus_Mons` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vastitas_Borealis` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Terra_Cimmeria` |
| Sheet `red-rising-mars` | data/red-rising-mars/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Arabia_Terra` |
| Sheet `red-rising-mars` | data/red-rising-mars/books/mars-01.json (“Red Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising-mars` | data/red-rising-mars/books/mars-02.json (“Golden Son”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising-mars` | data/red-rising-mars/books/mars-03.json (“Morning Star”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising-mars` | data/red-rising-mars/books/mars-04.json (“Iron Gold”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Gold` |
| Sheet `red-rising-mars` | data/red-rising-mars/books/mars-05.json (“Dark Age”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(novel)` |
| Sheet `red-rising-mars` | data/red-rising-mars/books/mars-06.json (“Light Bringer”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Gold` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(Brown_novel)` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/vol-01-red-rising.json (“Red Rising”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/vol-02-golden-son.json (“Golden Son”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/vol-03-morning-star.json (“Morning Star”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/vol-05-dark-age.json (“Dark Age”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(Brown_novel)` |
| Sheet `red-rising-timeline` | data/red-rising-timeline/vol-06-light-bringer.json (“Light Bringer”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Sheet `red-rising-hierarchy` | data/red-rising-hierarchy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Rising` |
| Sheet `red-rising-hierarchy` | data/red-rising-hierarchy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Golden_Son` |
| Sheet `red-rising-hierarchy` | data/red-rising-hierarchy/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Morning_Star_(Brown_novel)` |
| Sheet `red-rising-hierarchy` | data/red-rising-hierarchy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Iron_Gold` |
| Sheet `red-rising-hierarchy` | data/red-rising-hierarchy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_Age_(novel)` |
| Sheet `red-rising-hierarchy` | data/red-rising-hierarchy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Light_Bringer_(novel)` |
| Plate `dark-age` | data/plates/worlds.json -> dark-age.sources[1] (1-based #2; cited by #2 (Ch. 2: Terms of support), #3 (Ch. 4: A test of identity), #5 (Ch. 4: One emblem too many), #8 (Ch. 6: A private reckoning)) | `supersummary.com` | `https://www.supersummary.com/dark-age/part-1-summary/` |
| Plate `golden-son` | data/plates/worlds.json -> golden-son.sources[1] (1-based #2; cited by #2 (Ch. 5: A willing buyer with limits), #3 (Ch. 6: A messenger at the door)) | `supersummary.com` | `https://www.supersummary.com/golden-son-brown/part-1-chapters-5-11-summary/` |
| Plate `iron-gold` | data/plates/worlds.json -> iron-gold.sources[1] (1-based #2; cited by #11 (After the river: An offer of work)) | `supersummary.com` | `https://www.supersummary.com/iron-gold/character-list/` |
| Plate `iron-gold` | data/plates/worlds.json -> iron-gold.sources[2] (1-based #3; cited by #1 (Prologue · Mercury: Looking toward a son), #3 (Ch. 2 · Darrow: Two greetings)) | `supersummary.com` | `https://www.supersummary.com/iron-gold/prologue-part-1-summary/` |
| Plate `light-bringer` | data/plates/worlds.json -> light-bringer.sources[1] (1-based #2; cited by #2 (Ch. 2: A voice preserved), #3 (Ch. 3: Friends identified), #4 (Ch. 4: A sale caught on film), #5 (Ch. 4: An unexpected escort)) | `supersummary.com` | `https://www.supersummary.com/light-bringer/maps-part-1-summary/` |
| Plate `morning-star` | data/plates/worlds.json -> morning-star.sources[2] (1-based #3; cited by #3 (Ch. 3: A recognizable voice), #4 (Ch. 4: An indiscreet escort), #5 (Ch. 4: A second captive), #6 (Ch. 5: A changed destination)) | `supersummary.com` | `https://www.supersummary.com/morning-star/prologue-part-1-summary/` |
| Work `golden-son` field | data/works/worlds.json -> golden-son.field (“Kinds and names”) | `supersummary.com` | `https://www.supersummary.com/golden-son-brown/part-3-chapters-25-29-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/red-rising.json`, create `.scratch/red-rising/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~108 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **6 atlas sheet(s)** (**5 failing**, **1 passing to protect**) + **5 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `red-rising` | `stars` | `orig` | **P2 (thin)** | `128,838 B` | `42,365 B` | `62,881 B` | `1.000` | 7 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `red-rising-mars` | `land` | `orig` | **P1 (thin)** | `61,065 B` | `74,602 B` | `135,825 B` | `0.967` | 11 | 3 deficit(s): coastVertices: 4 < 5; dirBytes: 61065 < historical p25 74602; … |
| `red-rising-mercury` | `land` | `orig` | **P2 (thin)** | `83,955 B` | `74,602 B` | `135,825 B` | `0.967` | 0 | 1 deficit(s): coastVertices: 4 < 5 |
| `red-rising-genealogy` | `genealogy` | `orig` | PASS | `87,712 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `red-rising-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `94,785 B` | `53,907 B` | `68,539 B` | `1.000` | 6 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `red-rising-hierarchy` | `diagram:cast-hierarchy` | `orig` | **P2 (thin)** | `31,302 B` | `23,148 B` | `29,005 B` | `1.000` | 6 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `red-rising-mars` — Mars & The Institute (P1, `land`)

- **Directory:** `data/red-rising-mars/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Terraformed Mars across all six published Red Rising novels (736–755 PCE), pairing the inhabited planetary hemispheres (left, x < 980) with a scaled inset of the Martian Institute valley inside Valles Marineris (right, x > 980). Martian continents (Cimmeria, Apollonia, Arabia Terra, Sirenia), seas (Borealis Ocean, Ther…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `61,065 B` | **`74,602 B`** (p50: `135,825 B`) | **+13,537 B needed** | **FAIL** |
| `routes` | `135` | `>= 8` | ok | PASS |
| `stops` | `416` | `>= 40` | ok | PASS |
| `passages` | `47` | `>= 18` | ok | PASS |
| `sources` | `22` | `>= 5` | ok | PASS |
| `relief` | `37` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (17 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `dirBytes: 61065 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 26 (13 major) · estimates: 3 · regions: 7 · titles: 28 · details: 14 · rivers: 13, hills: 3, ridges: 21.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/mars-01.json` | Red Rising | 34 | 163 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/mars-02.json` | Golden Son | 27 | 55 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/mars-03.json` | Morning Star | 30 | 79 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/mars-04.json` | Iron Gold | 10 | 25 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/mars-05.json` | Dark Age | 16 | 53 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/mars-06.json` | Light Bringer | 18 | 41 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `red-rising-mars` (9 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 5 of 34 in “Red Rising”: Eo, Kieran O’Lykos, Deanna O’Lykos, Mickey, Kavax au Telemanus ; 7 of 27 in “Golden Son”: Adrius au Augustus, Cassius au Bellona, Karnus au Bellona, Julia au Bellona, Aja au Grimmus, Antonia au Severus-Jul ; 2 of 30 in “Morning Star”: Alia Snowsparrow, Trigg ti Nakamura *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 5 places: “Flammarion”, “Zephyria”, “Dawn Reach”, “Blackpyre”, “House Vulcan”
- **LOOK: Long note** (`2`): the note of “Darrow of Lykos” in “Red Rising” is 60 words ; the note of “Darrow of Lykos” in “Golden Son” is 48 words
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Cassius au Bellona” in “Morning Star”
- **LOOK: Straight quotes** (`1`): 3 texts: “Eagle's Rest”, “Talon's Aerie”, “Mustang's Winter Cave”

**Visual Quality & Composition Standard for `red-rising-mars` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `red-rising-mars`:**
1. **Eradicate all 17 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/red-rising.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Meet hard historical `p25` byte floor (+13,537 B minimum, from 61,065 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Red Rising”, “Golden Son”, “Morning Star”, “Iron Gold”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (9 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `red-rising-mercury` — Mercury · Continent of Helios (P2, `land`)

- **Directory:** `data/red-rising-mercury/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `martin-fierro` (419,884 B), `made-things-land` (323,430 B)
- **Current Sheet Note:** A schematic of Helios, the continent of Mercury where the Free Legions are stranded in Dark Age. Places follow the order and neighbours given by the map at the front of the novel and by the chapters listed in the routes. The coast, the distances and the roads are this atlas’s own. On the left is the battle of 5 and 6 J…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `83,955 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `46` | `>= 8` | ok | PASS |
| `stops` | `194` | `>= 40` | ok | PASS |
| `passages` | `64` | `>= 18` | ok | PASS |
| `sources` | `11` | `>= 5` | ok | PASS |
| `relief` | `13` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (6 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`

**Current Content Inventory:** places/settlements: 34 (9 major) · estimates: 3 · regions: 6 · titles: 36 · details: 10 · rivers: 2, hills: 3, ridges: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/mercury-04.json` | Iron Gold | 7 | 11 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `books/mercury-05.json` | Dark Age | 31 | 166 | 41 | 12 | Populated (verify full-arc & ending) |
| `books/mercury-06.json` | Light Bringer | 8 | 17 | 4 | 6 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `red-rising-mercury` (6 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 4 of 7 in “Iron Gold”: Darrow of Lykos, Sevro au Barca, Peace Envoys, Atalantia au Grimmus ; 1 of 31 in “Dark Age”: Diomedes au Raa ; 2 of 8 in “Light Bringer”: Cicero au Votum, Diomedes au Raa
- **LOOK: Place no journey visits** (`1`): 9 places: “Red Reach”, “Naran”, “Eleusis”, “Pan”, “Kaikos”, “Priapos”, “Arabos”, “Keryx” and 1 more
- **LOOK: Source never cited** (`1`): 1 entry in the sources of “Light Bringer”: 2 https://red-rising.fandom.com/wiki/Heliopolis
- **LOOK: Long note** (`1`): the sheet’s note is 265 words

**Visual Quality & Composition Standard for `red-rising-mercury` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `red-rising-mercury`:**
1. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
2. **Protect hard `p25` byte floor**: currently `83,955 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Iron Gold”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Journey with one stop, Place no journey visits, Source never cited, Long note)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `red-rising` — The Solar System (P2, `stars`)

- **Directory:** `data/red-rising/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Heliocentric orbital schematic of the Solar System across the six published Red Rising novels (736–755 PCE; Book 7, Red God, remains unpublished as of December 2026). Planets and major moons sit on concentric orbital arcs not to astronomical scale. Planetary surface theaters—including Mars’s cities and the Martian Inst…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `128,838 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `210` | `>= 10` | ok | PASS |
| `stops` | `871` | `>= 45` | ok | PASS |
| `passages` | `107` | `>= 15` | ok | PASS |
| `sources` | `18` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 28 (14 major) · estimates: 35 · regions: 11 · titles: 8 · details: 28.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `rr-01.json` | Red Rising | 34 | 136 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rr-02.json` | Golden Son | 34 | 150 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rr-03.json` | Morning Star | 35 | 154 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rr-04.json` | Iron Gold | 33 | 127 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `rr-05.json` | Dark Age | 38 | 134 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `rr-06.json` | Light Bringer | 36 | 170 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `red-rising` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 5 of 34 in “Red Rising”: Eo, Mickey, Kavax au Telemanus, Kieran O’Lykos, Deanna O’Lykos ; 2 of 35 in “Morning Star”: Alia Snowsparrow, Trigg ti Nakamura ; 1 of 33 in “Iron Gold”: Magnus au Grimmus *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 6 places: “Sol”, “Deimos”, “Rhea”, “Titan”, “Uranus”, “Neptune”
- **LOOK: Long note** (`5`): the note of “Darrow of Lykos” in “Red Rising” is 51 words ; the note of “Darrow of Lykos” in “Golden Son” is 67 words ; the note of “Darrow of Lykos” in “Morning Star” is 47 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “regime” in 1 place: the note of “Pebble” in “Light Bringer” ; “witness” in 1 place: the note of “Diomedes au Raa” in “Light Bringer”
- **LOOK: Straight quotes** (`1`): 2 texts: “Sovereign's Palace & Morning Chair”, “Eagle's Rest”

**Visual Quality & Composition Standard for `red-rising` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `red-rising`:**
1. **Eradicate all 13 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/red-rising.json`.
2. **Protect hard `p25` byte floor**: currently `128,838 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Red Rising”, “Golden Son”, “Morning Star”, “Iron Gold”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `red-rising-hierarchy` — Red Rising · 14-Color Caste Pyramid (P2, `diagram:cast-hierarchy`)

- **Directory:** `data/red-rising-hierarchy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cast-hierarchy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** How Darrow crosses from Red to Gold
- **Current Sheet Note:** Maps the seven-century eugenic caste architecture of Pierce Brown’s Red Rising saga (Books I–VI, 0–755 PCE): all fourteen engineered Colors arranged into HighColors, MidColors, and LowColors with canonical chemical element infixes (au, ag, cu, xe, si, ti) and LowRed O’ clan prefixes; the four primary subversion vectors…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `31,302 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `31,302 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cast-hierarchy` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `3` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `tiers` | Support | `6` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `vectors` | **Core** | `4` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `splitPanel.columns` | Support | `2` | `>= 1` | PASS | Comparative schism or patronage split-panel columns contrasting rival orders (minimum 1). |
| `matrixPanel.rows` | Support | `14` | `>= 1` | PASS | Structured correspondence or vulnerability matrix rows anchored to primary passages (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 17, populated layers: 5/5.

**Current `tools/review.js` Findings on `red-rising-hierarchy` (5 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`5`): “apparatus” in 1 place: the note of “Pink” ; “canonical” in 1 place: the sheet’s note ; “matrix” in 4 places: “III · EIDMI BIOWEAPON & DEMOKRACY MATRIX”, the note of “III · Solar Republic Demokracy”, the note of “IV · Eidmi and  *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `red-rising-hierarchy` (`diagram:cast-hierarchy`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `red-rising-hierarchy`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/red-rising.json`.
2. **Protect hard `p25` byte floor**: currently `31,302 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (5 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `red-rising-timeline` — Red Rising · Timeline (P2, `timeline:braid`)

- **Directory:** `data/red-rising-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** Read the first trilogy through Darrow’s experience. Iron Gold resumes a decade after Octavia’s fall. From then on the narrators occupy separate fronts, and the sequence follows shared events and the arrival of news.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `94,785 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `51` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `12` | `>= 4` | ok | PASS |
| `routes / stops` | `33` routes / `135` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `23` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 51, strands: 7, links: 12.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-red-rising.json` | Red Rising | 5 | 17 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-golden-son.json` | Golden Son | 3 | 14 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-morning-star.json` | Morning Star | 7 | 30 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-04-iron-gold.json` | Iron Gold | 6 | 23 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-05-dark-age.json` | Dark Age | 5 | 22 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-06-light-bringer.json` | Light Bringer | 7 | 29 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `red-rising-timeline` (9 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`6`): 2 entries in geography.sources: 3 https://en.wikipedia.org/wiki/Iron_Gold, 6 https://red-rising.fandom.com/wiki/Timeline ; 1 entry in the sources of “Red Rising”: 0 https://red-rising.fandom.com/wiki/The_Society ; 2 entries in the sources of “Golden Son”: 0 https://redrisingwiki.com/wiki/dark-revolt/, 1 https://red-rising.fandom.com/wiki/The_Society *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`1`): the note of “Virginia au Augustus” in “Red Rising” is 47 words
- **LOOK: Jargon** (`2`): “regime” in 1 place: the note of “The Society in power” ; “witness” in 1 place: the note of “Lyria of Lagalos”

**Visual Quality & Composition Standard for `red-rising-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `red-rising-timeline`:**
1. **Eradicate all 11 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/red-rising.json`.
2. **Protect hard `p25` byte floor**: currently `94,785 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Red Rising”, “Golden Son”, “Morning Star”, “Iron Gold”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (9 total: Source never cited, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `red-rising-genealogy` (`genealogy`): `87,712 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/red-rising.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/red-rising.json` **COMPLETELY REPLACES** the work's object in `data/plates/worlds.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `dark-age` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 2 places, 0 routes, 7 links.
- **Current `focus`:** Two claimants to the title of Storm Knight meet aboard one ship. Blood establishes the identity of a returning heir, but a question about how he spent the missing years threatens a childhood friendship.
- **Current `limit`:** The opening Lysander chapters follow two secondary accounts. Cassius’s supposed death is Lysander’s understanding during the negotiations. Political titles have separate standing in the Rim and Core.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/dark-age/part-1-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `golden-son` (`data/plates/worlds.json`)
- **Current metrics:** 10 events, 2 sources, 6 places, 2 routes, 6 links.
- **Current `focus`:** A contract turns every invitation on Luna into a question of patronage. Roque, Victra, Adrius and Harmony offer Darrow different ways to go on after the Academy.
- **Current `limit`:** Chapter summaries distinguish offers from commitments. Dancer’s reported death is what Darrow hears in the workshop. The family news comes to him through a recording.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/golden-son-brown/part-1-chapters-5-11-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `iron-gold` (`data/plates/worlds.json`)
- **Current metrics:** 11 events, 3 sources, 7 places, 3 routes, 8 links.
- **Current `focus`:** One household welcomes home the victor of Mercury. Another watches his triumph on a screen and scans the casualties for family names. The space between those two homes is the cost of a missing generation.
- **Current `limit`:** The accounts alternate between Luna and Mars. Only Lyria’s continuous flight with Liam is traced here. The doctor’s confidence in the safety of the hospital is a judgment made during the attack.
- **Blocked URLs to eradicate (2):** `https://www.supersummary.com/iron-gold/character-list/`, `https://www.supersummary.com/iron-gold/prologue-part-1-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `light-bringer` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 2 sources, 4 places, 3 routes, 7 links.
- **Current `focus`:** Two recordings pull Darrow in different directions. Virginia’s voice keeps a homecoming in view, while an old challenge from Apollonius tempts him to take a detour. The captive in that message is already ahead of his rescuers.
- **Current `limit`:** Two chapter guides cover the opening. Darrow infers from traces in the dockyards that Sevro has been free for some time. The interval remains uncertain.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/light-bringer/maps-part-1-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `morning-star` (`data/plates/worlds.json`)
- **Current metrics:** 9 events, 3 sources, 8 places, 2 routes, 6 links.
- **Current `focus`:** The rescue changes shape every time someone speaks. A voice on a call settles the fate of the family, an escort reveals a second prisoner and Cassius urges surrender on the bridge.
- **Current `limit`:** The opening excerpt gives Darrow’s recollections under confinement. The extraction follows two chapter guides. The gap between losing consciousness and waking at Tinos remains open.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/morning-star/prologue-part-1-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/red-rising patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worlds.json`, `data/plates/worlds.json`, `docs/readings/worlds.md`, and every existing file in `data/red-rising/`, `data/red-rising-mars/`, `data/red-rising-mercury/`, `data/red-rising-genealogy/`, `data/red-rising-timeline/`, `data/red-rising-hierarchy/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/red-rising/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/red-rising-mars/`, `data/red-rising-mercury/`, `data/red-rising/`, `data/red-rising-hierarchy/`, `data/red-rising-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/red-rising.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/red-rising.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: red-rising-mars (land)
/usr/bin/python3 tools/preview.py --spec data/red-rising-mars/map.json --out .scratch/red-rising-mars/full
/usr/bin/python3 tools/preview.py --spec data/red-rising-mars/map.json --crop 0,0,700,480 --out .scratch/red-rising-mars/nw
/usr/bin/python3 tools/preview.py --spec data/red-rising-mars/map.json --crop 700,0,700,480 --out .scratch/red-rising-mars/ne
/usr/bin/python3 tools/preview.py --spec data/red-rising-mars/map.json --crop 0,480,700,480 --out .scratch/red-rising-mars/sw
/usr/bin/python3 tools/preview.py --spec data/red-rising-mars/map.json --crop 700,480,700,480 --out .scratch/red-rising-mars/se
/usr/bin/python3 tools/preview.py red-rising-mars --reader --out .scratch/red-rising-mars/reader
# Sheet: red-rising-mercury (land)
/usr/bin/python3 tools/preview.py --spec data/red-rising-mercury/map.json --out .scratch/red-rising-mercury/full
/usr/bin/python3 tools/preview.py --spec data/red-rising-mercury/map.json --crop 0,0,700,480 --out .scratch/red-rising-mercury/nw
/usr/bin/python3 tools/preview.py --spec data/red-rising-mercury/map.json --crop 700,0,700,480 --out .scratch/red-rising-mercury/ne
/usr/bin/python3 tools/preview.py --spec data/red-rising-mercury/map.json --crop 0,480,700,480 --out .scratch/red-rising-mercury/sw
/usr/bin/python3 tools/preview.py --spec data/red-rising-mercury/map.json --crop 700,480,700,480 --out .scratch/red-rising-mercury/se
/usr/bin/python3 tools/preview.py red-rising-mercury --reader --out .scratch/red-rising-mercury/reader
# Sheet: red-rising (stars)
/usr/bin/python3 tools/preview.py --spec data/red-rising/map.json --out .scratch/red-rising/full
/usr/bin/python3 tools/preview.py --spec data/red-rising/map.json --crop 0,0,700,480 --out .scratch/red-rising/nw
/usr/bin/python3 tools/preview.py --spec data/red-rising/map.json --crop 700,0,700,480 --out .scratch/red-rising/ne
/usr/bin/python3 tools/preview.py --spec data/red-rising/map.json --crop 0,480,700,480 --out .scratch/red-rising/sw
/usr/bin/python3 tools/preview.py --spec data/red-rising/map.json --crop 700,480,700,480 --out .scratch/red-rising/se
/usr/bin/python3 tools/preview.py red-rising --reader --out .scratch/red-rising/reader
# Sheet: red-rising-hierarchy (diagram:cast-hierarchy)
/usr/bin/python3 tools/preview.py --spec data/red-rising-hierarchy/map.json --out .scratch/red-rising-hierarchy/full
/usr/bin/python3 tools/preview.py --spec data/red-rising-hierarchy/map.json --crop 0,0,700,480 --out .scratch/red-rising-hierarchy/nw
/usr/bin/python3 tools/preview.py --spec data/red-rising-hierarchy/map.json --crop 700,0,700,480 --out .scratch/red-rising-hierarchy/ne
/usr/bin/python3 tools/preview.py --spec data/red-rising-hierarchy/map.json --crop 0,480,700,480 --out .scratch/red-rising-hierarchy/sw
/usr/bin/python3 tools/preview.py --spec data/red-rising-hierarchy/map.json --crop 700,480,700,480 --out .scratch/red-rising-hierarchy/se
/usr/bin/python3 tools/preview.py red-rising-hierarchy --reader --out .scratch/red-rising-hierarchy/reader
# Sheet: red-rising-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/red-rising-timeline/map.json --out .scratch/red-rising-timeline/full
/usr/bin/python3 tools/preview.py --spec data/red-rising-timeline/map.json --crop 0,0,700,480 --out .scratch/red-rising-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/red-rising-timeline/map.json --crop 700,0,700,480 --out .scratch/red-rising-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/red-rising-timeline/map.json --crop 0,480,700,480 --out .scratch/red-rising-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/red-rising-timeline/map.json --crop 700,480,700,480 --out .scratch/red-rising-timeline/se
/usr/bin/python3 tools/preview.py red-rising-timeline --reader --out .scratch/red-rising-timeline/reader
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
}' red-rising red-rising-mars red-rising-mercury red-rising-genealogy red-rising-timeline red-rising-hierarchy

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/red-rising/map.json
/usr/bin/node tools/check.js --spec data/red-rising-mars/map.json
/usr/bin/node tools/check.js --spec data/red-rising-mercury/map.json
/usr/bin/node tools/check.js --spec data/red-rising-genealogy/map.json
/usr/bin/node tools/check.js --spec data/red-rising-timeline/map.json
/usr/bin/node tools/check.js --spec data/red-rising-hierarchy/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/red-rising/map.json --json
/usr/bin/node tools/review.js --spec data/red-rising-mars/map.json --json
/usr/bin/node tools/review.js --spec data/red-rising-mercury/map.json --json
/usr/bin/node tools/review.js --spec data/red-rising-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/red-rising-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/red-rising-hierarchy/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/red-rising.test.js

# 8. Validate patches/red-rising.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/red-rising.json","utf8"));
if(p.group!=="red-rising")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/red-rising.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worlds.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `red-rising-mars` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `red-rising-mercury` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `red-rising` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `red-rising-hierarchy` (`diagram:cast-hierarchy`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `red-rising-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `red-rising-genealogy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Plate `dark-age`:** Complete replacement plate submitted in `patches/red-rising.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `golden-son`:** Complete replacement plate submitted in `patches/red-rising.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `iron-gold`:** Complete replacement plate submitted in `patches/red-rising.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `light-bringer`:** Complete replacement plate submitted in `patches/red-rising.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `morning-star`:** Complete replacement plate submitted in `patches/red-rising.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `golden-son` `field`:** Blocked URL replaced in `patches/red-rising.json` (preserving category `Kinds and names`) with matching `docs/readings/worlds.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/red-rising/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/red-rising.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/red-rising.json` (NEVER `tools/kit/write.js` or shared register files).
