# Plan 117: Journey to the West (`journey-to-the-west`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `117 / 146` |
| **Source Group** | `journey-to-the-west` (Journey to the West) |
| **Priority Tier** | **P2 Citation / Polish** (lowest depthScore: `0.967`) |
| **Subject / Category** | `classics` / Classical & mythic |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/classics.json`) |
| **Blocked Citations to Eradicate** | **92 file occurrence(s)** across 30 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/journey-to-the-west.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/classics.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/journey-to-the-west.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/journey-to-the-west/` | **P2 (thin)** | `geography.json` (2.7 KiB), `jttw-01.json` (17.8 KiB), `jttw-02.json` (20.9 KiB), `jttw-03.json` (21.1 KiB), `jttw-04.json` (18.8 KiB), `land.json` (33.3 KiB), `map.json` (0.5 KiB), `passages.json` (22.7 KiB), `places.json` (16.5 KiB) | `158,041 B` |
| `data/journey-to-the-west-timeline/` | **P2 (thin)** | `geography.json` (68.0 KiB), `map.json` (0.6 KiB), `places.json` (0.4 KiB), `vol-01-havoc-in-heaven-origins-ch-1-12.json` (4.1 KiB), `vol-02-departure-from-changan-early-tribulation.json` (8.7 KiB), `vol-03-the-western-kingdoms-flaming-mountains-c.json` (7.7 KiB), `vol-04-vulture-peak-return-to-changan-ch-78-100.json` (6.6 KiB) | `98,445 B` |
| `data/journey-to-the-west-hierarchy/` | **P2 (thin)** | `geography.json` (31.1 KiB), `map.json` (0.8 KiB) | `32,648 B` |

