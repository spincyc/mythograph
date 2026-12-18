# Plan 044: The Wheel of Time (`wheel-of-time`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `044 / 146` |
| **Source Group** | `wheel-of-time` (The Wheel of Time) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `epic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **15** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**3 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/epic.json`) |
| **Blocked Citations to Eradicate** | **20 file occurrence(s)** across 19 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/wheel-of-time.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/epic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/wheel-of-time.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/wheel-of-time/` | **P0 (stub)** | `geography.json` (3.0 KiB), `land.json` (14.0 KiB), `map.json` (0.8 KiB), `passages.json` (8.3 KiB), `places.json` (7.5 KiB) | `34,291 B` |
| `data/wheel-of-time-genealogy/` | PASS (protect) | `geography.json` (52.7 KiB), `lineages.json` (8.2 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB) | `63,148 B` |
| `data/wheel-of-time-timeline/` | **P2 (thin)** | `geography.json` (81.0 KiB), `map.json` (0.9 KiB), `places.json` (0.5 KiB), `vol-01-new-spring.json` (2.9 KiB), `vol-02-the-eye-of-the-world.json` (8.2 KiB), `vol-03-the-great-hunt.json` (1.3 KiB), `vol-04-the-dragon-reborn.json` (0.9 KiB), `vol-05-the-shadow-rising.json` (1.4 KiB), `vol-06-the-fires-of-heaven.json` (1.2 KiB), `vol-07-lord-of-chaos.json` (1.0 KiB), `vol-08-a-crown-of-swords.json` (0.8 KiB), `vol-09-the-path-of-daggers.json` (0.8 KiB), `vol-10-winters-heart.json` (0.9 KiB), `vol-11-crossroads-of-twilight.json` (1.3 KiB), `vol-12-knife-of-dreams.json` (1.3 KiB), `vol-13-the-gathering-storm.json` (1.1 KiB), `vol-14-towers-of-midnight.json` (1.7 KiB), `vol-15-a-memory-of-light.json` (5.0 KiB) | `114,971 B` |
| `data/wheel-of-time-cosmology/` | **P2 (thin)** | `geography.json` (26.4 KiB), `map.json` (0.6 KiB) | `27,654 B` |

- **Group Focused Test(s):** `tests/wheel-of-time.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/wheel-of-time.json` (write `{"group":"wheel-of-time"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/epic.json`, `data/works/epic.json`, `docs/readings/epic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/wheel-of-time.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`wheel-of-time`** (`land`): preserve sheet ID `wheel-of-time`, book title(s) [“New Spring”, “The Eye of the World”, “The Great Hunt”, “The Dragon Reborn”, “The Shadow Rising”, “The Fires of Heaven”, “Lord of Chaos”, “A Crown of Swords”, “The Path of Daggers”, “Winter’s Heart”, “Crossroads of Twilight”, “Knife of Dreams”, “The Gathering Storm”, “Towers of Midnight”, “A Memory of Light”], and every valid existing ID (71 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`wheel-of-time-genealogy`** (`genealogy`): preserve sheet ID `wheel-of-time-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (34 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`wheel-of-time-timeline`** (`timeline:cycle`): preserve sheet ID `wheel-of-time-timeline`, book title(s) [“New Spring”, “The Eye of the World”, “The Great Hunt”, “The Dragon Reborn”, “The Shadow Rising”, “The Fires of Heaven”, “Lord of Chaos”, “A Crown of Swords”, “The Path of Daggers”, “Winter’s Heart”, “Crossroads of Twilight”, “Knife of Dreams”, “The Gathering Storm”, “Towers of Midnight”, “A Memory of Light”], and every valid existing ID (60 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`wheel-of-time-cosmology`** (`diagram:cosmology`): preserve sheet ID `wheel-of-time-cosmology`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **15 work(s)** in subject `epic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `new-spring` | New Spring | Robert Jordan | The Wheel of Time · Prequel | `direct` | `wheel-of-time` / New Spring | 8 / 8 | clean |
| 2 | `the-eye-of-the-world` | The Eye of the World | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / The Eye of the World | 10 / 10 | clean |
| 3 | `the-great-hunt` | The Great Hunt | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / The Great Hunt | 10 / 10 | clean |
| 4 | `the-dragon-reborn` | The Dragon Reborn | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / The Dragon Reborn | 9 / 9 | clean |
| 5 | `the-shadow-rising` | The Shadow Rising | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / The Shadow Rising | 9 / 9 | clean |
| 6 | `the-fires-of-heaven` | The Fires of Heaven | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / The Fires of Heaven | 9 / 9 | clean |
| 7 | `lord-of-chaos` | Lord of Chaos | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / Lord of Chaos | 9 / 9 | clean |
| 8 | `a-crown-of-swords` | A Crown of Swords | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / A Crown of Swords | 10 / 10 | clean |
| 9 | `the-path-of-daggers` | The Path of Daggers | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / The Path of Daggers | 9 / 9 | clean |
| 10 | `winters-heart` | Winter's Heart | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / Winter’s Heart | 10 / 10 | clean |
| 11 | `crossroads-of-twilight` | Crossroads of Twilight | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / Crossroads of Twilight | 10 / 10 | clean |
| 12 | `knife-of-dreams` | Knife of Dreams | Robert Jordan | The Wheel of Time | `direct` | `wheel-of-time` / Knife of Dreams | 10 / 10 | clean |
| 13 | `the-gathering-storm` | The Gathering Storm | Robert Jordan & Brandon Sanderson | The Wheel of Time | `direct` | `wheel-of-time` / The Gathering Storm | 10 / 10 | clean |
| 14 | `towers-of-midnight` | Towers of Midnight | Robert Jordan & Brandon Sanderson | The Wheel of Time | `direct` | `wheel-of-time` / Towers of Midnight | 11 / 11 | clean |
| 15 | `a-memory-of-light` | A Memory of Light | Robert Jordan & Brandon Sanderson | The Wheel of Time | `direct` | `wheel-of-time` / A Memory of Light | 12 / 12 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `new-spring` — *New Spring*
- **`work.field` (clean):** `Encounters and relationships` — Macmillan · New Spring, chapter 1, The Hook · publisher excerpt (<https://us.macmillan.com/books/9781250252630/newspring/>)

#### `the-eye-of-the-world` — *The Eye of the World*
- **`work.field` (clean):** `Habitats and boundaries` — Encyclopaedia WoT · The Eye of the World, chapter 49, The Dark One Stirs · chapter summary (<https://www.encyclopaedia-wot.org/Wiki.jsp?page=TEotW,Ch49>)

#### `the-great-hunt` — *The Great Hunt*
- **`work.field` (clean):** `Kinds and names` — Encyclopaedia WoT · Grolm entry and chapter summaries for The Great Hunt 16 and 45 (<https://encyclopaedia-wot.org/Wiki.jsp?page=Grolm>)

#### `the-dragon-reborn` — *The Dragon Reborn*
- **`work.field` (clean):** `Encounters and relationships` — Tar Valon Library · The Dragon Reborn, chapter 5, Nightmares Walking · summary by Val a’Shain (<https://library.tarvalon.net/index.php?title=The_Dragon_Reborn:_Chapter_5>)

#### `the-shadow-rising` — *The Shadow Rising*
- **`work.field` (clean):** `Encounters and relationships` — Tar Valon Library · The Shadow Rising, chapter 48, An Offer Refused · summary by Estyrien al’Halien (<https://library.tarvalon.net/index.php?title=The_Shadow_Rising%3A_Chapter_48>)

#### `the-fires-of-heaven` — *The Fires of Heaven*
- **`work.field` (clean):** `Kinds and names` — Encyclopaedia WoT · Elephants, chapter 17 recap (<https://encyclopaedia-wot.org/Wiki.jsp?page=Elephants>)

#### `lord-of-chaos` — *Lord of Chaos*
- **`work.field` (clean):** `Encounters and relationships` — Encyclopaedia WoT · Lord of Chaos, chapter 54, The Sending · chapter recap (<https://www.encyclopaedia-wot.org/Wiki.jsp?page=LoC%2CCh54>)

#### `a-crown-of-swords` — *A Crown of Swords*
- **`work.field` (clean):** `Kinds and names` — Encyclopaedia WoT · Gholam entry and A Crown of Swords chapter 38–39 summaries (<https://encyclopaedia-wot.org/Wiki.jsp?page=Gholam>)

#### `the-path-of-daggers` — *The Path of Daggers*
- **`work.field` (clean):** `Kinds and names` — Tar Valon Library · chapter 6 summary by Val a’Shain, Chulein’s viewpoint (<https://library.tarvalon.net/index.php?title=The_Path_of_Daggers:_Chapter_6>)

#### `winters-heart` — *Winter's Heart*
- **`work.field` (clean):** `Encounters and relationships` — Encyclopaedia WoT · Winter’s Heart, chapter 2, Taken · chapter summary (<https://encyclopaedia-wot.org/Wiki.jsp?page=WH,Ch2>)

#### `crossroads-of-twilight` — *Crossroads of Twilight*
- **`work.field` (clean):** `Encounters and relationships` — crobertson.aboa.org · Crossroads of Twilight, chapter 26, In So Habor · summary (<https://crobertson.aboa.org/books/cot/ch26.html>)

#### `knife-of-dreams` — *Knife of Dreams*
- **`work.field` (clean):** `Encounters and relationships` — Tar Valon Library · chapter 28, In Malden · Galina’s viewpoint, synopsis (<https://library.tarvalon.net/index.php?title=Knife_of_Dreams:_Chapter_28>)

#### `the-gathering-storm` — *The Gathering Storm*
- **`work.field` (clean):** `Kinds and names` — Tar Valon Library · The Gathering Storm, chapter 40 · Egwene’s viewpoint, chapter summary (<https://library.tarvalon.net/index.php?title=The_Gathering_Storm:_Chapter_40>)

#### `towers-of-midnight` — *Towers of Midnight*
- **`work.field` (clean):** `Development and transformation` — Tar Valon Library · chapter 1, Apples First · summary (<https://library.tarvalon.net/index.php?title=Towers_of_Midnight%3A_Chapter_1>)

#### `a-memory-of-light` — *A Memory of Light*
- **`work.field` (clean):** `Encounters and relationships` — Tar Valon Library · chapter 35 recap, Olver and Faile in the Blight (<https://library.tarvalon.net/index.php?title=A_Memory_of_Light%3A_Chapter_35>)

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
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/chronology/scene-anchors.json` | 13.9 KiB | JSON keys: title, targets[9], summary, confidence, cases[9] |
| `research/chronology/scene-anchors.md` | 5.3 KiB | Nine local clocks hidden in opening scenes · The Wheel of Time · The Elric Saga · The Coldfire Trilogy · The Dying Earth · Earthsea · Between Two Fires · The Books of Babel |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-orders.json` | 41.8 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[9], citations[9], plates[4] |
| `research/diagrams/plates-orders.md` | 6.2 KiB | What can a circle mean? · The Wheel of Time · The returning Age and the fading story · Inferno · Three circles and three rounds · Middle-earth · What the Ring-verse counts · Journey to the West · Five recipients, unequal offices |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (24, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/scenes-v2/`: `wheel-of-time.json`, `wheel-of-time.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `kingdoms-oracles.json`, `kingdoms-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern / Mid-20th-Century Edition Research (with Open-Archive Checks Where Public Domain Applies)**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=New%20Spring%20Robert%20Jordan` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 20 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `wheel-of-time` | data/wheel-of-time/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wheel_of_Time` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-00.json (“New Spring”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/New_Spring` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-01.json (“The Eye of the World”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Eye_of_the_World` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-02.json (“The Great Hunt”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Great_Hunt` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-03.json (“The Dragon Reborn”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Dragon_Reborn` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-04.json (“The Shadow Rising”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Shadow_Rising` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-05.json (“The Fires of Heaven”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Fires_of_Heaven` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-06.json (“Lord of Chaos”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lord_of_Chaos` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-07.json (“A Crown of Swords”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Crown_of_Swords` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-08.json (“The Path of Daggers”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Path_of_Daggers` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-09.json (“Winter’s Heart”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Winter%27s_Heart` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-10.json (“Crossroads of Twilight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Crossroads_of_Twilight` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-11.json (“Knife of Dreams”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Knife_of_Dreams` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-12.json (“The Gathering Storm”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Gathering_Storm_(novel)` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-13.json (“Towers of Midnight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Towers_of_Midnight` |
| Sheet `wheel-of-time` | data/wheel-of-time/books/wot-14.json (“A Memory of Light”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Memory_of_Light` |
| Sheet `wheel-of-time-timeline` | data/wheel-of-time-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wheel_of_Time` |
| Sheet `wheel-of-time-timeline` | data/wheel-of-time-timeline/geography.json -> sources[79] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Memory_of_Light` |
| Sheet `wheel-of-time-timeline` | data/wheel-of-time-timeline/vol-15-a-memory-of-light.json (“A Memory of Light”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Memory_of_Light` |
| Sheet `wheel-of-time-cosmology` | data/wheel-of-time-cosmology/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wheel_of_Time` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/wheel-of-time.json`, create `.scratch/wheel-of-time/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~58 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**3 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `wheel-of-time` | `land` | `orig` | **P0 (stub)** | `34,291 B` | `74,602 B` | `135,825 B` | `1.000` | 16 | 2 deficit(s): dirBytes: 34291 < historical p25 74602; weak_citation: en.wikipedia.org |
| `wheel-of-time-genealogy` | `genealogy` | `orig` | PASS | `63,148 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `wheel-of-time-timeline` | `timeline:cycle` | `orig` | **P2 (thin)** | `114,971 B` | `53,907 B` | `68,539 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `wheel-of-time-cosmology` | `diagram:cosmology` | `orig` | **P2 (thin)** | `27,654 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `wheel-of-time` — The Westlands & The Aiel Waste (P0, `land`)

- **Directory:** `data/wheel-of-time/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Continental atlas of the Westlands, the Great Blight, the Spine of the World, and the Aiel Waste across all fifteen published novels of Robert Jordan and Brandon Sanderson’s The Wheel of Time (New Spring and Books 1–14, 978–1000 NE), strictly following books-only canon. Non-Euclidean transits (The Ways, Portal Stones, …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `34,291 B` | **`74,602 B`** (p50: `135,825 B`) | **+40,311 B needed** | **FAIL** |
| `routes` | `352` | `>= 8` | ok | PASS |
| `stops` | `996` | `>= 40` | ok | PASS |
| `passages` | `93` | `>= 18` | ok | PASS |
| `sources` | `5` | `>= 5` | ok | PASS |
| `relief` | `52` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `5` (7 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `16` | `0` | **remove 16 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 34291 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 71 (33 major) · estimates: 5 · regions: 18 · titles: 42 · details: 16 · rivers: 15, hills: 9, ridges: 28.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/wot-00.json` | New Spring | 5 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-01.json` | The Eye of the World | 20 | 111 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-02.json` | The Great Hunt | 20 | 63 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-03.json` | The Dragon Reborn | 22 | 76 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-04.json` | The Shadow Rising | 24 | 73 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-05.json` | The Fires of Heaven | 21 | 68 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-06.json` | Lord of Chaos | 26 | 70 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-07.json` | A Crown of Swords | 23 | 43 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `books/wot-08.json` | The Path of Daggers | 19 | 46 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `books/wot-09.json` | Winter’s Heart | 26 | 52 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-10.json` | Crossroads of Twilight | 27 | 49 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-11.json` | Knife of Dreams | 29 | 54 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/wot-12.json` | The Gathering Storm | 26 | 73 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `books/wot-13.json` | Towers of Midnight | 31 | 96 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/wot-14.json` | A Memory of Light | 33 | 108 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `wheel-of-time` (21 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`12`): 5 of 20 in “The Eye of the World”: Elayne Trakand, Gawyn Trakand, Galad Damodred, Morgase Trakand, Min Farshaw ; 2 of 20 in “The Great Hunt”: Thom Merrilin, Gawyn Trakand ; 5 of 22 in “The Dragon Reborn”: Siuan Sanche, Gawyn Trakand, Galad Damodred, Juilin Sandar, Padan Fain *(+9 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 8 places: “Medo”, “Taien”, “Watch Hill”, “Deven Ride”, “Market Sheran”, “Niamh Passes”, “Tremalking”, “Cantorin”
- **LOOK: Long note** (`5`): the sheet’s note is 155 words ; the note of “Moiraine Damodred” in “New Spring” is 49 words ; the note of “Rand al’Thor” in “The Eye of the World” is 47 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “ledger” in 1 place: the note of “Verin Mathwin” in “The Gathering Storm” ; “witness” in 5 places: the note of “Hurin” in “The Great Hunt”, the note of “Min Farshaw” in “The Shadow Rising”, the note of “Min Farshaw”
- **LOOK: Straight quotes** (`1`): 9 texts: “Thakan'dar”, “Tarwin's Gap”, “World's End” and 6 more

**Visual Quality & Composition Standard for `wheel-of-time` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `wheel-of-time`:**
1. **Eradicate all 16 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wheel-of-time.json`.
2. **Meet hard historical `p25` byte floor (+40,311 B minimum, from 34,291 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 15 volume(s) currently lacking visit callouts** (“New Spring”, “The Eye of the World”, “The Great Hunt”, “The Dragon Reborn”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (21 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `wheel-of-time-cosmology` — The Wheel of Time · The Returning Age & the Pattern (P2, `diagram:cosmology`)

- **Directory:** `data/wheel-of-time-cosmology/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cosmology`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** The Returning Age, the Fading Story, the Great Pattern & Editorial Seven-Spoke Commentary
- **Current Sheet Note:** Maps the cosmological architecture of Robert Jordan’s opening passage in The Eye of the World (ch. 1, An Empty Road): asks whether a cycle can repeat even when its story is lost. Pairs the returning Wheel of Time (driven by the True Source) with a distinct fading transmission strip (Memory -> Legend -> Myth -> Long For…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `27,654 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `27,654 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cosmology` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `astrolabe.rings` | Support | `2` | `>= 1` | PASS | Concentric cosmological spheres/planes of the world model (minimum 1; aim for 3–6). |
| `astrolabe.nodes` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Named entities, realms, or phenomena positioned on their verified cosmological rings. |
| `spine.steps` | Support | `5` | `>= 1` | PASS | Ordered vertical/linear cosmological or narrative progression steps beside the astrolabe (minimum 1). |
| `matrix.rows` | Support | `6` | `>= 1` | PASS | CORE (>=4): Distinct structural categories, realms, or factions forming matrix rows. |
| `matrix.columns` | Support | `4` | `>= 1` | PASS | CORE (>=4): Distinct attributes, eras, or system axes forming matrix columns. |
| `legend` | Support | `3` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 6/6.

**Current `tools/review.js` Findings on `wheel-of-time-cosmology` (9 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`4`): “The Returning Age, the Fading Story, the Great Pattern &…” is 12 words ; “Can a Cycle Repeat Even When Its Story Is Lost? · The Eye…” is 19 words ; “FADING TRANSMISSION STRIP · STOPS AT OBLIVION WHILE THE W…” is 11 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`5`): “analytical” in 1 place: “ANALYTICAL QUESTION” ; “audit” in 2 places: the panelTitle of “The Wheel of Time · The Returning Age & the Pattern”, “Cycle, Memory & Editorial Audit Matrix” ; “matrix” in 2 places: “Cycle & Transmission Matrix”, “Cycle, Memory & Editorial Audit Matrix” *(+2 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `wheel-of-time-cosmology` (`diagram:cosmology`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `wheel-of-time-cosmology`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wheel-of-time.json`.
2. **Protect hard `p25` byte floor**: currently `27,654 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (9 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `wheel-of-time-timeline` — The Wheel of Time · Timeline (P2, `timeline:cycle`)

- **Directory:** `data/wheel-of-time-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Repeating / looped temporal architecture (`timeline:cycle`): distinguishes iterations/cycles clearly while cross-linking causal echoes across loops.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`
- **Current Sheet Note:** The Wheel repeats Ages. These scenes follow one turning from the breach of the prison to its repair. The spacing changes between eras and between parallel stories.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `114,971 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `60` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `15` | `>= 4` | ok | PASS |
| `routes / stops` | `30` routes / `138` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `95` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 60, tracks: 4, links: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-new-spring.json` | New Spring | 4 | 16 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `vol-02-the-eye-of-the-world.json` | The Eye of the World | 8 | 53 | 0 | 46 | **NO `route.visits` — add cited visits** |
| `vol-03-the-great-hunt.json` | The Great Hunt | 1 | 5 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-04-the-dragon-reborn.json` | The Dragon Reborn | 1 | 3 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-05-the-shadow-rising.json` | The Shadow Rising | 1 | 5 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-06-the-fires-of-heaven.json` | The Fires of Heaven | 1 | 4 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-07-lord-of-chaos.json` | Lord of Chaos | 1 | 3 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-08-a-crown-of-swords.json` | A Crown of Swords | 1 | 2 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-09-the-path-of-daggers.json` | The Path of Daggers | 1 | 2 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-10-winters-heart.json` | Winter’s Heart | 1 | 2 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-11-crossroads-of-twilight.json` | Crossroads of Twilight | 1 | 4 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-12-knife-of-dreams.json` | Knife of Dreams | 1 | 3 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-13-the-gathering-storm.json` | The Gathering Storm | 1 | 4 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-14-towers-of-midnight.json` | Towers of Midnight | 1 | 5 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `vol-15-a-memory-of-light.json` | A Memory of Light | 6 | 27 | 0 | 21 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `wheel-of-time-timeline` (15 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://www.encyclopaedia-wot.org/, 2 https://wot.fandom.com/wiki/New_Era, 3 https://wot.fandom.com/wiki/T
- **LOOK: Long note** (`12`): the note of “Bowl Located in Ebou Dar” is 51 words ; the note of “Bowl of the Winds Used” is 50 words ; the note of “Cleansing of Saidin” is 49 words *(+9 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 4 places: the note of “Rhuidean glass columns (Bore & strike)”, the note of “Perrin sees the summit”, the note of “Ancestral me
- **LOOK: Straight quotes** (`1`): 1 text: “Tarmon Gai'don & Fourth Age”

**Visual Quality & Composition Standard for `wheel-of-time-timeline` (`timeline:cycle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `wheel-of-time-timeline`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/wheel-of-time.json`.
2. **Protect hard `p25` byte floor**: currently `114,971 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 15 volume(s) currently lacking visit callouts** (“New Spring”, “The Eye of the World”, “The Great Hunt”, “The Dragon Reborn”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (15 total: Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `wheel-of-time-genealogy` (`genealogy`): `63,148 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/wheel-of-time patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/epic.json`, `data/plates/epic.json`, `docs/readings/epic.md`, and every existing file in `data/wheel-of-time/`, `data/wheel-of-time-genealogy/`, `data/wheel-of-time-timeline/`, `data/wheel-of-time-cosmology/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/wheel-of-time/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/wheel-of-time/`, `data/wheel-of-time-cosmology/`, `data/wheel-of-time-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/wheel-of-time.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/wheel-of-time.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: wheel-of-time (land)
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time/map.json --out .scratch/wheel-of-time/full
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time/map.json --crop 0,0,700,480 --out .scratch/wheel-of-time/nw
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time/map.json --crop 700,0,700,480 --out .scratch/wheel-of-time/ne
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time/map.json --crop 0,480,700,480 --out .scratch/wheel-of-time/sw
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time/map.json --crop 700,480,700,480 --out .scratch/wheel-of-time/se
/usr/bin/python3 tools/preview.py wheel-of-time --reader --out .scratch/wheel-of-time/reader
# Sheet: wheel-of-time-cosmology (diagram:cosmology)
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-cosmology/map.json --out .scratch/wheel-of-time-cosmology/full
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-cosmology/map.json --crop 0,0,700,480 --out .scratch/wheel-of-time-cosmology/nw
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-cosmology/map.json --crop 700,0,700,480 --out .scratch/wheel-of-time-cosmology/ne
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-cosmology/map.json --crop 0,480,700,480 --out .scratch/wheel-of-time-cosmology/sw
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-cosmology/map.json --crop 700,480,700,480 --out .scratch/wheel-of-time-cosmology/se
/usr/bin/python3 tools/preview.py wheel-of-time-cosmology --reader --out .scratch/wheel-of-time-cosmology/reader
# Sheet: wheel-of-time-timeline (timeline:cycle)
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-timeline/map.json --out .scratch/wheel-of-time-timeline/full
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-timeline/map.json --crop 0,0,700,480 --out .scratch/wheel-of-time-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-timeline/map.json --crop 700,0,700,480 --out .scratch/wheel-of-time-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-timeline/map.json --crop 0,480,700,480 --out .scratch/wheel-of-time-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/wheel-of-time-timeline/map.json --crop 700,480,700,480 --out .scratch/wheel-of-time-timeline/se
/usr/bin/python3 tools/preview.py wheel-of-time-timeline --reader --out .scratch/wheel-of-time-timeline/reader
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
}' wheel-of-time wheel-of-time-genealogy wheel-of-time-timeline wheel-of-time-cosmology

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/wheel-of-time/map.json
/usr/bin/node tools/check.js --spec data/wheel-of-time-genealogy/map.json
/usr/bin/node tools/check.js --spec data/wheel-of-time-timeline/map.json
/usr/bin/node tools/check.js --spec data/wheel-of-time-cosmology/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/wheel-of-time/map.json --json
/usr/bin/node tools/review.js --spec data/wheel-of-time-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/wheel-of-time-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/wheel-of-time-cosmology/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/wheel-of-time.test.js

# 8. Validate patches/wheel-of-time.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/wheel-of-time.json","utf8"));
if(p.group!=="wheel-of-time")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/wheel-of-time.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/epic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `wheel-of-time` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `wheel-of-time-cosmology` (`diagram:cosmology`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `wheel-of-time-timeline` (`timeline:cycle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `wheel-of-time-genealogy`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/wheel-of-time/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/wheel-of-time.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/wheel-of-time.json` (NEVER `tools/kit/write.js` or shared register files).
