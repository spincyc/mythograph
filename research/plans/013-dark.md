# Plan 013: Dark (`dark`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `013 / 146` |
| **Source Group** | `dark` (Dark) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.742`) |
| **Subject / Category** | `memory` / Science fiction |
| **Open Waves** | `depth` |
| **Works in Group** | **3** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/memory.json`) |
| **Blocked Citations to Eradicate** | **13 file occurrence(s)** across 7 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/dark.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/memory.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | **Clean Staged Worktree** at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/dark` (detached `0a650d9a`) |

> **Worktree Note:** A clean staged worktree exists at `/home/ksh/git/worktrees/codex/mythograph/.scratch/depth-wt/dark` on older commit `0a650d9a`. Start from a fresh worktree based on current `feature/mythograph` HEAD so you have the latest corpus fixes and `tools/lint-canon.js` rules.

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/dark.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/dark-winden/` | **P0 (stub)** | `geography.json` (1.1 KiB), `land.json` (2.9 KiB), `map.json` (0.4 KiB), `passages.json` (1.5 KiB), `places.json` (3.9 KiB), `season-1.json` (5.1 KiB), `season-2.json` (4.1 KiB), `season-3.json` (4.1 KiB) | `23,636 B` |
| `data/dark-genealogy/` | **P2 (thin)** | `geography.json` (57.3 KiB), `map.json` (0.3 KiB), `paradoxes.json` (5.1 KiB), `places.json` (0.7 KiB) | `64,960 B` |
| `data/dark-timeline/` | **P2 (thin)** | `geography.json` (64.1 KiB), `map.json` (0.5 KiB), `places.json` (0.7 KiB), `vol-01-season-1-nov-2019-1986-1953.json` (3.2 KiB), `vol-02-season-2-june-2020-1921-1954-1987-2053.json` (3.7 KiB), `vol-03-season-3-1888-evas-world-origin-world.json` (6.4 KiB) | `80,453 B` |
| `data/dark-mandala/` | **P2 (thin)** | `geography.json` (35.7 KiB), `map.json` (0.6 KiB) | `37,147 B` |

