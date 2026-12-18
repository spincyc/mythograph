# Plan 034: Ulysses (`ulysses`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `034 / 146` |
| **Source Group** | `ulysses` (Ulysses) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.958`) |
| **Subject / Category** | `modern` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/modern.json`) |
| **Blocked Citations to Eradicate** | **59 file occurrence(s)** across 43 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/ulysses.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/modern.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/ulysses.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/ulysses/` | **P2 (thin)** | `bloomsday-full.json` (11.7 KiB), `geography.json` (3.0 KiB), `land.json` (148.1 KiB), `map.json` (0.5 KiB), `part-1-telemachia.json` (3.2 KiB), `part-2a-morning.json` (6.5 KiB), `part-2b-wandering-rocks.json` (10.7 KiB), `part-2c-afternoon-nighttown.json` (6.5 KiB), `part-3-nostos.json` (3.6 KiB), `passages.json` (11.6 KiB), `places.json` (23.8 KiB) | `234,826 B` |
| `data/ulysses-timeline/` | **P2 (thin)** | `geography.json` (59.7 KiB), `map.json` (0.6 KiB), `places.json` (0.3 KiB), `vol-01-bloomsday-16-june-1904-full-day.json` (8.3 KiB), `vol-02-part-i-telemachia-08-00-12-00.json` (1.6 KiB), `vol-03-part-ii-morning-midday-08-00-15-00.json` (2.9 KiB), `vol-04-part-ii-wandering-rocks-15-00-16-00.json` (3.7 KiB), `vol-05-part-ii-afternoon-nighttown-16-00-00-00.json` (3.4 KiB), `vol-06-part-iii-nostos-00-00-03-00.json` (2.5 KiB) | `85,125 B` |
| `data/ulysses-matrix/` | **P2 (thin)** | `geography.json` (54.5 KiB), `map.json` (0.6 KiB) | `56,448 B` |
| `data/ulysses-score/` | **P0 (stub)** | `geography.json` (14.4 KiB), `map.json` (0.6 KiB) | `15,332 B` |

- **Group Focused Test(s):** `tests/ulysses.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/ulysses.json` (write `{"group":"ulysses"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/modern.json`, `data/works/modern.json`, `docs/readings/modern.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/ulysses.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`ulysses`** (`land`): preserve sheet ID `ulysses`, book title(s) [“Bloomsday — 16 June 1904 (Full Day)”, “Part I · Telemachia (08:00–12:00)”, “Part II · Morning & Midday (08:00–15:00)”, “Part II · Wandering Rocks (15:00–16:00)”, “Part II · Afternoon & Nighttown (16:00–00:00)”, “Part III · Nostos (00:00–03:00)”], and every valid existing ID (70 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`ulysses-timeline`** (`timeline:clock`): preserve sheet ID `ulysses-timeline`, book title(s) [“Bloomsday — 16 June 1904 (Full Day)”, “Part I · Telemachia (08:00–12:00)”, “Part II · Morning & Midday (08:00–15:00)”, “Part II · Wandering Rocks (15:00–16:00)”, “Part II · Afternoon & Nighttown (16:00–00:00)”, “Part III · Nostos (00:00–03:00)”], and every valid existing ID (48 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`ulysses-matrix`** (`diagram:matrix`): preserve sheet ID `ulysses-matrix`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`ulysses-score`** (`diagram:score`): preserve sheet ID `ulysses-score`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `modern`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `ulysses` | Ulysses | James Joyce | Irish modernism | `direct` | `ulysses` | 335 / 335 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `ulysses` — *Ulysses*
- **`work.field` (clean):** `Encounters and relationships` — Project Gutenberg · Ulysses, episode 8, O’Connell Bridge (<https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap08>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **62 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/clock-ulysses.json` | 32.8 KiB | JSON keys: title, targets[1], confidence, summary, episodes[18], sections[19], joins[35], paragraphRule, constraints[6], projection |
| `research/chronology/clock-ulysses.md` | 2.8 KiB | Ulysses / Repeated moments in Dublin · Reading the evidence · Two misleading subtractions |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/urban-insets/ulysses.json` | 41.1 KiB | JSON keys: id, title, summary, baseline, targets[1], confidence, sources{6}, panel{9}, calibration{3}, calibrationNote |
| `research/companions-v3/urban-insets/ulysses.md` | 4.3 KiB | Ulysses / Two numbers for Davy Byrne’s · Read the two witnesses together · Build the inset · Replay |
| `research/craft-v2/typography-and-labels.json` | 47.9 KiB | JSON keys: id, title, summary, targets[1], baseline, confidence, sources[14], references[3], measurements{8}, stress{5} |
| `research/craft-v2/typography-and-labels.md` | 9.7 KiB | A legible bend in the Liffey · Where layout belongs · From path to pen · Optical ladder · Collision and routing contract |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |

**Additional linked research files (44, grouped by directory):**
- `research/craft/`: `print-editions.json`, `print-editions.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `scale-breaks.json`, `scale-breaks.md`
- `research/scenes/`: `ulysses.json`, `ulysses.md`
- `research/studies-v2/`: `clocks.json`, `clocks.md`
- `research/tours-v2/`: `days.json`, `days.md`
- `research/ui-presentation/`: `controls.json`, `controls.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/unification-v2/`: `homecomings.json`, `homecomings.md`, `late-letters.json`, `late-letters.md`, `objects.json`, `objects.md`, `underworlds.json`, `underworlds.md`
- `research/unification-v4/`: `mirrors.json`, `mirrors.md`, `signals.json`, `signals.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
- `research/verification-v2/`: `live-sheets.json`, `live-sheets.md`

### 3.3 Tailored Primary-Source Internet Research Strategy

**Primary Track: Public-Domain / Classical / Pre-1930 Full Text**
1. **Locate and read the complete primary text directly** in authoritative open archives: Project Gutenberg (`gutenberg.org`), Wikisource (`en.wikisource.org`), Perseus Digital Library (`perseus.tufts.edu`), Internet Archive (`archive.org`), Folger Shakespeare Library (`folger.edu`, noting `⟨ ⟩` Quarto-only and `[ ]` Folio-only lines), Faded Page (`fadedpage.com`), or digitized critical/Loeb translations.
2. **Verify every entity in the actual text**: search the primary text file (saved inside `.scratch/`) for EVERY settlement, character, compass bearing, distance, date, chapter/book/canto/section number, and turning point — NEVER rely on memory or secondary summaries.
3. **Cite edition + precise structural locator**: record translator, edition/publisher/year, and exact Book/Chapter/Part/Section/Line (e.g., `Book IV, §§12–18` or `Part II, Ch. 14`). Preserve working primary HTTPS links and register any new web URLs in `patches/ulysses.json` (after confirming they are not already in `data/citations.json`).
4. **Cross-check geographic & historical coordinates** (for real-world land maps): verify historical place coordinates against authoritative gazetteers (Pleiades `pleiades.stoa.org`, GeoNames, Barrington Atlas references, David Rumsey historical maps) and use the exact historical/textual spelling on the map.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 59 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ulysses_(novel)` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bloomsday` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dublin_United_Transport_Company` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Loopline_Bridge` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/James_Joyce_Tower_and_Museum` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/7_Eccles_Street` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Glasnevin_Cemetery` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sandymount_Strand` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Howth_Head` |
| Sheet `ulysses` | data/ulysses/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Monto` |
| Sheet `ulysses` | data/ulysses/bloomsday-full.json (“Bloomsday — 16 June 1904 (Full Day)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ulysses_(novel)` |
| Sheet `ulysses` | data/ulysses/bloomsday-full.json (“Bloomsday — 16 June 1904 (Full Day)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bloomsday` |
| Sheet `ulysses` | data/ulysses/bloomsday-full.json (“Bloomsday — 16 June 1904 (Full Day)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gilbert_schema_for_Ulysses` |
| Sheet `ulysses` | data/ulysses/bloomsday-full.json (“Bloomsday — 16 June 1904 (Full Day)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Linati_schema_for_Ulysses` |
| Sheet `ulysses` | data/ulysses/part-1-telemachia.json (“Part I · Telemachia (08:00–12:00)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Telemachus_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-1-telemachia.json (“Part I · Telemachia (08:00–12:00)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nestor_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-1-telemachia.json (“Part I · Telemachia (08:00–12:00)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Proteus_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-1-telemachia.json (“Part I · Telemachia (08:00–12:00)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/James_Joyce_Tower_and_Museum` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Calypso_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lotus_Eaters_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Hades_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Aeolus_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Lestrygonians_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Scylla_and_Charybdis_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sweny%27s` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Davy_Byrne%27s` |
| Sheet `ulysses` | data/ulysses/part-2a-morning.json (“Part II · Morning & Midday (08:00–15:00)”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Glasnevin_Cemetery` |
| Sheet `ulysses` | data/ulysses/part-2b-wandering-rocks.json (“Part II · Wandering Rocks (15:00–16:00)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Wandering_Rocks_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2b-wandering-rocks.json (“Part II · Wandering Rocks (15:00–16:00)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Dublin_United_Transport_Company` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sirens_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Cyclops_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nausicaa_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Oxen_of_the_Sun_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Circe_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/National_Maternity_Hospital,_Dublin` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Monto` |
| Sheet `ulysses` | data/ulysses/part-2c-afternoon-nighttown.json (“Part II · Afternoon & Nighttown (16:00–00:00)”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Loopline_Bridge` |
| Sheet `ulysses` | data/ulysses/part-3-nostos.json (“Part III · Nostos (00:00–03:00)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Eumaeus_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-3-nostos.json (“Part III · Nostos (00:00–03:00)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ithaca_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-3-nostos.json (“Part III · Nostos (00:00–03:00)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Penelope_(Ulysses_episode)` |
| Sheet `ulysses` | data/ulysses/part-3-nostos.json (“Part III · Nostos (00:00–03:00)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/7_Eccles_Street` |
| Sheet `ulysses` | data/ulysses/part-3-nostos.json (“Part III · Nostos (00:00–03:00)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Howth_Head` |
| Sheet `ulysses-timeline` | data/ulysses-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ulysses_(novel)` |
| Sheet `ulysses-timeline` | data/ulysses-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Bloomsday` |
| Sheet `ulysses-timeline` | data/ulysses-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gilbert_schema_for_Ulysses` |
| Sheet `ulysses-timeline` | data/ulysses-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Linati_schema_for_Ulysses` |
| Sheet `ulysses-matrix` | data/ulysses-matrix/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ulysses_(novel)` |
| Sheet `ulysses-matrix` | data/ulysses-matrix/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gilbert_schema_for_Ulysses` |
| Sheet `ulysses-matrix` | data/ulysses-matrix/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Linati_schema_for_Ulysses` |
| Sheet `ulysses-score` | data/ulysses-score/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Ulysses_(novel)` |
| Sheet `ulysses-score` | data/ulysses-score/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gilbert_schema_for_Ulysses` |
| Sheet `ulysses-score` | data/ulysses-score/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Linati_schema_for_Ulysses` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[1] (1-based #2; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/7_Eccles_Street` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[3] (1-based #4; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Nelson%27s_Pillar` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[8] (1-based #9; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Davy_Byrne%27s_pub` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[16] (1-based #17; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/National_Library_of_Ireland` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[17] (1-based #18; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/National_Maternity_Hospital,_Dublin` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[19] (1-based #20; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Sweny%27s_Pharmacy` |
| Plate `ulysses` | data/plates/modern.json -> ulysses.sources[22] (1-based #23; cited by no event row) | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/St_Andrew%27s_Church,_Westland_Row,_Dublin` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/ulysses.json`, create `.scratch/ulysses/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~114 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `ulysses` | `land` (survey) | `orig` | **P2 (thin)** | `234,826 B` | `74,602 B` | `135,825 B` | `1.000` | 33 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `ulysses-timeline` | `timeline:clock` | `orig` | **P2 (thin)** | `85,125 B` | `53,907 B` | `68,539 B` | `1.000` | 4 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `ulysses-matrix` | `diagram:matrix` | `orig` | **P2 (thin)** | `56,448 B` | `23,148 B` | `29,005 B` | `1.000` | 3 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `ulysses-score` | `diagram:score` | `orig` | **P0 (stub)** | `15,332 B` | `23,148 B` | `29,005 B` | `0.958` | 3 | 3 deficit(s): dirBytes: 15332 < 20480; dirBytes: 15332 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `ulysses-score` — Ulysses · Sirens, Wandering Rocks & Dublin Cue Score (P0, `diagram:score`)

- **Directory:** `data/ulysses-score/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.958` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:score`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** From the tuner’s cane to St George’s
- **Current Sheet Note:** Joyce brings back the blind tuner’s tapping cane in “Sirens”. Follow its echoes through the Ormond Hotel, then listen for St George’s bells as Stephen leaves Bloom and Molly counts the strokes in bed. The cues follow the order of the text.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `15,332 B` | **`23,148 B`** (p50: `29,005 B`) | **+7,816 B needed** | **FAIL** |
| `dirBytes` (structural) | `15,332 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +5,148 B | **FAIL** |
| `sources` | `11` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:score` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `sections` | Support | `4` | `>= 1` | PASS | Structural musical/dramatic movements or scenes segmenting the score ruler (minimum 1). |
| `staves` | Support | `4` | `>= 1` | PASS | Horizontal staves separating external cues, spoken/sung voices, and internal recollections (minimum 1). |
| `cues` | **Core** | `14` | `>= 4` | PASS | CORE (>=4): Timed acoustic, visual, spoken, or stage cues anchored to exact scene/line locators. |
| `anchors` | Support | `4` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 15332 < 20480`
- `dirBytes: 15332 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 9, populated layers: 4/4.

**Visual Quality & Composition Standard for `ulysses-score` (`diagram:score`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `ulysses-score`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/ulysses.json`.
2. **Meet hard historical `p25` byte floor (+7,816 B minimum, from 15,332 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 4: `ulysses` — Dublin · 16 June 1904 (P2, `land`, survey)

- **Directory:** `data/ulysses/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** City / Architectural Survey Map (`land`, `survey: true`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `sherlock-holmes`, `mrs-dalloway`, `bas-lag-new-crobuzon`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-scale 1:1 conformal 1904 Ordnance Survey projection of Greater Dublin Bay (tangent 53.332° N; 100 units = 1 statute mile, 16.09 m/unit) depicting Thursday, 16 June 1904 (Bloomsday) with period street and station names (Sackville Street, Great Brunswick Street, Great Britain Street, Rutland Square, Lower Tyrone Str…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `234,826 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `59` | `>= 8` | ok | PASS |
| `stops` | `328` | `>= 60` | ok | PASS |
| `passages` | `46` | `>= 30` | ok | PASS |
| `sources` | `34` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `33` | `0` | **remove 33 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 70 (15 major) · estimates: 0 · regions: 9 · titles: 13 · details: 74 · rivers: 4, hills: 0, ridges: 3.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `bloomsday-full.json` | Bloomsday — 16 June 1904 (Full Day) | 12 | 136 | 0 | 25 | **NO `route.visits` — add cited visits** |
| `part-1-telemachia.json` | Part I · Telemachia (08:00–12:00) | 5 | 14 | 0 | 10 | **NO `route.visits` — add cited visits** |
| `part-2a-morning.json` | Part II · Morning & Midday (08:00–15:00) | 8 | 58 | 0 | 17 | **NO `route.visits` — add cited visits** |
| `part-2b-wandering-rocks.json` | Part II · Wandering Rocks (15:00–16:00) | 21 | 49 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `part-2c-afternoon-nighttown.json` | Part II · Afternoon & Nighttown (16:00–00:00) | 9 | 43 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `part-3-nostos.json` | Part III · Nostos (00:00–03:00) | 4 | 28 | 0 | 10 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `ulysses` (5 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 1 of 12 in “Bloomsday — 16 June 1904 (Full Day)”: Molly Bloom ; 1 of 5 in “Part I · Telemachia (08:00–12:00)”: Garrett Deasy ; 7 of 21 in “Part II · Wandering Rocks (15:00–16:00)”: Corny Kelleher, The Dedalus Sisters, Miss Dunne, Ned Lambert & Rev. Hugh C. Love, Leop *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 6 places: “Kingstown Harbour”, “Howth Head”, “Custom House”, “St Stephen’s Green”, “Pigeon House”, “Poolbeg Lighthouse”

**Visual Quality & Composition Standard for `ulysses` (`land`):**
- Walkable urban / compound ground on the `1400×960` canvas (14-unit margin). Street grid, districts, waterways, landmarks, and architectural zones must reflect real or text-verified spatial geometry.
- Hard structural floors for `survey: true`: `routes >= 8`, `stops >= 60`, `passages >= 30`, `sources >= 5`, AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Hierarchy: `3–8` `major: true` focal landmarks, `12–40+` secondary stops, fine-grained micro-locations gated behind `minZoom: 1.5–2.5` in `details` so overview stays uncluttered, and `4–8` framed `regions` for menu zoom.
- Journeys: One distinct route per major character/party/subplot per volume. Every leg must follow real streets/rivers/corridors via bent `passages` (NEVER straight lines slicing across buildings or rivers); use `break` with a plain reason when the text jumps off-stage.
- Dynamic reader contract: Include `route.visits` with stable `id`, exact chapter/scene `locator`, plain `<45`-word present-tense `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly scattered dots, uniform label sizes, unlabeled blocks, straight-line teleports across city quarters, or bare corners.

**Exact Remediation Actions for `ulysses`:**
1. **Eradicate all 42 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/ulysses.json`.
2. **Protect hard `p25` byte floor**: currently `234,826 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Bloomsday — 16 June 1904 (Full Day)”, “Part I · Telemachia (08:00–12:00)”, “Part II · Morning & Midday (08:00–15:00)”, “Part II · Wandering Rocks (15:00–16:00)”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (5 total: Journey with one stop, Place no journey visits)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `ulysses-matrix` — Ulysses · Schema Matrix (P2, `diagram:matrix`)

- **Directory:** `data/ulysses-matrix/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:matrix`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** 16 June 1904 · Gilbert and Linati
- **Current Sheet Note:** Stephen and Bloom narrowly miss each other at the newspaper offices and pass at the National Library. Follow their ribbons until they meet at Holles Street Hospital. Joyce’s plan for Carlo Linati (September 1920) and the outline Stuart Gilbert published in 1930 differ in places. The mark [L] gives Linati’s colours and …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `56,448 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `56,448 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `25` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:matrix` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `groups` | Support | `3` | `>= 1` | PASS | Structural groupings clustering columns, rows, or hierarchy factions (minimum 1). |
| `columns` | **Core** | `18` | `>= 4` | PASS | CORE (>=4): Ordered textual/structural columns (episodes, chapters, books, acts) across the matrix. |
| `rows` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Distinct structural strands, motifs, characters, or concordance rows. |
| `cells.phase` | Support | `18` | `>= 1` | PASS | Phase-coded cell states marking structural alignment across rows and columns (minimum 1). |
| `cells.swatch` | Support | `18` | `>= 1` | PASS | Swatch-coded visual cells encoding secondary categorical properties (minimum 1). |
| `ribbons.tracks` | Support | `4` | `>= 1` | PASS | Horizontal continuity ribbons connecting recurring entities across matrix columns (minimum 1). |
| `motifs.lanes` | Support | `5` | `>= 1` | PASS | Synchronized motif recurrence lanes running beneath or across matrix columns (minimum 1). |
| `substrip.items` | Support | `19` | `>= 1` | PASS | Synchronized bottom substrip markers highlighting episode/chapter landmarks (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 13, populated layers: 8/8.

**Visual Quality & Composition Standard for `ulysses-matrix` (`diagram:matrix`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `ulysses-matrix`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/ulysses.json`.
2. **Protect hard `p25` byte floor**: currently `56,448 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 4: `ulysses-timeline` — Ulysses · Timeline (P2, `timeline:clock`)

- **Directory:** `data/ulysses-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Single-day / short-span horological timeline (`timeline:clock`): synchronized clock hours/minutes showing simultaneous scenes and auditory/physical overlaps.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `dark-timeline`, `snow-crash-timeline` (81,421 B)
- **Current Sheet Note:** Times are estimates based on the episode sequence and clock references. The last scene takes place before dawn, with no fixed ending time.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `85,125 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `48` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `15` | `>= 4` | ok | PASS |
| `routes / stops` | `31` routes / `210` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `26` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 48, tracks: 4, links: 15.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-bloomsday-16-june-1904-full-day.json` | Bloomsday — 16 June 1904 (Full Day) | 8 | 105 | 0 | 20 | **NO `route.visits` — add cited visits** |
| `vol-02-part-i-telemachia-08-00-12-00.json` | Part I · Telemachia (08:00–12:00) | 2 | 10 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-03-part-ii-morning-midday-08-00-15-00.json` | Part II · Morning & Midday (08:00–15:00) | 4 | 22 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-04-part-ii-wandering-rocks-15-00-16-00.json` | Part II · Wandering Rocks (15:00–16:00) | 8 | 31 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-05-part-ii-afternoon-nighttown-16-00-00-00.json` | Part II · Afternoon & Nighttown (16:00–00:00) | 5 | 24 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-06-part-iii-nostos-00-00-03-00.json` | Part III · Nostos (00:00–03:00) | 4 | 18 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Visual Quality & Composition Standard for `ulysses-timeline` (`timeline:clock`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `ulysses-timeline`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/ulysses.json`.
2. **Protect hard `p25` byte floor**: currently `85,125 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 6 volume(s) currently lacking visit callouts** (“Bloomsday — 16 June 1904 (Full Day)”, “Part I · Telemachia (08:00–12:00)”, “Part II · Morning & Midday (08:00–15:00)”, “Part II · Wandering Rocks (15:00–16:00)”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/ulysses.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/ulysses.json` **COMPLETELY REPLACES** the work's object in `data/plates/modern.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `ulysses` (`data/plates/modern.json`)
- **Current metrics:** 335 events, 26 sources, 25 places, 8 routes, 16 links.
- **Current `focus`:** The most frequent episode for sea is the first, and for water the seventeenth. In between, the stage directions and voices of Circe produce the highest count for money. The return to Eccles Street changes both scale and register.
- **Current `limit`:** Paragraph ranges are local to the episode. Recollections, headlines, and dramatic directions are different frames of reference. The chords locate endpoints, with no claim to the exact pavement taken in 1904.
- **Blocked URLs to eradicate (7):** `https://en.wikipedia.org/wiki/7_Eccles_Street`, `https://en.wikipedia.org/wiki/Davy_Byrne%27s_pub`, `https://en.wikipedia.org/wiki/National_Library_of_Ireland`, `https://en.wikipedia.org/wiki/National_Maternity_Hospital,_Dublin`, `https://en.wikipedia.org/wiki/Nelson%27s_Pillar`, `https://en.wikipedia.org/wiki/St_Andrew%27s_Church,_Westland_Row,_Dublin`, `https://en.wikipedia.org/wiki/Sweny%27s_Pharmacy`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/ulysses patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/modern.json`, `data/plates/modern.json`, `docs/readings/modern.md`, and every existing file in `data/ulysses/`, `data/ulysses-timeline/`, `data/ulysses-matrix/`, `data/ulysses-score/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/ulysses/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/ulysses-score/`, `data/ulysses/`, `data/ulysses-matrix/`, `data/ulysses-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/ulysses.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/ulysses.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: ulysses-score (diagram:score)
/usr/bin/python3 tools/preview.py --spec data/ulysses-score/map.json --out .scratch/ulysses-score/full
/usr/bin/python3 tools/preview.py --spec data/ulysses-score/map.json --crop 0,0,700,480 --out .scratch/ulysses-score/nw
/usr/bin/python3 tools/preview.py --spec data/ulysses-score/map.json --crop 700,0,700,480 --out .scratch/ulysses-score/ne
/usr/bin/python3 tools/preview.py --spec data/ulysses-score/map.json --crop 0,480,700,480 --out .scratch/ulysses-score/sw
/usr/bin/python3 tools/preview.py --spec data/ulysses-score/map.json --crop 700,480,700,480 --out .scratch/ulysses-score/se
/usr/bin/python3 tools/preview.py ulysses-score --reader --out .scratch/ulysses-score/reader
# Sheet: ulysses (land)
/usr/bin/python3 tools/preview.py --spec data/ulysses/map.json --out .scratch/ulysses/full
/usr/bin/python3 tools/preview.py --spec data/ulysses/map.json --crop 0,0,700,480 --out .scratch/ulysses/nw
/usr/bin/python3 tools/preview.py --spec data/ulysses/map.json --crop 700,0,700,480 --out .scratch/ulysses/ne
/usr/bin/python3 tools/preview.py --spec data/ulysses/map.json --crop 0,480,700,480 --out .scratch/ulysses/sw
/usr/bin/python3 tools/preview.py --spec data/ulysses/map.json --crop 700,480,700,480 --out .scratch/ulysses/se
/usr/bin/python3 tools/preview.py ulysses --reader --out .scratch/ulysses/reader
# Sheet: ulysses-matrix (diagram:matrix)
/usr/bin/python3 tools/preview.py --spec data/ulysses-matrix/map.json --out .scratch/ulysses-matrix/full
/usr/bin/python3 tools/preview.py --spec data/ulysses-matrix/map.json --crop 0,0,700,480 --out .scratch/ulysses-matrix/nw
/usr/bin/python3 tools/preview.py --spec data/ulysses-matrix/map.json --crop 700,0,700,480 --out .scratch/ulysses-matrix/ne
/usr/bin/python3 tools/preview.py --spec data/ulysses-matrix/map.json --crop 0,480,700,480 --out .scratch/ulysses-matrix/sw
/usr/bin/python3 tools/preview.py --spec data/ulysses-matrix/map.json --crop 700,480,700,480 --out .scratch/ulysses-matrix/se
/usr/bin/python3 tools/preview.py ulysses-matrix --reader --out .scratch/ulysses-matrix/reader
# Sheet: ulysses-timeline (timeline:clock)
/usr/bin/python3 tools/preview.py --spec data/ulysses-timeline/map.json --out .scratch/ulysses-timeline/full
/usr/bin/python3 tools/preview.py --spec data/ulysses-timeline/map.json --crop 0,0,700,480 --out .scratch/ulysses-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/ulysses-timeline/map.json --crop 700,0,700,480 --out .scratch/ulysses-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/ulysses-timeline/map.json --crop 0,480,700,480 --out .scratch/ulysses-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/ulysses-timeline/map.json --crop 700,480,700,480 --out .scratch/ulysses-timeline/se
/usr/bin/python3 tools/preview.py ulysses-timeline --reader --out .scratch/ulysses-timeline/reader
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
}' ulysses ulysses-timeline ulysses-matrix ulysses-score

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/ulysses/map.json
/usr/bin/node tools/check.js --spec data/ulysses-timeline/map.json
/usr/bin/node tools/check.js --spec data/ulysses-matrix/map.json
/usr/bin/node tools/check.js --spec data/ulysses-score/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/ulysses/map.json --json
/usr/bin/node tools/review.js --spec data/ulysses-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/ulysses-matrix/map.json --json
/usr/bin/node tools/review.js --spec data/ulysses-score/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/ulysses.test.js

# 8. Validate patches/ulysses.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/ulysses.json","utf8"));
if(p.group!=="ulysses")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/ulysses.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/modern.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `ulysses-score` (`diagram:score`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `ulysses` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `ulysses-matrix` (`diagram:matrix`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `ulysses-timeline` (`timeline:clock`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `ulysses`:** Complete replacement plate submitted in `patches/ulysses.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/ulysses/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/ulysses.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/ulysses.json` (NEVER `tools/kit/write.js` or shared register files).
