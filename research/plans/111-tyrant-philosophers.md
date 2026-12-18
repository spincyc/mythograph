# Plan 111: The Tyrant Philosophers (`tyrant-philosophers`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `111 / 146` |
| **Source Group** | `tyrant-philosophers` (The Tyrant Philosophers) |
| **Priority Tier** | **P1 Reading-Access Gap** (lowest depthScore: `1.000`) |
| **Subject / Category** | `tchaikovsky` / Science fiction |
| **Open Waves** | `3`, `depth` |
| **Works in Group** | **6** (1 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **12 total** (**8 failing** to expand/remediate; **4 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **1 Wave-3** reading-access targets (`data/plates/tchaikovsky.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/tyrant-philosophers.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/tyrant-philosophers.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/tchaikovsky.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/tyrant-philosophers.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/tyrant-philosophers/` | **P1 (thin)** | `book-01.json` (32.4 KiB), `geography.json` (285.7 KiB), `levels.json` (0.5 KiB), `map.json` (1.6 KiB), `passages.json` (5.3 KiB), `places.json` (5.2 KiB) | `338,593 B` |
| `data/tyrant-philosophers-gift/` | PASS (protect) | `book-01.json` (0.7 KiB), `geography.json` (23.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,666 B` |
| `data/tyrant-philosophers-siege/` | PASS (protect) | `book-01.json` (2.8 KiB), `geography.json` (28.1 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `31,939 B` |
| `data/tyrant-philosophers-tent/` | **P1 (thin)** | `book-01.json` (34.0 KiB), `geography.json` (293.8 KiB), `map.json` (1.5 KiB), `passages.json` (5.2 KiB), `places.json` (5.3 KiB) | `347,937 B` |
| `data/tyrant-philosophers-tent-timeline/` | **P1 (thin)** | `book-01.json` (31.1 KiB), `geography.json` (45.1 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `78,311 B` |
| `data/tyrant-philosophers-tent-voices/` | PASS (protect) | `book-01.json` (1.0 KiB), `geography.json` (24.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `26,769 B` |
| `data/tyrant-philosophers-timeline/` | **P1 (thin)** | `book-01.json` (29.9 KiB), `geography.json` (44.9 KiB), `map.json` (0.4 KiB), `passages.json` (0.2 KiB), `places.json` (0.0 KiB) | `77,173 B` |
| `data/tyrant-philosophers-gate/` | **P1 (thin)** | `book-01.json` (35.0 KiB), `geography.json` (292.6 KiB), `map.json` (1.5 KiB), `passages.json` (5.0 KiB), `places.json` (5.4 KiB) | `347,659 B` |
| `data/tyrant-philosophers-gate-pay/` | PASS (protect) | `book-01.json` (1.2 KiB), `geography.json` (61.0 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `64,065 B` |
| `data/tyrant-philosophers-gate-timeline/` | **P1 (thin)** | `book-01.json` (33.5 KiB), `geography.json` (48.7 KiB), `map.json` (0.4 KiB), `passages.json` (0.2 KiB), `places.json` (0.0 KiB) | `84,740 B` |
| `data/tyrant-philosophers-window/` | **P1 (thin)** | `book-01.json` (35.7 KiB), `geography.json` (296.2 KiB), `map.json` (1.6 KiB), `passages.json` (5.4 KiB), `places.json` (5.4 KiB) | `352,410 B` |
| `data/tyrant-philosophers-window-timeline/` | **P1 (thin)** | `book-01.json` (32.9 KiB), `geography.json` (45.9 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `80,989 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/tyrant-philosophers.js` — run `/usr/bin/node tools/generators/tyrant-philosophers.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/tyrant-philosophers.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/tyrant-philosophers.json` (write `{"group":"tyrant-philosophers"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/tchaikovsky.json`, `data/works/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/tyrant-philosophers.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`tyrant-philosophers`** (`elevation`): preserve sheet ID `tyrant-philosophers`, book title(s) [“City of Last Chances”], and every valid existing ID (43 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-gift`** (`diagram:board`): preserve sheet ID `tyrant-philosophers-gift`, book title(s) [“City of Last Chances”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-siege`** (`diagram:board`): preserve sheet ID `tyrant-philosophers-siege`, book title(s) [“Pretenders to the Throne of God”], and every valid existing ID (28 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-tent`** (`elevation`): preserve sheet ID `tyrant-philosophers-tent`, book title(s) [“House of Open Wounds”], and every valid existing ID (44 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-tent-timeline`** (`timeline:chronicle`): preserve sheet ID `tyrant-philosophers-tent-timeline`, book title(s) [“House of Open Wounds”], and every valid existing ID (58 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-tent-voices`** (`diagram:board`): preserve sheet ID `tyrant-philosophers-tent-voices`, book title(s) [“House of Open Wounds”], and every valid existing ID (23 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-timeline`** (`timeline:chronicle`): preserve sheet ID `tyrant-philosophers-timeline`, book title(s) [“City of Last Chances”], and every valid existing ID (58 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-gate`** (`elevation`): preserve sheet ID `tyrant-philosophers-gate`, book title(s) [“Days of Shattered Faith”], and every valid existing ID (42 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-gate-pay`** (`diagram:board`): preserve sheet ID `tyrant-philosophers-gate-pay`, book title(s) [“Days of Shattered Faith”], and every valid existing ID (12 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-gate-timeline`** (`timeline:chronicle`): preserve sheet ID `tyrant-philosophers-gate-timeline`, book title(s) [“Days of Shattered Faith”], and every valid existing ID (55 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-window`** (`elevation`): preserve sheet ID `tyrant-philosophers-window`, book title(s) [“Lives of Bitter Rain”], and every valid existing ID (45 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`tyrant-philosophers-window-timeline`** (`timeline:chronicle`): preserve sheet ID `tyrant-philosophers-window-timeline`, book title(s) [“Lives of Bitter Rain”], and every valid existing ID (55 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **6 work(s)** in subject `tchaikovsky`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `city-of-last-chances` | City of Last Chances | Adrian Tchaikovsky | The Tyrant Philosophers · Novel 1 · Bloomsbury UK, 8 December 2022 | `direct` | `tyrant-philosophers` / City of Last Chances | 42 / 42 | clean |
| 2 | `house-of-open-wounds` | House of Open Wounds | Adrian Tchaikovsky | The Tyrant Philosophers · Novel 2 · Bloomsbury UK, 7 December 2023 | `direct` | `tyrant-philosophers-tent` / House of Open Wounds | 50 / 50 | clean |
| 3 | `days-of-shattered-faith` | Days of Shattered Faith | Adrian Tchaikovsky | The Tyrant Philosophers · Novel 3 · Head of Zeus, 5 December 2024 · OverDrive ebook sample, ISBN 9781035901517 | `direct` | `tyrant-philosophers-gate` / Days of Shattered Faith | 66 / 66 | clean |
| 4 | `lives-of-bitter-rain` | Lives of Bitter Rain | Adrian Tchaikovsky | The Tyrant Philosophers · Prequel novella · Head of Zeus, 14 October 2025 · OverDrive ebook sample, ISBN 9781035911455 | `direct` | `tyrant-philosophers-window` / Lives of Bitter Rain | 55 / 55 | clean |
| 5 | `pretenders-to-the-throne-of-god` | Pretenders to the Throne of God | Adrian Tchaikovsky | The Tyrant Philosophers · Novel 4 · Bloomsbury UK, 12 February 2026 | `direct` | `tyrant-philosophers-siege` / Pretenders to the Throne of God | 27 / 27 | clean |
| 6 | `the-grave-of-perfection` | The Grave of Perfection | Adrian Tchaikovsky | The Tyrant Philosophers · Novel 5 · Bloomsbury UK, scheduled for 11 February 2027 | `register` | study / plate | 7 / 7 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `city-of-last-chances` — *City of Last Chances*
- **Research question:** Whose blanket does Yasnic sacrifice, and whose blessing can he give in return?
- **Current opening:** In chapter one Yasnic fears an extra blanket would cost another lodger theirs. God refuses to bless the student. She accepts Yasnic’s personal blessing and gives him her embroidered blanket anyway.
- **Stated reading limit:** The possible loss to another lodger remains Yasnic’s conjecture. His own blanket never enters the fire and his blessing carries only his authority.
- **`work.field` (clean):** `Encounters and relationships` — Everand ebook preview · The Final Moments of Sage-Archivist Ochelby (<https://www.everand.com/book/612224511/City-of-Last-Chances-Shortlisted-for-the-Hugo-Award-for-Best-Series-2025>)

#### `house-of-open-wounds` — *House of Open Wounds*
- **Research question:** Where does the silent man go while the tent rings with screams?
- **Current opening:** The bearers withdraw and a woman stays to brief the Butcher. At his signal the silent man with shattered ribs goes deeper into the tent. A different patient goes to the corner where the old man plays his pipe.
- **Stated reading limit:** Several patients are silent. Silence alone tells us too little to rank the wounded. The chapter gives no measure of loudness or waiting time.
- **`work.field` (clean):** `Encounters and relationships` — Bloomsbury · Hell – The Butcher, printed p. 8 · publisher excerpt (<https://www.bloomsbury.com/media/csklqwul/house-of-open-wounds-1st-chapter.pdf#page=9>)

#### `days-of-shattered-faith` — *Days of Shattered Faith*
- **Research question:** Where does Gil regain her freedom, and how much of the rescue did Loret plan?
- **Current opening:** Gil appoints a reluctant Loret as her second. After the duel, Loret turns up with two pirates just as Gil reaches the prison doors. Back at Slate House she admits she had mistaken another prisoner for Gil.
- **Stated reading limit:** Gil sees Loret at the threshold. Only afterwards does Loret describe how they met there. She says little about what she meant to do inside. The name Loret follows the papers she presents.
- **`work.field` (clean):** `Another question` — Tchaikovsky, Fresh Off the Boat · Loret reads social rank in the crowded street outside Slate House (<https://samples.overdrive.com/?crid=a38fdeca-2674-47b8-8f02-ecbd88c56c89&.epub-sample.overdrive.com>)

#### `lives-of-bitter-rain` — *Lives of Bitter Rain*
- **Research question:** How does Angilly get out when the refectory’s only door fills with fire?
- **Current opening:** Angilly’s father climbs onto a table and pushes her through a high, narrow window. She reaches the mud beside the garrison wall. Only later does she learn that he turned to another child.
- **Stated reading limit:** Paragraphs count from the opening bell. The glimpse of the infirmary looks forward. Angilly learns about the next child there. The excerpt gives no dimensions for the window or route to her later postings.
- **`work.field` (clean):** `Another question` — Tchaikovsky, A Fire out of Season · paragraphs 1, 7 and 19 trace the bell Angilly finally hears (<https://samples.overdrive.com/?crid=c8bb0b0f-ccb7-4799-8910-65d50281a7fc&.epub-sample.overdrive.com>)

#### `pretenders-to-the-throne-of-god` — *Pretenders to the Throne of God*
- **Research question:** Which Pals defend Eres Ffenegh, and what does Kiffel’s presence in a Pal camp establish about her allegiance?
- **Current opening:** In two preview passages Kiffel ea Leachan crosses a camp over ruined streets and Niev recognises her as champion. Bloomsbury’s winter catalogue calls the defenders’ alliance easy, its book page uneasy.
- **Stated reading limit:** Crossing the camp gives Kiffel a location without changing her allegiance. The city champion and the Widow’s apprentice Devil Jack hold distinct roles.
- **`work.field` (clean):** `Encounters and relationships` — Tchaikovsky, Loose and Broken Threads · Google Books PT540 · two names missing from the list of heroes (<https://books.google.com/books?id=nt1lEQAAQBAJ&pg=PT540&vq=Kiffel>)

#### `the-grave-of-perfection` — *The Grave of Perfection*
- **Research question:** What has Ilmar already lost when Fidel commissions Istri to write about the Reproach?
- **Current opening:** Bloomsbury schedules the UK edition for 11 February 2027. Advance descriptions distinguish the demolished Gownhall from the threatened Grove. The available sources leave the Grove’s fate open.
- **Stated reading limit:** The three counts begin at different points. The advance description leaves the Grove’s fate open.
- **`work.field` (clean):** `Another question` — Bloomsbury UK · preorder synopsis, landmarks and Orlandt paragraphs (<https://www.bloomsbury.com/uk/grave-of-perfection-9781035914999/>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Adrian Tchaikovsky · [Reading guide](../../docs/readings/tchaikovsky.md#reading-637)
    > Bloomsbury’s UK preorder for 11 February 2027 distinguishes the demolished Gownhall from the threatened Grove in the second paragraph of its description. Tchaikovsky’s closing paragraphs in The Long Road Back to Ilmar discuss the return. Neither gives the scene of Istri’s commission or the Grove’s fate.
    > [Bloomsbury UK, The Grave of Perfection, date and description](https://www.bloomsbury.com/uk/grave-of-perfection-9781035914999/) · [Tchaikovsky, The Long Road Back to Ilmar, 11 February 2026, nine-year interval](https://www.bloomsbury.com/uk/discover/articles/features/the-tyrant-philosophers-series-the-long-road-back-to-ilmar/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["the-grave-of-perfection"]` (passing `validatePlate`) PLUS `works["the-grave-of-perfection"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/tchaikovsky.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **5 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/tchaikovsky/series-guide.json` | 8.9 KiB | JSON keys: id, title, summary, confidence, targets[12], sources[4], catalogue[12], titles, observations, asOf |
| `research/tchaikovsky/series-guide.md` | 5.0 KiB | Adrian Tchaikovsky / A reader’s guide to the series · From Myna to the Winter Runners · Which human account should survive? · Occupation and expertise · Short works that change a longer reading · Boundaries of the catalogue · Register |
| `research/tchaikovsky/tyrant-philosophers.json` | 16.5 KiB | JSON keys: id, baseline, asOf, title, summary, confidence, targets[6], books[6], sources[9], anchors[17] |
| `research/tchaikovsky/tyrant-philosophers.md` | 7.8 KiB | Tyrant Philosophers · Distance from the front · Editions in publication order · Reading across volumes · City of Last Chances · House of Open Wounds · Days of Shattered Faith · Lives of Bitter Rain · Pretenders to the Throne of God |
| `research/volume-review/reading-access.md` | 67.9 KiB | Readings awaiting primary evidence · A Taste of Lightning · Noblesse Oblige · Reynard Triumphant · The Expert System’s Fall · The Grave of Perfection · Guy Gavriel Kay’s editorial, radio and screen credits · Home and Away · Collected Writings |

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=City%20of%20Last%20Chances%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/tyrant-philosophers.json`, create `.scratch/tyrant-philosophers/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~37 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **12 atlas sheet(s)** (**8 failing**, **4 passing to protect**) + **0 flagged volume plate(s)** + **1 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `tyrant-philosophers` | `elevation` | `new` | **P1 (thin)** | `338,593 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | 1 deficit(s): reading access: City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates |
| `tyrant-philosophers-gift` | `diagram:board` | `new` | PASS | `24,666 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `tyrant-philosophers-siege` | `diagram:board` | `new` | PASS | `31,939 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `tyrant-philosophers-tent` | `elevation` | `new` | **P1 (thin)** | `347,937 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | 1 deficit(s): reading access: House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer |
| `tyrant-philosophers-tent-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `78,311 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer |
| `tyrant-philosophers-tent-voices` | `diagram:board` | `new` | PASS | `26,769 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `tyrant-philosophers-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `77,173 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates |
| `tyrant-philosophers-gate` | `elevation` | `new` | **P1 (thin)** | `347,659 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | 1 deficit(s): reading access: Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks |
| `tyrant-philosophers-gate-pay` | `diagram:board` | `new` | PASS | `64,065 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `tyrant-philosophers-gate-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `84,740 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks |
| `tyrant-philosophers-window` | `elevation` | `new` | **P1 (thin)** | `352,410 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | 1 deficit(s): reading access: Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward |
| `tyrant-philosophers-window-timeline` | `timeline:chronicle` | `new` | **P1 (thin)** | `80,989 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | 1 deficit(s): reading access: Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 8: `tyrant-philosophers` — Two blankets (P1, `elevation`)

- **Directory:** `data/tyrant-philosophers/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Read down from morning to evening. Upstairs the priest keeps his only blanket. Below, follow the stitching from the student’s hands to the small fire. The priest appears again in the yard. Continue at upper right, then read the three lower panels from left to right. In each panel read across, one row at a time. Select …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `338,593 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1546` | `>= 350` | ok | PASS |
| `routes` | `7` | `>= 6` | ok | PASS |
| `stops` | `44` | `>= 30` | ok | PASS |
| `passages` | `37` | `>= 15` | ok | PASS |
| `sources` | `49` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates

**Current Content Inventory:** places/settlements: 43 (3 major) · estimates: 0 · regions: 0 · titles: 10 · details: 2 · structures: 1546, levels: 2.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | City of Last Chances | 7 | 44 | 44 | 49 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `tyrant-philosophers`:**
1. **Address the open `reading-access.md` coverage gap**: _City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `338,593 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 2 of 8: `tyrant-philosophers-gate` — At the prison doors (P1, `elevation`)

- **Directory:** `data/tyrant-philosophers-gate/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** In the sample chapter Gil Behind Bars, Gil starts in Coregan’s cellar. Follow the escort down to the two stone doors. Gil is in red in both scenes. Loret meets her as the doors open. Continue at upper right, then read the three lower panels from left to right. In each panel read across, one row at a time. Select the ma…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `347,659 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1600` | `>= 350` | ok | PASS |
| `routes` | `6` | `>= 6` | ok | PASS |
| `stops` | `42` | `>= 30` | ok | PASS |
| `passages` | `36` | `>= 15` | ok | PASS |
| `sources` | `80` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks

**Current Content Inventory:** places/settlements: 42 (1 major) · estimates: 0 · regions: 0 · titles: 14 · details: 2 · structures: 1600, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Days of Shattered Faith | 6 | 42 | 42 | 80 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-gate` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `tyrant-philosophers-gate`:**
1. **Address the open `reading-access.md` coverage gap**: _Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `347,659 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 3 of 8: `tyrant-philosophers-gate-timeline` — A first duty (P1, `timeline:chronicle`)

- **Directory:** `data/tyrant-philosophers-gate-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Gil later enters the House as a visitor, a negotiator and finally a prisoner. Follow who can open it and who can command an army outside its doors. OverDrive gives the first four chapters. The PT numbers locate later ebook passages, including the prison, the assault and the jars. Where a reader’s account is named, it s…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `84,740 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `55` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `7` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `94` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `84` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks

**Current Content Inventory:** events: 55, tracks: 3, links: 7.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Days of Shattered Faith | 6 | 94 | 39 | 84 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-gate-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `tyrant-philosophers-gate-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _Days of Shattered Faith, chapters 5–50, the private undertakings, side door, prison bargain, identity and knife, other fronts and the fates of the jars and monks_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `84,740 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 4 of 8: `tyrant-philosophers-tent` — The Butcher’s tent (P1, `elevation`)

- **Directory:** `data/tyrant-philosophers-tent/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Follow the stretcher under the arrow. The Butcher sends the man with broken ribs farther in. The corner where the pipe plays is for another man. The curves stand for sound. Continue at upper right, then read the three lower panels from left to right. In each panel read across, one row at a time. Select the matching rou…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `347,937 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1539` | `>= 350` | ok | PASS |
| `routes` | `8` | `>= 6` | ok | PASS |
| `stops` | `45` | `>= 30` | ok | PASS |
| `passages` | `37` | `>= 15` | ok | PASS |
| `sources` | `58` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer

**Current Content Inventory:** places/settlements: 44 (2 major) · estimates: 0 · regions: 0 · titles: 10 · details: 2 · structures: 1539, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | House of Open Wounds | 8 | 45 | 45 | 58 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-tent` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `tyrant-philosophers-tent`:**
1. **Address the open `reading-access.md` coverage gap**: _House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `347,937 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 5 of 8: `tyrant-philosophers-tent-timeline` — What the Butcher hears (P1, `timeline:chronicle`)

- **Directory:** `data/tyrant-philosophers-tent-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Read the triage line first. Follow a recruit and a survivor through the army’s attempts to separate care for its wounded from the power to harm an enemy. The samples cover the arrivals and the spy. PT numbers locate later ebook passages on treatment, the retreat and Caeleen’s contract. A named reader’s account supplies…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `78,311 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `58` | `>= 28` | ok | PASS |
| `tracks` | `5` | `>= 3` | ok | PASS |
| `links` | `6` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `97` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `58` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer

**Current Content Inventory:** events: 58, tracks: 5, links: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | House of Open Wounds | 6 | 97 | 39 | 58 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-tent-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `tyrant-philosophers-tent-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _House of Open Wounds, chapters 5–51, the full inquiry into weaponising cures, the rear guard’s route, the end of Caeleen’s contract and her final answer_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `78,311 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 6 of 8: `tyrant-philosophers-timeline` — A request overheard (P1, `timeline:chronicle`)

- **Directory:** `data/tyrant-philosophers-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** A student’s embroidered gift burns. A stolen ward, a conditional cure and a portable shrine bring the same question back to occupied Ilmar. Who decides what a gift buys? The opening samples reach the exhibition. PT numbers locate ebook passages, including the searches for the ward and the fighting around the Gownhall. …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `77,173 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `58` | `>= 28` | ok | PASS |
| `tracks` | `4` | `>= 3` | ok | PASS |
| `links` | `8` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `97` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `49` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates

**Current Content Inventory:** events: 58, tracks: 4, links: 8.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | City of Last Chances | 6 | 97 | 39 | 49 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `tyrant-philosophers-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _City of Last Chances, chapters 4–49, custody of the ward, Hoyst’s scaffold, the cellar refusal, the student’s bargain, Ruslav’s intervention and the factions’ fates_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `77,173 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 7 of 8: `tyrant-philosophers-window` — The high window (P1, `elevation`)

- **Directory:** `data/tyrant-philosophers-window/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Architectural Cutaway / Section Elevation (`elevation`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `necromancers`, `piranesi`, `sorcerers-house`, `elder-race` (421,735 B)
- **Current Sheet Note:** Jarokir in the opening sample of A Fire out of Season. The refectory has one door. As the fire enters, Angilly’s father takes her to a high window. Follow her through the opening and out into the rain. Continue at upper right, then read the three lower panels from left to right. In each panel read across, one row at a …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `352,410 B` | **`203,295 B`** (p50: `292,050 B`) | meets p25 | PASS |
| `structures` | `1440` | `>= 350` | ok | PASS |
| `routes` | `7` | `>= 6` | ok | PASS |
| `stops` | `45` | `>= 30` | ok | PASS |
| `passages` | `38` | `>= 15` | ok | PASS |
| `sources` | `75` | `>= 5` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward

**Current Content Inventory:** places/settlements: 45 (2 major) · estimates: 0 · regions: 0 · titles: 9 · details: 2 · structures: 1440, levels: 0.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Lives of Bitter Rain | 7 | 45 | 45 | 75 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-window` (`elevation`):**
- Cut open the defining building, vessel, tower, dungeon, city-stack, or cosmology vertically/sectionally on the `1400×960` canvas so the reader sees in 5 seconds what sits above, below, inside, and behind.
- Hard floors: `structures >= 350` distinct coherent architectural primitives (walls, floors, roofs, arches, rooms, shafts, furniture, figures built via `tools/kit` or structured geometry), `routes >= 6`, `stops >= 30`, `passages >= 15`, `sources >= 5`, AND hard byte floor `dirBytes >= 203,295 B` (median `292,050 B`).
- Scale & architectural discipline: Keep every object on the same floor/scene at a consistent scale (at scale 1 in `tools/kit`, a grown person is 16 units tall). Separate multi-level plans cleanly with `levels` (and test both default and `allLevels` renders via `tools/check.js`).
- NEVER inflate `structures` with meaningless decorative dots, repeated filler boxes, or abstract noise — build real text-verified rooms, stairways, vaults, facades, rigging, terrain strata, and staged story scenes.
- Journeys: Trace real vertical/horizontal movement through doors, shafts, stairs, and passages (`passages` must follow corridors/stairs, never teleporting diagonally through solid masonry). Populate `route.visits` with stable `id`, chapter/scene `locator`, `<45`-word `note`, and valid 0-based `refs`.
- Anti-patterns to reject: Empty sky/ground quarters, disconnected floating boxes, inconsistent scales within one floor, or label collisions over fine architectural linework.

**Exact Remediation Actions for `tyrant-philosophers-window`:**
1. **Address the open `reading-access.md` coverage gap**: _Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `352,410 B >= 203,295 B`. Keep top-level JSON bytes strictly `>= 203,295 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

#### Sheet 8 of 8: `tyrant-philosophers-window-timeline` — When Angilly hears the bell (P1, `timeline:chronicle`)

- **Directory:** `data/tyrant-philosophers-window-timeline/` | **Origin:** `new` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** The bell sounds before Angilly knows to listen. A taper, a reversed inscription and music beside the pools bring the fire and its losses back to her during a career in Outreach. Count paragraphs from the bell. PT numbers locate ebook passages on the raid, postings and succession. A named reader’s account supplies conte…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `80,989 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `55` | `>= 28` | ok | PASS |
| `tracks` | `3` | `>= 3` | ok | PASS |
| `links` | `6` | `>= 4` | ok | PASS |
| `routes / stops` | `6` routes / `94` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `76` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `0` | `0` | clean | PASS |

**Exact Live `tools/depth.js` Deficits:**
- `reading access: Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward`
- **OPEN NARRATIVE COVERAGE GAP (`reading-access.md`):** Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward

**Current Content Inventory:** events: 55, tracks: 3, links: 6.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `book-01.json` | Lives of Bitter Rain | 6 | 94 | 39 | 76 | Populated (verify full-arc & ending) |

**Visual Quality & Composition Standard for `tyrant-philosophers-window-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `tyrant-philosophers-window-timeline`:**
1. **Address the open `reading-access.md` coverage gap**: _Lives of Bitter Rain, through chapter 10, the raid’s outcome, transfers between Cazarkand, Lemas and Stouk, Benallers’ fate, the banishment and succession and the final flash forward_. Conduct exhaustive primary-edition research (print edition, Google Books `indexed.py`, OverDrive samples, author/publisher archives, corroborated primary scholarship). If verified primary access is obtained, build complete, cited coverage across those missing chapters/arcs; if access genuinely remains unavailable, complete every verifiable earlier/structural/citation improvement cleanly and log exact missing chapters + search attempts in `.scratch/report.md`.
2. **Protect hard `p25` byte floor**: currently `80,989 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Maintain zero `tools/review.js` regressions**: keep 0 `must`, 0 severe `look`, 0 `Line through a card`, and 0 `Crossing lines` across all visual iterations.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/tyrant-philosophers.js`):

- `tyrant-philosophers-gift` (`diagram:board`): `24,666 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `tyrant-philosophers-siege` (`diagram:board`): `31,939 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `tyrant-philosophers-tent-voices` (`diagram:board`): `26,769 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `tyrant-philosophers-gate-pay` (`diagram:board`): `64,065 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/tyrant-philosophers.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/tyrant-philosophers.json` **COMPLETELY REPLACES** the work's object in `data/plates/tchaikovsky.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `the-grave-of-perfection` — *The Grave of Perfection* (`basis: "register"`)
- **Current plate state:** 7 events, 3 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/tyrant-philosophers.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["the-grave-of-perfection"]` + `works["the-grave-of-perfection"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/tchaikovsky.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/tyrant-philosophers patches
git status --short
/usr/bin/python3 tools/preview.py necromancers --out .scratch/benchmarks/necromancers
/usr/bin/python3 tools/preview.py aeneid-timeline --out .scratch/benchmarks/aeneid-timeline
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/tchaikovsky.json`, `data/plates/tchaikovsky.json`, `docs/readings/tchaikovsky.md`, and every existing file in `data/tyrant-philosophers/`, `data/tyrant-philosophers-gift/`, `data/tyrant-philosophers-siege/`, `data/tyrant-philosophers-tent/`, `data/tyrant-philosophers-tent-timeline/`, `data/tyrant-philosophers-tent-voices/`, `data/tyrant-philosophers-timeline/`, `data/tyrant-philosophers-gate/`, `data/tyrant-philosophers-gate-pay/`, `data/tyrant-philosophers-gate-timeline/`, `data/tyrant-philosophers-window/`, `data/tyrant-philosophers-window-timeline/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/tyrant-philosophers/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/tyrant-philosophers.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/tyrant-philosophers.js
   git diff --stat
   /usr/bin/node tools/generators/tyrant-philosophers.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/tyrant-philosophers.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/tyrant-philosophers.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: tyrant-philosophers (elevation)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers/map.json --out .scratch/tyrant-philosophers/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers/se
/usr/bin/python3 tools/preview.py tyrant-philosophers --reader --out .scratch/tyrant-philosophers/reader
# Sheet: tyrant-philosophers-gate (elevation)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate/map.json --out .scratch/tyrant-philosophers-gate/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-gate/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-gate/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-gate/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-gate/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-gate --reader --out .scratch/tyrant-philosophers-gate/reader
# Sheet: tyrant-philosophers-gate-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate-timeline/map.json --out .scratch/tyrant-philosophers-gate-timeline/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate-timeline/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-gate-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate-timeline/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-gate-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate-timeline/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-gate-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-gate-timeline/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-gate-timeline/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-gate-timeline --reader --out .scratch/tyrant-philosophers-gate-timeline/reader
# Sheet: tyrant-philosophers-tent (elevation)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent/map.json --out .scratch/tyrant-philosophers-tent/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-tent/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-tent/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-tent/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-tent/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-tent --reader --out .scratch/tyrant-philosophers-tent/reader
# Sheet: tyrant-philosophers-tent-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent-timeline/map.json --out .scratch/tyrant-philosophers-tent-timeline/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent-timeline/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-tent-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent-timeline/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-tent-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent-timeline/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-tent-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-tent-timeline/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-tent-timeline/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-tent-timeline --reader --out .scratch/tyrant-philosophers-tent-timeline/reader
# Sheet: tyrant-philosophers-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-timeline/map.json --out .scratch/tyrant-philosophers-timeline/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-timeline/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-timeline/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-timeline/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-timeline/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-timeline/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-timeline --reader --out .scratch/tyrant-philosophers-timeline/reader
# Sheet: tyrant-philosophers-window (elevation)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window/map.json --out .scratch/tyrant-philosophers-window/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-window/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-window/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-window/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-window/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-window --reader --out .scratch/tyrant-philosophers-window/reader
# Sheet: tyrant-philosophers-window-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window-timeline/map.json --out .scratch/tyrant-philosophers-window-timeline/full
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window-timeline/map.json --crop 0,0,700,480 --out .scratch/tyrant-philosophers-window-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window-timeline/map.json --crop 700,0,700,480 --out .scratch/tyrant-philosophers-window-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window-timeline/map.json --crop 0,480,700,480 --out .scratch/tyrant-philosophers-window-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/tyrant-philosophers-window-timeline/map.json --crop 700,480,700,480 --out .scratch/tyrant-philosophers-window-timeline/se
/usr/bin/python3 tools/preview.py tyrant-philosophers-window-timeline --reader --out .scratch/tyrant-philosophers-window-timeline/reader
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
}' tyrant-philosophers tyrant-philosophers-gift tyrant-philosophers-siege tyrant-philosophers-tent tyrant-philosophers-tent-timeline tyrant-philosophers-tent-voices tyrant-philosophers-timeline tyrant-philosophers-gate tyrant-philosophers-gate-pay tyrant-philosophers-gate-timeline tyrant-philosophers-window tyrant-philosophers-window-timeline

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/tyrant-philosophers/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-gift/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-siege/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-tent/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-tent-timeline/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-tent-voices/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-timeline/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-gate/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-gate-pay/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-gate-timeline/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-window/map.json
/usr/bin/node tools/check.js --spec data/tyrant-philosophers-window-timeline/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/tyrant-philosophers/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-gift/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-siege/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-tent/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-tent-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-tent-voices/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-gate/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-gate-pay/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-gate-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-window/map.json --json
/usr/bin/node tools/review.js --spec data/tyrant-philosophers-window-timeline/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/tyrant-philosophers.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/tyrant-philosophers.js && git diff --stat

# 8. Validate patches/tyrant-philosophers.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/tyrant-philosophers.json","utf8"));
if(p.group!=="tyrant-philosophers")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/tyrant-philosophers.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/tchaikovsky.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `tyrant-philosophers` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-gate` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-gate-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-tent` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-tent-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-window` (`elevation`):** `dirBytes >= 203,295 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `tyrant-philosophers-window-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `tyrant-philosophers-gift`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `tyrant-philosophers-siege`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `tyrant-philosophers-tent-voices`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `tyrant-philosophers-gate-pay`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `the-grave-of-perfection` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/tyrant-philosophers.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/tyrant-philosophers/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/tyrant-philosophers.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/tyrant-philosophers.json` (NEVER `tools/kit/write.js` or shared register files).
