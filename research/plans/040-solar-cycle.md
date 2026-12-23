# Plan 040: The Solar Cycle (`solar-cycle`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `040 / 146` |
| **Source Group** | `solar-cycle` (The Solar Cycle) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **12** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **6 total** (**6 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **4 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **69 file occurrence(s)** across 35 unique sheet URL(s), 4 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/solar-cycle.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/solar-cycle.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/urth/` | **P2 (thin)** | `coda-01.json` (9.9 KiB), `geography.json` (4.9 KiB), `land.json` (52.6 KiB), `map.json` (0.4 KiB), `new-01.json` (14.2 KiB), `new-02.json` (12.0 KiB), `new-03.json` (10.8 KiB), `new-04.json` (12.8 KiB), `passages.json` (3.3 KiB), `places.json` (11.5 KiB) | `135,627 B` |
| `data/solar-whorl/` | **P1 (thin)** | `geography.json` (66.0 KiB), `land.json` (0.0 KiB), `map.json` (0.5 KiB), `passages.json` (6.9 KiB), `places.json` (5.4 KiB) | `80,727 B` |
| `data/solar-blue-green/` | **P0 (stub)** | `geography.json` (3.9 KiB), `land.json` (27.0 KiB), `map.json` (0.4 KiB), `passages.json` (4.4 KiB), `places.json` (7.2 KiB) | `43,981 B` |
| `data/solar-cycle-genealogy/` | **P2 (thin)** | `geography.json` (50.3 KiB), `lineages.json` (5.3 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB) | `57,655 B` |
| `data/solar-cycle-timeline/` | **P2 (thin)** | `geography.json` (65.7 KiB), `map.json` (0.8 KiB), `places.json` (0.6 KiB), `vol-01-the-shadow-of-the-torturer.json` (1.8 KiB), `vol-02-the-claw-of-the-conciliator.json` (1.3 KiB), `vol-03-the-sword-of-the-lictor.json` (1.3 KiB), `vol-04-the-citadel-of-the-autarch.json` (1.2 KiB), `vol-05-the-urth-of-the-new-sun.json` (1.8 KiB), `vol-06-nightside-the-long-sun.json` (2.0 KiB), `vol-07-lake-of-the-long-sun.json` (1.1 KiB), `vol-08-calde-of-the-long-sun.json` (1.3 KiB), `vol-09-exodus-from-the-long-sun.json` (1.1 KiB), `vol-10-on-blues-waters.json` (1.5 KiB), `vol-11-in-greens-jungles.json` (1.9 KiB), `vol-12-return-to-the-whorl.json` (2.2 KiB) | `87,645 B` |
| `data/solar-cycle-epistemic/` | **P2 (thin)** | `geography.json` (31.0 KiB), `map.json` (0.8 KiB) | `32,537 B` |

- **Group Focused Test(s):** `tests/solar-cycle.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/solar-cycle.json` (write `{"group":"solar-cycle"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/solar-cycle.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`urth`** (`land`): preserve sheet ID `urth`, book title(s) [“The Shadow of the Torturer”, “The Claw of the Conciliator”, “The Sword of the Lictor”, “The Citadel of the Autarch”, “The Urth of the New Sun”], and every valid existing ID (37 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`solar-whorl`** (`elevation`): preserve sheet ID `solar-whorl`, book title(s) [“Nightside the Long Sun”, “Lake of the Long Sun”, “Caldé of the Long Sun”, “Exodus from the Long Sun”, “Return to the Whorl”], and every valid existing ID (18 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`solar-blue-green`** (`land`): preserve sheet ID `solar-blue-green`, book title(s) [“On Blue’s Waters”, “In Green’s Jungles”, “Return to the Whorl”], and every valid existing ID (31 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`solar-cycle-genealogy`** (`genealogy`): preserve sheet ID `solar-cycle-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (41 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`solar-cycle-timeline`** (`timeline:cycle`): preserve sheet ID `solar-cycle-timeline`, book title(s) [“The Shadow of the Torturer”, “The Claw of the Conciliator”, “The Sword of the Lictor”, “The Citadel of the Autarch”, “The Urth of the New Sun”, “Nightside the Long Sun”, “Lake of the Long Sun”, “Caldé of the Long Sun”, “Exodus from the Long Sun”, “On Blue’s Waters”, “In Green’s Jungles”, “Return to the Whorl”], and every valid existing ID (57 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`solar-cycle-epistemic`** (`diagram:epistemic`): preserve sheet ID `solar-cycle-epistemic`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **12 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-shadow-of-the-torturer` | The Shadow of the Torturer | Gene Wolfe | The Book of the New Sun | `direct` | `urth` / The Shadow of the Torturer | 9 / 9 | clean |
| 2 | `the-claw-of-the-conciliator` | The Claw of the Conciliator | Gene Wolfe | The Book of the New Sun | `direct` | `urth` / The Claw of the Conciliator | 7 / 7 | clean |
| 3 | `the-sword-of-the-lictor` | The Sword of the Lictor | Gene Wolfe | The Book of the New Sun | `direct` | `urth` / The Sword of the Lictor | 9 / 9 | clean |
| 4 | `the-citadel-of-the-autarch` | The Citadel of the Autarch | Gene Wolfe | The Book of the New Sun | `direct` | `urth` / The Citadel of the Autarch | 7 / 7 | clean |
| 5 | `the-urth-of-the-new-sun` | The Urth of the New Sun | Gene Wolfe | The Book of the New Sun · Coda | `direct` | `urth` / The Urth of the New Sun | 8 / 8 | clean |
| 6 | `nightside-the-long-sun` | Nightside the Long Sun | Gene Wolfe | The Book of the Long Sun | `direct` | `solar-whorl` / Nightside the Long Sun | 9 / 9 | clean |
| 7 | `lake-of-the-long-sun` | Lake of the Long Sun | Gene Wolfe | The Book of the Long Sun | `direct` | `solar-whorl` / Lake of the Long Sun | 9 / 9 | clean |
| 8 | `calde-of-the-long-sun` | Caldé of the Long Sun | Gene Wolfe | The Book of the Long Sun | `direct` | `solar-whorl` / Caldé of the Long Sun | 8 / 8 | clean |
| 9 | `exodus-from-the-long-sun` | Exodus from the Long Sun | Gene Wolfe | The Book of the Long Sun | `direct` | `solar-whorl` / Exodus from the Long Sun | 8 / 8 | clean |
| 10 | `on-blues-waters` | On Blue's Waters | Gene Wolfe | The Book of the Short Sun | `direct` | `solar-blue-green` / On Blue’s Waters | 7 / 7 | clean |
| 11 | `in-greens-jungles` | In Green's Jungles | Gene Wolfe | The Book of the Short Sun | `direct` | `solar-blue-green` / In Green’s Jungles | 7 / 7 | clean |
| 12 | `return-to-the-whorl` | Return to the Whorl | Gene Wolfe | The Book of the Short Sun | `direct` | `solar-blue-green` / Return to the Whorl | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-shadow-of-the-torturer` — *The Shadow of the Torturer*
- **`work.field` (clean):** `Habitats and boundaries` — ReReading Wolfe · chapter 19, The Botanic Gardens · episode synopsis (<https://rereadingwolfe.podbean.com/e/tbotns-119-the-botanic-gardiens-gene-wolfe-s-the-shadow-of-the-torturer-the-book-of-the-new-sun/>)

#### `the-claw-of-the-conciliator` — *The Claw of the Conciliator*
- **`work.field` (clean):** `Encounters and relationships` — Gene Wolfe · The Claw of the Conciliator, chapter 3, The Showman’s Tent · passage quoted on Goodreads (<https://www.goodreads.com/quotes/6540370-the-green-man-said-i-m-a-fool-i-suppose-to>)

#### `the-sword-of-the-lictor` — *The Sword of the Lictor*
- **`work.field` (clean):** `Encounters and relationships` — Martin Crookall · The Sword of the Lictor, cabin siege and mountain ambush · critical recap (<https://mbc1955.wordpress.com/2017/08/16/a-lycanthrope-in-wolfes-clothing-gene-wolfes-the-sword-of-the-lictor/>)

#### `the-citadel-of-the-autarch` — *The Citadel of the Autarch*
- **`work.field` (clean):** `Habitats and boundaries` — Martin Crookall · The Citadel of the Autarch review, morning in the Last House (<https://mbc1955.wordpress.com/2017/08/25/a-lycanthrope-in-wolfes-clothing-gene-wolfes-the-citadel-of-the-autarch/>)

#### `the-urth-of-the-new-sun` — *The Urth of the New Sun*
- **`work.field` (clean):** `Encounters and relationships` — Gene Wolfe, The Urth of the New Sun (Gollancz and Tor, 1987), chapter XLVIII, Old Lands and New; checked against an unofficial online copy (unlinked print)

#### `nightside-the-long-sun` — *Nightside the Long Sun*
- **`work.field` (clean):** `Kinds and names` — Nick Gevers, The Reader as Augur · critical essay on the chapter two market scene, pp. 33–42 (<https://ultan.org.uk/the-reader-as-augur/>)

#### `lake-of-the-long-sun` — *Lake of the Long Sun*
- **`work.field` (clean):** `Encounters and relationships` — Martin Crookall · plot commentary on the approach to Limna and the Pilgrim’s Way (<https://mbc1955.wordpress.com/2018/07/28/a-lycanthrope-in-wolfes-clothing-gene-wolfes-lake-of-the-long-sun/>)

#### `calde-of-the-long-sun` — *Caldé of the Long Sun*
- **`work.field` (clean):** `Kinds and names` — Macmillan · Caldé of the Long Sun, chapter 1 excerpt, The Slaves of Scylla (<https://us.macmillan.com/books/9781429966740/caldeofthelongsun/>)

#### `exodus-from-the-long-sun` — *Exodus from the Long Sun*
- **`work.field` (clean):** `Encounters and relationships` — Martin Crookall · Exodus from the Long Sun, closing account, plot commentary (<https://mbc1955.wordpress.com/2018/08/04/a-lycanthrope-in-wolfes-clothing-gene-wolfes-exodus-from-the-long-sun/>)

#### `on-blues-waters` — *On Blue's Waters*
- **`work.field` (clean):** `Kinds and names` — William Dempsey, Babbie’s Horn(s) · Propagule essay on the pit and Babbie’s nod (<https://www.propagule.co/musings-motes/babbies-horn-s>)

#### `in-greens-jungles` — *In Green's Jungles*
- **`work.field` (clean):** `Kinds and names` — Gene Wolfe · chapter 1, A New Beginning, excerpt at Worlds Without End (<https://www.worldswithoutend.com/novel.asp?ID=697>)

#### `return-to-the-whorl` — *Return to the Whorl*
- **`work.field` (clean):** `Encounters and relationships` — Martin Crookall · Return to the Whorl synopsis, the yawl and the beach on Lizard (<https://mbc1955.wordpress.com/2018/09/05/a-lycanthrope-in-wolfs-clothing-gene-wolfes-return-to-the-whorl/>)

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
| `research/chronology/dual-eras.json` | 22.4 KiB | JSON keys: title, targets[6], summary, confidence, scope, conventions{4}, sources[14], citations[14], analyses[6] |
| `research/chronology/dual-eras.md` | 13.5 KiB | Which year is it for whom? · Dune · Foundation · The Expanse · Red Rising · Rifters · The Solar Cycle · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v2/outer-worlds.json` | 154.5 KiB | JSON keys: title, targets[4], summary, confidence, citations[15], sheets[2], selfCheck, baseline |
| `research/companions-v2/outer-worlds.md` | 5.7 KiB | Outer worlds / Urth, Yesod and the moons of the Rim · The Book of the New Sun and its coda · Red Rising · Who actually stops in the Rim? · Reproduce the ledger · Draw and test · Evidence limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |
| `research/genealogy/ranks.json` | 39.1 KiB | JSON keys: title, targets[18], confidence, summary, evidence, snapshot, method[4], sheets{18}, controls[3] |
| `research/genealogy/ranks.md` | 3.7 KiB | Generation rulers for eighteen pedigrees · Run the solver twice |

**Additional linked research files (24, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/scenes/`: `solar-cycle.json`, `solar-cycle.md`
- `research/studies-v2/`: `doubles.json`, `doubles.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Shadow%20of%20the%20Torturer%20Gene%20Wolfe` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 69 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `urth` | data/urth/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `urth` | data/urth/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/File:Commonwealth_map_from_Book_of_the_New_Sun.jpg` |
| Sheet `urth` | data/urth/new-01.json (“The Shadow of the Torturer”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Torturer` |
| Sheet `urth` | data/urth/new-01.json (“The Shadow of the Torturer”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Severian_(character)` |
| Sheet `urth` | data/urth/new-02.json (“The Claw of the Conciliator”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator` |
| Sheet `urth` | data/urth/new-03.json (“The Sword of the Lictor”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Sword_of_the_Lictor` |
| Sheet `urth` | data/urth/new-04.json (“The Citadel of the Autarch”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Citadel_of_the_Autarch` |
| Sheet `urth` | data/urth/coda-01.json (“The Urth of the New Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nightside_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lake_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cald%C3%A9_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Exodus_from_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Return_to_the_Whorl` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-01.json (“Nightside the Long Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nightside_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-01.json (“Nightside the Long Sun”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-02.json (“Lake of the Long Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lake_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-02.json (“Lake of the Long Sun”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-03.json (“Caldé of the Long Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cald%C3%A9_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-03.json (“Caldé of the Long Sun”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-04.json (“Exodus from the Long Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Exodus_from_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/long-04.json (“Exodus from the Long Sun”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-whorl` | data/solar-whorl/books/short-03.json (“Return to the Whorl”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Return_to_the_Whorl` |
| Sheet `solar-whorl` | data/solar-whorl/books/short-03.json (“Return to the Whorl”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[3] | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/idcvtt/map_of_the_commonwealth/` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/File:Commonwealth_map_from_Book_of_the_New_Sun.jpg` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[5] | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/fe967k/nessus_map_in_progress/` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Severian_%28character%29` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[14] | `supersummary.com` | `https://www.supersummary.com/sword-citadel/summary/` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/geography.json -> sources[27] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Torturer` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/idcvtt/map_of_the_commonwealth/` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/File:Commonwealth_map_from_Book_of_the_New_Sun.jpg` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/fe967k/nessus_map_in_progress/` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Severian_%28character%29` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun` |
| Sheet `solar-cycle-genealogy` | data/solar-cycle-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Torturer` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/sword-citadel/summary/` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-01-the-shadow-of-the-torturer.json (“The Shadow of the Torturer”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_of_the_Torturer` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-02-the-claw-of-the-conciliator.json (“The Claw of the Conciliator”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-03-the-sword-of-the-lictor.json (“The Sword of the Lictor”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/sword-citadel/summary/` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-04-the-citadel-of-the-autarch.json (“The Citadel of the Autarch”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/sword-citadel/summary/` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-05-the-urth-of-the-new-sun.json (“The Urth of the New Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-06-nightside-the-long-sun.json (“Nightside the Long Sun”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-06-nightside-the-long-sun.json (“Nightside the Long Sun”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-10-on-blues-waters.json (“On Blue’s Waters”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-10-on-blues-waters.json (“On Blue’s Waters”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-11-in-greens-jungles.json (“In Green’s Jungles”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-11-in-greens-jungles.json (“In Green’s Jungles”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-12-return-to-the-whorl.json (“Return to the Whorl”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-timeline` | data/solar-cycle-timeline/vol-12-return-to-the-whorl.json (“Return to the Whorl”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Sheet `solar-cycle-epistemic` | data/solar-cycle-epistemic/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun` |
| Sheet `solar-cycle-epistemic` | data/solar-cycle-epistemic/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Book_of_the_Short_Sun` |
| Plate `in-greens-jungles` | data/plates/memory.json -> in-greens-jungles.sources[2] (1-based #3; cited by #6 (Ch. 9: Two addressees)) | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/1ce9fqt/short_sun_horn_silk/` |
| Plate `the-claw-of-the-conciliator` | data/plates/memory.json -> the-claw-of-the-conciliator.sources[0] (1-based #1; cited by #1 (Saltus fair: Agia disappears)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator` |
| Plate `the-sword-of-the-lictor` | data/plates/memory.json -> the-sword-of-the-lictor.sources[1] (1-based #2; cited by #4 (After the cabin: An ambush), #5 (After the cabin: Two Severians)) | `supersummary.com` | `https://www.supersummary.com/sword-citadel/summary/` |
| Plate `the-urth-of-the-new-sun` | data/plates/memory.json -> the-urth-of-the-new-sun.sources[2] (1-based #3; cited by #7 (Apu-Punchau: Another body), #8 (Apu-Punchau: A belated explanation)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/solar-cycle.json`, create `.scratch/solar-cycle/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~126 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **6 atlas sheet(s)** (**6 failing**, **0 passing to protect**) + **4 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `urth` | `land` | `orig` | **P2 (thin)** | `135,627 B` | `74,602 B` | `135,825 B` | `1.000` | 8 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `solar-whorl` | `elevation` | `orig` | **P1 (thin)** | `80,727 B` | `203,295 B` | `292,050 B` | `0.855` | 7 | 3 deficit(s): structures: 96 < 350; dirBytes: 80727 < historical p25 203295; … |
| `solar-blue-green` | `land` | `orig` | **P0 (stub)** | `43,981 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 43981 < historical p25 74602 |
| `solar-cycle-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `57,655 B` | `40,861 B` | `55,608 B` | `1.000` | 11 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `solar-cycle-timeline` | `timeline:cycle` | `orig` | **P2 (thin)** | `87,645 B` | `53,907 B` | `68,539 B` | `1.000` | 7 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `solar-cycle-epistemic` | `diagram:epistemic` | `orig` | **P2 (thin)** | `32,537 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 6: `solar-blue-green` — Blue & Green (P0, `land`)

- **Directory:** `data/solar-blue-green/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `red-rising-mercury`, `martin-fierro` (419,884 B), `made-things-land` (323,430 B)
- **Current Sheet Note:** A sketch of the two planets as one man came to know them. No map of Blue or Green appears in the books. The coast is drawn in detail only where the narrator sails it, and the inland country only along his roads. Beyond those lines nothing is known, so the shores simply run off the sheet. The numbers follow the order of…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `43,981 B` | **`74,602 B`** (p50: `135,825 B`) | **+30,621 B needed** | **FAIL** |
| `routes` | `59` | `>= 8` | ok | PASS |
| `stops` | `199` | `>= 40` | ok | PASS |
| `passages` | `40` | `>= 18` | ok | PASS |
| `sources` | `13` | `>= 5` | ok | PASS |
| `relief` | `10` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `8` (9 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 43981 < historical p25 74602`

**Current Content Inventory:** places/settlements: 31 (13 major) · estimates: 7 · regions: 7 · titles: 28 · details: 16 · rivers: 4, hills: 0, ridges: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/short-01.json` | On Blue’s Waters | 22 | 69 | 11 | 9 | Populated (verify full-arc & ending) |
| `books/short-02.json` | In Green’s Jungles | 19 | 74 | 16 | 6 | Populated (verify full-arc & ending) |
| `books/short-03.json` | Return to the Whorl | 18 | 56 | 7 | 7 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `solar-blue-green` (11 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 10 of 22 in “On Blue’s Waters”: Nettle, Hoof, Hide, Maytera Marble, Mucor, Marrow, Wijzer, He-pen-sheep and 2 more ; 4 of 19 in “In Green’s Jungles”: Auk, Chenille, Maliki, Blanko Storytelling Household ; 4 of 18 in “Return to the Whorl”: Mucor, Patera Remora, Gyrfalcon, Defenders of Hide’s Wedding
- **LOOK: Place no journey visits** (`1`): 4 places: “Land of Fires”, “Olmo”, “Novella Citta”, “Skany”
- **LOOK: Source never cited** (`1`): 2 entries in the sources of “In Green’s Jungles”: 4 https://www.propagule.co/musings-motes/babbies-horn-s, 5 https://urth.net/whorl/archives
- **LOOK: Long note** (`4`): the sheet’s note is 394 words ; the note of “Mucor’s Rock” in “On Blue’s Waters” is 50 words ; the note of “Silkhorn” in “On Blue’s Waters” is 53 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`1`): “no one knows the country east of here” is 8 words
- **LOOK: Straight quotes** (`1`): 8 texts: “Mucor's Rock”, “He-pen-sheep's Camp”, “Inclito's Farm” and 5 more

**Visual Quality & Composition Standard for `solar-blue-green` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `solar-blue-green`:**
1. **Meet hard historical `p25` byte floor (+30,621 B minimum, from 43,981 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Clean up existing `tools/review.js` findings (11 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Long caption, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 6: `solar-whorl` — The Whorl (P1, `elevation`)

- **Directory:** `data/solar-whorl/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.855` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Longitudinal cutaway schematic of The Whorl (hollow rotating cylindrical generation ship launched from Urth by Typhon/Pas), paired with an enlarged hillside cutaway of Viron and a transverse end-cap cylinder key. Gene Wolfe states no fixed numerical length or diameter in text; proportions, distances, and internal city …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `80,727 B` | **`203,295 B`** (p50: `292,050 B`) | **+122,568 B needed** | **FAIL** |
| `structures` | `96` | `>= 350` | **+254 needed** | **FAIL** |
| `routes` | `86` | `>= 6` | ok | PASS |
| `stops` | `270` | `>= 30` | ok | PASS |
| `passages` | `41` | `>= 15` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `structures: 96 < 350`
- `dirBytes: 80727 < historical p25 203295`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 18 (13 major) · estimates: 7 · regions: 8 · titles: 13 · details: 10 · structures: 96, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/long-01.json` | Nightside the Long Sun | 19 | 33 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/long-02.json` | Lake of the Long Sun | 19 | 67 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/long-03.json` | Caldé of the Long Sun | 18 | 61 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/long-04.json` | Exodus from the Long Sun | 18 | 65 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/short-03.json` | Return to the Whorl | 12 | 44 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `solar-whorl` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`3`): 12 of 19 in “Nightside the Long Sun”: Oreb, Maytera Marble, Maytera Rose, Maytera Mint, Musk, Dr. Crane, Chenille, Hyacinth and 4 more ; 3 of 19 in “Lake of the Long Sun”: Maytera Rose, Hammerstone, Sun Street Sibyls ; 2 of 12 in “Return to the Whorl”: Olivine, Maytera Mint
- **LOOK: Place no journey visits** (`1`): 2 places: “Grandecitta”, “Palatine”
- **LOOK: Straight quotes** (`1`): 5 texts: “Orchid's House”, “Orchid's House”, “Blood's Villa” and 2 more

**Visual Quality & Composition Standard for `solar-whorl` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `solar-whorl`:**
1. **Eradicate all 16 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/solar-cycle.json`.
2. **Deepen cutaway architectural geometry (+254 structures minimum, from 96 to >=350)**: build out connected rooms, floors, stairways, facades, props, and story-specific architectural detail at consistent floor scale (NEVER dummy dots or filler rectangles).
3. **Meet hard historical `p25` byte floor (+122,568 B minimum, from 80,727 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 5 volume(s) currently lacking visit callouts** (“Nightside the Long Sun”, “Lake of the Long Sun”, “Caldé of the Long Sun”, “Exodus from the Long Sun”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop, Place no journey visits, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 6: `solar-cycle-epistemic` — The Solar Cycle · Epistemic & Consciousness Map (P2, `diagram:epistemic`)

- **Directory:** `data/solar-cycle-epistemic/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:epistemic`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Who Lives Inside Whom — Alzabo Gestalts, Mainframe Riding, Silkhorn Fusion & Unreliable-Narrator Audit
- **Current Sheet Note:** Maps cognitive containment across Urth (Severian’s alzabo gestalt), The Whorl (Typhon/Pas Mainframe pantheon riding mortal vessels), and Blue & Green (Silkhorn’s Neighbor-mediated fusion vs. Inhumi blood-imprinting), indexed to a three-tier Wolfean confidence ledger.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `32,537 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `32,537 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `9` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:epistemic` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `containers` | Support | `9` | `>= 1` | PASS | Nested or overlapping Euler epistemic containers (who knows what, hidden vs shared spaces) (minimum 1). |
| `entities` | **Core** | `17` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `transfers` | Support | `11` | `>= 1` | PASS | Directional knowledge/secret disclosure vectors crossing container boundaries with locators (minimum 1). |
| `tiers` | Support | `3` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `key.boundaries` | Support | `3` | `>= 1` | PASS | Legend entries defining container boundary stroke styles and epistemic certainty tiers (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 5/5.

**Current `tools/review.js` Findings on `solar-cycle-epistemic` (7 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`1`): “Who Lives Inside Whom — Alzabo Gestalts, Mainframe Riding…” is 12 words
- **LOOK: Jargon** (`5`): “archetype” in 1 place: the footerRight of “The Solar Cycle · Epistemic & Consciousness Map” ; “audit” in 1 place: the subtitle of “The Solar Cycle · Epistemic & Consciousness Map” ; “canonical” in 3 places: “Stated / Canonical”, “Canonical (I)”, the note of “Narrator Mask (Surface Self-Account)” *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 1 text: “Urth · Severian's Alzabo Gestalt”

**Visual Quality & Composition Standard for `solar-cycle-epistemic` (`diagram:epistemic`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `solar-cycle-epistemic`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/solar-cycle.json`.
2. **Protect hard `p25` byte floor**: currently `32,537 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 6: `solar-cycle-genealogy` — The Solar Cycle · Genealogy (P2, `genealogy`)

- **Directory:** `data/solar-cycle-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** The lines distinguish blood relations from adoption, borrowed names, transferred memories and possession. Apu-Punchau and the bearer of the New Sun are Severian at different points on his journey. Silkhorn is a reader’s name for a narrator whose identity is disputed.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `57,655 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 4` | ok | PASS |
| `stops` | `44` | `>= 20` | ok | PASS |
| `sources` | `29` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `57,655 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 41, unions: 8, houses: 4, edges: 27.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 8 | 44 | 0 | 21 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `solar-cycle-genealogy` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 7 entries in geography.sources: 0 https://www.siriusfiction.com/lexicon.html, 1 https://i.gr-assets.com/images/S/photo.goodreads.com/hostedi ; 6 entries in the sources of “Lineages & Key Threads”: 0 https://www.siriusfiction.com/lexicon.html, 1 https://i.gr-assets.com/images/S/photo
- **LOOK: Jargon** (`2`): “ontological” in 1 place: “Whorl & Silkhorn Ontological Lens” ; “witness” in 1 place: the note of “Hoof”
- **LOOK: Straight quotes** (`1`): 1 text: “Urth · Severian's Hidden Family & Alzabo Line”

**Visual Quality & Composition Standard for `solar-cycle-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `solar-cycle-genealogy`:**
1. **Eradicate all 19 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/solar-cycle.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `57,655 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 6: `solar-cycle-timeline` — The Solar Cycle · Timeline (P2, `timeline:cycle`)

- **Directory:** `data/solar-cycle-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Repeating / looped temporal architecture (`timeline:cycle`): distinguishes iterations/cycles clearly while cross-linking causal echoes across loops.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`
- **Current Sheet Note:** The Book of the Long Sun follows the Whorl’s clock. Each block uses its own chronology. The passages between worlds cross different clocks, and several memories are told by a successor to the person who lived them.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `87,645 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `57` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `15` | `>= 4` | ok | PASS |
| `routes / stops` | `40` routes / `138` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `25` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 57, tracks: 4, links: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-shadow-of-the-torturer.json` | The Shadow of the Torturer | 5 | 14 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-02-the-claw-of-the-conciliator.json` | The Claw of the Conciliator | 3 | 10 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-03-the-sword-of-the-lictor.json` | The Sword of the Lictor | 3 | 11 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-04-the-citadel-of-the-autarch.json` | The Citadel of the Autarch | 2 | 12 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-05-the-urth-of-the-new-sun.json` | The Urth of the New Sun | 3 | 21 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-06-nightside-the-long-sun.json` | Nightside the Long Sun | 5 | 10 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-07-lake-of-the-long-sun.json` | Lake of the Long Sun | 2 | 9 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-08-calde-of-the-long-sun.json` | Caldé of the Long Sun | 3 | 9 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `vol-09-exodus-from-the-long-sun.json` | Exodus from the Long Sun | 2 | 7 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-10-on-blues-waters.json` | On Blue’s Waters | 3 | 8 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-11-in-greens-jungles.json` | In Green’s Jungles | 5 | 10 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-12-return-to-the-whorl.json` | Return to the Whorl | 4 | 17 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `solar-cycle-timeline` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`5`): 4 entries in geography.sources: 2 https://en.wikipedia.org/wiki/The_Book_of_the_Long_Sun, 4 https://wolfewiki.com/pmwiki/pmwiki.php?n=Main.T ; 4 entries in the sources of “Nightside the Long Sun”: 0 https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun, 1 https://en.wikipedia.org/wi ; 1 entry in the sources of “On Blue’s Waters”: 0 https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 5 places: the note of “Apu-Punchau Slain”, the limits of “Nightside the Long Sun”, the limits of “Lake of the Long Sun” and 2 m
- **LOOK: Straight quotes** (`1`): 1 text: “Severian's Journey”

**Visual Quality & Composition Standard for `solar-cycle-timeline` (`timeline:cycle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `solar-cycle-timeline`:**
1. **Eradicate all 20 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/solar-cycle.json`.
2. **Protect hard `p25` byte floor**: currently `87,645 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 12 volume(s) currently lacking visit callouts** (“The Shadow of the Torturer”, “The Claw of the Conciliator”, “The Sword of the Lictor”, “The Citadel of the Autarch”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 6 of 6: `urth` — Urth (P2, `land`)

- **Directory:** `data/urth/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** This reconstruction of the northwestern Commonwealth follows Lexicon Urthus, including its western coast and the Fons ending in the desert. Suford Lewis’s earlier map joins the Fons to Gyoll and suggests the locations of Foila’s and Melito’s homes. Distances, terrain and the northern front are conjectural. Nessus and D…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `135,627 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `162` | `>= 8` | ok | PASS |
| `stops` | `383` | `>= 40` | ok | PASS |
| `passages` | `37` | `>= 18` | ok | PASS |
| `sources` | `8` | `>= 5` | ok | PASS |
| `relief` | `26` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `17` (9 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 37 (8 major) · estimates: 30 · regions: 10 · titles: 22 · details: 25 · rivers: 10, hills: 0, ridges: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `new-01.json` | The Shadow of the Torturer | 38 | 98 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `new-02.json` | The Claw of the Conciliator | 34 | 79 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `new-03.json` | The Sword of the Lictor | 28 | 69 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `new-04.json` | The Citadel of the Autarch | 34 | 83 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `coda-01.json` | The Urth of the New Sun | 28 | 54 | 0 | 7 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `urth` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`5`): 23 of 38 in “The Shadow of the Torturer”: Thecla, Vodalus, Thea, Valeria, Master Gurloes, Master Palaemon, Ultan, Cyby and 15 more ; 23 of 34 in “The Claw of the Conciliator”: The green man, Morwenna, Eusebia, Barnoch, Hethor, The uhlan, Rudesind, Alcalde of Saltus and 15  ; 13 of 28 in “The Sword of the Lictor”: Cyriaca, Jader, Agia, Decuman, Typhon, Piaton, Hetman of Murene, Llibio and 5 more *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 2 places: “Quiesco”, “Liti”
- **LOOK: Jargon** (`1`): “witness” in 4 places: the note of “Baldanders” in “The Urth of the New Sun”, the note of “Followers at the prison” in “The Urth of the New

**Visual Quality & Composition Standard for `urth` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `urth`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/solar-cycle.json`.
2. **Protect hard `p25` byte floor**: currently `135,627 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 5 volume(s) currently lacking visit callouts** (“The Shadow of the Torturer”, “The Claw of the Conciliator”, “The Sword of the Lictor”, “The Citadel of the Autarch”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/solar-cycle.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/solar-cycle.json` **COMPLETELY REPLACES** the work's object in `data/plates/memory.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `in-greens-jungles` (`data/plates/memory.json`)
- **Current metrics:** 7 events, 3 sources, 4 places, 0 routes, 4 links.
- **Current `focus`:** Paper supplies mark a break in a narrative whose speaker repeatedly crosses other boundaries. In Blanko the war is local, but the wound he remembers belongs to Green.
- **Current `limit`:** The chapter nine wording is reported in a reader discussion. The distinction between names in an address leaves the timing and nature of any transfer unsettled.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/genewolfe/comments/1ce9fqt/short_sun_horn_silk/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-claw-of-the-conciliator` (`data/plates/memory.json`)
- **Current metrics:** 7 events, 4 sources, 2 places, 0 routes, 4 links.
- **Current `focus`:** A man who claims to come from an age without famine cannot get enough light in his present quarters. A small gift may matter more than the answers Severian purchases.
- **Current `limit`:** Saltus follows accounts of the fair and an excerpt of the conversation. The later inventory confirms a fragment in Severian’s bag. It cannot show how the captive got away.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Claw_of_the_Conciliator`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-sword-of-the-lictor` (`data/plates/memory.json`)
- **Current metrics:** 9 events, 2 sources, 4 places, 1 routes, 6 links.
- **Current `focus`:** A voice at a cabin door and a familiar name on the road create two different kinds of recognition. The boy who travels with Severian survives the loss of his family only briefly.
- **Current `limit`:** The road attack and the carved hand belong to separate places. Accounts differ about the source of Typhon’s revival.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/sword-citadel/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-urth-of-the-new-sun` (`data/plates/memory.json`)
- **Current metrics:** 8 events, 3 sources, 4 places, 0 routes, 4 links.
- **Current `focus`:** Severian must revise two deaths, his city’s and his own. The towers he imagines far below him still project above the water when he enters the Citadel.
- **Current `limit`:** The first submerged Citadel belongs to a dream. The account of death aboard ship comes much later through the Hierodules. Juturna’s presence supplies no shared swimming route.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Urth_of_the_New_Sun`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/solar-cycle patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/urth/`, `data/solar-whorl/`, `data/solar-blue-green/`, `data/solar-cycle-genealogy/`, `data/solar-cycle-timeline/`, `data/solar-cycle-epistemic/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/solar-cycle/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/solar-blue-green/`, `data/solar-whorl/`, `data/solar-cycle-epistemic/`, `data/solar-cycle-genealogy/`, `data/solar-cycle-timeline/`, `data/urth/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/solar-cycle.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/solar-cycle.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: solar-blue-green (land)
/usr/bin/python3 tools/preview.py --spec data/solar-blue-green/map.json --out .scratch/solar-blue-green/full
/usr/bin/python3 tools/preview.py --spec data/solar-blue-green/map.json --crop 0,0,700,480 --out .scratch/solar-blue-green/nw
/usr/bin/python3 tools/preview.py --spec data/solar-blue-green/map.json --crop 700,0,700,480 --out .scratch/solar-blue-green/ne
/usr/bin/python3 tools/preview.py --spec data/solar-blue-green/map.json --crop 0,480,700,480 --out .scratch/solar-blue-green/sw
/usr/bin/python3 tools/preview.py --spec data/solar-blue-green/map.json --crop 700,480,700,480 --out .scratch/solar-blue-green/se
/usr/bin/python3 tools/preview.py solar-blue-green --reader --out .scratch/solar-blue-green/reader
# Sheet: solar-whorl (elevation)
/usr/bin/python3 tools/preview.py --spec data/solar-whorl/map.json --out .scratch/solar-whorl/full
/usr/bin/python3 tools/preview.py --spec data/solar-whorl/map.json --crop 0,0,700,480 --out .scratch/solar-whorl/nw
/usr/bin/python3 tools/preview.py --spec data/solar-whorl/map.json --crop 700,0,700,480 --out .scratch/solar-whorl/ne
/usr/bin/python3 tools/preview.py --spec data/solar-whorl/map.json --crop 0,480,700,480 --out .scratch/solar-whorl/sw
/usr/bin/python3 tools/preview.py --spec data/solar-whorl/map.json --crop 700,480,700,480 --out .scratch/solar-whorl/se
/usr/bin/python3 tools/preview.py solar-whorl --reader --out .scratch/solar-whorl/reader
# Sheet: solar-cycle-epistemic (diagram:epistemic)
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-epistemic/map.json --out .scratch/solar-cycle-epistemic/full
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-epistemic/map.json --crop 0,0,700,480 --out .scratch/solar-cycle-epistemic/nw
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-epistemic/map.json --crop 700,0,700,480 --out .scratch/solar-cycle-epistemic/ne
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-epistemic/map.json --crop 0,480,700,480 --out .scratch/solar-cycle-epistemic/sw
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-epistemic/map.json --crop 700,480,700,480 --out .scratch/solar-cycle-epistemic/se
/usr/bin/python3 tools/preview.py solar-cycle-epistemic --reader --out .scratch/solar-cycle-epistemic/reader
# Sheet: solar-cycle-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-genealogy/map.json --out .scratch/solar-cycle-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-genealogy/map.json --crop 0,0,700,480 --out .scratch/solar-cycle-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-genealogy/map.json --crop 700,0,700,480 --out .scratch/solar-cycle-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-genealogy/map.json --crop 0,480,700,480 --out .scratch/solar-cycle-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-genealogy/map.json --crop 700,480,700,480 --out .scratch/solar-cycle-genealogy/se
/usr/bin/python3 tools/preview.py solar-cycle-genealogy --reader --out .scratch/solar-cycle-genealogy/reader
# Sheet: solar-cycle-timeline (timeline:cycle)
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-timeline/map.json --out .scratch/solar-cycle-timeline/full
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-timeline/map.json --crop 0,0,700,480 --out .scratch/solar-cycle-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-timeline/map.json --crop 700,0,700,480 --out .scratch/solar-cycle-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-timeline/map.json --crop 0,480,700,480 --out .scratch/solar-cycle-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/solar-cycle-timeline/map.json --crop 700,480,700,480 --out .scratch/solar-cycle-timeline/se
/usr/bin/python3 tools/preview.py solar-cycle-timeline --reader --out .scratch/solar-cycle-timeline/reader
# Sheet: urth (land)
/usr/bin/python3 tools/preview.py --spec data/urth/map.json --out .scratch/urth/full
/usr/bin/python3 tools/preview.py --spec data/urth/map.json --crop 0,0,700,480 --out .scratch/urth/nw
/usr/bin/python3 tools/preview.py --spec data/urth/map.json --crop 700,0,700,480 --out .scratch/urth/ne
/usr/bin/python3 tools/preview.py --spec data/urth/map.json --crop 0,480,700,480 --out .scratch/urth/sw
/usr/bin/python3 tools/preview.py --spec data/urth/map.json --crop 700,480,700,480 --out .scratch/urth/se
/usr/bin/python3 tools/preview.py urth --reader --out .scratch/urth/reader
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
}' urth solar-whorl solar-blue-green solar-cycle-genealogy solar-cycle-timeline solar-cycle-epistemic

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/urth/map.json
/usr/bin/node tools/check.js --spec data/solar-whorl/map.json
/usr/bin/node tools/check.js --spec data/solar-blue-green/map.json
/usr/bin/node tools/check.js --spec data/solar-cycle-genealogy/map.json
/usr/bin/node tools/check.js --spec data/solar-cycle-timeline/map.json
/usr/bin/node tools/check.js --spec data/solar-cycle-epistemic/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/urth/map.json --json
/usr/bin/node tools/review.js --spec data/solar-whorl/map.json --json
/usr/bin/node tools/review.js --spec data/solar-blue-green/map.json --json
/usr/bin/node tools/review.js --spec data/solar-cycle-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/solar-cycle-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/solar-cycle-epistemic/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/solar-cycle.test.js

# 8. Validate patches/solar-cycle.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/solar-cycle.json","utf8"));
if(p.group!=="solar-cycle")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/solar-cycle.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `solar-blue-green` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `solar-whorl` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `solar-cycle-epistemic` (`diagram:epistemic`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `solar-cycle-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `solar-cycle-timeline` (`timeline:cycle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `urth` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `in-greens-jungles`:** Complete replacement plate submitted in `patches/solar-cycle.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-claw-of-the-conciliator`:** Complete replacement plate submitted in `patches/solar-cycle.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-sword-of-the-lictor`:** Complete replacement plate submitted in `patches/solar-cycle.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-urth-of-the-new-sun`:** Complete replacement plate submitted in `patches/solar-cycle.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/solar-cycle/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/solar-cycle.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/solar-cycle.json` (NEVER `tools/kit/write.js` or shared register files).