- **Group Focused Test(s):** `tests/journey-to-the-west.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/journey-to-the-west.json` (write `{"group":"journey-to-the-west"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/classics.json`, `data/works/classics.json`, `docs/readings/classics.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/journey-to-the-west.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`journey-to-the-west`** (`land`): preserve sheet ID `journey-to-the-west`, book title(s) [“Havoc in Heaven & Origins (Ch. 1–12)”, “Departure from Chang’an & Early Tribulations (Ch. 13–49)”, “The Western Kingdoms & Flaming Mountains (Ch. 50–77)”, “Vulture Peak & Return to Chang’an (Ch. 78–100)”], and every valid existing ID (16 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`journey-to-the-west-timeline`** (`timeline:warp`): preserve sheet ID `journey-to-the-west-timeline`, book title(s) [“Havoc in Heaven & Origins (Ch. 1–12)”, “Departure from Chang’an & Early Tribulations (Ch. 13–49)”, “The Western Kingdoms & Flaming Mountains (Ch. 50–77)”, “Vulture Peak & Return to Chang’an (Ch. 78–100)”], and every valid existing ID (49 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`journey-to-the-west-hierarchy`** (`diagram:cast-hierarchy`): preserve sheet ID `journey-to-the-west-hierarchy`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `classics`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `journey-to-the-west` | Journey to the West | Wu Cheng'en | Chinese Wikisource · 100 chapters | `direct` | `journey-to-the-west` | 37 / 37 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `journey-to-the-west` — *Journey to the West*
- **`work.field` (clean):** `Kinds and names` — Chinese Wikisource · 西遊記, chapter 58, the Buddha identifies the double (<https://zh.wikisource.org/wiki/%E8%A5%BF%E9%81%8A%E8%A8%98/%E7%AC%AC058%E5%9B%9E>)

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
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/dual-realms.json` | 20.6 KiB | JSON keys: title, targets[2], summary, confidence, scope, conventions{4}, sources[18], citations[18], analyses[2] |
| `research/chronology/dual-realms.md` | 13.4 KiB | A day above, a year below · Journey to the West · The Chronicles of Thomas Covenant · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams/plates-orders.json` | 41.8 KiB | JSON keys: title, summary, targets[4], confidence, version, contract{6}, sources[9], citations[9], plates[4] |
| `research/diagrams/plates-orders.md` | 6.2 KiB | What can a circle mean? · The Wheel of Time · The returning Age and the fading story · Inferno · Three circles and three rounds · Middle-earth · What the Ring-verse counts · Journey to the West · Five recipients, unequal offices |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |
| `research/improvements/citations.json` | 87.8 KiB | JSON keys: title, targets[71], confidence, summary, snapshot, evidence, register, totals{3}, method[4], timelines{53} |
| `research/improvements/citations.md` | 8.8 KiB | What the citation labels actually cover · Audit the join before drawing conclusions · First check by sheet |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `trials.json`, `trials.md`, `underworlds.json`, `underworlds.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/journey-to-the-west.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 92 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Xuanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Great_Tang_Records_on_the_Western_Regions` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Silk_Road` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hexi_Corridor` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Flaming_Mountains` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vulture_Peak` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chang%27an` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mount_Putuo` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Journey_to_the_West_characters` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sun_Wukong` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tang_Sanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Zhu_Bajie` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sha_Wujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Dragon_Horse` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guanyin` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Emperor_Taizong_of_Tang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Emperor` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Erlang_Shen` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bull_Demon_King` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Princess_Iron_Fan` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Boy` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Baigujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Flaming_Mountains` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vulture_Peak` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-01.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Xuanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Journey_to_the_West_characters` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sun_Wukong` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tang_Sanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Zhu_Bajie` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sha_Wujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Dragon_Horse` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guanyin` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Emperor_Taizong_of_Tang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Emperor` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Erlang_Shen` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bull_Demon_King` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Princess_Iron_Fan` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Boy` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Baigujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Flaming_Mountains` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vulture_Peak` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-02.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Xuanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Journey_to_the_West_characters` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sun_Wukong` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tang_Sanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Zhu_Bajie` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sha_Wujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Dragon_Horse` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guanyin` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Emperor_Taizong_of_Tang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Emperor` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Erlang_Shen` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bull_Demon_King` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Princess_Iron_Fan` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Boy` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Baigujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Flaming_Mountains` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vulture_Peak` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-03.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Xuanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Journey_to_the_West_characters` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sun_Wukong` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Tang_Sanzang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Zhu_Bajie` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sha_Wujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/White_Dragon_Horse` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guanyin` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Emperor_Taizong_of_Tang` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Jade_Emperor` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[12] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Erlang_Shen` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bull_Demon_King` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[14] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Princess_Iron_Fan` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[15] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Red_Boy` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[16] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Baigujing` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[17] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Flaming_Mountains` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[18] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vulture_Peak` |
| Sheet `journey-to-the-west` | data/journey-to-the-west/jttw-04.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Xuanzang` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Xuanzang` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sun_Wukong` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Emperor_Taizong_of_Tang` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/vol-01-havoc-in-heaven-origins-ch-1-12.json (“Havoc in Heaven & Origins (Ch. 1–12)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/vol-02-departure-from-changan-early-tribulation.json (“Departure from Chang’an & Early Tribulations (Ch. 13–49)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/vol-03-the-western-kingdoms-flaming-mountains-c.json (“The Western Kingdoms & Flaming Mountains (Ch. 50–77)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west-timeline` | data/journey-to-the-west-timeline/vol-04-vulture-peak-return-to-changan-ch-78-100.json (“Vulture Peak & Return to Chang’an (Ch. 78–100)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west-hierarchy` | data/journey-to-the-west-hierarchy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Journey_to_the_West` |
| Sheet `journey-to-the-west-hierarchy` | data/journey-to-the-west-hierarchy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/List_of_Journey_to_the_West_characters` |
| Sheet `journey-to-the-west-hierarchy` | data/journey-to-the-west-hierarchy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wuxing_(Chinese_philosophy)` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/journey-to-the-west.json`, create `.scratch/journey-to-the-west/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~72 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `journey-to-the-west` | `land` | `orig` | **P2 (thin)** | `158,041 B` | `74,602 B` | `135,825 B` | `0.967` | 23 | 2 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org |
| `journey-to-the-west-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `98,445 B` | `53,907 B` | `68,539 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `journey-to-the-west-hierarchy` | `diagram:cast-hierarchy` | `orig` | **P2 (thin)** | `32,648 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `journey-to-the-west` — Chang'an to Vulture Peak · The Silk Road (P2, `land`)

- **Directory:** `data/journey-to-the-west/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** In chapter 100 the emperor counts fourteen years between the pilgrims’ departure from Chang’an and their return, from Zhenguan year 13 to year 27. Chapter numbers locate the intervening scenes. Solid badges mark historical places and sanctuaries, including Vulture Peak at Rajgir and Mount Putuo in the Zhoushan Archipel…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `158,041 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `84` | `>= 8` | ok | PASS |
| `stops` | `505` | `>= 40` | ok | PASS |
| `passages` | `116` | `>= 18` | ok | PASS |
| `sources` | `14` | `>= 5` | ok | PASS |
| `relief` | `56` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (7 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `23` | `0` | **remove 23 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 16 (10 major) · estimates: 41 · regions: 11 · titles: 30 · details: 34 · rivers: 24, hills: 14, ridges: 18.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `jttw-01.json` | Havoc in Heaven & Origins (Ch. 1–12) | 20 | 71 | 0 | 29 | **NO `route.visits` — add cited visits** |
| `jttw-02.json` | Departure from Chang’an & Early Tribulations (Ch. 13–49) | 22 | 155 | 0 | 31 | **NO `route.visits` — add cited visits** |
| `jttw-03.json` | The Western Kingdoms & Flaming Mountains (Ch. 50–77) | 22 | 146 | 0 | 29 | **NO `route.visits` — add cited visits** |
| `jttw-04.json` | Vulture Peak & Return to Chang’an (Ch. 78–100) | 20 | 133 | 0 | 25 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `journey-to-the-west` (85 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 3 of 20 in “Havoc in Heaven & Origins (Ch. 1–12)”: Jade Emperor, Patriarch Subodhi, Monkeys of Water-Curtain Cave ; 4 of 22 in “Departure from Chang’an & Early Tribulations (Ch. 13–49)”: White Bone Demon, Three Immortals of Chechi, Giant White Turtle, Empe ; 3 of 22 in “The Western Kingdoms & Flaming Mountains (Ch. 50–77)”: Queen of Western Liang, Hundred-Eyed Daoist, Jade Emperor *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 5 places: “Gaochang (Turpan)”, “Kucha”, “Khotan”, “Samarkand”, “Balkh”
- **LOOK: Source never cited** (`4`): 3 entries in the sources of “Havoc in Heaven & Origins (Ch. 1–12)”: 14 https://en.wikipedia.org/wiki/Princess_Iron_Fan, 15 https://en.wikipe ; 4 entries in the sources of “Departure from Chang’an & Early Tribulations (Ch. 13–49)”: 12 https://en.wikipedia.org/wiki/Erlang_Shen, 13 htt ; 4 entries in the sources of “The Western Kingdoms & Flaming Mountains (Ch. 50–77)”: 10 https://en.wikipedia.org/wiki/Emperor_Taizong_of_Tang *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Long note** (`73`): the note of “Sun Wukong (Monkey King)” in “Havoc in Heaven & Origins (Ch. 1–12)” is 105 words ; the note of “Tang Sanzang (Tripitaka)” in “Havoc in Heaven & Origins (Ch. 1–12)” is 74 words ; the note of “Guanyin Bodhisattva” in “Havoc in Heaven & Origins (Ch. 1–12)” is 76 words *(+70 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`1`): “White Deer Demon & Old Man of the South Pole” is 9 words
- **LOOK: Jargon** (`1`): “ledger” in 1 place: the note of “Sun Wukong (Monkey King)” in “Havoc in Heaven & Origins (Ch. 1–12)”
- **LOOK: Straight quotes** (`1`): 2 texts: “Chang'an (Tang Capital)”, “Chang'an & Tang Heartland”

**Visual Quality & Composition Standard for `journey-to-the-west` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `journey-to-the-west`:**
1. **Eradicate all 81 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/journey-to-the-west.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `158,041 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Havoc in Heaven & Origins (Ch. 1–12)”, “Departure from Chang’an & Early Tribulations (Ch. 13–49)”, “The Western Kingdoms & Flaming Mountains (Ch. 50–77)”, “Vulture Peak & Return to Chang’an (Ch. 78–100)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (85 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Long caption, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `journey-to-the-west-hierarchy` — Journey to the West · Three-Realm Celestial Hierarchy (P2, `diagram:cast-hierarchy`)

- **Directory:** `data/journey-to-the-west-hierarchy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cast-hierarchy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Journey to the West — Ten-Stratum Celestial Bureaucracy, Pilgrim Ascent & Exile Vectors, Daoist–Buddhist Patronage & Wuxing Alchemy Matrix
- **Current Sheet Note:** Maps the syncretic Three-Realm hierarchy of Wu Cheng’en’s Journey to the West (Ch. 1–100): ten ordered strata descending from Tathagata Buddha’s Western Paradise and the Daoist Three Pure Ones through Bodhisattvas, the Jade Emperor’s Lingxiao Palace, Heavenly Generals, Civil Bureaucrats, Mortal Imperial Thrones, Dragon…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `32,648 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `32,648 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `18` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cast-hierarchy` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `3` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `tiers` | Support | `10` | `>= 1` | PASS | Confidence/epistemic or hierarchical social strata separating certainty or rank levels (minimum 1). |
| `vectors` | **Core** | `5` | `>= 4` | PASS | CORE (>=4): Directional movement, rebellion, patronage, or phase-trajectory vectors with locators. |
| `splitPanel.columns` | Support | `2` | `>= 1` | PASS | Comparative schism or patronage split-panel columns contrasting rival orders (minimum 1). |
| `matrixPanel.rows` | Support | `5` | `>= 1` | PASS | Structured correspondence or vulnerability matrix rows anchored to primary passages (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 17, populated layers: 5/5.

**Current `tools/review.js` Findings on `journey-to-the-west-hierarchy` (8 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “Journey to the West — Ten-Stratum Celestial Bureaucracy,…” is 16 words ; “Wu Cheng’en’s Journey to the West — Ten Cosmic Strata, Ex…” is 17 words
- **LOOK: Jargon** (`6`): “audit” in 1 place: the badge of “81-Tribulation Mandate” ; “dossier” in 2 places: the note of “Terrestrial & Aquatic Officials”, the note of “All five pilgrim redemption arcs” ; “ledger” in 2 places: the exemplars of “Ten Yama Kings & Diyu Underworld”, “Ledger of Life & Death” *(+3 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `journey-to-the-west-hierarchy` (`diagram:cast-hierarchy`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `journey-to-the-west-hierarchy`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/journey-to-the-west.json`.
2. **Protect hard `p25` byte floor**: currently `32,648 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (8 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `journey-to-the-west-timeline` — Journey to the West · Timeline (P2, `timeline:warp`)

- **Directory:** `data/journey-to-the-west-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Five centuries pass under Five Elements Mountain. The novel counts 14 years from Zhenguan year 13 to year 27 in chapter 100. Chapter numbers locate intervening scenes without assigning historical dates.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `98,445 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `49` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `22` routes / `193` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `90` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 49, tracks: 4, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-havoc-in-heaven-origins-ch-1-12.json` | Havoc in Heaven & Origins (Ch. 1–12) | 4 | 25 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `vol-02-departure-from-changan-early-tribulation.json` | Departure from Chang’an & Early Tribulations (Ch. 13–49) | 6 | 61 | 0 | 34 | **NO `route.visits` — add cited visits** |
| `vol-03-the-western-kingdoms-flaming-mountains-c.json` | The Western Kingdoms & Flaming Mountains (Ch. 50–77) | 6 | 48 | 0 | 32 | **NO `route.visits` — add cited visits** |
| `vol-04-vulture-peak-return-to-changan-ch-78-100.json` | Vulture Peak & Return to Chang’an (Ch. 78–100) | 6 | 59 | 0 | 18 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `journey-to-the-west-timeline` (6 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 6 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Journey_to_the_West, 1 https://www.britannica.com/topic/Journey-to-the-West,
- **LOOK: Long note** (`3`): the uncertainty of “Journey to the West · Timeline” is 57 words ; the note of “The Heavenly Stables” is 46 words ; the note of “Trial 81 · The Turtle Returns” is 47 words
- **LOOK: Jargon** (`2`): “audit” in 1 place: the note of “Guanyin Bodhisattva” in “Havoc in Heaven & Origins (Ch. 1–12)” ; “ledger” in 4 places: “Staff & Hell Ledger (Ch. 3)”, the note of “Staff & Hell Ledger (Ch. 3)”, the properLabel of “Staff & Hell Ledger (Ch.

**Visual Quality & Composition Standard for `journey-to-the-west-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `journey-to-the-west-timeline`:**
1. **Eradicate all 8 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/journey-to-the-west.json`.
2. **Protect hard `p25` byte floor**: currently `98,445 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“Havoc in Heaven & Origins (Ch. 1–12)”, “Departure from Chang’an & Early Tribulations (Ch. 13–49)”, “The Western Kingdoms & Flaming Mountains (Ch. 50–77)”, “Vulture Peak & Return to Chang’an (Ch. 78–100)”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (6 total: Source never cited, Long note, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/journey-to-the-west patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/classics.json`, `data/plates/classics.json`, `docs/readings/classics.md`, and every existing file in `data/journey-to-the-west/`, `data/journey-to-the-west-timeline/`, `data/journey-to-the-west-hierarchy/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/journey-to-the-west/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/journey-to-the-west/`, `data/journey-to-the-west-hierarchy/`, `data/journey-to-the-west-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/journey-to-the-west.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/journey-to-the-west.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: journey-to-the-west (land)
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west/map.json --out .scratch/journey-to-the-west/full
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west/map.json --crop 0,0,700,480 --out .scratch/journey-to-the-west/nw
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west/map.json --crop 700,0,700,480 --out .scratch/journey-to-the-west/ne
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west/map.json --crop 0,480,700,480 --out .scratch/journey-to-the-west/sw
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west/map.json --crop 700,480,700,480 --out .scratch/journey-to-the-west/se
/usr/bin/python3 tools/preview.py journey-to-the-west --reader --out .scratch/journey-to-the-west/reader
# Sheet: journey-to-the-west-hierarchy (diagram:cast-hierarchy)
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-hierarchy/map.json --out .scratch/journey-to-the-west-hierarchy/full
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-hierarchy/map.json --crop 0,0,700,480 --out .scratch/journey-to-the-west-hierarchy/nw
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-hierarchy/map.json --crop 700,0,700,480 --out .scratch/journey-to-the-west-hierarchy/ne
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-hierarchy/map.json --crop 0,480,700,480 --out .scratch/journey-to-the-west-hierarchy/sw
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-hierarchy/map.json --crop 700,480,700,480 --out .scratch/journey-to-the-west-hierarchy/se
/usr/bin/python3 tools/preview.py journey-to-the-west-hierarchy --reader --out .scratch/journey-to-the-west-hierarchy/reader
# Sheet: journey-to-the-west-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-timeline/map.json --out .scratch/journey-to-the-west-timeline/full
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-timeline/map.json --crop 0,0,700,480 --out .scratch/journey-to-the-west-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-timeline/map.json --crop 700,0,700,480 --out .scratch/journey-to-the-west-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-timeline/map.json --crop 0,480,700,480 --out .scratch/journey-to-the-west-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/journey-to-the-west-timeline/map.json --crop 700,480,700,480 --out .scratch/journey-to-the-west-timeline/se
/usr/bin/python3 tools/preview.py journey-to-the-west-timeline --reader --out .scratch/journey-to-the-west-timeline/reader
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
}' journey-to-the-west journey-to-the-west-timeline journey-to-the-west-hierarchy

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/journey-to-the-west/map.json
/usr/bin/node tools/check.js --spec data/journey-to-the-west-timeline/map.json
/usr/bin/node tools/check.js --spec data/journey-to-the-west-hierarchy/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/journey-to-the-west/map.json --json
/usr/bin/node tools/review.js --spec data/journey-to-the-west-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/journey-to-the-west-hierarchy/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/journey-to-the-west.test.js

# 8. Validate patches/journey-to-the-west.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/journey-to-the-west.json","utf8"));
if(p.group!=="journey-to-the-west")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/journey-to-the-west.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/classics.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `journey-to-the-west` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `journey-to-the-west-hierarchy` (`diagram:cast-hierarchy`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `journey-to-the-west-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/journey-to-the-west/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/journey-to-the-west.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/journey-to-the-west.json` (NEVER `tools/kit/write.js` or shared register files).
