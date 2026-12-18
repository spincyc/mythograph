# Plan 106: Outer Dark (`outer-dark`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `106 / 146` |
| **Source Group** | `outer-dark` (Outer Dark) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `border` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/border.json`) |
| **Blocked Citations to Eradicate** | **14 file occurrence(s)** across 8 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/outer-dark.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/border.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/outer-dark.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/outer-dark/` | **P2 (thin)** | `geography.json` (219.7 KiB), `map.json` (0.4 KiB), `od-01.json` (43.4 KiB), `passages.json` (5.8 KiB), `places.json` (6.7 KiB) | `282,619 B` |
| `data/outer-dark-timeline/` | **P1 (thin)** | `geography.json` (45.6 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-outer-dark.json` (5.1 KiB) | `52,756 B` |
| `data/outer-dark-testimony/` | **P1 (thin)** | `geography.json` (20.5 KiB), `map.json` (0.6 KiB) | `21,545 B` |

- **Group Focused Test(s):** `tests/outer-dark.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/outer-dark.json` (write `{"group":"outer-dark"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/border.json`, `data/works/border.json`, `docs/readings/border.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/outer-dark.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`outer-dark`** (`elevation`): preserve sheet ID `outer-dark`, book title(s) [“Outer Dark”], and every valid existing ID (38 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`outer-dark-timeline`** (`timeline:braid`): preserve sheet ID `outer-dark-timeline`, book title(s) [“Outer Dark”], and every valid existing ID (32 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`outer-dark-testimony`** (`diagram:testimony`): preserve sheet ID `outer-dark-testimony`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `border`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `outer-dark` | Outer Dark | Cormac McCarthy | Appalachian Gothic | `direct` | `outer-dark` / Outer Dark | 22 / 22 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `outer-dark` — *Outer Dark*
- **`work.field` (clean):** `Encounters and relationships` — John Emil Sepich · Outer Dark scene index, pp. 213–227, PDF pp. 4–5 (<https://johnsepich.com/documents/contents_of_divisions_outer_dark.pdf#page=4>)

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
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-public-records.json` | 63.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[5], citations[5], plates[5], coverage{7} |
| `research/diagrams-v2/plates-public-records.md` | 15.7 KiB | McCarthy and Pynchon · From a trace to a public account · Border Trilogy · The first winter’s tracks · Suttree · How John finds the houseboat · Outer Dark · A visitor within earshot · Mason & Dixon · Who controls the guest’s history? · Vineland · A public act finds its venue · Coverage of the 53 timelines · Testing the projection |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/tours-v2/`: `shadow.json`, `shadow.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Outer%20Dark%20Cormac%20McCarthy` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 14 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `outer-dark` | data/outer-dark/geography.json -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/outer-dark/characters` |
| Sheet `outer-dark` | data/outer-dark/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Outer_Dark` |
| Sheet `outer-dark` | data/outer-dark/od-01.json (“Outer Dark”) -> sources[5] | `litcharts.com` | `https://www.litcharts.com/lit/outer-dark/characters` |
| Sheet `outer-dark` | data/outer-dark/od-01.json (“Outer Dark”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Outer_Dark` |
| Sheet `outer-dark-timeline` | data/outer-dark-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Outer_Dark` |
| Sheet `outer-dark-timeline` | data/outer-dark-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cormac_McCarthy` |
| Sheet `outer-dark-timeline` | data/outer-dark-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Appalachia` |
| Sheet `outer-dark-timeline` | data/outer-dark-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Southern_Gothic` |
| Sheet `outer-dark-timeline` | data/outer-dark-timeline/geography.json -> sources[9] | `litcharts.com` | `https://www.litcharts.com/lit/outer-dark/summary` |
| Sheet `outer-dark-timeline` | data/outer-dark-timeline/vol-01-outer-dark.json (“Outer Dark”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Outer_Dark` |
| Sheet `outer-dark-testimony` | data/outer-dark-testimony/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Outer_Dark` |
| Plate `outer-dark` | data/plates/border.json -> outer-dark.sources[0] (1-based #1; cited by #14 (147–156: The body as witness), #20 (231–236: The child seen again)) | `litcharts.com` | `https://www.litcharts.com/lit/outer-dark/summary` |
| Plate `outer-dark` | data/plates/border.json -> outer-dark.sources[2] (1-based #3; cited by #7 (30–33: A grave opened)) | `supersummary.com` | `https://www.supersummary.com/outer-dark/pages-4-76-summary/` |
| Plate `outer-dark` | data/plates/border.json -> outer-dark.sources[4] (1-based #5; cited by #18 (213–227: Vernon falls), #21 (237–238: A later arrival)) | `supersummary.com` | `https://www.supersummary.com/outer-dark/pages-213-246-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/outer-dark.json`, create `.scratch/outer-dark/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~48 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `outer-dark` | `elevation` | `orig` | **P2 (thin)** | `282,619 B` | `203,295 B` | `292,050 B` | `1.000` | 2 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: litcharts.com |
| `outer-dark-timeline` | `timeline:braid` | `orig` | **P1 (thin)** | `52,756 B` | `53,907 B` | `68,539 B` | `1.000` | 5 | 3 deficit(s): dirBytes: 52756 < historical p25 53907; weak_citation: en.wikipedia.org; … |
| `outer-dark-testimony` | `diagram:testimony` | `orig` | **P1 (thin)** | `21,545 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 2 deficit(s): dirBytes: 21545 < historical p25 23148; weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `outer-dark-testimony` — Outer Dark · Rumor, Accusation & the Triune's Wake (P1, `diagram:testimony`)

- **Directory:** `data/outer-dark-testimony/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:testimony`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `story-of-an-hour-testimony` (31,226 B), `dracula-testimony` (31,114 B), `house-of-leaves-testimony` (29,190 B)
- **Current Subtitle:** Rumor, Accusation & the Triune’s Wake — Lies at the Cabin, Displaced Mob Blame & Off-Stage Gaps
- **Current Sheet Note:** PROV-O testimony and transmission graph for Cormac McCarthy’s Outer Dark (1968), grounded in the opening cabin preview (plates-public-records) and John Sepich’s division index (pp. 3–242). Distinguishes firsthand attested witness knowledge (Rinthy exposing the empty grave, the bearded leader’s killing at the second fir…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `21,545 B` | **`23,148 B`** (p50: `29,005 B`) | **+1,603 B needed** | **FAIL** |
| `dirBytes` (structural) | `21,545 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `5` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:testimony` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `propositions` | Support | `3` | `>= 1` | PASS | Origin factual or disputed claims whose transmission the text tracks (minimum 1). |
| `carriers` | Support | `5` | `>= 1` | PASS | Material carriers (letters, manuscripts, rumors, reports, artifacts) transmitting claims (minimum 1). |
| `witnesses` | Support | `7` | `>= 1` | PASS | Named characters or narrators observing, receiving, or contesting each carrier (minimum 1). |
| `actions` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Verified PROV-O transmission acts (dispatch, copy, conceal, disclose, misread) with locators. |
| `attributions` | Support | `4` | `>= 1` | PASS | Competing or nested attributions showing who credits which claim to whom (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 21545 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 5/5.

**Current `tools/review.js` Findings on `outer-dark-testimony` (13 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 4 entries in geography.sources: 0 https://www.everand.com/book/769510658/Outer-Dark, 2 https://johnsepich.com/documents/contents_of_division
- **LOOK: Long caption** (`6`): “Rumor, Accusation & the Triune’s Wake — Lies at the Cabin…” is 14 words ; “Separating Firsthand Access, Falsified Cabin Reports, Dis…” is 11 words ; “Doorway inventory clash: bonnets offered vs. Culla’s blan…” is 9 words *(+3 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`6`): “audit” in 1 place: the colophon of “RUMOR, ACCUSATION & THE TRIUNE’S WAKE” ; “epistemic” in 2 places: the colophon of “RUMOR, ACCUSATION & THE TRIUNE’S WAKE”, “Competing Attributions & Epistemic Gap Ledger” ; “ledger” in 1 place: “Competing Attributions & Epistemic Gap Ledger” *(+3 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `outer-dark-testimony` (`diagram:testimony`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `outer-dark-testimony`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/outer-dark.json`.
2. **Meet hard historical `p25` byte floor (+1,603 B minimum, from 21,545 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (13 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `outer-dark-timeline` — Outer Dark · Timeline (P1, `timeline:braid`)

- **Directory:** `data/outer-dark-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Multi-party braided chronology (`timeline:braid`): `strands` (`ribbons`) `>= 3` showing distinct parties parting, travelling in parallel, and converging at turning points.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `termination-shock-timeline` (108,123 B)
- **Current Sheet Note:** The search extends from a March birth to a spring stampede and the clearing. The eclipse is a dream. The final road echoes it years later.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `52,756 B` | **`53,907 B`** (p50: `68,539 B`) | **+1,151 B needed** | **FAIL** |
| `events` | `32` | `>= 28` | ok | PASS |
| `strands` | `6` | `>= 3` | ok | PASS |
| `links` | `4` | `>= 4` | ok | PASS |
| `routes / stops` | `7` routes / `81` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `12` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 52756 < historical p25 53907`
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** events: 32, strands: 6, links: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-outer-dark.json` | Outer Dark | 7 | 81 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `outer-dark-timeline` (2 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Outer_Dark, 1 https://en.wikipedia.org/wiki/Cormac_McCarthy, 2 https://en.wi ; 1 entry in the sources of “Outer Dark”: 0 https://en.wikipedia.org/wiki/Outer_Dark

**Visual Quality & Composition Standard for `outer-dark-timeline` (`timeline:braid`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `strands (ribbons) >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `outer-dark-timeline`:**
1. **Eradicate all 6 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/outer-dark.json`.
2. **Meet hard historical `p25` byte floor (+1,151 B minimum, from 52,756 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Outer Dark”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (2 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `outer-dark` — The Two Roads (P2, `elevation`)

- **Directory:** `data/outer-dark/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Outer Dark names a few towns and says almost nothing about where they lie, so this is not a map of a country. It sets out two roads in the order of the book. Culla and Rinthy Holme leave the same cabin within days of each other. She sees him once and hides. After that they walk separately and come, one after the other,…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `282,619 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1497` | `>= 350` | ok | PASS |
| `routes` | `14` | `>= 6` | ok | PASS |
| `stops` | `82` | `>= 30` | ok | PASS |
| `passages` | `53` | `>= 15` | ok | PASS |
| `sources` | `14` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: litcharts.com`

**Current Content Inventory:** places/settlements: 38 (14 major) · estimates: 1 · regions: 8 · titles: 35 · details: 10 · structures: 1497, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `od-01.json` | Outer Dark | 14 | 82 | 72 | 14 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `outer-dark` (7 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 3 of 14 in “Outer Dark”: The Ferryman, The Hog-Drovers (Vernon & Party), The Blind Man
- **LOOK: Source never cited** (`1`): 2 entries in the sources of “Outer Dark”: 11 https://openscholar.uga.edu/record/11066/files/jackson_wesely_c_200905, 13 https://en.wikipedia
- **LOOK: Long note** (`1`): the sheet’s note is 217 words
- **LOOK: Long caption** (`4`): “One stretch of the book, by page. Neither road is drawn t…” is 13 words ; “The three men. They go below the road while the book” is 11 words ; “keeps them in italics, and stand on it when Culla meets t…” is 12 words *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `outer-dark` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `outer-dark`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/outer-dark.json`.
2. **Protect hard `p25` byte floor**: currently `282,619 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (7 total: Journey with one stop, Source never cited, Long note, Long caption)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/outer-dark.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/outer-dark.json` **COMPLETELY REPLACES** the work's object in `data/plates/border.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `outer-dark` (`data/plates/border.json`)
- **Current metrics:** 22 events, 6 sources, 14 places, 5 routes, 10 links.
- **Current `focus`:** Two searches begin with the same lie. Rinthy asks for the man who has her child while Culla keeps having to account for himself to strangers. A third strand records violence outside both viewpoints.
- **Current `limit`:** Page ranges follow John Sepich’s divisions. The towns and stopping places have no fixed modern coordinates. The tinker’s death occurs in a narrative gap. The last thought about warning the blind traveller has no secure speaker.
- **Blocked URLs to eradicate (3):** `https://www.litcharts.com/lit/outer-dark/summary`, `https://www.supersummary.com/outer-dark/pages-213-246-summary/`, `https://www.supersummary.com/outer-dark/pages-4-76-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/outer-dark patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/border.json`, `data/plates/border.json`, `docs/readings/border.md`, and every existing file in `data/outer-dark/`, `data/outer-dark-timeline/`, `data/outer-dark-testimony/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/outer-dark/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/outer-dark-testimony/`, `data/outer-dark-timeline/`, `data/outer-dark/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/outer-dark.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/outer-dark.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: outer-dark-testimony (diagram:testimony)
/usr/bin/python3 tools/preview.py --spec data/outer-dark-testimony/map.json --out .scratch/outer-dark-testimony/full
/usr/bin/python3 tools/preview.py --spec data/outer-dark-testimony/map.json --crop 0,0,700,480 --out .scratch/outer-dark-testimony/nw
/usr/bin/python3 tools/preview.py --spec data/outer-dark-testimony/map.json --crop 700,0,700,480 --out .scratch/outer-dark-testimony/ne
/usr/bin/python3 tools/preview.py --spec data/outer-dark-testimony/map.json --crop 0,480,700,480 --out .scratch/outer-dark-testimony/sw
/usr/bin/python3 tools/preview.py --spec data/outer-dark-testimony/map.json --crop 700,480,700,480 --out .scratch/outer-dark-testimony/se
/usr/bin/python3 tools/preview.py outer-dark-testimony --reader --out .scratch/outer-dark-testimony/reader
# Sheet: outer-dark-timeline (timeline:braid)
/usr/bin/python3 tools/preview.py --spec data/outer-dark-timeline/map.json --out .scratch/outer-dark-timeline/full
/usr/bin/python3 tools/preview.py --spec data/outer-dark-timeline/map.json --crop 0,0,700,480 --out .scratch/outer-dark-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/outer-dark-timeline/map.json --crop 700,0,700,480 --out .scratch/outer-dark-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/outer-dark-timeline/map.json --crop 0,480,700,480 --out .scratch/outer-dark-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/outer-dark-timeline/map.json --crop 700,480,700,480 --out .scratch/outer-dark-timeline/se
/usr/bin/python3 tools/preview.py outer-dark-timeline --reader --out .scratch/outer-dark-timeline/reader
# Sheet: outer-dark (elevation)
/usr/bin/python3 tools/preview.py --spec data/outer-dark/map.json --out .scratch/outer-dark/full
/usr/bin/python3 tools/preview.py --spec data/outer-dark/map.json --crop 0,0,700,480 --out .scratch/outer-dark/nw
/usr/bin/python3 tools/preview.py --spec data/outer-dark/map.json --crop 700,0,700,480 --out .scratch/outer-dark/ne
/usr/bin/python3 tools/preview.py --spec data/outer-dark/map.json --crop 0,480,700,480 --out .scratch/outer-dark/sw
/usr/bin/python3 tools/preview.py --spec data/outer-dark/map.json --crop 700,480,700,480 --out .scratch/outer-dark/se
/usr/bin/python3 tools/preview.py outer-dark --reader --out .scratch/outer-dark/reader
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
}' outer-dark outer-dark-timeline outer-dark-testimony

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/outer-dark/map.json
/usr/bin/node tools/check.js --spec data/outer-dark-timeline/map.json
/usr/bin/node tools/check.js --spec data/outer-dark-testimony/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/outer-dark/map.json --json
/usr/bin/node tools/review.js --spec data/outer-dark-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/outer-dark-testimony/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/outer-dark.test.js

# 8. Validate patches/outer-dark.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/outer-dark.json","utf8"));
if(p.group!=="outer-dark")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/outer-dark.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/border.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `outer-dark-testimony` (`diagram:testimony`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `outer-dark-timeline` (`timeline:braid`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `outer-dark` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `outer-dark`:** Complete replacement plate submitted in `patches/outer-dark.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/outer-dark/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/outer-dark.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/outer-dark.json` (NEVER `tools/kit/write.js` or shared register files).
