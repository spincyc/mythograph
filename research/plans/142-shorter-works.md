# Plan 142: Stephenson’s short fiction, essays and public writing (`shorter-works`)

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `142 / 146` |
| **Source Group** | `shorter-works` (Stephenson’s short fiction, essays and public writing) |
| **Priority Tier** | **Wave-3 Deferred Only** (lowest depthScore: `n/a`) |
| **Subject / Category** | `shorter` / Science fiction |
| **Open Waves** | `3` |
| **Works in Group** | **17** (3 deferred Wave 3; 0 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **15 total** (**0 failing** to expand/remediate; **15 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **0 flagged** (blocked URLs) + **3 Wave-3** reading-access targets (`data/plates/shorter.json`) |
| **Blocked Citations to Eradicate** | **0 file occurrence(s)** across 0 unique sheet URL(s), 0 flagged plate(s), and 0 `work.field` entry/entries |
| **Group Generator** | `tools/generators/shorter-works.js` (**MUST edit generator & regenerate byte-for-byte**) |
| **Focused Test(s)** | `tests/shorter-works.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/shorter.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/shorter-works.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/shorter-works/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (24.4 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `25,935 B` |
| `data/shorter-works-beans/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (26.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,337 B` |
| `data/shorter-works-cable/` | PASS (protect) | `book-01.json` (34.1 KiB), `geography.json` (5.6 KiB), `land.json` (30.8 KiB), `map.json` (1.3 KiB), `passages.json` (5.9 KiB), `places.json` (3.8 KiB) | `83,516 B` |
| `data/shorter-works-crossroads/` | PASS (protect) | `book-01.json` (0.9 KiB), `geography.json` (28.3 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `30,295 B` |
| `data/shorter-works-gardens/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (22.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,780 B` |
| `data/shorter-works-jipi/` | PASS (protect) | `book-01.json` (1.1 KiB), `geography.json` (28.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `30,712 B` |
| `data/shorter-works-lounge/` | PASS (protect) | `book-01.json` (0.7 KiB), `geography.json` (24.9 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `26,603 B` |
| `data/shorter-works-mail/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (24.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `26,039 B` |
| `data/shorter-works-search/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (21.6 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `23,272 B` |
| `data/shorter-works-slashdot/` | PASS (protect) | `book-01.json` (1.0 KiB), `geography.json` (21.5 KiB), `map.json` (0.4 KiB), `places.json` (0.0 KiB) | `23,360 B` |
| `data/shorter-works-smile/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (23.1 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,779 B` |
| `data/shorter-works-tower/` | PASS (protect) | `book-01.json` (0.6 KiB), `geography.json` (27.2 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,820 B` |
| `data/shorter-works-watch/` | PASS (protect) | `book-01.json` (0.8 KiB), `geography.json` (26.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `28,492 B` |
| `data/shorter-works-graphomane/` | PASS (protect) | `book-01.json` (0.5 KiB), `geography.json` (23.3 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,700 B` |
| `data/shorter-works-remarks/` | PASS (protect) | `book-01.json` (0.5 KiB), `geography.json` (22.7 KiB), `map.json` (0.3 KiB), `places.json` (0.0 KiB) | `24,115 B` |

- **Group Generator (EDIT THIS, NOT raw JSON alone):** `tools/generators/shorter-works.js` — run `/usr/bin/node tools/generators/shorter-works.js` after every edit and verify byte-for-byte reproducibility (second run produces zero `git diff`).
- **Group Focused Test(s):** `tests/shorter-works.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/shorter-works.json` (write `{"group":"shorter-works"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/shorter.json`, `data/works/shorter.json`, `docs/readings/shorter.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/shorter-works.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`shorter-works`** (`diagram:board`): preserve sheet ID `shorter-works`, book title(s) [“Spew”], and every valid existing ID (15 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-beans`** (`diagram:board`): preserve sheet ID `shorter-works-beans`, book title(s) [“The Great Simoleon Caper”], and every valid existing ID (14 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-cable`** (`land`): preserve sheet ID `shorter-works-cable`, book title(s) [“Mother Earth Mother Board”], and every valid existing ID (29 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-crossroads`** (`diagram:board`): preserve sheet ID `shorter-works-crossroads`, book title(s) [“In the Beginning… Was the Command Line”], and every valid existing ID (11 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-gardens`** (`diagram:board`): preserve sheet ID `shorter-works-gardens`, book title(s) [“Mother Earth Mother Board”], and every valid existing ID (17 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-jipi`** (`diagram:board`): preserve sheet ID `shorter-works-jipi`, book title(s) [“Jipi and the Paranoid Chip”], and every valid existing ID (14 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-lounge`** (`diagram:board`): preserve sheet ID `shorter-works-lounge`, book title(s) [“In the Kingdom of Mao Bell”], and every valid existing ID (12 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-mail`** (`diagram:board`): preserve sheet ID `shorter-works-mail`, book title(s) [“Why I Am a Bad Correspondent”], and every valid existing ID (12 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-search`** (`diagram:board`): preserve sheet ID `shorter-works-search`, book title(s) [“Innovation Starvation”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-slashdot`** (`diagram:board`): preserve sheet ID `shorter-works-slashdot`, book title(s) [“Neal Stephenson Responds With Wit and Humor”], and every valid existing ID (23 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-smile`** (`diagram:board`): preserve sheet ID `shorter-works-smile`, book title(s) [“Smiley’s People”], and every valid existing ID (15 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-tower`** (`diagram:board`): preserve sheet ID `shorter-works-tower`, book title(s) [“Atmosphæra Incognita”], and every valid existing ID (10 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-watch`** (`diagram:board`): preserve sheet ID `shorter-works-watch`, book title(s) [“Global Neighborhood Watch”], and every valid existing ID (14 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-graphomane`** (`diagram:board`): preserve sheet ID `shorter-works-graphomane`, book title(s) [“Graphomane”], and every valid existing ID (20 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`shorter-works-remarks`** (`diagram:board`): preserve sheet ID `shorter-works-remarks`, book title(s) [“Some Remarks”], and every valid existing ID (16 interactive board mark IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **17 work(s)** in subject `shorter`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `spew` | Spew | Neal Stephenson | Wired · 1 October 1994 | `direct` | `shorter-works` / Spew | 9 / 9 | clean |
| 2 | `great-simoleon-caper` | The Great Simoleon Caper | Neal Stephenson | Time · 1 March 1995 | `direct` | `shorter-works-beans` / The Great Simoleon Caper | 11 / 11 | clean |
| 3 | `tribes-of-the-pacific-coast` | Excerpt from the Third and Last Volume of ‘Tribes of the Pacific Coast’ | Neal Stephenson | Full Spectrum 5 · Bantam · 1995 · Reprinted in Steampunk | `notice` | study / plate | 4 / 4 | clean |
| 4 | `jipi-and-the-paranoid-chip` | Jipi and the Paranoid Chip | Neal Stephenson | Transcribed excerpt · Heading credits Forbes, 7 July 1997 | `direct` | `shorter-works-jipi` / Jipi and the Paranoid Chip | 7 / 7 | clean |
| 5 | `crunch` | Crunch | Neal Stephenson | Disco 2000 · Edited by Sarah Champion · Sceptre, London · 1998 | `register` | study / plate | 4 / 4 | clean |
| 6 | `atmosphaera-incognita` | Atmosphæra Incognita | Neal Stephenson | Starship Century · 2013 · Hieroglyph excerpt · 2014 · Subterranean Press · 2019 | `direct` | `shorter-works-tower` / Atmosphæra Incognita | 9 / 9 | clean |
| 7 | `under-constable-proudfoot` | Under-Constable Proudfoot | Neal Stephenson | Some Remarks · 2012 · Fiction fragment | `register` | study / plate | 4 / 4 | clean |
| 8 | `smileys-people` | Smiley’s People | Neal Stephenson | The New Republic · 13 September 1993 | `direct` | `shorter-works-smile` / Smiley’s People | 7 / 7 | clean |
| 9 | `in-the-kingdom-of-mao-bell` | In the Kingdom of Mao Bell | Neal Stephenson | Wired · 1 February 1994 · Reporting trip in September 1993 | `direct` | `shorter-works-lounge` / In the Kingdom of Mao Bell | 8 / 8 | clean |
| 10 | `global-neighborhood-watch` | Global Neighborhood Watch | Neal Stephenson | Wired · 27 November 1996 | `direct` | `shorter-works-watch` / Global Neighborhood Watch | 9 / 9 | clean |
| 11 | `mother-earth-mother-board` | Mother Earth Mother Board | Neal Stephenson | Wired · 1 December 1996 · Reprinted in Some Remarks | `direct` | `shorter-works-gardens` / Mother Earth Mother Board | 20 / 20 | clean |
| 12 | `in-the-beginning-was-the-command-line` | In the Beginning… Was the Command Line | Neal Stephenson | Avon Books · 1999 · Unofficial Feep transcription | `direct` | `shorter-works-crossroads` / In the Beginning… Was the Command Line | 9 / 9 | clean |
| 13 | `stephenson-responds-with-wit-and-humor` | Neal Stephenson Responds With Wit and Humor | Neal Stephenson and Slashdot readers | Slashdot · 20 October 2004 · Introduced by Roblimo | `direct` | `shorter-works-slashdot` / Neal Stephenson Responds With Wit and Humor | 15 / 15 | clean |
| 14 | `innovation-starvation` | Innovation Starvation | Neal Stephenson | Wired · 27 October 2011 · First published by the World Policy Institute | `direct` | `shorter-works-search` / Innovation Starvation | 8 / 8 | clean |
| 15 | `some-remarks` | Some Remarks | Neal Stephenson | 2012 · Atlantic Books and William Morrow previews · Introduction, selected passages and contents | `direct` | `shorter-works-remarks` / Some Remarks | 16 / 16 | clean |
| 16 | `why-i-am-a-bad-correspondent` | Why I Am a Bad Correspondent | Neal Stephenson | Undated web essay · Collected in Some Remarks, 2012 | `direct` | `shorter-works-mail` / Why I Am a Bad Correspondent | 8 / 8 | clean |
| 17 | `graphomane` | Graphomane | Neal Stephenson | Graphomane · Four newsletter posts, July 2024 to December 2026 · Two archive headings | `direct` | `shorter-works-graphomane` / Graphomane | 13 / 13 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `spew` — *Spew*
- **Research question:** How far can Stark follow a tattoo without leaving his cubicle?
- **Current opening:** BodyMod credits the design to Ray Troll of Ketchikan. Its market research places the first wave of popularity in Seattle’s music scene. Neither record locates the wearer.
- **Stated reading limit:** The two city names tell Stark who drew the design and where it caught on. The wearer’s location remains open.
- **`work.field` (clean):** `Another question` — Wired · Spew · BodyMod lookup, reception desk and room 707 · original story (<https://www.wired.com/1994/10/spew/>)

#### `great-simoleon-caper` — *The Great Simoleon Caper*
- **Research question:** How can a sloth prove that Joe’s secret sweepstakes answer has leaked?
- **Current opening:** Soldier Field supplies a hypothetical volume. In the Time story, Raster revises the estimate by three beans. The sloth repeats the revision exactly. Only Codex’s account explains how it reached him.
- **Stated reading limit:** The exact match supports a leak. Only Codex explains its route, and the handwritten replacement figures stay private.
- **`work.field` (clean):** `Another question` — Time · 1995 story text · Raster’s calculation, club encounter and Superdome skybox (<https://time.com/archive/6726962/the-great-simoleon-caper/>)

#### `tribes-of-the-pacific-coast` — *Excerpt from the Third and Last Volume of ‘Tribes of the Pacific Coast’*
- **Research question:** How can the expedition recognize a ruined mall and still be surprised by people it sees coming?
- **Current opening:** Steven H Silver reports that Napier, Nkruma and the unnamed narrator recognize the mall and plan to use it during pursuit. Overconfidence about the 4Wheelers is Silver’s reading. His review supplies no floor plan.
- **Stated reading limit:** The review supplies neither a plan of the mall nor an admission of error from any member of the expedition.
- **`work.field` (clean):** `Another question` — Duncan Lawie, Strange Horizons · Steampunk review quoting page 361 (<https://strangehorizons.com/wordpress/non-fiction/reviews/steampunk-edited-by-ann-and-jeff-vandermeer-and-extraordinary-engines-edited-by-nick-gevers/>)
- **WAVE 3 DEFERRED WORK (`basis: "notice"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Notice · Neal Stephenson · [Reading guide](../../docs/readings/shorter.md#reading-516)
    > Tachyon lists Stephenson’s story in Steampunk. In Strange Horizons, Duncan Lawie quotes the narrator withholding several hours on page 361. The account of how the party uses the mall comes from Steven H Silver’s review. The surrounding story remains unverified.
    > [Tachyon Publications · Steampunk · contents](https://tachyonpublications.com/product/steampunk/) · [Black Gate on the expedition to the mall](https://www.blackgate.com/2018/10/31/birthday-reviews-neal-stephensonsexcerpt-from-the-third-and-last-volume-of-tribes-of-the-pacific-coast/) · [Duncan Lawie, Strange Horizons · Steampunk review quoting page 361](https://strangehorizons.com/wordpress/non-fiction/reviews/steampunk-edited-by-ann-and-jeff-vandermeer-and-extraordinary-engines-edited-by-nick-gevers/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["tribes-of-the-pacific-coast"]` (passing `validatePlate`) PLUS `works["tribes-of-the-pacific-coast"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/shorter.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "notice"` intact.

#### `jipi-and-the-paranoid-chip` — *Jipi and the Paranoid Chip*
- **Research question:** Which of the towers outside Intramuros houses Jipi, and where is Mindshare?
- **Current opening:** In the transcription Jipi stays on floor 50 in Teeb’s family apartment. Mindshare occupies another tower on an unspecified floor. The transcript describes itself as an excerpt and awaits comparison with the printed Forbes issue.
- **Stated reading limit:** The excerpt leaves the office floor open. Its assignment of the apartment still awaits comparison with the printed Forbes issue.
- **`work.field` (clean):** `Another question` — Neal Stephenson, Jipi and the Paranoid Chip (Forbes, 7 July 1997), Lamarck Logic whiteboard briefing and wind shear analogy; checked against an unofficial transcription (unlinked print)

#### `crunch` — *Crunch*
- **Research question:** Which date belongs to Crunch, and what does a reader recall about the story?
- **Current opening:** Britain’s catalogue dates Sarah Champion’s Disco 2000 to 1998. BDFI gives 1997 for the collection and 1998 for Crunch. A second French bibliography locates the translated story on pages 355–364 of the 2001 edition.
- **Stated reading limit:** The review describes an appetite for cereal and difficulty with dancing. The anthology text and the chapter in Cryptonomicon still need to be compared. An earlier publication remains unverified.
- **`work.field` (clean):** `Another question` — Dave Hook · A Deep Look · Crunch in Disco 2000 · 2025 review (<https://adeeplookbydavehook.wordpress.com/2025/03/19/iain-m-banks-neal-stephenson-short-fiction-by-two-writers-who-dont-publish-much-of-it/>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Neal Stephenson · [Reading guide](../../docs/readings/shorter.md#reading-518)
    > The British catalogue dates the Sceptre anthology to 1998. Quarante-Deux places the French translation on pages 355–364 of J’ai lu’s 2001 edition. Neither record supplies the passage needed to compare the breakfast with Cryptonomicon.
    > [Open British National Bibliography, Disco 2000, London, Sceptre, ISBN 0340707712](https://obnb.uk/p11316083-disco-2000) · [Quarante-Deux · Neal Stephenson · Crunch in Disco 2000, J’ai lu no. 5798](https://www.quarante-deux.org/exliibris/oeuvres/s/Neal_Stephenson/) · [Dave Hook · A Deep Look · Crunch in Disco 2000 · 2025 review](https://adeeplookbydavehook.wordpress.com/2025/03/19/iain-m-banks-neal-stephenson-short-fiction-by-two-writers-who-dont-publish-much-of-it/)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["crunch"]` (passing `validatePlate`) PLUS `works["crunch"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/shorter.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

#### `atmosphaera-incognita` — *Atmosphæra Incognita*
- **Research question:** How does Tess keep serving drinks as the tower rises beneath her?
- **Current opening:** The review’s top floor sounds fixed. In Hieroglyph, Tess starts in a container roughly two kilometres up, adds continuous oxygen above four and moves into a pressurized hut past Everest’s height. The platform carries stockpiled materials to twenty kilometres.
- **Stated reading limit:** The narrator places the materials at twenty kilometres. The bar’s nickname gives no evidence of an orbital connection.
- **`work.field` (clean):** `Encounters and relationships` — Hieroglyph · Atmosphæra Incognita, bar ascent and airport highway along the Swath · anthology excerpt (<https://www.everand.com/book/686558594/Hieroglyph-Stories-Visions-for-a-Better-Future>)

#### `under-constable-proudfoot` — *Under-Constable Proudfoot*
- **Research question:** How can one sentence be the whole contribution and still leave the story unfinished?
- **Current opening:** Stephenson’s introduction describes an unnamed opening he intends to leave unfinished. The UK contents date Proudfoot to 2012. Publishers Weekly connects the title to that sentence.
- **Stated reading limit:** The author’s contribution ends after one sentence. The interview establishes no further plot or published continuation.
- **`work.field` (clean):** `Another question` — LAist · Stephenson interview, question on Proudfoot and fan fiction (<https://laist.com/news/entertainment/neal-stephenson-interview>)
- **WAVE 3 DEFERRED WORK (`basis: "register"`):**
  - *Current `research/volume-review/reading-access.md` ledger entry:*
    > Register · Neal Stephenson · [Reading guide](../../docs/readings/shorter.md#reading-520)
    > The UK contents place Proudfoot between the two Wired reports. The introduction describes an unnamed, unfinished sentence and Publishers Weekly supplies the title. The Perlego previews omit the sentence itself, and a listener’s transcription remains unchecked against the book.
    > [Some Remarks, Stephenson’s introduction and contents, UK edition](https://www.perlego.com/book/3522764/some-remarks-pdf) · [Publishers Weekly · Some Remarks · opening review paragraph](https://www.publishersweekly.com/978-0-06-202443-5) · [LibraryThing · mahsdad’s 2022 thread · listening notes on Some Remarks](https://www.librarything.com/topic/338077)
  - *Promotion gate (`tools/merge-patches.js`):* Only promote to `basis: "direct"` if verified primary text/excerpt research yields **>= 5 distinct locatable observations** in `plates["under-constable-proudfoot"]` (passing `validatePlate`) PLUS `works["under-constable-proudfoot"]` with `basis: "direct"`, `marks` (`>= 2` verified rows), `field`, `opening`, `question`, and `edition`, plus matching `docs/readings/shorter.md` prose in `.scratch/report.md`. If the work is genuinely forthcoming/unreleased or inaccessible beyond notice/register level, **DO NOT fabricate** — document every archive/catalogue check run and leave `basis: "register"` intact.

#### `smileys-people` — *Smiley’s People*
- **Research question:** When can a smiley become the joke instead of explaining it?
- **Current opening:** Stephenson mocks attempts to dictate a reader’s response, yet recalls laughing at ironic smileys on the WELL. His account supplies no transcript of those exchanges.
- **Stated reading limit:** Stephenson reports his own laughter. The messages from the WELL are unavailable for a second reading.
- **`work.field` (clean):** `Another question` — The New Republic · 13 September 1993 essay, opening examples and WELL passage (<https://newrepublic.com/article/122787/smileys-people>)

#### `in-the-kingdom-of-mao-bell` — *In the Kingdom of Mao Bell*
- **Research question:** What crosses the river beneath Shenzhen’s revolving lounge?
- **Current opening:** Stephenson reads a businessman’s bulky phone as a conspicuous sign of connections. He then describes leased lines linking Hong Kong offices to Shenzhen factories. His introduction to Some Remarks confirms that he selected only anecdotes from the 1994 Wired report.
- **Stated reading limit:** The account gives endpoints for the lines but leaves their course open. The view alone cannot put Stephenson on the far bank.
- **`work.field` (clean):** `Encounters and relationships` — Wired · Shenzhen construction and border wetlands · original report (<https://www.wired.com/1994/02/mao-bell/>)

#### `global-neighborhood-watch` — *Global Neighborhood Watch*
- **Research question:** What disappears when a quiet block becomes crime entertainment?
- **Current opening:** Stephenson recounts a daytime attempt to steal a neighbour’s car in an unnamed West Coast city. The next weekend he tries keeping watch himself. Wired dates the column to 27 November 1996.
- **Stated reading limit:** The city stays anonymous. The log covers a later night and supplies no footage of the attempted theft.
- **`work.field` (clean):** `Encounters and relationships` — Wired · Stephenson’s opinion column, window log and closing satire (<https://www.wired.com/1996/11/global-neighborhood-watch/>)

#### `mother-earth-mother-board` — *Mother Earth Mother Board*
- **Research question:** Why does a report on an undersea cable stop at Penang Botanical Gardens?
- **Current opening:** In 1996 Stephenson projects a September 1997 finish for FLAG. His team missed over half the countries along its route. He later reports reprinting the piece intact in Some Remarks.
- **Stated reading limit:** The coordinates locate the gardens. A cable landing there and the eventual completion date of FLAG fall outside this account.
- **`work.field` (clean):** `Encounters and relationships` — Wired · Penang Botanical Gardens, rubber seed history in Stephenson’s report (<https://www.wired.com/1996/12/ffglass/>)

#### `in-the-beginning-was-the-command-line` — *In the Beginning… Was the Command Line*
- **Research question:** Why does a buyer prefer a station wagon to a free vehicle with free repairs?
- **Current opening:** Stephenson imagines four dealerships, then breaks his own analogy. Linux occupies a volunteer camp. The transcription supports the exchange but remains uncollated with the 1999 Avon book.
- **Stated reading limit:** The sales pitch is a fable about software choices. It supplies no market figures, and the transcription awaits comparison with the Avon book.
- **`work.field` (clean):** `Encounters and relationships` — Neal Stephenson, In the Beginning… Was the Command Line (Avon, 1999), MGBs, Tanks, and Batmobiles and the Maharajah Jungle Trek frieze · checked against the unofficial Feep transcription (unlinked print)

#### `stephenson-responds-with-wit-and-humor` — *Neal Stephenson Responds With Wit and Humor*
- **Research question:** How does Stephenson decide which questions deserve a straight answer?
- **Current opening:** Roblimo introduces the interview as a contest of wit. Stephenson takes arashiakari’s question about code seriously while leaving the reader’s intent open. By question four he answers a hypothetical rivalry with an extravagant memoir.
- **Stated reading limit:** The suspicion of trolling belongs to Stephenson. The reader’s intention remains open, and the comments belong to a separate discussion.
- **`work.field` (clean):** `Another question` — Slashdot · 20 October 2004 reader interview, questions 1–4 (<https://slashdot.org/story/04/10/20/1518217/neal-stephenson-responds-with-wit-and-humor>)

#### `innovation-starvation` — *Innovation Starvation*
- **Research question:** When does sharing knowledge help engineers collaborate, and when does it kill an idea?
- **Current opening:** Stephenson credits Jim Karkanias with the hieroglyph metaphor and Michael Crow with challenging fiction writers. The engineers’ meeting is hypothetical. Wired credits the World Policy Institute with earlier publication.
- **Stated reading limit:** The two results are alternatives within a thought experiment. Delaying the search offers no guarantee of approval.
- **`work.field` (clean):** `Another question` — Wired · Executing the Big Stuff · essay text (<https://www.wired.com/2011/10/stephenson-innovation-starvation/>)

#### `some-remarks` — *Some Remarks*
- **Research question:** What did Stephenson cut, keep or write for Some Remarks?
- **Current opening:** Stephenson rereads two Wired reports. He keeps anecdotes from Mao Bell after losing faith in his conclusions, yet says he reprinted the cable report whole. The new essay Arsebestos opens with a child watching Scrooge pace while Cratchit sits.
- **Stated reading limit:** The previews document editorial choices and sample the resulting prose. They cannot establish every cut. The Guardian’s count of sixteen identifies no missing title.
- **`work.field` (clean):** `Encounters and relationships` — Some Remarks · US edition preview on Perlego · Mother Earth, Mother Board, Penang Botanical Gardens (<https://www.perlego.com/book/584518/some-remarks-essays-and-other-writing-pdf>)

#### `why-i-am-a-bad-correspondent` — *Why I Am a Bad Correspondent*
- **Research question:** How can answering one email cost a novelist more than the minutes spent typing?
- **Current opening:** Stephenson says even the prospect of interruption can break his concentration. He rejects the idea that unanswered mail signals social withdrawal.
- **Stated reading limit:** This personal account predicts no page count or degree of social withdrawal. The suggested 1998 date for the web essay remains unverified.
- **`work.field` (clean):** `Another question` — Neal Stephenson · web essay · consecutive writing days paragraph (<https://www.nealstephenson.com/why-i-am-a-bad-correspondent.html>)

#### `graphomane` — *Graphomane*
- **Research question:** What had happened by each Graphomane post, and what did Stephenson still expect?
- **Current opening:** In October 2025 Stephenson says he delivered D over the summer and expects publication the following September. On 10 October 2026 he names a different date, 13 October. The Comic Con signing he plans for that afternoon would come first.
- **Stated reading limit:** These posts announce a signing and invite testers. They leave attendance, testing results and the promised interview with Karen Laur open.
- **`work.field` (clean):** `Another question` — Neal Stephenson · Graphomane · 31 October 2025 · Artefact section · author’s account of the fictional setting (<https://nealstephenson.substack.com/p/what-ive-been-up-to>)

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
| `research/stephenson/reading-paths.json` | 8.0 KiB | JSON keys: id, title, summary, confidence, targets[11], sources[3], catalogue[11], titles, observations, existing |
| `research/stephenson/reading-paths.md` | 4.4 KiB | Neal Stephenson / What actually crossed? · A first pass through fifteen solo novels · Two detours · Register |
| `research/stephenson/shorter-works.json` | 27.2 KiB | JSON keys: id, baseline, title, summary, confidence, targets[17], books[17], sources[29], anchors[32], plate{5} |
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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Spew%20Neal%20Stephenson` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

Currently **0 blocked URLs** exist on this group's sheets, plates, or `work.field`. Maintain **zero** blocked domains and **zero** unlicensed whole-text copy links across all new research and additions.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/shorter-works.json`, create `.scratch/shorter-works/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~15 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **15 atlas sheet(s)** (**0 failing**, **15 passing to protect**) + **0 flagged volume plate(s)** + **3 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `shorter-works` | `diagram:board` | `new` | PASS | `25,935 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-beans` | `diagram:board` | `new` | PASS | `28,337 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-cable` | `land` | `new` | PASS | `83,516 B` | `74,602 B` | `135,825 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-crossroads` | `diagram:board` | `new` | PASS | `30,295 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-gardens` | `diagram:board` | `new` | PASS | `23,780 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-jipi` | `diagram:board` | `new` | PASS | `30,712 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-lounge` | `diagram:board` | `new` | PASS | `26,603 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-mail` | `diagram:board` | `new` | PASS | `26,039 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-search` | `diagram:board` | `new` | PASS | `23,272 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-slashdot` | `diagram:board` | `new` | PASS | `23,360 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-smile` | `diagram:board` | `new` | PASS | `24,779 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-tower` | `diagram:board` | `new` | PASS | `28,820 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-watch` | `diagram:board` | `new` | PASS | `28,492 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-graphomane` | `diagram:board` | `new` | PASS | `24,700 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |
| `shorter-works-remarks` | `diagram:board` | `new` | PASS | `24,115 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `tools/generators/shorter-works.js`):

- `shorter-works` (`diagram:board`): `25,935 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-beans` (`diagram:board`): `28,337 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-cable` (`land`): `83,516 B` >= p25 `74,602 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-crossroads` (`diagram:board`): `30,295 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-gardens` (`diagram:board`): `23,780 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-jipi` (`diagram:board`): `30,712 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-lounge` (`diagram:board`): `26,603 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-mail` (`diagram:board`): `26,039 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-search` (`diagram:board`): `23,272 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-slashdot` (`diagram:board`): `23,360 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-smile` (`diagram:board`): `24,779 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-tower` (`diagram:board`): `28,820 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-watch` (`diagram:board`): `28,492 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-graphomane` (`diagram:board`): `24,700 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `shorter-works-remarks` (`diagram:board`): `24,115 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/shorter-works.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/shorter-works.json` **COMPLETELY REPLACES** the work's object in `data/plates/shorter.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Wave-3 Deferred Work: `tribes-of-the-pacific-coast` — *Excerpt from the Third and Last Volume of ‘Tribes of the Pacific Coast’* (`basis: "notice"`)
- **Current plate state:** 4 events, 2 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/shorter-works.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["tribes-of-the-pacific-coast"]` + `works["tribes-of-the-pacific-coast"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/shorter.md` prose in `.scratch/report.md`). Otherwise keep `basis: "notice"` untouched and log every checked source/URL in `.scratch/report.md`.

#### Wave-3 Deferred Work: `crunch` — *Crunch* (`basis: "register"`)
- **Current plate state:** 4 events, 4 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/shorter-works.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["crunch"]` + `works["crunch"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/shorter.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

#### Wave-3 Deferred Work: `under-constable-proudfoot` — *Under-Constable Proudfoot* (`basis: "register"`)
- **Current plate state:** 4 events, 3 sources.
- **Required action:** Run primary-source checks for new public releases, publisher excerpts, OverDrive samples, Google Books ISBN snippets (`.scratch/depth/indexed.py`), anthology tables of contents, or official scripts/editions. Promote to `basis: "direct"` in `patches/shorter-works.json` **ONLY** if you verify **>= 5 distinct locatable observations** (full `plates["under-constable-proudfoot"]` + `works["under-constable-proudfoot"]` with `basis: "direct"`, `marks` >= 2, `field`, `opening`, `question`, `edition`, plus `docs/readings/shorter.md` prose in `.scratch/report.md`). Otherwise keep `basis: "register"` untouched and log every checked source/URL in `.scratch/report.md`.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/shorter-works patches
git status --short
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/shorter.json`, `data/plates/shorter.json`, `docs/readings/shorter.md`, and every existing file in `data/shorter-works/`, `data/shorter-works-beans/`, `data/shorter-works-cable/`, `data/shorter-works-crossroads/`, `data/shorter-works-gardens/`, `data/shorter-works-jipi/`, `data/shorter-works-lounge/`, `data/shorter-works-mail/`, `data/shorter-works-search/`, `data/shorter-works-slashdot/`, `data/shorter-works-smile/`, `data/shorter-works-tower/`, `data/shorter-works-watch/`, `data/shorter-works-graphomane/`, `data/shorter-works-remarks/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/shorter-works/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit `tools/generators/shorter-works.js` (and any group-exclusive inputs) to implement every sheet remediation in §4.2 while preserving all passing sibling sheets in §4.3.
2. Regenerate and verify byte-for-byte stability:
   ```sh
   /usr/bin/node tools/generators/shorter-works.js
   git diff --stat
   /usr/bin/node tools/generators/shorter-works.js && git diff --stat  # second run MUST change nothing
   ```
2. Author `patches/shorter-works.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/shorter-works.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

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
}' shorter-works shorter-works-beans shorter-works-cable shorter-works-crossroads shorter-works-gardens shorter-works-jipi shorter-works-lounge shorter-works-mail shorter-works-search shorter-works-slashdot shorter-works-smile shorter-works-tower shorter-works-watch shorter-works-graphomane shorter-works-remarks

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/shorter-works/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-beans/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-cable/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-crossroads/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-gardens/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-jipi/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-lounge/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-mail/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-search/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-slashdot/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-smile/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-tower/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-watch/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-graphomane/map.json
/usr/bin/node tools/check.js --spec data/shorter-works-remarks/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/shorter-works/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-beans/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-cable/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-crossroads/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-gardens/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-jipi/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-lounge/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-mail/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-search/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-slashdot/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-smile/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-tower/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-watch/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-graphomane/map.json --json
/usr/bin/node tools/review.js --spec data/shorter-works-remarks/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/shorter-works.test.js

# 7. Generator byte-for-byte reproducibility
/usr/bin/node tools/generators/shorter-works.js && git diff --stat

# 8. Validate patches/shorter-works.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/shorter-works.json","utf8"));
if(p.group!=="shorter-works")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/shorter-works.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/shorter.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sibling passing sheet `shorter-works`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-beans`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-cable`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-crossroads`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-gardens`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-jipi`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-lounge`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-mail`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-search`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-slashdot`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-smile`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-tower`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-watch`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-graphomane`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `shorter-works-remarks`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Wave-3 work `tribes-of-the-pacific-coast` (`basis: "notice"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Wave-3 work `crunch` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Wave-3 work `under-constable-proudfoot` (`basis: "register"`):** Either promoted with >=5 verified observations + full required `works`/`plates` fields OR kept honestly unpromoted with full archive/search audit logged in `.scratch/report.md`.
- [ ] **Generator `tools/generators/shorter-works.js`:** Regenerates cleanly byte-for-byte with zero hand-edit drift.
- [ ] **Evidence & arc integrity:** `.scratch/shorter-works/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/shorter-works.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/shorter-works.json` (NEVER `tools/kit/write.js` or shared register files).
