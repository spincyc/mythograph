# Plan 031: The Expert System (`expert-system`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `031 / 146` |
| **Source Group** | `expert-system` (The Expert System) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.928`) |
| **Subject / Category** | `tchaikovsky` / Science fiction |
| **Open Waves** | `3`, `depth` |
| **Works in Group** | **3** (1 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **2 flagged** (blocked URLs) + **1 Wave-3** reading-access targets (`data/plates/tchaikovsky.json`) |
| **Blocked Citations to Eradicate** | **7 file occurrence(s)** across 2 unique sheet URL(s), 2 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/expert-system.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/expert-system.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/tchaikovsky.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/expert-system.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/expert-system/` | **P2 (thin)** | `book-01.json` (0.7 KiB), `book-02.json` (0.6 KiB), `geography.json` (53.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `55,977 B` |
| `data/expert-system-timeline/` | **P0 (stub)** | `book-01.json` (1.4 KiB), `book-02.json` (1.4 KiB), `geography.json` (25.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `29,081 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/expert-system.js` — run `/usr/bin/node tools/generators/expert-system.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/expert-system.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/expert-system.json` (write `{"group":"expert-system"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/tchaikovsky.json`, `data/works/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/expert-system.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`expert-system`** (`diagram:board`): preserve sheet ID `expert-system`, book title(s) [“The Expert System’s Brother”, “The Expert System’s Champion”], and every valid existing ID (28 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`expert-system-timeline`** (`timeline:chronicle`): preserve sheet ID `expert-system-timeline`, book title(s) [“The Expert System’s Brother”, “The Expert System’s Champion”], and every valid existing ID (27 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `tchaikovsky`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-expert-systems-brother` | The Expert System’s Brother | Adrian Tchaikovsky | The Expert System · Novella 1 · 17 July 2018 | `direct` | `expert-system` / The Expert System’s Brother | 11 / 11 | clean |
| 2 | `the-expert-systems-champion` | The Expert System’s Champion | Adrian Tchaikovsky | The Expert System · Novella 2 · 26 January 2021 | `direct` | `expert-system` / The Expert System’s Champion | 9 / 9 | clean |
| 3 | `the-expert-systems-fall` | The Expert System’s Fall | Adrian Tchaikovsky | The Expert System · Volume 3 · Apple Books, expected 28 September 2027 | `register` | study / plate | 4 / 4 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-expert-systems-brother` — *The Expert System’s Brother*
- **Research question:** How can Handry lose his place in Aro while still working its fields?
- **Current opening:** In the opening chapters, neighbours rush to help Handry after the splash but recoil when he resumes work. He can still eat very hard bread. His departure rests on secondary accounts.
- **Stated reading limit:** Only Sethr receives a sentence. A hunter finds him dead ten days after Handry vomits up the berries, leaving the time of death uncertain. The account of Handry leaving Aro rests on secondary sources.
- **`work.field` (clean):** `Encounters and relationships` — Dial-A-Book licensed excerpt on AbeBooks · chapters 1 and 2, Sethr’s Severing and Handry’s recovery (<https://www.abebooks.it/9781250197566/Expert-Systems-Brother-1-TCHAIKOVSKY-1250197562/plp>)

#### `the-expert-systems-champion` — *The Expert System’s Champion*
- **Research question:** How does a war at Tsuno interrupt a negotiation at Orovo?
- **Current opening:** A reader’s transcription traces the plea from Tsuno to Graf. Publishers Weekly places the interruption at Orovo and names the brackers as the threat at Tsuno. Macmillan counts ten years from Handry’s separation from his family. A reviewer starts at his priesthood.
- **Stated reading limit:** The appeal reaches Orovo. The available accounts establish no arrival by the Order at Tsuno. A reviewer counts the decade from Handry’s priesthood instead.
- **`work.field` (clean):** `Habitats and boundaries` — Everand book preview · Prologue, The Sister Colony, Part One · Lena’s beach survey (<https://www.everand.com/book/600389429/The-Expert-System-s-Champion>)

#### `the-expert-systems-fall` — *The Expert System’s Fall*
- **Research question:** Who calls on Handry after his years as a mediator, and how much does the announcement reveal?
- **Current opening:** Apple Books and Fantastic Fiction repeat the same premise. Mother, a living hill, summons Handry of Cain. Neither listing establishes his response. Apple expects volume three on 28 September 2027.
- **Stated reading limit:** The release date is provisional. The listings give no journey to Mother or explanation for the Brakkers leaving their territories.
- **`work.field` (clean):** `Encounters and relationships` — Apple Books · Publisher Description, paragraph on Handry’s mediation · advance synopsis (<https://books.apple.com/py/book/the-expert-systems-fall/id6847180278?l=en-GB>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Adrian Tchaikovsky · [Reading guide](../../docs/readings/tchaikovsky.md#reading-640)
    > Apple Books gives 28 September 2027 as the expected release. Its publisher description and the synopsis for book three at Fantastic Fiction both end with the crisis facing Handry. Mother calls to him, but neither listing gives his answer. Tchaikovsky’s series page covers the first two novellas. No passage from the third could be verified.
    > [Apple Books · Pre-order and Publisher Description, Mother’s summons](https://books.apple.com/py/book/the-expert-systems-fall/id6847180278?l=en-GB) · [Fantastic Fiction · The Expert System’s Fall, series position and synopsis](https://www.fantasticfiction.com/t/adrian-tchaikovsky/expert-systems-fall.htm) · [Adrian Tchaikovsky · The Expert System, introduction and books](https://adriantchaikovsky.com/the-expert-system-series.html)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["the-expert-systems-fall"]` (passing `validatePlate`) PLUS `works["the-expert-systems-fall"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/tchaikovsky.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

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
| `research/tchaikovsky/expert-system.json` | 14.5 KiB | JSON keys: id, baseline, asOf, title, summary, confidence, targets[6], books[3], sources[9], anchors[15] |
| `research/tchaikovsky/expert-system.md` | 6.7 KiB | The Expert System · Who belongs to a village? · Editions in publication order · Reading across volumes · The Expert System’s Brother · The Expert System’s Champion · The Expert System’s Fall · Inferred routes · Proposed plates |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Expert%20System%E2%80%99s%20Brother%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 7 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `expert-system` | data/expert-system/geography.json -> sources[7] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/50663061-the-expert-system-s-champion` |
| Sheet `expert-system` | data/expert-system/book-02.json (“The Expert System’s Champion”) -> sources[3] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/50663061-the-expert-system-s-champion` |
| Sheet `expert-system-timeline` | data/expert-system-timeline/geography.json -> sources[7] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/50663061-the-expert-system-s-champion` |
| Sheet `expert-system-timeline` | data/expert-system-timeline/book-02.json (“The Expert System’s Champion”) -> sources[3] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/50663061-the-expert-system-s-champion` |
| Plate `the-expert-systems-brother` | data/plates/tchaikovsky.json -> the-expert-systems-brother.sources[1] (1-based #2; cited by #6 (Three years later: A new host), #10 (Ancestral house: An older system), #11 (Closing decision: A shared inheritance)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Expert_Systems_%28series%29` |
| Plate `the-expert-systems-champion` | data/plates/tchaikovsky.json -> the-expert-systems-champion.sources[1] (1-based #2; cited by #2 (Earlier expedition: A camp lost), #7 (Field observation: A second displacement), #8 (Inside the shell: A colony rediscovered), #9 (Escape: A different application)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Expert_Systems_%28series%29` |
| Plate `the-expert-systems-champion` | data/plates/tchaikovsky.json -> the-expert-systems-champion.sources[4] (1-based #5; cited by #5 (An interruption: A message from Graf)) | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/53317508` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/expert-system.json`, create `.scratch/expert-system/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~34 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **2 flagged volume plate(s)** + **1 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `expert-system` | `diagram:board` | `new` | **P2 (thin)** | `55,977 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: goodreads.com/book/show/ |
| `expert-system-timeline` | `timeline:chronicle` | `new` | **P0 (stub)** | `29,081 B` | `53,907 B` | `68,539 B` | `0.928` | 1 | 4 deficit(s): events: 27 < 28; routes: 2 < 5 and stops: 27 < 40; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `expert-system-timeline` — Ten days and ten years (P0, `timeline:chronicle`)

- **Directory:** `data/expert-system-timeline/` | **Origin:** `new` | **Status:** `stub` | **Depth Score:** `0.928` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** What starts each count? The date when a hunter finds Sethr is firm enough for Handry to reckon backwards. Two accounts of the Order start the same decade at different points in his life.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `29,081 B` | **`53,907 B`** (p50: `68,539 B`) | **+24,826 B needed** | **FAIL** |
| `events` | `27` | `>= 28` | **+1 needed** | **FAIL** |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `11` | `>= 4` | ok | PASS |
| `routes / stops` | `2` routes / `27` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | need routes +3 / stops +13 | **FAIL** |
| `sources` | `9` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `events: 27 < 28`
- `routes: 2 < 5 and stops: 27 < 40`
- `dirBytes: 29081 < historical p25 53907`
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** events: 27, tracks: 3, links: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Expert System’s Brother | 1 | 14 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `book-02.json` | The Expert System’s Champion | 1 | 13 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `expert-system-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `expert-system-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/expert-system.json`.
2. **Expand timeline journeys & stops** (currently `2` routes / `27` stops; hard floor requires `routes >= 5` OR `stops >= 40`; **target BOTH `routes >= 5` AND `stops >= 40`**) with rich `route.visits` citing exact chapters/scenes across all volumes.
3. **Expand dated/located timeline events (+1 minimum, from 27 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
4. **Meet hard historical `p25` byte floor (+24,826 B minimum, from 29,081 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“The Expert System’s Brother”, “The Expert System’s Champion”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `expert-system` — Who belongs? (P2, `diagram:board`)

- **Directory:** `data/expert-system/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Bespoke Composed Visual Board (`diagram:board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `kebra-nagast`, `terrible-worlds-crypts`, `parallel-lives` (87,489 B), `iran-turan` (76,895 B)
- **Current Subtitle:** Aro and the Order at Orovo
- **Current Sheet Note:** In Aro the people who rush towards Handry after the accident soon shrink from him. At Orovo the outcasts have work, then a voice in negotiations. Follow the dotted plea from Tsuno to the gap between the speakers.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `55,977 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `spec` | `180` | `>= 50` | ok | PASS |
| `sources` | `8` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: goodreads.com/book/show/`

**Current Content Inventory:** primitives: 180, mark types (7): rule, text, shape, card, link, dot, key, sourced claims: 28.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | The Expert System’s Brother | 0 | 0 | 0 | 4 | **EMPTY — add journeys** |
| `book-02.json` | The Expert System’s Champion | 0 | 0 | 0 | 4 | **EMPTY — add journeys** |

**Visual Quality & Composition Standard for `expert-system` (`diagram:board`):**
- A composed visual picture on `1400×960` (`x: 22..1378`, `y: 22..938`, `>=40` from frame, `~330×160` clear for cartouche) expressing an author-built structure (nested voices, custody chain, ten-day pattern, spatial/conceptual diagram) that no map, timeline, or tree can hold.
- Hard floors: `spec >= 50` distinct meaningful primitives (`grid`, `band`, `rule`, `axis`, `card`, `dot`, `link`, `text`, `shape`, `key`) across `>= 2` mark types, sourced interactive claims (`id` + `note` + `locator` + `refs`), `sources >= 4`, AND hard byte floor `dirBytes >= 23,148 B` (median `29,005 B`).
- Strict board layout rules (`engine/board.js` + `atlas/render/diagram-15-board.js` enforce these mechanically): draw order MUST be `bands -> rules -> cards/dots -> links -> text`; declare a `grid` for row/column layouts; cards `>=104` wide for two-line titles (`<=22` chars, at most `12` words per card); rows `55–62` apart (`gap >= 8`); NEVER shrink type below `11` to force text to fit — cut words instead!
- Zero mechanical faults allowed: zero text overflowing cards, zero text truncated with `…`, zero overlapping cards/labels, zero links cutting through unrelated cards, zero marks under the title box, zero repeated IDs, zero notes without locators.
- Squint test: The underlying two-axis or structural pattern must read immediately before reading a single word; use colour for ONE deliberate distinction only; keep prose concrete and free of meta-jargon.

**Exact Remediation Actions for `expert-system`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/expert-system.json`.
2. **Protect hard `p25` byte floor**: currently `55,977 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/expert-system.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/expert-system.json` **COMPLETELY REPLACES** the work's object in `data/plates/tchaikovsky.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-expert-systems-brother` (`data/plates/tchaikovsky.json`)
- **Current metrics:** 11 events, 6 sources, 3 places, 0 routes, 6 links.
- **Current `focus`:** Handry and Sethr encounter the same substance under different conditions. The cost of Severance first shows up at the table, then at work, and finally in the bargains outcasts can make for food.
- **Current `limit`:** The accident and the Orovo work party have textual witnesses. The shipboard ending follows a community summary. Two reviews support the spelling Sharskin, which varies in that summary.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Expert_Systems_%28series%29`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-expert-systems-champion` (`data/plates/tchaikovsky.json`)
- **Current metrics:** 9 events, 5 sources, 3 places, 0 routes, 6 links.
- **Current `focus`:** An interruption at Orovo joins two histories of adaptation. The animals displacing people from Tsuno have suffered a displacement of their own.
- **Current `limit`:** The prologue and a transcribed appeal anchor the two threads. Later identifications follow a community synopsis. Macmillan dates the decade from family separation. The review also associates it with Handry’s priesthood.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/Expert_Systems_%28series%29`, `https://www.goodreads.com/book/show/53317508`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Wave-3 Deferred Work: `the-expert-systems-fall` — *The Expert System’s Fall* (`basis: "register"`)
- **Current plate state:** 4 events, 2 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/expert-system.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["the-expert-systems-fall"]` + `works["the-expert-systems-fall"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/tchaikovsky.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/expert-system patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py kebra-nagast --out .scratch/benchmarks/kebra-nagast
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/tchaikovsky.json`, `data/plates/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, and every existing file in `data/expert-system/`, `data/expert-system-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/expert-system/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/expert-system.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/expert-system.js
   git diff --stat
   /usr/bin/node tools/generators/expert-system.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/expert-system.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/expert-system.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: expert-system-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/expert-system-timeline/map.json --out .scratch/expert-system-timeline/full
/usr/bin/python3 tools/preview.py --spec data/expert-system-timeline/map.json --crop 0,0,700,480 --out .scratch/expert-system-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/expert-system-timeline/map.json --crop 700,0,700,480 --out .scratch/expert-system-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/expert-system-timeline/map.json --crop 0,480,700,480 --out .scratch/expert-system-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/expert-system-timeline/map.json --crop 700,480,700,480 --out .scratch/expert-system-timeline/se
/usr/bin/python3 tools/preview.py expert-system-timeline --reader --out .scratch/expert-system-timeline/reader
# Sheet: expert-system (diagram:board)
/usr/bin/python3 tools/preview.py --spec data/expert-system/map.json --out .scratch/expert-system/full
/usr/bin/python3 tools/preview.py --spec data/expert-system/map.json --crop 0,0,700,480 --out .scratch/expert-system/nw
/usr/bin/python3 tools/preview.py --spec data/expert-system/map.json --crop 700,0,700,480 --out .scratch/expert-system/ne
/usr/bin/python3 tools/preview.py --spec data/expert-system/map.json --crop 0,480,700,480 --out .scratch/expert-system/sw
/usr/bin/python3 tools/preview.py --spec data/expert-system/map.json --crop 700,480,700,480 --out .scratch/expert-system/se
/usr/bin/python3 tools/preview.py expert-system --reader --out .scratch/expert-system/reader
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
}' expert-system expert-system-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/expert-system/map.json
/usr/bin/node tools/check.js --spec data/expert-system-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/expert-system/map.json --json
/usr/bin/node tools/review.js --spec data/expert-system-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/expert-system.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/expert-system.js && git diff --stat

# 8. Validate patches/expert-system.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/expert-system.json","utf8"));
if(p.group!=="expert-system")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/expert-system.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/tchaikovsky.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `expert-system-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `expert-system` (`diagram:board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-expert-systems-brother`:** Complete replacement plate submitted in `patches/expert-system.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-expert-systems-champion`:** Complete replacement plate submitted in `patches/expert-system.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Wave-3 work `the-expert-systems-fall` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/expert-system.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/expert-system/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/expert-system.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/expert-system.json` (NEVER `tools/kit/write.js` or shared register files).
