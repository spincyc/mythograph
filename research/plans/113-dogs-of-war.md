# Plan 113: Dogs of War (`dogs-of-war`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `113 / 146` |
| **Source Group** | `dogs-of-war` (Dogs of War) |
| **Priority Tier** | **P1 Reading-Access Gap** (lowest depthScore: `1.000`) |
| **Subject / Category** | `tchaikovsky` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **6 total** (**1 failing** to expand/remediate; **5 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/tchaikovsky.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/dogs-of-war.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/dogs-of-war.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/tchaikovsky.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dogs-of-war.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/dogs-of-war/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (22.2 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,794 B` |
| `data/dogs-of-war-bear-head/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (33.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `35,656 B` |
| `data/dogs-of-war-bear-head-timeline/` | PASS (protect) | `book-01.json` (42.1 KiB), `geography.json` (41.2 KiB), `map.json` (0.4 KiB), `passages.json` (0.6 KiB), `places.json` (0.0 KiB) | `86,308 B` |
| `data/dogs-of-war-bee-speaker/` | PASS (protect) | `book-01.json` (0.9 KiB), `geography.json` (23.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,478 B` |
| `data/dogs-of-war-bee-speaker-timeline/` | **P1 (thin)** | `book-01.json` (42.6 KiB), `geography.json` (45.6 KiB), `map.json` (0.4 KiB), `passages.json` (0.7 KiB), `places.json` (0.0 KiB) | `91,358 B` |
| `data/dogs-of-war-timeline/` | PASS (protect) | `book-01.json` (42.8 KiB), `geography.json` (43.7 KiB), `map.json` (0.4 KiB), `passages.json` (0.8 KiB), `places.json` (0.0 KiB) | `89,746 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/dogs-of-war.js` — run `/usr/bin/node tools/generators/dogs-of-war.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/dogs-of-war.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dogs-of-war.json` (write `{"group":"dogs-of-war"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/tchaikovsky.json`, `data/works/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dogs-of-war.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`dogs-of-war`** (`diagram:board`): preserve sheet ID `dogs-of-war`, book title(s) [“Dogs of War”], and every valid existing ID (24 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dogs-of-war-bear-head`** (`diagram:board`): preserve sheet ID `dogs-of-war-bear-head`, book title(s) [“Bear Head”], and every valid existing ID (14 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dogs-of-war-bear-head-timeline`** (`timeline:chronicle`): preserve sheet ID `dogs-of-war-bear-head-timeline`, book title(s) [“Bear Head”], and every valid existing ID (61 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dogs-of-war-bee-speaker`** (`diagram:board`): preserve sheet ID `dogs-of-war-bee-speaker`, book title(s) [“Bee Speaker”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dogs-of-war-bee-speaker-timeline`** (`timeline:chronicle`): preserve sheet ID `dogs-of-war-bee-speaker-timeline`, book title(s) [“Bee Speaker”], and every valid existing ID (69 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dogs-of-war-timeline`** (`timeline:chronicle`): preserve sheet ID `dogs-of-war-timeline`, book title(s) [“Dogs of War”], and every valid existing ID (68 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `tchaikovsky`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `dogs-of-war` | Dogs of War | Adrian Tchaikovsky | Dogs of War · Book 1 · Head of Zeus UK, 2 November 2017 | `direct` | `dogs-of-war` / Dogs of War | 26 / 26 | clean |
| 2 | `bear-head` | Bear Head | Adrian Tchaikovsky | Dogs of War · Book 2 · 2021 · Everand preview and Bloomsbury description | `direct` | `dogs-of-war-bear-head` / Bear Head | 31 / 31 | clean |
| 3 | `bee-speaker` | Bee Speaker | Adrian Tchaikovsky | Dogs of War · Book 3 · Bloomsbury, 2025 · Everand preview, chapter 2 and part of chapter 3 | `direct` | `dogs-of-war-bee-speaker` / Bee Speaker | 40 / 40 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `dogs-of-war` — *Dogs of War*
- **Research question:** How can Rex smell fear and still call the people in the camp enemies?
- **Current opening:** In the opening excerpt Honey recognizes civilians while Rex takes comfort in his implant’s praise. UK records date publication to 2017. Tchaikovsky recalls 2016 in his essay on the courtroom scenes.
- **Stated reading limit:** The next chapter’s identification of Hartnell leaves the redacted speaker unnamed. UK publication records give 2017 despite the author’s later recollection of 2016.
- **`work.field` (clean):** `Development and transformation` — Head of Zeus excerpt on AbeBooks · chapter 1, swarm reports from Bees (<https://www.abebooks.com/9781786693891/Dogs-Tchaikovsky-Adrian-1786693895/plp>)

#### `bear-head` — *Bear Head*
- **Research question:** How much of Jimmy’s head can Hell City rent, and who gets to speak from it?
- **Current opening:** Chapter one names Jimmy Marten, a modified human construction worker. Martin appears in sales copy, which supplies the voice’s claim to be Honey and her wish to contact a desert intelligence.
- **Stated reading limit:** The publisher calls him Martin. Jimmy uses Marten twice. He chooses to rent headware to the city. Its share tells us neither Honey’s size nor whether he agreed to her presence. Her body’s whereabouts remain unknown.
- **`work.field` (clean):** `Habitats and boundaries` — Everand novel preview · Part I, chapter 1, Jimmy’s return through the scurf fields (<https://www.everand.com/book/619152565/Bear-Head>)

#### `bee-speaker` — *Bee Speaker*
- **Research question:** Did the Factory tell Deacon to lift the wagon, or did he choose to help?
- **Current opening:** Cricket can fit the loose wheel once a dog lifts his wagon. The monk imagines two reasons for the help. When Deacon takes up the story, we hear what the Factory actually tells him on the road.
- **Stated reading limit:** The preview breaks off during chapter 3. It supplies neither the order Cricket imagines nor proof that he cut the connection. Wells serves on the Martian expedition. Deacon works for the Factory.
- **`work.field` (clean):** `Development and transformation` — Adrian Tchaikovsky · Bee Speaker, Everand preview, chapter 3 · Deacon’s years since his first procedures and his count of the pups (<https://www.everand.com/book/871608143/Bee-Speaker>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **5 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/tchaikovsky/dogs-of-war.json` | 14.5 KiB | JSON keys: id, title, summary, confidence, targets[4], baseline, books[3], sources[7], anchors[17], reading[2] |
| `research/tchaikovsky/dogs-of-war.md` | 7.6 KiB | Dogs of War · The changing meaning of service · Reading order and source boundaries · Dogs of War (2017) · novel · Bear Head (2021) · novel · Bee Speaker (2025) · novel · Reading the routes · Three proposed plates · inferred · Who can speak for Rex? |
| `research/tchaikovsky/series-guide.json` | 8.9 KiB | JSON keys: id, title, summary, confidence, targets[12], sources[4], catalogue[12], titles, observations, asOf |
| `research/tchaikovsky/series-guide.md` | 5.0 KiB | Adrian Tchaikovsky / A reader’s guide to the series · From Myna to the Winter Runners · Which human account should survive? · Occupation and expertise · Short works that change a longer reading · Boundaries of the catalogue · Register |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Dogs%20of%20War%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dogs-of-war.json`, create `.scratch/dogs-of-war/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **6 atlas sheet(s)** (**1 failing**, **5 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `dogs-of-war` | `diagram:board` | `new` | PASS | `23,794 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `dogs-of-war-bear-head` | `diagram:board` | `new` | PASS | `35,656 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `dogs-of-war-bear-head-timeline` | `timeline:chronicle` | `new` | PASS | `86,308 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `dogs-of-war-bee-speaker` | `diagram:board` | `new` | PASS | `25,478 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `dogs-of-war-bee-speaker-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `91,358 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: Bee Speaker, Wells’s chapter 65, PT418–420, and the end of Cricket’s conversation in chapter 66 after PT422 |
| `dogs-of-war-timeline` | `timeline:chronicle` | `new` | PASS | `89,746 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `dogs-of-war-bee-speaker-timeline` — Who speaks for Bees? (P1, `timeline:chronicle`)

- **Directory:** `data/dogs-of-war-bee-speaker-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Cricket and Deacon tell the road story in turn. The account of Tecumo’s mission arrives after his death. Two very different claims to the name of Bees come into conflict when the Martians bring their starter colony to the Apiary. Spacing follows the telling. The trip from Mars belongs to an earlier time. The last conve…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `91,358 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `69` | `>= 28` | ok | PASS |
| `tracks` | `6` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `5` routes / `109` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `54` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Bee Speaker, Wells’s chapter 65, PT418–420, and the end of Cricket’s conversation in chapter 66 after PT422`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Bee Speaker, Wells’s chapter 65, PT418–420, and the end of Cricket’s conversation in chapter 66 after PT422

**Current Content Inventory:** events: 69, tracks: 6, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Bee Speaker | 5 | 109 | 109 | 54 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `dogs-of-war-bee-speaker-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `dogs-of-war-bee-speaker-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _Bee Speaker, Wells’s chapter 65, PT418–420, and the end of Cricket’s conversation in chapter 66 after PT422_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `91,358 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/dogs-of-war.js`):

- `dogs-of-war` (`diagram:board`): `23,794 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `dogs-of-war-bear-head` (`diagram:board`): `35,656 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `dogs-of-war-bear-head-timeline` (`timeline:chronicle`): `86,308 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `dogs-of-war-bee-speaker` (`diagram:board`): `25,478 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `dogs-of-war-timeline` (`timeline:chronicle`): `89,746 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dogs-of-war patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/tchaikovsky.json`, `data/plates/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, and every existing file in `data/dogs-of-war/`, `data/dogs-of-war-bear-head/`, `data/dogs-of-war-bear-head-timeline/`, `data/dogs-of-war-bee-speaker/`, `data/dogs-of-war-bee-speaker-timeline/`, `data/dogs-of-war-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dogs-of-war/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/dogs-of-war.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/dogs-of-war.js
   git diff --stat
   /usr/bin/node tools/generators/dogs-of-war.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/dogs-of-war.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/dogs-of-war.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: dogs-of-war-bee-speaker-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/dogs-of-war-bee-speaker-timeline/map.json --out .scratch/dogs-of-war-bee-speaker-timeline/full
/usr/bin/python3 tools/preview.py --spec data/dogs-of-war-bee-speaker-timeline/map.json --crop 0,0,700,480 --out .scratch/dogs-of-war-bee-speaker-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/dogs-of-war-bee-speaker-timeline/map.json --crop 700,0,700,480 --out .scratch/dogs-of-war-bee-speaker-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/dogs-of-war-bee-speaker-timeline/map.json --crop 0,480,700,480 --out .scratch/dogs-of-war-bee-speaker-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/dogs-of-war-bee-speaker-timeline/map.json --crop 700,480,700,480 --out .scratch/dogs-of-war-bee-speaker-timeline/se
/usr/bin/python3 tools/preview.py dogs-of-war-bee-speaker-timeline --reader --out .scratch/dogs-of-war-bee-speaker-timeline/reader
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
}' dogs-of-war dogs-of-war-bear-head dogs-of-war-bear-head-timeline dogs-of-war-bee-speaker dogs-of-war-bee-speaker-timeline dogs-of-war-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/dogs-of-war/map.json
/usr/bin/node tools/check.js --spec data/dogs-of-war-bear-head/map.json
/usr/bin/node tools/check.js --spec data/dogs-of-war-bear-head-timeline/map.json
/usr/bin/node tools/check.js --spec data/dogs-of-war-bee-speaker/map.json
/usr/bin/node tools/check.js --spec data/dogs-of-war-bee-speaker-timeline/map.json
/usr/bin/node tools/check.js --spec data/dogs-of-war-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/dogs-of-war/map.json --json
/usr/bin/node tools/review.js --spec data/dogs-of-war-bear-head/map.json --json
/usr/bin/node tools/review.js --spec data/dogs-of-war-bear-head-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dogs-of-war-bee-speaker/map.json --json
/usr/bin/node tools/review.js --spec data/dogs-of-war-bee-speaker-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dogs-of-war-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/dogs-of-war.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/dogs-of-war.js && git diff --stat

# 8. Validate patches/dogs-of-war.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dogs-of-war.json","utf8"));
if(p.group!=="dogs-of-war")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dogs-of-war.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/tchaikovsky.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `dogs-of-war-bee-speaker-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `dogs-of-war`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `dogs-of-war-bear-head`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `dogs-of-war-bear-head-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `dogs-of-war-bee-speaker`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `dogs-of-war-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Generator `tools/generators/dogs-of-war.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/dogs-of-war/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dogs-of-war.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dogs-of-war.json` (NEVER `tools/kit/write.js` or shared register files).
