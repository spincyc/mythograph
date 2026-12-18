# Plan 059: The Wire (`the-wire`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `059 / 146` |
| **Source Group** | `the-wire` (The Wire) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.821`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **5** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **5 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **10 file occurrence(s)** across 5 unique sheet URL(s), 5 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/the-wire.test.js`, `tests/wire-baltimore.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#the-wire`](../../docs/briefs/media.md#the-wire) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/the-wire.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/wire-baltimore/` | **P1 (thin)** | `book-01.json` (5.3 KiB), `book-02.json` (6.5 KiB), `book-03.json` (5.0 KiB), `book-04.json` (1.9 KiB), `book-05.json` (4.1 KiB), `geography.json` (162.9 KiB), `land.json` (327.1 KiB), `map.json` (0.5 KiB), `passages.json` (2.3 KiB), `places.json` (5.8 KiB) | `533,760 B` |

- **Group Focused Test(s):** `tests/the-wire.test.js`, `tests/wire-baltimore.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/the-wire.json` (write `{"group":"the-wire"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/the-wire.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`wire-baltimore`** (`land`): preserve sheet ID `wire-baltimore`, book title(s) [“Season 1”, “Season 2”, “Season 3”, “Season 4”, “Season 5”], and every valid existing ID (9 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **5 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-wire-season-1` | The Wire · Season 1 | David Simon | The Wire · HBO season 1 · Pilot draft, transcript and finale | `direct` | `wire-baltimore` / Season 1 | 17 / 17 | clean |
| 2 | `the-wire-season-2` | The Wire · Season 2 | David Simon | The Wire · HBO season 2 · Collateral Damage | `direct` | `wire-baltimore` / Season 2 | 16 / 16 | clean |
| 3 | `the-wire-season-3` | The Wire · Season 3 | David Simon | The Wire · HBO season 3 · Dead Soldiers and Moral Midgetry | `direct` | `wire-baltimore` / Season 3 | 16 / 16 | clean |
| 4 | `the-wire-season-4` | The Wire · Season 4 | David Simon | The Wire · HBO season 4 · Schools and City Hall | `direct` | `wire-baltimore` / Season 4 | 20 / 20 | clean |
| 5 | `the-wire-season-5` | The Wire · Season 5 | David Simon | The Wire · HBO season 5 · Finale shooting draft and transcript | `direct` | `wire-baltimore` / Season 5 | 19 / 19 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-wire-season-1` — *The Wire · Season 1*
- **Research question:** Who calls D’Angelo Avon’s cousin, and when does the record say nephew?
- **Current opening:** McNulty tells Phelan the two are cousins. D’Angelo asks about his uncle later in the pilot. The pilot synopsis and finale’s plea both identify him as Avon’s nephew. Unofficial transcripts cannot establish intent.
- **Stated reading limit:** The transcript preserves an inconsistency without explaining whether McNulty made a mistake or the writing changed.
- **`work.field` (clean):** `Encounters and relationships` — The Wire S01E11, The Hunt (HBO, 2002), Wallace’s phone call to Poot; checked against an unofficial transcript (unlinked print)

#### `the-wire-season-2` — *The Wire · Season 2*
- **Research question:** How do two different windows put Baltimore police to work?
- **Current opening:** In Collateral Damage, the parish dispute prompts Valchek to request a detail targeting Frank Sobotka. Separately, the ship’s position past Key Bridge during a three-hour estimate for the container deaths gives the city jurisdiction.
- **Stated reading limit:** The death estimate has uncertain endpoints. Valchek’s request supplies no evidence for the jurisdiction decision.
- **`work.field` (clean):** `Encounters and relationships` — The Wire S02E09, Stray Rounds (HBO, 2003), bar exchanges; checked against an unofficial transcript (unlinked print)

#### `the-wire-season-3` — *The Wire · Season 3*
- **Research question:** Which blocks disappear inside the Western District’s crime figures?
- **Current opening:** Colvin defends a weekly felony count in episode 3. Episode 8 pairs a reported 8% monthly decline in the Western with the Deacon’s questions about water and toilets in Hamsterdam. Quieter residential corners remain a contested reading.
- **Stated reading limit:** Neither set of blocks has its own rate here. The district figure also covers a different period from the earlier weekly count.
- **`work.field` (clean):** `Encounters and relationships` — The Wire S03E08, Moral Midgetry (HBO, 2004), appeal to Gene and monthly review; checked against an unofficial transcript (unlinked print)

#### `the-wire-season-4` — *The Wire · Season 4*
- **Research question:** How does a fight over school funding reach Colvin’s experimental classroom?
- **Current opening:** In episode 12, officials debate a $54 million shortfall. A later conversation cites $50 million as programs outside statewide testing face cuts. The unofficial transcript leaves rounding uncertain.
- **Stated reading limit:** The dialogue leaves rounding uncertain and records no payment to account for the $4 million difference.
- **`work.field` (clean):** `Kinds and names` — The Wire S04E01, Boys of Summer (HBO, 2006), pigeon discussion and Dukie’s reply to Randy; checked against an unofficial transcript (unlinked print)

#### `the-wire-season-5` — *The Wire · Season 5*
- **Research question:** Who told Whiting that Templeton’s notebook was blank?
- **Current opening:** In the finale draft and unofficial transcript, Gus says he withheld the detail and Alma says she told Whiting herself. Dukie reports a sum, but the draft shows neither the amount Prez gave him nor a purchase.
- **Stated reading limit:** Alma reports the conversation with Whiting. Templeton’s later Pulitzer gives no independent confirmation of his notes.
- **`work.field` (clean):** `Another question` — David Simon · The Wire finale shooting draft, scenes 26, 30, 41, 46, 55 and 84 (<https://community.middlebury.edu/~jmittell/The_Wire_5x10_-_-30-.pdf>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **12 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/expansion-v2/ranking-broad.json` | 25.4 KiB | JSON keys: title, targets[45], summary, confidence, traditions{5}, citations[45], candidates[45], method{4} |
| `research/expansion-v2/ranking-broad.md` | 8.7 KiB | Forty-five structural tests across five traditions · Sensitivity |
| `research/expansion-v2/the-wire.json` | 139.2 KiB | JSON keys: title, targets[1], summary, confidence, scope, sources[69], citations[69], conventions{6}, gazetteer[15], topology[18] |
| `research/expansion-v2/the-wire.md` | 19.3 KiB | The Wire · Who decides what counts? · Reading a city through a count · A family discrepancy survives revision · Where an institution can pass a cost · Plates and acceptance checks · Where does a number change its meaning? · Who can reverse a decision? · Can one report corroborate another? |
| `research/unification-deep/atlases-power.json` | 109.3 KiB | JSON keys: title, targets[31], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[49] |
| `research/unification-deep/atlases-power.md` | 25.5 KiB | Public authority · Walls, claimants, patrons, contagion and oracles · Sieges and attrition · Succession crises · Hidden patronage and conspiracies · Plague and contagion · Prophecies and self-fulfilling oracles |
| `research/unification-deep/atlases-reading.json` | 139.2 KiB | JSON keys: title, targets[38], summary, confidence, scope, baseline, registry, conventions{4}, navigation{3}, sources[59] |
| `research/unification-deep/atlases-reading.md` | 32.3 KiB | Witnesses and forms · Archives, houses, selves, maps and editorial frames · Unreliable chroniclers and forged archives · Impossible architecture and labyrinths · Divided selves, gholas and metamorphosis · In-universe maps and cartographers · Nested editorial frames |
| `research/verification/broad-expansion-oracles.json` | 343.1 KiB | JSON keys: title, targets[25], summary, confidence, wave, cohort, coverage[25], counts{13}, contract{7}, operators{9} |
| `research/verification/broad-expansion-oracles.md` | 13.3 KiB | Wave 8 starters · Verification oracles · What breaks first · Check register · Passage index · Running the table · Operators · Limits |
| `research/verification/citation-oracles.json` | 170.7 KiB | JSON keys: title, summary, targets[92], confidence, citations[23], sources[23], protocol{6}, program, inventory{3}, tests[8] |
| `research/verification/citation-oracles.md` | 11.8 KiB | Which primary links actually reach the passage? · A failure that a successful link check misses · Reproduction and acceptance · Per-sheet review queues · Completing the dialogue check for Dark · Running both expansion cohorts |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#the-wire`](../../docs/briefs/media.md#the-wire) (**The Wire**).
- **Brief header:** **Works** `the-wire-season-1` `the-wire-season-2` `the-wire-season-3` `the-wire-season-4` `the-wire-season-5` · **Sheet** `wire-baltimore` new · **Form** city map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > Baltimore from the Western District to Highlandtown, north at the top, real streets to scale. Five worlds lie on it, one for each season: the towers and the low-rises of the west side, the port and its grain pier, the free zones round Vincent Street, the school and the boarded-up row houses, the newsroom on Calvert Street. City Hall, police headquarters and the courthouse sit in the middle, a few hundred metres apart, and every season passes through them. Red dots mark the deaths the show follows. A strip inset at the bottom right runs down the river to the Key Bridge, where the second season begins.
  > **Why this one.** The show is about one city and the institutions that share it. The figure shows who held which office. Only a map shows that the dealers, the police, the union, the mayor and the paper all work within six kilometres of each other, and that the man killed in a vacant house in the west and the ship anchored past the bridge are one city’s business.
- **Composition note:** Bounds: west −76.668, east −76.555, south 39.252, north 39.312. The land fills the whole sheet at about 140 units to the kilometre. Use `map.js` with the box [14, 14, 1372, 932] and real shorelines and streets from OpenStreetMap, with its licence line. Draw only the streets the story needs at full weight: Fremont Avenue, Martin Luther King Jr. Boulevard, Pennsylvania Avenue, North Avenue, Fayette and Baltimore Streets, Calvert Street, Hanover Street and its bridge, Boston Street, Clinton Street,
- **Brief completion cues:**
  > - With the labels covered, a reader can see that the west side holds most of the red and that City Hall, headquarters and the courthouse lie within a few hundred metres of each other.
  > - Every real place in the table sits within 30 units of its coordinates.
  > - Each season lights a different part of the sheet, and season 2 lights the inset.
  > - Every est. place says “estimated” in its note.
  > - The Key Bridge is whole and the note says when it fell.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Screen / Television / Broadcast & Official Scripts/Guides**
1. **Cite broadcast episodes cleanly as unlinked primary witnesses** where no official licensed web script exists: format `Series Title, S01E01 “Episode Title” (Network, Year), as broadcast` (exact season, episode, scene/timestamp where known).
2. **Check authorized primary web sources**: official network episode guides (HBO, Netflix, BBC, Disney+/Lucasfilm), published tie-in companion books/screenplays (verify via `.scratch/depth/indexed.py <ISBN>`), creator interviews, and reputable critical episode-by-episode analyses (corroborating facts across two sources).
3. **STRICT UNLICENSED TRANSCRIPT BAN**: NEVER link to `scriptslug.com`, `springfieldspringfield.co.uk`, `thesuccessfulscreenwriter.com`, `lib.ru`, or unauthorized script/subtitle mirrors (`tests/unlinked-sources.test.js` rejects them). If an unofficial transcript was used to verify an episode detail, cite the broadcast episode unlinked and note provenance honestly in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 10 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `wire-baltimore` | data/wire-baltimore/book-01.json (“Season 1”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_1` |
| Sheet `wire-baltimore` | data/wire-baltimore/book-02.json (“Season 2”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_2` |
| Sheet `wire-baltimore` | data/wire-baltimore/book-03.json (“Season 3”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_3` |
| Sheet `wire-baltimore` | data/wire-baltimore/book-04.json (“Season 4”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_4` |
| Sheet `wire-baltimore` | data/wire-baltimore/book-05.json (“Season 5”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_5` |
| Plate `the-wire-season-1` | data/plates/media.json -> the-wire-season-1.sources[0] (1-based #1; cited by #17 (Sentencing · closing assignments: A transfer)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_1` |
| Plate `the-wire-season-2` | data/plates/media.json -> the-wire-season-2.sources[0] (1-based #1; cited by #16 (Port in a Storm · waterfront: A body recovered)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_2` |
| Plate `the-wire-season-3` | data/plates/media.json -> the-wire-season-3.sources[0] (1-based #1; cited by #16 (Mission Accomplished · aftermath: The zones dismantled)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_3` |
| Plate `the-wire-season-4` | data/plates/media.json -> the-wire-season-4.sources[0] (1-based #1; cited by #20 (Final Grades · custody: Randy and Carver)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_4` |
| Plate `the-wire-season-5` | data/plates/media.json -> the-wire-season-5.sources[0] (1-based #1; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Wire_season_5` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/the-wire.json`, create `.scratch/the-wire/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~55 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **5 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `wire-baltimore` | `land` (survey) | `orig` | **P1 (thin)** | `533,760 B` | `74,602 B` | `135,825 B` | `0.821` | 5 | 3 deficit(s): stops: 39 < 60; passages: 19 < 30; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `wire-baltimore` — Baltimore (P1, `land`, survey)

- **Directory:** `data/wire-baltimore/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.821` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** City Hall, police headquarters, the courthouse, the Sun and the grain pier stand in their real places. The towers, the Pit, the free zones, the school and the vacants stand on estimated blocks in the districts the show gives. A red mark means a death the show follows. The streets, shore and broken Western District boun…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `533,760 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `20` | `>= 8` | ok | PASS |
| `stops` | `39` | `>= 60` | **+21 needed** | **FAIL** |
| `passages` | `19` | `>= 30` | **+11 needed** | **FAIL** |
| `sources` | `7` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `stops: 39 < 60`
- `passages: 19 < 30`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 9 (7 major) · estimates: 20 · regions: 6 · titles: 79 · details: 0 · rivers: 3, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Season 1 | 4 | 10 | 10 | 9 | Populated (verify full-arc & ending) |
| `book-02.json` | Season 2 | 7 | 11 | 11 | 5 | Populated (verify full-arc & ending) |
| `book-03.json` | Season 3 | 4 | 8 | 8 | 9 | Populated (verify full-arc & ending) |
| `book-04.json` | Season 4 | 1 | 3 | 3 | 3 | Populated (verify full-arc & ending) |
| `book-05.json` | Season 5 | 4 | 7 | 7 | 6 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `wire-baltimore` (4 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 1 of 4 in “Season 1”: Bunk takes a call ; 4 of 7 in “Season 2”: Two windows, The union’s last hope, The Greeks, The men on the quay ; 2 of 4 in “Season 3”: Royce weighs his options, B & B Enterprises *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `wire-baltimore` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `wire-baltimore`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/the-wire.json`.
2. **Expand grounded stops (+21 minimum, from 39 to >=60)**: add genuine named waypoints visited along character journeys, ensuring balanced distribution across all volumes (especially middle, climax, and ending) and populating `route.visits` with stable `id`, exact `locator`, plain `<45`-word `note`, and valid 0-based `refs`.
3. **Author routed `passages` (+11 minimum, from 19 to >=30)**: connect journey legs along real roads, sea lanes, rivers, corridors, stairs, or star lanes so routes curve naturally round terrain/walls instead of cutting straight across impassable space. Every passage must be distinct.
4. **Protect hard `p25` byte floor**: currently `533,760 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
5. **Clean up existing `tools/review.js` findings (4 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/the-wire.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/the-wire.json` **COMPLETELY REPLACES** the work's object in `data/plates/media.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `the-wire-season-1` (`data/plates/media.json`)
- **Current metrics:** 17 events, 5 sources, 6 places, 0 routes, 7 links.
- **Current `focus`:** D’Angelo’s chess lesson gives the detail a rival diagram of power. Even the investigators’ first report of his kinship needs correction.
- **Current `limit`:** A courthouse account calls D’Angelo a cousin. The later identification as nephew supplies the family link. Episode guides and dialogue transcripts supply selected scenes.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Wire_season_1`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-wire-season-2` (`data/plates/media.json`)
- **Current metrics:** 16 events, 3 sources, 5 places, 1 routes, 8 links.
- **Current `focus`:** Two windows decide what the police pursue. A gift to a church starts a feud while a narrow interval decides who must take the deaths aboard ship.
- **Current `limit`:** The church and the docks are separate institutions. Philadelphia is an investigative destination, and no reconstructed shipping track connects the ports. Episode guides and dialogue transcripts supply selected scenes.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Wire_season_2`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-wire-season-3` (`data/plates/media.json`)
- **Current metrics:** 16 events, 5 sources, 6 places, 0 routes, 7 links.
- **Current `focus`:** A weekly demand for lower figures pushes the Western toward an experiment whose cost the Deacon measures in missing services.
- **Current `limit`:** The area called Hamsterdam comprises several zones. Their boundaries and the routes of displaced dealers cannot be read from a district count. Episode guides and dialogue transcripts supply selected scenes.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Wire_season_3`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-wire-season-4` (`data/plates/media.json`)
- **Current metrics:** 20 events, 7 sources, 5 places, 0 routes, 9 links.
- **Current `focus`:** Randy’s business arithmetic and the city’s deficit figures expose two ways of teaching numbers. A round figure later obscures the exact amount first discussed.
- **Current `limit`:** The school experiment and the regular classroom remain separate. The two deficit figures belong to different exchanges. Episode guides and dialogue transcripts supply selected scenes.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Wire_season_4`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-wire-season-5` (`data/plates/media.json`)
- **Current metrics:** 19 events, 7 sources, 4 places, 0 routes, 6 links.
- **Current `focus`:** The newspaper’s account of a call depends on notes no colleague can find. The supposed source of a crime story turns out to be its author.
- **Current `limit`:** Closing montage references follow the green revision script. The amount and use of money Dukie obtains from Prez remain uncertain. Episode guides and dialogue transcripts supply selected scenes.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/The_Wire_season_5`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/the-wire patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/wire-baltimore/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/the-wire/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/wire-baltimore/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/the-wire.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/the-wire.test.js`, `tests/wire-baltimore.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: wire-baltimore (land)
/usr/bin/python3 tools/preview.py --spec data/wire-baltimore/map.json --out .scratch/wire-baltimore/full
/usr/bin/python3 tools/preview.py --spec data/wire-baltimore/map.json --crop 0,0,700,480 --out .scratch/wire-baltimore/nw
/usr/bin/python3 tools/preview.py --spec data/wire-baltimore/map.json --crop 700,0,700,480 --out .scratch/wire-baltimore/ne
/usr/bin/python3 tools/preview.py --spec data/wire-baltimore/map.json --crop 0,480,700,480 --out .scratch/wire-baltimore/sw
/usr/bin/python3 tools/preview.py --spec data/wire-baltimore/map.json --crop 700,480,700,480 --out .scratch/wire-baltimore/se
/usr/bin/python3 tools/preview.py wire-baltimore --reader --out .scratch/wire-baltimore/reader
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
}' wire-baltimore

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/wire-baltimore/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/wire-baltimore/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/the-wire.test.js
/usr/bin/node --test tests/wire-baltimore.test.js

# 8. Validate patches/the-wire.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/the-wire.json","utf8"));
if(p.group!=="the-wire")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/the-wire.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `wire-baltimore` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `the-wire-season-1`:** Complete replacement plate submitted in `patches/the-wire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-wire-season-2`:** Complete replacement plate submitted in `patches/the-wire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-wire-season-3`:** Complete replacement plate submitted in `patches/the-wire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-wire-season-4`:** Complete replacement plate submitted in `patches/the-wire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-wire-season-5`:** Complete replacement plate submitted in `patches/the-wire.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Evidence & arc integrity:** `.scratch/the-wire/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/the-wire.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/the-wire.json` (NEVER `tools/kit/write.js` or shared register files).
