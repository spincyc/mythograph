# Plan 011: Caesar and the continuation attributed to Hirtius, The Gallic War (`gallic-war`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `011 / 146` |
| **Source Group** | `gallic-war` (Caesar and the continuation attributed to Hirtius, The Gallic War) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.700`) |
| **Subject / Category** | `history` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/history.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/gallic-war.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/gallic-war.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/history.md#gallic-war`](../../docs/briefs/history.md#gallic-war) |
| **Readings Guide** | `docs/readings/history.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/gallic-war` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/gallic-war` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/gallic-war.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/gallic-war/` | **P1 (thin)** | `book-01.json` (9.0 KiB), `geography.json` (36.5 KiB), `land.json` (6.3 KiB), `map.json` (0.8 KiB), `passages.json` (2.0 KiB), `places.json` (2.9 KiB), `waters.json` (6.1 KiB) | `65,126 B` |
| `data/gallic-war-itinerary/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `geography.json` (21.3 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `22,538 B` |
| `data/gallic-war-timeline/` | **P0 (stub)** | `book-01.json` (1.1 KiB), `geography.json` (17.7 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `19,609 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/gallic-war.js` — run `/usr/bin/node tools/generators/gallic-war.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/gallic-war.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/gallic-war.json` (write `{"group":"gallic-war"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/history.json`, `data/works/history.json`, `docs/readings/history.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/gallic-war.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`gallic-war`** (`land`): preserve sheet ID `gallic-war`, book title(s) [“The Gallic War”], and every valid existing ID (12 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gallic-war-itinerary`** (`diagram:itinerary`): preserve sheet ID `gallic-war-itinerary`, book title(s) [“The Gallic War”], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`gallic-war-timeline`** (`timeline:chronicle`): preserve sheet ID `gallic-war-timeline`, book title(s) [“The Gallic War”], and every valid existing ID (22 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `history`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `gallic-war` | Caesar and the continuation attributed to Hirtius, The Gallic War | Julius Caesar · Book VIII attributed to Aulus Hirtius | Everyman 702 · W. A. Macdevitt on the title page, McDevitte in the Gutenberg header | `direct` | `gallic-war` / The Gallic War | 62 / 62 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `gallic-war` — *Caesar and the continuation attributed to Hirtius, The Gallic War*
- **Research question:** Where do the Boii go when Caesar counts those who came home?
- **Current opening:** In I.29 Caesar reports 368,000 departures and 110,000 returns. I.28 gives the Boii a different destination. The Aedui granted land and later equal rights, but the account gives no settlement count.
- **Stated reading limit:** The departure figure gives no count of Boii who settled. The gap between the lists and the census cannot measure deaths.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg 10657 · The War in Gaul VI.25–28 · English translation (<https://www.gutenberg.org/cache/epub/10657/pg10657.txt>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **6 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/cartography-v2/proj-classical-aegean-near-east.json` | 57.5 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{1} |
| `research/cartography-v2/proj-classical-aegean-near-east.md` | 7.0 KiB | From the Aegean to Persia and Gaul · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v5/gallic-war.json` | 77.1 KiB | JSON keys: id, title, baseline, targets[6], summary, confidence, source{8}, evidencePolicy{4}, books[8], readingIndex{403} |
| `research/expansion-v5/gallic-war.md` | 5.9 KiB | The Gallic War / Who enters the count? · Reading the witness · 1 · Where the legions went · 2 · Two crossings and two enclosures · 3 · A ledger of claims |
| `research/studies-v3/sieges.json` | 37.1 KiB | JSON keys: id, title, number, summary, baseline, confidence, targets[7], policy{4}, locator, citations[4] |
| `research/studies-v3/sieges.md` | 15.4 KiB | Sieges, Circumvallations & Walls That Fail · The doors of the inn · Alesia belongs to whom? · A question that can only get shorter · A woman hears the tower · Count again at the temple · Primary evidence · [Caesar, Gallic War VII, W. A. McDevitte in header](https://www.gutenberg.org/cache/epub/10657/pg10657.txt) |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/history.md#gallic-war`](../../docs/briefs/history.md#gallic-war) (**Caesar, The Gallic War**).
- **Brief header:** **Works** `gallic-war` · **Sheet** `gallic-war` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Two maps side by side. On the left, Gaul from Brittany to the Rhine with the coast of Kent, tinted in the three parts of the book’s first sentence: Belgae, Celts, Aquitani. Caesar’s marches cross it in red, one set for each of the eight books, so that choosing a book lights up one year’s campaign. On the right, larger, Alesia: the hill town between its two rivers, and round it two Roman rings, the inner one facing the town and the outer one facing the relief army, with the hill to the north where the rings could not close. Under the Gaul map, a strip at a third scale shows one slice of the works as a soldier would meet it, belt after belt: spurs, lilies, cippi, ditches, rampart.
  > **Why this one.** The book is eight campaigning seasons, each one a book, and it ends with a siege in which the besiegers are themselves besieged. The double ring at Alesia is the one image everyone keeps, and Caesar describes it to the foot. The year-by-year map is what makes the reader’s volume control mean something.
- **Composition note:** Three panels and a title box, “Scales differ” under the title. Separators at x = 721 and, on the left, y = 711.
- **Brief completion cues:**
  > - The two red rings at Alesia, with the gap under the northern hill, are the first thing seen.
  > - The slice shows all eight belts in order from the town side outwards.
  > - The three parts of Gaul are tinted, with the Garonne, Marne and Seine as their borders.
  > - Each of the eight books lights up its own marches and nothing else.
  > - Caesar can be found at Alesia by his red cloak.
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Caesar%20and%20the%20continuation%20attributed%20to%20Hirtius%2C%20The%20Gallic%20War%20Julius%20Caesar%20%C2%B7%20Book%20VIII%20attributed%20to%20Aulus%20Hirtius` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/gallic-war.json`, create `.scratch/gallic-war/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~95 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `gallic-war` | `land` (survey) | `new` | **P1 (thin)** | `65,126 B` | `74,602 B` | `135,825 B` | `0.531` | 0 | 4 deficit(s): routes: 3 < 8; stops: 17 < 60; … |
| `gallic-war-itinerary` | `diagram:itinerary` | `new` | **P1 (thin)** | `22,538 B` | `23,148 B` | `29,005 B` | `0.875` | 0 | 2 deficit(s): sources: 1 < 4; dirBytes: 22538 < historical p25 23148 |
| `gallic-war-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `19,609 B` | `53,907 B` | `68,539 B` | `0.700` | 0 | 4 deficit(s): events: 22 < 28; routes: 1 < 5 and stops: 22 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `gallic-war-timeline` — Who comes home? (P0, `timeline:chronicle`)

- **Directory:** `data/gallic-war-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.700` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** At I.28 the Aedui give the Boii a home. Turn to I.29 and the count has gone back to the day they set out. Read the numbers against the towns and the grain above them. A break skips chapters. The steps follow the telling.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `19,609 B` | **`53,907 B`** (p50: `68,539 B`) | **+34,298 B needed** | **FAIL** |
| `events` | `22` | `>= 28` | **+6 needed** | **FAIL** |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `1` routes / `22` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +4 / stops +18 | **FAIL** |
| `sources` | `1` | `>= 6` | **+5 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `events: 22 < 28`
- `routes: 1 < 5 and stops: 22 < 40`
- `sources: 1 < 6`
- `dirBytes: 19609 < historical p25 53907`

**Current Content Inventory:** events: 22, tracks: 3, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Gallic War | 1 | 22 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `gallic-war-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `gallic-war-timeline`:**
1. **Expand timeline journeys & stops** (currently `1` routes / `22` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand dated/located timeline events (+6 minimum, from 22 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Expand primary bibliography (+5 minimum, from 1 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+34,298 B minimum, from 19,609 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“The Gallic War”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `gallic-war` — A home for the Boii (P1, `land`, survey)

- **Directory:** `data/gallic-war/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.531` | **Size Band:** `belowP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** I.29 counts the Boii at departure. In I.28 the Aedui give them land. VII.9 names their Gergovia, and VII.17 says their grain runs out. The illustrated margin follows these passages without placing their town. Only the Arvernian Gergovia has a tentative position. The map uses Pleiades contributors’ representative points…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `65,126 B` | **`74,602 B`** (p50: `135,825 B`) | **+9,476 B needed** | **FAIL** |
| `routes` | `3` | `>= 8` | **+5 needed** | **FAIL** |
| `stops` | `17` | `>= 60` | **+43 needed** | **FAIL** |
| `passages` | `14` | `>= 30` | **+16 needed** | **FAIL** |
| `sources` | `14` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 3 < 8`
- `stops: 17 < 60`
- `passages: 14 < 30`
- `dirBytes: 65126 < historical p25 74602`

**Current Content Inventory:** places/settlements: 12 (9 major) · estimates: 1 · regions: 2 · titles: 33 · details: 0 · rivers: 19, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Gallic War | 3 | 17 | 17 | 12 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `gallic-war` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `gallic-war`:**
1. **Expand character/campaign routes (+5 minimum, from 3 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+43 minimum, from 17 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+16 minimum, from 14 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Meet hard historical `p25` byte floor (+9,476 B minimum, from 65,126 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `gallic-war-itinerary` — The two Gergovias (P1, `diagram:itinerary`)

- **Directory:** `data/gallic-war-itinerary/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.875` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Who reaches the Boii’s town?
- **Current Sheet Note:** Vercingetorix besieges the Boii. Caesar sets out to help them. When he finally reaches a Gergovia, it belongs to the Arverni. The two days in VII.9 measure a stay. After the break each step gives the next passage, including reports of things that happened earlier.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `22,538 B` | **`23,148 B`** (p50: `29,005 B`) | **+610 B needed** | **FAIL** |
| `dirBytes` (structural) | `22,538 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `1` | `>= 4` | **+3 needed** | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `14` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `2` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `3` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `20` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 1 < 4`
- `dirBytes: 22538 < historical p25 23148`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 4/4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Gallic War | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `gallic-war-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `gallic-war-itinerary`:**
1. **Expand primary bibliography (+3 minimum, from 1 to >=4 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
2. **Meet hard historical `p25` byte floor (+610 B minimum, from 22,538 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/gallic-war patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/history.json`, `data/plates/history.json`, `docs/readings/history.md`, and every existing file in `data/gallic-war/`, `data/gallic-war-itinerary/`, `data/gallic-war-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/gallic-war/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/gallic-war.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/gallic-war.js
   git diff --stat
   /usr/bin/node tools/generators/gallic-war.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/gallic-war.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/gallic-war.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: gallic-war-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/gallic-war-timeline/map.json --out .scratch/gallic-war-timeline/full
/usr/bin/python3 tools/preview.py --spec data/gallic-war-timeline/map.json --crop 0,0,700,480 --out .scratch/gallic-war-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/gallic-war-timeline/map.json --crop 700,0,700,480 --out .scratch/gallic-war-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/gallic-war-timeline/map.json --crop 0,480,700,480 --out .scratch/gallic-war-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/gallic-war-timeline/map.json --crop 700,480,700,480 --out .scratch/gallic-war-timeline/se
/usr/bin/python3 tools/preview.py gallic-war-timeline --reader --out .scratch/gallic-war-timeline/reader
# Sheet: gallic-war (land)
/usr/bin/python3 tools/preview.py --spec data/gallic-war/map.json --out .scratch/gallic-war/full
/usr/bin/python3 tools/preview.py --spec data/gallic-war/map.json --crop 0,0,700,480 --out .scratch/gallic-war/nw
/usr/bin/python3 tools/preview.py --spec data/gallic-war/map.json --crop 700,0,700,480 --out .scratch/gallic-war/ne
/usr/bin/python3 tools/preview.py --spec data/gallic-war/map.json --crop 0,480,700,480 --out .scratch/gallic-war/sw
/usr/bin/python3 tools/preview.py --spec data/gallic-war/map.json --crop 700,480,700,480 --out .scratch/gallic-war/se
/usr/bin/python3 tools/preview.py gallic-war --reader --out .scratch/gallic-war/reader
# Sheet: gallic-war-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/gallic-war-itinerary/map.json --out .scratch/gallic-war-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/gallic-war-itinerary/map.json --crop 0,0,700,480 --out .scratch/gallic-war-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/gallic-war-itinerary/map.json --crop 700,0,700,480 --out .scratch/gallic-war-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/gallic-war-itinerary/map.json --crop 0,480,700,480 --out .scratch/gallic-war-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/gallic-war-itinerary/map.json --crop 700,480,700,480 --out .scratch/gallic-war-itinerary/se
/usr/bin/python3 tools/preview.py gallic-war-itinerary --reader --out .scratch/gallic-war-itinerary/reader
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
}' gallic-war gallic-war-itinerary gallic-war-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/gallic-war/map.json
/usr/bin/node tools/check.js --spec data/gallic-war-itinerary/map.json
/usr/bin/node tools/check.js --spec data/gallic-war-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/gallic-war/map.json --json
/usr/bin/node tools/review.js --spec data/gallic-war-itinerary/map.json --json
/usr/bin/node tools/review.js --spec data/gallic-war-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/gallic-war.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/gallic-war.js && git diff --stat

# 8. Validate patches/gallic-war.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/gallic-war.json","utf8"));
if(p.group!=="gallic-war")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/gallic-war.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/history.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `gallic-war-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gallic-war` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `gallic-war-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/gallic-war.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/gallic-war/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/gallic-war.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/gallic-war.json` (NEVER `tools/kit/write.js` or shared register files).
