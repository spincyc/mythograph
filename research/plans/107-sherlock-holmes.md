# Plan 107: Sherlock Holmes (`sherlock-holmes`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `107 / 146` |
| **Source Group** | `sherlock-holmes` (Sherlock Holmes) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `1.000`) |
| **Subject / Category** | `britain` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **9** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **2 total** (**2 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/britain.json`) |
| **Blocked Citations to Eradicate** | **9 file occurrence(s)** across 9 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/sherlock-holmes.test.js` |
| **Existing Drawing Brief** | [`docs/briefs/britain.md#sherlock-holmes`](../../docs/briefs/britain.md#sherlock-holmes) |
| **Readings Guide** | `docs/readings/britain.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/sherlock-holmes.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/sherlock-holmes/` | **P2 (thin)** | `geography.json` (48.2 KiB), `land.json` (91.0 KiB), `map.json` (0.8 KiB), `passages.json` (36.6 KiB), `places.json` (17.6 KiB) | `198,814 B` |
| `data/baker-street/` | **P1 (thin)** | `geography.json` (124.5 KiB), `land.json` (0.0 KiB), `map.json` (0.8 KiB), `passages.json` (2.0 KiB), `places.json` (4.6 KiB) | `134,977 B` |

- **Group Focused Test(s):** `tests/sherlock-holmes.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/sherlock-holmes.json` (write `{"group":"sherlock-holmes"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/britain.json`, `data/works/britain.json`, `docs/readings/britain.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/sherlock-holmes.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`sherlock-holmes`** (`land`): preserve sheet ID `sherlock-holmes`, book title(s) [“A Study in Scarlet”, “The Sign of the Four”, “The Hound of the Baskervilles”, “The Valley of Fear”, “The Adventures of Sherlock Holmes”, “The Memoirs of Sherlock Holmes”, “The Return of Sherlock Holmes”, “His Last Bow”, “The Case-Book of Sherlock Holmes”], and every valid existing ID (55 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`baker-street`** (`elevation`): preserve sheet ID `baker-street`, book title(s) [“A Study in Scarlet”, “The Sign of the Four”, “The Hound of the Baskervilles”, “The Valley of Fear”, “The Adventures of Sherlock Holmes”, “The Memoirs of Sherlock Holmes”, “The Return of Sherlock Holmes”, “His Last Bow”, “The Case-Book of Sherlock Holmes”], and every valid existing ID (24 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **9 work(s)** in subject `britain`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `a-study-in-scarlet` | A Study in Scarlet | Arthur Conan Doyle | Sherlock Holmes · Project Gutenberg 244 | `direct` | `sherlock-holmes` / A Study in Scarlet | 24 / 24 | clean |
| 2 | `the-sign-of-the-four` | The Sign of the Four | Arthur Conan Doyle | Sherlock Holmes · Project Gutenberg 2097 | `direct` | `sherlock-holmes` / The Sign of the Four | 23 / 23 | clean |
| 3 | `the-hound-of-the-baskervilles` | The Hound of the Baskervilles | Arthur Conan Doyle | Sherlock Holmes · Project Gutenberg 2852 | `direct` | `sherlock-holmes` / The Hound of the Baskervilles | 21 / 21 | clean |
| 4 | `the-valley-of-fear` | The Valley of Fear | Arthur Conan Doyle | Sherlock Holmes · Project Gutenberg 3289 | `direct` | `sherlock-holmes` / The Valley of Fear | 15 / 15 | clean |
| 5 | `the-adventures-of-sherlock-holmes` | The Adventures of Sherlock Holmes | Arthur Conan Doyle | 12 tales · Project Gutenberg 1661 | `direct` | `sherlock-holmes` / The Adventures of Sherlock Holmes | 59 / 59 | clean |
| 6 | `the-memoirs-of-sherlock-holmes` | The Memoirs of Sherlock Holmes | Arthur Conan Doyle | 12 tales · The Final Problem · Project Gutenberg 834 | `direct` | `sherlock-holmes` / The Memoirs of Sherlock Holmes | 27 / 27 | clean |
| 7 | `the-return-of-sherlock-holmes` | The Return of Sherlock Holmes | Arthur Conan Doyle | 13 tales · The Empty House · Project Gutenberg 108 | `direct` | `sherlock-holmes` / The Return of Sherlock Holmes | 29 / 29 | clean |
| 8 | `his-last-bow` | His Last Bow | Arthur Conan Doyle | 7 tales · Title story · Project Gutenberg 2350 | `direct` | `sherlock-holmes` / His Last Bow | 14 / 14 | clean |
| 9 | `the-case-book-of-sherlock-holmes` | The Case-Book of Sherlock Holmes | Arthur Conan Doyle | 12 tales · IX, The Lion’s Mane · Project Gutenberg 69700 | `direct` | `sherlock-holmes` / The Case-Book of Sherlock Holmes | 24 / 24 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `a-study-in-scarlet` — *A Study in Scarlet*
- **Research question:** When does Holmes first tell Watson that the German word is a trap?
- **Current opening:** At Lauriston Gardens Lestrade suggests Rachel and Holmes translates RACHE as revenge. In I.4 Holmes tells Watson he suspects a decoy. In II.6 Hope recalls copying a New York case but hesitates over what prompted him.
- **Stated reading limit:** Hope hesitates over what prompted him. The German meaning alone cannot tell Watson why someone wrote it.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 244 · Part II chapter I · rescue on the Alkali Plain · primary text (<https://www.gutenberg.org/cache/epub/244/pg244-images.html>)

#### `the-sign-of-the-four` — *The Sign of the Four*
- **Research question:** Why does Toby pull hardest just when the search goes astray?
- **Current opening:** Watson places Toby’s hesitation where Miles Street turns into Knight’s Place. He thinks the scent has grown stronger as Toby races toward a creosote barrel in a timber yard.
- **Stated reading limit:** The two searches share a junction. Toby’s first choice gives no evidence that a thief visited the yard.
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg 2097 · chapter VII at Pinchin Lane and chapters VII–VIII at the fork · primary text (<https://www.gutenberg.org/cache/epub/2097/pg2097-images.html>)

#### `the-hound-of-the-baskervilles` — *The Hound of the Baskervilles*
- **Research question:** How does Henry gain a cousin when Holmes covers the hat and curls in Hugo’s portrait?
- **Current opening:** Mortimer calls Henry the last Baskerville in chapter 3. The resemblance in chapter 13 suggests kinship. Holmes names the missing son in chapter 15, placing his father in South America where Mortimer had said Central America.
- **Stated reading limit:** The likeness suggests kinship. The father and son enter the pedigree together only in Holmes’s explanation.
- **`work.field` (clean):** `Habitats and boundaries` — Project Gutenberg 2852 · chapter 14, morning search · novel text (<https://www.gutenberg.org/cache/epub/2852/pg2852-images.html>)

#### `the-valley-of-fear` — *The Valley of Fear*
- **Research question:** Why can we correct the first report of Douglas’s death but only question the second?
- **Current opening:** Douglas emerges at Birlstone and identifies Ted Baldwin. Ivy’s cable reports a loss overboard without explaining how. Barker suspects the Scowrers and Holmes blames Moriarty.
- **Stated reading limit:** No returning witness resolves the second report. The cable gives no account of how Douglas went overboard.
- **`work.field` (clean):** `Habitats and boundaries` — Project Gutenberg 3289 · Part II chapters I and V · novel text (<https://www.gutenberg.org/cache/epub/3289/pg3289-images.html>)

#### `the-adventures-of-sherlock-holmes` — *The Adventures of Sherlock Holmes*
- **Research question:** Which London place names put someone on the spot?
- **Current opening:** In The Five Orange Pips, Openshaw plans to leave from Waterloo. The paper places Constable Cook near the bridge and only guesses that Openshaw hurried for the last train.
- **Stated reading limit:** The envelope helps identify Openshaw. The constable’s location gives no evidence that Openshaw reached the station.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg 1661 · VIII, The Speckled Band · night watch at Stoke Moran, primary text (<https://www.gutenberg.org/cache/epub/1661/pg1661-images.html>)

#### `the-memoirs-of-sherlock-holmes` — *The Memoirs of Sherlock Holmes*
- **Research question:** Where does Watson’s evidence end and his reconstruction of the fall begin?
- **Current opening:** At Reichenbach Watson sees two sets of tracks leading away and none returning. He infers both men fell. Holmes describes surviving on a ledge only in The Empty House.
- **Stated reading limit:** Watson sees neither man fall. Holmes’s account of a ledge comes in the next collection, in The Empty House.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg 834 · VIII, The Crooked Man · footprint tracings and Wood’s hutch · primary text (<https://www.gutenberg.org/cache/epub/834/pg834-images.html>)

#### `the-return-of-sherlock-holmes` — *The Return of Sherlock Holmes*
- **Research question:** How could Holmes watch Watson investigate his death?
- **Current opening:** In The Empty House, Holmes challenges Watson’s description of a sheer cliff. He recalls watching the search from a mossy ledge. Watson saw no returning tracks and inferred a fall.
- **Stated reading limit:** The ledge explains the lack of returning tracks. Watson’s own observations stop at ground level.
- **`work.field` (clean):** `Habitats and boundaries` — Project Gutenberg 108 · The Priory School, moor search and Holdernesse Hall museum · primary text (<https://www.gutenberg.org/cache/epub/108/pg108-images.html>)

#### `his-last-bow` — *His Last Bow*
- **Research question:** Why does Martha’s dark window mean bedtime to von Bork and an invitation to Holmes?
- **Current opening:** In the title story, one of seven tales in this edition, von Bork trusts Altamont as an Irish-American ally. He takes Martha’s dark window to mean she has gone to bed. Holmes later explains why he placed her in the house.
- **Stated reading limit:** The parcel exposes the deception before Holmes explains his arrangement with Martha. Von Bork never reads the signal as Holmes does.
- **`work.field` (clean):** `Habitats and boundaries` — Project Gutenberg 2350 · The Devil’s Foot, opening cottage scene and His Last Bow, Martha’s lamp · primary text (<https://www.gutenberg.org/cache/epub/2350/pg2350-images.html>)

#### `the-case-book-of-sherlock-holmes` — *The Case-Book of Sherlock Holmes*
- **Research question:** Why do the marks on a suspected rival point Holmes back to the bathing pool?
- **Current opening:** In The Lion’s Mane, one of twelve tales in this edition, Holmes consults a book before Murdoch arrives bearing marks like McPherson’s. Murdoch cannot explain the pain. Holmes identifies the creature at the pool.
- **Stated reading limit:** The creature’s name rests on Holmes’s identification. The filament lengths in Wood’s account come from a different coast.
- **`work.field` (clean):** `Kinds and names` — Project Gutenberg 69700 · IX The Lion’s Mane, lagoon search and return to Holmes’s study · primary text (<https://www.gutenberg.org/cache/epub/69700/pg69700-images.html>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **8 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/blueprints/sherlock-holmes.json` | 57.5 KiB | JSON keys: id, title, baseline, starter, summary, confidence, evidence{4}, edition, citations[2], cartography{7} |
| `research/blueprints/sherlock-holmes.md` | 4.6 KiB | Sherlock Holmes · A name on a wall · Reading the sheets · Two orders for one record · Spatial evidence · Compilation and checks |
| `research/cartography-v2/proj-europe-london-paris.json` | 52.1 KiB | JSON keys: id, title, baseline, summary, targets[7], confidence, starters{7}, canvas[2], evidence{4}, sources{3} |
| `research/cartography-v2/proj-europe-london-paris.md` | 6.9 KiB | London, Paris and the road to the Alps · Choose one frame per sheet · A placement to keep open · Transfer to 1400 × 960 · Thumbnail replay |
| `research/expansion-v3/sherlock-holmes.json` | 129.8 KiB | JSON keys: id, title, summary, targets[4], confidence, citations[9], reading[60], events[88], places[55], bounds[4] |
| `research/expansion-v3/sherlock-holmes.md` | 6.4 KiB | Sherlock Holmes · Four novels and fifty-six tales · Canon and passage keys · Build the London plate · Compare claims and relationships · Evidence limits · London in the twelve Adventures |
| `research/verification-v2/reference-oracles.json` | 114.9 KiB | JSON keys: id, title, summary, targets[30], confidence, citations[31], suites[2], selfCheck, baseline |
| `research/verification-v2/reference-oracles.md` | 14.4 KiB | Reference data / What a valid shape can still get wrong · Six experimental grammars · What the comparisons measure · Reading a rejection · Twenty-four starters · Faults covered · Scope of verification · Evidence limits |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/britain.md#sherlock-holmes`](../../docs/briefs/britain.md#sherlock-holmes) (**Sherlock Holmes**).
- **Brief header:** **Works** `a-study-in-scarlet` `the-sign-of-the-four` `the-hound-of-the-baskervilles` `the-valley-of-fear` `the-adventures-of-sherlock-holmes` `the-memoirs-of-sherlock-holmes` `the-return-of-sherlock-holmes` `his-last-bow` `the-case-book-of-sherlock-holmes` · **Sheet** `sherlock-holmes` redraw · **Form** city map · **Order** A · **Size** L
- **Brief visual concept excerpt:**
  > London as a cab driver of 1890 knew it, from Baker Street to the Isle of Dogs, at one and a half times the present scale. The Thames runs across the whole sheet and leaves at the right towards Barking. Every case that happens in the frame has its title printed at its address, so that the map reads as a table of contents: “The Red-Headed League” at Saxe-Coburg Square, “The Blue Carbuncle” at the Alpha Inn, “The Empty House” opposite 221B. Cases further out are arrows at the edge, on their true bearing, with the title and the distance. One strong colour, gaslight yellow, marks 221B and nothing else. Every route on the sheet starts or ends there.
  > **Why this one.** Holmes’s cases begin in one room and go out by cab, train or police launch. A reader who knows the stories wants to find each one, and wants to see how close Lauriston Gardens is to the Oval, and the Lyceum to Westminster Stairs. The suburbs are where one villa stands. They belong at the edge.
- **Composition note:** Chart `land`, `survey` true, `layout` urban. Keep the id `sherlock-holmes` and every place id. Frame: longitude −0.210 to +0.010, latitude 51.540 to 51.447. One mile is 145 units.
- **Brief completion cues:**
  > - At whole-sheet view at least 28 case titles can be read, and none touches another.
  > - Cover the title: the case names alone say whose map it is.
  > - Yellow appears at 221B and nowhere else.
  > - The river runs from the left edge to the right edge, and the police launch route follows it.
  > - Every place id in the present `places.json` is still there, in the frame or as an edge arrow.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/sherlock-holmes.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 9 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Baker_Street` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Royal_Arsenal` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London_Paddington_station` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London_Bridge_station` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London_Euston_station` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London_Waterloo_station` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Charing_Cross_railway_station` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/London_Victoria_station` |
| Sheet `sherlock-holmes` | data/sherlock-holmes/geography.json -> sources[20] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lyceum_Theatre,_London` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/sherlock-holmes.json`, create `.scratch/sherlock-holmes/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~34 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **2 atlas sheet(s)** (**2 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `sherlock-holmes` | `land` (survey) | `orig` | **P2 (thin)** | `198,814 B` | `74,602 B` | `135,825 B` | `1.000` | 9 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `baker-street` | `elevation` | `orig` | **P1 (thin)** | `134,977 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | 1 deficit(s): dirBytes: 134977 < historical p25 203295 |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 2: `baker-street` — 221B and Camden House (P1, `elevation`)

- **Directory:** `data/baker-street/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Doyle never draws the house. He gives seventeen steps, two bedrooms and one sitting-room with broad windows on the first floor, and a house opposite. The rest of the plan is a guess. Objects from many stories are shown together. The bust and the gun are one April evening in 1894.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `134,977 B` | **`203,295 B`** (p50: `292,050 B`) | **+68,318 B needed** | **FAIL** |
| `structures` | `640` | `>= 350` | ok | PASS |
| `routes` | `17` | `>= 6` | ok | PASS |
| `stops` | `49` | `>= 30` | ok | PASS |
| `passages` | `21` | `>= 15` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 134977 < historical p25 203295`

**Current Content Inventory:** places/settlements: 24 (0 major) · estimates: 0 · regions: 4 · titles: 52 · details: 0 · structures: 640, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/01-study-in-scarlet.json` | A Study in Scarlet | 1 | 4 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/02-sign-of-the-four.json` | The Sign of the Four | 2 | 5 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/03-hound-of-the-baskervilles.json` | The Hound of the Baskervilles | 1 | 2 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/04-valley-of-fear.json` | The Valley of Fear | 1 | 1 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/05-adventures-of-sherlock-holmes.json` | The Adventures of Sherlock Holmes | 3 | 6 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/06-memoirs-of-sherlock-holmes.json` | The Memoirs of Sherlock Holmes | 1 | 3 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/07-return-of-sherlock-holmes.json` | The Return of Sherlock Holmes | 4 | 15 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/08-his-last-bow.json` | His Last Bow | 2 | 6 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/09-case-book-of-sherlock-holmes.json` | The Case-Book of Sherlock Holmes | 2 | 7 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `baker-street` (4 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 1 of 2 in “The Sign of the Four”: Holmes, with his syringe ; 1 of 1 in “The Valley of Fear”: Holmes and Watson, reading Porlock ; 1 of 3 in “The Adventures of Sherlock Holmes”: Watson, in the bow window *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `baker-street` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `baker-street`:**
1. **Meet hard historical `p25` byte floor (+68,318 B minimum, from 134,977 B to >=203,295 B; comfortable quality target ~223,625 B)**: achieve this **exclusively** through coherent text-verified cutaway rooms, floors, stairways, facades, props (`structures`), multi-level routes with cited `route.visits`, routed `passages`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
2. **Add grounded `route.visits` on 9 volume(s) currently lacking visit callouts** (“A Study in Scarlet”, “The Sign of the Four”, “The Hound of the Baskervilles”, “The Valley of Fear”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
3. **Clean up existing `tools/review.js` findings (4 total: Journey with one stop)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 2: `sherlock-holmes` — Sherlock Holmes’s London (P2, `land`, survey)

- **Directory:** `data/sherlock-holmes/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B), `made-things-land` (323,430 B)
- **Current Sheet Note:** London drawn to scale. Today’s Ordnance Survey supplies the river, docks, parks and streets. Motorways, tunnels, Tower Bridge and the Kingsway and Aldwych cuts are omitted. Some older streets are lost. The blocks and roads between stops are approximate. Dashed rings mark invented or uncertain addresses in the districts…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `198,814 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `54` | `>= 8` | ok | PASS |
| `stops` | `255` | `>= 60` | ok | PASS |
| `passages` | `150` | `>= 30` | ok | PASS |
| `sources` | `21` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `9` | `0` | **remove 9 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 55 (6 major) · estimates: 52 · regions: 5 · titles: 132 · details: 24 · rivers: 0, hills: 0, ridges: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/01-study-in-scarlet.json` | A Study in Scarlet | 5 | 25 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/02-sign-of-the-four.json` | The Sign of the Four | 6 | 31 | 6 | 1 | Populated (verify full-arc & ending) |
| `books/03-hound-of-the-baskervilles.json` | The Hound of the Baskervilles | 4 | 20 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/04-valley-of-fear.json` | The Valley of Fear | 1 | 2 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/05-adventures-of-sherlock-holmes.json` | The Adventures of Sherlock Holmes | 11 | 49 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/06-memoirs-of-sherlock-holmes.json` | The Memoirs of Sherlock Holmes | 6 | 30 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/07-return-of-sherlock-holmes.json` | The Return of Sherlock Holmes | 8 | 40 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/08-his-last-bow.json` | His Last Bow | 7 | 35 | 0 | 1 | **NO `route.visits` — add cited visits** |
| `books/09-case-book-of-sherlock-holmes.json` | The Case-Book of Sherlock Holmes | 6 | 23 | 0 | 1 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `sherlock-holmes` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `sherlock-holmes`:**
1. **Eradicate all 9 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/sherlock-holmes.json`.
2. **Protect hard `p25` byte floor**: currently `198,814 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 8 volume(s) currently lacking visit callouts** (“A Study in Scarlet”, “The Hound of the Baskervilles”, “The Valley of Fear”, “The Adventures of Sherlock Holmes”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/sherlock-holmes patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/britain.json`, `data/plates/britain.json`, `docs/readings/britain.md`, and every existing file in `data/sherlock-holmes/`, `data/baker-street/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/sherlock-holmes/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/baker-street/`, `data/sherlock-holmes/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/sherlock-holmes.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/sherlock-holmes.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: baker-street (elevation)
/usr/bin/python3 tools/preview.py --spec data/baker-street/map.json --out .scratch/baker-street/full
/usr/bin/python3 tools/preview.py --spec data/baker-street/map.json --crop 0,0,700,480 --out .scratch/baker-street/nw
/usr/bin/python3 tools/preview.py --spec data/baker-street/map.json --crop 700,0,700,480 --out .scratch/baker-street/ne
/usr/bin/python3 tools/preview.py --spec data/baker-street/map.json --crop 0,480,700,480 --out .scratch/baker-street/sw
/usr/bin/python3 tools/preview.py --spec data/baker-street/map.json --crop 700,480,700,480 --out .scratch/baker-street/se
/usr/bin/python3 tools/preview.py baker-street --reader --out .scratch/baker-street/reader
# Sheet: sherlock-holmes (land)
/usr/bin/python3 tools/preview.py --spec data/sherlock-holmes/map.json --out .scratch/sherlock-holmes/full
/usr/bin/python3 tools/preview.py --spec data/sherlock-holmes/map.json --crop 0,0,700,480 --out .scratch/sherlock-holmes/nw
/usr/bin/python3 tools/preview.py --spec data/sherlock-holmes/map.json --crop 700,0,700,480 --out .scratch/sherlock-holmes/ne
/usr/bin/python3 tools/preview.py --spec data/sherlock-holmes/map.json --crop 0,480,700,480 --out .scratch/sherlock-holmes/sw
/usr/bin/python3 tools/preview.py --spec data/sherlock-holmes/map.json --crop 700,480,700,480 --out .scratch/sherlock-holmes/se
/usr/bin/python3 tools/preview.py sherlock-holmes --reader --out .scratch/sherlock-holmes/reader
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
}' sherlock-holmes baker-street

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/sherlock-holmes/map.json
/usr/bin/node tools/check.js --spec data/baker-street/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/sherlock-holmes/map.json --json
/usr/bin/node tools/review.js --spec data/baker-street/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/sherlock-holmes.test.js

# 8. Validate patches/sherlock-holmes.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/sherlock-holmes.json","utf8"));
if(p.group!=="sherlock-holmes")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/sherlock-holmes.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/britain.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `baker-street` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `sherlock-holmes` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Evidence & arc integrity:** `.scratch/sherlock-holmes/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/sherlock-holmes.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/sherlock-holmes.json` (NEVER `tools/kit/write.js` or shared register files).
