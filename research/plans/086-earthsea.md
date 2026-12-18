# Plan 086: Earthsea (`earthsea`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `086 / 146` |
| **Source Group** | `earthsea` (Earthsea) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.933`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **6** (0 deferred Wave 3; 1 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **6 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **75 file occurrence(s)** across 33 unique sheet URL(s), 6 flagged plate(s), and 1 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/earthsea.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/earthsea/` | **P1 (thin)** | `earthsea-01.json` (10.5 KiB), `earthsea-02.json` (8.0 KiB), `earthsea-03.json` (11.5 KiB), `earthsea-04.json` (9.3 KiB), `earthsea-05.json` (11.3 KiB), `earthsea-06.json` (12.4 KiB), `geography.json` (3.1 KiB), `land.json` (129.1 KiB), `map.json` (0.5 KiB), `passages.json` (34.3 KiB), `places.json` (25.3 KiB) | `261,226 B` |
| `data/earthsea-genealogy/` | **P1 (thin)** | `geography.json` (33.4 KiB), `lineages.json` (2.8 KiB), `map.json` (0.3 KiB), `places.json` (0.3 KiB) | `37,765 B` |
| `data/earthsea-timeline/` | **P2 (thin)** | `geography.json` (40.1 KiB), `map.json` (0.5 KiB), `places.json` (0.5 KiB), `vol-01-a-wizard-of-earthsea.json` (1.6 KiB), `vol-02-the-tombs-of-atuan.json` (1.7 KiB), `vol-03-the-farthest-shore.json` (1.8 KiB), `vol-04-tehanu.json` (3.4 KiB), `vol-05-tales-from-earthsea.json` (1.9 KiB), `vol-06-the-other-wind.json` (3.3 KiB) | `56,261 B` |
| `data/earthsea-epistemic/` | **P2 (thin)** | `geography.json` (24.1 KiB), `map.json` (0.8 KiB) | `25,440 B` |

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/earthsea.json` (write `{"group":"earthsea"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/earthsea.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`earthsea`** (`land`): preserve sheet ID `earthsea`, book title(s) [“A Wizard of Earthsea”, “The Tombs of Atuan”, “The Farthest Shore”, “Tehanu”, “Tales from Earthsea”, “The Other Wind”], and every valid existing ID (59 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`earthsea-genealogy`** (`genealogy`): preserve sheet ID `earthsea-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (32 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`earthsea-timeline`** (`timeline:chronicle`): preserve sheet ID `earthsea-timeline`, book title(s) [“A Wizard of Earthsea”, “The Tombs of Atuan”, “The Farthest Shore”, “Tehanu”, “Tales from Earthsea”, “The Other Wind”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`earthsea-epistemic`** (`diagram:epistemic`): preserve sheet ID `earthsea-epistemic`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **6 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `a-wizard-of-earthsea` | A Wizard of Earthsea | Ursula K. Le Guin | The Earthsea Cycle | `direct` | `earthsea` / A Wizard of Earthsea | 11 / 11 | clean |
| 2 | `the-tombs-of-atuan` | The Tombs of Atuan | Ursula K. Le Guin | The Earthsea Cycle | `direct` | `earthsea` / The Tombs of Atuan | 10 / 10 | clean |
| 3 | `the-farthest-shore` | The Farthest Shore | Ursula K. Le Guin | The Earthsea Cycle | `direct` | `earthsea` / The Farthest Shore | 11 / 11 | **BLOCKED — MUST REPLACE** |
| 4 | `tehanu` | Tehanu | Ursula K. Le Guin | The Earthsea Cycle | `direct` | `earthsea` / Tehanu | 11 / 11 | clean |
| 5 | `tales-from-earthsea` | Tales from Earthsea | Ursula K. Le Guin | The Earthsea Cycle | `direct` | `earthsea` / Tales from Earthsea | 11 / 11 | clean |
| 6 | `the-other-wind` | The Other Wind | Ursula K. Le Guin | The Earthsea Cycle | `direct` | `earthsea` / The Other Wind | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `a-wizard-of-earthsea` — *A Wizard of Earthsea*
- **`work.field` (clean):** `Habitats and boundaries` — Penguin sample · Warriors in the Mist, pp. 7–9, 14–16 (<https://cdn.penguin.co.uk/dam-assets/books/9780241618042/9780241618042-sample.pdf>)

#### `the-tombs-of-atuan` — *The Tombs of Atuan*
- **`work.field` (clean):** `Encounters and relationships` — Simon & Schuster · chapter 1 excerpt, The Eaten One (<https://www.simonandschuster.com/books/The-Tombs-of-Atuan/Ursula-K-Le-Guin/Earthsea-Cycle/9781442459908>)

#### `the-farthest-shore` — *The Farthest Shore*
- **BLOCKED `work.field` (MUST FIX via `patches/earthsea.json`):** Category `Encounters and relationships` currently cites `Earthsea Reread on r/UrsulaKLeGuin · chapter 8 excerpt of the chief’s account` (https://www.reddit.com/r/UrsulaKLeGuin/comments/g1usrb/earthsea_reread_the_farthest_shore_chapter_8_the/) — blocked domain(s): `reddit.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/fantastic.md` prose update in `.scratch/report.md`.

#### `tehanu` — *Tehanu*
- **`work.field` (clean):** `Kinds and names` — Sharada Bhanu · A Return to the Source · cliff scene, critical essay (<https://www.ursulakleguin.com/return-to-source>)

#### `tales-from-earthsea` — *Tales from Earthsea*
- **`work.field` (clean):** `Habitats and boundaries` — Christopher Cobb, Strange Horizons · On the High Marsh opening excerpt in review (<https://strangehorizons.com/wordpress/non-fiction/reviews/discovering-the-earth-in-earthsea-ursula-k-le-guins-tales-from-earthsea/>)

#### `the-other-wind` — *The Other Wind*
- **`work.field` (clean):** `Encounters and relationships` — Ursula K. Le Guin · The Other Wind · excerpt of Tehanu and the king meeting a dragon (<https://www.ursulakleguin.com/the-other-wind-excerpt-2>)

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
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/scene-anchors.json` | 13.9 KiB | JSON keys: title, targets[9], summary, confidence, cases[9] |
| `research/chronology/scene-anchors.md` | 5.3 KiB | Nine local clocks hidden in opening scenes · The Wheel of Time · The Elric Saga · The Coldfire Trilogy · The Dying Earth · Earthsea · Between Two Fires · The Books of Babel |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-conflicts.json` | 42.9 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[5], citations[5], plates[4] |
| `research/diagrams/plates-conflicts.md` | 5.8 KiB | Who gets to decide what a record proves? · A Clash of Kings · Who appoints the Hand? · Titus Groan · Who can interrupt the rite? · Gravity’s Rainbow · Two maps and the excluded middle · Earthsea · A name heard at the water |
| `research/genealogy/new-households.json` | 46.5 KiB | JSON keys: title, summary, targets[5], confidence, scope, contract[3], graphs[2] |
| `research/genealogy/new-households.md` | 8.9 KiB | The Groan household and the names of Earthsea · How to read the data · Gormenghast · Sources · Earthsea · Sources |

**Additional linked research files (22, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/studies-v2/`: `deceptive-maps.json`, `deceptive-maps.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=A%20Wizard%20of%20Earthsea%20Ursula%20K.%20Le%20Guin` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 75 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ursula_K._Le_Guin` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Wizard_of_Earthsea` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Tombs_of_Atuan` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Farthest_Shore` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_from_Earthsea` |
| Sheet `earthsea` | data/earthsea/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_Wind` |
| Sheet `earthsea` | data/earthsea/earthsea-01.json (“A Wizard of Earthsea”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Wizard_of_Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-01.json (“A Wizard of Earthsea”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-01.json (“A Wizard of Earthsea”) -> sources[6] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/ezcb8t` |
| Sheet `earthsea` | data/earthsea/earthsea-01.json (“A Wizard of Earthsea”) -> sources[7] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/et93zq` |
| Sheet `earthsea` | data/earthsea/earthsea-01.json (“A Wizard of Earthsea”) -> sources[8] | `litcharts.com` | `https://www.litcharts.com/lit/a-wizard-of-earthsea/summary` |
| Sheet `earthsea` | data/earthsea/earthsea-02.json (“The Tombs of Atuan”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Tombs_of_Atuan` |
| Sheet `earthsea` | data/earthsea/earthsea-02.json (“The Tombs of Atuan”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-02.json (“The Tombs of Atuan”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/fc8y7a` |
| Sheet `earthsea` | data/earthsea/earthsea-02.json (“The Tombs of Atuan”) -> sources[6] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/fdavqj` |
| Sheet `earthsea` | data/earthsea/earthsea-03.json (“The Farthest Shore”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Farthest_Shore` |
| Sheet `earthsea` | data/earthsea/earthsea-03.json (“The Farthest Shore”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-03.json (“The Farthest Shore”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/g99nkw` |
| Sheet `earthsea` | data/earthsea/earthsea-03.json (“The Farthest Shore”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Sheet `earthsea` | data/earthsea/earthsea-04.json (“Tehanu”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Sheet `earthsea` | data/earthsea/earthsea-04.json (“Tehanu”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-04.json (“Tehanu”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/tehanu/summary/` |
| Sheet `earthsea` | data/earthsea/earthsea-04.json (“Tehanu”) -> sources[6] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/goz8f6/earthsea_reread_tehanu_chapter_3_ogion/` |
| Sheet `earthsea` | data/earthsea/earthsea-04.json (“Tehanu”) -> sources[7] | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/h0i4dj/earthsea_reread_tehanu_chapter_10_the_dolphin/` |
| Sheet `earthsea` | data/earthsea/earthsea-05.json (“Tales from Earthsea”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_from_Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-05.json (“Tales from Earthsea”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-05.json (“Tales from Earthsea”) -> sources[8] | `reddit.com` | `https://www.reddit.com/r/bookclub/comments/1dudjwv` |
| Sheet `earthsea` | data/earthsea/earthsea-05.json (“Tales from Earthsea”) -> sources[9] | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1dzzavj` |
| Sheet `earthsea` | data/earthsea/earthsea-05.json (“Tales from Earthsea”) -> sources[10] | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1e5gpn7` |
| Sheet `earthsea` | data/earthsea/earthsea-05.json (“Tales from Earthsea”) -> sources[11] | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1e5gqy2` |
| Sheet `earthsea` | data/earthsea/earthsea-06.json (“The Other Wind”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_Wind` |
| Sheet `earthsea` | data/earthsea/earthsea-06.json (“The Other Wind”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea` | data/earthsea/earthsea-06.json (“The Other Wind”) -> sources[7] | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1fzpxtd` |
| Sheet `earthsea` | data/earthsea/earthsea-06.json (“The Other Wind”) -> sources[8] | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1ggvxfx` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/the-farthest-shore/summary/` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Earthsea_characters` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_Wind` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_from_Earthsea` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[16] | `litcharts.com` | `https://www.litcharts.com/lit/a-wizard-of-earthsea/summary` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Tombs_of_Atuan` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-01-a-wizard-of-earthsea.json (“A Wizard of Earthsea”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Earthsea_characters` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-01-a-wizard-of-earthsea.json (“A Wizard of Earthsea”) -> sources[3] | `litcharts.com` | `https://www.litcharts.com/lit/a-wizard-of-earthsea/summary` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-02-the-tombs-of-atuan.json (“The Tombs of Atuan”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Tombs_of_Atuan` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-03-the-farthest-shore.json (“The Farthest Shore”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/the-farthest-shore/summary/` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-03-the-farthest-shore.json (“The Farthest Shore”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-04-tehanu.json (“Tehanu”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-04-tehanu.json (“Tehanu”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/the-farthest-shore/summary/` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-05-tales-from-earthsea.json (“Tales from Earthsea”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Earthsea_characters` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-05-tales-from-earthsea.json (“Tales from Earthsea”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_from_Earthsea` |
| Sheet `earthsea-timeline` | data/earthsea-timeline/vol-06-the-other-wind.json (“The Other Wind”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_Wind` |
| Sheet `earthsea-epistemic` | data/earthsea-epistemic/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Wizard_of_Earthsea` |
| Sheet `earthsea-epistemic` | data/earthsea-epistemic/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Earthsea` |
| Plate `a-wizard-of-earthsea` | data/plates/fantastic.json -> a-wizard-of-earthsea.sources[0] (1-based #1; cited by #1 (1 · goat herd: A borrowed charm)) | `litcharts.com` | `https://www.litcharts.com/lit/a-wizard-of-earthsea/summary` |
| Plate `a-wizard-of-earthsea` | data/plates/fantastic.json -> a-wizard-of-earthsea.sources[2] (1-based #3; cited by #10 (5 · Pendor: A binding name)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/et93zq` |
| Plate `a-wizard-of-earthsea` | data/plates/fantastic.json -> a-wizard-of-earthsea.sources[3] (1-based #4; cited by #11 (10 · at sea: One name in two voices)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/ezcb8t` |
| Plate `tales-from-earthsea` | data/plates/fantastic.json -> tales-from-earthsea.sources[1] (1-based #2; cited by #2 (The Finder · school: The Hand)) | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1dzzavj` |
| Plate `tales-from-earthsea` | data/plates/fantastic.json -> tales-from-earthsea.sources[2] (1-based #3; cited by #3 (Darkrose and Diamond: Different households), #4 (Darkrose and Diamond · frame: A song returns), #8 (On the High Marsh · recognition: An office)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tales_from_Earthsea` |
| Plate `tales-from-earthsea` | data/plates/fantastic.json -> tales-from-earthsea.sources[3] (1-based #4; cited by #6 (The Bones of the Earth · quake: Separated workers)) | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1e5gpn7` |
| Plate `tehanu` | data/plates/fantastic.json -> tehanu.sources[0] (1-based #1; cited by #1 (Oak Farm: After Flint), #2 (Rescue: An adoption), #3 (Road to Ogion: A disputed uncle), #5 (After the death: Company), #6 (First flight: An unexpected patient), #7 (Royal inquiry: An absence)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tehanu` |
| Plate `tehanu` | data/plates/fantastic.json -> tehanu.sources[1] (1-based #2; cited by #4 (3 · bedside: An instruction)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/goz8f6/earthsea_reread_tehanu_chapter_3_ogion/` |
| Plate `tehanu` | data/plates/fantastic.json -> tehanu.sources[2] (1-based #3; cited by #8 (10 · escape: A refuge aboard)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/h0i4dj/earthsea_reread_tehanu_chapter_10_the_dolphin/` |
| Plate `tehanu` | data/plates/fantastic.json -> tehanu.sources[3] (1-based #4; cited by #9 (10 · passage: An arrival), #10 (Farm attack: Handy captured)) | `supersummary.com` | `https://www.supersummary.com/tehanu/summary/` |
| Plate `the-farthest-shore` | data/plates/fantastic.json -> the-farthest-shore.sources[0] (1-based #1; cited by #1 (Departure: A failure of memory), #2 (First inquiries: Hare), #3 (Silk island: Lost colour), #4 (Western islands: A wounded companion), #8 (Confrontation: A familiar adversary), #9 (Beyond the wall: The cost of repair)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Farthest_Shore` |
| Plate `the-farthest-shore` | data/plates/fantastic.json -> the-farthest-shore.sources[1] (1-based #2; cited by #5 (8 · awakening: Separate shelters), #6 (8 · visit: A patient at rest), #7 (8 · conversation: A difficulty speaking)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/g1usrb/earthsea_reread_the_farthest_shore_chapter_8_the/` |
| Plate `the-farthest-shore` | data/plates/fantastic.json -> the-farthest-shore.sources[2] (1-based #3; cited by #10 (13 · return: Leaving the boat), #11 (13 · traditions: The king’s return)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/g99nkw` |
| Plate `the-other-wind` | data/plates/fantastic.json -> the-other-wind.sources[3] (1-based #4; cited by #9 (5 · gathering: Separate dreams)) | `reddit.com` | `https://www.reddit.com/r/u_Manjusri/comments/1ggvxfx` |
| Plate `the-other-wind` | data/plates/fantastic.json -> the-other-wind.sources[4] (1-based #5; cited by #10 (5 · release: Dismantling), #11 (5 · reunion: An ending for the mender)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_Wind` |
| Plate `the-tombs-of-atuan` | data/plates/fantastic.json -> the-tombs-of-atuan.sources[1] (1-based #2; cited by #2 (Childhood: A private household), #3 (Instruction: A dark education), #4 (At fourteen: A new burden), #5 (Intrusion: Light below), #6 (Pursuit: A captive), #7 (Concealment: An empty grave), #8 (Concealment: Another hiding place)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Tombs_of_Atuan` |
| Plate `the-tombs-of-atuan` | data/plates/fantastic.json -> the-tombs-of-atuan.sources[2] (1-based #3; cited by #9 (9: Two halves)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/fc8y7a` |
| Plate `the-tombs-of-atuan` | data/plates/fantastic.json -> the-tombs-of-atuan.sources[3] (1-based #4; cited by #10 (10: A pursuit ends)) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/fdavqj` |
| Work `the-farthest-shore` field | data/works/fantastic.json -> the-farthest-shore.field (“Encounters and relationships”) | `reddit.com` | `https://www.reddit.com/r/UrsulaKLeGuin/comments/g1usrb/earthsea_reread_the_farthest_shore_chapter_8_the/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/earthsea.json`, create `.scratch/earthsea/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~114 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **6 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `earthsea` | `land` | `orig` | **P1 (thin)** | `261,226 B` | `74,602 B` | `135,825 B` | `0.933` | 23 | 5 deficit(s): coastVertices: 3 < 5; weak_citation: en.wikipedia.org; … |
| `earthsea-genealogy` | `genealogy` | `orig` | **P1 (thin)** | `37,765 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 37765 < historical p25 40861 |
| `earthsea-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `56,261 B` | `53,907 B` | `68,539 B` | `1.000` | 8 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com; … |
| `earthsea-epistemic` | `diagram:epistemic` | `orig` | **P2 (thin)** | `25,440 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `earthsea` — The Archipelago & The Reaches (P1, `land`)

- **Directory:** `data/earthsea/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.933` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Drawn after Ursula K. Le Guin’s map of Earthsea on her official website. Islands keep the positions and sizes of that map, with simplified outlines. Roke, Gont and Atuan are enlarged so that the places on them stay legible. Kameber, Spevy and Perregal sit slightly farther from Gont to make room. The map does not mark e…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `261,226 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `130` | `>= 8` | ok | PASS |
| `stops` | `445` | `>= 40` | ok | PASS |
| `passages` | `125` | `>= 18` | ok | PASS |
| `sources` | `19` | `>= 5` | ok | PASS |
| `relief` | `85` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `3` (249 polygons) | `>= 5` per polygon | **+2 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `23` | `0` | **remove 23 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 3 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 59 (22 major) · estimates: 9 · regions: 13 · titles: 19 · details: 69 · rivers: 23, hills: 14, ridges: 48.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `earthsea-01.json` | A Wizard of Earthsea | 21 | 81 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `earthsea-02.json` | The Tombs of Atuan | 17 | 49 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `earthsea-03.json` | The Farthest Shore | 24 | 84 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `earthsea-04.json` | Tehanu | 21 | 61 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `earthsea-05.json` | Tales from Earthsea | 24 | 68 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `earthsea-06.json` | The Other Wind | 23 | 102 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `earthsea` (14 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`6`): 5 of 21 in “A Wizard of Earthsea”: Kurremkarmerruk, Pechvarry, Yevaud, Benderesk, Kargish Raiders of Ten Alders ; 5 of 17 in “The Tombs of Atuan”: Penthe, Duby, Tenar’s Parents, Archmage Gensher, Lords of Havnor ; 10 of 24 in “The Farthest Shore”: Hare, Egre, Akaren, Master Namer, Master Herbal, Master Changer, Master Windkey, Master Hand and 2 more *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 12 places: “O”, “Ark”, “Ea”, “Andrades”, “Udrath”, “Borth”, “Hogen Land”, “Hur-at-Hur” and 4 more
- **LOOK: Long note** (`5`): the note of “Ged” in “A Wizard of Earthsea” is 81 words ; the note of “Ogion” in “A Wizard of Earthsea” is 80 words ; the note of “Kargish Raiders of Ten Alders” in “A Wizard of Earthsea” is 59 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 7 places: the note of “Vetch” in “A Wizard of Earthsea”, the note of “Council of Nine Masters (Roke)” in “The Farthest Shore”,
- **LOOK: Straight quotes** (`1`): 4 texts: “Tenar's Village”, “Dragons' Run”, “Godking's Citadel” and 1 more

**Visual Quality & Composition Standard for `earthsea` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `earthsea`:**
1. **Eradicate all 36 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/earthsea.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `3` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `261,226 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“A Wizard of Earthsea”, “The Tombs of Atuan”, “The Farthest Shore”, “Tehanu”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (14 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `earthsea-genealogy` — Earthsea · Names, Masters & Households (P1, `genealogy`)

- **Directory:** `data/earthsea-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Distinguishes childhood names, Passage names and household names across Gont, Atuan, Havnor and Glade while keeping spoken dragon kin terms unranked and free of biological descent closure.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `37,765 B` | **`40,861 B`** (p50: `55,608 B`) | **+3,096 B needed** | **FAIL** |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `28` | `>= 20` | ok | PASS |
| `sources` | `8` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `37,765 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 37765 < historical p25 40861`

**Current Content Inventory:** nodes: 32, unions: 3, houses: 6, edges: 19.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 4 | 28 | 0 | 8 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `earthsea-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `earthsea-genealogy`:**
1. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
2. **Meet hard historical `p25` byte floor (+3,096 B minimum, from 37,765 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 4: `earthsea-epistemic` — Earthsea · True Names & Voices at the Water (P2, `diagram:epistemic`)

- **Directory:** `data/earthsea-epistemic/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:epistemic`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** True Names & Voices at the Water — Childhood Withdrawal, Persistent Use-Name, Passage & Proleptic Retrospect
- **Current Sheet Note:** Grounded in Ursula K. Le Guin’s A Wizard of Earthsea, Chapter 1 (Penguin sample pp. 7–23): asks when one name is removed, which other names still work. Retains a single person card for the recipient boy while modeling Duny, Sparrowhawk, and Ged as distinct textual objects with separate speakers, withdrawal vs. persiste…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `25,440 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `25,440 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `4` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:epistemic` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `containers` | Support | `5` | `>= 1` | PASS | Nested or overlapping Euler epistemic containers (who knows what, hidden vs shared spaces) (minimum 1). |
| `entities` | **Core** | `11` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `transfers` | Support | `9` | `>= 1` | PASS | Directional knowledge/secret disclosure vectors crossing container boundaries with locators (minimum 1). |
| `tiers` | Support | `3` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `key.boundaries` | Support | `3` | `>= 1` | PASS | Legend entries defining container boundary stroke styles and epistemic certainty tiers (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 5/5.

**Current `tools/review.js` Findings on `earthsea-epistemic` (10 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “True Names & Voices at the Water — Childhood Withdrawal,…” is 13 words ; “Ogion whispers true name “Ged” at far bank” is 8 words
- **LOOK: Jargon** (`7`): “archetype” in 1 place: the footerRight of “Earthsea · true names & voices at the water” ; “audit” in 3 places: the ledgerTitle of “Earthsea · true names & voices at the water”, “Naming Audit”, “Three-Tier Naming & Speech Audit Led ; “epistemic” in 1 place: the footerRight of “Earthsea · true names & voices at the water” *(+4 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 1 text: “Narrator's Retrospect & Deed of Ged”

**Visual Quality & Composition Standard for `earthsea-epistemic` (`diagram:epistemic`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `earthsea-epistemic`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/earthsea.json`.
2. **Protect hard `p25` byte floor**: currently `25,440 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (10 total: Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `earthsea-timeline` — Earthsea · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/earthsea-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The six volumes follow Le Guin’s collected sequence, with the five Tales repositioned by her foreword. The first two bands are traditions and recalled history. Dates in Ged’s lifetime use relative landmarks.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `56,261 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `35` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `8` | `>= 4` | ok | PASS |
| `routes / stops` | `22` routes / `88` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `22` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 35, tracks: 4, links: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-a-wizard-of-earthsea.json` | A Wizard of Earthsea | 2 | 11 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-02-the-tombs-of-atuan.json` | The Tombs of Atuan | 3 | 11 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-03-the-farthest-shore.json` | The Farthest Shore | 3 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-04-tehanu.json` | Tehanu | 6 | 22 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-05-tales-from-earthsea.json` | Tales from Earthsea | 2 | 12 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-06-the-other-wind.json` | The Other Wind | 6 | 18 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `earthsea-timeline` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`4`): 3 entries in geography.sources: 0 https://www.ursulakleguin.com/maps-and-drawings-index, 1 https://earthsea.fandom.com/wiki/Timeline, 5 http ; 3 entries in the sources of “A Wizard of Earthsea”: 0 https://en.wikipedia.org/wiki/List_of_Earthsea_characters, 1 https://books.google.com/ ; 1 entry in the sources of “The Tombs of Atuan”: 1 https://www.ursulakleguin.com/the-books-of-earthsea *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`1`): “The Dry Land wall from rise to fall” is 8 words
- **LOOK: Long note** (`1`): the note of “Tenar” in “The Tombs of Atuan” is 47 words
- **LOOK: Straight quotes** (`1`): 1 text: “Ged's Youth & Atuan”

**Visual Quality & Composition Standard for `earthsea-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `earthsea-timeline`:**
1. **Eradicate all 18 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/earthsea.json`.
2. **Protect hard `p25` byte floor**: currently `56,261 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“A Wizard of Earthsea”, “The Tombs of Atuan”, “The Farthest Shore”, “Tehanu”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Long caption, Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/earthsea.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/earthsea.json` **COMPLETELY REPLACES** the work's object in `data/plates/fantastic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `a-wizard-of-earthsea` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 4 sources, 5 places, 3 routes, 4 links.
- **Current `focus`:** At Ten Alders news climbs the valley ahead of the invaders. The High Fall offers a view of the disaster, while Duny discovers how much a village can gain from obscuring the view.
- **Current `limit`:** The Penguin sample follows a raiding force that splits into bands. The descent to the beaches concerns the wider force. Later lessons about naming follow chapter accounts.
- **Blocked URLs to eradicate (3):** `https://www.litcharts.com/lit/a-wizard-of-earthsea/summary`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/et93zq`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/ezcb8t`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `tales-from-earthsea` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 7 sources, 4 places, 0 routes, 10 links.
- **Current `focus`:** A famous rescue can hide more than one teacher. Read the three generations behind Ogion’s reputation alongside a late story in which a wizard’s prestige prevents a family asking for help.
- **Current `limit`:** Collection order supplies the sequence. Darkrose and Diamond has no secure date relative to the founding of Roke. The two Roses in Dragonfly are distinct from Darkrose.
- **Blocked URLs to eradicate (3):** `https://en.wikipedia.org/wiki/Tales_from_Earthsea`, `https://www.reddit.com/r/u_Manjusri/comments/1dzzavj`, `https://www.reddit.com/r/u_Manjusri/comments/1e5gpn7`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `tehanu` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 5 sources, 5 places, 2 routes, 8 links.
- **Current `focus`:** A household forms through repeated acts of care. The woman called Goha at the farm and Tenar by Ogion becomes responsible for a child before a dying wizard tells her to teach.
- **Current `limit`:** The household and intervening journeys follow synopses. The deathbed and ship scenes have corroborating chapter excerpts. Handy’s claim to kinship remains his own.
- **Blocked URLs to eradicate (4):** `https://en.wikipedia.org/wiki/Tehanu`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/goz8f6/earthsea_reread_tehanu_chapter_3_ogion/`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/h0i4dj/earthsea_reread_tehanu_chapter_10_the_dolphin/`, `https://www.supersummary.com/tehanu/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-farthest-shore` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 3 sources, 7 places, 4 routes, 5 links.
- **Current `focus`:** Arren once fails to help an injured companion. The care he sees on the rafts precedes a reversal in the Dry Land, where the older traveller has to rely on him.
- **Current `limit`:** The raft episode uses a chapter rereading with quotations. The closing traditions disagree on Ged’s next public appearance. Arren’s recognition as king and his coronation are separate occasions.
- **Blocked URLs to eradicate (3):** `https://en.wikipedia.org/wiki/The_Farthest_Shore`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/g1usrb/earthsea_reread_the_farthest_shore_chapter_8_the/`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/g99nkw`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-other-wind` (`data/plates/fantastic.json`)
- **Current metrics:** 11 events, 5 sources, 5 places, 1 routes, 6 links.
- **Current `focus`:** The boundary in Alder’s dream is low enough for a kiss. Its power is clearer in what the couple cannot do. By the time the wall comes down, the work involves a much larger company.
- **Current `limit`:** The author’s excerpts show Alder’s testimony and the encounter on horseback. The final sequence relies on chapter notes. The appearance of a wall in a dream gives no ordinary distance from Roke.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/The_Other_Wind`, `https://www.reddit.com/r/u_Manjusri/comments/1ggvxfx`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-tombs-of-atuan` (`data/plates/fantastic.json`)
- **Current metrics:** 10 events, 4 sources, 6 places, 1 routes, 6 links.
- **Current `focus`:** Thar teaches a child to walk without light. When the adult has to choose between an order and a life, the same skill gives her room to deceive the people who trained her.
- **Current `limit`:** The first ceremony follows the publisher’s excerpt. Later scenes combine a synopsis with chapter rereadings. The false grave is evidence of a deception, never Ged’s burial.
- **Blocked URLs to eradicate (3):** `https://en.wikipedia.org/wiki/The_Tombs_of_Atuan`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/fc8y7a`, `https://www.reddit.com/r/UrsulaKLeGuin/comments/fdavqj`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/earthsea patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/earthsea/`, `data/earthsea-genealogy/`, `data/earthsea-timeline/`, `data/earthsea-epistemic/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/earthsea/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/earthsea/`, `data/earthsea-genealogy/`, `data/earthsea-epistemic/`, `data/earthsea-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/earthsea.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: earthsea (land)
/usr/bin/python3 tools/preview.py --spec data/earthsea/map.json --out .scratch/earthsea/full
/usr/bin/python3 tools/preview.py --spec data/earthsea/map.json --crop 0,0,700,480 --out .scratch/earthsea/nw
/usr/bin/python3 tools/preview.py --spec data/earthsea/map.json --crop 700,0,700,480 --out .scratch/earthsea/ne
/usr/bin/python3 tools/preview.py --spec data/earthsea/map.json --crop 0,480,700,480 --out .scratch/earthsea/sw
/usr/bin/python3 tools/preview.py --spec data/earthsea/map.json --crop 700,480,700,480 --out .scratch/earthsea/se
/usr/bin/python3 tools/preview.py earthsea --reader --out .scratch/earthsea/reader
# Sheet: earthsea-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/earthsea-genealogy/map.json --out .scratch/earthsea-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/earthsea-genealogy/map.json --crop 0,0,700,480 --out .scratch/earthsea-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/earthsea-genealogy/map.json --crop 700,0,700,480 --out .scratch/earthsea-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/earthsea-genealogy/map.json --crop 0,480,700,480 --out .scratch/earthsea-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/earthsea-genealogy/map.json --crop 700,480,700,480 --out .scratch/earthsea-genealogy/se
/usr/bin/python3 tools/preview.py earthsea-genealogy --reader --out .scratch/earthsea-genealogy/reader
# Sheet: earthsea-epistemic (diagram:epistemic)
/usr/bin/python3 tools/preview.py --spec data/earthsea-epistemic/map.json --out .scratch/earthsea-epistemic/full
/usr/bin/python3 tools/preview.py --spec data/earthsea-epistemic/map.json --crop 0,0,700,480 --out .scratch/earthsea-epistemic/nw
/usr/bin/python3 tools/preview.py --spec data/earthsea-epistemic/map.json --crop 700,0,700,480 --out .scratch/earthsea-epistemic/ne
/usr/bin/python3 tools/preview.py --spec data/earthsea-epistemic/map.json --crop 0,480,700,480 --out .scratch/earthsea-epistemic/sw
/usr/bin/python3 tools/preview.py --spec data/earthsea-epistemic/map.json --crop 700,480,700,480 --out .scratch/earthsea-epistemic/se
/usr/bin/python3 tools/preview.py earthsea-epistemic --reader --out .scratch/earthsea-epistemic/reader
# Sheet: earthsea-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/earthsea-timeline/map.json --out .scratch/earthsea-timeline/full
/usr/bin/python3 tools/preview.py --spec data/earthsea-timeline/map.json --crop 0,0,700,480 --out .scratch/earthsea-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/earthsea-timeline/map.json --crop 700,0,700,480 --out .scratch/earthsea-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/earthsea-timeline/map.json --crop 0,480,700,480 --out .scratch/earthsea-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/earthsea-timeline/map.json --crop 700,480,700,480 --out .scratch/earthsea-timeline/se
/usr/bin/python3 tools/preview.py earthsea-timeline --reader --out .scratch/earthsea-timeline/reader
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
}' earthsea earthsea-genealogy earthsea-timeline earthsea-epistemic

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/earthsea/map.json
/usr/bin/node tools/check.js --spec data/earthsea-genealogy/map.json
/usr/bin/node tools/check.js --spec data/earthsea-timeline/map.json
/usr/bin/node tools/check.js --spec data/earthsea-epistemic/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/earthsea/map.json --json
/usr/bin/node tools/review.js --spec data/earthsea-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/earthsea-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/earthsea-epistemic/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 8. Validate patches/earthsea.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/earthsea.json","utf8"));
if(p.group!=="earthsea")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/earthsea.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `earthsea` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `earthsea-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `earthsea-epistemic` (`diagram:epistemic`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `earthsea-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `a-wizard-of-earthsea`:** Complete replacement plate submitted in `patches/earthsea.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `tales-from-earthsea`:** Complete replacement plate submitted in `patches/earthsea.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `tehanu`:** Complete replacement plate submitted in `patches/earthsea.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-farthest-shore`:** Complete replacement plate submitted in `patches/earthsea.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-other-wind`:** Complete replacement plate submitted in `patches/earthsea.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-tombs-of-atuan`:** Complete replacement plate submitted in `patches/earthsea.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `the-farthest-shore` `field`:** Blocked URL replaced in `patches/earthsea.json` (preserving category `Encounters and relationships`) with matching `docs/readings/fantastic.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/earthsea/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/earthsea.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/earthsea.json` (NEVER `tools/kit/write.js` or shared register files).
