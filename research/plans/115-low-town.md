# Plan 115: Low Town (`low-town`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `115 / 146` |
| **Source Group** | `low-town` (Low Town) |
| **Priority Tier** | **P1 Reading-Access Gap** (lowest depthScore: `1.000`) |
| **Subject / Category** | `speculative` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **14 total** (**8 failing** to expand/remediate; **6 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/speculative.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/low-town.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/low-town.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/speculative.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/low-town` (detached `44d6f39d`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/low-town` on older commit `44d6f39d`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/low-town.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/low-town/` | PASS (protect) | `book-01.json` (65.4 KiB), `geography.json` (171.1 KiB), `land.json` (0.0 KiB), `map.json` (0.6 KiB), `passages.json` (10.8 KiB), `places.json` (11.0 KiB) | `265,208 B` |
| `data/low-town-alleys/` | PASS (protect) | `book-01.json` (1.9 KiB), `geography.json` (21.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,554 B` |
| `data/low-town-return/` | **P1 (thin)** | `book-01.json` (27.5 KiB), `geography.json` (74.1 KiB), `land.json` (0.0 KiB), `map.json` (0.5 KiB), `passages.json` (2.8 KiB), `places.json` (3.6 KiB) | `111,270 B` |
| `data/low-town-return-face/` | PASS (protect) | `book-01.json` (1.3 KiB), `geography.json` (22.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,980 B` |
| `data/low-town-return-timeline/` | **P1 (thin)** | `book-01.json` (35.5 KiB), `geography.json` (22.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `59,479 B` |
| `data/low-town-timeline/` | PASS (protect) | `book-01.json` (22.4 KiB), `geography.json` (38.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `62,461 B` |
| `data/low-town-locket/` | **P1 (thin)** | `book-01.json` (2.0 KiB), `geography.json` (27.0 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `30,010 B` |
| `data/low-town-locket-kin/` | **P1 (thin)** | `book-01.json` (31.5 KiB), `geography.json` (19.9 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `53,020 B` |
| `data/low-town-locket-study/` | PASS (protect) | `book-01.json` (25.1 KiB), `geography.json` (68.5 KiB), `land.json` (0.0 KiB), `map.json` (0.6 KiB), `passages.json` (3.4 KiB), `places.json` (4.3 KiB) | `104,408 B` |
| `data/low-town-locket-timeline/` | **P1 (thin)** | `book-01.json` (25.9 KiB), `geography.json` (44.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `72,706 B` |
| `data/low-town-tin/` | PASS (protect) | `book-01.json` (1.6 KiB), `geography.json` (21.0 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,514 B` |
| `data/low-town-tin-kin/` | **P1 (thin)** | `book-01.json` (27.7 KiB), `geography.json` (19.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `48,684 B` |
| `data/low-town-tin-rooms/` | **P1 (thin)** | `book-01.json` (27.6 KiB), `geography.json` (66.9 KiB), `land.json` (0.0 KiB), `map.json` (0.6 KiB), `passages.json` (3.9 KiB), `places.json` (5.0 KiB) | `106,530 B` |
| `data/low-town-tin-timeline/` | **P1 (thin)** | `book-01.json` (38.5 KiB), `geography.json` (22.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `63,078 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/low-town.js` — run `/usr/bin/node tools/generators/low-town.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/low-town.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/low-town.json` (write `{"group":"low-town"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/speculative.json`, `data/works/speculative.json`, `docs/readings/speculative.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/low-town.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`low-town`** (`land`): preserve sheet ID `low-town`, book title(s) [“Low Town”], and every valid existing ID (81 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-alleys`** (`diagram:board`): preserve sheet ID `low-town-alleys`, book title(s) [“Low Town”], and every valid existing ID (17 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-return`** (`land`): preserve sheet ID `low-town-return`, book title(s) [“The Soft Touch”], and every valid existing ID (28 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-return-face`** (`diagram:board`): preserve sheet ID `low-town-return-face`, book title(s) [“The Soft Touch”], and every valid existing ID (9 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-return-timeline`** (`timeline:chronicle`): preserve sheet ID `low-town-return-timeline`, book title(s) [“The Soft Touch”], and every valid existing ID (32 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-timeline`** (`timeline:warp`): preserve sheet ID `low-town-timeline`, book title(s) [“Low Town”], and every valid existing ID (57 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-locket`** (`diagram:board`): preserve sheet ID `low-town-locket`, book title(s) [“Tomorrow, the Killing”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-locket-kin`** (`genealogy`): preserve sheet ID `low-town-locket-kin`, book title(s) [“Tomorrow, the Killing”], and every valid existing ID (15 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-locket-study`** (`land`): preserve sheet ID `low-town-locket-study`, book title(s) [“Tomorrow, the Killing”], and every valid existing ID (36 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-locket-timeline`** (`timeline:warp`): preserve sheet ID `low-town-locket-timeline`, book title(s) [“Tomorrow, the Killing”], and every valid existing ID (62 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-tin`** (`diagram:board`): preserve sheet ID `low-town-tin`, book title(s) [“She Who Waits”], and every valid existing ID (19 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-tin-kin`** (`genealogy`): preserve sheet ID `low-town-tin-kin`, book title(s) [“She Who Waits”], and every valid existing ID (15 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-tin-rooms`** (`land`): preserve sheet ID `low-town-tin-rooms`, book title(s) [“She Who Waits”], and every valid existing ID (42 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`low-town-tin-timeline`** (`timeline:chronicle`): preserve sheet ID `low-town-tin-timeline`, book title(s) [“She Who Waits”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `speculative`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `low-town` | Low Town | Daniel Polansky | Low Town · Book 1 · US excerpt · Also The Straight Razor Cure | `direct` | `low-town` / Low Town | 9 / 9 | clean |
| 2 | `tomorrow-the-killing` | Tomorrow, the Killing | Daniel Polansky | Low Town · Book 2 · Hodder & Stoughton UK ebook sample (2012), chapters 1–2 | `direct` | `low-town-locket` / Tomorrow, the Killing | 17 / 17 | clean |
| 3 | `she-who-waits` | She Who Waits | Daniel Polansky | Low Town · Book 3 · Hodder & Stoughton UK ebook sample (2013), chapters 1–3 | `direct` | `low-town-tin` / She Who Waits | 17 / 17 | clean |
| 4 | `the-soft-touch` | The Soft Touch | Daniel Polansky | Low Town · Separate novella · Day 1 magazine excerpt | `direct` | `low-town-return` / The Soft Touch | 8 / 8 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `low-town` — *Low Town*
- **Research question:** How far does Warden actually get on the day he means to see Yancey?
- **Current opening:** In the opening excerpt Kid Mac stands one block beyond the Earl, relaying the women’s reports of rival dealers east of the canal. Warden later takes a shortcut and finds a child he tentatively identifies as Tara.
- **Stated reading limit:** The afternoon errands leave a gap in the walk. The excerpt gives no arrival at the docks or at Yancey’s.
- **`work.field` (clean):** `Encounters and relationships` — Books Express · Low Town, chapter 1 excerpt, window and closing alley scene (<https://www.books-express.ro/low-town/p/fm,9780307743343>)

#### `tomorrow-the-killing` — *Tomorrow, the Killing*
- **Research question:** What does Warden agree to do at the study door?
- **Current opening:** Edwin wants Warden to find Rhaine and ask her to come home. Warden refuses. At the door he remembers a man with the same auburn hair as the girl in the miniature. He offers to listen for news.
- **Stated reading limit:** Chapters 1–2 of the sample. Edwin suspects Low Town and calls Roland’s death murder. Neither a sighting of Rhaine nor an independent account of the death follows in these chapters. The later protest comes from reviews.
- **`work.field` (clean):** `Another question` — Daniel Polansky · Tomorrow, the Killing, chapter 1 ¶2 and chapter 2 ¶¶1–2 · A hot drawing room in Kor’s Heights and a cooler bar in Low Town (<https://cdn.vivlio.com/product/v1/be13997d-c83f-455a-bb22-299de027b245/sample?format=.epub>)

#### `she-who-waits` — *She Who Waits*
- **Research question:** How much can the Professor tell Warden about the two red disks?
- **Current opening:** A coat pocket yields a tin. Warden brings it to his old teacher. The Professor knows the street name and a price. When Warden asks where the drug comes from, his teacher can offer only leads on sellers.
- **Stated reading limit:** Chapters 1–3 of the sample. The tin proves neither that Reinhardt took the drug nor what caused the killing. The Professor cannot identify a supplier. The later Black House disclosure is known here through Polansky’s interview.
- **`work.field` (clean):** `Another question` — Daniel Polansky · She Who Waits, chapter 2 ¶¶10–15 and 42–48 · Warden calls himself Wren’s guardian and leaves him to walk home alone (<https://cdn.vivlio.com/product/v1/2a7b6b3a-57ee-4d7f-a344-eabd78c59c0b/sample?format=.epub>)

#### `the-soft-touch` — *The Soft Touch*
- **Research question:** When does Geraldine’s easy mark start to look like a local?
- **Current opening:** In the Day 1 excerpt the traveller estimates fifteen years away. Only the magazine introduction measures fifteen years from She Who Waits. He remembers the Crane before introducing himself as Wren Gustav.
- **Stated reading limit:** Only the magazine introduction measures fifteen years from She Who Waits. The traveller measures time away.
- **`work.field` (clean):** `Encounters and relationships` — Grimdark Magazine · editorial introduction and Day 1 excerpt, quay to tower (<https://www.grimdarkmagazine.com/exclusive-excerpt-the-soft-touch-low-town-3-5-by-daniel-polansky/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **3 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/scenes-v2/low-town.json` | 32.2 KiB | JSON keys: id, baseline, title, summary, targets[4], confidence, sources{15}, readingIndex[3], satellites[1], access{5} |
| `research/scenes-v2/low-town.md` | 5.1 KiB | Low Town / Warden’s district, his household and the years withheld · Three novels and a later return · Three plates to build · Replay |
| `research/volume-review/reading-access.md` | 67.9 KiB | Readings awaiting primary evidence · A Taste of Lightning · Noblesse Oblige · Reynard Triumphant · The Expert System’s Fall · The Grave of Perfection · Guy Gavriel Kay’s editorial, radio and screen credits · Home and Away · Collected Writings |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Low%20Town%20Daniel%20Polansky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/low-town.json`, create `.scratch/low-town/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~32 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **14 atlas sheet(s)** (**8 failing**, **6 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `low-town` | `land` (survey) | `new` | PASS | `265,208 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `low-town-alleys` | `diagram:board` | `new` | PASS | `24,554 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `low-town-return` | `land` (survey) | `new` | **P1 (thin)** | `111,270 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | 1 deficit(s): reading access: After Day 1, paragraph 109 of The Soft Touch |
| `low-town-return-face` | `diagram:board` | `new` | PASS | `24,980 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `low-town-return-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `59,479 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: After Day 1, paragraph 109 of The Soft Touch |
| `low-town-timeline` | `timeline:warp` | `new` | PASS | `62,461 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `low-town-locket` | `diagram:board` | `new` | **P1 (thin)** | `30,010 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | 1 deficit(s): reading access: Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45 |
| `low-town-locket-kin` | `genealogy` | `new` | **P1 (thin)** | `53,020 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | 1 deficit(s): reading access: Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45 |
| `low-town-locket-study` | `land` (survey) | `new` | PASS | `104,408 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `low-town-locket-timeline` | `timeline:warp` | `new` | **P1 (thin)** | `72,706 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45 |
| `low-town-tin` | `diagram:board` | `new` | PASS | `23,514 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `low-town-tin-kin` | `genealogy` | `new` | **P1 (thin)** | `48,684 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | 1 deficit(s): reading access: After Chapter 4, paragraph 62 of She Who Waits |
| `low-town-tin-rooms` | `land` (survey) | `new` | **P1 (thin)** | `106,530 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | 1 deficit(s): reading access: After Chapter 4, paragraph 62 of She Who Waits |
| `low-town-tin-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `63,078 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: After Chapter 4, paragraph 62 of She Who Waits |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 8: `low-town-locket` — A promise withheld (P1, `diagram:board`)

- **Directory:** `data/low-town-locket/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Sheet Note:** What does Warden agree to do at the study door? Follow the locket from the desk to Warden’s hand. The dashed arrow marks a guess. The face at the door comes to him in memory.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `30,010 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `54` | `>= 50` | ok | PASS |
| `sources` | `10` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45

**Current Content Inventory:** primitives: 54, mark types (5): text, rule, card, link, shape, sourced claims: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Tomorrow, the Killing | 0 | 0 | 0 | 10 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `low-town-locket` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `low-town-locket`:**
1. **Address the open `reading-access.md` coverage gap**: _Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `30,010 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 8: `low-town-locket-kin` — Roland in two rooms (P1, `genealogy`)

- **Directory:** `data/low-town-locket-kin/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** What does Warden agree to do at the study door? Follow Edwin’s line to Roland and then to Adolphus. Fatherhood gives way to loyalty between veterans. Edwin invokes an old friendship. Adolphus invokes a shared cause.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `53,020 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `9` | `>= 4` | ok | PASS |
| `stops` | `48` | `>= 20` | ok | PASS |
| `sources` | `30` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `53,020 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45

**Current Content Inventory:** nodes: 15, unions: 1, houses: 5, edges: 18.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Tomorrow, the Killing | 9 | 48 | 48 | 30 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-locket-kin` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `low-town-locket-kin`:**
1. **Address the open `reading-access.md` coverage gap**: _Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 15 (aim >=24 where text supports); unions 1 (aim >=3)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `53,020 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 8: `low-town-locket-timeline` — The cost of command (P1, `timeline:warp`)

- **Directory:** `data/low-town-locket-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** What does Warden agree to do at the study door? Read across for the telling, up for the order of events. Edwin reports the quarrel early in the interview. Warden learns its subject only after he offers to help.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `72,706 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `62` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `165` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `37` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45

**Current Content Inventory:** events: 62, tracks: 4, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Tomorrow, the Killing | 9 | 165 | 30 | 37 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-locket-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `low-town-locket-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _Tomorrow, the Killing, rest of Chapter 3, Chapters 4–5, 8–14, 17–22, 27–29 and 32–43, and gaps around and after Chapter 45_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `72,706 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 8: `low-town-return` — The traveller leads (P1, `land`, survey)

- **Directory:** `data/low-town-return/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** When does Geraldine’s easy mark start to look like a local? Read from the boat to the blue spire. His accent eludes her. The turn looks familiar to him. At the tower he can supply a name she has forgotten. The lower inset enlarges the confrontation. Blue enters from the alley. Red closes around the two walkers.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `111,270 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 8` | ok | PASS |
| `stops` | `62` | `>= 60` | ok | PASS |
| `passages` | `41` | `>= 30` | ok | PASS |
| `sources` | `11` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: After Day 1, paragraph 109 of The Soft Touch`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** After Day 1, paragraph 109 of The Soft Touch

**Current Content Inventory:** places/settlements: 28 (6 major) · estimates: 0 · regions: 3 · titles: 11 · details: 3 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Soft Touch | 8 | 62 | 62 | 11 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-return` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `low-town-return`:**
1. **Address the open `reading-access.md` coverage gap**: _After Day 1, paragraph 109 of The Soft Touch_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `111,270 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 5 of 8: `low-town-return-timeline` — Who sees them coming? (P1, `timeline:chronicle`)

- **Directory:** `data/low-town-return-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** When does Geraldine’s easy mark start to look like a local? Watch Geraldine’s attention move between the visitor and the men around him. McCourt’s men catch her by surprise. When a second party arrives, she has already seen it coming.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `59,479 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `32` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `5` routes / `70` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `15` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: After Day 1, paragraph 109 of The Soft Touch`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** After Day 1, paragraph 109 of The Soft Touch

**Current Content Inventory:** events: 32, tracks: 3, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Soft Touch | 5 | 70 | 70 | 15 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-return-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `low-town-return-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _After Day 1, paragraph 109 of The Soft Touch_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `59,479 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 6 of 8: `low-town-tin-kin` — When the children leave (P1, `genealogy`)

- **Directory:** `data/low-town-tin-kin/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** How much can the Professor tell Warden about the two red disks? In one room Warden can only hear about Sarah. In another he asks Wren to leave before talking to Mazzie. Follow the teaching line back through Warden’s own education, then compare the families on the two sides.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `48,684 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `9` | `>= 4` | ok | PASS |
| `stops` | `44` | `>= 20` | ok | PASS |
| `sources` | `28` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `48,684 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: After Chapter 4, paragraph 62 of She Who Waits`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** After Chapter 4, paragraph 62 of She Who Waits

**Current Content Inventory:** nodes: 15, unions: 1, houses: 5, edges: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | She Who Waits | 9 | 44 | 44 | 28 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-tin-kin` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `low-town-tin-kin`:**
1. **Address the open `reading-access.md` coverage gap**: _After Chapter 4, paragraph 62 of She Who Waits_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 15 (aim >=24 where text supports); unions 1 (aim >=3)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `48,684 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 7 of 8: `low-town-tin-rooms` — By the light of a match (P1, `land`, survey)

- **Directory:** `data/low-town-tin-rooms/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** How much can the Professor tell Warden about the two red disks? Follow Warden indoors twice. One candle reveals the coat with the tin. Another lights the table where he leaves two coins.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `106,530 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 8` | ok | PASS |
| `stops` | `67` | `>= 60` | ok | PASS |
| `passages` | `52` | `>= 30` | ok | PASS |
| `sources` | `12` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: After Chapter 4, paragraph 62 of She Who Waits`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** After Chapter 4, paragraph 62 of She Who Waits

**Current Content Inventory:** places/settlements: 42 (7 major) · estimates: 0 · regions: 3 · titles: 14 · details: 0 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | She Who Waits | 8 | 67 | 67 | 12 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-tin-rooms` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `low-town-tin-rooms`:**
1. **Address the open `reading-access.md` coverage gap**: _After Chapter 4, paragraph 62 of She Who Waits_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `106,530 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 8 of 8: `low-town-tin-timeline` — How news travels (P1, `timeline:chronicle`)

- **Directory:** `data/low-town-tin-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** How much can the Professor tell Warden about the two red disks? Start with two versions of a child’s alarm. Follow what Warden sees and what the Professor has heard. The tin comes back before the purse.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `63,078 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `35` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `74` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `13` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: After Chapter 4, paragraph 62 of She Who Waits`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** After Chapter 4, paragraph 62 of She Who Waits

**Current Content Inventory:** events: 35, tracks: 4, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | She Who Waits | 6 | 74 | 74 | 13 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `low-town-tin-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `low-town-tin-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _After Chapter 4, paragraph 62 of She Who Waits_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `63,078 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/low-town.js`):

- `low-town` (`land`): `265,208 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `low-town-alleys` (`diagram:board`): `24,554 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `low-town-return-face` (`diagram:board`): `24,980 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `low-town-timeline` (`timeline:warp`): `62,461 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `low-town-locket-study` (`land`): `104,408 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `low-town-tin` (`diagram:board`): `23,514 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/low-town patches
git status --short
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/speculative.json`, `data/plates/speculative.json`, `docs/readings/speculative.md`, and every existing file in `data/low-town/`, `data/low-town-alleys/`, `data/low-town-return/`, `data/low-town-return-face/`, `data/low-town-return-timeline/`, `data/low-town-timeline/`, `data/low-town-locket/`, `data/low-town-locket-kin/`, `data/low-town-locket-study/`, `data/low-town-locket-timeline/`, `data/low-town-tin/`, `data/low-town-tin-kin/`, `data/low-town-tin-rooms/`, `data/low-town-tin-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/low-town/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/low-town.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/low-town.js
   git diff --stat
   /usr/bin/node tools/generators/low-town.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/low-town.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/low-town.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: low-town-locket (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/low-town-locket/map.json --out .scratch/low-town-locket/full
/usr/bin/python3 tools/preview.py --spec data/low-town-locket/map.json --crop 0,0,700,480 --out .scratch/low-town-locket/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-locket/map.json --crop 700,0,700,480 --out .scratch/low-town-locket/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-locket/map.json --crop 0,480,700,480 --out .scratch/low-town-locket/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-locket/map.json --crop 700,480,700,480 --out .scratch/low-town-locket/se
/usr/bin/python3 tools/preview.py low-town-locket --reader --out .scratch/low-town-locket/reader
# Sheet: low-town-locket-kin (genealogy)
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-kin/map.json --out .scratch/low-town-locket-kin/full
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-kin/map.json --crop 0,0,700,480 --out .scratch/low-town-locket-kin/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-kin/map.json --crop 700,0,700,480 --out .scratch/low-town-locket-kin/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-kin/map.json --crop 0,480,700,480 --out .scratch/low-town-locket-kin/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-kin/map.json --crop 700,480,700,480 --out .scratch/low-town-locket-kin/se
/usr/bin/python3 tools/preview.py low-town-locket-kin --reader --out .scratch/low-town-locket-kin/reader
# Sheet: low-town-locket-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-timeline/map.json --out .scratch/low-town-locket-timeline/full
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-timeline/map.json --crop 0,0,700,480 --out .scratch/low-town-locket-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-timeline/map.json --crop 700,0,700,480 --out .scratch/low-town-locket-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-timeline/map.json --crop 0,480,700,480 --out .scratch/low-town-locket-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-locket-timeline/map.json --crop 700,480,700,480 --out .scratch/low-town-locket-timeline/se
/usr/bin/python3 tools/preview.py low-town-locket-timeline --reader --out .scratch/low-town-locket-timeline/reader
# Sheet: low-town-return (land)
/usr/bin/python3 tools/preview.py --spec data/low-town-return/map.json --out .scratch/low-town-return/full
/usr/bin/python3 tools/preview.py --spec data/low-town-return/map.json --crop 0,0,700,480 --out .scratch/low-town-return/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-return/map.json --crop 700,0,700,480 --out .scratch/low-town-return/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-return/map.json --crop 0,480,700,480 --out .scratch/low-town-return/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-return/map.json --crop 700,480,700,480 --out .scratch/low-town-return/se
/usr/bin/python3 tools/preview.py low-town-return --reader --out .scratch/low-town-return/reader
# Sheet: low-town-return-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/low-town-return-timeline/map.json --out .scratch/low-town-return-timeline/full
/usr/bin/python3 tools/preview.py --spec data/low-town-return-timeline/map.json --crop 0,0,700,480 --out .scratch/low-town-return-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-return-timeline/map.json --crop 700,0,700,480 --out .scratch/low-town-return-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-return-timeline/map.json --crop 0,480,700,480 --out .scratch/low-town-return-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-return-timeline/map.json --crop 700,480,700,480 --out .scratch/low-town-return-timeline/se
/usr/bin/python3 tools/preview.py low-town-return-timeline --reader --out .scratch/low-town-return-timeline/reader
# Sheet: low-town-tin-kin (genealogy)
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-kin/map.json --out .scratch/low-town-tin-kin/full
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-kin/map.json --crop 0,0,700,480 --out .scratch/low-town-tin-kin/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-kin/map.json --crop 700,0,700,480 --out .scratch/low-town-tin-kin/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-kin/map.json --crop 0,480,700,480 --out .scratch/low-town-tin-kin/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-kin/map.json --crop 700,480,700,480 --out .scratch/low-town-tin-kin/se
/usr/bin/python3 tools/preview.py low-town-tin-kin --reader --out .scratch/low-town-tin-kin/reader
# Sheet: low-town-tin-rooms (land)
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-rooms/map.json --out .scratch/low-town-tin-rooms/full
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-rooms/map.json --crop 0,0,700,480 --out .scratch/low-town-tin-rooms/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-rooms/map.json --crop 700,0,700,480 --out .scratch/low-town-tin-rooms/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-rooms/map.json --crop 0,480,700,480 --out .scratch/low-town-tin-rooms/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-rooms/map.json --crop 700,480,700,480 --out .scratch/low-town-tin-rooms/se
/usr/bin/python3 tools/preview.py low-town-tin-rooms --reader --out .scratch/low-town-tin-rooms/reader
# Sheet: low-town-tin-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-timeline/map.json --out .scratch/low-town-tin-timeline/full
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-timeline/map.json --crop 0,0,700,480 --out .scratch/low-town-tin-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-timeline/map.json --crop 700,0,700,480 --out .scratch/low-town-tin-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-timeline/map.json --crop 0,480,700,480 --out .scratch/low-town-tin-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/low-town-tin-timeline/map.json --crop 700,480,700,480 --out .scratch/low-town-tin-timeline/se
/usr/bin/python3 tools/preview.py low-town-tin-timeline --reader --out .scratch/low-town-tin-timeline/reader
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
}' low-town low-town-alleys low-town-return low-town-return-face low-town-return-timeline low-town-timeline low-town-locket low-town-locket-kin low-town-locket-study low-town-locket-timeline low-town-tin low-town-tin-kin low-town-tin-rooms low-town-tin-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/low-town/map.json
/usr/bin/node tools/check.js --spec data/low-town-alleys/map.json
/usr/bin/node tools/check.js --spec data/low-town-return/map.json
/usr/bin/node tools/check.js --spec data/low-town-return-face/map.json
/usr/bin/node tools/check.js --spec data/low-town-return-timeline/map.json
/usr/bin/node tools/check.js --spec data/low-town-timeline/map.json
/usr/bin/node tools/check.js --spec data/low-town-locket/map.json
/usr/bin/node tools/check.js --spec data/low-town-locket-kin/map.json
/usr/bin/node tools/check.js --spec data/low-town-locket-study/map.json
/usr/bin/node tools/check.js --spec data/low-town-locket-timeline/map.json
/usr/bin/node tools/check.js --spec data/low-town-tin/map.json
/usr/bin/node tools/check.js --spec data/low-town-tin-kin/map.json
/usr/bin/node tools/check.js --spec data/low-town-tin-rooms/map.json
/usr/bin/node tools/check.js --spec data/low-town-tin-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/low-town/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-alleys/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-return/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-return-face/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-return-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-locket/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-locket-kin/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-locket-study/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-locket-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-tin/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-tin-kin/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-tin-rooms/map.json --json
/usr/bin/node tools/review.js --spec data/low-town-tin-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/low-town.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/low-town.js && git diff --stat

# 8. Validate patches/low-town.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/low-town.json","utf8"));
if(p.group!=="low-town")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/low-town.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/speculative.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `low-town-locket` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-locket-kin` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-locket-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-return` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-return-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-tin-kin` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-tin-rooms` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `low-town-tin-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `low-town`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `low-town-alleys`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `low-town-return-face`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `low-town-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `low-town-locket-study`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `low-town-tin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Generator `tools/generators/low-town.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/low-town/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/low-town.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/low-town.json` (NEVER `tools/kit/write.js` or shared register files).
