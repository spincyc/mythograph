# Plan 141: The Broken Empire (`broken-empire`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `141 / 146` |
| **Source Group** | `broken-empire` (The Broken Empire) |
| **Priority Tier** | **Wave-3 Deferred Only** (lowest depthScore: `n/a`) |
| **Subject / Category** | `series` / Fantasy |
| **Open Waves** | `3` |
| **Works in Group** | **12** (4 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **11 total** (**0 failing** to expand/remediate; **11 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **4 Wave-3** reading-access targets (`data/plates/series.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/broken-empire.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/broken-empire.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/series.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/broken-empire.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/broken-empire/` | PASS (protect) | `book-01.json` (16.7 KiB), `book-02.json` (14.2 KiB), `book-03.json` (14.3 KiB), `geography.json` (181.5 KiB), `land.json` (6.2 KiB), `map.json` (3.5 KiB), `passages.json` (8.0 KiB), `places.json` (13.9 KiB) | `264,473 B` |
| `data/broken-empire-caravan/` | PASS (protect) | `book-01.json` (27.1 KiB), `geography.json` (162.0 KiB), `land.json` (4.3 KiB), `map.json` (2.4 KiB), `passages.json` (5.2 KiB), `places.json` (9.6 KiB) | `215,617 B` |
| `data/broken-empire-garden/` | PASS (protect) | `book-01.json` (24.0 KiB), `geography.json` (97.9 KiB), `land.json` (3.3 KiB), `map.json` (2.2 KiB), `passages.json` (5.1 KiB), `places.json` (8.5 KiB) | `144,367 B` |
| `data/broken-empire-garden-kin/` | PASS (protect) | `book-01.json` (24.7 KiB), `geography.json` (17.2 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `43,256 B` |
| `data/broken-empire-garden-timeline/` | PASS (protect) | `book-01.json` (35.3 KiB), `geography.json` (26.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `63,381 B` |
| `data/broken-empire-kin/` | PASS (protect) | `book-01.json` (8.0 KiB), `book-02.json` (12.8 KiB), `book-03.json` (11.7 KiB), `geography.json` (22.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `56,937 B` |
| `data/broken-empire-stories/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (22.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,826 B` |
| `data/broken-empire-timeline/` | PASS (protect) | `book-01.json` (9.6 KiB), `book-02.json` (12.8 KiB), `book-03.json` (11.3 KiB), `geography.json` (51.2 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `87,346 B` |
| `data/broken-empire-vault/` | PASS (protect) | `book-01.json` (18.7 KiB), `geography.json` (212.9 KiB), `map.json` (1.7 KiB), `passages.json` (3.5 KiB), `places.json` (6.7 KiB) | `249,263 B` |
| `data/broken-empire-voices/` | PASS (protect) | `book-01.json` (0.5 KiB), `book-02.json` (0.4 KiB), `book-03.json` (0.3 KiB), `geography.json` (22.8 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,014 B` |
| `data/broken-empire-solomon/` | PASS (protect) | `book-01.json` (0.5 KiB), `geography.json` (23.5 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,911 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/broken-empire.js` — run `/usr/bin/node tools/generators/broken-empire.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/broken-empire.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/broken-empire.json` (write `{"group":"broken-empire"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/series.json`, `data/works/series.json`, `docs/readings/series.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/broken-empire.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`broken-empire`** (`land`): preserve sheet ID `broken-empire`, book title(s) [“Prince of Thorns”, “King of Thorns”, “Emperor of Thorns”], and every valid existing ID (104 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-caravan`** (`land`): preserve sheet ID `broken-empire-caravan`, book title(s) [“The Wheel of Osheim”], and every valid existing ID (69 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-garden`** (`land`): preserve sheet ID `broken-empire-garden`, book title(s) [“Prince of Fools”], and every valid existing ID (65 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-garden-kin`** (`genealogy`): preserve sheet ID `broken-empire-garden-kin`, book title(s) [“Prince of Fools”], and every valid existing ID (20 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-garden-timeline`** (`timeline:warp`): preserve sheet ID `broken-empire-garden-timeline`, book title(s) [“Prince of Fools”], and every valid existing ID (43 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-kin`** (`genealogy`): preserve sheet ID `broken-empire-kin`, book title(s) [“Prince of Thorns”, “King of Thorns”, “Emperor of Thorns”], and every valid existing ID (26 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-stories`** (`diagram:board`): preserve sheet ID `broken-empire-stories`, book title(s) [“Road Brothers”], and every valid existing ID (14 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-timeline`** (`timeline:chronicle`): preserve sheet ID `broken-empire-timeline`, book title(s) [“Prince of Thorns”, “King of Thorns”, “Emperor of Thorns”], and every valid existing ID (80 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-vault`** (`elevation`): preserve sheet ID `broken-empire-vault`, book title(s) [“The Liar’s Key”], and every valid existing ID (47 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-voices`** (`diagram:board`): preserve sheet ID `broken-empire-voices`, book title(s) [“Prince of Thorns”, “King of Thorns”, “Emperor of Thorns”], and every valid existing ID (37 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`broken-empire-solomon`** (`diagram:board`): preserve sheet ID `broken-empire-solomon`, book title(s) [“Solomon”], and every valid existing ID (18 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **12 work(s)** in subject `series`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `prince-of-thorns` | Prince of Thorns | Mark Lawrence | The Broken Empire · Book 1 · Chapter 3 | `direct` | `broken-empire` / Prince of Thorns | 28 / 28 | clean |
| 2 | `king-of-thorns` | King of Thorns | Mark Lawrence | The Broken Empire · Book 2 · Journal, wedding vigil and author’s sequel recap | `direct` | `broken-empire` / King of Thorns | 29 / 29 | clean |
| 3 | `emperor-of-thorns` | Emperor of Thorns | Mark Lawrence | The Broken Empire · Book 3 · Chapter 1 | `direct` | `broken-empire` / Emperor of Thorns | 27 / 27 | clean |
| 4 | `road-brothers` | Road Brothers | Mark Lawrence | The Broken Empire · 2015 collection and expanded 2017 edition | `direct` | `broken-empire-stories` / Road Brothers | 14 / 14 | clean |
| 5 | `prince-of-fools` | Prince of Fools | Mark Lawrence | The Red Queen’s War · Book 1 · HarperVoyager ebook sample | `direct` | `broken-empire-garden` / Prince of Fools | 18 / 18 | clean |
| 6 | `the-liars-key` | The Liar’s Key | Mark Lawrence | The Red Queen’s War · Book 2 · Ace prologue | `direct` | `broken-empire-vault` / The Liar’s Key | 17 / 17 | clean |
| 7 | `the-wheel-of-osheim` | The Wheel of Osheim | Mark Lawrence | The Red Queen’s War · Book 3 · Ace opening excerpt | `direct` | `broken-empire-caravan` / The Wheel of Osheim | 26 / 26 | clean |
| 8 | `solomon-jorg` | Solomon | Mark Lawrence | The Broken Empire · Unbound II · Lawrence’s first-page excerpt, 18 October 2022 | `direct` | `broken-empire-solomon` / Solomon | 14 / 14 | clean |
| 9 | `morality-tale` | Morality Tale | Mark Lawrence | The Broken Empire · Fragment also titled The Donkey | `register` | study / plate | 5 / 5 | clean |
| 10 | `unholy-ghost` | Unholy Ghost | Mark Lawrence | Grimdark Magazine · Issue 40, October 2024 | `notice` | study / plate | 3 / 3 | clean |
| 11 | `the-bigger-bastard` | The Bigger Bastard | Mark Lawrence | The Broken Empire · Reported Emperor of Thorns supplements | `register` | study / plate | 5 / 5 | clean |
| 12 | `we-could-be-heroes` | We Could Be Heroes · attribution check | Mark Lawrence | Unbroken · Planned anthology contribution · Attribution under review | `register` | study / plate | 5 / 5 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `prince-of-thorns` — *Prince of Thorns*
- **Research question:** Who recognizes whom first at the gibbet, and when can the brothers hear a royal name?
- **Current opening:** Chapter 3 makes recognition mutual. Gomst mocks Jorg’s reading of Plutarch. His accent gives him away to Jorg, who credits Makin with recognizing him too. Gomst falters over the title when Jorg brushes back his hair. Jorg supplies the full name.
- **Stated reading limit:** Rike’s surprise gives no reliable measure of what he or the others knew before Jorg spoke.
- **`work.field` (clean):** `Kinds and names` — Mark Lawrence in Black Gate · chapters 4–5, carriage ambush and Healing Hall · novel excerpt (<https://www.blackgate.com/2011/10/22/an-excerpt-from-prince-of-thorns/>)

#### `king-of-thorns` — *King of Thorns*
- **Research question:** How can Katherine read what she has forgotten while Jorg holds a memory he cannot reach?
- **Current opening:** In the excerpt Katherine learns of Hanna’s death from yesterday’s entry. Jorg reads fire-damaged pages after the siege. Lawrence’s sequel recap identifies the memory Luntar stored and leaves Katherine’s fate open.
- **Stated reading limit:** In chapter 23 Katherine points out Hanna’s grave. The date of burial is uncertain. Katherine reappears at the Gilden Gate in Emperor of Thorns, chapters 47–48.
- **`work.field` (clean):** `Habitats and boundaries` — Ace publisher excerpt · chapter 1, wedding day vigil and first light (<https://prhcomics.com/book/?isbn=9780425256237>)

#### `emperor-of-thorns` — *Emperor of Thorns*
- **Research question:** Can seven troops tell us how many votes Jorg commands?
- **Current opening:** Miana assigns one troop to Lord Kennick. Jorg still speaks to Coddin of seven votes as his own. In the courtyard Makin, Lord Kennick, names Osser Gant to advise him on what his vote might be worth.
- **Stated reading limit:** The 350 guards measure the escort. Makin offers no pledge in the courtyard. Kennick declares for Jorg in chapter 52, but Jorg questions Taproot’s count.
- **`work.field` (clean):** `Kinds and names` — Everand · Emperor of Thorns preview, prologue above the Finger and chapter one in the courtyard (<https://www.everand.com/book/769201731/Emperor-of-Thorns>)

#### `road-brothers` — *Road Brothers*
- **Research question:** Where did the four new stories enter Road Brothers, and who witnesses the action?
- **Current opening:** Lawrence confirms No Other Troy as the tenth story. Readers describe the siege. The omnibus wording remains unchecked. In The Nature of the Beast, readers identify a witch as the observer of Rike’s raid.
- **Stated reading limit:** The reported siege in No Other Troy comes from a reader. The earlier omnibus wording remains unchecked.
- **`work.field` (clean):** `Another question` — Mark Lawrence · First Lines! · Road Brothers openings 4 and 5, author excerpts (<https://www.marklawrence.buzz/2022/02/first-lines.html>)

#### `prince-of-fools` — *Prince of Fools*
- **Research question:** How does Jalan run for his life twice and earn a hero’s reputation once?
- **Current opening:** The guide places Prince of Fools first in The Red Queen’s War. In the chapter one sample, hearing a hound during his garden escape prompts Jalan to recall blundering into battle two years earlier.
- **Stated reading limit:** The mounted pursuit belongs to the memory. Jalan supplies both his motive and the account of his reputation.
- **`work.field` (clean):** `Encounters and relationships` — HarperVoyager ebook sample on LitRes · chapter 1, DeVeer garden and Kings Way (<https://litres.com/book/mark-lawrence/prince-of-fools-63005360/read/>)

#### `the-liars-key` — *The Liar’s Key*
- **Research question:** Which door does Loki actually open, and what falls through it to challenge Kelem’s account of the world?
- **Current opening:** The guide places this second Red Queen’s War novel alongside Jorg’s trilogy without dating a crossover. The publisher’s prologue shows Loki opening a ceiling hatch after Kelem declares the surface poisoned.
- **Stated reading limit:** The hatch reveals a small patch of living soil. It cannot settle conditions across the surface. Snorri finds a different threshold in the salt mine in chapter 36.
- **`work.field` (clean):** `Encounters and relationships` — Penguin Random House · Ace prologue excerpt and publisher synopsis (<https://penguinrandomhousehighereducation.com/book/?isbn=9781101630945>)

#### `the-wheel-of-osheim` — *The Wheel of Osheim*
- **Research question:** Why does Malik lead the caravan east when Hamada lies south?
- **Current opening:** The guide places this finale third in The Red Queen’s War. In the publisher’s opening excerpt, Malik relays Tahnoon’s advice about a river of time. Jalan notices early dusk but cannot confirm the crossing.
- **Stated reading limit:** The proposed oasis is abandoned. Jalan enters Hamada in chapter 4 and travels north with salt merchants in chapter 5. Early dusk cannot prove that Malik crossed the river of time.
- **`work.field` (clean):** `Encounters and relationships` — Penguin Random House Comics Retail · Ace excerpt, chapter one, caravan and night camp (<https://prhcomics.com/book/?isbn=9780425268834>)

#### `solomon-jorg` — *Solomon*
- **Research question:** How does one word in Makin’s warning make Jorg’s example about a baby personal?
- **Current opening:** Jorg can usually ignore a moral dilemma. He spends most of the opening page discussing heroes, mountains and the meaning of a postage stamp. Then Lord Makin reports a threat against a child said to be Jorg’s.
- **Stated reading limit:** Makin relays what others say. The page ends before Jorg answers, with neither paternity nor the threatened violence established.
- **`work.field` (clean):** `Another question` — Mark Lawrence · Solomon, first page, paragraphs 4–6 · Jorg infers a stamp’s size from a phrase about his kingdom (<https://www.marklawrence.buzz/2022/10/critiquing-my-own-first-pages-solomon.html>)

#### `morality-tale` — *Morality Tale*
- **Research question:** Why might a reader searching for Morality Tale find The Donkey instead?
- **Current opening:** Lawrence identifies The Donkey as the Broken Binding title of a fragment he salvaged from an abandoned Jorg story. His catalogue link points to Prince of Thorns, while the unofficial index names King of Thorns.
- **Stated reading limit:** A contents page would settle the host volume. The opening gives Radick a sound around a corner without identifying an animal.
- **`work.field` (clean):** `Another question` — Mark Lawrence · First Lines! · Morality Tale opening sentence (<https://www.marklawrence.buzz/2022/02/first-lines.html>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Mark Lawrence · [Reading guide](../../docs/readings/series.md#reading-690)
    > In First Lines! the single sentence under Morality Tale lets Radick rule out a rug being beaten before he turns a corner. The cause of the sound remains hidden. Lawrence gives The Donkey as the special edition title. His catalogue link and the reader index point to different volumes, and the rest of the fragment remains unchecked.
    > [Mark Lawrence · First Lines! · Short Stories, Morality Tale](https://www.marklawrence.buzz/2022/02/first-lines.html) · [Mark Lawrence · Patreon catalogue, Morality Tale · alternate title and origin](https://www.patreon.com/marklawrenceauthor/posts/patreon-books-174561235) · [That Thorn Guy · Short stories of Jorg Ancrath · special editions](https://thatthornguy.com/short-stories-2/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["morality-tale"]` (passing `validatePlate`) PLUS `works["morality-tale"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/series.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

#### `unholy-ghost` — *Unholy Ghost*
- **Research question:** Where can a reader find Unholy Ghost after finishing Road Brothers?
- **Current opening:** Grimdark Magazine credits Mark Lawrence in issue 40. His December 2024 note tentatively names four Broken Empire stories outside Road Brothers. Both checked editions omit this one.
- **Stated reading limit:** The magazine credit establishes a place to read the story. The emperor’s simulated voice and transfer into a machine come from Silverwolf’s review.
- **`work.field` (clean):** `Another question` — Tangent Online · Victoria Silverwolf’s review of Grimdark 40 · Unholy Ghost transfer scene (<https://tangentonline.com/e-market-quarterly/grimdark-40-october-2024/>)
- **WAVE 3 DEFERRED WORK (`basis: "notice"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Notice · Mark Lawrence · [Reading guide](../../docs/readings/series.md#reading-691)
    > The contents of Grimdark Magazine 40 place Lawrence’s story between Lock and Key and Project Starship. The Kindle sample ends during Angela Slatter’s Little Mermaid, In Passing. The account of an emperor’s simulation entering a machine to protect an heir comes from Victoria Silverwolf’s review. The narrator’s own version remains unchecked.
    > [Grimdark Magazine 40 · Kindle sample, contents and locations 356–387](https://read.amazon.com/kp/embed?asin=B0DJBSZ8NC) · [Adrian Collins · Grimdark Magazine issue 40 · The line-up, fiction item 3](https://www.grimdarkmagazine.com/celebrate-ten-years-of-grimdark-magazine-with-issue-40/) · [Victoria Silverwolf · Tangent Online review of Grimdark 40 · Unholy Ghost](https://tangentonline.com/e-market-quarterly/grimdark-40-october-2024/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["unholy-ghost"]` (passing `validatePlate`) PLUS `works["unholy-ghost"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/series.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "notice"` intact.

#### `the-bigger-bastard` — *The Bigger Bastard*
- **Research question:** Which copy of Emperor of Thorns should a reader check for The Bigger Bastard?
- **Current opening:** Lawrence tentatively counts the story among four omissions from Road Brothers. That Thorn Guy files it under Jorg and names The Broken Binding’s special edition. The heading alone cannot identify the narrator.
- **Stated reading limit:** The catalogue leads give no verified page number. Filing the story under Jorg cannot identify its narrator.
- **`work.field` (clean):** `Another question` — FantLab · Emperor of Thorns, Grim Oak Press 2023 · catalogue contents item 2 (<https://fantlab.ru/edition396667>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Mark Lawrence · [Reading guide](../../docs/readings/series.md#reading-692)
    > FantLab lists The Bigger Bastard after the novel in Grim Oak’s 2023 Emperor of Thorns. The press describes the limited edition and its five illustrations without naming the supplement or printing a passage from it. The reader index points to The Broken Binding as well. The narrator and opening page remain unverified.
    > [FantLab · Emperor of Thorns, Grim Oak Press · contents item 2](https://fantlab.ru/edition396667) · [Grim Oak Press · Emperor of Thorns Limited Edition · book description and binding details](https://grimoakpress.com/products/emperor-of-thorns-limited-edition) · [That Thorn Guy · Short stories of Jorg Ancrath · special editions](https://thatthornguy.com/short-stories-2/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["the-bigger-bastard"]` (passing `validatePlate`) PLUS `works["the-bigger-bastard"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/series.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

#### `we-could-be-heroes` — *We Could Be Heroes · attribution check*
- **Research question:** Which listing names both a character and the story?
- **Current opening:** That Thorn Guy lists We Could Be Heroes under Jorg. Michael J. Sullivan names Lawrence in the Unbroken line-up. Lawrence later mentions a Snorri story for the anthology without giving a title. FantLab pairs the title with the author.
- **Stated reading limit:** These advance records cannot establish that the Snorri story is We Could Be Heroes. The index places the title under Jorg. A final byline, a contents page and the story itself could settle what appeared.
- **`work.field` (clean):** `Another question` — Mark Lawrence · September 2026 · The unfinished trilogy (<https://www.marklawrence.buzz/2026/09/the-unfinished-trilogy.html>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Mark Lawrence · [Reading guide](../../docs/readings/series.md#reading-693)
    > The short-story index lists We Could Be Heroes under Jorg. Michael J. Sullivan lists Lawrence as a contributor to Unbroken. Lawrence mentions a Snorri story in his September 2026 interview with Doug Hulick without naming the story. The advance listings leave the protagonist uncertain. Check the published contents and text.
    > [That Thorn Guy · Story index](https://thatthornguy.com/short-stories-2/) · [Michael J. Sullivan · Unbroken update](https://riyria.blogspot.com/2026/01/unbroken-update.html) · [Mark Lawrence · The unfinished trilogy · 16 September 2026, paragraph on Peter Orullian](https://www.marklawrence.buzz/2026/09/the-unfinished-trilogy.html) · [FantLab · Unbroken · planned contents item 3](https://fantlab.ru/edition500206)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["we-could-be-heroes"]` (passing `validatePlate`) PLUS `works["we-could-be-heroes"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/series.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **9 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/broken-empire/emperor-of-thorns.json` | 11.9 KiB | JSON keys: id, title, baseline, summary, confidence, targets[1], sources{7}, anchors[15], model{15}, selfCheck |
| `research/broken-empire/emperor-of-thorns.md` | 7.4 KiB | Emperor of Thorns • Two Ancraths and a vote · Entry points · Later spoilers for this volume · Proposed analytical plate · Limits and related reading |
| `research/broken-empire/king-of-thorns.json` | 11.9 KiB | JSON keys: id, title, baseline, summary, confidence, targets[1], sources{6}, anchors[16], model{11}, selfCheck |
| `research/broken-empire/king-of-thorns.md` | 7.2 KiB | King of Thorns • The reader in the ruins · Entry points · Later spoilers for this volume · Proposed analytical plate · Limits and related reading |
| `research/broken-empire/prince-of-thorns.json` | 13.8 KiB | JSON keys: id, title, baseline, summary, confidence, targets[1], sources{9}, anchors[18], model{6}, selfCheck |
| `research/broken-empire/prince-of-thorns.md` | 7.9 KiB | Prince of Thorns • Who knows the prince? · Entry points · Later spoilers for this volume · Proposed analytical plate · Limits and related reading |
| `research/broken-empire/series-guide.json` | 19.6 KiB | JSON keys: id, title, baseline, summary, confidence, targets[5], sources{23}, anchors[14], model{11}, selfCheck |
| `research/broken-empire/series-guide.md` | 10.7 KiB | The Broken Empire • A reader’s atlas to Jorg Ancrath · Entry points · Road Brothers by edition · Later spoilers for all three novels · Proposed analytical plate · Limits and related reading |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Prince%20of%20Thorns%20Mark%20Lawrence` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/broken-empire.json`, create `.scratch/broken-empire/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~20 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **11 atlas sheet(s)** (**0 failing**, **11 passing to protect**) + **0 flagged volume plate(s)** + **4 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `broken-empire` | `land` | `new` | PASS | `264,473 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-caravan` | `land` | `new` | PASS | `215,617 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-garden` | `land` (survey) | `new` | PASS | `144,367 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-garden-kin` | `genealogy` | `new` | PASS | `43,256 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-garden-timeline` | `timeline:warp` | `new` | PASS | `63,381 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-kin` | `genealogy` | `new` | PASS | `56,937 B` | `40,861 B` | `55,608 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-stories` | `diagram:board` | `new` | PASS | `23,826 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-timeline` | `timeline:chronicle` | `new` | PASS | `87,346 B` | `53,907 B` | `68,539 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-vault` | `elevation` | `new` | PASS | `249,263 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-voices` | `diagram:board` | `new` | PASS | `25,014 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `broken-empire-solomon` | `diagram:board` | `new` | PASS | `24,911 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/broken-empire.js`):

- `broken-empire` (`land`): `264,473 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-caravan` (`land`): `215,617 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-garden` (`land`): `144,367 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-garden-kin` (`genealogy`): `43,256 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-garden-timeline` (`timeline:warp`): `63,381 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-kin` (`genealogy`): `56,937 B` >= p25 `40,861 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-stories` (`diagram:board`): `23,826 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-timeline` (`timeline:chronicle`): `87,346 B` >= p25 `53,907 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-vault` (`elevation`): `249,263 B` >= p25 `203,295 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-voices` (`diagram:board`): `25,014 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `broken-empire-solomon` (`diagram:board`): `24,911 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/broken-empire.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/broken-empire.json` **COMPLETELY REPLACES** the work's object in `data/plates/series.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `morality-tale` — *Morality Tale* (`basis: "register"`)
- **Current plate state:** 5 events, 3 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/broken-empire.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["morality-tale"]` + `works["morality-tale"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/series.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

#### Wave-3 Deferred Work: `unholy-ghost` — *Unholy Ghost* (`basis: "notice"`)
- **Current plate state:** 3 events, 3 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/broken-empire.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["unholy-ghost"]` + `works["unholy-ghost"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/series.md` prose in `.scratch/report.md`). Otherwise keep `basis: "notice"` untouched and log every checked source/URL in `.scratch/report.md`.

#### Wave-3 Deferred Work: `the-bigger-bastard` — *The Bigger Bastard* (`basis: "register"`)
- **Current plate state:** 5 events, 5 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/broken-empire.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["the-bigger-bastard"]` + `works["the-bigger-bastard"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/series.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

#### Wave-3 Deferred Work: `we-could-be-heroes` — *We Could Be Heroes · attribution check* (`basis: "register"`)
- **Current plate state:** 5 events, 4 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/broken-empire.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["we-could-be-heroes"]` + `works["we-could-be-heroes"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/series.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/broken-empire patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/series.json`, `data/plates/series.json`, `docs/readings/series.md`, and every existing file in `data/broken-empire/`, `data/broken-empire-caravan/`, `data/broken-empire-garden/`, `data/broken-empire-garden-kin/`, `data/broken-empire-garden-timeline/`, `data/broken-empire-kin/`, `data/broken-empire-stories/`, `data/broken-empire-timeline/`, `data/broken-empire-vault/`, `data/broken-empire-voices/`, `data/broken-empire-solomon/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/broken-empire/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/broken-empire.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/broken-empire.js
   git diff --stat
   /usr/bin/node tools/generators/broken-empire.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/broken-empire.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/broken-empire.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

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
}' broken-empire broken-empire-caravan broken-empire-garden broken-empire-garden-kin broken-empire-garden-timeline broken-empire-kin broken-empire-stories broken-empire-timeline broken-empire-vault broken-empire-voices broken-empire-solomon

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/broken-empire/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-caravan/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-garden/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-garden-kin/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-garden-timeline/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-kin/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-stories/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-timeline/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-vault/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-voices/map.json
/usr/bin/node tools/check.js --spec data/broken-empire-solomon/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/broken-empire/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-caravan/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-garden/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-garden-kin/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-garden-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-kin/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-stories/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-vault/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-voices/map.json --json
/usr/bin/node tools/review.js --spec data/broken-empire-solomon/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/broken-empire.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/broken-empire.js && git diff --stat

# 8. Validate patches/broken-empire.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/broken-empire.json","utf8"));
if(p.group!=="broken-empire")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/broken-empire.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/series.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sibling passing sheet `broken-empire`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-caravan`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-garden`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-garden-kin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-garden-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-kin`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-stories`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-timeline`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-vault`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-voices`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `broken-empire-solomon`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `morality-tale` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Wave-3 work `unholy-ghost` (`basis: "notice"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Wave-3 work `the-bigger-bastard` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Wave-3 work `we-could-be-heroes` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/broken-empire.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/broken-empire/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/broken-empire.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/broken-empire.json` (NEVER `tools/kit/write.js` or shared register files).
