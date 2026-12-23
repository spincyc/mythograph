# Plan 037: Pirate Freedom (`pirate-freedom`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `037 / 146` |
| **Source Group** | `pirate-freedom` (Pirate Freedom) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.986`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **18 file occurrence(s)** across 15 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/pirate-freedom.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/pirate-freedom.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/pirate-freedom/` | **P2 (thin)** | `geography.json` (1.6 KiB), `land.json` (38.0 KiB), `map.json` (0.4 KiB), `passages.json` (9.6 KiB), `pirate-freedom.json` (16.6 KiB), `places.json` (12.5 KiB) | `80,528 B` |
| `data/pirate-freedom-timeline/` | **P0 (stub)** | `geography.json` (34.2 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-pirate-freedom.json` (4.4 KiB) | `40,340 B` |
| `data/pirate-freedom-forks/` | **P1 (thin)** | `geography.json` (16.2 KiB), `map.json` (0.5 KiB) | `17,091 B` |

- **Group Focused Test(s):** `tests/pirate-freedom.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/pirate-freedom.json` (write `{"group":"pirate-freedom"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/pirate-freedom.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`pirate-freedom`** (`land`): preserve sheet ID `pirate-freedom`, book title(s) [“Pirate Freedom”], and every valid existing ID (39 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`pirate-freedom-timeline`** (`timeline:cycle`): preserve sheet ID `pirate-freedom-timeline`, book title(s) [“Pirate Freedom”], and every valid existing ID (26 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`pirate-freedom-forks`** (`diagram:forks`): preserve sheet ID `pirate-freedom-forks`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `pirate-freedom` | Pirate Freedom | Gene Wolfe | Time travel sea adventure | `direct` | `pirate-freedom` / Pirate Freedom | 15 / 15 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `pirate-freedom` — *Pirate Freedom*
- **Research question:** Does Father Chris become Brother Ignacio?
- **`work.field` (clean):** `Encounters and relationships` — Macmillan · Gene Wolfe’s chapter 1 excerpt, Havana market and monastery recollection (<https://us.macmillan.com/books/9781429925228/piratefreedom/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **36 linked research file(s)**:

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
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/pirate-freedom-genealogy.json` | 61.3 KiB | JSON keys: id, baseline, title, summary, confidence, targets[4], access, citations[6], witnesses{34}, eras[9] |
| `research/companions-v3/lineages/pirate-freedom-genealogy.md` | 7.8 KiB | Pirate Freedom · Two fathers and a borrowed name · The household changes twice · Reading controls · Contested readings · Edition and integration · Witness index |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-correspondence.json` | 51.2 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[6], citations[6], plates[5] |
| `research/diagrams-v2/plates-correspondence.md` | 11.9 KiB | Wolfe and Crowley · The shape of an address · The Wizard Knight · The letter to Ben · The Sorcerer’s House · The means of reply · Pirate Freedom · The interruption after the novitiate · Little, Big · Walking into view · Ægypt · Rose retells the turn · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (18, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Pirate%20Freedom%20Gene%20Wolfe` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 18 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pirate_Freedom` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Spanish_Main` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Havana` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Veracruz_(city)` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Port_Royal` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tortuga_(Haiti)` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Virgin_Gorda` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Santo_Domingo` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/R%C3%ADo_Hato` |
| Sheet `pirate-freedom` | data/pirate-freedom/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pearl_Islands` |
| Sheet `pirate-freedom` | data/pirate-freedom/pirate-freedom.json (“Pirate Freedom”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pirate_Freedom` |
| Sheet `pirate-freedom` | data/pirate-freedom/pirate-freedom.json (“Pirate Freedom”) -> sources[10] | `goodreads.com/book/show/` | `https://www.goodreads.com/book/show/703026.Pirate_Freedom` |
| Sheet `pirate-freedom` | data/pirate-freedom/pirate-freedom.json (“Pirate Freedom”) -> sources[11] | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/1iozxfx/spoiler_alert_pirate_freedom_ending_discussion/` |
| Sheet `pirate-freedom` | data/pirate-freedom/pirate-freedom.json (“Pirate Freedom”) -> sources[12] | `reddit.com` | `https://www.reddit.com/r/genewolfe/comments/gg7251/thoughts_on_pirate_freedom/` |
| Sheet `pirate-freedom-timeline` | data/pirate-freedom-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pirate_Freedom` |
| Sheet `pirate-freedom-timeline` | data/pirate-freedom-timeline/vol-01-pirate-freedom.json (“Pirate Freedom”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pirate_Freedom` |
| Sheet `pirate-freedom-forks` | data/pirate-freedom-forks/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pirate_Freedom` |
| Plate `pirate-freedom` | data/plates/memory.json -> pirate-freedom.sources[1] (1-based #2; cited by #7 (Early voyage: Burt encountered), #10 (Galley: Two women), #14 (Closing voyage: A search alone), #15 (Ch. 34: A change of era)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pirate_Freedom` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/pirate-freedom.json`, create `.scratch/pirate-freedom/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~64 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `pirate-freedom` | `land` | `orig` | **P2 (thin)** | `80,528 B` | `74,602 B` | `135,825 B` | `0.967` | 13 | 4 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org; … |
| `pirate-freedom-timeline` | `timeline:cycle` | `orig` | **P0 (stub)** | `40,340 B` | `53,907 B` | `68,539 B` | `0.986` | 1 | 3 deficit(s): events: 26 < 28; dirBytes: 40340 < historical p25 53907; … |
| `pirate-freedom-forks` | `diagram:forks` | `orig` | **P1 (thin)** | `17,091 B` | `23,148 B` | `29,005 B` | `0.976` | 1 | 3 deficit(s): dirBytes: 17091 < 20480; dirBytes: 17091 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `pirate-freedom-timeline` — Pirate Freedom · Timeline (P0, `timeline:cycle`)

- **Directory:** `data/pirate-freedom-timeline/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.986` | **Size Band:** `belowP10`
- **Visual Form:** Repeating / looped temporal architecture (`timeline:cycle`): distinguishes iterations/cycles clearly while cross-linking causal echoes across loops.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`
- **Current Sheet Note:** Morgan’s sack of Panama in 1671 and the Port Royal earthquake in 1692 bracket most of the Caribbean story. The sequence follows Chris’s account. The precise years of arrival and departure remain uncertain.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `40,340 B` | **`53,907 B`** (p50: `68,539 B`) | **+13,567 B needed** | **FAIL** |
| `events` | `26` | `>= 28` | **+2 needed** | **FAIL** |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `8` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `67` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `13` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `events: 26 < 28`
- `dirBytes: 40340 < historical p25 53907`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 26, tracks: 4, links: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-pirate-freedom.json` | Pirate Freedom | 6 | 67 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `pirate-freedom-timeline` (`timeline:cycle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `pirate-freedom-timeline`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/pirate-freedom.json`.
2. **Expand dated/located timeline events (+2 minimum, from 26 to >=28)**: add distinct primary-text events (unique `[name, locator, track]`) spanning opening, midpoint, climax, and ending of EVERY volume.
3. **Meet hard historical `p25` byte floor (+13,567 B minimum, from 40,340 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Pirate Freedom”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 3: `pirate-freedom-forks` — Pirate Freedom · Chris and Ignacio (P1, `diagram:forks`)

- **Directory:** `data/pirate-freedom-forks/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.976` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:forks`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Does Father Chris become Brother Ignacio?
- **Current Sheet Note:** Ignacio walks the young Chris to the monastery gate. Later, when Chris hires him to guard Novia in Veracruz, she notices the likeness between the two men. On the flight to Miami, Father Chris explains how he plans to take Ignacio’s place. He stops writing before he lands.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,091 B` | **`23,148 B`** (p50: `29,005 B`) | **+6,057 B needed** | **FAIL** |
| `dirBytes` (structural) | `17,091 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +3,389 B | **FAIL** |
| `sources` | `9` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:forks` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `6` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `states` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Distinct canonical, counterfactual, hypothetical, or disputed branch states. |
| `gates` | Support | `4` | `>= 1` | PASS | Explicit decision, condition, or narrative pivot gates where branches diverge (minimum 1). |
| `transitions` | Support | `10` | `>= 1` | PASS | Directed branch connectors from gates to outcomes with certainty coding (minimum 1). |
| `anchors` | Support | `6` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 17091 < 20480`
- `dirBytes: 17091 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 5/5.

**Visual Quality & Composition Standard for `pirate-freedom-forks` (`diagram:forks`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `pirate-freedom-forks`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/pirate-freedom.json`.
2. **Meet hard historical `p25` byte floor (+6,057 B minimum, from 17,091 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 3: `pirate-freedom` — The Caribbean & Spanish Main (P2, `land`)

- **Directory:** `data/pirate-freedom/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Chris knows Ignacio at the monastery outside Havana and sees him again in Veracruz. How Ignacio got there is a mystery. Ports such as Matanzas and Nassau help place the voyages, without implying a visit. Most of the Caribbean action falls between Morgan’s burning of Panama City in 1671 and the Port Royal earthquake of …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `80,528 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `28` | `>= 8` | ok | PASS |
| `stops` | `106` | `>= 40` | ok | PASS |
| `passages` | `42` | `>= 18` | ok | PASS |
| `sources` | `11` | `>= 5` | ok | PASS |
| `relief` | `35` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (57 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `13` | `0` | **remove 13 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: goodreads.com/book/show/`
- `weak_citation: reddit.com`

**Current Content Inventory:** places/settlements: 39 (10 major) · estimates: 14 · regions: 11 · titles: 14 · details: 30 · rivers: 17, hills: 0, ridges: 18.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `pirate-freedom.json` | Pirate Freedom | 28 | 106 | 0 | 20 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `pirate-freedom` (2 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 5 of 28 in “Pirate Freedom”: The Abbot, Gagne, Bertrand d’Ogeron, Vanderhorst, Willie
- **LOOK: Place no journey visits** (`1`): 30 places: “Matanzas”, “Trinidad”, “Isle of Pines”, “Santiago de Cuba”, “Baracoa”, “Key West”, “Nassau”, “Great Inagua” and 22 more

**Visual Quality & Composition Standard for `pirate-freedom` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `pirate-freedom`:**
1. **Eradicate all 14 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/pirate-freedom.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `80,528 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Pirate Freedom”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (2 total: Journey with one stop, Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/pirate-freedom.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/pirate-freedom.json` **COMPLETELY REPLACES** the work's object in `data/plates/memory.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `pirate-freedom` (`data/plates/memory.json`)
- **Current metrics:** 15 events, 7 sources, 7 places, 1 routes, 8 links.
- **Current `focus`:** Chris’s first departure has a silent witness. When Novia much later notices the likeness between Chris and Ignacio, it becomes tempting to insert that witness into gaps the narrative leaves open.
- **Current `limit`:** The resemblance and a proposed return cannot prove a completed loop. Chapter accounts supplement the opening excerpt, especially for the sale in Port Royal and the galley capture.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Pirate_Freedom`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/pirate-freedom patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/pirate-freedom/`, `data/pirate-freedom-timeline/`, `data/pirate-freedom-forks/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/pirate-freedom/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/pirate-freedom-timeline/`, `data/pirate-freedom-forks/`, `data/pirate-freedom/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/pirate-freedom.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/pirate-freedom.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: pirate-freedom-timeline (timeline:cycle)
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-timeline/map.json --out .scratch/pirate-freedom-timeline/full
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-timeline/map.json --crop 0,0,700,480 --out .scratch/pirate-freedom-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-timeline/map.json --crop 700,0,700,480 --out .scratch/pirate-freedom-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-timeline/map.json --crop 0,480,700,480 --out .scratch/pirate-freedom-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-timeline/map.json --crop 700,480,700,480 --out .scratch/pirate-freedom-timeline/se
/usr/bin/python3 tools/preview.py pirate-freedom-timeline --reader --out .scratch/pirate-freedom-timeline/reader
# Sheet: pirate-freedom-forks (diagram:forks)
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-forks/map.json --out .scratch/pirate-freedom-forks/full
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-forks/map.json --crop 0,0,700,480 --out .scratch/pirate-freedom-forks/nw
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-forks/map.json --crop 700,0,700,480 --out .scratch/pirate-freedom-forks/ne
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-forks/map.json --crop 0,480,700,480 --out .scratch/pirate-freedom-forks/sw
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom-forks/map.json --crop 700,480,700,480 --out .scratch/pirate-freedom-forks/se
/usr/bin/python3 tools/preview.py pirate-freedom-forks --reader --out .scratch/pirate-freedom-forks/reader
# Sheet: pirate-freedom (land)
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom/map.json --out .scratch/pirate-freedom/full
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom/map.json --crop 0,0,700,480 --out .scratch/pirate-freedom/nw
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom/map.json --crop 700,0,700,480 --out .scratch/pirate-freedom/ne
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom/map.json --crop 0,480,700,480 --out .scratch/pirate-freedom/sw
/usr/bin/python3 tools/preview.py --spec data/pirate-freedom/map.json --crop 700,480,700,480 --out .scratch/pirate-freedom/se
/usr/bin/python3 tools/preview.py pirate-freedom --reader --out .scratch/pirate-freedom/reader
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
}' pirate-freedom pirate-freedom-timeline pirate-freedom-forks

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/pirate-freedom/map.json
/usr/bin/node tools/check.js --spec data/pirate-freedom-timeline/map.json
/usr/bin/node tools/check.js --spec data/pirate-freedom-forks/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/pirate-freedom/map.json --json
/usr/bin/node tools/review.js --spec data/pirate-freedom-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/pirate-freedom-forks/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/pirate-freedom.test.js

# 8. Validate patches/pirate-freedom.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/pirate-freedom.json","utf8"));
if(p.group!=="pirate-freedom")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/pirate-freedom.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `pirate-freedom-timeline` (`timeline:cycle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `pirate-freedom-forks` (`diagram:forks`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `pirate-freedom` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `pirate-freedom`:** Complete replacement plate submitted in `patches/pirate-freedom.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/pirate-freedom/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/pirate-freedom.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/pirate-freedom.json` (NEVER `tools/kit/write.js` or shared register files).
