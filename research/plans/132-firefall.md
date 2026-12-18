# Plan 132: Firefall (`firefall`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `132 / 146` |
| **Source Group** | `firefall` (Firefall) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **2** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **28 file occurrence(s)** across 18 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/firefall.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/firefall.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/firefall/` | **P2 (thin)** | `ff-01.json` (9.6 KiB), `ff-02.json` (9.9 KiB), `geography.json` (7.9 KiB), `map.json` (0.4 KiB), `passages.json` (6.8 KiB), `places.json` (9.0 KiB) | `44,714 B` |
| `data/firefall-timeline/` | **P2 (thin)** | `geography.json` (54.2 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-blindsight.json` (3.0 KiB), `vol-02-echopraxia.json` (3.0 KiB) | `62,316 B` |
| `data/firefall-phase/` | **P2 (thin)** | `geography.json` (34.9 KiB), `map.json` (0.6 KiB) | `36,310 B` |

- **Group Focused Test(s):** `tests/firefall.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/firefall.json` (write `{"group":"firefall"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/firefall.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`firefall`** (`stars`): preserve sheet ID `firefall`, book title(s) [“Blindsight”, “Echopraxia”], and every valid existing ID (20 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`firefall-timeline`** (`timeline:braid`): preserve sheet ID `firefall-timeline`, book title(s) [“Blindsight”, “Echopraxia”], and every valid existing ID (36 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`firefall-phase`** (`diagram:phase-space`): preserve sheet ID `firefall-phase`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **2 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `blindsight` | Blindsight | Peter Watts | Firefall | `direct` | `firefall` / Blindsight | 10 / 10 | clean |
| 2 | `echopraxia` | Echopraxia | Peter Watts | Firefall | `direct` | `firefall-timeline` / Echopraxia | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `blindsight` — *Blindsight*
- **`work.field` (clean):** `Development and transformation` — Peter Watts, Blindsight · Feedbooks PDF, pp. 129–130, Siri and James at the pens (<https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Blindsight.pdf#page=129>)

#### `echopraxia` — *Echopraxia*
- **`work.field` (clean):** `Encounters and relationships` — Alyx Dellamonica · Reactor review · desert fieldwork before the siege (<https://reactormag.com/book-review-echopraxia-peter-watts/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **32 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/dual-delay.json` | 17.0 KiB | JSON keys: title, targets[3], summary, confidence, scope, conventions{4}, sources[10], citations[10], analyses[2] |
| `research/chronology/dual-delay.md` | 10.3 KiB | How old is the news, how old is the traveler? · Firefall · Hyperion Cantos · Editions and witnesses |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-witnesses.json` | 39.3 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[4], citations[4], plates[4] |
| `research/diagrams/plates-witnesses.md` | 5.1 KiB | Recognition, interpretation and testimony · Odyssey · Four ways to recognise a returning man · Mrs Dalloway · The crowd reads two signs · Hyperion · Seven selected, one suspected · Blindsight · Rules, meaning and the observer |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |
| `research/improvements/geographic-audit.json` | 131.1 KiB | JSON keys: title, summary, targets[74], confidence, snapshot, scope{7}, totals{19}, method{9}, sources[15], citations[15] |
| `research/improvements/geographic-audit.md` | 15.8 KiB | Geographic audit of the 74 literary and screen maps · Coverage at a27137e · Twelve passage checks · 1. Move the Earling onto the lake · `geo-earling` · 2. Separate the nurse’s origin from Eumaeus’s departure · `geo-eumaeus` · 3. Separate the carvers’ privilege from the movement of the carvings · `geo-carvers` · 4. Untangle the duration assigned to Nestor · `geo-nestor` · 5. Keep Hugh’s farewell before Richard’s purchase · `geo-roses` |

**Additional linked research files (14, grouped by directory):**
- `research/improvements/`: `selection.json`, `selection.md`
- `research/studies-v2/`: `winds.json`, `winds.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Blindsight%20Peter%20Watts` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 28 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `firefall` | data/firefall/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blindsight_(Watts_novel)` |
| Sheet `firefall` | data/firefall/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Echopraxia_(novel)` |
| Sheet `firefall` | data/firefall/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `firefall` | data/firefall/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Oort_cloud` |
| Sheet `firefall` | data/firefall/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kuiper_belt` |
| Sheet `firefall` | data/firefall/ff-01.json (“Blindsight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blindsight_(Watts_novel)` |
| Sheet `firefall` | data/firefall/ff-01.json (“Blindsight”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `firefall` | data/firefall/ff-01.json (“Blindsight”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Oort_cloud` |
| Sheet `firefall` | data/firefall/ff-02.json (“Echopraxia”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Echopraxia_(novel)` |
| Sheet `firefall` | data/firefall/ff-02.json (“Echopraxia”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blindsight_(Watts_novel)` |
| Sheet `firefall` | data/firefall/ff-02.json (“Echopraxia”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `firefall` | data/firefall/ff-02.json (“Echopraxia”) -> sources[6] | `supersummary.com` | `https://www.supersummary.com/echopraxia/summary/` |
| Sheet `firefall` | data/firefall/ff-02.json (“Echopraxia”) -> sources[7] | `reddit.com` | `https://www.reddit.com/r/printSF/comments/btuea9/understanding_echopraxia_spoilers/` |
| Sheet `firefall-timeline` | data/firefall-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blindsight_(Watts_novel)` |
| Sheet `firefall-timeline` | data/firefall-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Echopraxia_(novel)` |
| Sheet `firefall-timeline` | data/firefall-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `firefall-timeline` | data/firefall-timeline/geography.json -> sources[8] | `supersummary.com` | `https://www.supersummary.com/echopraxia/summary/` |
| Sheet `firefall-timeline` | data/firefall-timeline/geography.json -> sources[10] | `reddit.com` | `https://www.reddit.com/r/printSF/comments/btuea9/understanding_echopraxia_spoilers/` |
| Sheet `firefall-timeline` | data/firefall-timeline/vol-01-blindsight.json (“Blindsight”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blindsight_(Watts_novel)` |
| Sheet `firefall-timeline` | data/firefall-timeline/vol-02-echopraxia.json (“Echopraxia”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/echopraxia/summary/` |
| Sheet `firefall-phase` | data/firefall-phase/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Blindsight_(Watts_novel)` |
| Sheet `firefall-phase` | data/firefall-phase/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Echopraxia_(novel)` |
| Sheet `firefall-phase` | data/firefall-phase/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Peter_Watts_(author)` |
| Sheet `firefall-phase` | data/firefall-phase/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chinese_room` |
| Sheet `firefall-phase` | data/firefall-phase/geography.json -> sources[7] | `supersummary.com` | `https://www.supersummary.com/echopraxia/summary/` |
| Sheet `firefall-phase` | data/firefall-phase/geography.json -> sources[8] | `reddit.com` | `https://www.reddit.com/r/printSF/comments/btuea9/understanding_echopraxia_spoilers/` |
| Plate `echopraxia` | data/plates/memory.json -> echopraxia.sources[1] (1-based #2; cited by #3 (Icarus: A changed image), #4 (Hull survey: A suit found)) | `supersummary.com` | `https://www.supersummary.com/echopraxia/summary/` |
| Plate `echopraxia` | data/plates/memory.json -> echopraxia.sources[2] (1-based #3; cited by #5 (Hull survey: A rival identification), #9 (After the confrontation: Moore’s role)) | `reddit.com` | `https://www.reddit.com/r/printSF/comments/btuea9/understanding_echopraxia_spoilers/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/firefall.json`, create `.scratch/firefall/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~52 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `firefall` | `stars` | `orig` | **P2 (thin)** | `44,714 B` | `42,365 B` | `62,881 B` | `1.000` | 7 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `firefall-timeline` | `timeline:braid` | `orig` | **P2 (thin)** | `62,316 B` | `53,907 B` | `68,539 B` | `1.000` | 5 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `firefall-phase` | `diagram:phase-space` | `orig` | **P2 (thin)** | `36,310 B` | `23,148 B` | `29,005 B` | `1.000` | 6 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `firefall` — Sol to the Oort Cloud · Firefall Trajectory (P2, `stars`)

- **Directory:** `data/firefall/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Interstellar / Planetary Star Chart (`stars`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-imperium`, `sun-eater`, `locked-tomb`, `seveneves` (71,410 B)
- **Current Sheet Note:** Logarithmic heliocentric orbital chart spanning Peter Watts’s Firefall duology (Blindsight and Echopraxia, 2082 to c. 2096 CE and later). Concentric orbits compress five orders of astronomical magnitude—from the sun-skimming Icarus Antimatter Array and Earth–Luna–Heaven sphere through the Main Asteroid Belt and Kuiper …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `44,714 B` | **`42,365 B`** (p50: `62,881 B`) | meets p25 | PASS |
| `routes` | `30` | `>= 10` | ok | PASS |
| `stops` | `176` | `>= 45` | ok | PASS |
| `passages` | `43` | `>= 15` | ok | PASS |
| `sources` | `8` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 20 (12 major) · estimates: 9 · regions: 8 · titles: 7 · details: 16.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `ff-01.json` | Blindsight | 15 | 86 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `ff-02.json` | Echopraxia | 15 | 90 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `firefall` (4 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 5 places: “Sol”, “Mercury”, “Mars”, “Jupiter”, “Uranus”
- **LOOK: Long caption** (`1`): “Logarithmic heliocentric schematic · 0.05 AU to 0.5 ly (O…” is 10 words
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Jukka Sarasti” in “Blindsight”, the time of “Daniel Brüks” in “Echopraxia”
- **LOOK: Straight quotes** (`1`): 3 texts: “Dr. Sarasti's Cold Berth”, “Siri's Jargonaut Lifeboat”, “Siri Keeton's Return Corridor”

**Visual Quality & Composition Standard for `firefall` (`stars`):**
- Space has no natural up or down — compose the `1400×960` canvas around a single unmistakable structural idea (imperial centre vs frontier, jump-gate topology, orbital well, or chronological voyage sequence).
- Hard floors: `routes >= 10`, `stops >= 45`, `passages >= 15`, `sources >= 6`, AND hard byte floor `dirBytes >= 42,365 B` (median `62,881 B`).
- Visual hierarchy: `3–8` `major: true` worlds/systems sized by narrative gravity; up to ~10 distinctive drawn celestial bodies (ice, ocean, ringed, ruined, orbital station) where text characterizes them; quiet starfield ground; explicit inset panels for multi-planet systems or ships where needed. State plainly in `geography.note` whether plotted distances are schematic or calibrated.
- Journeys: Trace distinct ships, characters, and fleets across ALL volumes with curved `passages` along transit lanes/jump routes (no chaotic hairball tangle). Populate `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Arbitrary spirals of identical dots, invented filler star names, tangled crossings, or single-volume bias.

**Exact Remediation Actions for `firefall`:**
1. **Eradicate all 13 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/firefall.json`.
2. **Protect hard `p25` byte floor**: currently `44,714 B >= 42,365 B`. Keep top-level JSON bytes strictly `>= 42,365 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“Blindsight”, “Echopraxia”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Place no journey visits, Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `firefall-phase` — Firefall · Intelligence × Consciousness Phase Space (P2, `diagram:phase-space`)

- **Directory:** `data/firefall-phase/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:phase-space`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Peter Watts (Blindsight, 2006 · Echopraxia, 2014) — Intelligence × Consciousness Phase Space, Covert Puppetry & Oort Light-Lag
- **Current Sheet Note:** Does Rorschach understand its own replies? In Blindsight, Szpindel poses the Chinese Room problem and Siri turns it on himself. Later, the Captain types with Sarasti’s hands. How much of Sarasti’s earlier command was his own? In Echopraxia, Valerie steers the Bicamerals and Brüks toward Icarus. Brüks carries Portia bac…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `36,310 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `36,310 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `12` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:phase-space` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `xAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated horizontal axis bands grounded in explicit textual dimensions (minimum 1). |
| `yAxis.bands` | Support | `4` | `>= 1` | PASS | Calibrated vertical axis bands grounded in explicit textual dimensions (minimum 1). |
| `quadrants` | Support | `3` | `>= 1` | PASS | Named phase-space regions emerging from the intersection of X and Y axes (minimum 1). |
| `contours` | Support | `3` | `>= 1` | PASS | Boundary curves or equilibrium regimes drawn across the phase space (minimum 1). |
| `frontiers` | Support | `1` | `>= 1` | PASS | Threshold lines marking irreversible narrative or physical state transitions (minimum 1). |
| `entities` | **Core** | `13` | `>= 4` | PASS | CORE (>=4): Verified actors, secrets, objects, or states placed within their epistemic containers or phase-space coordinates. |
| `vectors` | **Core** | `5` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `legend` | Support | `6` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |
| `strip.milestones` | Support | `5` | `>= 1` | PASS | Synchronized bottom milestone strip anchoring phase transitions to chapter locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** top-level spec keys: 16, populated layers: 9/9.

**Current `tools/review.js` Findings on `firefall-phase` (8 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`4`): “Peter Watts (Blindsight, 2006 · Echopraxia, 2014) — Intel…” is 14 words ; “B · ECHOPRAXIA (OREGON TO ICARUS TO EARTH, FROM c. 2096)” is 10 words ; “III · SOL TO OORT CLOUD LIGHT-LAG & RELATIVISTIC TELEMETR…” is 9 words *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`4`): “analytical” in 1 place: the kicker of “Firefall · Intelligence × Consciousness Phase Space” ; “regime” in 5 places: the kicker of “EVOLUTIONARY DEAD-END”, the group of “Baseline Ego Zone”, the group of “Minimal Sentience” and 2 more ; “substrate” in 1 place: the subtitle of “MINIMAL SENTIENCE” *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `firefall-phase` (`diagram:phase-space`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `firefall-phase`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/firefall.json`.
2. **Protect hard `p25` byte floor**: currently `36,310 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (8 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `firefall-timeline` — Firefall · Timeline (P2, `timeline:braid`)

- **Directory:** `data/firefall-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** The braid follows encounters, remembered events and received signals. Jim Moore stays behind when his son Siri leaves on Theseus. The changed Earth of Siri’s fears and the walker in the Echopraxia postscript leave the future open.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `62,316 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `36` | `>= 28` | ok | PASS |
| `strands` | `7` | `>= 3` | ok | PASS |
| `links` | `15` | `>= 4` | ok | PASS |
| `routes / stops` | `10` routes / `93` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `14` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 36, strands: 7, links: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-blindsight.json` | Blindsight | 5 | 45 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-02-echopraxia.json` | Echopraxia | 5 | 48 | 0 | 2 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `firefall-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Blindsight_(Watts_novel), 1 https://en.wikipedia.org/wiki/Echopraxia_(novel) ; 2 entries in the sources of “Blindsight”: 0 https://en.wikipedia.org/wiki/Blindsight_(Watts_novel), 2 https://isciencemag.co.uk/wp-content/u

**Visual Quality & Composition Standard for `firefall-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `firefall-timeline`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/firefall.json`.
2. **Protect hard `p25` byte floor**: currently `62,316 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“Blindsight”, “Echopraxia”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/firefall.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/firefall.json` **COMPLETELY REPLACES** the work's object in `data/plates/memory.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `echopraxia` (`data/plates/memory.json`)
- **Current metrics:** 10 events, 7 sources, 5 places, 0 routes, 5 links.
- **Current `focus`:** An occupied suit on the hull lacks an agreed wearer. Sengupta’s location is firmer, since Brüks places her beside a cooling shuttle in the Pacific wind.
- **Current `limit`:** The guide and a reader reconstruction disagree about the suit. Preview passages anchor the landing and later confrontation. They leave the authorship of a scar unresolved.
- **Blocked URLs to eradicate (2):** `https://www.reddit.com/r/printSF/comments/btuea9/understanding_echopraxia_spoilers/`, `https://www.supersummary.com/echopraxia/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/firefall patches
git status --short
/usr/bin/python3 tools/preview.py sun-eater --out .scratch/benchmarks/sun-eater
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/firefall/`, `data/firefall-timeline/`, `data/firefall-phase/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/firefall/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/firefall/`, `data/firefall-phase/`, `data/firefall-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/firefall.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/firefall.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: firefall (stars)
/usr/bin/python3 tools/preview.py --spec data/firefall/map.json --out .scratch/firefall/full
/usr/bin/python3 tools/preview.py --spec data/firefall/map.json --crop 0,0,700,480 --out .scratch/firefall/nw
/usr/bin/python3 tools/preview.py --spec data/firefall/map.json --crop 700,0,700,480 --out .scratch/firefall/ne
/usr/bin/python3 tools/preview.py --spec data/firefall/map.json --crop 0,480,700,480 --out .scratch/firefall/sw
/usr/bin/python3 tools/preview.py --spec data/firefall/map.json --crop 700,480,700,480 --out .scratch/firefall/se
/usr/bin/python3 tools/preview.py firefall --reader --out .scratch/firefall/reader
# Sheet: firefall-phase (diagram:phase-space)
/usr/bin/python3 tools/preview.py --spec data/firefall-phase/map.json --out .scratch/firefall-phase/full
/usr/bin/python3 tools/preview.py --spec data/firefall-phase/map.json --crop 0,0,700,480 --out .scratch/firefall-phase/nw
/usr/bin/python3 tools/preview.py --spec data/firefall-phase/map.json --crop 700,0,700,480 --out .scratch/firefall-phase/ne
/usr/bin/python3 tools/preview.py --spec data/firefall-phase/map.json --crop 0,480,700,480 --out .scratch/firefall-phase/sw
/usr/bin/python3 tools/preview.py --spec data/firefall-phase/map.json --crop 700,480,700,480 --out .scratch/firefall-phase/se
/usr/bin/python3 tools/preview.py firefall-phase --reader --out .scratch/firefall-phase/reader
# Sheet: firefall-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/firefall-timeline/map.json --out .scratch/firefall-timeline/full
/usr/bin/python3 tools/preview.py --spec data/firefall-timeline/map.json --crop 0,0,700,480 --out .scratch/firefall-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/firefall-timeline/map.json --crop 700,0,700,480 --out .scratch/firefall-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/firefall-timeline/map.json --crop 0,480,700,480 --out .scratch/firefall-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/firefall-timeline/map.json --crop 700,480,700,480 --out .scratch/firefall-timeline/se
/usr/bin/python3 tools/preview.py firefall-timeline --reader --out .scratch/firefall-timeline/reader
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
}' firefall firefall-timeline firefall-phase

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/firefall/map.json
/usr/bin/node tools/check.js --spec data/firefall-timeline/map.json
/usr/bin/node tools/check.js --spec data/firefall-phase/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/firefall/map.json --json
/usr/bin/node tools/review.js --spec data/firefall-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/firefall-phase/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/firefall.test.js

# 8. Validate patches/firefall.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/firefall.json","utf8"));
if(p.group!=="firefall")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/firefall.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `firefall` (`stars`):** `dirBytes >= 42,365 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `firefall-phase` (`diagram:phase-space`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `firefall-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `echopraxia`:** Complete replacement plate submitted in `patches/firefall.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/firefall/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/firefall.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/firefall.json` (NEVER `tools/kit/write.js` or shared register files).
