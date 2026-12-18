# Plan 045: C. S. Lewis, The Chronicles of Narnia (`narnia`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `045 / 146` |
| **Source Group** | `narnia` (C. S. Lewis, The Chronicles of Narnia) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `pilgrims` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **7** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **1 total** (**1 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **4 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/pilgrims.json`) |
| **Blocked Citations to Eradicate** | **15 file occurrence(s)** across 2 unique sheet URL(s), 4 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | None group-exclusive (run `tools/check.js`, `tools/lint-canon.js`, and `tests/platform.test.js` where applicable) |
| **Existing Drawing Brief** | [`docs/briefs/pilgrims.md#narnia`](../../docs/briefs/pilgrims.md#narnia) |
| **Readings Guide** | `docs/readings/pilgrims.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/narnia.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/narnia/` | **P0 (stub)** | `geography.json` (1.6 KiB), `land.json` (8.3 KiB), `map.json` (0.6 KiB), `passages.json` (8.1 KiB), `places.json` (5.4 KiB) | `24,574 B` |

- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/narnia.json` (write `{"group":"narnia"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/pilgrims.json`, `data/works/pilgrims.json`, `docs/readings/pilgrims.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/narnia.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`narnia`** (`land`): preserve sheet ID `narnia`, book title(s) [“The Lion, the Witch and the Wardrobe”, “Prince Caspian”, “The Voyage of the Dawn Treader”, “The Silver Chair”, “The Horse and His Boy”, “The Magician’s Nephew”, “The Last Battle”], and every valid existing ID (29 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **7 work(s)** in subject `pilgrims`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-lion-the-witch-and-the-wardrobe` | The Lion, the Witch and the Wardrobe | C. S. Lewis | Narnia · 1950 · Macmillan, New York, 21st printing | `direct` | `narnia` / The Lion, the Witch and the Wardrobe | 15 / 15 | clean |
| 2 | `prince-caspian` | Prince Caspian | C. S. Lewis | Narnia · 1951 · Geoffrey Bles, London, fifth printing, 1964 | `direct` | `narnia` / Prince Caspian | 13 / 13 | clean |
| 3 | `voyage-of-the-dawn-treader` | The Voyage of the Dawn Treader | C. S. Lewis | Narnia · 1952 · Geoffrey Bles, London, fifth printing, 1964 | `direct` | `narnia` / The Voyage of the Dawn Treader | 14 / 14 | clean |
| 4 | `the-silver-chair` | The Silver Chair | C. S. Lewis | Narnia · 1953 · Geoffrey Bles, London, sixth printing, 1965 | `direct` | `narnia` / The Silver Chair | 14 / 14 | clean |
| 5 | `the-horse-and-his-boy` | The Horse and His Boy | C. S. Lewis | Narnia · 1954 · Geoffrey Bles, London, third printing, 1959 | `direct` | `narnia` / The Horse and His Boy | 11 / 11 | clean |
| 6 | `the-magicians-nephew` | The Magician’s Nephew | C. S. Lewis | Narnia · 1955 · Macmillan, New York, eighth printing, 1966 | `direct` | `narnia` / The Magician’s Nephew | 11 / 11 | clean |
| 7 | `the-last-battle` | The Last Battle | C. S. Lewis | Narnia · 1956 · Macmillan, New York, first US edition | `direct` | `narnia` / The Last Battle | 14 / 14 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-lion-the-witch-and-the-wardrobe` — *The Lion, the Witch and the Wardrobe*
- **Research question:** How much of Mr Beaver’s story can Lucy confirm with one handkerchief?
- **Current opening:** In chapter 2 Lucy lends Tumnus the cloth and later lets him keep it. In chapter 7 she recognizes it. Only Mr Beaver says Tumnus passed it to him before the arrest.
- **Stated reading limit:** Lucy can vouch for the cloth. She missed its transfer to Mr Beaver, and the handkerchief offered to Rumblebuffin in chapter 16 may be another.
- **`work.field` (clean):** `Encounters and relationships` — Faded Page 201410B2 · chapters 2, 7, 11 and 16 · novel text (<https://www.fadedpage.com/books/201410B2/html.php>)

#### `prince-caspian` — *Prince Caspian*
- **Research question:** Why is Trumpkin hours from Aslan’s How when Susan’s horn sounds?
- **Current opening:** In chapters 7–8 both messengers leave before the call. Cornelius recommends sunrise. Trumpkin hears the horn between nine and ten, matching the children’s railway wait. Only in chapter 12 does Caspian explain how fighting delayed him.
- **Stated reading limit:** The children’s railway wait fits Trumpkin’s account. A single correspondence gives no fixed conversion between English and Narnian clocks.
- **`work.field` (clean):** `Kinds and names` — Faded Page · Prince Caspian, chapters 9 and 11, primary text (<https://www.fadedpage.com/books/201410A9/html.php>)

#### `voyage-of-the-dawn-treader` — *The Voyage of the Dawn Treader*
- **Research question:** How can Caspian count seven lords accounted for when Octesian’s fate remains uncertain?
- **Current opening:** Drinian supplies Rhoop’s name in chapter 2. Coriakin recalls four passengers about seven years earlier. His list lets the crew infer who lies in Deathwater. Octesian’s arm-ring identifies its owner but leaves the old dragon’s identity open.
- **Stated reading limit:** The arm-ring leaves Octesian’s fate open. It cannot establish whether he became the old dragon.
- **`work.field` (clean):** `Encounters and relationships` — Faded Page 201410B3 · chapter 16, Lucy and the Sea Girl · primary text (<https://www.fadedpage.com/books/201410B3/html.php>)

#### `the-silver-chair` — *The Silver Chair*
- **Research question:** How can three travellers walk inside a letter and still miss the message?
- **Current opening:** In chapter 8 Jill wakes having forgotten her dream of the words. Rain has washed away most of the snow. Only after all three look from Harfang’s window and Scrubb names the missed signs does Jill remember.
- **Stated reading limit:** City and inscription occupy the same hill but count as two signs. Jill’s private glimpse gives the others no guidance until she remembers it.
- **`work.field` (clean):** `Habitats and boundaries` — Faded Page 201410B0 · chapters 8, 11 and 14 · primary text (<https://www.fadedpage.com/books/201410B0/html.php>)

#### `the-horse-and-his-boy` — *The Horse and His Boy*
- **Research question:** Why does Shasta draw a line in the sand before he knows Anvard is in danger?
- **Current opening:** Shasta marks Sallowpad’s bearing toward Mount Pire in chapter 6. Chapters 7–8 rewind to Aravis overhearing Rabadash’s plan. At the Tombs she supplies the urgency. The route promises water but may take longer.
- **Stated reading limit:** The line preserves a course to water that may take longer. Shasta has yet to hear about the attack when he draws it.
- **`work.field` (clean):** `Habitats and boundaries` — Faded Page 201410B1 · chapter IX, Across the Desert · primary text (<https://www.fadedpage.com/books/201410B1/html.php>)

#### `the-magicians-nephew` — *The Magician’s Nephew*
- **Research question:** Which of the things buried in Digory’s garden can we trace to the wardrobe?
- **Current opening:** Aslan lets Digory pick a second apple from the tree grown from the first. Its core sprouts in London before the children bury the rings. In The Last Battle, Eustace reports Peter’s telegram but never sees the rings.
- **Stated reading limit:** The wardrobe can be traced to the English tree. The planned handover of the rings never happens, and their final location stays unknown.
- **`work.field` (clean):** `Kinds and names` — Faded Page 201410A8 · chapters 9–10 · novel text (<https://www.fadedpage.com/books/201410A8/html.php>)

#### `the-last-battle` — *The Last Battle*
- **Research question:** Who can tell whose body came out of the stable, and when?
- **Current opening:** Rishda declares Emeth dead. Tirian’s party can already rule him out in chapter 10. Lucy identifies the sentry in chapter 13, before Emeth confirms it in chapter 15.
- **Stated reading limit:** A uniform alone cannot identify the dead man. What Lucy and Emeth saw inside was hidden from the crowd outside.
- **`work.field` (clean):** `Encounters and relationships` — Faded Page 201410A7 · chapter 2, the Dryad and the log raft · primary text (<https://www.fadedpage.com/books/201410A7/html.php>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **6 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/narnia/prince-caspian.json` | 10.7 KiB | JSON keys: id, title, baseline, summary, confidence, targets[2], sources{4}, anchors[14], model{14}, selfCheck |
| `research/narnia/prince-caspian.md` | 5.6 KiB | Prince Caspian • When the map grows old · Edition and entry point · Opening movements · Later events and spoilers · Analytical plate · Scope and navigation |
| `research/narnia/series-guide.json` | 15.4 KiB | JSON keys: id, title, baseline, summary, confidence, targets[7], sources{13}, anchors[14], model{8}, selfCheck |
| `research/narnia/series-guide.md` | 11.1 KiB | The Chronicles of Narnia • Two reading orders and three clocks · Two ways to start · Opening movements · All seven books · spoilers · Analytical plate · Scope and navigation |
| `research/narnia/voyage-of-the-dawn-treader.json` | 11.2 KiB | JSON keys: id, title, baseline, summary, confidence, targets[2], sources{4}, anchors[14], model{14}, selfCheck |
| `research/narnia/voyage-of-the-dawn-treader.md` | 6.1 KiB | The Voyage of the Dawn Treader • The seven lords and a ship with several destinations · Edition and entry point · Opening movements · Later events and spoilers · Analytical plate · Scope and navigation |

### 3.2 Existing Drawing Brief Cross-Reference

An editorial drawing brief exists at [`docs/briefs/pilgrims.md#narnia`](../../docs/briefs/pilgrims.md#narnia) (**The Chronicles of Narnia**).
- **Brief header:** **Works** `the-lion-the-witch-and-the-wardrobe` `prince-caspian` `voyage-of-the-dawn-treader` `the-silver-chair` `the-horse-and-his-boy` `the-magicians-nephew` `the-last-battle` · **Sheet** `narnia` repair · **Form** map · **Order** B · **Size** M
- **Brief visual concept excerpt:**
  > The picture stays: one world, the land on the left, the sea opening east to the end of the world on the right, and Aslan’s Country beyond. The repairs make the ground do what the books say. The coast gets a shape, the mountains a reason, and each island the one thing a reader remembers it by. The empty sea carries the voyage.
- **Composition note:** Keep the frame, the cartouche at 1140, 92 and the places where they are. Two moves only. Move the compass from 780, 860 into the Bight of Calormen at 900, 880 and draw it 25 per cent smaller. Use the freed sea for the *Dawn Treader*’s track (repair 8).
- **Brief completion cues:**
  > - No stretch of coast is straight for more than 60 units, and no two islands have the same outline.
  > - The Dark Island has no coast.
  > - The *Dawn Treader*’s track can be followed with a finger from Cair Paravel to the wave.
  > - Underland shows at whole-sheet view as a dashed shape under the North.
  > - `review.js` finds no type under 11.
- **Precedence rule:** Use the brief for visual intuition, focal hierarchy, and iconic scenes, **NOT** to remove or rename existing registered sheets. Where the brief differs from the primary text or live `tools/depth.js` sheet requirements, **the primary text and live `tools/depth.js` requirements win**.

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: In-Copyright Modern / Mid-20th-Century Edition Research (with Open-Archive Checks Where Public Domain Applies)**
1. **Verify exact editions & ISBNs first** for every work in Section 2, checking publisher catalogues, author bibliographies, and Canada/open-domain archives (e.g., Faded Page where lawfully public domain) ONLY for works lawfully available there.
2. **Public Google Books TOC & snippet verification** (for each work's print/ebook ISBN): run:
   ```sh
   /usr/bin/python3 .scratch/depth/indexed.py <ISBN>
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID>                 # list chapter TOC locators
   /usr/bin/python3 .scratch/depth/indexed.py <BOOKID> "<search term>" # verify specific late-book scenes/names
   ```
   Verify exact title & edition on every lookup. Cite ONLY what a returned passage proves. A missing snippet hit proves nothing.
3. **Public OverDrive / LAPL sample check** (respect rate limits; public library previews only):
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Lion%2C%20the%20Witch%20and%20the%20Wardrobe%20C.%20S.%20Lewis` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 15 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `narnia` | data/narnia/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calormen` |
| Sheet `narnia` | data/narnia/books/01-lion-the-witch-and-the-wardrobe.json (“The Lion, the Witch and the Wardrobe”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/02-prince-caspian.json (“Prince Caspian”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/03-voyage-of-the-dawn-treader.json (“The Voyage of the Dawn Treader”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/04-silver-chair.json (“The Silver Chair”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/05-horse-and-his-boy.json (“The Horse and His Boy”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/05-horse-and-his-boy.json (“The Horse and His Boy”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calormen` |
| Sheet `narnia` | data/narnia/books/06-magicians-nephew.json (“The Magician’s Nephew”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/07-last-battle.json (“The Last Battle”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Narnia` |
| Sheet `narnia` | data/narnia/books/07-last-battle.json (“The Last Battle”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calormen` |
| Plate `prince-caspian` | data/plates/pilgrims.json -> prince-caspian.sources[1] (1-based #2; cited by #6 (6: A centaur’s warning)) | `litcharts.com` | `https://www.litcharts.com/lit/prince-caspian/summary` |
| Plate `the-magicians-nephew` | data/plates/pilgrims.json -> the-magicians-nephew.sources[1] (1-based #2; cited by #9 (14: The planting)) | `supersummary.com` | `https://www.supersummary.com/the-magicians-nephew/chapters-14-15-summary/` |
| Plate `the-silver-chair` | data/plates/pilgrims.json -> the-silver-chair.sources[1] (1-based #2; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/the-silver-chair/summary` |
| Plate `voyage-of-the-dawn-treader` | data/plates/pilgrims.json -> voyage-of-the-dawn-treader.sources[1] (1-based #2; cited by no event row) | `litcharts.com` | `https://www.litcharts.com/lit/the-voyage-of-the-dawn-treader/summary` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/narnia.json`, create `.scratch/narnia/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~32 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **1 atlas sheet(s)** (**1 failing**, **0 passing to protect**) + **4 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `narnia` | `land` | `orig` | **P0 (stub)** | `24,574 B` | `74,602 B` | `135,825 B` | `1.000` | 2 | 2 deficit(s): dirBytes: 24574 < historical p25 74602; weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 1: `narnia` — The Narnian World (P0, `land`)

- **Directory:** `data/narnia/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** A schematic of the Narnian world for following all seven books. The order of places and the broad directions follow this atlas’s reading notes and the encyclopedia articles listed here: a river from the western waterfall to the sea at Cair Paravel, marsh and giants to the north, mountains, desert and Tashbaan to the so…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `24,574 B` | **`74,602 B`** (p50: `135,825 B`) | **+50,028 B needed** | **FAIL** |
| `routes` | `64` | `>= 8` | ok | PASS |
| `stops` | `320` | `>= 40` | ok | PASS |
| `passages` | `65` | `>= 18` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `relief` | `25` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `9` (20 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `2` | `0` | **remove 2 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 24574 < historical p25 74602`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 29 (9 major) · estimates: 20 · regions: 6 · titles: 18 · details: 0 · rivers: 7, hills: 6, ridges: 12.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `books/01-lion-the-witch-and-the-wardrobe.json` | The Lion, the Witch and the Wardrobe | 9 | 54 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `books/02-prince-caspian.json` | Prince Caspian | 11 | 41 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `books/03-voyage-of-the-dawn-treader.json` | The Voyage of the Dawn Treader | 9 | 79 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `books/04-silver-chair.json` | The Silver Chair | 6 | 45 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `books/05-horse-and-his-boy.json` | The Horse and His Boy | 12 | 45 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `books/06-magicians-nephew.json` | The Magician’s Nephew | 7 | 17 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `books/07-last-battle.json` | The Last Battle | 10 | 39 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `narnia` (3 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 2 of 7 in “The Magician’s Nephew”: Frank, Helen
- **LOOK: Source never cited** (`2`): 1 entry in the sources of “The Horse and His Boy”: 2 https://en.wikipedia.org/wiki/Calormen ; 1 entry in the sources of “The Last Battle”: 2 https://en.wikipedia.org/wiki/Calormen

**Visual Quality & Composition Standard for `narnia` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `narnia`:**
1. **Eradicate all 11 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/narnia.json`.
2. **Meet hard historical `p25` byte floor (+50,028 B minimum, from 24,574 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 7 volume(s) currently lacking visit callouts** (“The Lion, the Witch and the Wardrobe”, “Prince Caspian”, “The Voyage of the Dawn Treader”, “The Silver Chair”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (3 total: Journey with one stop, Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/narnia.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/narnia.json` **COMPLETELY REPLACES** the work's object in `data/plates/pilgrims.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `prince-caspian` (`data/plates/pilgrims.json`)
- **Current metrics:** 13 events, 2 sources, 8 places, 8 routes, 9 links.
- **Current `focus`:** Trumpkin’s tale fills the interval between the loss of Susan’s horn and its use. Meanwhile the land itself has changed enough to defeat Peter’s memory.
- **Current `limit`:** The schedules belong to different witnesses. Caspian explains the delay only later. The bridge’s destruction likewise reaches the reader after its consequence.
- **Blocked URLs to eradicate (1):** `https://www.litcharts.com/lit/prince-caspian/summary`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-magicians-nephew` (`data/plates/pilgrims.json`)
- **Current metrics:** 11 events, 2 sources, 7 places, 8 routes, 8 links.
- **Current `focus`:** The Wood connects worlds by pools. At home, a tree connects the founding of Narnia to a wardrobe while the rings follow a separate history.
- **Current `limit`:** The pool experiment corrects Andrew’s theory. Charn’s destruction is Jadis’s account. The story gives no continuous route from the buried rings to a later owner.
- **Blocked URLs to eradicate (1):** `https://www.supersummary.com/the-magicians-nephew/chapters-14-15-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-silver-chair` (`data/plates/pilgrims.json`)
- **Current metrics:** 14 events, 2 sources, 9 places, 11 routes, 8 links.
- **Current `focus`:** The travellers need distance to read the giant letters and proximity to hear the captive’s plea. Two different signs occupy the same hillside.
- **Current `limit`:** Golg describes Bism but the travellers go upward. The owl’s comparison of witches supplies no secure identification of the Queen of Underland with Jadis.
- **Blocked URLs to eradicate (1):** `https://www.litcharts.com/lit/the-silver-chair/summary`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `voyage-of-the-dawn-treader` (`data/plates/pilgrims.json`)
- **Current metrics:** 14 events, 2 sources, 11 places, 11 routes, 9 links.
- **Current `focus`:** The search for seven lords gradually turns into a test of how far east the company will sail. Reepicheep alone has no intention of coming back.
- **Current `limit`:** The ring belongs to Octesian. The old dragon’s identity remains unknown. Coriakin’s passenger list permits only an inference about the body at Deathwater.
- **Blocked URLs to eradicate (1):** `https://www.litcharts.com/lit/the-voyage-of-the-dawn-treader/summary`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/narnia patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/pilgrims.json`, `data/plates/pilgrims.json`, `docs/readings/pilgrims.md`, and every existing file in `data/narnia/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/narnia/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/narnia/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/narnia.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: narnia (land)
/usr/bin/python3 tools/preview.py --spec data/narnia/map.json --out .scratch/narnia/full
/usr/bin/python3 tools/preview.py --spec data/narnia/map.json --crop 0,0,700,480 --out .scratch/narnia/nw
/usr/bin/python3 tools/preview.py --spec data/narnia/map.json --crop 700,0,700,480 --out .scratch/narnia/ne
/usr/bin/python3 tools/preview.py --spec data/narnia/map.json --crop 0,480,700,480 --out .scratch/narnia/sw
/usr/bin/python3 tools/preview.py --spec data/narnia/map.json --crop 700,480,700,480 --out .scratch/narnia/se
/usr/bin/python3 tools/preview.py narnia --reader --out .scratch/narnia/reader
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
}' narnia

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/narnia/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/narnia/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 8. Validate patches/narnia.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/narnia.json","utf8"));
if(p.group!=="narnia")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/narnia.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/pilgrims.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `narnia` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `prince-caspian`:** Complete replacement plate submitted in `patches/narnia.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-magicians-nephew`:** Complete replacement plate submitted in `patches/narnia.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-silver-chair`:** Complete replacement plate submitted in `patches/narnia.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `voyage-of-the-dawn-treader`:** Complete replacement plate submitted in `patches/narnia.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Evidence & arc integrity:** `.scratch/narnia/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/narnia.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/narnia.json` (NEVER `tools/kit/write.js` or shared register files).
