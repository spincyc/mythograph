# Plan 035: The Ægypt Cycle (`aegypt`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `035 / 146` |
| **Source Group** | `aegypt` (The Ægypt Cycle) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `0.965`) |
| **Subject / Category** | `fantastic` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **4** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **3 total** (**3 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/fantastic.json`) |
| **Blocked Citations to Eradicate** | **52 file occurrence(s)** across 18 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/aegypt.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/fantastic.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/aegypt.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/aegypt/` | **P2 (thin)** | `aegypt-01.json` (13.0 KiB), `aegypt-02.json` (10.9 KiB), `aegypt-03.json` (11.2 KiB), `aegypt-04.json` (10.8 KiB), `geography.json` (2.7 KiB), `land.json` (25.0 KiB), `map.json` (0.5 KiB), `passages.json` (11.1 KiB), `places.json` (13.4 KiB) | `100,944 B` |
| `data/aegypt-timeline/` | **P2 (thin)** | `geography.json` (48.6 KiB), `map.json` (0.4 KiB), `places.json` (0.3 KiB), `vol-01-the-solitudes-gypt.json` (3.6 KiB), `vol-02-love-sleep.json` (3.1 KiB), `vol-03-d-monomania.json` (3.0 KiB), `vol-04-endless-things.json` (1.6 KiB) | `62,189 B` |
| `data/aegypt-forks/` | **P0 (stub)** | `geography.json` (14.5 KiB), `map.json` (0.6 KiB) | `15,393 B` |

- **Group Focused Test(s):** `tests/aegypt.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/aegypt.json` (write `{"group":"aegypt"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/fantastic.json`, `data/works/fantastic.json`, `docs/readings/fantastic.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/aegypt.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`aegypt`** (`land`): preserve sheet ID `aegypt`, book title(s) [“The Solitudes (Ægypt)”, “Love & Sleep”, “Dæmonomania”, “Endless Things”], and every valid existing ID (27 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`aegypt-timeline`** (`timeline:warp`): preserve sheet ID `aegypt-timeline`, book title(s) [“The Solitudes (Ægypt)”, “Love & Sleep”, “Dæmonomania”, “Endless Things”], and every valid existing ID (43 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`aegypt-forks`** (`diagram:forks`): preserve sheet ID `aegypt-forks`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **4 work(s)** in subject `fantastic`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `the-solitudes-aegypt` | The Solitudes (Ægypt) | John Crowley | The Ægypt Cycle | `direct` | `aegypt` / The Solitudes (Ægypt) | 8 / 8 | clean |
| 2 | `love-sleep` | Love & Sleep | John Crowley | The Ægypt Cycle | `direct` | `aegypt` / Love & Sleep | 8 / 8 | clean |
| 3 | `daemonomania` | Dæmonomania | John Crowley | The Ægypt Cycle | `direct` | `aegypt` / Dæmonomania | 8 / 8 | clean |
| 4 | `endless-things` | Endless Things | John Crowley | The Ægypt Cycle | `direct` | `aegypt` / Endless Things | 11 / 11 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `the-solitudes-aegypt` — *The Solitudes (Ægypt)*
- **`work.field` (clean):** `Encounters and relationships` — John Crowley, The Solitudes · Vita, chapter 1, bus ride toward Fair Prospect · Everand excerpt (<https://www.everand.com/book/590516567/The-Solitudes>)

#### `love-sleep` — *Love & Sleep*
- **`work.field` (clean):** `Another question` — Graham Sleight, Strange Horizons · Love & Sleep review, Genitor and the Kentucky encounter (<https://strangehorizons.com/wordpress/non-fiction/reviews/the-second-book-of-aegypt-love-sleep-by-john-crowley/>)

#### `daemonomania` — *Dæmonomania*
- **`work.field` (clean):** `Encounters and relationships` — John Crowley, Dæmonomania · chapter 1, Sunset Nursing Home · Open Road excerpt on Everand (<https://www.everand.com/book/587272993/D%C3%A6monomania>)

#### `endless-things` — *Endless Things*
- **`work.field` (clean):** `Another question` — Matthew Rettino · Endless Things review, Bruno’s fate at Campo de’ Fiori (<https://matthewrettino.com/2015/05/15/endless-things-by-john-crowley/>)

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
| `research/chronology/dual-histories.json` | 17.8 KiB | JSON keys: title, targets[4], summary, confidence, scope, conventions{4}, sources[12], citations[12], analyses[2] |
| `research/chronology/dual-histories.md` | 10.5 KiB | Two rulers can carry more than two histories · The Wizard Knight · The Ægypt Cycle · Editions and witnesses |
| `research/chronology/returns.json` | 69.8 KiB | JSON keys: title, targets[25], confidence, summary, snapshot, evidence, encoding, sheets{25} |
| `research/chronology/returns.md` | 4.1 KiB | Selection and position concordance · cycles, clocks and warps · Read this as a concordance |
| `research/companions-v3/lineages/aegypt-genealogy.json` | 90.4 KiB | JSON keys: id, baseline, title, summary, confidence, targets[4], citations[11], witnesses{28}, nodes[62], edges[100] |
| `research/companions-v3/lineages/aegypt-genealogy.md` | 4.1 KiB | Ægypt / Four cousins in the Nash and two red books · How the family comes into focus · Who made the itinerary? · Limits and verification |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-correspondence.json` | 51.2 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[6], citations[6], plates[5] |
| `research/diagrams-v2/plates-correspondence.md` | 11.9 KiB | Wolfe and Crowley · The shape of an address · The Wizard Knight · The letter to Ben · The Sorcerer’s House · The means of reply · Pirate Freedom · The interruption after the novitiate · Little, Big · Walking into view · Ægypt · Rose retells the turn · Testing the projection · Editions and supporting sources |
| `research/improvements/backlog.json` | 93.0 KiB | JSON keys: title, targets[57], confidence, summary, baseline, scope, priority{3}, order[41], bySeverity{6}, collections{53} |
| `research/improvements/backlog.md` | 36.4 KiB | Improvement registry for the atlas · Engineering order · factual-error · P1 · 4 · Restore chapter 12 before 13 · P1 · 5 · Correct the stated bus destination · P1 · 6 · Classify the oath as a pact · P1 · 7 · Locate the newspaper in the street · P1 · 8 · Check Arkana and Shukrat in Water Sleeps |

**Additional linked research files (16, grouped by directory):**
- `research/improvements/`: `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=The%20Solitudes%20(%C3%86gypt)%20John%20Crowley` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 52 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rudolf_II,_Holy_Roman_Emperor` |
| Sheet `aegypt` | data/aegypt/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/William_Shakespeare` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rudolf_II,_Holy_Roman_Emperor` |
| Sheet `aegypt` | data/aegypt/aegypt-01.json (“The Solitudes (Ægypt)”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/William_Shakespeare` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rudolf_II,_Holy_Roman_Emperor` |
| Sheet `aegypt` | data/aegypt/aegypt-02.json (“Love & Sleep”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/William_Shakespeare` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rudolf_II,_Holy_Roman_Emperor` |
| Sheet `aegypt` | data/aegypt/aegypt-03.json (“Dæmonomania”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/William_Shakespeare` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Rudolf_II,_Holy_Roman_Emperor` |
| Sheet `aegypt` | data/aegypt/aegypt-04.json (“Endless Things”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/William_Shakespeare` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[19] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/D%C3%A6monomania` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/geography.json -> sources[20] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Solitudes_%28novel%29` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/vol-01-the-solitudes-gypt.json (“The Solitudes (Ægypt)”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Solitudes_%28novel%29` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/vol-01-the-solitudes-gypt.json (“The Solitudes (Ægypt)”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/vol-01-the-solitudes-gypt.json (“The Solitudes (Ægypt)”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/vol-02-love-sleep.json (“Love & Sleep”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Edward_Kelley` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/vol-02-love-sleep.json (“Love & Sleep”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |
| Sheet `aegypt-timeline` | data/aegypt-timeline/vol-03-d-monomania.json (“Dæmonomania”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/D%C3%A6monomania` |
| Sheet `aegypt-forks` | data/aegypt-forks/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/%C3%86gypt` |
| Sheet `aegypt-forks` | data/aegypt-forks/geography.json -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Crowley` |
| Sheet `aegypt-forks` | data/aegypt-forks/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Giordano_Bruno` |
| Sheet `aegypt-forks` | data/aegypt-forks/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/John_Dee` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/aegypt.json`, create `.scratch/aegypt/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~56 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **3 atlas sheet(s)** (**3 failing**, **0 passing to protect**) + **0 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `aegypt` | `land` | `orig` | **P2 (thin)** | `100,944 B` | `74,602 B` | `135,825 B` | `1.000` | 7 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `aegypt-timeline` | `timeline:warp` | `orig` | **P2 (thin)** | `62,189 B` | `53,907 B` | `68,539 B` | `1.000` | 7 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `aegypt-forks` | `diagram:forks` | `orig` | **P0 (stub)** | `15,393 B` | `23,148 B` | `29,005 B` | `0.965` | 4 | 3 deficit(s): dirBytes: 15393 < 20480; dirBytes: 15393 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 3: `aegypt-forks` — The Ægypt Cycle · Double History, Bruno & the Fuel-Pump Fork (P0, `diagram:forks`)

- **Directory:** `data/aegypt-forks/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `0.965` | **Size Band:** `belowP10`
- **Visual Form:** Analytical Diagram (`diagram:forks`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** John Crowley (1987–2007) · Secret History vs Modern History, Campo de’ Fiori 1600 & the Retracted Diesel Breakdown
- **Current Sheet Note:** Guarded condition-fork tree visualizing John Crowley’s hypothesis of double history across the four volumes of The Ægypt Cycle: Giordano Bruno’s historical 17 February 1600 execution at Campo de’ Fiori set beside Fellowes Kraft’s Golden Ass escape imagined in Endless Things, paired with Dæmonomania’s explicit narratori…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `15,393 B` | **`23,148 B`** (p50: `29,005 B`) | **+7,755 B needed** | **FAIL** |
| `dirBytes` (structural) | `15,393 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +5,087 B | **FAIL** |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `4` | `0` | **remove 4 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:forks` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `stages` | **Core** | `4` | `>= 4` | PASS | CORE (>=4): Ordered narrative stages, campaign phases, or fork decision moments. |
| `states` | **Core** | `8` | `>= 4` | PASS | CORE (>=4): Distinct canonical, counterfactual, hypothetical, or disputed branch states. |
| `gates` | Support | `2` | `>= 1` | PASS | Explicit decision, condition, or narrative pivot gates where branches diverge (minimum 1). |
| `transitions` | Support | `9` | `>= 1` | PASS | Directed branch connectors from gates to outcomes with certainty coding (minimum 1). |
| `anchors` | Support | `4` | `>= 1` | PASS | Primary-text anchor references grounding key transitions/excerpts/cues/entries (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 15393 < 20480`
- `dirBytes: 15393 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 11, populated layers: 5/5.

**Current `tools/review.js` Findings on `aegypt-forks` (6 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`3`): “John Crowley (1987–2007) · Secret History vs Modern Histo…” is 16 words ; “The Ægypt Cycle — double history, Bruno & the fuel-pump fork” is 9 words ; “Competing histories in 1600 Rome and Dæmonomania’s retrac…” is 12 words
- **LOOK: Jargon** (`3`): “audit” in 1 place: “Branch Audit & Guard Dossier” ; “dossier” in 1 place: “Branch Audit & Guard Dossier” ; “witness” in 1 place: the note of “Pierce Sets Aside the Single Book”

**Visual Quality & Composition Standard for `aegypt-forks` (`diagram:forks`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `aegypt-forks`:**
1. **Eradicate all 4 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/aegypt.json`.
2. **Meet hard historical `p25` byte floor (+7,755 B minimum, from 15,393 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (6 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 3: `aegypt` — The Faraway Hills & Renaissance Europe (P2, `land`)

- **Directory:** `data/aegypt/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Two-panel transatlantic projection for John Crowley’s four-volume Ægypt Cycle (The Solitudes, Love & Sleep, Dæmonomania, Endless Things). Panel A (left) charts Eastern North America from St. Paul and the Cumberland Mountains of Kentucky to New York City, New Haven, and the expanded Hudson–Delaware watershed of Crowley’…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `100,944 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `84` | `>= 8` | ok | PASS |
| `stops` | `354` | `>= 40` | ok | PASS |
| `passages` | `74` | `>= 18` | ok | PASS |
| `sources` | `9` | `>= 5` | ok | PASS |
| `relief` | `43` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `6` (8 polygons) | `>= 5` per polygon | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** places/settlements: 27 (17 major) · estimates: 12 · regions: 9 · titles: 32 · details: 17 · rivers: 20, hills: 10, ridges: 13.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `aegypt-01.json` | The Solitudes (Ægypt) | 22 | 102 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `aegypt-02.json` | Love & Sleep | 21 | 86 | 0 | 11 | **NO `route.visits` — add cited visits** |
| `aegypt-03.json` | Dæmonomania | 21 | 92 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `aegypt-04.json` | Endless Things | 20 | 74 | 0 | 12 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `aegypt` (11 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`4`): 1 of 22 in “The Solitudes (Ægypt)”: Rose Ryder ; 2 of 21 in “Love & Sleep”: Rose Ryder, Pierce & Rose Ryder ; 1 of 21 in “Dæmonomania”: Emperor Rudolf II *(+1 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 2 places: “Albany”, “Boston”
- **LOOK: Source never cited** (`2`): 1 entry in the sources of “The Solitudes (Ægypt)”: 6 https://en.wikipedia.org/wiki/Rudolf_II,_Holy_Roman_Emperor ; 1 entry in the sources of “Endless Things”: 7 https://en.wikipedia.org/wiki/William_Shakespeare
- **LOOK: Long note** (`1`): the note of “Giordano Bruno” in “The Solitudes (Ægypt)” is 46 words
- **LOOK: Jargon** (`2`): “interlocking” in 1 place: the note of “The Faraway Circle” in “The Solitudes (Ægypt)” ; “witness” in 2 places: the note of “Winnie” in “Dæmonomania”, “The Hermetic Witnesses”
- **LOOK: Straight quotes** (`1`): 7 texts: “Rome (Campo de' Fiori)”, “Arcady (Kraft's House)”, “Spofford's Sheep Farm” and 4 more

**Visual Quality & Composition Standard for `aegypt` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `aegypt`:**
1. **Eradicate all 35 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/aegypt.json`.
2. **Protect hard `p25` byte floor**: currently `100,944 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Solitudes (Ægypt)”, “Love & Sleep”, “Dæmonomania”, “Endless Things”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (11 total: Journey with one stop, Place no journey visits, Source never cited, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 3: `aegypt-timeline` — The Ægypt Cycle · Timeline (P2, `timeline:warp`)

- **Directory:** `data/aegypt-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Non-linear / multi-speed chronology (`timeline:warp`): maps page/telling order against story chronology or contrasts two eras/time-dilation rates cleanly.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `baroque-cycle-timeline` (101,466 B)
- **Current Sheet Note:** Pierce reads fragments, follows Kraft’s European trail and imagines how a story might change its own past. His book remains unfinished.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `62,189 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `43` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `5` | `>= 4` | ok | PASS |
| `routes / stops` | `25` routes / `98` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `22` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `7` | `0` | **remove 7 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** events: 43, tracks: 4, links: 5.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-the-solitudes-gypt.json` | The Solitudes (Ægypt) | 9 | 28 | 0 | 7 | **NO `route.visits` — add cited visits** |
| `vol-02-love-sleep.json` | Love & Sleep | 7 | 24 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-03-d-monomania.json` | Dæmonomania | 6 | 32 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-04-endless-things.json` | Endless Things | 3 | 14 | 0 | 3 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `aegypt-timeline` (1 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 5 entries in geography.sources: 0 https://en.wikipedia.org/wiki/%C3%86gypt, 1 https://en.wikipedia.org/wiki/John_Crowley, 2 https://sf-encyc

**Visual Quality & Composition Standard for `aegypt-timeline` (`timeline:warp`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `aegypt-timeline`:**
1. **Eradicate all 13 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/aegypt.json`.
2. **Protect hard `p25` byte floor**: currently `62,189 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 4 volume(s) currently lacking visit callouts** (“The Solitudes (Ægypt)”, “Love & Sleep”, “Dæmonomania”, “Endless Things”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (1 total: Source never cited)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/aegypt patches
git status --short
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/fantastic.json`, `data/plates/fantastic.json`, `docs/readings/fantastic.md`, and every existing file in `data/aegypt/`, `data/aegypt-timeline/`, `data/aegypt-forks/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/aegypt/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/aegypt-forks/`, `data/aegypt/`, `data/aegypt-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/aegypt.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/aegypt.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: aegypt-forks (diagram:forks)
/usr/bin/python3 tools/preview.py --spec data/aegypt-forks/map.json --out .scratch/aegypt-forks/full
/usr/bin/python3 tools/preview.py --spec data/aegypt-forks/map.json --crop 0,0,700,480 --out .scratch/aegypt-forks/nw
/usr/bin/python3 tools/preview.py --spec data/aegypt-forks/map.json --crop 700,0,700,480 --out .scratch/aegypt-forks/ne
/usr/bin/python3 tools/preview.py --spec data/aegypt-forks/map.json --crop 0,480,700,480 --out .scratch/aegypt-forks/sw
/usr/bin/python3 tools/preview.py --spec data/aegypt-forks/map.json --crop 700,480,700,480 --out .scratch/aegypt-forks/se
/usr/bin/python3 tools/preview.py aegypt-forks --reader --out .scratch/aegypt-forks/reader
# Sheet: aegypt (land)
/usr/bin/python3 tools/preview.py --spec data/aegypt/map.json --out .scratch/aegypt/full
/usr/bin/python3 tools/preview.py --spec data/aegypt/map.json --crop 0,0,700,480 --out .scratch/aegypt/nw
/usr/bin/python3 tools/preview.py --spec data/aegypt/map.json --crop 700,0,700,480 --out .scratch/aegypt/ne
/usr/bin/python3 tools/preview.py --spec data/aegypt/map.json --crop 0,480,700,480 --out .scratch/aegypt/sw
/usr/bin/python3 tools/preview.py --spec data/aegypt/map.json --crop 700,480,700,480 --out .scratch/aegypt/se
/usr/bin/python3 tools/preview.py aegypt --reader --out .scratch/aegypt/reader
# Sheet: aegypt-timeline (timeline:warp)
/usr/bin/python3 tools/preview.py --spec data/aegypt-timeline/map.json --out .scratch/aegypt-timeline/full
/usr/bin/python3 tools/preview.py --spec data/aegypt-timeline/map.json --crop 0,0,700,480 --out .scratch/aegypt-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/aegypt-timeline/map.json --crop 700,0,700,480 --out .scratch/aegypt-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/aegypt-timeline/map.json --crop 0,480,700,480 --out .scratch/aegypt-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/aegypt-timeline/map.json --crop 700,480,700,480 --out .scratch/aegypt-timeline/se
/usr/bin/python3 tools/preview.py aegypt-timeline --reader --out .scratch/aegypt-timeline/reader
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
}' aegypt aegypt-timeline aegypt-forks

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/aegypt/map.json
/usr/bin/node tools/check.js --spec data/aegypt-timeline/map.json
/usr/bin/node tools/check.js --spec data/aegypt-forks/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/aegypt/map.json --json
/usr/bin/node tools/review.js --spec data/aegypt-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/aegypt-forks/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/aegypt.test.js

# 8. Validate patches/aegypt.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/aegypt.json","utf8"));
if(p.group!=="aegypt")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/aegypt.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/fantastic.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `aegypt-forks` (`diagram:forks`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `aegypt` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `aegypt-timeline` (`timeline:warp`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/aegypt/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/aegypt.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/aegypt.json` (NEVER `tools/kit/write.js` or shared register files).
