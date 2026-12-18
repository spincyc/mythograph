# Plan 001: C. S. Lewis, the Space Trilogy (`space-trilogy`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `001 / 146` |
| **Source Group** | `space-trilogy` (C. S. Lewis, the Space Trilogy) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.625`) |
| **Subject / Category** | `pilgrims` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/pilgrims.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/space-trilogy.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/space-trilogy.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/pilgrims.md#space-trilogy`](../../docs/briefs/pilgrims.md#space-trilogy) |
| **Readings Guide** | `docs/readings/pilgrims.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **IN-FLIGHT DIRTY WORKTREE** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/space-trilogy` (detached `8523c3ee`; WARNING: contains dirty `tools/kit/write.js`) |

### WARNING — Existing In-Flight Worktree Diagnostic

A prior agent partially edited `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/space-trilogy` (based on older commit `8523c3ee`) and stopped before finishing all sheets in this group:
- **Changed files in that worktree:** `M data/space-trilogy/book-01.json`, `M data/space-trilogy/book-02.json`, `M data/space-trilogy/book-03.json`, `M data/space-trilogy/geography.json`, `M data/space-trilogy/map.json`, `M data/space-trilogy/passages.json`, `M data/space-trilogy/places.json`, `M tests/space-trilogy.test.js`, `M tools/generators/space-trilogy.js`, `M tools/kit/write.js`, `?? patches/`
- **Shared-file trap:** That worktree modified `tools/kit/write.js` (a shared file). Do **NOT** carry over edits to `tools/kit/write.js` — current `feature/mythograph` already owns `tools/kit/write.js`.
- **Existing draft patch present:** `patches/space-trilogy.json` — inspect and verify every citation/plate before keeping or regenerating.
- **Live measurement inside that dirty worktree (showing why it was NOT ready to merge):**
  - `space-trilogy`: `67,818 B` / `42,365 B` (PASS p25), weak=`0`, metrics=`{"routes":12,"stops":93,"passages":68,"sources":6,"relief":0,"survey":false,"events":0,"tracks":0,"links":0,"structures":0,"spec":0,"dirBytes":67818}`
  - `space-trilogy-signs`: `29,385 B` / `23,148 B` (PASS p25), weak=`0`, metrics=`{"routes":0,"stops":0,"passages":0,"sources":3,"relief":0,"survey":false,"events":0,"tracks":0,"links":0,"structures":0,"spec":41,"dirBytes":29385,"claims":17}`
  - `space-trilogy-timeline`: `18,903 B` / `53,907 B` (FAIL p25 (need +35,004 B)), weak=`0`, metrics=`{"routes":3,"stops":24,"passages":0,"sources":3,"relief":0,"survey":false,"events":24,"tracks":3,"links":4,"structures":0,"spec":0,"dirBytes":18903}`
  - `space-trilogy-dark-tower`: `28,919 B` / `23,148 B` (PASS p25), weak=`0`, metrics=`{"routes":0,"stops":0,"passages":0,"sources":1,"relief":0,"survey":false,"events":0,"tracks":0,"links":0,"structures":0,"spec":41,"dirBytes":28919,"claims":13}`
- **Required action:** Either rebase/salvage verified primary-text work cleanly onto a fresh worktree at current `feature/mythograph` HEAD (dropping `tools/kit/write.js`) OR finish **EVERY** remaining sheet and plate in this plan before handoff. **Never stop after finishing only 1 of N sheets.**

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/space-trilogy.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/space-trilogy/` | **P0 (stub)** | `book-01.json` (4.8 KiB), `book-02.json` (3.3 KiB), `book-03.json` (3.5 KiB), `geography.json` (3.8 KiB), `map.json` (1.1 KiB), `passages.json` (2.9 KiB), `places.json` (3.2 KiB) | `23,248 B` |
| `data/space-trilogy-signs/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `book-02.json` (0.3 KiB), `book-03.json` (0.3 KiB), `geography.json` (27.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `29,385 B` |
| `data/space-trilogy-timeline/` | **P0 (stub)** | `book-01.json` (0.6 KiB), `book-02.json` (0.8 KiB), `book-03.json` (0.8 KiB), `geography.json` (15.9 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `18,903 B` |
| `data/space-trilogy-dark-tower/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `geography.json` (27.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,919 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/space-trilogy.js` — run `/usr/bin/node tools/generators/space-trilogy.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/space-trilogy.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/space-trilogy.json` (write `{"group":"space-trilogy"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/pilgrims.json`, `data/works/pilgrims.json`, `docs/readings/pilgrims.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/space-trilogy.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`space-trilogy`** (`stars`): preserve sheet ID `space-trilogy`, book title(s) [“Out of the Silent Planet”, “Perelandra”, “That Hideous Strength”], and every valid existing ID (25 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`space-trilogy-signs`** (`diagram:board`): preserve sheet ID `space-trilogy-signs`, book title(s) [“Out of the Silent Planet”, “Perelandra”, “That Hideous Strength”], and every valid existing ID (17 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`space-trilogy-timeline`** (`timeline:warp`): preserve sheet ID `space-trilogy-timeline`, book title(s) [“Out of the Silent Planet”, “Perelandra”, “That Hideous Strength”], and every valid existing ID (24 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`space-trilogy-dark-tower`** (`diagram:board`): preserve sheet ID `space-trilogy-dark-tower`, book title(s) [“The Dark Tower · C. S. Lewis’s fragment”], and every valid existing ID (13 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `pilgrims`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `out-of-the-silent-planet` | Out of the Silent Planet | C. S. Lewis | Space Trilogy · Book 1 · Bodley Head, 1938 | `direct` | `space-trilogy` / Out of the Silent Planet | 13 / 13 | clean |
| 2 | `perelandra` | Perelandra | C. S. Lewis | Space Trilogy · Book 2 · 1943 · Bodley Head, ninth impression, 1967 | `direct` | `space-trilogy` / Perelandra | 12 / 12 | clean |
| 3 | `that-hideous-strength` | That Hideous Strength | C. S. Lewis | Space Trilogy · Book 3 · 1945 · Unabridged Bodley Head, fifth impression, 1965 | `direct` | `space-trilogy` / That Hideous Strength | 14 / 14 | clean |
| 4 | `lewis-the-dark-tower` | The Dark Tower · C. S. Lewis’s fragment | C. S. Lewis · Edited by Walter Hooper | Unfinished fragment · Collins, 1977 · HarperOne, 2017, chapter I excerpt, pp. 1–6 | `direct` | `space-trilogy-dark-tower` / The Dark Tower · C. S. Lewis’s fragment | 15 / 15 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `out-of-the-silent-planet` — *Out of the Silent Planet*
- **Research question:** How does Ransom learn to read a landscape he can barely breathe in?
- **Current opening:** At Meldilorn the rings Ransom takes for sunrise identify Malacandra as Mars. Another relief leaves him unsure whether anyone dug the valleys.
- **Stated reading limit:** The carvings leave the origin of the valleys unsettled. Ransom hears about the mining country from Kanakaberaka without visiting it.
- **`work.field` (clean):** `Habitats and boundaries` — Faded Page · Bodley Head 1938 text, pp. 160–162 and 178–179 (<https://www.fadedpage.com/books/20140326/html.php>)

#### `perelandra` — *Perelandra*
- **Research question:** Why would keeping a mirror require a house on the Fixed Land?
- **Current opening:** The Lady may land and walk there. The ban covers staying there through sleep and waking. The Un-man offers a way to find the mirror again, safe from rain and beasts. Only later does Tinidril explain the lure of controlling tomorrow.
- **Stated reading limit:** The house belongs to the temptation. Neither it nor the future arches Tor describes appear here as completed buildings.
- **`work.field` (clean):** `Encounters and relationships` — Faded Page · Perelandra, chapter IV, pp. 52–53, primary text (<https://www.fadedpage.com/books/20141201/html.php>)

#### `that-hideous-strength` — *That Hideous Strength*
- **Research question:** How does Jane recognize Mark twice without seeing his face?
- **Current opening:** In IX.1 Jane tells Ransom she knew the masked man in her dream by his walk, shoes and voice. At the lodge in XVII.8 a dangling shirt sleeve makes her worry about the damp. The unabridged text ends with her decision to enter.
- **Stated reading limit:** Jane describes the laboratory from St. Anne’s. The unabridged ending leaves her at the threshold with the reunion still unseen.
- **`work.field` (clean):** `Encounters and relationships` — Faded Page · Lewis, That Hideous Strength, 1965 impression, XII.5, pp. 320–322 · primary text (<https://www.fadedpage.com/books/20141232/html.php>)

#### `lewis-the-dark-tower` — *The Dark Tower · C. S. Lewis’s fragment*
- **Research question:** How could a chair in the year 3000 stop a time traveller?
- **Current opening:** Suppose the tip of your nose supplies some of the matter in a future chair. Take your body into that future and the same particles must do two jobs at once. Orfieu turns to the telescope for a way to see another time while staying here.
- **Stated reading limit:** The chair is hypothetical. The excerpt ends during Orfieu’s account of his search. Critics describe the later reversal of viewpoints, which leaves the number of bodies unsettled. The fragment has no fixed place in the trilogy.
- **`work.field` (clean):** `Another question` — C. S. Lewis, The Dark Tower, HarperOne 2017, chapter I, pp. 5–6 · Orfieu distinguishes timelessness from seeing another time (<https://www.christianbook.com/the-dark-tower-c-s-lewis/9780062643537/pd/643537>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **1 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/space-trilogy/series-guide.json` | 17.0 KiB | JSON keys: id, baseline, title, summary, confidence, targets[3], books[3], sources[8], anchors[18], model{7} |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/pilgrims.md#space-trilogy`](../../docs/briefs/pilgrims.md#space-trilogy) (**The Space Trilogy**).
- **Brief header:** **Works** `out-of-the-silent-planet` `perelandra` `that-hideous-strength` `lewis-the-dark-tower` · **Sheet** `deep-heaven` new · **Form** cutaway · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Three worlds cut open side by side, under one strip of sky. On the right, Malacandra in section: a high pale plateau with two deep canyons sawn into it, warm blue water and thick air at the bottom, thin air at the top. In the middle, England: Bragdon Wood with Merlin asleep under it, Belbury on one side and the Manor at St Anne’s on the other. On the left, Perelandra: a golden sea with floating islands riding the swell, the one Fixed Land standing out of it, and the caves under the Fixed Land running down to fire. Across the top, Deep Heaven: the planets in a bright sky, and the Earth inside a dark ring at the Moon’s orbit, the silent planet. Two thin arcs leave the Earth for the two worlds. In the last book five lights come down the other way, into the ring, to one house.
  > **Why this one.** Each book is a world with a vertical shape. On Malacandra the air lies in the canyons, so where you can breathe is how high you are. On Perelandra the land floats and only one rock is fixed, and the climax happens under it. In England the thing that matters is under a wood. And the trilogy turns on one diagram Lewis states outright: the Earth is quarantined inside the Moon’s orbit until the end.
- **Composition note:** Chart `elevation`. Each world has its own scale. Say “Scenes not to one scale” under the title.
- **Brief completion cues:**
  > - Cover the title: the canyon plateau, the floating islands and the dark ring around the Earth say Lewis.
  > - Gold appears only where an eldil or Oyarsa is present, and at all six places in the tables.
  > - Choosing Perelandra lights a path that goes down under the Fixed Land and back up to the summit.
  > - The air in Malacandra’s canyons visibly thins upward, and the road up reaches Augray’s cave near the top.
  > - The Dark Tower’s screen shows the tower and the horned man, and nothing else in England lights up with it.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Out%20of%20the%20Silent%20Planet%20C.%20S.%20Lewis` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/space-trilogy.json`, create `.scratch/space-trilogy/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~84 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `space-trilogy` | `stars` | `new` | **P0 (stub)** | `23,248 B` | `42,365 B` | `62,881 B` | `0.625` | 0 | 4 deficit(s): routes: 4 < 10; stops: 27 < 45; … |
| `space-trilogy-signs` | `diagram:board` | `new` | **P1 (thin)** | `29,385 B` | `23,148 B` | `29,005 B` | `0.785` | 0 | 2 deficit(s): spec: 41 < 50; sources: 3 < 4 |
| `space-trilogy-timeline` | `timeline:warp` | `new` | **P0 (stub)** | `18,903 B` | `53,907 B` | `68,539 B` | `0.791` | 0 | 4 deficit(s): events: 24 < 28; routes: 3 < 5 and stops: 24 < 40; … |
| `space-trilogy-dark-tower` | `diagram:board` | `new` | **P1 (thin)** | `28,919 B` | `23,148 B` | `29,005 B` | `0.535` | 0 | 2 deficit(s): spec: 41 < 50; sources: 1 < 4 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `space-trilogy` — The fourth ring (P0, `stars`)

- **Directory:** `data/space-trilogy/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.625` | **Size Band:** `belowP10`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** At Meldilorn the fourth ring touches the world under Ransom’s feet. Start at the sun and count outwards as he does in XVII, pp. 179–181. The three novels’ scenes spread out beside their worlds. The positions, sizes, colours and courses are schematic. Long dashes follow voyages and finer dashes follow local journeys. In…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `23,248 B` | **`42,365 B`** (p50: `62,881 B`) | **+19,117 B needed** | **FAIL** |
| `routes` | `4` | `>= 10` | **+6 needed** | **FAIL** |
| `stops` | `27` | `>= 45` | **+18 needed** | **FAIL** |
| `passages` | `23` | `>= 15` | ok | PASS |
| `sources` | `3` | `>= 6` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 4 < 10`
- `stops: 27 < 45`
- `sources: 3 < 6`
- `dirBytes: 23248 < historical p25 42365`

**Current Content Inventory:** places/settlements: 25 (24 major) · estimates: 0 · regions: 4 · titles: 24 · details: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Out of the Silent Planet | 1 | 12 | 12 | 1 | Populated (verify full-arc & ending) |
| `book-02.json` | Perelandra | 1 | 7 | 7 | 1 | Populated (verify full-arc & ending) |
| `book-03.json` | That Hideous Strength | 2 | 8 | 8 | 1 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `space-trilogy` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `space-trilogy`:**
1. **Expand character/campaign routes (+6 minimum, from 4 to >=10)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+18 minimum, from 27 to >=45)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Expand primary bibliography (+3 minimum, from 3 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+19,117 B minimum, from 23,248 B to >=42,365 B; comfortable quality target ~46,602 B)**: achieve this **exclusively** through full-arc ship/character routes across ALL volumes with cited `route.visits`, curved transit `passages`, characterized planetary bodies/insets, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 4: `space-trilogy-timeline` — The wound before the journey (P0, `timeline:warp`)

- **Directory:** `data/space-trilogy-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.791` | **Size Band:** `belowP10`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Ransom returns wounded in the second chapter of Perelandra. Follow the dip back to the sea, then climb to the day he examines his heel. What the narrator in England has already seen, the traveller has yet to discover.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `18,903 B` | **`53,907 B`** (p50: `68,539 B`) | **+35,004 B needed** | **FAIL** |
| `events` | `24` | `>= 28` | **+4 needed** | **FAIL** |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `3` routes / `24` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +2 / stops +16 | **FAIL** |
| `sources` | `3` | `>= 6` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `events: 24 < 28`
- `routes: 3 < 5 and stops: 24 < 40`
- `sources: 3 < 6`
- `dirBytes: 18903 < historical p25 53907`

**Current Content Inventory:** events: 24, tracks: 3, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Out of the Silent Planet | 1 | 7 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-02.json` | Perelandra | 1 | 10 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-03.json` | That Hideous Strength | 1 | 7 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `space-trilogy-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `space-trilogy-timeline`:**
1. **Expand timeline journeys & stops** (currently `3` routes / `24` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand dated/located timeline events (+4 minimum, from 24 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Expand primary bibliography (+3 minimum, from 3 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+35,004 B minimum, from 18,903 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Out of the Silent Planet”, “Perelandra”, “That Hideous Strength”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 4: `space-trilogy-dark-tower` — A nose and a chair (P1, `diagram:board`)

- **Directory:** `data/space-trilogy-dark-tower/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.535` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** HarperOne excerpt · Chapter I · pp. 1–6
- **Current Sheet Note:** How could a chair in the year 3000 stop a time traveller? Follow the diamonds to see where Orfieu’s argument puts the same matter twice. Dashes mark his supposition. The profile, chair and telescope illustrate the argument. This excerpt ends before the demonstration.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `28,919 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `41` | `>= 50` | **+9 needed** | **FAIL** |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `spec: 41 < 50`
- `sources: 1 < 4`

**Current Content Inventory:** primitives: 41, mark types (5): text, card, shape, dot, link, sourced claims: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Dark Tower · C. S. Lewis’s fragment | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `space-trilogy-dark-tower` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `space-trilogy-dark-tower`:**
1. **Expand composed board primitives (+9 minimum, from 41 to >=50)**: add meaningful visual marks across `>= 2` mark types (bands, rules, cards, dots, links, shapes, key) with sourced interactive claims (`id`, `note`, `locator`, `refs`), keeping text `>= 11` and cards collision-free.
2. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `28,919 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 4: `space-trilogy-signs` — Reading the signs (P1, `diagram:board`)

- **Directory:** `data/space-trilogy-signs/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.785` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** A carving, a mirror and a shirt
- **Current Sheet Note:** A missing globe, a glass one might keep, a sleeve left in the damp. What can each observer make of the thing in front of them? Open the mirror to follow the offer to Tinidril’s later answer. Its dashed house is only a proposal. The colours, face, clothes and shapes of the buildings are imagined.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,385 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `41` | `>= 50` | **+9 needed** | **FAIL** |
| `sources` | `3` | `>= 4` | **+1 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `spec: 41 < 50`
- `sources: 3 < 4`

**Current Content Inventory:** primitives: 41, mark types (4): text, shape, card, link, sourced claims: 17.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Out of the Silent Planet | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |
| `book-02.json` | Perelandra | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |
| `book-03.json` | That Hideous Strength | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `space-trilogy-signs` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `space-trilogy-signs`:**
1. **Expand composed board primitives (+9 minimum, from 41 to >=50)**: add meaningful visual marks across `>= 2` mark types (bands, rules, cards, dots, links, shapes, key) with sourced interactive claims (`id`, `note`, `locator`, `refs`), keeping text `>= 11` and cards collision-free.
2. **Expand primary bibliography (+1 minimum, from 3 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Protect hard `p25` byte floor**: currently `29,385 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/space-trilogy patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/pilgrims.json`, `data/plates/pilgrims.json`, `docs/readings/pilgrims.md`, and every existing file in `data/space-trilogy/`, `data/space-trilogy-signs/`, `data/space-trilogy-timeline/`, `data/space-trilogy-dark-tower/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/space-trilogy/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/space-trilogy.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/space-trilogy.js
   git diff --stat
   /usr/bin/node tools/generators/space-trilogy.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/space-trilogy.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/space-trilogy.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: space-trilogy (stars)
/usr/bin/python3 tools/preview.py --spec data/space-trilogy/map.json --out .scratch/space-trilogy/full
/usr/bin/python3 tools/preview.py --spec data/space-trilogy/map.json --crop 0,0,700,480 --out .scratch/space-trilogy/nw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy/map.json --crop 700,0,700,480 --out .scratch/space-trilogy/ne
/usr/bin/python3 tools/preview.py --spec data/space-trilogy/map.json --crop 0,480,700,480 --out .scratch/space-trilogy/sw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy/map.json --crop 700,480,700,480 --out .scratch/space-trilogy/se
/usr/bin/python3 tools/preview.py space-trilogy --reader --out .scratch/space-trilogy/reader
# Sheet: space-trilogy-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-timeline/map.json --out .scratch/space-trilogy-timeline/full
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-timeline/map.json --crop 0,0,700,480 --out .scratch/space-trilogy-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-timeline/map.json --crop 700,0,700,480 --out .scratch/space-trilogy-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-timeline/map.json --crop 0,480,700,480 --out .scratch/space-trilogy-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-timeline/map.json --crop 700,480,700,480 --out .scratch/space-trilogy-timeline/se
/usr/bin/python3 tools/preview.py space-trilogy-timeline --reader --out .scratch/space-trilogy-timeline/reader
# Sheet: space-trilogy-dark-tower (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-dark-tower/map.json --out .scratch/space-trilogy-dark-tower/full
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-dark-tower/map.json --crop 0,0,700,480 --out .scratch/space-trilogy-dark-tower/nw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-dark-tower/map.json --crop 700,0,700,480 --out .scratch/space-trilogy-dark-tower/ne
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-dark-tower/map.json --crop 0,480,700,480 --out .scratch/space-trilogy-dark-tower/sw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-dark-tower/map.json --crop 700,480,700,480 --out .scratch/space-trilogy-dark-tower/se
/usr/bin/python3 tools/preview.py space-trilogy-dark-tower --reader --out .scratch/space-trilogy-dark-tower/reader
# Sheet: space-trilogy-signs (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-signs/map.json --out .scratch/space-trilogy-signs/full
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-signs/map.json --crop 0,0,700,480 --out .scratch/space-trilogy-signs/nw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-signs/map.json --crop 700,0,700,480 --out .scratch/space-trilogy-signs/ne
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-signs/map.json --crop 0,480,700,480 --out .scratch/space-trilogy-signs/sw
/usr/bin/python3 tools/preview.py --spec data/space-trilogy-signs/map.json --crop 700,480,700,480 --out .scratch/space-trilogy-signs/se
/usr/bin/python3 tools/preview.py space-trilogy-signs --reader --out .scratch/space-trilogy-signs/reader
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
}' space-trilogy space-trilogy-signs space-trilogy-timeline space-trilogy-dark-tower

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/space-trilogy/map.json
/usr/bin/node tools/check.js --spec data/space-trilogy-signs/map.json
/usr/bin/node tools/check.js --spec data/space-trilogy-timeline/map.json
/usr/bin/node tools/check.js --spec data/space-trilogy-dark-tower/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/space-trilogy/map.json --json
/usr/bin/node tools/review.js --spec data/space-trilogy-signs/map.json --json
/usr/bin/node tools/review.js --spec data/space-trilogy-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/space-trilogy-dark-tower/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/space-trilogy.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/space-trilogy.js && git diff --stat

# 8. Validate patches/space-trilogy.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/space-trilogy.json","utf8"));
if(p.group!=="space-trilogy")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/space-trilogy.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/pilgrims.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `space-trilogy` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `space-trilogy-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `space-trilogy-dark-tower` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `space-trilogy-signs` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/space-trilogy.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/space-trilogy/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/space-trilogy.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/space-trilogy.json` (NEVER `tools/kit/write.js` or shared register files).
