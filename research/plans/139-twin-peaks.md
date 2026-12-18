# Plan 139: Twin Peaks, Fire Walk with Me and The Return (`twin-peaks`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `139 / 146` |
| **Source Group** | `twin-peaks` (Twin Peaks, Fire Walk with Me and The Return) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `1.000`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **4 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **10 file occurrence(s)** across 3 unique sheet URL(s), 4 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/twin-peaks.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#twin-peaks`](../../docs/briefs/media.md#twin-peaks) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/twin-peaks.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/twin-peaks/` | **P2 (thin)** | `book-01.json` (10.9 KiB), `book-02.json` (5.9 KiB), `book-03.json` (6.8 KiB), `book-04.json` (7.6 KiB), `geography.json` (289.3 KiB), `land.json` (6.2 KiB), `map.json` (0.4 KiB), `passages.json` (6.3 KiB), `places.json` (6.4 KiB) | `348,077 B` |

- **Group Focused Test(s):** `tests/twin-peaks.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/twin-peaks.json` (write `{"group":"twin-peaks"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/twin-peaks.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`twin-peaks`** (`land`): preserve sheet ID `twin-peaks`, book title(s) [“Season 1”, “Season 2”, “Fire Walk with Me”, “The Return”], and every valid existing ID (5 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `twin-peaks-season-1` | Twin Peaks · Season 1 | Mark Frost and David Lynch | Twin Peaks · US season 1 · Eight broadcast slots including the pilot | `direct` | `twin-peaks` / Season 1 | 13 / 13 | clean |
| 2 | `twin-peaks-season-2` | Twin Peaks · Season 2 | Mark Frost and David Lynch | Twin Peaks · Season 2 · Finale also numbered Episode 29 and TV slot 30 | `direct` | `twin-peaks` / Season 2 | 30 / 30 | clean |
| 3 | `twin-peaks-fire-walk-with-me` | Twin Peaks · Fire Walk with Me | David Lynch and Robert Engels | 1992 feature · Shooting script and finished film | `direct` | `twin-peaks` / Fire Walk with Me | 8 / 8 | clean |
| 4 | `twin-peaks-the-return` | Twin Peaks · The Return | Mark Frost and David Lynch | Twin Peaks · The Return · 18 parts | `direct` | `twin-peaks` / The Return | 50 / 50 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `twin-peaks-season-1` — *Twin Peaks · Season 1*
- **Research question:** Who first names Laura on the shore, and who can pass for her later?
- **Current opening:** In US pilot transcripts Pete reports an unnamed body. Hayward says Laura, then Truman gives her full name. Episode summaries distinguish the lookalike in Cooper’s dream from Maddy’s deliberate impersonation.
- **Stated reading limit:** Cooper’s dream also features a resemblance. It cannot identify the figure in the dream as Maddy.
- **`work.field` (clean):** `Kinds and names` — Twin Peaks, US pilot (ABC, 1990), arrival, hospital corridor and logging road; checked against an unofficial transcript (unlinked print)

#### `twin-peaks-season-2` — *Twin Peaks · Season 2*
- **Research question:** What does the Great Northern mirror tell us that the question about Annie cannot?
- **Current opening:** The finale transcript separates the bedside inquiry from the laughing repetitions after the request to brush his teeth. The episode guide supplies BOB’s reflection. The words alone cannot identify the speaker.
- **Stated reading limit:** The wording alone cannot distinguish Cooper from his double or explain the passage from the Lodge to the hotel.
- **`work.field` (clean):** `Kinds and names` — Twin Peaks S02E17, Wounds and Scars (ABC, 1991), Stop Ghostwood benefit; checked against an unofficial transcript (unlinked print)

#### `twin-peaks-fire-walk-with-me` — *Twin Peaks · Fire Walk with Me*
- **Research question:** Where does the murder investigation leave Laura, and where does the film leave her?
- **Current opening:** Screenplay scenes 226–227 follow Leland carrying Laura from the train car and lowering her into the river. The feature synopsis closes with Laura seeing an angel beside Cooper. The shooting script omits that vision.
- **Stated reading limit:** The shooting script omits this vision. Its place at the end of the feature assigns it no date in the investigation.
- **`work.field` (clean):** `Encounters and relationships` — Steven Miller, Twin Peaks Blog · Drug Deal Woods, screenplay and film comparison (<https://twinpeaksblog.com/2019/11/01/twin-peaks-location-drug-deal-at-midnight/>)

#### `twin-peaks-the-return` — *Twin Peaks · The Return*
- **Research question:** Why does Cooper lose Laura twice on screen when the shore changes only once?
- **Current opening:** The transcripts and paired frames show Laura slipping from Cooper’s grasp after Sarah attacks the portrait in Part 17. Part 18 repeats the loss after Dougie comes home.
- **Stated reading limit:** The repeated forest scene gives no second change on the shore. The last call of Laura’s name leaves Carrie’s identity and the year unresolved.
- **`work.field` (clean):** `Development and transformation` — Offscreen · Part 8, 1956 desert and bedroom sequence · film criticism (<https://offscreen.com/view/twin-peaks-the-return-part-8-the-western-science-fiction-and-big-bomb/1000>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **2 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/scenes-v2/twin-peaks.json` | 73.5 KiB | JSON keys: id, title, summary, confidence, targets[6], baseline, access{5}, sources{12}, viewing[49], key{7} |
| `research/scenes-v2/twin-peaks.md` | 6.4 KiB | Twin Peaks / The house at the end of the road · Which episode is this? · Four ways to move through time · Build three plates · Replay |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#twin-peaks`](../../docs/briefs/media.md#twin-peaks) (**Twin Peaks**).
- **Brief header:** **Works** `twin-peaks-season-1` `twin-peaks-season-2` `twin-peaks-fire-walk-with-me` `twin-peaks-the-return` · **Sheet** `twin-peaks` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > A logging town in a valley between two mountains, with the dark forest pressing in from the east. A dashed line along the top is the Canadian border, and a dashed line down the right is the Idaho line. Between the town and Idaho lie a cabin, a train car and a rail bridge, the places of the night Laura Palmer died. Deep in the forest is a ring of twelve sycamores. A thin red thread runs from it to a panel at the right, where the same ring opens into a room of red curtains on a zigzag floor. Below that panel, a small map of the United States shows where the story goes when it leaves.
  > **Why this one.** Cooper names the town by its distances on his first morning: “Five miles south of the Canadian border, twelve miles west of the state line.” Those two lines are the frame. The woods are the other half of the town, and the Red Room is reached on foot from them. Nothing else in the show is red like that room, so the sheet keeps red for it alone.
- **Composition note:** Main map 14, 14, 1016, 932, north at the top. Scale 55 units to the mile. Everything on it is an estimate except the two stated distances.
- **Brief completion cues:**
  > - The border is 275 units above the town centre and the state line 660 units to its right.
  > - Red appears only in the Red Room, on the grove’s curtain and on the thread between them.
  > - “Laura’s last night” runs east from the highway, to the cabin and the train car, and back west down the river to the shore.
  > - Each of the four volumes lights a different set, and The Return lights the Elsewhere map most.
  > - With the labels covered, a viewer can find the hotel over the falls, the ring of trees and the zigzag floor.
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
| Sheet `twin-peaks` | data/twin-peaks/book-01.json (“Season 1”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes` |
| Sheet `twin-peaks` | data/twin-peaks/book-02.json (“Season 2”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twin_Peaks_season_3` |
| Sheet `twin-peaks` | data/twin-peaks/book-02.json (“Season 2”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes` |
| Sheet `twin-peaks` | data/twin-peaks/book-03.json (“Fire Walk with Me”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me` |
| Sheet `twin-peaks` | data/twin-peaks/book-04.json (“The Return”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twin_Peaks_season_3` |
| Plate `twin-peaks-fire-walk-with-me` | data/plates/media.json -> twin-peaks-fire-walk-with-me.sources[1] (1-based #2; cited by #1 (1992 feature: A ring traced), #2 (1992 feature: Jeffries returns)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me#Deer_Meadow_Prologue` |
| Plate `twin-peaks-fire-walk-with-me` | data/plates/media.json -> twin-peaks-fire-walk-with-me.sources[2] (1-based #3; cited by #3 (1992 feature: A diary entrusted), #4 (1992 feature: At the window), #5 (1992 feature: A visitor with a message), #6 (1992 feature: Laura takes the ring), #8 (1992 feature: A closing vision)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me#The_Last_Seven_Days_of_Laura_Palmer` |
| Plate `twin-peaks-season-1` | data/plates/media.json -> twin-peaks-season-1.sources[1] (1-based #2; cited by #3 (S1 E1 · Pilot: A linked case), #4 (S1 E1 · Pilot: Half a locket), #5 (S1 E2 · Traces to Nowhere: Hotel encounter), #6 (S1 E3 · Zen, or the Skill to Catch a Killer: The bottle test), #7 (S1 E3 · Zen, or the Skill to Catch a Killer: A whisper), #8 (S1 E4 · Rest in Pain: A cousin arrives), #9 (S1 E5 · The One-Armed Man: The one-armed man), #10 (S1 E6 · Cooper's Dreams: Bird and chip), #11 (S1 E7 · Realization Time: A double for Laura), #12 (S1 E8 · The Last Evening: The mill burns), #13 (S1 E8 · The Last Evening: A message unread)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes` |
| Plate `twin-peaks-season-2` | data/plates/media.json -> twin-peaks-season-2.sources[1] (1-based #2; cited by #1 (S2 E1 · May The Giant Be With You: Three clues), #2 (S2 E2 · Coma: A delivery), #3 (S2 E3 · The Man Behind The Glass: Letters compared), #4 (S2 E4 · Laura's Secret Diary: A guarded diary), #5 (S2 E5 · The Orchids Curse: Audrey sought), #6 (S2 E6 · Demons: The diary withheld), #7 (S2 E7 · Lonely Souls: Pages restored), #8 (S2 E7 · Lonely Souls: A warning), #9 (S2 E7 · Lonely Souls: Maddy’s death), #10 (S2 E8 · Drive with a Dead Girl: Reflection), #11 (S2 E9 · Arbitrary Law: A missing page), #12 (S2 E9 · Arbitrary Law: Whisper remembered), #13 (S2 E9 · Arbitrary Law: Custody), #14 (S2 E10 · Dispute Between Brothers: An explanation offered), #15 (S2 E11 · Masked Ball: Lodge lore), #16 (S2 E12 · The Black Widow: Tire marks), #17 (S2 E13 · Checkmate: A vision), #18 (S2 E14 · Double Play: Caroline’s case), #19 (S2 E15 · Slaves and Masters: A forced poem), #20 (S2 E16 · The Condemned Woman: Shooter named), #21 (S2 E17 · Wounds and Scars: Annie arrives), #22 (S2 E18 · On the Wings of Love: A concealed listener), #23 (S2 E19 · Variations and Revelations: Owl Cave), #24 (S2 E20 · The Path to the Black Lodge: A blank certificate), #25 (S2 E21 · Miss Twin Peaks: A planetary opening), #26 (S2 E21 · Miss Twin Peaks: Pageant interrupted), #27 (S2 E22 · Beyond Life and Death: Beyond the curtains), #28 (S2 E22 · Beyond Life and Death: A promised interval), #30 (S2 E22 · Beyond Life and Death: Mirror broken)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes` |
| Plate `twin-peaks-the-return` | data/plates/media.json -> twin-peaks-the-return.sources[1] (1-based #2; cited by #1 (Part 1: Numbers and names), #2 (Part 1: The glass box), #3 (Part 1: A divided body), #4 (Part 2: A condition of return), #5 (Part 2: The box revisited), #6 (Part 3: A lever), #7 (Part 3: Dougie dissolves), #8 (Part 3: A replacement), #9 (Part 4: Welcomed home), #10 (Part 4: A disputed agent), #11 (Part 5: A wedding ring), #12 (Part 5: A key mailed), #13 (Part 6: A pattern), #14 (Part 6: Hidden pages), #15 (Part 7: Annie’s warning), #16 (Part 7: Diane objects), #17 (Part 8: The test), #18 (Part 8: A golden image), #19 (Part 8: Broadcast), #20 (Part 9: A prepared message), #21 (Part 10: A threatened witness), #22 (Part 11: Becky’s parents), #23 (Part 11: Coordinates), #24 (Part 12: Billy sought), #25 (Part 13: Ray confronted), #26 (Part 14: Naido found), #27 (Part 14: Andy’s images), #28 (Part 15: A mechanical encounter), #29 (Part 15: A name on television), #30 (Part 16: A claim of kinship), #31 (Part 16: Cooper remembers), #32 (Part 16: A copy identified), #33 (Part 16: Dance interrupted), #34 (Part 17: Two Coopers), #35 (Part 17: A shattered orb), #36 (Part 17: Naido revealed), #37 (Part 17: The hotel door), #38 (Part 17: An intervention), #39 (Part 17: A changed shore), #40 (Part 17: Portrait struck), #42 (Part 18: Another homecoming), #44 (Part 18: A crossing), #45 (Part 18: Richard and Linda), #46 (Part 18: A waitress sought), #47 (Part 18: Carrie agrees), #50 (Part 18: The whisper returns)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Twin_Peaks_season_3` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/twin-peaks.json`, create `.scratch/twin-peaks/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~26 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **4 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `twin-peaks` | `land` | `orig` | **P2 (thin)** | `348,077 B` | `74,602 B` | `135,825 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `twin-peaks` — Twin Peaks (P2, `land`)

- **Directory:** `data/twin-peaks/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Cooper gives the two distances in the pilot. They set the scale of the valley. The Great Northern stands above White Tail Falls, the mill by Black Lake Falls and the Roadhouse near the welcome sign. Positions are estimates. The railway, the rivers and most streets around the Double R are guesses. The town appears four …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `348,077 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `17` | `>= 8` | ok | PASS |
| `stops` | `59` | `>= 40` | ok | PASS |
| `passages` | `41` | `>= 18` | ok | PASS |
| `sources` | `20` | `>= 5` | ok | PASS |
| `relief` | `12` | `>= 6` | ok | PASS |
| `coastVertices` | inland (0 coast polygons) | `>= 5` if coastal | n/a | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 5 (3 major) · estimates: 39 · regions: 7 · titles: 85 · details: 0 · rivers: 2, hills: 6, ridges: 4.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Season 1 | 6 | 21 | 21 | 21 | Populated (verify full-arc & ending) |
| `book-02.json` | Season 2 | 3 | 11 | 11 | 12 | Populated (verify full-arc & ending) |
| `book-03.json` | Fire Walk with Me | 4 | 13 | 13 | 10 | Populated (verify full-arc & ending) |
| `book-04.json` | The Return | 4 | 14 | 14 | 19 | Populated (verify full-arc & ending) |

**Current `tools/review.js` Findings on `twin-peaks` (1 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 1 of 4 in “Fire Walk with Me”: Teresa Banks

**Visual Quality & Composition Standard for `twin-peaks` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `twin-peaks`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/twin-peaks.json`.
2. **Protect hard `p25` byte floor**: currently `348,077 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (1 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/twin-peaks.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/twin-peaks.json` **COMPLETELY REPLACES** the work's object in `data/plates/media.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `twin-peaks-fire-walk-with-me` (`data/plates/media.json`)
- **Current metrics:** 8 events, 4 sources, 7 places, 1 routes, 8 links.
- **Current `focus`:** The ring links the Deer Meadow inquiry to Laura’s last night. Her diary can preserve a message about a future Cooper before the pilot’s investigators arrive.
- **Current `limit`:** The theatrical feature excludes The Missing Pieces. The river is located from the screenplay, the angel from the finished-film account.
- **Blocked URLs to eradicate (2):** `https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me#Deer_Meadow_Prologue`, `https://en.wikipedia.org/wiki/Twin_Peaks:_Fire_Walk_with_Me#The_Last_Seven_Days_of_Laura_Palmer`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `twin-peaks-season-1` (`data/plates/media.json`)
- **Current metrics:** 13 events, 3 sources, 8 places, 1 routes, 7 links.
- **Current `focus`:** An unnamed body is identified in stages. The search moves from objects at a railway carriage to a cousin able to stand in for the victim.
- **Current `limit`:** US pilot counted as episode one. Guide and transcription distinguish the physical investigation from Cooper’s dream.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `twin-peaks-season-2` (`data/plates/media.json`)
- **Current metrics:** 30 events, 3 sources, 12 places, 1 routes, 6 links.
- **Current `focus`:** Two mirrors show BOB, once while Leland adjusts his tie and again beside a familiar face in the Great Northern. The second reflection leaves the returning figure in question.
- **Current `limit`:** Episode numbers count the season separately. The diary and Lodge passages carry information between witnesses with very different kinds of access.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/List_of_Twin_Peaks_episodes`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `twin-peaks-the-return` (`data/plates/media.json`)
- **Current metrics:** 50 events, 4 sources, 27 places, 2 routes, 26 links.
- **Current `focus`:** The shore loses its body before Cooper loses Laura in the woods. Part 18 repeats that disappearance, then sends Cooper and Carrie to a door where even the family names change.
- **Current `limit`:** Screen events in part order. Manufactured people, possible counterparts and names on a note remain distinct. The time and identity of the final household stay open.
- **Blocked URLs to eradicate (1):** `https://en.wikipedia.org/wiki/Twin_Peaks_season_3`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/twin-peaks patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/twin-peaks/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/twin-peaks/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/twin-peaks/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/twin-peaks.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/twin-peaks.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: twin-peaks (land)
/usr/bin/python3 tools/preview.py --spec data/twin-peaks/map.json --out .scratch/twin-peaks/full
/usr/bin/python3 tools/preview.py --spec data/twin-peaks/map.json --crop 0,0,700,480 --out .scratch/twin-peaks/nw
/usr/bin/python3 tools/preview.py --spec data/twin-peaks/map.json --crop 700,0,700,480 --out .scratch/twin-peaks/ne
/usr/bin/python3 tools/preview.py --spec data/twin-peaks/map.json --crop 0,480,700,480 --out .scratch/twin-peaks/sw
/usr/bin/python3 tools/preview.py --spec data/twin-peaks/map.json --crop 700,480,700,480 --out .scratch/twin-peaks/se
/usr/bin/python3 tools/preview.py twin-peaks --reader --out .scratch/twin-peaks/reader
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
}' twin-peaks

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/twin-peaks/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/twin-peaks/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/twin-peaks.test.js

# 8. Validate patches/twin-peaks.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/twin-peaks.json","utf8"));
if(p.group!=="twin-peaks")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/twin-peaks.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `twin-peaks` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `twin-peaks-fire-walk-with-me`:** Complete replacement plate submitted in `patches/twin-peaks.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `twin-peaks-season-1`:** Complete replacement plate submitted in `patches/twin-peaks.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `twin-peaks-season-2`:** Complete replacement plate submitted in `patches/twin-peaks.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `twin-peaks-the-return`:** Complete replacement plate submitted in `patches/twin-peaks.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Evidence & arc integrity:** `.scratch/twin-peaks/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/twin-peaks.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/twin-peaks.json` (NEVER `tools/kit/write.js` or shared register files).
