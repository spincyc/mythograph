# Plan 008: The Dandelion Dynasty (`dandelion-dynasty`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `008 / 146` |
| **Source Group** | `dandelion-dynasty` (The Dandelion Dynasty) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.679`) |
| **Subject / Category** | `series` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/series.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/dandelion-dynasty.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/dandelion-dynasty.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/series.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/dandelion-dynasty` (detached `8523c3ee`; WARNING: contains dirty `tools/kit/write.js`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/dandelion-dynasty` on older commit `8523c3ee` (with a stale `tools/kit/write.js` diff). Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dandelion-dynasty.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/dandelion-dynasty/` | **P1 (thin)** | `book-01.json` (1.7 KiB), `book-02.json` (1.9 KiB), `book-03.json` (2.6 KiB), `book-04.json` (1.9 KiB), `geography.json` (29.3 KiB), `land.json` (7.0 KiB), `map.json` (0.7 KiB), `passages.json` (0.9 KiB), `places.json` (2.1 KiB) | `49,319 B` |
| `data/dandelion-dynasty-kin/` | **P0 (stub)** | `book-01.json` (0.4 KiB), `book-02.json` (0.5 KiB), `book-03.json` (0.5 KiB), `book-04.json` (0.7 KiB), `geography.json` (10.0 KiB), `map.json` (0.4 KiB), `places.json` (0.2 KiB) | `12,856 B` |
| `data/dandelion-dynasty-timeline/` | **P0 (stub)** | `book-01.json` (0.6 KiB), `book-02.json` (0.8 KiB), `book-03.json` (0.9 KiB), `book-04.json` (0.8 KiB), `geography.json` (14.5 KiB), `map.json` (0.4 KiB), `places.json` (0.1 KiB) | `18,417 B` |
| `data/dandelion-dynasty-voices/` | **P1 (thin)** | `book-01.json` (0.3 KiB), `book-02.json` (0.4 KiB), `book-03.json` (0.4 KiB), `book-04.json` (0.4 KiB), `geography.json` (17.6 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `19,915 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/dandelion-dynasty.js` — run `/usr/bin/node tools/generators/dandelion-dynasty.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/dandelion-dynasty.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dandelion-dynasty.json` (write `{"group":"dandelion-dynasty"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/series.json`, `data/works/series.json`, `docs/readings/series.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dandelion-dynasty.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`dandelion-dynasty`** (`land`): preserve sheet ID `dandelion-dynasty`, book title(s) [“The Grace of Kings”, “The Wall of Storms”, “The Veiled Throne”, “Speaking Bones”], and every valid existing ID (8 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dandelion-dynasty-kin`** (`genealogy`): preserve sheet ID `dandelion-dynasty-kin`, book title(s) [“The Grace of Kings”, “The Wall of Storms”, “The Veiled Throne”, “Speaking Bones”], and every valid existing ID (12 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dandelion-dynasty-timeline`** (`timeline:chronicle`): preserve sheet ID `dandelion-dynasty-timeline`, book title(s) [“The Grace of Kings”, “The Wall of Storms”, “The Veiled Throne”, “Speaking Bones”], and every valid existing ID (20 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dandelion-dynasty-voices`** (`diagram:board`): preserve sheet ID `dandelion-dynasty-voices`, book title(s) [“The Grace of Kings”, “The Wall of Storms”, “The Veiled Throne”, “Speaking Bones”], and every valid existing ID (32 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `series`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-grace-of-kings` | The Grace of Kings | Ken Liu | The Dandelion Dynasty · Book 1 · Chapter 1, Zudi | `direct` | `dandelion-dynasty` / The Grace of Kings | 15 / 15 | clean |
| 2 | `the-wall-of-storms` | The Wall of Storms | Ken Liu | The Dandelion Dynasty · Book 2 · Pan and Ginpen excerpts | `direct` | `dandelion-dynasty` / The Wall of Storms | 16 / 16 | clean |
| 3 | `the-veiled-throne` | The Veiled Throne | Ken Liu | The Dandelion Dynasty · Book 3 · US ebook 9781481424356 · 7 December 2021 | `direct` | `dandelion-dynasty` / The Veiled Throne | 16 / 16 | clean |
| 4 | `speaking-bones` | Speaking Bones | Ken Liu | The Dandelion Dynasty · Book 4 · US ebook 9781982148997 · 21 June 2022 | `direct` | `dandelion-dynasty` / Speaking Bones | 16 / 16 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-grace-of-kings` — *The Grace of Kings*
- **Research question:** How does a crowd cheering for Cocru end up singing its submission to Xana?
- **Current opening:** Chapter one prints Xana’s claim to supremacy once, after the sixth verse, for Rima. The crowd sings it as a refrain between verses. Cocru’s supporters can cheer their own state and still sing of their submission to Xana.
- **Stated reading limit:** The printed placement gives Xana no seventh territorial verse. The text leaves each spectator’s private allegiance open.
- **`work.field` (clean):** `Kinds and names` — Saga Press · chapter one excerpt · procession and approaching kite (<https://www.simonandschuster.com/books/The-Grace-of-Kings/Ken-Liu/The-Dandelion-Dynasty/9781481424288>)

#### `the-wall-of-storms` — *The Wall of Storms*
- **Research question:** How does Zomi go from being read like a book in Pan to challenging an expert in Ginpen?
- **Current opening:** In chapter one Théra reads ink and calluses as evidence of practice. Her conclusion about Zomi’s lost examination pass leaves eligibility open. Jia’s later challenge comes from a chapter guide.
- **Stated reading limit:** The marks on Zomi’s hands cannot settle her eligibility for the examination. A floating sac alone cannot establish whether the two animals use the same gas.
- **`work.field` (clean):** `Kinds and names` — The China Project · Ken Liu’s authorized excerpt The Garinafins · Ginpen cave (<https://thechinaproject.com/2017/01/12/garinafins-excerpt-wall-storms-ken-liu/>)

#### `the-veiled-throne` — *The Veiled Throne*
- **Research question:** What reaches Ginpen’s diners while readers wait for Théra’s journey to resume?
- **Current opening:** The opening gives one night in Taten two calendars. The chapter guide dates chapters 27 and 43 to month twelve of year eight after Théra’s departure, despite a later examination in chapter 29.
- **Stated reading limit:** Liu’s cast confirms Kinri Rito as Savo Ryoto’s Dara name. The matching month headings give no exact day or evidence that Théra was with the children on the salt flats.
- **`work.field` (clean):** `Development and transformation` — Saga Press · chapter 1, A Night Run · publisher excerpt (<https://www.simonandschuster.com/books/The-Veiled-Throne/Ken-Liu/The-Dandelion-Dynasty/9781481424349>)

#### `speaking-bones` — *Speaking Bones*
- **Research question:** How long do readers know Théra’s sons are alive before she hears of their escape?
- **Current opening:** The excerpt leaves both boys missing. The fan guide places their refuge at Taten-ryo-alvovo in month five, Araten’s report in month seven and reunion in chapter 41.
- **Stated reading limit:** The comparison begins with the refuge scene in Speaking Bones. The headings give no exact interval in days. The account of reunion supplies no dialogue for the meeting.
- **`work.field` (clean):** `Encounters and relationships` — Saga Press excerpt · chapter 1, Thoryo and Théra after the rain (<https://www.simonandschuster.com/books/Speaking-Bones/Ken-Liu/The-Dandelion-Dynasty/9781982148980>)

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
| `research/dandelion-dynasty/series-guide.json` | 23.6 KiB | JSON keys: id, title, baseline, summary, confidence, targets[6], books[4], sources[19], anchors[24], links[20] |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Grace%20of%20Kings%20Ken%20Liu` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dandelion-dynasty.json`, create `.scratch/dandelion-dynasty/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~97 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `dandelion-dynasty` | `land` | `new` | **P1 (thin)** | `49,319 B` | `74,602 B` | `135,825 B` | `0.723` | 0 | 4 deficit(s): routes: 5 < 8; stops: 13 < 40; … |
| `dandelion-dynasty-kin` | `genealogy` | `new` | **P0 (stub)** | `12,856 B` | `40,861 B` | `55,608 B` | `0.679` | 0 | 5 deficit(s): stops: 12 < 20; sources: 4 < 6; … |
| `dandelion-dynasty-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `18,417 B` | `53,907 B` | `68,539 B` | `0.903` | 0 | 3 deficit(s): events: 20 < 28; routes: 4 < 5 and stops: 20 < 40; … |
| `dandelion-dynasty-voices` | `diagram:board` | `new` | **P1 (thin)** | `19,915 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 19915 < historical p25 23148 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `dandelion-dynasty-kin` — The names Théra uses (P0, `genealogy`)

- **Directory:** `data/dandelion-dynasty-kin/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.679` | **Size Band:** `belowP10`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Subtitle:** Two branches of the House of Dandelion
- **Current Sheet Note:** Follow Jia’s two children out to their two families. The Roatan children bear their mother’s name. Théra’s sons bear both family names, yet she grieves for them by two others. The smaller names ending in –tika are nursing names. Tanvanaki is a nickname. The tree follows only Jia’s branch of Kuni’s family.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `12,856 B` | **`40,861 B`** (p50: `55,608 B`) | **+28,005 B needed** | **FAIL** |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `12` | `>= 20` | **+8 needed** | **FAIL** |
| `sources` | `4` | `>= 6` | **+2 needed** | **FAIL** |
| `dirBytes` (structural) | `12,856 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | +15,816 B | **FAIL** |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 12 < 20`
- `sources: 4 < 6`
- `dirBytes: 12856 < 28672`
- `distinct routes: 3 < 4`
- `dirBytes: 12856 < historical p25 40861`

**Current Content Inventory:** nodes: 12, unions: 3, houses: 3, edges: 2.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Grace of Kings | 1 | 2 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-02.json` | The Wall of Storms | 1 | 3 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-03.json` | The Veiled Throne | 1 | 4 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-04.json` | Speaking Bones | 1 | 3 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `dandelion-dynasty-kin` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `dandelion-dynasty-kin`:**
1. **Expand grounded stops (+8 minimum, from 12 to >=20)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
2. **Expand primary bibliography (+2 minimum, from 4 to >=6 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Resolve `tools/depth.js` integrity failure (`distinct routes: 3 < 4`)**: deduplicate repeated entries, eliminate trivial 2-stop hops lacking distinct visit locators, and verify distinct sourced board claims/mark layers.
4. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete (current graph: nodes 12 (aim >=24 where text supports); houses 3 (aim >=4); edges 2 (aim >=11)), and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
5. **Meet hard historical `p25` byte floor (+28,005 B minimum, from 12,856 B to >=40,861 B; comfortable quality target ~44,948 B)**: achieve this **exclusively** through verified family branches, marriages (`unions`), succession/rivalry `edges`, multi-volume `route.visits` with exact chapter/appendix locators and plain `<45`-word notes, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
6. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Grace of Kings”, “The Wall of Storms”, “The Veiled Throne”, “Speaking Bones”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
7. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 4: `dandelion-dynasty-timeline` — Who knows first? (P0, `timeline:chronicle`)

- **Directory:** `data/dandelion-dynasty-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.903` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** A refrain sounds before we read it. An objection precedes an experiment. The children’s month returns on the far shore, then the reader sees their refuge before news reaches Théra.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `18,417 B` | **`53,907 B`** (p50: `68,539 B`) | **+35,490 B needed** | **FAIL** |
| `events` | `20` | `>= 28` | **+8 needed** | **FAIL** |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `9` | `>= 4` | ok | PASS |
| `routes / stops` | `4` routes / `20` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +1 / stops +20 | **FAIL** |
| `sources` | `9` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `events: 20 < 28`
- `routes: 4 < 5 and stops: 20 < 40`
- `dirBytes: 18417 < historical p25 53907`

**Current Content Inventory:** events: 20, tracks: 3, links: 9.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Grace of Kings | 1 | 4 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `book-02.json` | The Wall of Storms | 1 | 6 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-03.json` | The Veiled Throne | 1 | 6 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `book-04.json` | Speaking Bones | 1 | 4 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `dandelion-dynasty-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `dandelion-dynasty-timeline`:**
1. **Expand timeline journeys & stops** (currently `4` routes / `20` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
2. **Expand dated/located timeline events (+8 minimum, from 20 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Meet hard historical `p25` byte floor (+35,490 B minimum, from 18,417 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Grace of Kings”, “The Wall of Storms”, “The Veiled Throne”, “Speaking Bones”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 4: `dandelion-dynasty` — A way through the storms (P1, `land`)

- **Directory:** `data/dandelion-dynasty/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `0.723` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Luan discovers that the Wall opens periodically. Théra crosses east, but in the mountains her companions keep to the western flank. North is up as on Liu’s own maps. These original outlines compress the ocean, enlarge the islands and omit outlying shores. The curves from Pan and Dasu combine the inland and sea legs of …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `49,319 B` | **`74,602 B`** (p50: `135,825 B`) | **+25,283 B needed** | **FAIL** |
| `routes` | `5` | `>= 8` | **+3 needed** | **FAIL** |
| `stops` | `13` | `>= 40` | **+27 needed** | **FAIL** |
| `passages` | `7` | `>= 18` | **+11 needed** | **FAIL** |
| `sources` | `6` | `>= 5` | ok | PASS |
| `relief` | `16` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `14` (9 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `routes: 5 < 8`
- `stops: 13 < 40`
- `passages: 7 < 18`
- `dirBytes: 49319 < historical p25 74602`

**Current Content Inventory:** places/settlements: 8 (6 major) · estimates: 3 · regions: 3 · titles: 21 · details: 3 · rivers: 0, hills: 0, ridges: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Grace of Kings | 1 | 3 | 3 | 2 | Populated (verify full-arc & ending) |
| `book-02.json` | The Wall of Storms | 1 | 3 | 3 | 2 | Populated (verify full-arc & ending) |
| `book-03.json` | The Veiled Throne | 2 | 4 | 4 | 3 | Populated (verify full-arc & ending) |
| `book-04.json` | Speaking Bones | 1 | 3 | 3 | 2 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `dandelion-dynasty` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `dandelion-dynasty`:**
1. **Expand character/campaign routes (+3 minimum, from 5 to >=8)**: add distinct, multi-stop primary-text journeys across under-covered volumes and subplots. Each route MUST have `>2` stops with `>1` distinct stop (or 2 stops with distinct cited `route.visits` locators) — no duplicate paths or filler hops.
2. **Expand grounded stops (+27 minimum, from 13 to >=40)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+11 minimum, from 7 to >=18)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Meet hard historical `p25` byte floor (+25,283 B minimum, from 49,319 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 4: `dandelion-dynasty-voices` — Between the verses (P1, `diagram:board`)

- **Directory:** `data/dandelion-dynasty-voices/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** What an audience hears and passes on
- **Current Sheet Note:** The crowd supplies Xana’s refrain five times between six verses. Listen for other changes of voice. Zomi turns from a subject of scrutiny into a critic. Fara tells a story she heard from Kinri. News of the boys catches up with Théra only after readers have seen their refuge in Speaking Bones.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `19,915 B` | **`23,148 B`** (p50: `29,005 B`) | **+3,233 B needed** | **FAIL** |
| `spec` | `52` | `>= 50` | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 19915 < historical p25 23148`

**Current Content Inventory:** primitives: 52, mark types (5): text, rule, card, dot, link, sourced claims: 32.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Grace of Kings | 0 | 0 | 0 | 1 | **EMPTY — add journeys** |
| `book-02.json` | The Wall of Storms | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |
| `book-03.json` | The Veiled Throne | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |
| `book-04.json` | Speaking Bones | 0 | 0 | 0 | 2 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `dandelion-dynasty-voices` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `dandelion-dynasty-voices`:**
1. **Meet hard historical `p25` byte floor (+3,233 B minimum, from 19,915 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text visual marks, architectural/thematic zones, connecting links, sourced interactive claims (`id`, `note`, `locator`, `refs`), and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dandelion-dynasty patches
git status --short
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/series.json`, `data/plates/series.json`, `docs/readings/series.md`, and every existing file in `data/dandelion-dynasty/`, `data/dandelion-dynasty-kin/`, `data/dandelion-dynasty-timeline/`, `data/dandelion-dynasty-voices/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dandelion-dynasty/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/dandelion-dynasty.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/dandelion-dynasty.js
   git diff --stat
   /usr/bin/node tools/generators/dandelion-dynasty.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/dandelion-dynasty.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/dandelion-dynasty.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: dandelion-dynasty-kin (genealogy)
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-kin/map.json --out .scratch/dandelion-dynasty-kin/full
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-kin/map.json --crop 0,0,700,480 --out .scratch/dandelion-dynasty-kin/nw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-kin/map.json --crop 700,0,700,480 --out .scratch/dandelion-dynasty-kin/ne
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-kin/map.json --crop 0,480,700,480 --out .scratch/dandelion-dynasty-kin/sw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-kin/map.json --crop 700,480,700,480 --out .scratch/dandelion-dynasty-kin/se
/usr/bin/python3 tools/preview.py dandelion-dynasty-kin --reader --out .scratch/dandelion-dynasty-kin/reader
# Sheet: dandelion-dynasty-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-timeline/map.json --out .scratch/dandelion-dynasty-timeline/full
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-timeline/map.json --crop 0,0,700,480 --out .scratch/dandelion-dynasty-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-timeline/map.json --crop 700,0,700,480 --out .scratch/dandelion-dynasty-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-timeline/map.json --crop 0,480,700,480 --out .scratch/dandelion-dynasty-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-timeline/map.json --crop 700,480,700,480 --out .scratch/dandelion-dynasty-timeline/se
/usr/bin/python3 tools/preview.py dandelion-dynasty-timeline --reader --out .scratch/dandelion-dynasty-timeline/reader
# Sheet: dandelion-dynasty (land)
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty/map.json --out .scratch/dandelion-dynasty/full
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty/map.json --crop 0,0,700,480 --out .scratch/dandelion-dynasty/nw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty/map.json --crop 700,0,700,480 --out .scratch/dandelion-dynasty/ne
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty/map.json --crop 0,480,700,480 --out .scratch/dandelion-dynasty/sw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty/map.json --crop 700,480,700,480 --out .scratch/dandelion-dynasty/se
/usr/bin/python3 tools/preview.py dandelion-dynasty --reader --out .scratch/dandelion-dynasty/reader
# Sheet: dandelion-dynasty-voices (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-voices/map.json --out .scratch/dandelion-dynasty-voices/full
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-voices/map.json --crop 0,0,700,480 --out .scratch/dandelion-dynasty-voices/nw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-voices/map.json --crop 700,0,700,480 --out .scratch/dandelion-dynasty-voices/ne
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-voices/map.json --crop 0,480,700,480 --out .scratch/dandelion-dynasty-voices/sw
/usr/bin/python3 tools/preview.py --spec data/dandelion-dynasty-voices/map.json --crop 700,480,700,480 --out .scratch/dandelion-dynasty-voices/se
/usr/bin/python3 tools/preview.py dandelion-dynasty-voices --reader --out .scratch/dandelion-dynasty-voices/reader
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
}' dandelion-dynasty dandelion-dynasty-kin dandelion-dynasty-timeline dandelion-dynasty-voices

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/dandelion-dynasty/map.json
/usr/bin/node tools/check.js --spec data/dandelion-dynasty-kin/map.json
/usr/bin/node tools/check.js --spec data/dandelion-dynasty-timeline/map.json
/usr/bin/node tools/check.js --spec data/dandelion-dynasty-voices/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/dandelion-dynasty/map.json --json
/usr/bin/node tools/review.js --spec data/dandelion-dynasty-kin/map.json --json
/usr/bin/node tools/review.js --spec data/dandelion-dynasty-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dandelion-dynasty-voices/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/dandelion-dynasty.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/dandelion-dynasty.js && git diff --stat

# 8. Validate patches/dandelion-dynasty.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dandelion-dynasty.json","utf8"));
if(p.group!=="dandelion-dynasty")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dandelion-dynasty.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/series.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `dandelion-dynasty-kin` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dandelion-dynasty-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dandelion-dynasty` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dandelion-dynasty-voices` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Generator `tools/generators/dandelion-dynasty.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/dandelion-dynasty/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dandelion-dynasty.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dandelion-dynasty.json` (NEVER `tools/kit/write.js` or shared register files).
