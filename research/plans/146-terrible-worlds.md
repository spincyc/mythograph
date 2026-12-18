# Plan 146: Terrible Worlds (`terrible-worlds`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `146 / 146` |
| **Source Group** | `terrible-worlds` (Terrible Worlds) |
| **Priority Tier** | **Wave-3 Deferred Only** (lowest depthScore: `n/a`) |
| **Subject / Category** | `worldbooks` / Science fiction |
| **Open Waves** | `3` |
| **Works in Group** | **10** (1 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **9 total** (**0 failing** to expand/remediate; **9 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **1 Wave-3** reading-access targets (`data/plates/worldbooks.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/terrible-worlds.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/terrible-worlds.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worldbooks.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/terrible-worlds.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/terrible-worlds/` | PASS (protect) | `book-01.json` (1.3 KiB), `geography.json` (31.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `33,785 B` |
| `data/terrible-worlds-balcony/` | PASS (protect) | `book-01.json` (1.4 KiB), `geography.json` (26.9 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `29,320 B` |
| `data/terrible-worlds-crypts/` | PASS (protect) | `book-01.json` (1.0 KiB), `geography.json` (25.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `27,807 B` |
| `data/terrible-worlds-hunger/` | PASS (protect) | `book-01.json` (1.7 KiB), `geography.json` (27.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `30,555 B` |
| `data/terrible-worlds-lift/` | PASS (protect) | `book-01.json` (1.4 KiB), `geography.json` (25.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `27,834 B` |
| `data/terrible-worlds-meeting/` | PASS (protect) | `book-01.json` (1.3 KiB), `geography.json` (33.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `35,519 B` |
| `data/terrible-worlds-ogres/` | PASS (protect) | `book-01.json` (1.6 KiB), `geography.json` (26.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `29,194 B` |
| `data/terrible-worlds-underhill/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (23.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,303 B` |
| `data/terrible-worlds-zone/` | PASS (protect) | `book-01.json` (1.2 KiB), `geography.json` (23.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,200 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/terrible-worlds.js` — run `/usr/bin/node tools/generators/terrible-worlds.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/terrible-worlds.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/terrible-worlds.json` (write `{"group":"terrible-worlds"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worldbooks.json`, `data/works/worldbooks.json`, `docs/readings/worldbooks.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/terrible-worlds.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`terrible-worlds`** (`diagram:board`): preserve sheet ID `terrible-worlds`, book title(s) [“Ironclads”], and every valid existing ID (27 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-balcony`** (`diagram:board`): preserve sheet ID `terrible-worlds-balcony`, book title(s) [“Preaching to the Choir”], and every valid existing ID (19 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-crypts`** (`diagram:board`): preserve sheet ID `terrible-worlds-crypts`, book title(s) [“Walking to Aldebaran”], and every valid existing ID (14 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-hunger`** (`diagram:board`): preserve sheet ID `terrible-worlds-hunger`, book title(s) [“The Hungry Gods”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-lift`** (`diagram:board`): preserve sheet ID `terrible-worlds-lift`, book title(s) [“Firewalkers”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-meeting`** (`diagram:board`): preserve sheet ID `terrible-worlds-meeting`, book title(s) [“One Day All This Will Be Yours”], and every valid existing ID (15 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-ogres`** (`diagram:board`): preserve sheet ID `terrible-worlds-ogres`, book title(s) [“Ogres”], and every valid existing ID (27 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-underhill`** (`diagram:board`): preserve sheet ID `terrible-worlds-underhill`, book title(s) [“And Put Away Childish Things”], and every valid existing ID (24 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`terrible-worlds-zone`** (`diagram:board`): preserve sheet ID `terrible-worlds-zone`, book title(s) [“Saturation Point”], and every valid existing ID (18 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **10 work(s)** in subject `worldbooks`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `terrible-worlds-ironclads` | Ironclads | Adrian Tchaikovsky | Terrible Worlds 1 · Revolutions · 2017 novella | `direct` | `terrible-worlds` / Ironclads | 17 / 17 | clean |
| 2 | `walking-to-aldebaran` | Walking to Aldebaran | Adrian Tchaikovsky | Terrible Worlds 2 · Destinations · 2019 novella | `direct` | `terrible-worlds-crypts` / Walking to Aldebaran | 16 / 16 | clean |
| 3 | `firewalkers` | Firewalkers | Adrian Tchaikovsky | Terrible Worlds 3 · Revolutions · 2020 novella | `direct` | `terrible-worlds-lift` / Firewalkers | 18 / 18 | clean |
| 4 | `one-day-all-this-will-be-yours` | One Day All This Will Be Yours | Adrian Tchaikovsky | Terrible Worlds 4 · Destinations · 2021 novella | `direct` | `terrible-worlds-meeting` / One Day All This Will Be Yours | 20 / 20 | clean |
| 5 | `ogres` | Ogres | Adrian Tchaikovsky | Terrible Worlds 5 · Revolutions · 2022 novella | `direct` | `terrible-worlds-ogres` / Ogres | 20 / 20 | clean |
| 6 | `and-put-away-childish-things` | And Put Away Childish Things | Adrian Tchaikovsky | Terrible Worlds 6 · Destinations · 2023 novella | `direct` | `terrible-worlds-underhill` / And Put Away Childish Things | 16 / 16 | clean |
| 7 | `saturation-point` | Saturation Point | Adrian Tchaikovsky | Terrible Worlds 7 · Transformations · 2024 novella | `direct` | `terrible-worlds-zone` / Saturation Point | 17 / 17 | clean |
| 8 | `the-hungry-gods` | The Hungry Gods | Adrian Tchaikovsky | Terrible Worlds 8 · Innovations · 2025 novella | `direct` | `terrible-worlds-hunger` / The Hungry Gods | 18 / 18 | clean |
| 9 | `preaching-to-the-choir` | Preaching to the Choir | Adrian Tchaikovsky | Terrible Worlds 9 · Transformations · US signed hardcover · 11 August 2026 | `direct` | `terrible-worlds-balcony` / Preaching to the Choir | 22 / 22 | clean |
| 10 | `reynard-triumphant` | Reynard Triumphant | Adrian Tchaikovsky | Terrible Worlds · Solaris ebook · Forthcoming | `register` | study / plate | 8 / 8 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `terrible-worlds-ironclads` — *Ironclads*
- **Research question:** How does a family favour for one Ted become an order for the other?
- **Current opening:** The 203rd lands in England on 9 February. Near Reading the crowd parts for three Scions. In London Ted Speling asks Sergeant Ted Regan to find Speling’s cousin Jerome. The author’s synopsis supplies Sweden.
- **Stated reading limit:** Nothing identifies Jerome among the three Scions near Reading or settles his fate.
- **`work.field` (clean):** `Another question` — StoryBundle · Ironclads opening excerpt, Reading base and London boardroom (<https://www.storybundle.com/books/4179>)

#### `walking-to-aldebaran` — *Walking to Aldebaran*
- **Research question:** How can Gary tell he has crossed a boundary in the Crypts when he cannot see it?
- **Current opening:** The author’s synopsis traces the Oort Cloud discovery and the expedition’s separation. In the opening, Gary Rendell senses richer air and sees his failing torch flare. Neither source places him at Aldebaran.
- **Stated reading limit:** The flame gives no numerical measure of oxygen. Gary’s whereabouts relative to Aldebaran remain unknown.
- **`work.field` (clean):** `Encounters and relationships` — Everand · Solaris text preview, chapter one, campfire and crossing into another aerome (<https://www.everand.com/book/1058837093/Walking-to-Aldebaran-A-Darkly-Hilarious-Sci-Fi-Horror-Novella-by-the-British-Master-of-Science-Fiction>)

#### `firewalkers` — *Firewalkers*
- **Research question:** Why does a pay offer point Mao south while wealthy travellers look up?
- **Current opening:** In the briefing Attah confirms Hotep will join Mao and Lupé. Exceptional pay lets Mao infer a job at the Estate. The author’s synopsis supplies the contrast between repairs in extreme heat and escape to orbit.
- **Stated reading limit:** Mao’s deduction alone cannot prove arrival. The later account puts him at the Estate’s outer shell.
- **`work.field` (clean):** `Habitats and boundaries` — Solaris preview on Everand · Chapter one, Roach Hotel, motorcade and office photographs (<https://www.everand.com/book/1058837244/Firewalkers-A-Climate-Crisis-Novella-by-the-British-Master-of-Science-Fiction>)

#### `one-day-all-this-will-be-yours` — *One Day All This Will Be Yours*
- **Research question:** How many witnesses are there when the veteran meets himself?
- **Current opening:** In the synopsis the veteran says nobody remembers how the Causality War began yet takes credit for ending it. The excerpts establish a vow to prevent another war and a memory of several selves at one staff meeting.
- **Stated reading limit:** Every version at the meeting reaches us through the same witness. Nobody independently credits him with ending the war.
- **`work.field` (clean):** `Encounters and relationships` — StoryBundle · opening excerpt, Miffly’s feeding and Rigo’s visit (<https://www.storybundle.com/books/3432>)

#### `ogres` — *Ogres*
- **Research question:** Whose future for Torquell comes apart when he strikes Gerald?
- **Current opening:** Sir Peter expects Torquell to serve Gerald as headman. The narrator has already called Torquell a hero. The preview ends with Torquell running to find his father. The author’s synopsis reports flight from Sir Peter, and a review describes eventual revolutionary leadership.
- **Stated reading limit:** The kitchen episode breaks with Sir Peter’s expectations. The preview stops before Torquell takes command of anyone.
- **`work.field` (clean):** `Encounters and relationships` — StoryBundle · Ogres opening excerpt, Roben’s camp and the deer in the kitchen (<https://storybundle.com/books/3760>)

#### `and-put-away-childish-things` — *And Put Away Childish Things*
- **Research question:** How does a television crew turn Harry’s hopes of royal ancestry into a surprise on camera?
- **Current opening:** In chapter one Felix “Harry” Bodie remembers his grandmother Magda, who published Underhill as Mary. The crew’s papers concern her mother Devaty Svoboda. The synopsis leaves the promised child’s visit a question.
- **Stated reading limit:** A recorded claim cannot settle the family’s royal descent. The promised child’s visit to Underhill remains a question.
- **`work.field` (clean):** `Another question` — British Fantasy Society · Nadya Mercik’s review, faun sighting and wardrobe scene (<https://britishfantasysociety.org/and-put-away-childish-things-by-adrian-tchaikovsky/>)

#### `saturation-point` — *Saturation Point*
- **Research question:** Why can Marks rule out one account of Fell entering the forest while another stays open?
- **Current opening:** Twenty years later Jasmine Marks rejects her vivid memory of Fell walking into the trees. She recalls sharing the evacuation flight. Blake suspects a later return. The author’s synopsis also suggests something coming out.
- **Stated reading limit:** Neither account of the renewed activity supplies a later sighting of Fell.
- **`work.field` (clean):** `Habitats and boundaries` — Everand · Solaris book description and chapter 1, Session 1 preview (<https://www.everand.com/book/1058837095/Saturation-Point-The-BSFA-Award-Winning-Novella-by-the-British-Master-of-Science-Fiction>)

#### `the-hungry-gods` — *The Hungry Gods*
- **Research question:** How can Amri be a hungry god one night and a prospective priestess later?
- **Current opening:** The Rabbit community still exists when Amri scavenges for fuel. At camp she imagines the pleas of three mice she eats. The author’s synopsis supplies the destruction of her home and Guy Vesten’s promise of revenge.
- **Stated reading limit:** The mice’s voices belong to Amri’s imagination. The synopsis leaves the offer open. In the later temple scene she is a priestess who hears Guy plead.
- **`work.field` (clean):** `Encounters and relationships` — Everand · The Hungry Gods, chapter 1, Rabbit Scrounging · text sample (<https://www.everand.com/book/1058836874/The-Hungry-Gods-A-Post-Apocalyptic-Morality-Tale-by-the-British-Master-of-Science-Fiction>)

#### `preaching-to-the-choir` — *Preaching to the Choir*
- **Research question:** How does Elena go from watching the Enderboughs to discovering who is watching her?
- **Current opening:** The synopsis says Ross invites Elena despite the family’s rule excluding partners. The extract places her inside Enderby, lost at a different staircase from the one they climbed together.
- **Stated reading limit:** Jas has seen Elena. Ross’s invitation gives no assurance that the family approves of her presence.
- **`work.field` (clean):** `Another question` — Ginger Nuts of Horror · exclusive novella extract, the balcony and the gurney (<https://gnofhorror.com/adrian-tchaikovsky-preaching-to-the-choir-preview/>)

#### `reynard-triumphant` — *Reynard Triumphant*
- **Research question:** How can Reynard Triumphant be tenth in Terrible Worlds yet second under Innovations?
- **Current opening:** Kobo lists the Solaris ebook for 5 August 2027. Backstory lists a different ISBN for the same date. Fantastic Fiction places the tenth Terrible Worlds book in Innovations, the cycle that began with The Hungry Gods. The announced date and grouping remain provisional.
- **Stated reading limit:** The advance description introduces the Wood and a proposed heist. No published scene or outcome has been verified.
- **`work.field` (clean):** `Encounters and relationships` — Profile via Apple Books · Publisher Description, crossing the boundary of the Wood (<https://books.apple.com/us/book/reynard-triumphant/id6831746181>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Adrian Tchaikovsky · [Reading guide](../../docs/readings/worldbooks.md#reading-667)
    > Tchaikovsky calls The Hungry Gods the eighth Terrible Worlds novella and the first in Innovations. Fantastic Fiction puts the ninth, Preaching to the Choir, in Transformations. That makes Reynard provisionally second in Innovations and tenth overall. Profile’s advance description ends with a proposed heist. It gives no passage showing how Reynard might save the Wood.
    > [Adrian Tchaikovsky · Terrible, terrible worlds, opening paragraphs on The Hungry Gods](https://adriantchaikovsky.com/terrible-terrible-worlds-news.html) · [Fantastic Fiction · Preaching to the Choir, series heading and number](https://www.fantasticfiction.com/t/adrian-tchaikovsky/preaching-to-the-choir.htm) · [Fantastic Fiction · Reynard Triumphant, series heading and number](https://www.fantasticfiction.com/t/adrian-tchaikovsky/reynard-triumphant.htm) · [Kobo · Solaris ebook 9781806493807, release scheduled for 5 August 2027](https://www.kobo.com/us/en/ebook/reynard-triumphant) · [Profile via Apple Books · Reynard Triumphant, final paragraph of the publisher’s description](https://books.apple.com/us/book/reynard-triumphant/id6831746181)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["reynard-triumphant"]` (passing `validatePlate`) PLUS `works["reynard-triumphant"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/worldbooks.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **4 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/tchaikovsky/series-guide.json` | 8.9 KiB | JSON keys: id, title, summary, confidence, targets[12], sources[4], catalogue[12], titles, observations, asOf |
| `research/tchaikovsky/series-guide.md` | 5.0 KiB | Adrian Tchaikovsky / A reader’s guide to the series · From Myna to the Winter Runners · Which human account should survive? · Occupation and expertise · Short works that change a longer reading · Boundaries of the catalogue · Register |
| `research/tchaikovsky/terrible-worlds.json` | 13.6 KiB | JSON keys: id, title, summary, confidence, baseline, targets[6], sources[10], books[10], anchors[13], plates[3] |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Ironclads%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/terrible-worlds.json`, create `.scratch/terrible-worlds/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **9 atlas sheet(s)** (**0 failing**, **9 passing to protect**) + **0 flagged volume plate(s)** + **1 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `terrible-worlds` | `diagram:board` | `new` | PASS | `33,785 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-balcony` | `diagram:board` | `new` | PASS | `29,320 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-crypts` | `diagram:board` | `new` | PASS | `27,807 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-hunger` | `diagram:board` | `new` | PASS | `30,555 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-lift` | `diagram:board` | `new` | PASS | `27,834 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-meeting` | `diagram:board` | `new` | PASS | `35,519 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-ogres` | `diagram:board` | `new` | PASS | `29,194 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-underhill` | `diagram:board` | `new` | PASS | `25,303 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `terrible-worlds-zone` | `diagram:board` | `new` | PASS | `25,200 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/terrible-worlds.js`):

- `terrible-worlds` (`diagram:board`): `33,785 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-balcony` (`diagram:board`): `29,320 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-crypts` (`diagram:board`): `27,807 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-hunger` (`diagram:board`): `30,555 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-lift` (`diagram:board`): `27,834 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-meeting` (`diagram:board`): `35,519 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-ogres` (`diagram:board`): `29,194 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-underhill` (`diagram:board`): `25,303 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `terrible-worlds-zone` (`diagram:board`): `25,200 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/terrible-worlds.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/terrible-worlds.json` **COMPLETELY REPLACES** the work's object in `data/plates/worldbooks.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `reynard-triumphant` — *Reynard Triumphant* (`basis: "register"`)
- **Current plate state:** 8 events, 6 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/terrible-worlds.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["reynard-triumphant"]` + `works["reynard-triumphant"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/worldbooks.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/terrible-worlds patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worldbooks.json`, `data/plates/worldbooks.json`, `docs/readings/worldbooks.md`, and every existing file in `data/terrible-worlds/`, `data/terrible-worlds-balcony/`, `data/terrible-worlds-crypts/`, `data/terrible-worlds-hunger/`, `data/terrible-worlds-lift/`, `data/terrible-worlds-meeting/`, `data/terrible-worlds-ogres/`, `data/terrible-worlds-underhill/`, `data/terrible-worlds-zone/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/terrible-worlds/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/terrible-worlds.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/terrible-worlds.js
   git diff --stat
   /usr/bin/node tools/generators/terrible-worlds.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/terrible-worlds.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/terrible-worlds.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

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
}' terrible-worlds terrible-worlds-balcony terrible-worlds-crypts terrible-worlds-hunger terrible-worlds-lift terrible-worlds-meeting terrible-worlds-ogres terrible-worlds-underhill terrible-worlds-zone

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/terrible-worlds/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-balcony/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-crypts/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-hunger/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-lift/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-meeting/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-ogres/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-underhill/map.json
/usr/bin/node tools/check.js --spec data/terrible-worlds-zone/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/terrible-worlds/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-balcony/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-crypts/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-hunger/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-lift/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-meeting/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-ogres/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-underhill/map.json --json
/usr/bin/node tools/review.js --spec data/terrible-worlds-zone/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/terrible-worlds.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/terrible-worlds.js && git diff --stat

# 8. Validate patches/terrible-worlds.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/terrible-worlds.json","utf8"));
if(p.group!=="terrible-worlds")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/terrible-worlds.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worldbooks.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sibling passing sheet `terrible-worlds`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-balcony`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-crypts`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-hunger`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-lift`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-meeting`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-ogres`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-underhill`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `terrible-worlds-zone`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `reynard-triumphant` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/terrible-worlds.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/terrible-worlds/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/terrible-worlds.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/terrible-worlds.json` (NEVER `tools/kit/write.js` or shared register files).
