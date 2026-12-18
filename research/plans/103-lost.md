# Plan 103: Lost (`lost`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `103 / 146` |
| **Source Group** | `lost` (Lost) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `media` / Stage & screen |
| **Open Waves** | `depth` |
| **Works in Group** | **6** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **6 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/media.json`) |
| **Blocked Citations to Eradicate** | **46 file occurrence(s)** across 15 unique sheet URL(s), 6 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/lost.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/media.md#lost`](../../docs/briefs/media.md#lost) |
| **Readings Guide** | `docs/readings/media.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/lost.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/lost/` | **P2 (thin)** | `book-01.json` (7.8 KiB), `book-02.json` (10.0 KiB), `book-03.json` (10.4 KiB), `book-04.json` (4.8 KiB), `book-05.json` (6.4 KiB), `book-06.json` (6.7 KiB), `geography.json` (64.4 KiB), `land.json` (9.1 KiB), `map.json` (0.5 KiB), `passages.json` (8.8 KiB), `places.json` (6.3 KiB) | `138,287 B` |
| `data/lost-below/` | **P1 (thin)** | `book-01.json` (2.2 KiB), `book-02.json` (6.3 KiB), `book-03.json` (3.1 KiB), `book-04.json` (2.1 KiB), `book-05.json` (5.5 KiB), `book-06.json` (3.7 KiB), `geography.json` (152.5 KiB), `map.json` (0.5 KiB), `passages.json` (3.5 KiB), `places.json` (4.4 KiB) | `188,150 B` |

- **Group Focused Test(s):** `tests/lost.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/lost.json` (write `{"group":"lost"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/media.json`, `data/works/media.json`, `docs/readings/media.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/lost.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`lost`** (`land`): preserve sheet ID `lost`, book title(s) [“Season 1”, “Season 2”, “Season 3”, “Season 4”, “Season 5”, “Season 6”], and every valid existing ID (17 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`lost-below`** (`elevation`): preserve sheet ID `lost-below`, book title(s) [“Season 1”, “Season 2”, “Season 3”, “Season 4”, “Season 5”, “Season 6”], and every valid existing ID (7 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **6 work(s)** in subject `media`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `lost-season-1` | Lost · Season 1 | Jeffrey Lieber, J. J. Abrams and Damon Lindelof | Lost · Season 1 · Pilot and Walkabout | `direct` | `lost` / Season 1 | 31 / 31 | clean |
| 2 | `lost-season-2` | Lost · Season 2 | Jeffrey Lieber, J. J. Abrams and Damon Lindelof | Lost · Season 2 · Split finale | `direct` | `lost` / Season 2 | 29 / 29 | clean |
| 3 | `lost-season-3` | Lost · Season 3 | Jeffrey Lieber, J. J. Abrams and Damon Lindelof | Lost · Season 3 · A Tale of Two Cities | `direct` | `lost` / Season 3 | 28 / 28 | clean |
| 4 | `lost-season-4` | Lost · Season 4 | Jeffrey Lieber, J. J. Abrams and Damon Lindelof | Lost · Season 4 · Ji Yeon | `direct` | `lost` / Season 4 | 21 / 21 | clean |
| 5 | `lost-season-5` | Lost · Season 5 | Jeffrey Lieber, J. J. Abrams and Damon Lindelof | Lost · Season 5 · Namaste | `direct` | `lost` / Season 5 | 27 / 27 | clean |
| 6 | `lost-season-6` | Lost · Season 6 | Jeffrey Lieber, J. J. Abrams and Damon Lindelof | Lost · Season 6 · LA X through The End, split order | `direct` | `lost` / Season 6 | 28 / 28 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `lost-season-1` — *Lost · Season 1*
- **Research question:** Why does a twitch of Locke’s toes mean more the second time we see it?
- **Current opening:** The pilot draft and transcript agree that Jack meets a Labrador before reaching the wreck but disagree on its color. The Walkabout transcript repeats Locke’s toe movement after revealing his wheelchair.
- **Stated reading limit:** The replay changes what we know about one crash. It leaves the cause of Locke’s recovery unexplained.
- **`work.field` (clean):** `Encounters and relationships` — Shriftweb · Walkabout fan transcript, teaser, Act One and closing tag (<https://lost.shriftweb.org/scripts/104.html>)

#### `lost-season-2` — *Lost · Season 2*
- **Research question:** Which of the Swan’s two missed resets does Desmond connect to Flight 815?
- **Current opening:** In the episode 7 transcript Eko brings Zack ashore first and returns for Emma at Zack’s call. Ana Lucia revives her. In the finale summaries Desmond links his earlier missed reset to the crash. The summaries leave the cut between parts unclear.
- **Stated reading limit:** Desmond supplies the link to the crash. The summaries leave the break between the two finale parts unclear.
- **`work.field` (clean):** `Encounters and relationships` — Forever Dreaming · S02E14 One of Them, tent and jungle transcript (<https://transcripts.foreverdreaming.org/viewtopic.php?t=64476>)

#### `lost-season-3` — *Lost · Season 3*
- **Research question:** How does an argument at Juliet’s book club connect the two beaches of Flight 815?
- **Current opening:** The transcript labels Ben’s lines as Gale’s. After the house shakes and the plane breaks apart, he sends Goodwin toward the tail and Ethan toward the fuselage. The directions identify Stephen King. Only the guide names Carrie.
- **Stated reading limit:** The transcript calls Ben “Gale” and gives destinations only. The guide supplies the book title Carrie.
- **`work.field` (clean):** `Encounters and relationships` — Lost S03E12, Par Avion (ABC, 2007), beach picnic and tag confirmation; checked against an unofficial transcript (unlinked print)

#### `lost-season-4` — *Lost · Season 4*
- **Research question:** Why does Jin’s ringing phone sound like an answer to Sun’s plea?
- **Current opening:** In Ji Yeon the transcript cuts from Sun asking for Jin to his dash for a taxi. He delivers Paik’s gift for the ambassador’s grandson. The directions support a ribbon choice but leave its color and any earlier attachment unspecified.
- **Stated reading limit:** No call between these wards is established. The directions leave the ribbon’s color and earlier attachment unspecified.
- **`work.field` (clean):** `Kinds and names` — Forever Dreaming · S04E02 Confirmed Dead, Medenine excavation · fan transcript (<https://transcripts.foreverdreaming.org/viewtopic.php?p=178691>)

#### `lost-season-5` — *Lost · Season 5*
- **Research question:** Which fellow travelers on Flight 316 can Sun spot in a thirty-year-old photograph?
- **Current opening:** The Namaste transcript names Jack, Kate and Hurley in the recruit photograph. Vilcek catalogue item 43 places the pose before Sayid reaches the barracks. The finale transcript gives cut order without establishing simultaneity or possession.
- **Stated reading limit:** Sayid is in 1977 despite his absence from the photograph. The prop’s production date belongs to a separate calendar.
- **`work.field` (clean):** `Encounters and relationships` — Forever Dreaming · The Incident part 1, opening beach directions and dialogue · transcript (<https://transcripts.foreverdreaming.org/viewtopic.php?t=64703>)

#### `lost-season-6` — *Lost · Season 6*
- **Research question:** How can Flight 815 land in Los Angeles without undoing the crash?
- **Current opening:** Recaps pair the landing with the ruined Swan. In the church transcript Christian distinguishes deaths before and after Jack’s. The empty wreckage in the credits explains a viewer’s doubt about survival, while the creators affirm the island events.
- **Stated reading limit:** The reunion has no calendar year. The opening leaves any causal link between the Swan and the landing unproven.
- **`work.field` (clean):** `Encounters and relationships` — The Script Savant · The End screenplay, scenes 23–25 and 165 (<https://thescriptsavant.com/tv/Lost_6x17-18_-_The_End.pdf>)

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
| `research/scenes-v2/lost.json` | 95.6 KiB | JSON keys: id, title, summary, confidence, targets[6], baseline, sources[9], catalogueConflict{5}, readingIndex[121], sameDate[8] |
| `research/scenes-v2/lost.md` | 6.9 KiB | Lost / Two flights, three clocks and a borrowed face · Which episode does the link open? · Four comparisons for the reader · Build three linked views · Source limits and replay |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/media.md#lost`](../../docs/briefs/media.md#lost) (**Lost**).
- **Brief header:** **Works** `lost-season-1` `lost-season-2` `lost-season-3` `lost-season-4` `lost-season-5` `lost-season-6` · **Sheet** `lost` new · **Form** map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > The whole island, north at the top, filling the middle of the sheet, with one aeroplane lying across it in three pieces. The tail is on the north-east shore, the cockpit is in the trees, the fuselage is on the south-west beach. Every station, ruin and camp the show visits is in its place, and each season lights a different walk across the same ground.
  > **Why this one.** Six seasons argue about where things are. People walk for days to find a door in the ground. The show never prints a full map on screen except in the notes of Danielle Rousseau and on the back of a blast door, and the two do not agree. A sheet that puts everything in one place, and is honest about what is a guess, is what a viewer has wanted since 2004.
- **Composition note:** One map and two insets at larger scales. Write “Scales differ” under the title.
- **Brief completion cues:**
  > - The three orange pieces of one plane are the first thing seen.
  > - Each of the six volumes lights a different part of the island, and season 1 lights the smallest.
  > - The distance from the beach camp to the hatch is one mile on both the map and the inset.
  > - Every place in the tables is drawn, with an episode number in its note.
  > - The western bay, the Bay of Crabs and the crater headland can be named from their shapes.
  > - No journey crosses a mountain range in a straight line.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Screen / Television / Broadcast & Official Scripts/Guides**
1. **Cite broadcast episodes cleanly as unlinked primary witnesses** where no official licensed web script exists: format `Series Title, S01E01 “Episode Title” (Network, Year), as broadcast` (exact season, episode, scene/timestamp where known).
2. **Check authorized primary web sources**: official network episode guides (HBO, Netflix, BBC, Disney+/Lucasfilm), published tie-in companion books/screenplays (verify via `.scratch/depth/indexed.py <ISBN>`), creator interviews, and reputable critical episode-by-episode analyses (corroborating facts across two sources).
3. **STRICT UNLICENSED TRANSCRIPT BAN**: NEVER link to `scriptslug.com`, `springfieldspringfield.co.uk`, `thesuccessfulscreenwriter.com`, `lib.ru`, or unauthorized script/subtitle mirrors (`tests/unlinked-sources.test.js` rejects them). If an unofficial transcript was used to verify an episode detail, cite the broadcast episode unlinked and note provenance honestly in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 46 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `lost` | data/lost/book-01.json (“Season 1”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Exodus_(Lost)` |
| Sheet `lost` | data/lost/book-02.json (“Season 2”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_48_Days` |
| Sheet `lost` | data/lost/book-02.json (“Season 2”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Live_Together,_Die_Alone` |
| Sheet `lost` | data/lost/book-03.json (“Season 3”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Tale_of_Two_Cities_(Lost)` |
| Sheet `lost` | data/lost/book-03.json (“Season 3”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Through_the_Looking_Glass_(Lost)` |
| Sheet `lost` | data/lost/book-04.json (“Season 4”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/There%27s_No_Place_Like_Home_(Lost)` |
| Sheet `lost` | data/lost/book-05.json (“Season 5”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Incident_(Lost)` |
| Sheet `lost` | data/lost/book-06.json (“Season 6”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_End_(Lost)` |
| Sheet `lost-below` | data/lost-below/book-01.json (“Season 1”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Exodus_(Lost)` |
| Sheet `lost-below` | data/lost-below/book-02.json (“Season 2”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Orientation_(Lost)` |
| Sheet `lost-below` | data/lost-below/book-02.json (“Season 2”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Live_Together,_Die_Alone` |
| Sheet `lost-below` | data/lost-below/book-03.json (“Season 3”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Through_the_Looking_Glass_(Lost)` |
| Sheet `lost-below` | data/lost-below/book-04.json (“Season 4”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/There%27s_No_Place_Like_Home_(Lost)` |
| Sheet `lost-below` | data/lost-below/book-05.json (“Season 5”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Incident_(Lost)` |
| Sheet `lost-below` | data/lost-below/book-06.json (“Season 6”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_End_(Lost)` |
| Plate `lost-season-1` | data/plates/media.json -> lost-season-1.sources[1] (1-based #2; cited by #28 (S01E24: Exodus (2)), #29 (S01E25: Exodus (3))) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lost_season_1` |
| Plate `lost-season-1` | data/plates/media.json -> lost-season-1.sources[2] (1-based #3; cited by #4 (S01E02 · present: A French recording)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pilot_(Lost)` |
| Plate `lost-season-1` | data/plates/media.json -> lost-season-1.sources[4] (1-based #5; cited by #7 (S01E04 · flashback: A refused journey), #8 (S01E04 · replay: Standing at the wreck)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Walkabout_(Lost)` |
| Plate `lost-season-1` | data/plates/media.json -> lost-season-1.sources[5] (1-based #6; cited by #30 (S01E24–E25 · present: A son seized), #31 (S01E24–E25 · present: A shaft revealed)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Exodus_(Lost)` |
| Plate `lost-season-2` | data/plates/media.json -> lost-season-2.sources[1] (1-based #2; cited by #23 (S02E20: Two for the Road)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lost_season_2` |
| Plate `lost-season-2` | data/plates/media.json -> lost-season-2.sources[2] (1-based #3; cited by #4 (S02E03 · present: A duty every 108 minutes)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Orientation_(Lost)` |
| Plate `lost-season-2` | data/plates/media.json -> lost-season-2.sources[3] (1-based #4; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Other_48_Days` |
| Plate `lost-season-2` | data/plates/media.json -> lost-season-2.sources[5] (1-based #6; cited by #20 (S02E17 · report: Identity exhumed)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lockdown_(Lost)` |
| Plate `lost-season-2` | data/plates/media.json -> lost-season-2.sources[6] (1-based #7; cited by #28 (S02E23–E24 · reconstruction: A missed reset), #29 (S02E23–E24 · present: A final intervention)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Live_Together,_Die_Alone` |
| Plate `lost-season-3` | data/plates/media.json -> lost-season-3.sources[1] (1-based #2; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lost_season_3` |
| Plate `lost-season-3` | data/plates/media.json -> lost-season-3.sources[2] (1-based #3; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/A_Tale_of_Two_Cities_(Lost)` |
| Plate `lost-season-3` | data/plates/media.json -> lost-season-3.sources[4] (1-based #5; cited by #10 (S03E08 · displacement: A shop revisited)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Flashes_Before_Your_Eyes` |
| Plate `lost-season-3` | data/plates/media.json -> lost-season-3.sources[5] (1-based #6; cited by #26 (S03E22–E23 · present: A mother found), #27 (S03E22–E23 · present: A warning by hand), #28 (S03E22–E23 · flashforward: A meeting after return)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Through_the_Looking_Glass_(Lost)` |
| Plate `lost-season-4` | data/plates/media.json -> lost-season-4.sources[1] (1-based #2; cited by #18 (S04E13: There's No Place Like Home (2)), #19 (S04E14: There's No Place Like Home (3))) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lost_season_4` |
| Plate `lost-season-4` | data/plates/media.json -> lost-season-4.sources[2] (1-based #3; cited by #6 (S04E05 · consciousness: An Oxford visit), #7 (S04E05 · consciousness: A number preserved), #8 (S04E05 · consciousness: Christmas contact)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Constant` |
| Plate `lost-season-4` | data/plates/media.json -> lost-season-4.sources[3] (1-based #4; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ji_Yeon_(Lost)` |
| Plate `lost-season-4` | data/plates/media.json -> lost-season-4.sources[5] (1-based #6; cited by #20 (S04E13–E14 · present: The island moves), #21 (S04E13–E14 · flashforward: A body identified)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/There's_No_Place_Like_Home_(Lost)` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[1] (1-based #2; cited by #17 (S05E10: He's Our You)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lost_season_5` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[2] (1-based #3; cited by #4 (S05E03 · displacement: A request to Richard)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jughead_(Lost)` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[3] (1-based #4; cited by #9 (S05E07 · flashback: A mainland death)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Life_and_Death_of_Jeremy_Bentham` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[4] (1-based #5; cited by #11 (S05E08 · displacement: A fabricated wreck), #12 (S05E08 · displacement: Three years later)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/LaFleur_(Lost)` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[5] (1-based #6; cited by #14 (S05E09 · present: A divided arrival), #15 (S05E09 · displacement: Recruits in 1977)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Namaste_(Lost)` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[7] (1-based #8; cited by #22 (S05E14 · displacement: Mother named)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Variable` |
| Plate `lost-season-5` | data/plates/media.json -> lost-season-5.sources[8] (1-based #9; cited by #27 (S05E16–E17 · displacement: The shaft)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Incident_(Lost)` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[1] (1-based #2; cited by #20 (S06E15: Across the Sea), #24 (S06E17: The End (1)), #25 (S06E18: The End (2))) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lost_season_6` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[2] (1-based #3; cited by #3 (S06E01–E02 · sideways: A completed flight), #4 (S06E01–E02 · present: Beneath the station), #5 (S06E01–E02 · present: In the chamber)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/LA_X` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[3] (1-based #4; cited by #13 (S06E09 · flashback: Isabella’s illness)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ab_Aeterno` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[4] (1-based #5; cited by #16 (S06E11 · sideways: A hand recalled)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Happily_Ever_After_(Lost)` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[5] (1-based #6; cited by #21 (S06E15 · flashback: A succession)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Across_the_Sea_(Lost)` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[6] (1-based #7; cited by #23 (S06E16 · present: Jack volunteers)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/What_They_Died_For` |
| Plate `lost-season-6` | data/plates/media.json -> lost-season-6.sources[7] (1-based #8; cited by #26 (S06E17–E18 · present: Another guardian), #28 (S06E17–E18 · present: Vincent stays)) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_End_(Lost)` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/lost.json`, create `.scratch/lost/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~70 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **6 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `lost` | `land` | `orig` | **P2 (thin)** | `138,287 B` | `74,602 B` | `135,825 B` | `1.000` | 8 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `lost-below` | `elevation` | `orig` | **P1 (thin)** | `188,150 B` | `203,295 B` | `292,050 B` | `1.000` | 7 | 2 deficit(s): dirBytes: 188150 < historical p25 203295; weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `lost-below` — Below the Island (P1, `elevation`)

- **Directory:** `data/lost-below/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** The seasons end at an open hatch, a lock under the floor, a flooded room, a wheel, a drill shaft and a cork. Gold shows where the light comes close to the surface. The hatch drops about fifty feet. The other depths and the arrangement of the rooms are guesses. Episode accounts describe their contents. This cut brings d…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `188,150 B` | **`203,295 B`** (p50: `292,050 B`) | **+15,145 B needed** | **FAIL** |
| `structures` | `536` | `>= 350` | ok | PASS |
| `routes` | `19` | `>= 6` | ok | PASS |
| `stops` | `49` | `>= 30` | ok | PASS |
| `passages` | `30` | `>= 15` | ok | PASS |
| `sources` | `15` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 188150 < historical p25 203295`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 7 (7 major) · estimates: 33 · regions: 7 · titles: 51 · details: 0 · structures: 536, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Season 1 | 2 | 4 | 4 | 5 | Populated (verify full-arc & ending) |
| `book-02.json` | Season 2 | 6 | 14 | 14 | 9 | Populated (verify full-arc & ending) |
| `book-03.json` | Season 3 | 2 | 7 | 7 | 4 | Populated (verify full-arc & ending) |
| `book-04.json` | Season 4 | 1 | 5 | 5 | 4 | Populated (verify full-arc & ending) |
| `book-05.json` | Season 5 | 5 | 11 | 11 | 11 | Populated (verify full-arc & ending) |
| `book-06.json` | Season 6 | 3 | 8 | 8 | 6 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `lost-below` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `lost-below`:**
1. **Eradicate all 7 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/lost.json`.
2. **Meet hard historical `p25` byte floor (+15,145 B minimum, from 188,150 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 2: `lost` — The Island (P2, `land`)

- **Directory:** `data/lost/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Flight 815 falls in three pieces. Rousseau’s map suggests about 60 km by 45. I draw my own shore and fit the journeys to walking times from episode accounts. Ben’s map puts the Temple northwest of the Barracks, hard to square with the French expedition’s walk to the tower. I follow the cable map for the Flame, northeas…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `138,287 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `32` | `>= 8` | ok | PASS |
| `stops` | `106` | `>= 40` | ok | PASS |
| `passages` | `68` | `>= 18` | ok | PASS |
| `sources` | `12` | `>= 5` | ok | PASS |
| `relief` | `27` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `12` (4 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `8` | `0` | **remove 8 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 17 (2 major) · estimates: 44 · regions: 7 · titles: 71 · details: 0 · rivers: 8, hills: 8, ridges: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Season 1 | 6 | 18 | 18 | 14 | Populated (verify full-arc & ending) |
| `book-02.json` | Season 2 | 7 | 23 | 23 | 21 | Populated (verify full-arc & ending) |
| `book-03.json` | Season 3 | 8 | 24 | 24 | 17 | Populated (verify full-arc & ending) |
| `book-04.json` | Season 4 | 3 | 11 | 11 | 9 | Populated (verify full-arc & ending) |
| `book-05.json` | Season 5 | 3 | 15 | 15 | 14 | Populated (verify full-arc & ending) |
| `book-06.json` | Season 6 | 5 | 15 | 15 | 13 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `lost` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `lost`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/lost.json`.
2. **Protect hard `p25` byte floor**: currently `138,287 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/lost.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/lost.json` **COMPLETELY REPLACES** the work's object in `data/plates/media.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `lost-season-1` (`data/plates/media.json`)
- **Current metrics:** 31 events, 6 sources, 6 places, 2 routes, 4 links.
- **Current `focus`:** The wreck is seen first as a field of people who need Jack’s help. Locke’s earlier view of that beach makes sense only after a refusal in Australia.
- **Current `limit`:** The opening and the later replay of the crash are different disclosures of one disaster. Split episode numbers follow TVmaze. Joint scenes span the listed parts. Scene details use guides or transcripts.
- **Blocked URLs to eradicate (4):** `https://en.wikipedia.org/wiki/Exodus_(Lost)`, `https://en.wikipedia.org/wiki/Lost_season_1`, `https://en.wikipedia.org/wiki/Pilot_(Lost)`, `https://en.wikipedia.org/wiki/Walkabout_(Lost)`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `lost-season-2` (`data/plates/media.json`)
- **Current metrics:** 29 events, 7 sources, 3 places, 0 routes, 5 links.
- **Current `focus`:** The Swan counts off minutes while an entire episode returns to the first forty-eight days on a different beach. The station and the tail group each supply a missing view of the crash.
- **Current `limit`:** The claim about a missed reset belongs to Desmond’s retrospective reading of the station log. Split episode numbers follow TVmaze. Joint scenes span the listed parts. Scene details use guides or transcripts.
- **Blocked URLs to eradicate (5):** `https://en.wikipedia.org/wiki/Live_Together,_Die_Alone`, `https://en.wikipedia.org/wiki/Lockdown_(Lost)`, `https://en.wikipedia.org/wiki/Lost_season_2`, `https://en.wikipedia.org/wiki/Orientation_(Lost)`, `https://en.wikipedia.org/wiki/The_Other_48_Days`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `lost-season-3` (`data/plates/media.json`)
- **Current metrics:** 28 events, 6 sources, 5 places, 0 routes, 6 links.
- **Current `focus`:** Onlookers at a book club assign observers to the two sections of the crash. Another change in viewpoint comes at an airport, when Kate identifies the direction of Jack’s off-island story.
- **Current `limit`:** A signal about the freighter and a later airport meeting belong to distinct times. Split episode numbers follow TVmaze. Joint scenes span the listed parts. Scene details use guides or transcripts.
- **Blocked URLs to eradicate (4):** `https://en.wikipedia.org/wiki/A_Tale_of_Two_Cities_(Lost)`, `https://en.wikipedia.org/wiki/Flashes_Before_Your_Eyes`, `https://en.wikipedia.org/wiki/Lost_season_3`, `https://en.wikipedia.org/wiki/Through_the_Looking_Glass_(Lost)`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `lost-season-4` (`data/plates/media.json`)
- **Current metrics:** 21 events, 6 sources, 6 places, 0 routes, 6 links.
- **Current `focus`:** A call links two moments in Desmond and Penny’s lives. A panda seems to join two births until Jin’s employer and the length of his marriage pull them apart.
- **Current `limit`:** The ribbon is a choice. The transcript leaves its colour and whether an earlier ribbon was attached unspecified. Split episode numbers follow TVmaze. Joint scenes span the listed parts. Scene details use guides or transcripts.
- **Blocked URLs to eradicate (4):** `https://en.wikipedia.org/wiki/Ji_Yeon_(Lost)`, `https://en.wikipedia.org/wiki/Lost_season_4`, `https://en.wikipedia.org/wiki/The_Constant`, `https://en.wikipedia.org/wiki/There's_No_Place_Like_Home_(Lost)`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `lost-season-5` (`data/plates/media.json`)
- **Current metrics:** 27 events, 11 sources, 6 places, 0 routes, 9 links.
- **Current `focus`:** A group portrait ties the 1977 recruits to viewers thirty years later. The final cuts at the statue also join separate spaces, but they make no claim about exact simultaneity.
- **Current `limit`:** The speaking figure at the statue and Locke’s body have separate positions. Their juxtaposition alone cannot establish how the resemblance works. Split episode numbers follow TVmaze. Joint scenes span the listed parts. Scene details use guides or transcripts.
- **Blocked URLs to eradicate (7):** `https://en.wikipedia.org/wiki/Jughead_(Lost)`, `https://en.wikipedia.org/wiki/LaFleur_(Lost)`, `https://en.wikipedia.org/wiki/Lost_season_5`, `https://en.wikipedia.org/wiki/Namaste_(Lost)`, `https://en.wikipedia.org/wiki/The_Incident_(Lost)`, `https://en.wikipedia.org/wiki/The_Life_and_Death_of_Jeremy_Bentham`, `https://en.wikipedia.org/wiki/The_Variable`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `lost-season-6` (`data/plates/media.json`)
- **Current metrics:** 28 events, 9 sources, 9 places, 1 routes, 7 links.
- **Current `focus`:** The two endings place Jack with different companions. Vincent stays beside him in the bamboo while Christian explains how the gathering at the church can include people who died years apart.
- **Current `limit`:** The apparent alternative and island succession have separate frames. The church supplies no common date for the deaths. Split episode numbers follow TVmaze. Joint scenes span the listed parts. Scene details use guides or transcripts.
- **Blocked URLs to eradicate (7):** `https://en.wikipedia.org/wiki/Ab_Aeterno`, `https://en.wikipedia.org/wiki/Across_the_Sea_(Lost)`, `https://en.wikipedia.org/wiki/Happily_Ever_After_(Lost)`, `https://en.wikipedia.org/wiki/LA_X`, `https://en.wikipedia.org/wiki/Lost_season_6`, `https://en.wikipedia.org/wiki/The_End_(Lost)`, `https://en.wikipedia.org/wiki/What_They_Died_For`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/lost patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/media.json`, `data/plates/media.json`, `docs/readings/media.md`, and every existing file in `data/lost/`, `data/lost-below/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/lost/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/lost-below/`, `data/lost/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/lost.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/lost.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: lost-below (elevation)
/usr/bin/python3 tools/preview.py --spec data/lost-below/map.json --out .scratch/lost-below/full
/usr/bin/python3 tools/preview.py --spec data/lost-below/map.json --crop 0,0,700,480 --out .scratch/lost-below/nw
/usr/bin/python3 tools/preview.py --spec data/lost-below/map.json --crop 700,0,700,480 --out .scratch/lost-below/ne
/usr/bin/python3 tools/preview.py --spec data/lost-below/map.json --crop 0,480,700,480 --out .scratch/lost-below/sw
/usr/bin/python3 tools/preview.py --spec data/lost-below/map.json --crop 700,480,700,480 --out .scratch/lost-below/se
/usr/bin/python3 tools/preview.py lost-below --reader --out .scratch/lost-below/reader
# Sheet: lost (land)
/usr/bin/python3 tools/preview.py --spec data/lost/map.json --out .scratch/lost/full
/usr/bin/python3 tools/preview.py --spec data/lost/map.json --crop 0,0,700,480 --out .scratch/lost/nw
/usr/bin/python3 tools/preview.py --spec data/lost/map.json --crop 700,0,700,480 --out .scratch/lost/ne
/usr/bin/python3 tools/preview.py --spec data/lost/map.json --crop 0,480,700,480 --out .scratch/lost/sw
/usr/bin/python3 tools/preview.py --spec data/lost/map.json --crop 700,480,700,480 --out .scratch/lost/se
/usr/bin/python3 tools/preview.py lost --reader --out .scratch/lost/reader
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
}' lost lost-below

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/lost/map.json
/usr/bin/node tools/check.js --spec data/lost-below/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/lost/map.json --json
/usr/bin/node tools/review.js --spec data/lost-below/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/lost.test.js

# 8. Validate patches/lost.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/lost.json","utf8"));
if(p.group!=="lost")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/lost.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/media.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `lost-below` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `lost` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `lost-season-1`:** Complete replacement plate submitted in `patches/lost.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `lost-season-2`:** Complete replacement plate submitted in `patches/lost.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `lost-season-3`:** Complete replacement plate submitted in `patches/lost.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `lost-season-4`:** Complete replacement plate submitted in `patches/lost.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `lost-season-5`:** Complete replacement plate submitted in `patches/lost.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `lost-season-6`:** Complete replacement plate submitted in `patches/lost.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Evidence & arc integrity:** `.scratch/lost/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/lost.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/lost.json` (NEVER `tools/kit/write.js` or shared register files).