- **Group Focused Test(s):** `tests/dark.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/dark.json` (write `{"group":"dark"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/memory.json`, `data/works/memory.json`, `docs/readings/memory.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/dark.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`dark-winden`** (`land`): preserve sheet ID `dark-winden`, book title(s) [“Season 1 (Nov 2019 · 1986 · 1953)”, “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”, “Season 3 (1888 · Eva’s World · Origin World)”], and every valid existing ID (28 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dark-genealogy`** (`genealogy`): preserve sheet ID `dark-genealogy`, book title(s) [“Paradox Loops & Dynastic Chains”], and every valid existing ID (55 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dark-timeline`** (`timeline:cycle`): preserve sheet ID `dark-timeline`, book title(s) [“Season 1 (Nov 2019 · 1986 · 1953)”, “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”, “Season 3 (1888 · Eva’s World · Origin World)”], and every valid existing ID (49 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`dark-mandala`** (`diagram:mandala`): preserve sheet ID `dark-mandala`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **3 work(s)** in subject `memory`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `season-1-nov-2019-1986-1953` | Season 1 (Nov 2019 · 1986 · 1953) | Baran bo Odar & Jantje Friese | Dark | `direct` | `dark-winden` / Season 1 (Nov 2019 · 1986 · 1953) | 8 / 8 | clean |
| 2 | `season-2-june-2020-1921-1954-1987-2053` | Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053) | Baran bo Odar & Jantje Friese | Dark | `direct` | `dark-winden` / Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053) | 9 / 9 | clean |
| 3 | `season-3-1888-evas-world-origin-world` | Season 3 (1888 · Eva's World · Origin World) | Baran bo Odar & Jantje Friese | Dark | `direct` | `dark-winden` / Season 3 (1888 · Eva’s World · Origin World) | 12 / 12 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `season-1-nov-2019-1986-1953` — *Season 1 (Nov 2019 · 1986 · 1953)*
- **`work.field` (clean):** `Encounters and relationships` — Metawitches · Dark S1E3 Past and Present recap, closing montage (<https://metawitches.com/2019/02/22/dark-season-1-episode-3-past-and-present-recap/>)

#### `season-2-june-2020-1921-1954-1987-2053` — *Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)*
- **`work.field` (clean):** `Encounters and relationships` — Metawitches · S2E8 recap, drive to the bunker (<https://metawitches.com/2019/08/30/dark-season-2-episode-8-endings-and-beginnings-recap/>)

#### `season-3-1888-evas-world-origin-world` — *Season 3 (1888 · Eva's World · Origin World)*
- **`work.field` (clean):** `Habitats and boundaries` — Julia Franziska Neugebauer · University of Vienna thesis, appendix 3, World B cave entrance, S3E3 at 00:50:37 (<https://services.phaidra.univie.ac.at/api/object/o%3A2160355/download#page=118>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **54 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/clock-dark.json` | 26.5 KiB | JSON keys: title, summary, targets[3], confidence, guideEntries{51}, primaryWitness{5}, objects[7], projectionRules[2], conflict{5}, notes[2] |
| `research/chronology/clock-dark.md` | 2.5 KiB | Dark / Seven objects, three orders · A new distinction for Study 02 · Checks for a movable cursor |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/craft/print-editions.json` | 49.1 KiB | JSON keys: title, targets[5], summary, confidence, sources[18], citations[18], conventions{4}, evidence[4], plans[3], examples[5] |
| `research/craft/print-editions.md` | 9.5 KiB | From a settled view to a measured wall folio · One master, three compositions · Freeze the dynamic reading · Press and proof · A wall from smaller sheets · What the archive can claim |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |
| `research/genealogy/ranks.json` | 39.1 KiB | JSON keys: title, targets[18], confidence, summary, evidence, snapshot, method[4], sheets{18}, controls[3] |
| `research/genealogy/ranks.md` | 3.7 KiB | Generation rulers for eighteen pedigrees · Run the solver twice |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (36, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`, `interpretive-evidence.json`, `interpretive-evidence.md`
- `research/scenes/`: `dark.json`, `dark.md`
- `research/studies-v2/`: `clocks.json`, `clocks.md`, `doubles.json`, `doubles.md`
- `research/tours-v2/`: `futures.json`, `futures.md`, `loops.json`, `loops.md`
- `research/ui-presentation/`: `controls.json`, `controls.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/ux-v3/`: `dispute-inspector-ux.json`, `dispute-inspector-ux.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `futures-oracles.json`, `futures-oracles.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Screen / Television / Broadcast & Official Scripts/Guides**
1. **Cite broadcast episodes cleanly as unlinked primary witnesses** where no official licensed web script exists: format `Series Title, S01E01 “Episode Title” (Network, Year), as broadcast` (exact season, episode, scene/timestamp where known).
2. **Check authorized primary web sources**: official network episode guides (HBO, Netflix, BBC, Disney+/Lucasfilm), published tie-in companion books/screenplays (verify via `.scratch/depth/indexed.py <ISBN>`), creator interviews, and reputable critical episode-by-episode analyses (corroborating facts across two sources).
3. **STRICT UNLICENSED TRANSCRIPT BAN**: NEVER link to `scriptslug.com`, `springfieldspringfield.co.uk`, `thesuccessfulscreenwriter.com`, `lib.ru`, or unauthorized script/subtitle mirrors (`tests/unlinked-sources.test.js` rejects them). If an unofficial transcript was used to verify an episode detail, cite the broadcast episode unlinked and note provenance honestly in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 13 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `dark-winden` | data/dark-winden/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-winden` | data/dark-winden/season-1.json (“Season 1 (Nov 2019 · 1986 · 1953)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-winden` | data/dark-winden/season-2.json (“Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-winden` | data/dark-winden/season-3.json (“Season 3 (1888 · Eva’s World · Origin World)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-genealogy` | data/dark-genealogy/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-genealogy` | data/dark-genealogy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dark_characters` |
| Sheet `dark-genealogy` | data/dark-genealogy/paradoxes.json (“Paradox Loops & Dynastic Chains”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-timeline` | data/dark-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-timeline` | data/dark-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dark_episodes` |
| Sheet `dark-timeline` | data/dark-timeline/vol-02-season-2-june-2020-1921-1954-1987-2053.json (“Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-timeline` | data/dark-timeline/vol-03-season-3-1888-evas-world-origin-world.json (“Season 3 (1888 · Eva’s World · Origin World)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-mandala` | data/dark-mandala/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dark_(TV_series)` |
| Sheet `dark-mandala` | data/dark-mandala/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Dark_episodes` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/dark.json`, create `.scratch/dark/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~38 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `dark-winden` | `land` (survey) | `orig` | **P0 (stub)** | `23,636 B` | `74,602 B` | `135,825 B` | `0.742` | 1 | 4 deficit(s): passages: 11 < 30; sources: 3 < 5; … |
| `dark-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `64,960 B` | `40,861 B` | `55,608 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `dark-timeline` | `timeline:cycle` | `orig` | **P2 (thin)** | `80,453 B` | `53,907 B` | `68,539 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `dark-mandala` | `diagram:mandala` | `orig` | **P2 (thin)** | `37,147 B` | `23,148 B` | `29,005 B` | `1.000` | 2 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `dark-winden` — Winden (P0, `land`, survey)

- **Directory:** `data/dark-winden/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.742` | **Size Band:** `belowP10`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Reconstructed survey of fictional Winden, Germany across its six 33-year temporal windows (1888, 1921, 1953–54, 1986–87, 2019–20, 2052–53). The northwest quadrant anchors the Winden Nuclear Power Plant, the subterranean Winden Caves passage, and the Doppler Bunker directly above the wormhole; the central and southern q…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `23,636 B` | **`74,602 B`** (p50: `135,825 B`) | **+50,966 B needed** | **FAIL** |
| `routes` | `21` | `>= 8` | ok | PASS |
| `stops` | `116` | `>= 60` | ok | PASS |
| `passages` | `11` | `>= 30` | **+19 needed** | **FAIL** |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `passages: 11 < 30`
- `sources: 3 < 5`
- `dirBytes: 23636 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 28 (14 major) · estimates: 0 · regions: 7 · titles: 5 · details: 6 · rivers: 3, hills: 2, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `season-1.json` | Season 1 (Nov 2019 · 1986 · 1953) | 8 | 51 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `season-2.json` | Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053) | 7 | 34 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `season-3.json` | Season 3 (1888 · Eva’s World · Origin World) | 6 | 31 | 0 | 4 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dark-winden` (5 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 4 places: “Railroad Bridge”, “Winden Lake”, “Bus Stop”, “Origin Tannhaus Bunker”
- **LOOK: Long note** (`2`): the note of “Jonas Kahnwald” in “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)” is 60 words ; the note of “Jonas Kahnwald” in “Season 3 (1888 · Eva’s World · Origin World)” is 53 words
- **LOOK: Jargon** (`1`): “apparatus” in 2 places: the note of “Hannah Kahnwald” in “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”, the note of “The Stranger (Jon
- **LOOK: Straight quotes** (`1`): 4 texts: “St. Christopher's Church”, “EVA'S WORLD · WORLD B”, “Michael's Grave” and 1 more

**Visual Quality & Composition Standard for `dark-winden` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `dark-winden`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dark.json`.
2. **Author routed `passages` (+19 minimum, from 11 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
3. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
4. **Meet hard historical `p25` byte floor (+50,966 B minimum, from 23,636 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
5. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Season 1 (Nov 2019 · 1986 · 1953)”, “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”, “Season 3 (1888 · Eva’s World · Origin World)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
6. **Clean up existing `tools/review.js` findings (5 total: Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `dark-genealogy` — The Winden Knot (Genealogy) (P2, `genealogy`)

- **Directory:** `data/dark-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Two kinship loops run through Winden. Separate cards show Mikkel as Michael, Jonas as Adam and the other Martha as Eva where their positions in the family change. Identity lines join ages of one person. A counterpart in another world has a different history. Dates mark selected scenes in local time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `64,960 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `9` | `>= 4` | ok | PASS |
| `stops` | `43` | `>= 20` | ok | PASS |
| `sources` | `17` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `64,960 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 55, unions: 15, houses: 7, edges: 31.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `paradoxes.json` | Paradox Loops & Dynastic Chains | 9 | 43 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dark-genealogy` (5 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 1 entry in geography.sources: 2 https://dark-netflix.fandom.com/wiki/Family_Tree ; 2 entries in the sources of “Paradox Loops & Dynastic Chains”: 0 https://dark.netflix.io/, 1 https://en.wikipedia.org/wiki/Dark_(TV_series)
- **LOOK: Long caption** (`1`): “Adam’s world (world A) · the closed four-family knot” is 8 words
- **LOOK: Jargon** (`1`): “nexus” in 2 places: “Eva’s World (World B) · Mirror Nexus”, “Eva's World (Mirror Nexus)”
- **LOOK: Straight quotes** (`1`): 1 text: “Eva's World (Mirror Nexus)”

**Visual Quality & Composition Standard for `dark-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `dark-genealogy`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dark.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `64,960 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Paradox Loops & Dynastic Chains”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (5 total: Source never cited, Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `dark-mandala` — Dark · 33-Year Triquetra & Bootstrap Mandala (P2, `diagram:mandala`)

- **Directory:** `data/dark-mandala/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:mandala`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `mrs-dalloway-mandala` (44,845 B), `middle-earth-mandala` (29,018 B)
- **Current Subtitle:** The 33-Year Luni-Solar Cycle (1888–2053), Mirror Worlds, Bootstrap Objects & Quantum Entanglement Loophole
- **Current Sheet Note:** Six dates, 33 years apart, circle Tannhaus’s bunker. Charlotte Doppler’s journey cuts across the dial. She and Elisabeth carry a baby from 2041 back to 1971. The baby is Charlotte herself.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `37,147 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `37,147 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:mandala` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `dial.phases` | Support | `6` | `>= 1` | PASS | Sequential temporal or thematic arcs along the circular dial (minimum 1; aim for 3–6). |
| `tracks` | Support | `4` | `>= 1` | PASS | Concentric or parallel rings/lanes separating actors, themes, or registers (minimum 1; aim for 3–5). |
| `nodes` | **Core** | `10` | `>= 4` | PASS | CORE (>=4): Grounded pivotal scenes, motifs, or agents placed cleanly around the mandala dial with locators. |
| `bridges` | Support | `1` | `>= 1` | PASS | Cross-track links connecting distinct concentric bands at verified turning points (minimum 1). |
| `chords` | Support | `6` | `>= 1` | PASS | Interior relational arcs linking resonant or opposing nodes across the wheel (minimum 1). |
| `callouts` | Support | `6` | `>= 1` | PASS | Grounded marginal callout notes explaining key structural turns (minimum 1; concise <45 words). |
| `panels` | Support | `3` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `legend.encodings` | Support | `5` | `>= 1` | PASS | Visual encoding legend entries mapping stroke, tint, and symbol semantics (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 8/8.

**Current `tools/review.js` Findings on `dark-mandala` (18 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`15`): “The 33-Year Luni-Solar Cycle (1888–2053), Mirror Worlds,…” is 12 words ; “At the millisecond of apocalypse, causality pauses—splitt…” is 15 words ; “Tannhaus writes his 1981 time-travel treatise by copying…” is 16 words *(+12 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`1`): the note of “ORIGIN WORLD” is 48 words
- **LOOK: Jargon** (`2`): “apparatus” in 5 places: the note of “1888”, “APPARATUS JUMP TO 1888”, the note of “APPARATUS JUMP TO 1888” and 2 more ; “ontological” in 1 place: the note of “Causal Bootstrap Knot”

**Visual Quality & Composition Standard for `dark-mandala` (`diagram:mandala`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `dark-mandala`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dark.json`.
2. **Protect hard `p25` byte floor**: currently `37,147 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (18 total: Long caption, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `dark-timeline` — The 33-Year Cycles (Timeline) (P2, `timeline:cycle`)

- **Directory:** `data/dark-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Repeating / looped temporal architecture (`timeline:cycle`): distinguishes iterations/cycles clearly while cross-linking causal echoes across loops.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`
- **Current Sheet Note:** The cave links three years separated by 33 years. Other machines, the two apocalypses and the origin-world experiment allow different crossings.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `80,453 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `49` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `24` | `>= 4` | ok | PASS |
| `routes / stops` | `28` routes / `145` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `13` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 49, tracks: 3, links: 24.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-season-1-nov-2019-1986-1953.json` | Season 1 (Nov 2019 · 1986 · 1953) | 7 | 29 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-02-season-2-june-2020-1921-1954-1987-2053.json` | Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053) | 8 | 39 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-03-season-3-1888-evas-world-origin-world.json` | Season 3 (1888 · Eva’s World · Origin World) | 13 | 77 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `dark-timeline` (7 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`3`): 3 entries in geography.sources: 2 https://dark-netflix.fandom.com/wiki/Timeline, 3 https://dark-netflix.fandom.com/wiki/Time_travel, 4 https ; 3 entries in the sources of “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”: 0 https://dark.netflix.io/, 1 https://en.wikipedia.org/wiki/ ; 3 entries in the sources of “Season 3 (1888 · Eva’s World · Origin World)”: 0 https://dark.netflix.io/, 1 https://en.wikipedia.org/wiki/Dark
- **LOOK: Long caption** (`1`): “Season 3 (1888 · Eva’s World · Origin World) · Arc” is 8 words
- **LOOK: Jargon** (`3`): “apparatus” in 6 places: “Tannhaus’s book & portable apparatus”, the note of “Tannhaus’s book & portable apparatus”, the note of “Origin Mac ; “topological” in 1 place: the note of “Bootstrap Paradox DAG” ; “witness” in 1 place: the note of “Peter Finds Mads”

**Visual Quality & Composition Standard for `dark-timeline` (`timeline:cycle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `dark-timeline`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/dark.json`.
2. **Protect hard `p25` byte floor**: currently `80,453 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 3 volume(s) currently lacking visit callouts** (“Season 1 (Nov 2019 · 1986 · 1953)”, “Season 2 (June 2020 · 1921 · 1954 · 1987 · 2053)”, “Season 3 (1888 · Eva’s World · Origin World)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (7 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/dark patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py dune-genealogy --out .scratch/benchmarks/dune-genealogy
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/memory.json`, `data/plates/memory.json`, `docs/readings/memory.md`, and every existing file in `data/dark-winden/`, `data/dark-genealogy/`, `data/dark-timeline/`, `data/dark-mandala/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/dark/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/dark-winden/`, `data/dark-genealogy/`, `data/dark-mandala/`, `data/dark-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/dark.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/dark.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: dark-winden (land)
/usr/bin/python3 tools/preview.py --spec data/dark-winden/map.json --out .scratch/dark-winden/full
/usr/bin/python3 tools/preview.py --spec data/dark-winden/map.json --crop 0,0,700,480 --out .scratch/dark-winden/nw
/usr/bin/python3 tools/preview.py --spec data/dark-winden/map.json --crop 700,0,700,480 --out .scratch/dark-winden/ne
/usr/bin/python3 tools/preview.py --spec data/dark-winden/map.json --crop 0,480,700,480 --out .scratch/dark-winden/sw
/usr/bin/python3 tools/preview.py --spec data/dark-winden/map.json --crop 700,480,700,480 --out .scratch/dark-winden/se
/usr/bin/python3 tools/preview.py dark-winden --reader --out .scratch/dark-winden/reader
# Sheet: dark-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/dark-genealogy/map.json --out .scratch/dark-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/dark-genealogy/map.json --crop 0,0,700,480 --out .scratch/dark-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/dark-genealogy/map.json --crop 700,0,700,480 --out .scratch/dark-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/dark-genealogy/map.json --crop 0,480,700,480 --out .scratch/dark-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/dark-genealogy/map.json --crop 700,480,700,480 --out .scratch/dark-genealogy/se
/usr/bin/python3 tools/preview.py dark-genealogy --reader --out .scratch/dark-genealogy/reader
# Sheet: dark-mandala (diagram:mandala)
/usr/bin/python3 tools/preview.py --spec data/dark-mandala/map.json --out .scratch/dark-mandala/full
/usr/bin/python3 tools/preview.py --spec data/dark-mandala/map.json --crop 0,0,700,480 --out .scratch/dark-mandala/nw
/usr/bin/python3 tools/preview.py --spec data/dark-mandala/map.json --crop 700,0,700,480 --out .scratch/dark-mandala/ne
/usr/bin/python3 tools/preview.py --spec data/dark-mandala/map.json --crop 0,480,700,480 --out .scratch/dark-mandala/sw
/usr/bin/python3 tools/preview.py --spec data/dark-mandala/map.json --crop 700,480,700,480 --out .scratch/dark-mandala/se
/usr/bin/python3 tools/preview.py dark-mandala --reader --out .scratch/dark-mandala/reader
# Sheet: dark-timeline (timeline:cycle)
/usr/bin/python3 tools/preview.py --spec data/dark-timeline/map.json --out .scratch/dark-timeline/full
/usr/bin/python3 tools/preview.py --spec data/dark-timeline/map.json --crop 0,0,700,480 --out .scratch/dark-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/dark-timeline/map.json --crop 700,0,700,480 --out .scratch/dark-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/dark-timeline/map.json --crop 0,480,700,480 --out .scratch/dark-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/dark-timeline/map.json --crop 700,480,700,480 --out .scratch/dark-timeline/se
/usr/bin/python3 tools/preview.py dark-timeline --reader --out .scratch/dark-timeline/reader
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
}' dark-winden dark-genealogy dark-timeline dark-mandala

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/dark-winden/map.json
/usr/bin/node tools/check.js --spec data/dark-genealogy/map.json
/usr/bin/node tools/check.js --spec data/dark-timeline/map.json
/usr/bin/node tools/check.js --spec data/dark-mandala/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/dark-winden/map.json --json
/usr/bin/node tools/review.js --spec data/dark-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/dark-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/dark-mandala/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/dark.test.js

# 8. Validate patches/dark.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/dark.json","utf8"));
if(p.group!=="dark")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/dark.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/memory.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `dark-winden` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dark-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dark-mandala` (`diagram:mandala`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `dark-timeline` (`timeline:cycle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/dark/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/dark.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/dark.json` (NEVER `tools/kit/write.js` or shared register files).
