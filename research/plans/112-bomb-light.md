# Plan 112: Bomb Light (`bomb-light`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `112 / 146` |
| **Source Group** | `bomb-light` (Bomb Light) |
| **Priority Tier** | **P1 Reading-Access Gap** (lowest depthScore: `1.000`) |
| **Subject / Category** | `stephenson` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**2 failing** to expand/remediate; **1 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/stephenson.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/bomb-light.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/bomb-light.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/stephenson.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/bomb-light.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/bomb-light/` | **P1 (thin)** | `book-01.json` (29.6 KiB), `book-02.json` (19.7 KiB), `geography.json` (20.5 KiB), `land.json` (37.6 KiB), `map.json` (2.0 KiB), `passages.json` (8.9 KiB), `places.json` (7.7 KiB) | `128,992 B` |
| `data/bomb-light-names/` | PASS (protect) | `book-01.json` (0.9 KiB), `book-02.json` (0.5 KiB), `geography.json` (23.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,761 B` |
| `data/bomb-light-timeline/` | **P1 (thin)** | `book-01.json` (18.5 KiB), `book-02.json` (10.9 KiB), `geography.json` (50.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `82,002 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/bomb-light.js` — run `/usr/bin/node tools/generators/bomb-light.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/bomb-light.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/bomb-light.json` (write `{"group":"bomb-light"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/stephenson.json`, `data/works/stephenson.json`, `docs/readings/stephenson.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/bomb-light.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`bomb-light`** (`land`): preserve sheet ID `bomb-light`, book title(s) [“Polostan”, “D: Heavy Water”], and every valid existing ID (57 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`bomb-light-names`** (`diagram:board`): preserve sheet ID `bomb-light-names`, book title(s) [“Polostan”, “D: Heavy Water”], and every valid existing ID (35 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`bomb-light-timeline`** (`timeline:warp`): preserve sheet ID `bomb-light-timeline`, book title(s) [“Polostan”, “D: Heavy Water”], and every valid existing ID (60 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `stephenson`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `polostan` | Polostan | Neal Stephenson | Bomb Light · Volume I · US edition · 15 October 2024 | `direct` | `bomb-light` / Polostan | 11 / 11 | clean |
| 2 | `d-heavy-water` | D: Heavy Water | Neal Stephenson | Bomb Light · Volume II · US digital edition · 13 October 2026 | `direct` | `bomb-light` / D: Heavy Water | 9 / 9 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `polostan` — *Polostan*
- **Research question:** How can Bob recognize Dawn just as she tells him Dawn is dead?
- **Current opening:** At the Sausalito diner in October 1933, Bob remembers both a North Dakota newspaper story and the way Dawn’s father pronounced Avrora. Chapter 18 returns to Fort Sickles and shows how she escaped.
- **Stated reading limit:** The diner exchange gives no death date. Dawn and Aurora belong to one person, and the newspaper story reaches us through Bob.
- **`work.field` (clean):** `Habitats and boundaries` — HarperCollins preview on Everand · chapter 1, Magnitogorsk, Christmas Eve 1933 (<https://www.everand.com/book/770430236/Polostan-Volume-One-of-Bomb-Light>)

#### `d-heavy-water` — *D: Heavy Water*
- **Research question:** Why does Owen need a tutor yet trust his readers to get the joke?
- **Current opening:** In the Part One sample Owen consults the Academician and his students, then imagines his readers catching a joke in a proposed byline. Stephenson credits Peter Fleming as a model for Owen’s early wit.
- **Stated reading limit:** The byline is a proposal. The Rio customs story illustrates Fleming’s style and supplies no journey by Owen.
- **`work.field` (clean):** `Another question` — Neal Stephenson · Peter Fleming · author essay on the early chapters and the Rio customs anecdote (<https://nealstephenson.substack.com/p/peter-fleming>)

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
| `research/stephenson/bomb-light.json` | 12.1 KiB | JSON keys: id, title, summary, confidence, targets[4], baseline, edition{4}, sources[9], anchors[13], books[2] |
| `research/stephenson/bomb-light.md` | 6.6 KiB | Bomb Light · A change of witness in 1934 · The cost of flattening the dates · A reader imagined in London · Evidence by scene · Three proposed views · Two returns to 1934 · Whose name is on the record? · Access to a room |
| `research/stephenson/reading-paths.json` | 8.0 KiB | JSON keys: id, title, summary, confidence, targets[11], sources[3], catalogue[11], titles, observations, existing |
| `research/stephenson/reading-paths.md` | 4.4 KiB | Neal Stephenson / What actually crossed? · A first pass through fifteen solo novels · Two detours · Register |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Polostan%20Neal%20Stephenson` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/bomb-light.json`, create `.scratch/bomb-light/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**2 failing**, **1 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `bomb-light` | `land` (survey) | `new` | **P1 (thin)** | `128,992 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | 1 deficit(s): reading access: D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending |
| `bomb-light-names` | `diagram:board` | `new` | PASS | `25,761 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `bomb-light-timeline` | `timeline:warp` | `new` | **P1 (thin)** | `82,002 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `bomb-light` — Names in the news (P1, `land`, survey)

- **Directory:** `data/bomb-light/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Follow the chapter cuts or choose a crossing. The two Pacific voyages run off opposite edges. The rail lines and the flight via Kazan join known stops schematically. Modern Natural Earth coasts, waters and city points give orientation. Range axes are approximate. Sausalito and Oslo use GeoNames under CC BY 4.0. The fou…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `128,992 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `10` | `>= 8` | ok | PASS |
| `stops` | `80` | `>= 60` | ok | PASS |
| `passages` | `69` | `>= 30` | ok | PASS |
| `sources` | `17` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending

**Current Content Inventory:** places/settlements: 57 (3 major) · estimates: 3 · regions: 8 · titles: 23 · details: 0 · rivers: 28, hills: 3, ridges: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Polostan | 5 | 48 | 48 | 5 | Populated (verify full-arc & ending) |
| `book-02.json` | D: Heavy Water | 5 | 32 | 32 | 6 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `bomb-light` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `bomb-light`:**
1. **Address the open `reading-access.md` coverage gap**: _D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `128,992 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `bomb-light-timeline` — Back to 1934 (P1, `timeline:warp`)

- **Directory:** `data/bomb-light-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Read right for disclosure and up for story time. Katya’s meeting and Owen’s pact happen on the same polo field in one conversation. Part One opens six years before Einar’s order. The curves show sequence, with extra height for the crowded winter of 1934. Heights group periods. Polostan follows its translated headings. …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `82,002 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `60` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `64` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `13` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending

**Current Content Inventory:** events: 60, tracks: 4, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Polostan | 5 | 42 | 42 | 5 | Populated (verify full-arc & ending) |
| `book-02.json` | D: Heavy Water | 4 | 22 | 22 | 9 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `bomb-light-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `bomb-light-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _D: Heavy Water, after the palace excavation in Part One, Parts Two–Seven and the epilogue, including the later journeys and the ending_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `82,002 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/bomb-light.js`):

- `bomb-light-names` (`diagram:board`): `25,761 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/bomb-light patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/stephenson.json`, `data/plates/stephenson.json`, `docs/readings/stephenson.md`, and every existing file in `data/bomb-light/`, `data/bomb-light-names/`, `data/bomb-light-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/bomb-light/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/bomb-light.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/bomb-light.js
   git diff --stat
   /usr/bin/node tools/generators/bomb-light.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/bomb-light.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/bomb-light.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: bomb-light (land)
/usr/bin/python3 tools/preview.py --spec data/bomb-light/map.json --out .scratch/bomb-light/full
/usr/bin/python3 tools/preview.py --spec data/bomb-light/map.json --crop 0,0,700,480 --out .scratch/bomb-light/nw
/usr/bin/python3 tools/preview.py --spec data/bomb-light/map.json --crop 700,0,700,480 --out .scratch/bomb-light/ne
/usr/bin/python3 tools/preview.py --spec data/bomb-light/map.json --crop 0,480,700,480 --out .scratch/bomb-light/sw
/usr/bin/python3 tools/preview.py --spec data/bomb-light/map.json --crop 700,480,700,480 --out .scratch/bomb-light/se
/usr/bin/python3 tools/preview.py bomb-light --reader --out .scratch/bomb-light/reader
# Sheet: bomb-light-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/bomb-light-timeline/map.json --out .scratch/bomb-light-timeline/full
/usr/bin/python3 tools/preview.py --spec data/bomb-light-timeline/map.json --crop 0,0,700,480 --out .scratch/bomb-light-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/bomb-light-timeline/map.json --crop 700,0,700,480 --out .scratch/bomb-light-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/bomb-light-timeline/map.json --crop 0,480,700,480 --out .scratch/bomb-light-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/bomb-light-timeline/map.json --crop 700,480,700,480 --out .scratch/bomb-light-timeline/se
/usr/bin/python3 tools/preview.py bomb-light-timeline --reader --out .scratch/bomb-light-timeline/reader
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
}' bomb-light bomb-light-names bomb-light-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/bomb-light/map.json
/usr/bin/node tools/check.js --spec data/bomb-light-names/map.json
/usr/bin/node tools/check.js --spec data/bomb-light-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/bomb-light/map.json --json
/usr/bin/node tools/review.js --spec data/bomb-light-names/map.json --json
/usr/bin/node tools/review.js --spec data/bomb-light-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/bomb-light.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/bomb-light.js && git diff --stat

# 8. Validate patches/bomb-light.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/bomb-light.json","utf8"));
if(p.group!=="bomb-light")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/bomb-light.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/stephenson.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `bomb-light` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `bomb-light-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `bomb-light-names`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Generator `tools/generators/bomb-light.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/bomb-light/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/bomb-light.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/bomb-light.json` (NEVER `tools/kit/write.js` or shared register files).
