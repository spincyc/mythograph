# Plan 041: Between Two Fires (`between-two-fires`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `041 / 146` |
| **Source Group** | `between-two-fires` (Between Two Fires) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **51 file occurrence(s)** across 33 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/between-two-fires.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/between-two-fires.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/between-two-fires/` | **P2 (thin)** | `between-two-fires.json` (20.6 KiB), `geography.json` (4.3 KiB), `land.json` (23.6 KiB), `map.json` (0.4 KiB), `passages.json` (9.5 KiB), `places.json` (16.0 KiB) | `76,138 B` |
| `data/between-two-fires-timeline/` | **P0 (stub)** | `geography.json` (36.4 KiB), `map.json` (0.4 KiB), `places.json` (0.4 KiB), `vol-01-between-two-fires.json` (6.0 KiB) | `44,290 B` |
| `data/between-two-fires-itinerary/` | **P1 (thin)** | `geography.json` (21.0 KiB), `map.json` (0.6 KiB) | `22,093 B` |

- **Group Focused Test(s):** `tests/between-two-fires.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/between-two-fires.json` (write `{"group":"between-two-fires"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/between-two-fires.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`between-two-fires`** (`land`): preserve sheet ID `between-two-fires`, book title(s) [“Between Two Fires”], and every valid existing ID (27 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`between-two-fires-timeline`** (`timeline:chronicle`): preserve sheet ID `between-two-fires-timeline`, book title(s) [“Between Two Fires”], and every valid existing ID (35 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`between-two-fires-itinerary`** (`diagram:itinerary`): preserve sheet ID `between-two-fires-itinerary`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `between-two-fires` | Between Two Fires | Christopher Buehlman | Medieval plague horror | `direct` | `between-two-fires` / Between Two Fires | 17 / 17 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `between-two-fires` — *Between Two Fires*
- **`work.field` (clean):** `Encounters and relationships` — Macmillan publisher excerpt · Chapter 1, Of the Donkey · Normandy before the barn (<https://us.macmillan.com/books/9781250439208/betweentwofires/>)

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
| `research/cartography/real-world-gazetteers.json` | 192.8 KiB | JSON keys: title, targets[11], summary, confidence, scope, conventions{5}, points[371], controls{10}, legs[64], stoneAudit{7} |
| `research/cartography/real-world-gazetteers.md` | 16.7 KiB | Distances between witnesses and places · Which distance is being measured? · The West Line as a control · Passage register · Ulysses · Mrs Dalloway · The Cemetery of Forgotten Books · Between Two Fires |
| `research/chronology/scene-anchors.json` | 13.9 KiB | JSON keys: title, targets[9], summary, confidence, cases[9] |
| `research/chronology/scene-anchors.md` | 5.3 KiB | Nine local clocks hidden in opening scenes · The Wheel of Time · The Elric Saga · The Coldfire Trilogy · The Dying Earth · Earthsea · Between Two Fires · The Books of Babel |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-traces.json` | 56.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[10], citations[10], plates[5] |
| `research/diagrams-v2/plates-traces.md` | 13.2 KiB | Traces · What survives a broken sequence · Rifters · Two ways to count five years · Broken Earth · Voices bracketing an interlude · Bas-Lag · A credential acquired in arrears · Between Two Fires · Bread, burial and the barn · Zafón · Copies that carry messages · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-power.json`, `atlases-power.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `thresholds-oracles.json`, `thresholds-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Between%20Two%20Fires%20Christopher%20Buehlman` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 51 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Between_Two_Fires_(novel)` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Froissart%27s_Chronicles` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Chirurgia_Magna` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Death` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Battle_of_Cr%C3%A9cy` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Avignon_Papacy` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pope_Clement_VI` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guy_de_Chauliac` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Palais_des_Papes` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Comtat_Venaissin` |
| Sheet `between-two-fires` | data/between-two-fires/geography.json -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Villeneuve-l%C3%A8s-Avignon` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Between_Two_Fires_(novel)` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/summary/` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/character-list/` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Battle_of_Cr%C3%A9cy` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Avignon_Papacy` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pope_Clement_VI` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guy_de_Chauliac` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Palais_des_Papes` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Death` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[10] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-2-summary/` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[11] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-3-summary/` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[12] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-5-epilogue-summary/` |
| Sheet `between-two-fires` | data/between-two-fires/between-two-fires.json (“Between Two Fires”) -> sources[13] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-1-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Between_Two_Fires_(novel)` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Battle_of_Cr%C3%A9cy` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Death` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pope_Clement_VI` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Guy_de_Chauliac` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[5] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[8] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-1-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-2-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-3-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-4-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/geography.json -> sources[12] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-5-epilogue-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/vol-01-between-two-fires.json (“Between Two Fires”) -> sources[0] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-1-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/vol-01-between-two-fires.json (“Between Two Fires”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-2-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/vol-01-between-two-fires.json (“Between Two Fires”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-3-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/vol-01-between-two-fires.json (“Between Two Fires”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/vol-01-between-two-fires.json (“Between Two Fires”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-5-epilogue-summary/` |
| Sheet `between-two-fires-timeline` | data/between-two-fires-timeline/vol-01-between-two-fires.json (“Between Two Fires”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-4-summary/` |
| Sheet `between-two-fires-itinerary` | data/between-two-fires-itinerary/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Between_Two_Fires_(novel)` |
| Sheet `between-two-fires-itinerary` | data/between-two-fires-itinerary/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Black_Death` |
| Sheet `between-two-fires-itinerary` | data/between-two-fires-itinerary/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Pope_Clement_VI` |
| Sheet `between-two-fires-itinerary` | data/between-two-fires-itinerary/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Palais_des_Papes` |
| Sheet `between-two-fires-itinerary` | data/between-two-fires-itinerary/geography.json -> sources[5] | `supersummary.com` | `https://www.supersummary.com/between-two-fires/summary/` |
| Plate `between-two-fires` | data/plates/fantastic.json -> between-two-fires.sources[1] (1-based #2; cited by #2 (I · burial: A task), #3 (I · destinations: Two cities), #4 (I · escort: A short walk)) | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-1-summary/` |
| Plate `between-two-fires` | data/plates/fantastic.json -> between-two-fires.sources[2] (1-based #3; cited by #5 (II · lodging: Another household)) | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-2-summary/` |
| Plate `between-two-fires` | data/plates/fantastic.json -> between-two-fires.sources[5] (1-based #6; cited by #8 (III · last request: A brother’s name), #9 (III · separation: A loss)) | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-3-summary/` |
| Plate `between-two-fires` | data/plates/fantastic.json -> between-two-fires.sources[6] (1-based #7; cited by #10 (IV · stable: An undeliverable gift)) | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-4-summary/` |
| Plate `between-two-fires` | data/plates/fantastic.json -> between-two-fires.sources[8] (1-based #9; cited by #12 (V · papal household: Recognition), #13 (V · intervention: A defence), #14 (V · below: A forgotten name), #15 (V · awakening: Back among the dead), #16 (V · barn again: Changed evidence)) | `supersummary.com` | `https://www.supersummary.com/between-two-fires/part-5-epilogue-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/between-two-fires.json`, create `.scratch/between-two-fires/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~98 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `between-two-fires` | `land` | `orig` | **P2 (thin)** | `76,138 B` | `74,602 B` | `135,825 B` | `0.967` | 17 | 3 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org; … |
| `between-two-fires-timeline` | `timeline:chronicle` | `orig` | **P0 (stub)** | `44,290 B` | `53,907 B` | `68,539 B` | `1.000` | 11 | 3 deficit(s): dirBytes: 44290 < historical p25 53907; weak_citation: en.wikipedia.org; … |
| `between-two-fires-itinerary` | `diagram:itinerary` | `orig` | **P1 (thin)** | `22,093 B` | `23,148 B` | `29,005 B` | `1.000` | 5 | 3 deficit(s): dirBytes: 22093 < historical p25 23148; weak_citation: en.wikipedia.org; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `between-two-fires-timeline` — Between Two Fires · Timeline (P0, `timeline:chronicle`)

- **Directory:** `data/between-two-fires-timeline/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The ruined city survives Thomas’s death and return. The barn scene recurs with one crucial change in what Delphine remembers.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `44,290 B` | **`53,907 B`** (p50: `68,539 B`) | **+9,617 B needed** | **FAIL** |
| `events` | `35` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `6` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `112` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `15` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `11` | `0` | **remove 11 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 44290 < historical p25 53907`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 35, tracks: 3, links: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-between-two-fires.json` | Between Two Fires | 9 | 112 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `between-two-fires-timeline` (1 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 3 entries in geography.sources: 2 https://en.wikipedia.org/wiki/Black_Death, 3 https://en.wikipedia.org/wiki/Pope_Clement_VI, 4 https://en.w

**Visual Quality & Composition Standard for `between-two-fires-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `between-two-fires-timeline`:**
1. **Eradicate all 17 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/between-two-fires.json`.
2. **Meet hard historical `p25` byte floor (+9,617 B minimum, from 44,290 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Between Two Fires”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (1 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `between-two-fires-itinerary` — Between Two Fires · 1348 Plague Road Marey Itinerary (P1, `diagram:itinerary`)

- **Directory:** `data/between-two-fires-itinerary/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:itinerary`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `robinson-crusoe-itinerary` (46,414 B), `os-sertoes-itinerary` (41,380 B), `cryptonomicon-itinerary` (38,199 B)
- **Current Subtitle:** Christopher Buehlman (2012) · Normandy to Avignon
- **Current Sheet Note:** Thomas, Delphine and Father Matthieu seek shelter on the plague road. Bel-phegor’s castle vanishes at dawn. Four stretches of the journey count days. The last two scenes follow Thomas out of Hell and back to the barn without saying how much time passes.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `22,093 B` | **`23,148 B`** (p50: `29,005 B`) | **+1,055 B needed** | **FAIL** |
| `dirBytes` (structural) | `22,093 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `5` | `0` | **remove 5 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:itinerary` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stations` | **Core** | `7` | `>= 4` | PASS | CORE (>=4): Ordered spatial stations (cities, rooms, stages, ports) along the Marey vertical axis. |
| `travelers` | Support | `3` | `>= 1` | PASS | Distinct named travelers/parties traced as diagonal space-time lines across stations (minimum 1). |
| `panels` | Support | `5` | `>= 1` | PASS | Structured side/inset detail panels accompanying the primary visualization (minimum 1). |
| `samples` | Support | `16` | `>= 1` | PASS | Grounded dwell bars, sightings, requested stays, or uncertain transit gaps with locators (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 22093 < historical p25 23148`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** top-level spec keys: 12, populated layers: 4/4.

**Current `tools/review.js` Findings on `between-two-fires-itinerary` (2 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`2`): “audit” in 1 place: “Confirmed Dwell Audit & Dossier” ; “dossier” in 1 place: “Confirmed Dwell Audit & Dossier”

**Visual Quality & Composition Standard for `between-two-fires-itinerary` (`diagram:itinerary`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `between-two-fires-itinerary`:**
1. **Eradicate all 5 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/between-two-fires.json`.
2. **Meet hard historical `p25` byte floor (+1,055 B minimum, from 22,093 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (2 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `between-two-fires` — Black Death France (1348) (P2, `land`)

- **Directory:** `data/between-two-fires/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** True-aspect projection of 1348 Medieval France (centered on 46.7° N, 1.5° E) following the Battle of Crécy (1346), the English capture of Calais (1347), and Pope Clement VI’s purchase of Avignon (June 1348), when Dauphiné and Provence still lay east of the Rhône frontier in the Holy Roman Empire. Real historical cities…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `76,138 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `28` | `>= 8` | ok | PASS |
| `stops` | `197` | `>= 40` | ok | PASS |
| `passages` | `45` | `>= 18` | ok | PASS |
| `sources` | `12` | `>= 5` | ok | PASS |
| `relief` | `24` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (7 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `17` | `0` | **remove 17 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 27 (15 major) · estimates: 21 · regions: 12 · titles: 43 · details: 34 · rivers: 11, hills: 3, ridges: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `between-two-fires.json` | Between Two Fires | 28 | 197 | 0 | 19 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `between-two-fires` (15 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`1`): 4 of 28 in “Between Two Fires”: Godefroy, Sister Broom, Azazel, Mammon
- **LOOK: Place no journey visits** (`1`): 6 places: “Calais”, “Rouen”, “Notre-Dame de Paris”, “Grand Châtelet”, “Dijon”, “Marseille”
- **LOOK: Long note** (`11`): the note of “Thomas de Givras” in “Between Two Fires” is 70 words ; the note of “Delphine” in “Between Two Fires” is 46 words ; the note of “Road to Avignon & Hell” in “Between Two Fires” is 51 words *(+8 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Robert Hanicotte” in “Between Two Fires”
- **LOOK: Straight quotes** (`1`): 1 text: “Pont Saint-Bénézet (Pont d'Avignon)”

**Visual Quality & Composition Standard for `between-two-fires` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `between-two-fires`:**
1. **Eradicate all 24 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/between-two-fires.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `76,138 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Between Two Fires”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (15 total: Journey with one stop, Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/between-two-fires.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/between-two-fires.json` **COMPLETELY REPLACES** the work's object in `data/plates/fantastic.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `between-two-fires` (`data/plates/fantastic.json`)
- **Current metrics:** 17 events, 10 sources, 7 places, 2 routes, 9 links.
- **Current `focus`:** A promise of wine links the brothers at opposite ends of a journey. By the time Robert considers the gift, the reader knows what his brother wanted and why a reply can never arrive.
- **Current `limit`:** The opening excerpt and selected passages anchor the journey. Chapter accounts supply the brothers’ intentions and the close. Jehan explains the nighttime danger, but the first warning has no secure speaker. Hell has no measured duration here.
- **Blocked URLs to eradicate (5):** `https://www.supersummary.com/between-two-fires/part-1-summary/`, `https://www.supersummary.com/between-two-fires/part-2-summary/`, `https://www.supersummary.com/between-two-fires/part-3-summary/`, `https://www.supersummary.com/between-two-fires/part-4-summary/`, `https://www.supersummary.com/between-two-fires/part-5-epilogue-summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/between-two-fires patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/between-two-fires/`, `data/between-two-fires-timeline/`, `data/between-two-fires-itinerary/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/between-two-fires/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/between-two-fires-timeline/`, `data/between-two-fires-itinerary/`, `data/between-two-fires/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/between-two-fires.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/between-two-fires.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: between-two-fires-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-timeline/map.json --out .scratch/between-two-fires-timeline/full
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-timeline/map.json --crop 0,0,700,480 --out .scratch/between-two-fires-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-timeline/map.json --crop 700,0,700,480 --out .scratch/between-two-fires-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-timeline/map.json --crop 0,480,700,480 --out .scratch/between-two-fires-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-timeline/map.json --crop 700,480,700,480 --out .scratch/between-two-fires-timeline/se
/usr/bin/python3 tools/preview.py between-two-fires-timeline --reader --out .scratch/between-two-fires-timeline/reader
# Sheet: between-two-fires-itinerary (diagram:itinerary)
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-itinerary/map.json --out .scratch/between-two-fires-itinerary/full
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-itinerary/map.json --crop 0,0,700,480 --out .scratch/between-two-fires-itinerary/nw
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-itinerary/map.json --crop 700,0,700,480 --out .scratch/between-two-fires-itinerary/ne
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-itinerary/map.json --crop 0,480,700,480 --out .scratch/between-two-fires-itinerary/sw
/usr/bin/python3 tools/preview.py --spec data/between-two-fires-itinerary/map.json --crop 700,480,700,480 --out .scratch/between-two-fires-itinerary/se
/usr/bin/python3 tools/preview.py between-two-fires-itinerary --reader --out .scratch/between-two-fires-itinerary/reader
# Sheet: between-two-fires (land)
/usr/bin/python3 tools/preview.py --spec data/between-two-fires/map.json --out .scratch/between-two-fires/full
/usr/bin/python3 tools/preview.py --spec data/between-two-fires/map.json --crop 0,0,700,480 --out .scratch/between-two-fires/nw
/usr/bin/python3 tools/preview.py --spec data/between-two-fires/map.json --crop 700,0,700,480 --out .scratch/between-two-fires/ne
/usr/bin/python3 tools/preview.py --spec data/between-two-fires/map.json --crop 0,480,700,480 --out .scratch/between-two-fires/sw
/usr/bin/python3 tools/preview.py --spec data/between-two-fires/map.json --crop 700,480,700,480 --out .scratch/between-two-fires/se
/usr/bin/python3 tools/preview.py between-two-fires --reader --out .scratch/between-two-fires/reader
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
}' between-two-fires between-two-fires-timeline between-two-fires-itinerary

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/between-two-fires/map.json
/usr/bin/node tools/check.js --spec data/between-two-fires-timeline/map.json
/usr/bin/node tools/check.js --spec data/between-two-fires-itinerary/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/between-two-fires/map.json --json
/usr/bin/node tools/review.js --spec data/between-two-fires-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/between-two-fires-itinerary/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/between-two-fires.test.js

# 8. Validate patches/between-two-fires.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/between-two-fires.json","utf8"));
if(p.group!=="between-two-fires")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/between-two-fires.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `between-two-fires-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `between-two-fires-itinerary` (`diagram:itinerary`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `between-two-fires` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `between-two-fires`:** Complete replacement plate submitted in `patches/between-two-fires.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/between-two-fires/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/between-two-fires.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/between-two-fires.json` (NEVER `tools/kit/write.js` or shared register files).
