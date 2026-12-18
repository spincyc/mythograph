# Plan 042: Vineland (`vineland`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `042 / 146` |
| **Source Group** | `vineland` (Vineland) |
| **Priority Tier** | **P0 Critical Stub** (lowest depthScore: `1.000`) |
| **Subject / Category** | `pynchon` / Literary & historical |
| **Open Waves** | `depth` |
| **Works in Group** | **1** (0 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **4 total** (**4 failing** to expand/remediate; **0 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **1 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/pynchon.json`) |
| **Blocked Citations to Eradicate** | **57 file occurrence(s)** across 32 unique sheet URL(s), 1 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/vineland.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/pynchon.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/vineland.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/vineland/` | **P1 (thin)** | `geography.json` (3.3 KiB), `land.json` (21.2 KiB), `map.json` (0.4 KiB), `passages.json` (13.2 KiB), `places.json` (9.7 KiB), `vl-01.json` (19.0 KiB) | `68,539 B` |
| `data/vineland-genealogy/` | **P2 (thin)** | `geography.json` (35.3 KiB), `lineages.json` (4.7 KiB), `map.json` (0.3 KiB), `places.json` (0.3 KiB) | `41,636 B` |
| `data/vineland-timeline/` | **P0 (stub)** | `geography.json` (36.3 KiB), `map.json` (0.3 KiB), `places.json` (0.4 KiB), `vol-01-vineland.json` (5.9 KiB) | `43,935 B` |
| `data/vineland-testimony/` | **P1 (thin)** | `geography.json` (16.1 KiB), `map.json` (0.6 KiB) | `17,076 B` |

- **Group Focused Test(s):** `tests/vineland.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/vineland.json` (write `{"group":"vineland"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/pynchon.json`, `data/works/pynchon.json`, `docs/readings/pynchon.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/vineland.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`vineland`** (`land`): preserve sheet ID `vineland`, book title(s) [“Vineland”], and every valid existing ID (22 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`vineland-genealogy`** (`genealogy`): preserve sheet ID `vineland-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (26 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`vineland-timeline`** (`timeline:chronicle`): preserve sheet ID `vineland-timeline`, book title(s) [“Vineland”], and every valid existing ID (32 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`vineland-testimony`** (`diagram:testimony`): preserve sheet ID `vineland-testimony`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **1 work(s)** in subject `pynchon`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `vineland` | Vineland | Thomas Pynchon | California postmodern fiction | `direct` | `vineland` / Vineland | 18 / 18 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `vineland` — *Vineland*
- **`work.field` (clean):** `Habitats and boundaries` — Brad Leithauser, The New York Review of Books · Vineland excerpt, Zoyd on the bus (<https://www.nybooks.com/articles/1990/03/15/any-place-you-want/>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **40 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/audit-v2/diagrams-65-audit.json` | 120.4 KiB | JSON keys: title, targets[54], summary, confidence, citations[54], records[54], inventory[65], coneReplay, selfCheck, baseline |
| `research/audit-v2/diagrams-65-audit.md` | 26.8 KiB | What the 65 plates count · Reproduce the split · Reproduce the exceptions · A controlled projection change · Passage register · Evidence limits |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/clock-america.json` | 24.0 KiB | JSON keys: title, targets[6], confidence, summary, works[6], scope, wave, track, citations[13], sources[13] |
| `research/chronology/clock-america.md` | 3.3 KiB | Six American narratives / When an interval has two endpoints · Local constraints for six existing timelines · Verification cases |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v2/plates-public-records.json` | 63.7 KiB | JSON keys: title, summary, targets[5], confidence, version, contract{7}, sources[5], citations[5], plates[5], coverage{7} |
| `research/diagrams-v2/plates-public-records.md` | 15.7 KiB | McCarthy and Pynchon · From a trace to a public account · Border Trilogy · The first winter’s tracks · Suttree · How John finds the houseboat · Outer Dark · A visitor within earshot · Mason & Dixon · Who controls the guest’s history? · Vineland · A public act finds its venue · Coverage of the 53 timelines · Testing the projection |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |
| `research/genealogy/ranks.json` | 39.1 KiB | JSON keys: title, targets[18], confidence, summary, evidence, snapshot, method[4], sheets{18}, controls[3] |
| `research/genealogy/ranks.md` | 3.7 KiB | Generation rulers for eighteen pedigrees · Run the solver twice |

**Additional linked research files (22, grouped by directory):**
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/tours-v2/`: `shadow.json`, `shadow.md`
- `research/unification/`: `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-time.json`, `atlases-time.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `journeys-oracles.json`, `journeys-oracles.md`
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Vineland%20Thomas%20Pynchon` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 57 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `vineland` | data/vineland/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_County,_California` |
| Sheet `vineland` | data/vineland/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_Bay` |
| Sheet `vineland` | data/vineland/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Eel_River_(California)` |
| Sheet `vineland` | data/vineland/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mendocino,_California` |
| Sheet `vineland` | data/vineland/geography.json -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Campaign_Against_Marijuana_Planting` |
| Sheet `vineland` | data/vineland/geography.json -> sources[8] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shinjuku` |
| Sheet `vineland` | data/vineland/geography.json -> sources[9] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_County,_California` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Campaign_Against_Marijuana_Planting` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Shinjuku` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-7-9-summary/` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[10] | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/lczwfy` |
| Sheet `vineland` | data/vineland/vl-01.json (“Vineland”) -> sources[12] | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/m82yu4` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Against_the_Day` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Industrial_Workers_of_the_World` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_County,_California` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[16] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-4-6-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[17] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-13-15-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[19] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-10-12-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[21] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-1-3-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/geography.json -> sources[22] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-7-9-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Against_the_Day` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Industrial_Workers_of_the_World` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_County,_California` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[15] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-4-6-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[16] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-13-15-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[18] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-10-12-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[20] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-1-3-summary/` |
| Sheet `vineland-genealogy` | data/vineland-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[21] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-7-9-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Campaign_Against_Marijuana_Planting` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_County,_California` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Mendocino,_California` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Industrial_Workers_of_the_World` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[9] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-1-3-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[10] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-4-6-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[11] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-7-9-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[12] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-10-12-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/geography.json -> sources[13] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-13-15-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/vol-01-vineland.json (“Vineland”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland-timeline` | data/vineland-timeline/vol-01-vineland.json (“Vineland”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-4-6-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/vol-01-vineland.json (“Vineland”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-7-9-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/vol-01-vineland.json (“Vineland”) -> sources[5] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-10-12-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/vol-01-vineland.json (“Vineland”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-13-15-summary/` |
| Sheet `vineland-timeline` | data/vineland-timeline/vol-01-vineland.json (“Vineland”) -> sources[8] | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-1-3-summary/` |
| Sheet `vineland-testimony` | data/vineland-testimony/geography.json -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Vineland` |
| Sheet `vineland-testimony` | data/vineland-testimony/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Campaign_Against_Marijuana_Planting` |
| Sheet `vineland-testimony` | data/vineland-testimony/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Humboldt_County,_California` |
| Plate `vineland` | data/plates/pynchon.json -> vineland.sources[1] (1-based #2; cited by #14 (The fall of Weed: A manipulated death)) | `supersummary.com` | `https://www.supersummary.com/vineland/summary/` |
| Plate `vineland` | data/plates/pynchon.json -> vineland.sources[4] (1-based #5; cited by #8 (7 · wedding: A card recognized), #9 (7–9 · retreat: An archive on a terminal)) | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-7-9-summary/` |
| Plate `vineland` | data/plates/pynchon.json -> vineland.sources[5] (1-based #6; cited by #11 (10 · Ditzah: A mechanical pause)) | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/lczwfy` |
| Plate `vineland` | data/plates/pynchon.json -> vineland.sources[6] (1-based #7; cited by #17 (15 · clearing: A claim from above), #18 (15 · waking: A different visitor)) | `reddit.com` | `https://www.reddit.com/r/ThomasPynchon/comments/m82yu4` |
| Plate `vineland` | data/plates/pynchon.json -> vineland.sources[7] (1-based #8; cited by #1 (1 · summer 1984: The annual performance), #2 (1 · the window: An altered venue), #3 (2 · the band: A second generation)) | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-1-3-summary/` |
| Plate `vineland` | data/plates/pynchon.json -> vineland.sources[8] (1-based #9; cited by #4 (4 · Vond’s return: A house occupied), #5 (4 · Hector’s proposal: A film in prospect), #6 (5 · before the wedding: A card handed on), #7 (6 · Frenesi and Flash: Payments interrupted)) | `supersummary.com` | `https://www.supersummary.com/vineland/chapters-4-6-summary/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/vineland.json`, create `.scratch/vineland/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~108 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **4 atlas sheet(s)** (**4 failing**, **0 passing to protect**) + **1 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `vineland` | `land` | `orig` | **P1 (thin)** | `68,539 B` | `74,602 B` | `135,825 B` | `0.967` | 10 | 5 deficit(s): coastVertices: 4 < 5; dirBytes: 68539 < historical p25 74602; … |
| `vineland-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `41,636 B` | `40,861 B` | `55,608 B` | `1.000` | 9 | 2 deficit(s): weak_citation: en.wikipedia.org; weak_citation: supersummary.com |
| `vineland-timeline` | `timeline:chronicle` | `orig` | **P0 (stub)** | `43,935 B` | `53,907 B` | `68,539 B` | `1.000` | 10 | 3 deficit(s): dirBytes: 43935 < historical p25 53907; weak_citation: en.wikipedia.org; … |
| `vineland-testimony` | `diagram:testimony` | `orig` | **P1 (thin)** | `17,076 B` | `23,148 B` | `29,005 B` | `0.976` | 3 | 3 deficit(s): dirBytes: 17076 < 20480; dirBytes: 17076 < historical p25 23148; … |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 4: `vineland-timeline` — Vineland · Timeline (P0, `timeline:chronicle`)

- **Directory:** `data/vineland-timeline/` | **Origin:** `orig` | **Status:** `stub` | **Depth Score:** `1.000` | **Size Band:** `belowP10`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Prairie meets her mother at the reunion before Vond descends into the clearing. The story of the tow truck then competes with a report of Vond’s death.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `43,935 B` | **`53,907 B`** (p50: `68,539 B`) | **+9,972 B needed** | **FAIL** |
| `events` | `32` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `6` | `>= 4` | ok | PASS |
| `routes / stops` | `9` routes / `90` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `15` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 43935 < historical p25 53907`
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 32, tracks: 5, links: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-vineland.json` | Vineland | 9 | 90 | 0 | 9 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `vineland-timeline` (4 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 6 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Vineland, 1 https://vineland.pynchonwiki.com/wiki/index.php?title=Main_Page, ; 1 entry in the sources of “Vineland”: 0 https://en.wikipedia.org/wiki/Vineland
- **LOOK: Jargon** (`2`): “archival” in 1 place: “Prairie’s Archival Retrieval (Ch. 1–15)” ; “witness” in 2 places: “Frenesi in witness protection”, the note of “1960s–70s PR³ & 24fps Flashbacks”

**Visual Quality & Composition Standard for `vineland-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `vineland-timeline`:**
1. **Eradicate all 16 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/vineland.json`.
2. **Meet hard historical `p25` byte floor (+9,972 B minimum, from 43,935 B to >=53,907 B; comfortable quality target ~59,298 B)**: achieve this **exclusively** through full-arc dated events across ALL volumes (opening, midpoint, climax, ending), causal/synchronous cross-links, character/party routes with cited `route.visits`, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Vineland”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (4 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 4: `vineland` — Northern California & Vineland County (1960s–1984) (P1, `land`)

- **Directory:** `data/vineland/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Two-panel cartographic chart of Thomas Pynchon’s Vineland (1990), contrasting the Reagan-era present of August 1984 with the 1967–1970 countercultural flashbacks of the 24fps film collective and the People’s Republic of Rock and Roll (PR³). Left Panel (x = 0..955) uses a conformal projection of California (1.285 u/mi; …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `68,539 B` | **`74,602 B`** (p50: `135,825 B`) | **+6,063 B needed** | **FAIL** |
| `routes` | `28` | `>= 8` | ok | PASS |
| `stops` | `182` | `>= 40` | ok | PASS |
| `passages` | `85` | `>= 18` | ok | PASS |
| `sources` | `10` | `>= 5` | ok | PASS |
| `relief` | `25` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (14 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `10` | `0` | **remove 10 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `dirBytes: 68539 < historical p25 74602`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** places/settlements: 22 (9 major) · estimates: 12 · regions: 9 · titles: 20 · details: 12 · rivers: 11, hills: 4, ridges: 10.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vl-01.json` | Vineland | 28 | 182 | 0 | 14 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `vineland` (9 total — fix these exact items during your edit):**
- **LOOK: Place no journey visits** (`1`): 1 place: “Lake Tahoe”
- **LOOK: Long note** (`5`): the note of “Prairie Wheeler” in “Vineland” is 50 words ; the note of “Frenesi Gates” in “Vineland” is 66 words ; the note of “DL Chastain” in “Vineland” is 57 words *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “dossier” in 1 place: the note of “Sister Rochelle” in “Vineland” ; “witness” in 3 places: the note of “Frenesi Gates” in “Vineland”, the note of “Flash Fletcher” in “Vineland”, the note of “Justin Fletcher”
- **LOOK: Straight quotes** (`1`): 1 text: “Blood & Vato's Tow Yard”

**Visual Quality & Composition Standard for `vineland` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `vineland`:**
1. **Eradicate all 14 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/vineland.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Meet hard historical `p25` byte floor (+6,063 B minimum, from 68,539 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Vineland”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (9 total: Place no journey visits, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 4: `vineland-testimony` — Vineland · 24fps Reels, Federal Files & Witness Access (P1, `diagram:testimony`)

- **Directory:** `data/vineland-testimony/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.976` | **Size Band:** `belowP25`
- **Visual Form:** Analytical Diagram (`diagram:testimony`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `story-of-an-hour-testimony` (31,226 B), `dracula-testimony` (31,114 B), `house-of-leaves-testimony` (29,190 B)
- **Current Subtitle:** Thomas Pynchon (1990) · 24fps 16mm Footage, Kunoichi Files, Takeshi’s Card & the REX 84 Recall
- **Current Sheet Note:** Four-stratum PROV-O provenance graph mapping how the 1970 killing of Weed Atman and Frenesi Gates’s collaboration with Brock Vond travel into 1984 across 24fps 16mm film reels, Ditzah Pisk Feldman’s edited Los Angeles screening, the Kunoichi Sisterhood computer file, Takeshi Fumimota’s carried business card, the timele…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `17,076 B` | **`23,148 B`** (p50: `29,005 B`) | **+6,072 B needed** | **FAIL** |
| `dirBytes` (structural) | `17,076 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | +3,404 B | **FAIL** |
| `sources` | `6` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `3` | `0` | **remove 3 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:testimony` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `propositions` | Support | `3` | `>= 1` | PASS | Origin factual or disputed claims whose transmission the text tracks (minimum 1). |
| `carriers` | Support | `5` | `>= 1` | PASS | Material carriers (letters, manuscripts, rumors, reports, artifacts) transmitting claims (minimum 1). |
| `witnesses` | Support | `6` | `>= 1` | PASS | Named characters or narrators observing, receiving, or contesting each carrier (minimum 1). |
| `actions` | **Core** | `9` | `>= 4` | PASS | CORE (>=4): Verified PROV-O transmission acts (dispatch, copy, conceal, disclose, misread) with locators. |
| `attributions` | Support | `4` | `>= 1` | PASS | Competing or nested attributions showing who credits which claim to whom (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `dirBytes: 17076 < 20480`
- `dirBytes: 17076 < historical p25 23148`
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 10, populated layers: 5/5.

**Current `tools/review.js` Findings on `vineland-testimony` (9 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`1`): 2 entries in geography.sources: 3 https://en.wikipedia.org/wiki/Humboldt_County,_California, 4 https://www.w3.org/TR/prov-o/
- **LOOK: Long caption** (`2`): “Thomas Pynchon (1990) · 24fps 16mm Footage, Kunoichi File…” is 14 words ; “Card carriage connects Prairie to DL without prior reading” is 9 words
- **LOOK: Jargon** (`6`): “audit” in 2 places: the colophon of “Vineland — 24fps Reels, Federal Files & Witness Access”, “Witness Access & Epistemic Audits” ; “dossier” in 1 place: the note of “Kunoichi computer file” ; “epistemic” in 1 place: “Witness Access & Epistemic Audits” *(+3 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `vineland-testimony` (`diagram:testimony`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `vineland-testimony`:**
1. **Eradicate all 3 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/vineland.json`.
2. **Meet hard historical `p25` byte floor (+6,072 B minimum, from 17,076 B to >=23,148 B; comfortable quality target ~25,463 B)**: achieve this **exclusively** through substantive primary-text entries across ALL required `geography.spec` layers (rich verified anchors, excerpts, nodes/actions/entries/stations/motifs, plain `<45`-word notes, exact chapter/line locators, and primary bibliography) — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
3. **Clean up existing `tools/review.js` findings (9 total: Source never cited, Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 4: `vineland-genealogy` — Vineland · Genealogy (P2, `genealogy`)

- **Directory:** `data/vineland-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Against the Day calls Reef and Stray’s son Jesse. The connection to Jess, Sasha’s father in Vineland, is inferred across the two novels. The reunion brings four generations of Jess’s family together.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `41,636 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `4` | `>= 4` | ok | PASS |
| `stops` | `42` | `>= 20` | ok | PASS |
| `sources` | `23` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `41,636 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `9` | `0` | **remove 9 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: supersummary.com`

**Current Content Inventory:** nodes: 26, unions: 7, houses: 4, edges: 14.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 4 | 42 | 0 | 22 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `vineland-genealogy` (3 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`2`): 7 entries in geography.sources: 0 https://en.wikipedia.org/wiki/Vineland, 1 https://vineland.pynchonwiki.com/wiki/index.php?title=Main_Page, ; 6 entries in the sources of “Lineages & Key Threads”: 0 https://en.wikipedia.org/wiki/Vineland, 1 https://vineland.pynchonwiki.com/wiki/inde
- **LOOK: Jargon** (`1`): “witness” in 3 places: “California & Witness Protection (1940s–1984) · Gates & Wh…”, “Gates–Wheeler & Witness Protection”, “California & Wit

**Visual Quality & Composition Standard for `vineland-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `vineland-genealogy`:**
1. **Eradicate all 18 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/vineland.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `41,636 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Source never cited, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/vineland.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/vineland.json` **COMPLETELY REPLACES** the work's object in `data/plates/pynchon.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `vineland` (`data/plates/pynchon.json`)
- **Current metrics:** 18 events, 10 sources, 0 places, 0 routes, 31 links.
- **Current `focus`:** Prairie inherits a moving image, a family story and an administrative trail. Each archive depends on a different keeper. The reunion makes all three available without settling Vond’s claim.
- **Current `limit`:** The Traverse ancestry extends into Against the Day. Jesse and Jess remain a proposed continuity, and the diagram separates foster care, legal ties and alleged paternity. The last account of Vond has competing versions.
- **Blocked URLs to eradicate (6):** `https://www.reddit.com/r/ThomasPynchon/comments/lczwfy`, `https://www.reddit.com/r/ThomasPynchon/comments/m82yu4`, `https://www.supersummary.com/vineland/chapters-1-3-summary/`, `https://www.supersummary.com/vineland/chapters-4-6-summary/`, `https://www.supersummary.com/vineland/chapters-7-9-summary/`, `https://www.supersummary.com/vineland/summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/vineland patches
git status --short
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/pynchon.json`, `data/plates/pynchon.json`, `docs/readings/pynchon.md`, and every existing file in `data/vineland/`, `data/vineland-genealogy/`, `data/vineland-timeline/`, `data/vineland-testimony/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/vineland/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/vineland-timeline/`, `data/vineland/`, `data/vineland-testimony/`, `data/vineland-genealogy/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/vineland.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/vineland.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: vineland-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/vineland-timeline/map.json --out .scratch/vineland-timeline/full
/usr/bin/python3 tools/preview.py --spec data/vineland-timeline/map.json --crop 0,0,700,480 --out .scratch/vineland-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/vineland-timeline/map.json --crop 700,0,700,480 --out .scratch/vineland-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/vineland-timeline/map.json --crop 0,480,700,480 --out .scratch/vineland-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/vineland-timeline/map.json --crop 700,480,700,480 --out .scratch/vineland-timeline/se
/usr/bin/python3 tools/preview.py vineland-timeline --reader --out .scratch/vineland-timeline/reader
# Sheet: vineland (land)
/usr/bin/python3 tools/preview.py --spec data/vineland/map.json --out .scratch/vineland/full
/usr/bin/python3 tools/preview.py --spec data/vineland/map.json --crop 0,0,700,480 --out .scratch/vineland/nw
/usr/bin/python3 tools/preview.py --spec data/vineland/map.json --crop 700,0,700,480 --out .scratch/vineland/ne
/usr/bin/python3 tools/preview.py --spec data/vineland/map.json --crop 0,480,700,480 --out .scratch/vineland/sw
/usr/bin/python3 tools/preview.py --spec data/vineland/map.json --crop 700,480,700,480 --out .scratch/vineland/se
/usr/bin/python3 tools/preview.py vineland --reader --out .scratch/vineland/reader
# Sheet: vineland-testimony (diagram:testimony)
/usr/bin/python3 tools/preview.py --spec data/vineland-testimony/map.json --out .scratch/vineland-testimony/full
/usr/bin/python3 tools/preview.py --spec data/vineland-testimony/map.json --crop 0,0,700,480 --out .scratch/vineland-testimony/nw
/usr/bin/python3 tools/preview.py --spec data/vineland-testimony/map.json --crop 700,0,700,480 --out .scratch/vineland-testimony/ne
/usr/bin/python3 tools/preview.py --spec data/vineland-testimony/map.json --crop 0,480,700,480 --out .scratch/vineland-testimony/sw
/usr/bin/python3 tools/preview.py --spec data/vineland-testimony/map.json --crop 700,480,700,480 --out .scratch/vineland-testimony/se
/usr/bin/python3 tools/preview.py vineland-testimony --reader --out .scratch/vineland-testimony/reader
# Sheet: vineland-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/vineland-genealogy/map.json --out .scratch/vineland-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/vineland-genealogy/map.json --crop 0,0,700,480 --out .scratch/vineland-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/vineland-genealogy/map.json --crop 700,0,700,480 --out .scratch/vineland-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/vineland-genealogy/map.json --crop 0,480,700,480 --out .scratch/vineland-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/vineland-genealogy/map.json --crop 700,480,700,480 --out .scratch/vineland-genealogy/se
/usr/bin/python3 tools/preview.py vineland-genealogy --reader --out .scratch/vineland-genealogy/reader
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
}' vineland vineland-genealogy vineland-timeline vineland-testimony

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/vineland/map.json
/usr/bin/node tools/check.js --spec data/vineland-genealogy/map.json
/usr/bin/node tools/check.js --spec data/vineland-timeline/map.json
/usr/bin/node tools/check.js --spec data/vineland-testimony/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/vineland/map.json --json
/usr/bin/node tools/review.js --spec data/vineland-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/vineland-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/vineland-testimony/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/vineland.test.js

# 8. Validate patches/vineland.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/vineland.json","utf8"));
if(p.group!=="vineland")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/vineland.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/pynchon.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `vineland-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `vineland` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `vineland-testimony` (`diagram:testimony`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `vineland-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Plate `vineland`:** Complete replacement plate submitted in `patches/vineland.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/vineland/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/vineland.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/vineland.json` (NEVER `tools/kit/write.js` or shared register files).
