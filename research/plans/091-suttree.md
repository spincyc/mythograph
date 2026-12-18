# Plan 091: Suttree (`suttree`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `091 / 146` |
| **Source Group** | `suttree` (Suttree) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.950`) |
| **Subject / Category** | `border` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/border.json`) |
| **Blocked Citations to Eradicate** | **31 file occurrence(s)** across 19 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/border.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/suttree.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/suttree/` | **P2 (thin)** | `geography.json` (2.3 KiB), `land.json` (73.1 KiB), `map.json` (0.4 KiB), `passages.json` (18.2 KiB), `places.json` (11.7 KiB), `suttree-01.json` (19.7 KiB) | `128,506 B` |
| `data/suttree-timeline/` | **P1 (thin)** | `geography.json` (39.9 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB), `vol-01-suttree.json` (5.4 KiB) | `47,252 B` |
| `data/suttree-concordance/` | **P2 (thin)** | `geography.json` (24.3 KiB), `map.json` (0.5 KiB) | `25,313 B` |

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/suttree.json` (write `{"group":"suttree"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/border.json`, `data/works/border.json`, `docs/readings/border.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/suttree.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`suttree`** (`land`): preserve sheet ID `suttree`, book title(s) [“Suttree”], and every valid existing ID (27 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`suttree-timeline`** (`timeline:chronicle`): preserve sheet ID `suttree-timeline`, book title(s) [“Suttree”], and every valid existing ID (38 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`suttree-concordance`** (`diagram:concordance`): preserve sheet ID `suttree-concordance`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `border`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `suttree` | Suttree | Cormac McCarthy | Southern American river fiction | `direct` | `suttree` / Suttree | 31 / 31 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `suttree` — *Suttree*
- **`work.field` (clean):** `Encounters and relationships` — Louise Jillett · Western Sydney University doctoral thesis, chapter 3, notes 464–465 (<https://researchers-admin.westernsydney.edu.au/ws/portalfiles/portal/94889345/uws_51674.pdf#page=125>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **34 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/clock-america.json` | 24.0 KiB | JSON keys: title, targets[6], confidence, summary, works[6], scope, wave, track, citations[13], sources[13] |
| `research/chronology/clock-america.md` | 3.3 KiB | Six American narratives / When an interval has two endpoints · Local constraints for six existing timelines · Verification cases |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/companions-v3/urban-insets/suttree.json` | 32.4 KiB | JSON keys: id, title, targets[3], baseline, summary, confidence, sources{13}, panel{9}, calibration{2}, method |
| `research/companions-v3/urban-insets/suttree.md` | 4.7 KiB | Suttree / The streets under the expressway · What the street sheets establish · Read the city in layers · Verification limits |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-public-records.json` | 63.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[5], citations[5], plates[5], coverage{7} |
| `research/diagrams-v2/plates-public-records.md` | 15.7 KiB | McCarthy and Pynchon · From a trace to a public account · Border Trilogy · The first winter’s tracks · Suttree · How John finds the houseboat · Outer Dark · A visitor within earshot · Mason & Dixon · Who controls the guest’s history? · Vineland · A public act finds its venue · Coverage of the 53 timelines · Testing the projection |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Suttree%20Cormac%20McCarthy` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 31 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `suttree` | data/suttree/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Suttree` |
| Sheet `suttree` | data/suttree/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Knoxville,_Tennessee` |
| Sheet `suttree` | data/suttree/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Market_Square_(Knoxville)` |
| Sheet `suttree` | data/suttree/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gay_Street_Bridge` |
| Sheet `suttree` | data/suttree/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Henley_Street_Bridge` |
| Sheet `suttree` | data/suttree/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Old_Gray_Cemetery` |
| Sheet `suttree` | data/suttree/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fort_Sanders_(Knoxville)` |
| Sheet `suttree` | data/suttree/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Southern_Railway_Station_(Knoxville,_Tennessee)` |
| Sheet `suttree` | data/suttree/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tennessee_River` |
| Sheet `suttree` | data/suttree/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/French_Broad_River` |
| Sheet `suttree` | data/suttree/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gatlinburg,_Tennessee` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Suttree` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cormac_McCarthy` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Knoxville,_Tennessee` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Market_Square_(Knoxville)` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gay_Street_Bridge` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Henley_Street_Bridge` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Old_Gray_Cemetery` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Fort_Sanders_(Knoxville)` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Southern_Railway_Station_(Knoxville,_Tennessee)` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tennessee_River` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/French_Broad_River` |
| Sheet `suttree` | data/suttree/suttree-01.json (“Suttree”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gatlinburg,_Tennessee` |
| Sheet `suttree-timeline` | data/suttree-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Suttree` |
| Sheet `suttree-timeline` | data/suttree-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Knoxville,_Tennessee` |
| Sheet `suttree-timeline` | data/suttree-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gay_Street_Bridge` |
| Sheet `suttree-timeline` | data/suttree-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Market_Square_(Knoxville)` |
| Sheet `suttree-timeline` | data/suttree-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tennessee_River` |
| Sheet `suttree-timeline` | data/suttree-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/French_Broad_River` |
| Sheet `suttree-timeline` | data/suttree-timeline/vol-01-suttree.json (“Suttree”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Suttree` |
| Sheet `suttree-concordance` | data/suttree-concordance/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Suttree` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/suttree.json`, create `.scratch/suttree/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~58 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `suttree` | `land` (survey) | `orig` | **P2 (thin)** | `128,506 B` | `74,602 B` | `135,825 B` | `1.000` | 12 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `suttree-timeline` | `timeline:chronicle` | `orig` | **P1 (thin)** | `47,252 B` | `53,907 B` | `68,539 B` | `0.950` | 6 | 3 deficit(s): links: 3 < 4; dirBytes: 47252 < historical p25 53907; … |
| `suttree-concordance` | `diagram:concordance` | `orig` | **P2 (thin)** | `25,313 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `suttree-timeline` — Suttree · Timeline (P1, `timeline:chronicle`)

- **Directory:** `data/suttree-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.950` | **Size Band:** `belowP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** A cold spell follows the child’s burial. Another winter passes during the relationship with Joyce. The last illness comes in spring.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `47,252 B` | **`53,907 B`** (p50: `68,539 B`) | **+6,655 B needed** | **FAIL** |
| `events` | `38` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `3` | `>= 4` | **+1 needed** | **FAIL** |
| `routes / stops` | `8` routes / `97` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `13` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `6` | `0` | **remove 6 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `links: 3 < 4`
- `dirBytes: 47252 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 38, tracks: 5, links: 3.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-suttree.json` | Suttree | 8 | 97 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `suttree-timeline` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 8 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Suttree, 1 https://en.wikipedia.org/wiki/Knoxville,_Tennessee, 2 https://kno ; 1 entry in the sources of “Suttree”: 0 https://en.wikipedia.org/wiki/Suttree
- **LOOK: Jargon** (`1`): “witness” in 2 places: the note of “Demolition”, the note of “The Unknown Body”

**Visual Quality & Composition Standard for `suttree-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `suttree-timeline`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/suttree.json`.
2. **Add causal/synchronous/flashback timeline links (+1 minimum, from 3 to >=4)**: link genuinely connected events across tracks/eras with clear, non-cluttered arcs.
3. **Meet hard historical `p25` byte floor (+6,655 B minimum, from 47,252 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Suttree”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `suttree` — Knoxville · The Tennessee River (1951–1955) (P2, `land`, survey)

- **Directory:** `data/suttree/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-scale 1:1 conformal urban survey of 1951 Knoxville, Tennessee (tangent 35.965° N, 83.919° W; 140 grid units = 1 statute mile, 11.5 m/unit) charting the pre-interstate riverfront, rail yards, bridges, Market Square, and vanished McAnally Flats of Cormac McCarthy’s Suttree (1951–1955). The Tennessee River sweeps sou…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `128,506 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `25` | `>= 8` | ok | PASS |
| `stops` | `160` | `>= 60` | ok | PASS |
| `passages` | `88` | `>= 30` | ok | PASS |
| `sources` | `15` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `12` | `0` | **remove 12 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 27 (11 major) · estimates: 7 · regions: 9 · titles: 14 · details: 17 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `suttree-01.json` | Suttree | 25 | 160 | 0 | 18 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `suttree` (8 total — fix these exact items during your edit):**
- **LOOK: Long note** (`7`): the note of “Cornelius Suttree” in “Suttree” is 87 words ; the note of “Gene Harrogate (The City Mouse)” in “Suttree” is 46 words ; the note of “Ab Jones” in “Suttree” is 61 words *(+4 more — run `tools/review.js` for full list)*
- **LOOK: Straight quotes** (`1`): 6 texts: “Comer's Pool Hall”, “Suttree's Houseboat (Tennessee River)”, “Ab Jones's Barge” and 3 more

**Visual Quality & Composition Standard for `suttree` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `suttree`:**
1. **Eradicate all 23 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/suttree.json`.
2. **Protect hard `p25` byte floor**: currently `128,506 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Suttree”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (8 total: Long note, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `suttree-concordance` — Suttree · River, kin and the dead double · Scene index (P2, `diagram:concordance`)

- **Directory:** `data/suttree-concordance/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:concordance`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Where does the memory of a stillborn twin return?
- **Current Sheet Note:** Follow the river, death, the twin and Knoxville across eight divisions of Suttree. John Sepich’s Content of Divisions places the drowned man in the opening river sequence (pp. 7–29). The notes paraphrase scenes. The motif lenses show selected passages. Unmarked divisions remain visible for context.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `25,313 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `25,313 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `5` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:concordance` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `motifs` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Tracked recurring lexical terms, symbols, or structural motifs with token rules. |
| `excerpts` | Support | `3` | `>= 1` | PASS | Short calibrated primary-text passage references/locators powering the excerpt bar (minimum 1). |
| `anchors` | Support | `9` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |
| `units` | Support | `8` | `>= 1` | PASS | Calibrated textual units (chapters, letters, cantos, acts) forming concordance columns (minimum 1). |
| `cells` | Support | `56` | `>= 1` | PASS | Unit × motif occurrence cells with positional token-offset ticks and counts (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 9, populated layers: 5/5.

**Current `tools/review.js` Findings on `suttree-concordance` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 4 entries in geography.sources: 0 https://www.everand.com/book/769512366/Suttree, 2 https://web.utk.edu/~wmorgan/Suttree/suttree.htm, 3 http
- **LOOK: Long caption** (`2`): “Where does the memory of a stillborn twin return?” is 9 words ; “Where does the memory of a stillborn twin return?” is 9 words
- **LOOK: Jargon** (`2`): “liminal” in 1 place: the note of “Houseboat / Bridge / Viaduct” ; “witness” in 3 places: “Kin / Witness / Flight”, the excerpt of “Suttree · River, kin and the dead double · Scene index”, “Kin / Witness / F

**Visual Quality & Composition Standard for `suttree-concordance` (`diagram:concordance`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `suttree-concordance`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/suttree.json`.
2. **Protect hard `p25` byte floor**: currently `25,313 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/suttree patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/border.json`, `data/plates/border.json`, `docs/readings/border.md`, and every existing file in `data/suttree/`, `data/suttree-timeline/`, `data/suttree-concordance/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/suttree/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/suttree-timeline/`, `data/suttree/`, `data/suttree-concordance/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/suttree.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: suttree-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/suttree-timeline/map.json --out .scratch/suttree-timeline/full
/usr/bin/python3 tools/preview.py --spec data/suttree-timeline/map.json --crop 0,0,700,480 --out .scratch/suttree-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/suttree-timeline/map.json --crop 700,0,700,480 --out .scratch/suttree-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/suttree-timeline/map.json --crop 0,480,700,480 --out .scratch/suttree-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/suttree-timeline/map.json --crop 700,480,700,480 --out .scratch/suttree-timeline/se
/usr/bin/python3 tools/preview.py suttree-timeline --reader --out .scratch/suttree-timeline/reader
# Sheet: suttree (land)
/usr/bin/python3 tools/preview.py --spec data/suttree/map.json --out .scratch/suttree/full
/usr/bin/python3 tools/preview.py --spec data/suttree/map.json --crop 0,0,700,480 --out .scratch/suttree/nw
/usr/bin/python3 tools/preview.py --spec data/suttree/map.json --crop 700,0,700,480 --out .scratch/suttree/ne
/usr/bin/python3 tools/preview.py --spec data/suttree/map.json --crop 0,480,700,480 --out .scratch/suttree/sw
/usr/bin/python3 tools/preview.py --spec data/suttree/map.json --crop 700,480,700,480 --out .scratch/suttree/se
/usr/bin/python3 tools/preview.py suttree --reader --out .scratch/suttree/reader
# Sheet: suttree-concordance (diagram:concordance)
/usr/bin/python3 tools/preview.py --spec data/suttree-concordance/map.json --out .scratch/suttree-concordance/full
/usr/bin/python3 tools/preview.py --spec data/suttree-concordance/map.json --crop 0,0,700,480 --out .scratch/suttree-concordance/nw
/usr/bin/python3 tools/preview.py --spec data/suttree-concordance/map.json --crop 700,0,700,480 --out .scratch/suttree-concordance/ne
/usr/bin/python3 tools/preview.py --spec data/suttree-concordance/map.json --crop 0,480,700,480 --out .scratch/suttree-concordance/sw
/usr/bin/python3 tools/preview.py --spec data/suttree-concordance/map.json --crop 700,480,700,480 --out .scratch/suttree-concordance/se
/usr/bin/python3 tools/preview.py suttree-concordance --reader --out .scratch/suttree-concordance/reader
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
}' suttree suttree-timeline suttree-concordance

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/suttree/map.json
/usr/bin/node tools/check.js --spec data/suttree-timeline/map.json
/usr/bin/node tools/check.js --spec data/suttree-concordance/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/suttree/map.json --json
/usr/bin/node tools/review.js --spec data/suttree-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/suttree-concordance/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 8. Validate patches/suttree.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/suttree.json","utf8"));
if(p.group!=="suttree")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/suttree.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/border.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `suttree-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `suttree` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `suttree-concordance` (`diagram:concordance`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/suttree/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/suttree.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/suttree.json` (NEVER `tools/kit/write.js` or shared register files).
