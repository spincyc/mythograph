# Plan 143: Adrian Tchaikovsky’s collections and shared worlds (`shared-worlds`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `143 / 146` |
| **Source Group** | `shared-worlds` (Adrian Tchaikovsky’s collections and shared worlds) |
| **Priority Tier** | **Wave-3 Deferred Only** (lowest depthScore: `n/a`) |
| **Subject / Category** | `worldbooks` / Science fiction |
| **Open Waves** | `3` |
| **Works in Group** | **15** (2 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **13 total** (**0 failing** to expand/remediate; **13 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **2 Wave-3** reading-access targets (`data/plates/worldbooks.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/shared-worlds.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/shared-worlds.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/worldbooks.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/shared-worlds.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/shared-worlds/` | PASS (protect) | `book-01.json` (0.5 KiB), `geography.json` (24.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,742 B` |
| `data/shared-worlds-ascension/` | PASS (protect) | `book-01.json` (0.4 KiB), `geography.json` (22.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,753 B` |
| `data/shared-worlds-belts/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (22.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,013 B` |
| `data/shared-worlds-blade/` | PASS (protect) | `book-01.json` (0.5 KiB), `geography.json` (23.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,652 B` |
| `data/shared-worlds-cannon/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (27.0 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,573 B` |
| `data/shared-worlds-darkness/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (26.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,430 B` |
| `data/shared-worlds-deluge/` | PASS (protect) | `book-01.json` (0.7 KiB), `geography.json` (33.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `35,374 B` |
| `data/shared-worlds-donald/` | PASS (protect) | `book-01.json` (0.4 KiB), `geography.json` (22.2 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `23,579 B` |
| `data/shared-worlds-giants/` | PASS (protect) | `book-01.json` (0.4 KiB), `geography.json` (23.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,176 B` |
| `data/shared-worlds-road/` | PASS (protect) | `book-01.json` (0.4 KiB), `geography.json` (30.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `32,016 B` |
| `data/shared-worlds-ruin/` | PASS (protect) | `book-01.json` (0.4 KiB), `geography.json` (29.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `31,020 B` |
| `data/shared-worlds-stars/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (22.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,935 B` |
| `data/shared-worlds-web/` | PASS (protect) | `book-01.json` (0.4 KiB), `geography.json` (24.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `26,076 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/shared-worlds.js` — run `/usr/bin/node tools/generators/shared-worlds.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/shared-worlds.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/shared-worlds.json` (write `{"group":"shared-worlds"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/worldbooks.json`, `data/works/worldbooks.json`, `docs/readings/worldbooks.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/shared-worlds.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`shared-worlds`** (`diagram:board`): preserve sheet ID `shared-worlds`, book title(s) [“Feast and Famine”], and every valid existing ID (35 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-ascension`** (`diagram:board`): preserve sheet ID `shared-worlds-ascension`, book title(s) [“Day of Ascension”], and every valid existing ID (22 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-belts`** (`diagram:board`): preserve sheet ID `shared-worlds-belts`, book title(s) [“Belts and Bracers”], and every valid existing ID (25 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-blade`** (`diagram:board`): preserve sheet ID `shared-worlds-blade`, book title(s) [“Redemption’s Blade”], and every valid existing ID (22 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-cannon`** (`diagram:board`): preserve sheet ID `shared-worlds-cannon`, book title(s) [“Even in the Cannon’s Mouth”], and every valid existing ID (21 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-darkness`** (`diagram:board`): preserve sheet ID `shared-worlds-darkness`, book title(s) [“Raised in Darkness”], and every valid existing ID (24 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-deluge`** (`diagram:board`): preserve sheet ID `shared-worlds-deluge`, book title(s) [“The Bloody Deluge”], and every valid existing ID (25 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-donald`** (`diagram:board`): preserve sheet ID `shared-worlds-donald`, book title(s) [“The Private Life of Elder Things”], and every valid existing ID (23 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-giants`** (`diagram:board`): preserve sheet ID `shared-worlds-giants`, book title(s) [“On the Shoulders of Giants”], and every valid existing ID (23 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-road`** (`diagram:board`): preserve sheet ID `shared-worlds-road`, book title(s) [“The Long and Hungry Road”], and every valid existing ID (25 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-ruin`** (`diagram:board`): preserve sheet ID `shared-worlds-ruin`, book title(s) [“Starseer’s Ruin”], and every valid existing ID (22 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-stars`** (`diagram:board`): preserve sheet ID `shared-worlds-stars`, book title(s) [“Written in Stars”], and every valid existing ID (23 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shared-worlds-web`** (`diagram:board`): preserve sheet ID `shared-worlds-web`, book title(s) [“Web of Ruin”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **15 work(s)** in subject `worldbooks`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `feast-and-famine` | Feast and Famine | Adrian Tchaikovsky | Imaginings 6 · NewCon Press · 30 August 2013 · Collection | `direct` | `shared-worlds` / Feast and Famine | 16 / 16 | clean |
| 2 | `the-bloody-deluge` | The Bloody Deluge | Adrian Tchaikovsky | Afterblight Chronicles · 1 July 2014 · Also in Journal of the Plague Year | `direct` | `shared-worlds-deluge` / The Bloody Deluge | 22 / 22 | clean |
| 3 | `even-in-the-cannons-mouth` | Even in the Cannon’s Mouth | Adrian Tchaikovsky | Abaddon Books · 2016 standalone ebook · ISBN 9781786180032 · Act I sample | `direct` | `shared-worlds-cannon` / Even in the Cannon’s Mouth | 20 / 20 | clean |
| 4 | `the-private-life-of-elder-things` | The Private Life of Elder Things | Adrian Tchaikovsky, Gauntlett and McDonald | The Alchemy Press · 2016 · first edition · Donald, complete opening story in the Kindle sample | `direct` | `shared-worlds-donald` / The Private Life of Elder Things | 23 / 23 | clean |
| 5 | `noblesse-oblige` | Noblesse Oblige | Adrian Tchaikovsky | Dracula, Rise of the Beast · Rebellion · 13 March 2018 · Novella | `notice` | study / plate | 8 / 8 | clean |
| 6 | `redemptions-blade` | Redemption’s Blade | Adrian Tchaikovsky | After the War · Solaris · 2018 ebook · ISBN 9781786181510 · chapters 1–3 sample | `direct` | `shared-worlds-blade` / Redemption’s Blade | 24 / 24 | clean |
| 7 | `belts-and-bracers` | Belts and Bracers | Adrian Tchaikovsky | After the War · The Tales of Catt and Fisher, The Art of the Steal · 2020 ebook | `direct` | `shared-worlds-belts` / Belts and Bracers | 16 / 16 | clean |
| 8 | `raised-in-darkness` | Raised in Darkness | Adrian Tchaikovsky | Black Library · 2021 · Inferno! A Warhammer 40,000 Collection · reprint sample | `direct` | `shared-worlds-darkness` / Raised in Darkness | 20 / 20 | clean |
| 9 | `day-of-ascension` | Day of Ascension | Adrian Tchaikovsky | Warhammer 40,000 · Black Library · 2022 ebook · opening sample | `direct` | `shared-worlds-ascension` / Day of Ascension | 18 / 18 | clean |
| 10 | `a-taste-of-lightning` | A Taste of Lightning | Adrian Tchaikovsky | Warhammer Age of Sigmar · 2022 short story | `notice` | study / plate | 8 / 8 | clean |
| 11 | `the-long-and-hungry-road` | The Long and Hungry Road | Adrian Tchaikovsky | Warhammer 40,000 · 2023 story · Black Library · Blood of the Imperium, story two · OverDrive sample | `direct` | `shared-worlds-road` / The Long and Hungry Road | 21 / 21 | clean |
| 12 | `web-of-ruin` | Web of Ruin | Adrian Tchaikovsky | Black Library · Warhammer Age of Sigmar · 2023 short story · opening in the Kindle sample | `direct` | `shared-worlds-web` / Web of Ruin | 13 / 13 | clean |
| 13 | `written-in-stars` | Written in Stars | Adrian Tchaikovsky | Black Library · Warhammer Age of Sigmar · Advent 2024 · opening of the short story in the Kindle sample | `direct` | `shared-worlds-stars` / Written in Stars | 16 / 16 | clean |
| 14 | `on-the-shoulders-of-giants` | On the Shoulders of Giants | Adrian Tchaikovsky | Warhammer Age of Sigmar · Black Library · 2024 anthology · title novella sample | `direct` | `shared-worlds-giants` / On the Shoulders of Giants | 19 / 19 | clean |
| 15 | `starseers-ruin` | Starseer’s Ruin | Adrian Tchaikovsky | Warhammer Age of Sigmar · Black Library · 2025 novel · opening sample | `direct` | `shared-worlds-ruin` / Starseer’s Ruin | 20 / 20 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `feast-and-famine` — *Feast and Famine*
- **Research question:** Why does the son who once cowered before the wolf now lift him in his arms?
- **Current opening:** Tchaikovsky’s reprint of Care shows the father changing twice. Its wording remains unchecked against the 2013 volume. Both contents lists call the closing Apt story The Sun of the Morning despite NewCon’s blurb.
- **Stated reading limit:** The wording of Care in the reprint remains unchecked against the 2013 volume. We never see the promised chairlift installed.
- **`work.field` (clean):** `Encounters and relationships` — Adrian Tchaikovsky · The God Shark, author’s reprint · leadership debate and final delegations (<https://adriantchaikovsky.com/the-god-shark-free-stories-6.html>)

#### `the-bloody-deluge` — *The Bloody Deluge*
- **Research question:** How does Katy become responsible for the man who taught her?
- **Current opening:** Outside Wrocław, Katy has driven until the van and its driver are spent. Her former tutor Emil still questions her reasoning, but she decides when it is safe to go on. Later passages put both at the abbot’s table.
- **Stated reading limit:** Chapter 1 follows the standalone OverDrive sample. The threat and monastery meal follow passage checks in Journal of the Plague Year. Neither establishes a separate rescue trip. The threat to hang Emil remains unplaced.
- **`work.field` (clean):** `Another question` — Adrian Tchaikovsky · Abaddon Collection Novellas · The Bloody Deluge author synopsis (<https://adriantchaikovsky.com/abaddon-collection-novellas.html>)

#### `even-in-the-cannons-mouth` — *Even in the Cannon’s Mouth*
- **Research question:** What can Parolles, Benedick and the archer still do with their weapons after the wreck?
- **Current opening:** Parolles reaches for a lost sword. Benedick still has his own but offers a hand. Farther along the shore he talks a wary archer into lowering the bow.
- **Stated reading limit:** Act I in the OverDrive sample establishes the shore and the exchange. Rebellion names the delegation and its purpose. The scene gives no meeting in Milan.
- **`work.field` (clean):** `Another question` — Tchaikovsky · Act I, Illyria, 1601 · two survivors hear a voice and face a bow on the beach (<https://samples.overdrive.com/?crid=d90dab0b-404f-4917-8cbb-c796a60fe01a&.epub-sample.overdrive.com>)

#### `the-private-life-of-elder-things` — *The Private Life of Elder Things*
- **Research question:** How does a collector of fish turn an interrogation into a demand for action?
- **Current opening:** In Adrian Tchaikovsky’s Donald, colleagues at Hull have counted three years without Donald Toomey. His friend counts five letters with specimens in that interval. The interrogator wants Donald’s whereabouts. His friend wants the interrogator to deliver Donald’s demands.
- **Stated reading limit:** The Alchemy Press Kindle sample includes Adrian Tchaikovsky’s complete Donald, from its byline to the warning before Adam Gauntlett’s Pitter Patter. The narrator gives one side of the interview. The jar illustrates the act of naming a fish.
- **`work.field` (clean):** `Kinds and names` — Tchaikovsky · Donald, the office cases · the narrator identifies a juvenile Xiphactinus without naming a species (<https://read.amazon.com/kp/embed?asin=B01LJY091U>)

#### `noblesse-oblige` — *Noblesse Oblige*
- **Research question:** Which Dracula volume holds Elizabeth Bathory’s challenge, and where does her story begin?
- **Current opening:** Rebellion, the print index and Tchaikovsky’s April 2018 announcement agree on Rise of the Beast. His novella catalogue says Belly of the Beast. The encounter comes from his summary.
- **Stated reading limit:** Page 67 locates the opening in print. No passage dates or locates the challenge itself.
- **`work.field` (clean):** `Another question` — Tchaikovsky · Books to the future! · author announcement, opening release notes, 23 April 2018 (<https://www.goodreads.com/author_blog_posts/16708420-books-to-the-future>)
- **WAVE 3 DEFERRED WORK (`basis: "notice"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Notice · Adrian Tchaikovsky · [Reading guide](../../docs/readings/worldbooks.md#reading-676)
    > The ebook contents put Noblesse Oblige after the prologue and Bogi Takács’s story. The sample reaches Takács’s text. Its contents and the print listing at page 67 locate Tchaikovsky’s contribution, but neither shows Bathory’s challenge.
    > The [1576 letter](https://books.google.com/books?id=1oJHDwAAQBAJ&pg=PT68&vq=Elizabeth) and [the plan to defeat the Dragon](https://books.google.com/books?id=1oJHDwAAQBAJ&pg=PT73&vq=Countess) appear in the indexed ebook. [PT124](https://books.google.com/books?id=1oJHDwAAQBAJ&pg=PT124&vq=cage) brings the Dragon to the imprisoned Countess. A [1621 letter](https://books.google.com/books?id=1oJHDwAAQBAJ&pg=PT125&vq=Hungary) reports a deathbed confession. The [closing lines](https://books.google.com/books?id=1oJHDwAAQBAJ&pg=PT126&vq=desecrated) leave the body’s arrival at Ecsed uncertain. These passages extend the catalogue notice without establishing where the original challenge occurred.
    > [Dracula, Rise of the Beast · contents and part one · OverDrive ebook sample](https://samples.overdrive.com/?crid=d71d44a7-e3c6-4f86-b795-35d010282d22&.epub-sample.overdrive.com) · [FantLab, Dracula anthology, third entry at page 67](https://fantlab.ru/edition220632)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["noblesse-oblige"]` (passing `validatePlate`) PLUS `works["noblesse-oblige"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/worldbooks.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "notice"` intact.

#### `redemptions-blade` — *Redemption’s Blade*
- **Research question:** Why can the sword that killed a dragon do so little for the prince under its skull?
- **Current opening:** Celestaine returns to Bladno with Nedlam and Heno. The dragon’s skull roofs the tavern where she renews her pledge to Amkulyah. A blade that cuts through bone offers no way to mend his people’s wings.
- **Stated reading limit:** The pledge comes at Bladno. Six years measures the war after that battle. The prince later refuses the crown when Ralas offers it to him. How many of his people regain flight remains unclear.
- **`work.field` (clean):** `Kinds and names` — Tchaikovsky · chapter 1, the balcony table · human pictures give the Aethani misleading feathered wings (<https://samples.overdrive.com/?crid=71b10a08-e97e-404e-8dbf-4a305c3f28cf&.epub-sample.overdrive.com>)

#### `belts-and-bracers` — *Belts and Bracers*
- **Research question:** Why does Tchaikovsky’s first tale turn up under two titles and in second place?
- **Current opening:** Justina Robson signs the introduction. The first tale follows under Tchaikovsky’s byline with the plural Belts and Bracers. Section Two goes back twenty days to a meeting at the doctors’ shop in Cherivell.
- **Stated reading limit:** The plural follows the ebook. Sections Three and Four establish the arrival at Athaln and the visit to the Irongarden. Catt’s later question about Dorhambri refers to past business.
- **`work.field` (clean):** `Another question` — Adrian Tchaikovsky · Belts and Bracers · PT113, Catt asks Fisher about an earlier rescue (<https://books.google.com/books?id=PtoCEAAAQBAJ&pg=PT113&vq=Dorhambri>)

#### `raised-in-darkness` — *Raised in Darkness*
- **Research question:** Why does a report about crops send two inquisitors racing to Shargrin?
- **Current opening:** Harghesh goes to assess the tithe. A short message about the population survives his disappearance. Vulpern spots a warning among the figures after more than a year has passed.
- **Stated reading limit:** The opening sections of the Inferno! Warhammer 40,000 collection establish the inquiry on Shargrin. The report prompts suspicion. Its wording alone cannot convict anyone.
- **`work.field` (clean):** `Encounters and relationships` — Tchaikovsky · Raised in Darkness, investigatory stage · Harghesh’s report prompts Vulpern and Jerrin to act (<https://samples.overdrive.com/?crid=3583493b-2ab6-4b7a-b70f-56e9d2e5a752&.epub-sample.overdrive.com>)

#### `day-of-ascension` — *Day of Ascension*
- **Research question:** What cost does Triskellian spot in Tan’s promise of faster production?
- **Current opening:** Tan expects his alloy to speed production by four per cent and shorten workers’ lives by eleven per cent. He wins funding. Chapter 2 turns to Davien, whose family comes from Morod’s mines and factories.
- **Stated reading limit:** The percentages are Tan’s forecasts in chapter 1. Chapter 2 describes exposure on Morod without identifying Davien or her family as workers in this proposed process.
- **`work.field` (clean):** `Kinds and names` — Tchaikovsky · chapter 1, Tan’s petition and chapter 2, Davien’s family · the priesthood and workers face different risks (<https://samples.overdrive.com/?crid=d20012d6-2c29-4880-ac3b-23432ce7b565&.epub-sample.overdrive.com>)

#### `a-taste-of-lightning` — *A Taste of Lightning*
- **Research question:** Which sources credit Tchaikovsky’s story, and which say what Krult was offered?
- **Current opening:** The issue preview and anthology contents establish one Age of Sigmar story. Index Obscura and a French reader describe a feast offered for help reclaiming a mining town. Only the reader names Celarais and places Ort in Ghur. These claims await the story pages.
- **Stated reading limit:** The publication credits give no terms for the bargain. Neither summary confirms that Krult ate the promised feast.
- **`work.field` (clean):** `Encounters and relationships` — Schattra in Les Archives Infinies · Intrigue, opening negotiation · reader summary (<https://wiki.legiodraconis.fr/index.php?title=A_Taste_of_Lightning>)
- **WAVE 3 DEFERRED WORK (`basis: "notice"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Notice · Adrian Tchaikovsky · [Reading guide](../../docs/readings/worldbooks.md#reading-681)
    > Conquest Unbound lists A Taste of Lightning between I, Behemat and The Offering under Greenskins and Gargants. Both the OverDrive preview and the Kindle sample end before Tchaikovsky’s contribution. White Dwarf 478 confirms the byline while the reported bargain still lacks a passage from the story.
    > [Conquest Unbound · Greenskins and Gargants, contents · OverDrive ebook sample](https://samples.overdrive.com/?crid=86428c95-4432-49f1-a9f6-128759a6f346&.epub-sample.overdrive.com) · [Warhammer Community, White Dwarf preview, A Taste of Lightning](https://www.warhammer-community.com/en-gb/articles/muzpCiI4/white-dwarf-preview-enter-the-killzone-with-this-months-kill-team-special/) · [Conquest Unbound · Kindle sample through location 855](https://read.amazon.com/kp/embed?asin=B0BJFJRMZC)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["a-taste-of-lightning"]` (passing `validatePlate`) PLUS `works["a-taste-of-lightning"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/worldbooks.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "notice"` intact.

#### `the-long-and-hungry-road` — *The Long and Hungry Road*
- **Research question:** What does Bartilam hear in a signal that means food to the fleet?
- **Current opening:** The hive ships respond to the promise of nourishment. Bartilam wakes before the alarms and calls his congregation to prayer. What looks to him like vindication draws hungry creatures towards Chertes.
- **Stated reading limit:** The reprint reaches Burrows’ report on Kyvestia. Walsh sends word of his intended move. The sample gives no arrival at Edrepolis and leaves Bartilam’s ultimate fate open.
- **`work.field` (clean):** `Encounters and relationships` — Tchaikovsky · Blood of the Imperium, story two · the fleet responds to signs of life above Chertes (<https://samples.overdrive.com/?crid=2b0d0a2e-c5f4-43f0-acbe-0b26ced88f11&.epub-sample.overdrive.com>)

#### `web-of-ruin` — *Web of Ruin*
- **Research question:** Why does Vexen claim leadership just after the dead Broodmaster’s spiders escape him?
- **Current opening:** Oruthir’s spiders slip beyond Vexen’s control. Elmeash sees the dead leader’s transformed body as a sign of favour wasted. Vexen calls the loss a test and offers himself as the next Broodmaster.
- **Stated reading limit:** The opening ends before the Hollow Barbs answer Vexen. The later hunt follows Black Library’s synopsis. The prisoner’s report and the final reversal remain unverified in the primary text.
- **`work.field` (clean):** `Kinds and names` — Tchaikovsky · Web of Ruin, Oruthir’s cloak · Vexen reaches for the fleeing spiders before claiming the title of Broodmaster (<https://read.amazon.com/kp/embed?asin=B0CN7FJDWD>)

#### `written-in-stars` — *Written in Stars*
- **Research question:** Why does Acamatl reconsider the pupil he had pictured tending plants?
- **Current opening:** Acamatl distrusts ambition and gives Irixi little credit for dutiful service. Yet the exhausted Starseer needs help interpreting Sek’atta’s wishes. His least promising pupil enters a chamber where the prophecy itself is still incomplete.
- **Stated reading limit:** The Kindle opening reaches the unfinished prophecy aboard the Celestial Eye of Tepok. Acamatl has yet to settle the succession to his duties. The later encounter at the tower in Ghyran lies beyond this sample.
- **`work.field` (clean):** `Another question` — Tchaikovsky · Written in Stars, opening, the senior Starseers · an exhausted interpreter must decide which pupil can share his work (<https://read.amazon.com/kp/embed?asin=B0DM1V12CD>)

#### `on-the-shoulders-of-giants` — *On the Shoulders of Giants*
- **Research question:** How does Slobda give Rosforth a better view than he had at his gun?
- **Current opening:** A shield once blocked the gunner’s view. From his perch on Slobda’s back he can fire over both armies. The pair have even learnt how she can stoop without pitching him over the rail.
- **Stated reading limit:** The primary reading follows the opening novella through the retreat in chapter 4. The announcement and catalogue differ about Rosforth’s injury. The later shelter and the survivors’ destination remain unverified.
- **`work.field` (clean):** `Encounters and relationships` — Tchaikovsky · On the Shoulders of Giants, chapter 1 · Slobda bends her knees to steady Rosforth (<https://samples.overdrive.com/?crid=321924dc-78ab-4aa9-8725-1ee06238aaa5&.epub-sample.overdrive.com>)

#### `starseers-ruin` — *Starseer’s Ruin*
- **Research question:** How can Vael remember two different enemies while a third climbs the wall?
- **Current opening:** At the gates Vael remembers orruks and demands to know where the armies of Nagash are. Rats are scaling the wall. His hands deal with the first rat before he can direct them.
- **Stated reading limit:** The OverDrive sample opens with Vael’s shifting perceptions. His memories supply neither a dated sequence of sieges nor an identification of the temple with the wreck sought in the synopsis.
- **`work.field` (clean):** `Another question` — Tchaikovsky · part 1, chapter 1, Vael · Crosillan challenges the order to fight in the temple (<https://samples.overdrive.com/?crid=8918a30f-aa0d-4f66-92d1-1bad0e335a51&.epub-sample.overdrive.com>)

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
| `research/tchaikovsky/shared-worlds.json` | 25.5 KiB | JSON keys: id, title, summary, confidence, baseline, targets[6], sources[28], books[15], anchors[28], plates[3] |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Feast%20and%20Famine%20Adrian%20Tchaikovsky` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/shared-worlds.json`, create `.scratch/shared-worlds/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **13 atlas sheet(s)** (**0 failing**, **13 passing to protect**) + **0 flagged volume plate(s)** + **2 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `shared-worlds` | `diagram:board` | `new` | PASS | `25,742 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-ascension` | `diagram:board` | `new` | PASS | `23,753 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-belts` | `diagram:board` | `new` | PASS | `24,013 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-blade` | `diagram:board` | `new` | PASS | `24,652 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-cannon` | `diagram:board` | `new` | PASS | `28,573 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-darkness` | `diagram:board` | `new` | PASS | `28,430 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-deluge` | `diagram:board` | `new` | PASS | `35,374 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-donald` | `diagram:board` | `new` | PASS | `23,579 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-giants` | `diagram:board` | `new` | PASS | `25,176 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-road` | `diagram:board` | `new` | PASS | `32,016 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-ruin` | `diagram:board` | `new` | PASS | `31,020 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-stars` | `diagram:board` | `new` | PASS | `23,935 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shared-worlds-web` | `diagram:board` | `new` | PASS | `26,076 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/shared-worlds.js`):

- `shared-worlds` (`diagram:board`): `25,742 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-ascension` (`diagram:board`): `23,753 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-belts` (`diagram:board`): `24,013 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-blade` (`diagram:board`): `24,652 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-cannon` (`diagram:board`): `28,573 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-darkness` (`diagram:board`): `28,430 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-deluge` (`diagram:board`): `35,374 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-donald` (`diagram:board`): `23,579 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-giants` (`diagram:board`): `25,176 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-road` (`diagram:board`): `32,016 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-ruin` (`diagram:board`): `31,020 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-stars` (`diagram:board`): `23,935 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shared-worlds-web` (`diagram:board`): `26,076 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/shared-worlds.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/shared-worlds.json` **COMPLETELY REPLACES** the work's object in `data/plates/worldbooks.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `noblesse-oblige` — *Noblesse Oblige* (`basis: "notice"`)
- **Current plate state:** 8 events, 4 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/shared-worlds.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["noblesse-oblige"]` + `works["noblesse-oblige"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/worldbooks.md` prose in `.scratch/report.md`). Otherwise keep `basis: "notice"` untouched and log every checked source/URL in `.scratch/report.md`.

#### Wave-3 Deferred Work: `a-taste-of-lightning` — *A Taste of Lightning* (`basis: "notice"`)
- **Current plate state:** 8 events, 4 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/shared-worlds.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["a-taste-of-lightning"]` + `works["a-taste-of-lightning"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/worldbooks.md` prose in `.scratch/report.md`). Otherwise keep `basis: "notice"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/shared-worlds patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/worldbooks.json`, `data/plates/worldbooks.json`, `docs/readings/worldbooks.md`, and every existing file in `data/shared-worlds/`, `data/shared-worlds-ascension/`, `data/shared-worlds-belts/`, `data/shared-worlds-blade/`, `data/shared-worlds-cannon/`, `data/shared-worlds-darkness/`, `data/shared-worlds-deluge/`, `data/shared-worlds-donald/`, `data/shared-worlds-giants/`, `data/shared-worlds-road/`, `data/shared-worlds-ruin/`, `data/shared-worlds-stars/`, `data/shared-worlds-web/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/shared-worlds/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/shared-worlds.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/shared-worlds.js
   git diff --stat
   /usr/bin/node tools/generators/shared-worlds.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/shared-worlds.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/shared-worlds.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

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
}' shared-worlds shared-worlds-ascension shared-worlds-belts shared-worlds-blade shared-worlds-cannon shared-worlds-darkness shared-worlds-deluge shared-worlds-donald shared-worlds-giants shared-worlds-road shared-worlds-ruin shared-worlds-stars shared-worlds-web

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/shared-worlds/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-ascension/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-belts/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-blade/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-cannon/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-darkness/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-deluge/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-donald/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-giants/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-road/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-ruin/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-stars/map.json
/usr/bin/node tools/check.js --spec data/shared-worlds-web/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/shared-worlds/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-ascension/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-belts/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-blade/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-cannon/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-darkness/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-deluge/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-donald/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-giants/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-road/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-ruin/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-stars/map.json --json
/usr/bin/node tools/review.js --spec data/shared-worlds-web/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/shared-worlds.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/shared-worlds.js && git diff --stat

# 8. Validate patches/shared-worlds.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/shared-worlds.json","utf8"));
if(p.group!=="shared-worlds")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/shared-worlds.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/worldbooks.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sibling passing sheet `shared-worlds`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-ascension`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-belts`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-blade`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-cannon`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-darkness`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-deluge`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-donald`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-giants`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-road`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-ruin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-stars`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shared-worlds-web`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `noblesse-oblige` (`basis: "notice"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Wave-3 work `a-taste-of-lightning` (`basis: "notice"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/shared-worlds.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/shared-worlds/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/shared-worlds.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/shared-worlds.json` (NEVER `tools/kit/write.js` or shared register files).
