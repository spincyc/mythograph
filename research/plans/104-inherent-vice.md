# Plan 104: Inherent Vice (`inherent-vice`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `104 / 146` |
| **Source Group** | `inherent-vice` (Inherent Vice) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `pynchon` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/pynchon.json`) |
| **Blocked Citations to Eradicate** | **29 file occurrence(s)** across 19 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/inherent-vice.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/pynchon.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/inherent-vice.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/inherent-vice/` | **P2 (thin)** | `geography.json` (2.7 KiB), `iv-01.json` (17.3 KiB), `land.json` (75.5 KiB), `map.json` (0.4 KiB), `passages.json` (15.7 KiB), `places.json` (9.9 KiB) | `124,364 B` |
| `data/inherent-vice-timeline/` | **P1 (thin)** | `geography.json` (42.1 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-inherent-vice.json` (8.7 KiB) | `52,691 B` |
| `data/inherent-vice-board/` | **P2 (thin)** | `geography.json` (37.9 KiB), `map.json` (0.9 KiB) | `39,699 B` |

- **Group Focused Test(s):** `tests/inherent-vice.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/inherent-vice.json` (write `{"group":"inherent-vice"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/pynchon.json`, `data/works/pynchon.json`, `docs/readings/pynchon.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/inherent-vice.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`inherent-vice`** (`land`): preserve sheet ID `inherent-vice`, book title(s) [“Inherent Vice”], and every valid existing ID (21 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`inherent-vice-timeline`** (`timeline:clock`): preserve sheet ID `inherent-vice-timeline`, book title(s) [“Inherent Vice”], and every valid existing ID (36 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`inherent-vice-board`** (`diagram:faction-board`): preserve sheet ID `inherent-vice-board`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `pynchon`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `inherent-vice` | Inherent Vice | Thomas Pynchon | California psychedelic noir | `direct` | `inherent-vice` / Inherent Vice | 47 / 47 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `inherent-vice` — *Inherent Vice*
- **`work.field` (clean):** `Another question` — Alan Yuhas in The Guardian · commentary on the novel’s closing convoy (<https://www.theguardian.com/film/2014/dec/12/what-inherent-vice-tells-us-about-modern-america>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **28 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-late-reports.json` | 22.5 KiB | JSON keys: title, targets[3], summary, confidence, scope, evidenceKey{4}, sources[14], citations[14], claims[10], letterIndex{4} |
| `research/chronology/order-late-reports.md` | 8.3 KiB | Letters, broadcasts and the dates of reports · Three controls on projection · Evidence by passage · Tests · Source key |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/urban-insets/inherent-vice.json` | 32.9 KiB | JSON keys: id, title, targets[3], baseline, summary, confidence, access, geo{5}, projection{3}, panels{7} |
| `research/companions-v3/urban-insets/inherent-vice.md` | 3.6 KiB | Inherent Vice / Finding Gordita in the fog · Reading the seven insets · Street checks that change the reading · Audit boundary |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |
| `research/improvements/geographic-audit.json` | 131.1 KiB | JSON keys: title, summary, targets[74], confidence, snapshot, scope{7}, totals{19}, method{9}, sources[15], citations[15] |
| `research/improvements/geographic-audit.md` | 15.8 KiB | Geographic audit of the 74 literary and screen maps · Coverage at a27137e · Twelve passage checks · 1. Move the Earling onto the lake · `geo-earling` · 2. Separate the nurse’s origin from Eumaeus’s departure · `geo-eumaeus` · 3. Separate the carvers’ privilege from the movement of the carvings · `geo-carvers` · 4. Untangle the duration assigned to Nestor · `geo-nestor` · 5. Keep Hugh’s farewell before Richard’s purchase · `geo-roses` |

**Additional linked research files (10, grouped by directory):**
- `research/improvements/`: `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Inherent%20Vice%20Thomas%20Pynchon` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 29 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Manhattan_Beach,_California` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/South_Bay_(Los_Angeles_County)` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Marina_del_Rey,_California` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Parker_Center` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Topanga,_California` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ojai,_California` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Las_Vegas_Strip` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/ARPANET` |
| Sheet `inherent-vice` | data/inherent-vice/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inherent_Vice` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inherent_Vice` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Manhattan_Beach,_California` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Parker_Center` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Marina_del_Rey,_California` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ojai,_California` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Las_Vegas_Strip` |
| Sheet `inherent-vice` | data/inherent-vice/iv-01.json (“Inherent Vice”) -> sources[15] | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/wmnplt` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inherent_Vice` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/1970_NBA_Finals` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kent_State_shootings` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/ARPANET` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Manhattan_Beach,_California` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Parker_Center` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/geography.json -> sources[30] | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/wmnplt` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/vol-01-inherent-vice.json (“Inherent Vice”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inherent_Vice` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/vol-01-inherent-vice.json (“Inherent Vice”) -> sources[23] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kent_State_shootings` |
| Sheet `inherent-vice-timeline` | data/inherent-vice-timeline/vol-01-inherent-vice.json (“Inherent Vice”) -> sources[25] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/1970_NBA_Finals` |
| Sheet `inherent-vice-board` | data/inherent-vice-board/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Inherent_Vice` |
| Sheet `inherent-vice-board` | data/inherent-vice-board/geography.json -> sources[9] | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/wmnplt` |
| Plate `inherent-vice` | data/plates/pynchon.json -> inherent-vice.sources[0] (1-based #1; cited by no event row) | `supersummary.com` | `https://www.supersummary.com/inherent-vice/summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/inherent-vice.json`, create `.scratch/inherent-vice/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~62 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `inherent-vice` | `land` (survey) | `orig` | **P2 (thin)** | `124,364 B` | `74,602 B` | `135,825 B` | `1.000` | 10 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com |
| `inherent-vice-timeline` | `timeline:clock` | `orig` | **P1 (thin)** | `52,691 B` | `53,907 B` | `68,539 B` | `1.000` | 7 | 3 deficit(s): dirBytes: 52691 < historical p25 53907; weak_citation: en.wikipedia.org; … |
| `inherent-vice-board` | `diagram:faction-board` | `orig` | **P2 (thin)** | `39,699 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `inherent-vice-timeline` — Inherent Vice · Timeline (P1, `timeline:clock`)

- **Directory:** `data/inherent-vice-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** The novel gives clues to the spring 1970 calendar. The dates below follow one reconstruction from broadcasts, holidays and chapter breaks. The gap while Doc’s car is in the shop and an extra day near the finals make exact dates uncertain.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `52,691 B` | **`53,907 B`** (p50: `68,539 B`) | **+1,216 B needed** | **FAIL** |
| `events` | `36` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `6` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `116` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `32` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 52691 < historical p25 53907`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`

**Current Content Inventory:** events: 36, tracks: 5, links: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-inherent-vice.json` | Inherent Vice | 9 | 116 | 0 | 26 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `inherent-vice-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Inherent_Vice, 1 https://inherent-vice.pynchonwiki.com/wiki/index.php?title= ; 1 entry in the sources of “Inherent Vice”: 0 https://en.wikipedia.org/wiki/Inherent_Vice

**Visual Quality & Composition Standard for `inherent-vice-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `inherent-vice-timeline`:**
1. **Eradicate all 10 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/inherent-vice.json`.
2. **Meet hard historical `p25` byte floor (+1,216 B minimum, from 52,691 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Inherent Vice”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `inherent-vice` — Gordita Beach & Los Angeles (1970) (P2, `land`, survey)

- **Directory:** `data/inherent-vice/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Doc Sportello’s investigation runs from March 24 to May 8, 1970. The roads follow the Los Angeles Basin and South Bay at about 25.2 map units per mile. The coast is compressed east to west near Malibu. Topanga Creek drops from the Santa Monica Mountains to the coast highway. Doc’s house and office, the Boards, Chick Pl…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `124,364 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `26` | `>= 8` | ok | PASS |
| `stops` | `155` | `>= 60` | ok | PASS |
| `passages` | `94` | `>= 30` | ok | PASS |
| `sources` | `14` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`

**Current Content Inventory:** places/settlements: 21 (12 major) · estimates: 11 · regions: 9 · titles: 15 · details: 17 · rivers: 1, hills: 3, ridges: 2.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `iv-01.json` | Inherent Vice | 26 | 155 | 0 | 18 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `inherent-vice` (7 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 1 place: “LAX”
- **LOOK: Long note** (`3`): the note of “Larry “Doc” Sportello” in “Inherent Vice” is 48 words ; the note of “Christian “Bigfoot” Bjornsen” in “Inherent Vice” is 56 words ; the note of “Fritz Drybeam” in “Inherent Vice” is 54 words
- **LOOK: Jargon** (`2`): “apparatus” in 1 place: the note of “LAPD & FBI Vigilant California” in “Inherent Vice” ; “interlocking” in 1 place: the note of “LAPD & FBI Vigilant California” in “Inherent Vice”
- **LOOK: Straight quotes** (`1`): 2 texts: “Zucky's Delicatessen (Santa Monica)”, “Tail o' the Pup (Beverly Hills)”

**Visual Quality & Composition Standard for `inherent-vice` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `inherent-vice`:**
1. **Eradicate all 16 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/inherent-vice.json`.
2. **Protect hard `p25` byte floor**: currently `124,364 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Inherent Vice”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `inherent-vice-board` — Inherent Vice · Golden Fang Evidence Board (P2, `diagram:faction-board`)

- **Directory:** `data/inherent-vice-board/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:faction-board`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `monte-cristo-board` (49,764 B), `sun-eater-board` (33,270 B)
- **Current Subtitle:** The Golden Fang and Doc’s Southern California investigation
- **Current Sheet Note:** Doc’s investigation connects a schooner, the drug trade, dentists, a clinic and federal agents. The board distinguishes his suspicions about their relationship from the events he witnesses and the accounts he hears from Shasta and Riggs.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `39,699 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `39,699 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `10` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:faction-board` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `edgeTypes` | Support | `4` | `>= 1` | PASS | Typed relationship taxonomy (alliance, betrayal, custody, patronage, rivalry) (minimum 1). |
| `hub.facets` | Support | `5` | `>= 1` | PASS | Central focal facets of the polymorphic hub or contested institution (minimum 1). |
| `zones` | Support | `4` | `>= 1` | PASS | Spatial arenas/territories grouping factions on the evidence board (minimum 1). |
| `edges` | **Core** | `27` | `>= 4` | PASS | CORE (>=4): Verified directional/typed edges linking factions or actors with chapter locators. |
| `ledgers` | Support | `3` | `>= 1` | PASS | Side evidence panels listing disputed claims, transfers, or faction states (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 5/5.

**Current `tools/review.js` Findings on `inherent-vice-board` (9 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “The Golden Fang and Doc’s Southern California investigation” is 8 words ; “The Golden Fang and Doc’s Southern California investigation” is 8 words ; “Doc agrees to return the cargo for Coy’s freedom” is 9 words
- **LOOK: Jargon** (`6`): “apparatus” in 2 places: the note of “CIA · FBI · LAPD Nexus”, the note of “Vigilant California” ; “archival” in 2 places: the kicker of “Inherent Vice · Golden Fang Evidence Board”, the eyebrow of “INHERENT VICE” ; “ledger” in 4 places: the numeral of “THE 20-KILO HEROIN TRADE (COY’S FREEDOM)”, the numeral of “CHANNEL VIEW ESTATES & WOLFMANN’S DISAPPEAR *(+3 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `inherent-vice-board` (`diagram:faction-board`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `inherent-vice-board`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/inherent-vice.json`.
2. **Protect hard `p25` byte floor**: currently `39,699 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (9 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/inherent-vice.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/inherent-vice.json` **COMPLETELY REPLACES** the work's object in `data/plates/pynchon.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `inherent-vice` (`data/plates/pynchon.json`)
- **Current metrics:** 47 events, 80 sources, 39 places, 0 routes, 19 links.
- **Current `focus`:** The same name can designate a schooner, an office building or a business arrangement. Following what actually passes from hand to hand gives Doc a way to distinguish a disappearance from an exchange.
- **Current `limit`:** The opening excerpt, chapter summaries and page annotations trace the novel’s casework. Gordita Beach is fictional. The radii around GeoNames landmarks indicate the scale of each comparison, without reconstructing 1970 boundaries or proving a visit. The last exit remains uncertain.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/inherent-vice/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/inherent-vice patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/pynchon.json`, `data/plates/pynchon.json`, `docs/readings/pynchon.md`, and every existing file in `data/inherent-vice/`, `data/inherent-vice-timeline/`, `data/inherent-vice-board/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/inherent-vice/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/inherent-vice-timeline/`, `data/inherent-vice/`, `data/inherent-vice-board/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/inherent-vice.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/inherent-vice.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: inherent-vice-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-timeline/map.json --out .scratch/inherent-vice-timeline/full
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-timeline/map.json --crop 0,0,700,480 --out .scratch/inherent-vice-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-timeline/map.json --crop 700,0,700,480 --out .scratch/inherent-vice-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-timeline/map.json --crop 0,480,700,480 --out .scratch/inherent-vice-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-timeline/map.json --crop 700,480,700,480 --out .scratch/inherent-vice-timeline/se
/usr/bin/python3 tools/preview.py inherent-vice-timeline --reader --out .scratch/inherent-vice-timeline/reader
# Sheet: inherent-vice (land)
/usr/bin/python3 tools/preview.py --spec data/inherent-vice/map.json --out .scratch/inherent-vice/full
/usr/bin/python3 tools/preview.py --spec data/inherent-vice/map.json --crop 0,0,700,480 --out .scratch/inherent-vice/nw
/usr/bin/python3 tools/preview.py --spec data/inherent-vice/map.json --crop 700,0,700,480 --out .scratch/inherent-vice/ne
/usr/bin/python3 tools/preview.py --spec data/inherent-vice/map.json --crop 0,480,700,480 --out .scratch/inherent-vice/sw
/usr/bin/python3 tools/preview.py --spec data/inherent-vice/map.json --crop 700,480,700,480 --out .scratch/inherent-vice/se
/usr/bin/python3 tools/preview.py inherent-vice --reader --out .scratch/inherent-vice/reader
# Sheet: inherent-vice-board (diagram:faction-board)
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-board/map.json --out .scratch/inherent-vice-board/full
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-board/map.json --crop 0,0,700,480 --out .scratch/inherent-vice-board/nw
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-board/map.json --crop 700,0,700,480 --out .scratch/inherent-vice-board/ne
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-board/map.json --crop 0,480,700,480 --out .scratch/inherent-vice-board/sw
/usr/bin/python3 tools/preview.py --spec data/inherent-vice-board/map.json --crop 700,480,700,480 --out .scratch/inherent-vice-board/se
/usr/bin/python3 tools/preview.py inherent-vice-board --reader --out .scratch/inherent-vice-board/reader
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
}' inherent-vice inherent-vice-timeline inherent-vice-board

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/inherent-vice/map.json
/usr/bin/node tools/check.js --spec data/inherent-vice-timeline/map.json
/usr/bin/node tools/check.js --spec data/inherent-vice-board/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/inherent-vice/map.json --json
/usr/bin/node tools/review.js --spec data/inherent-vice-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/inherent-vice-board/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/inherent-vice.test.js

# 8. Validate patches/inherent-vice.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/inherent-vice.json","utf8"));
if(p.group!=="inherent-vice")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/inherent-vice.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/pynchon.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `inherent-vice-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `inherent-vice` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `inherent-vice-board` (`diagram:faction-board`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `inherent-vice`:** Complete replacement plate submitted in `patches/inherent-vice.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/inherent-vice/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/inherent-vice.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/inherent-vice.json` (NEVER `tools/kit/write.js` or shared register files).
