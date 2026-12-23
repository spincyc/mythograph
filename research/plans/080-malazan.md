# Plan 080: Malazan (`malazan`)

> **Kept as a record. Do not follow it.** The full text of this work is now held, so [docs/algorithm.md](../../docs/algorithm.md) applies instead.

> **MANDATORY FIRST STEP:** Read [`research/plans/PROTOCOL.md`](PROTOCOL.md) in full before reading or editing any repository file. Every ownership law, citation ban, integrity rule, visual inspection loop, and verification gate in `PROTOCOL.md` applies strictly to this plan.

## Mission Card

| Field | Value |
| --- | --- |
| **Dispatch Rank** | `080 / 146` |
| **Source Group** | `malazan` (Malazan) |
| **Priority Tier** | **P1 Depth / Structural** (lowest depthScore: `0.920`) |
| **Subject / Category** | `malazan` / Fantasy |
| **Open Waves** | `depth` |
| **Works in Group** | **32** (0 deferred Wave 3; 3 with blocked `work.field`) |
| **Visual Deliverables — Atlas Sheets** | **7 total** (**5 failing** to expand/remediate; **2 passing** to protect from regression) |
| **Visual Deliverables — Volume Plates** | **10 flagged** (blocked URLs) + **0 Wave-3** reading-access targets (`data/plates/malazan.json`) |
| **Blocked Citations to Eradicate** | **113 file occurrence(s)** across 58 unique sheet URL(s), 10 flagged plate(s), and 3 `work.field` entry/entries |
| **Group Generator** | None — edit `data/<sheet>/*.json` directly |
| **Focused Test(s)** | `tests/malazan.test.js` |
| **Existing Drawing Brief** | None — follow live depth-audit sheet archetypes & `PROTOCOL.md` |
| **Readings Guide** | `docs/readings/malazan.md` (read-only; recommend prose updates in `.scratch/report.md`) |
| **Existing Worktree State** | None yet — provision fresh detached worktree from current `feature/mythograph` HEAD |

## 1. Strict Scope, File Ownership & ID Preservation

### 1.1 Directly Editable Files (Exclusive Ownership)

You may ONLY write to the following repository paths inside your worktree (plus transient files under `.scratch/` and your single shared-edit proposal at `patches/malazan.json`):

| Sheet Directory | Status | Current Top-Level JSON Files & Sizes | Total `dirBytes` |
| --- | --- | --- | ---: |
| `data/malazan/` | **P2 (thin)** | `empire-01.json` (11.6 KiB), `empire-02.json` (20.1 KiB), `empire-03.json` (15.2 KiB), `empire-04.json` (17.9 KiB), `empire-05.json` (17.0 KiB), `empire-06.json` (16.1 KiB), `fallen-01.json` (20.9 KiB), `fallen-02.json` (33.3 KiB), `fallen-03.json` (36.5 KiB), `fallen-04.json` (35.3 KiB), `fallen-05.json` (27.0 KiB), `fallen-06.json` (47.9 KiB), `fallen-07.json` (32.0 KiB), `fallen-08.json` (30.7 KiB), `fallen-09.json` (36.2 KiB), `fallen-10.json` (36.4 KiB), `geography.json` (2.7 KiB), `land.json` (204.0 KiB), `map.json` (0.8 KiB), `passages.json` (35.0 KiB), `path-01.json` (11.3 KiB), `path-02.json` (13.5 KiB), `path-03.json` (14.7 KiB), `path-04.json` (17.2 KiB), `places.json` (44.0 KiB), `witness-01.json` (22.8 KiB), `witness-02.json` (14.3 KiB), `witness-03.json` (11.5 KiB) | `845,844 B` |
| `data/kharkanas/` | **P1 (thin)** | `geography.json` (0.5 KiB), `kharkanas-01.json` (23.7 KiB), `kharkanas-02.json` (21.5 KiB), `land.json` (16.1 KiB), `map.json` (0.3 KiB), `passages.json` (2.2 KiB), `places.json` (6.9 KiB) | `72,908 B` |
| `data/necromancers/` | PASS (protect) | `geography.json` (251.2 KiB), `land.json` (0.0 KiB), `map.json` (0.5 KiB), `passages.json` (25.0 KiB), `places.json` (20.7 KiB), `tale-01.json` (8.6 KiB), `tale-02.json` (7.3 KiB), `tale-03.json` (7.6 KiB), `tale-04.json` (11.4 KiB), `tale-05.json` (10.7 KiB), `tale-06.json` (14.1 KiB), `tale-07.json` (10.0 KiB) | `375,762 B` |
| `data/malazan-genealogy/` | **P2 (thin)** | `geography.json` (78.0 KiB), `lineages.json` (10.5 KiB), `map.json` (0.3 KiB), `places.json` (0.5 KiB) | `91,445 B` |
| `data/malazan-timeline/` | **P2 (thin)** | `geography.json` (90.4 KiB), `map.json` (1.5 KiB), `places.json` (0.6 KiB), `vol-01-forge-of-darkness.json` (2.1 KiB), `vol-02-fall-of-light.json` (1.0 KiB), `vol-03-dancers-lament.json` (2.4 KiB), `vol-04-deadhouse-landing.json` (0.9 KiB), `vol-05-kellanveds-reach.json` (1.1 KiB), `vol-06-forge-of-the-high-mage.json` (0.9 KiB), `vol-07-night-of-knives.json` (1.0 KiB), `vol-08-blood-follows.json` (3.0 KiB), `vol-09-the-lees-of-laughters-end.json` (1.0 KiB), `vol-10-the-wurms-of-blearmouth.json` (1.0 KiB), `vol-11-the-healthy-dead.json` (1.1 KiB), `vol-12-midnight-tides.json` (1.3 KiB), `vol-13-gardens-of-the-moon.json` (2.3 KiB), `vol-14-deadhouse-gates.json` (1.1 KiB), `vol-15-memories-of-ice.json` (1.4 KiB), `vol-16-house-of-chains.json` (2.7 KiB), `vol-17-the-bonehunters.json` (0.9 KiB), `vol-18-crackd-pot-trail.json` (1.0 KiB), `vol-19-the-fiends-of-nightmaria.json` (1.0 KiB), `vol-20-upon-a-dark-of-evil-overlords.json` (1.1 KiB), `vol-21-return-of-the-crimson-guard.json` (1.8 KiB), `vol-22-reapers-gale.json` (1.1 KiB), `vol-23-stonewielder.json` (1.1 KiB), `vol-24-toll-the-hounds.json` (1.0 KiB), `vol-25-orb-sceptre-throne.json` (1.0 KiB), `vol-26-dust-of-dreams.json` (1.1 KiB), `vol-27-the-crippled-god.json` (0.8 KiB), `vol-28-blood-and-bone.json` (0.9 KiB), `vol-29-assail.json` (1.0 KiB), `vol-30-the-god-is-not-willing.json` (1.0 KiB), `vol-31-no-life-forsaken.json` (1.0 KiB), `vol-32-legacies-of-betrayal.json` (1.3 KiB) | `137,248 B` |
| `data/malazan-cosmology/` | **P2 (thin)** | `geography.json` (37.9 KiB), `map.json` (0.6 KiB) | `39,388 B` |
| `data/malazan-chain-flow/` | PASS (protect) | `geography.json` (34.9 KiB), `map.json` (0.5 KiB) | `36,296 B` |

- **Group Focused Test(s):** `tests/malazan.test.js` — preserve all factual book assertions; update counts/assertions ONLY to reflect verified primary-text additions.
- **Shared-Edit Proposal File (REQUIRED even if empty):** `patches/malazan.json` (write `{"group":"malazan"}` if zero shared edits apply).

### 1.2 Forbidden Direct Edits

NEVER modify `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/plates/malazan.json`, `data/works/malazan.json`, `docs/readings/malazan.md`, `docs/volume-plates.md`, `README.md`, `research/depth-audit.json`, `research/depth-report.md`, `tools/kit/write.js`, or any other group's files. Route all citation, plate, and work updates strictly through `patches/malazan.json` and document recommended reading-guide prose changes in `.scratch/report.md`.

### 1.3 Existing Public IDs & Reader Contracts to Preserve

- **`malazan`** (`land`): preserve sheet ID `malazan`, book title(s) [“Gardens of the Moon”, “Deadhouse Gates”, “Memories of Ice”, “House of Chains”, “Midnight Tides”, “The Bonehunters”, “Reaper’s Gale”, “Toll the Hounds”, “Dust of Dreams”, “The Crippled God”, “Night of Knives”, “Return of the Crimson Guard”, “Stonewielder”, “Orb Sceptre Throne”, “Blood and Bone”, “Assail”, “Dancer’s Lament”, “Deadhouse Landing”, “Kellanved’s Reach”, “Forge of the High Mage”, “The God Is Not Willing”, “No Life Forsaken”, “Legacies of Betrayal”], and every valid existing ID (80 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`kharkanas`** (`land`): preserve sheet ID `kharkanas`, book title(s) [“Forge of Darkness”, “Fall of Light”], and every valid existing ID (25 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`necromancers`** (`elevation`): preserve sheet ID `necromancers`, book title(s) [“Blood Follows”, “The Healthy Dead”, “The Lees of Laughter’s End”, “Crack’d Pot Trail”, “The Wurms of Blearmouth”, “The Fiends of Nightmaria”, “Upon a Dark of Evil Overlords”], and every valid existing ID (76 named places/settlements). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`malazan-genealogy`** (`genealogy`): preserve sheet ID `malazan-genealogy`, book title(s) [“Lineages & Key Threads”], and every valid existing ID (60 genealogy node IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`malazan-timeline`** (`timeline:chronicle`): preserve sheet ID `malazan-timeline`, book title(s) [“Forge of Darkness”, “Fall of Light”, “Dancer’s Lament”, “Deadhouse Landing”, “Kellanved’s Reach”, “Forge of the High Mage”, “Night of Knives”, “Blood Follows”, “The Lees of Laughter’s End”, “The Wurms of Blearmouth”, “The Healthy Dead”, “Midnight Tides”, “Gardens of the Moon”, “Deadhouse Gates”, “Memories of Ice”, “House of Chains”, “The Bonehunters”, “Crack’d Pot Trail”, “The Fiends of Nightmaria”, “Upon a Dark of Evil Overlords”, “Return of the Crimson Guard”, “Reaper’s Gale”, “Stonewielder”, “Toll the Hounds”, “Orb Sceptre Throne”, “Dust of Dreams”, “The Crippled God”, “Blood and Bone”, “Assail”, “The God Is Not Willing”, “No Life Forsaken”, “Legacies of Betrayal”], and every valid existing ID (73 timeline event IDs). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`malazan-cosmology`** (`diagram:cosmology`): preserve sheet ID `malazan-cosmology`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.
- **`malazan-chain-flow`** (`diagram:flow`): preserve sheet ID `malazan-chain-flow`, book title(s) [none], and every valid existing ID (existing `?item=` interactive IDs inside `geography.spec`). If an erroneous ID must be dropped, list it explicitly in `.scratch/report.md`.

## 2. Complete Works & Volume Coverage Matrix

This group covers **32 work(s)** in subject `malazan`. Every work below must receive proportional research rigor and verifiable representation across its full narrative arc (opening, midpoint, climax, and ending/epilogue).

| # | Work ID | Title | Author | Edition | Basis | Sheet / Book Link | Plate Events (Sourced/Total) | `work.field` Citation |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `forge-of-darkness` | Forge of Darkness | Steven Erikson | The Kharkanas Trilogy | `direct` | `kharkanas` / Forge of Darkness | 7 / 7 | clean |
| 2 | `fall-of-light` | Fall of Light | Steven Erikson | The Kharkanas Trilogy | `direct` | `kharkanas` / Fall of Light | 7 / 7 | **BLOCKED — MUST REPLACE** |
| 3 | `dancers-lament` | Dancer's Lament | Ian C. Esslemont | Path to Ascendancy | `direct` | `malazan` / Dancer’s Lament | 8 / 8 | **BLOCKED — MUST REPLACE** |
| 4 | `deadhouse-landing` | Deadhouse Landing | Ian C. Esslemont | Path to Ascendancy | `direct` | `malazan` / Deadhouse Landing | 7 / 7 | clean |
| 5 | `kellanveds-reach` | Kellanved's Reach | Ian C. Esslemont | Path to Ascendancy | `direct` | `malazan` / Kellanved’s Reach | 7 / 7 | clean |
| 6 | `forge-of-the-high-mage` | Forge of the High Mage | Ian C. Esslemont | Path to Ascendancy | `direct` | `malazan` / Forge of the High Mage | 7 / 7 | clean |
| 7 | `night-of-knives` | Night of Knives | Ian C. Esslemont | Novels of the Malazan Empire | `direct` | `malazan` / Night of Knives | 8 / 8 | clean |
| 8 | `blood-follows` | Blood Follows | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / Blood Follows | 7 / 7 | clean |
| 9 | `the-lees-of-laughters-end` | The Lees of Laughter’s End | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / The Lees of Laughter’s End | 7 / 7 | clean |
| 10 | `the-wurms-of-blearmouth` | The Wurms of Blearmouth | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / The Wurms of Blearmouth | 7 / 7 | clean |
| 11 | `the-healthy-dead` | The Healthy Dead | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / The Healthy Dead | 6 / 6 | clean |
| 12 | `midnight-tides` | Midnight Tides | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / Midnight Tides | 11 / 11 | clean |
| 13 | `gardens-of-the-moon` | Gardens of the Moon | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / Gardens of the Moon | 11 / 11 | clean |
| 14 | `deadhouse-gates` | Deadhouse Gates | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / Deadhouse Gates | 12 / 12 | clean |
| 15 | `memories-of-ice` | Memories of Ice | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan-timeline` / Memories of Ice | 10 / 10 | clean |
| 16 | `house-of-chains` | House of Chains | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / House of Chains | 9 / 9 | clean |
| 17 | `the-bonehunters` | The Bonehunters | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / The Bonehunters | 13 / 13 | clean |
| 18 | `crackd-pot-trail` | Crack’d Pot Trail | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / Crack’d Pot Trail | 7 / 7 | clean |
| 19 | `the-fiends-of-nightmaria` | The Fiends of Nightmaria | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / The Fiends of Nightmaria | 9 / 9 | clean |
| 20 | `upon-a-dark-of-evil-overlords` | Upon a Dark of Evil Overlords | Steven Erikson | Bauchelain and Korbal Broach | `direct` | `necromancers` / Upon a Dark of Evil Overlords | 7 / 7 | clean |
| 21 | `return-of-the-crimson-guard` | Return of the Crimson Guard | Ian C. Esslemont | Novels of the Malazan Empire | `direct` | `malazan` / Return of the Crimson Guard | 8 / 8 | clean |
| 22 | `reapers-gale` | Reaper’s Gale | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / Reaper’s Gale | 9 / 9 | clean |
| 23 | `stonewielder` | Stonewielder | Ian C. Esslemont | Novels of the Malazan Empire | `direct` | `malazan` / Stonewielder | 8 / 8 | clean |
| 24 | `toll-the-hounds` | Toll the Hounds | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / Toll the Hounds | 12 / 12 | **BLOCKED — MUST REPLACE** |
| 25 | `orb-sceptre-throne` | Orb Sceptre Throne | Ian C. Esslemont | Novels of the Malazan Empire | `direct` | `malazan` / Orb Sceptre Throne | 10 / 10 | clean |
| 26 | `dust-of-dreams` | Dust of Dreams | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / Dust of Dreams | 10 / 10 | clean |
| 27 | `the-crippled-god` | The Crippled God | Steven Erikson | Malazan Book of the Fallen | `direct` | `malazan` / The Crippled God | 12 / 12 | clean |
| 28 | `blood-and-bone` | Blood and Bone | Ian C. Esslemont | Novels of the Malazan Empire | `direct` | `malazan` / Blood and Bone | 9 / 9 | clean |
| 29 | `assail` | Assail | Ian C. Esslemont | Novels of the Malazan Empire | `direct` | `malazan` / Assail | 9 / 9 | clean |
| 30 | `the-god-is-not-willing` | The God Is Not Willing | Steven Erikson | The Tales of Witness | `direct` | `malazan` / The God Is Not Willing | 9 / 9 | clean |
| 31 | `no-life-forsaken` | No Life Forsaken | Steven Erikson | The Tales of Witness | `direct` | `malazan` / No Life Forsaken | 8 / 8 | clean |
| 32 | `legacies-of-betrayal` | Legacies of Betrayal | Steven Erikson | The Tales of Witness | `direct` | `malazan` / Legacies of Betrayal | 10 / 10 | clean |

### 2.1 Per-Work Research Framing, `work.field` Audit & Deferred Access Notes

#### `forge-of-darkness` — *Forge of Darkness*
- **`work.field` (clean):** `Kinds and names` — Reactor · Blackwood excerpt quoted in Niall Alexander’s review (<https://reactormag.com/forging-a-fresh-start-a-newcomers-review-of-forge-of-darkness-by-steven-erikson/>)

#### `fall-of-light` — *Fall of Light*
- **BLOCKED `work.field` (MUST FIX via `patches/malazan.json`):** Category `Kinds and names` currently cites `Juzabro on r/Malazan · chapter 14 fan summary, Bursa at the Wardens’ winter fort` (https://www.reddit.com/r/Malazan/comments/1i2zzjl/fall_of_light_chapter_14_summary/) — blocked domain(s): `reddit.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Kinds and names`, and write the matching one-line `docs/readings/malazan.md` prose update in `.scratch/report.md`.

#### `dancers-lament` — *Dancer's Lament*
- **BLOCKED `work.field` (MUST FIX via `patches/malazan.json`):** Category `Encounters and relationships` currently cites `Bird_Commodore18 · reader recap of Ullara’s hayloft rescue in Dancer’s Lament` (https://www.reddit.com/r/Malazan/comments/1gwpbws/my_review_of_dancers_lament/) — blocked domain(s): `reddit.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Encounters and relationships`, and write the matching one-line `docs/readings/malazan.md` prose update in `.scratch/report.md`.

#### `deadhouse-landing` — *Deadhouse Landing*
- **`work.field` (clean):** `Encounters and relationships` — Malazan Wiki · Koro, summary of Deadhouse Landing chapter 14, note 9 (<https://malazan.fandom.com/wiki/Koro>)

#### `kellanveds-reach` — *Kellanved's Reach*
- **`work.field` (clean):** `Another question` — Ian C. Esslemont · Kellanved’s Reach synopsis, pursuit of the Army of Dust and Bone (<https://ian-esslemont.com/kellanveds-reach/>)

#### `forge-of-the-high-mage` — *Forge of the High Mage*
- **`work.field` (clean):** `Habitats and boundaries` — Bantam sample · chapter 1, pp. 5–6 (<https://cdn.penguin.co.uk/dam-assets/books/9781787632554/9781787632554-sample.pdf#page=18>)

#### `night-of-knives` — *Night of Knives*
- **`work.field` (clean):** `Encounters and relationships` — Reactor · Capossere and Rutter, Night of Knives reread, prologue scene 1 (<https://reactormag.com/the-malazan-re-read-of-the-fallen-night-of-knives-prologue-and-chapter-1/>)

#### `blood-follows` — *Blood Follows*
- **`work.field` (clean):** `Encounters and relationships` — Reactor · Blood Follows, Part One · scene four summary by Amanda Rutter and Bill Capossere (<https://reactormag.com/malazan-reread-of-the-fallen-blood-follows-part-one/>)

#### `the-lees-of-laughters-end` — *The Lees of Laughter’s End*
- **`work.field` (clean):** `Encounters and relationships` — Neth Space · review of The Lees of Laughter’s End, opening approach to the current (<https://nethspace.blogspot.com/2008/01/lees-of-laughters-end-by-steven-erikson.html>)

#### `the-wurms-of-blearmouth` — *The Wurms of Blearmouth*
- **`work.field` (clean):** `Habitats and boundaries` — Macmillan · opening tower scene, publisher’s excerpt (<https://us.macmillan.com/books/9781466860704/thewurmsofblearmouth/>)

#### `the-healthy-dead` — *The Healthy Dead*
- **`work.field` (clean):** `Another question` — BooksRun · Arthur W. Jordin, reader review, 7 May 2014 · raising Necrotus (<https://booksrun.com/9781597800068-the-healthy-dead-a-tale-of-bauchelain-and-korbal-broach-the-tales-of-bauchelain-and-korbal-broach-book-two-1st-edition>)

#### `midnight-tides` — *Midnight Tides*
- **`work.field` (clean):** `Encounters and relationships` — Steven Erikson · Midnight Tides, chapter one · authorized excerpt on AbeBooks (<https://www.abebooks.com/9780553813142/Midnight-Tides-Steven-Erikson-0553813145/plp>)

#### `gardens-of-the-moon` — *Gardens of the Moon*
- **`work.field` (clean):** `Kinds and names` — Malazan Explorer · fan guide, chapters 15 and 19–20 (<https://malazanexplorer.com/pages/sources/01-gardens-of-the-moon>)

#### `deadhouse-gates` — *Deadhouse Gates*
- **`work.field` (clean):** `Encounters and relationships` — Malazan Book of the Fallen Compendium · Deadhouse Gates chapter summaries 16, 20 and 21 (<https://highnessatharva.github.io/Malazan-Compendium/>)

#### `memories-of-ice` — *Memories of Ice*
- **`work.field` (clean):** `Encounters and relationships` — Penguin · Memories of Ice sample, prologue I, pp. 21–23 (<https://cdn.penguin.co.uk/dam-assets/books/9781804995532/9781804995532-sample.pdf>)

#### `house-of-chains` — *House of Chains*
- **`work.field` (clean):** `Encounters and relationships` — Macmillan · Steven Erikson, House of Chains, prologue excerpt at the Nascent (<https://us.macmillan.com/books/9781250458506/houseofchains/>)

#### `the-bonehunters` — *The Bonehunters*
- **`work.field` (clean):** `Encounters and relationships` — Malazan Explorer · The Bonehunters, chapter 7 synopsis (<https://www.malazanexplorer.com/pages/sources/06-the-bonehunters>)

#### `crackd-pot-trail` — *Crack’d Pot Trail*
- **`work.field` (clean):** `Encounters and relationships` — Reactor · Bill Capossere’s reread, part four, scene three (<https://reactormag.com/malazan-reread-of-the-fallen-crackd-pot-trail-part-four/>)

#### `the-fiends-of-nightmaria` — *The Fiends of Nightmaria*
- **`work.field` (clean):** `Encounters and relationships` — Macmillan excerpt · Part One, One Night in Farrog, embassy scene (<https://us.macmillan.com/books/9781250768148/thefiendsofnightmaria/>)

#### `upon-a-dark-of-evil-overlords` — *Upon a Dark of Evil Overlords*
- **`work.field` (clean):** `Another question` — Fantastic Fiction · About the Book, opening excerpt (<https://www.fantasticfiction.com/e/steven-erikson/upon-a-dark-of-evil-overlords.htm>)

#### `return-of-the-crimson-guard` — *Return of the Crimson Guard*
- **`work.field` (clean):** `Encounters and relationships` — Reactor · Rutter and Capossere’s recap of book three, chapter five, scenes 1–6 and epilogue, scenes 6–8 (<https://reactormag.com/malazan-re-read-of-the-fallen-return-of-the-crimson-guard-book-three-chapter-five-and-epilogue/>)

#### `reapers-gale` — *Reaper’s Gale*
- **`work.field` (clean):** `Encounters and relationships` — Steven Erikson, Macmillan excerpt · prologue, the Awl’dan after the Edur conquest (<https://us.macmillan.com/books/9781429925884/reapersgale/>)

#### `stonewielder` — *Stonewielder*
- **`work.field` (clean):** `Encounters and relationships` — Ian C. Esslemont · Stonewielder excerpt, The Elder Age, The Many Isles (<https://ian-esslemont.com/stonewielder-book-excerpt/>)

#### `toll-the-hounds` — *Toll the Hounds*
- **BLOCKED `work.field` (MUST FIX via `patches/malazan.json`):** Category `Descent and its limits` currently cites `MaestRo6279 on r/Malazan · section 7, chapter 10 excerpt with Samar Dev and Traveller` (https://www.reddit.com/r/Malazan/comments/sg7w4v/toll_the_hounds_is_incredible_first_time_readers/) — blocked domain(s): `reddit.com`. Replace with a verified primary source supporting the exact claim (or revise the claim to match the primary text), preserve category `Descent and its limits`, and write the matching one-line `docs/readings/malazan.md` prose update in `.scratch/report.md`.

#### `orb-sceptre-throne` — *Orb Sceptre Throne*
- **`work.field` (clean):** `Encounters and relationships` — Ian C. Esslemont · Orb Sceptre Throne prologue, author’s excerpt (<https://ian-esslemont.com/orb-sceptre-throne-book-excerpt/>)

#### `dust-of-dreams` — *Dust of Dreams*
- **`work.field` (clean):** `Kinds and names` — Steven Erikson · Dust of Dreams prologue, Ampelas Rooted · excerpt on Malazan Empire (<https://forum.malazanempire.com/topic/14719-dust-of-dreams-prologue/>)

#### `the-crippled-god` — *The Crippled God*
- **`work.field` (clean):** `Habitats and boundaries` — Malazan Explorer · fan synopsis, chapters 11 and 20 (<https://malazanexplorer.com/pages/sources/10-the-crippled-god>)

#### `blood-and-bone` — *Blood and Bone*
- **`work.field` (clean):** `Habitats and boundaries` — Ian C. Esslemont · Blood and Bone excerpt, Saeng’s childhood walks (<https://ian-esslemont.com/blood-and-bone-book-excerpt/>)

#### `assail` — *Assail*
- **`work.field` (clean):** `Habitats and boundaries` — Ian C. Esslemont · Assail author excerpt, prologue, 33,421 years before Burn’s Sleep (<https://ian-esslemont.com/assail-book-excerpt/>)

#### `the-god-is-not-willing` — *The God Is Not Willing*
- **`work.field` (clean):** `Encounters and relationships` — Penguin sample · Steven Erikson, prologue, p. 6 (<https://cdn.penguin.co.uk/dam-assets/books/9781787632868/9781787632868-sample.pdf>)

#### `no-life-forsaken` — *No Life Forsaken*
- **`work.field` (clean):** `Encounters and relationships` — Penguin UK sample · chapter 1, pp. 11–13 (<https://cdn.penguin.co.uk/dam-assets/books/9781787632882/9781787632882-sample.pdf>)

#### `legacies-of-betrayal` — *Legacies of Betrayal*
- **`work.field` (clean):** `Encounters and relationships` — Penguin UK sample · Prologue, pp. 1–4 and 9–10 (<https://cdn.penguin.co.uk/dam-assets/books/9781787632844/9781787632844-sample.pdf>)

### 2.2 Full-Arc & Ending Coverage Mandate (Anti-Sample-Bias Gate)

Do **NOT** satisfy numeric floors by mining only Chapter 1 or an opening ebook preview. Before finishing, verify and document in `.scratch/report.md` that **every volume** with direct reading access has grounded coverage across all four narrative phases:
1. **Opening / Inciting Setup** (departure, framing premise, initial cast/places).
2. **Midpoint / Complication** (major travels, schisms, reversals, secondary theaters).
3. **Climax / Convergence** (decisive battle, trial, revelation, spatial convergence).
4. **Final Chapters / Ending / Epilogue** (final destinations, fates, custody/succession outcomes, closing locators).

## 3. Research Protocol, Local Dossiers & Citation Remediation

### 3.1 Mandatory Local Dossier Audit (`research_paths`)

Read existing repository dossiers **before** running web searches so you build on verified corpus work without repeating prior mistakes. This group has **52 linked research file(s)**:

| Research File | Size | Structure / Key Sections |
| --- | ---: | --- |
| `research/architecture/canvas-layers.json` | 25.3 KiB | JSON keys: title, baseline, targets[1], summary, confidence, citations[9], selfCheck, benchmark, trials[4], method{5} |
| `research/architecture/canvas-layers.md` | 5.5 KiB | Which parts of a 480-card pedigree can stay interactive? · What was timed · Integration contract · Replay |
| `research/architecture/render-performance.json` | 126.6 KiB | JSON keys: title, summary, confidence, targets[228], baseline, citations[4], source, units, environment, totals{6} |
| `research/architecture/render-performance.md` | 5.0 KiB | Fitting every shelf thumbnail below 10,000 bytes · The ten heaviest originals · A deterministic emission rule · Quality and reproduction |
| `research/cartography/fictional-constraints.json` | 226.8 KiB | JSON keys: title, targets[35], summary, confidence, scope, conventions{4}, collections{19}, edges[55], lexicalScreen{7}, citations[25] |
| `research/cartography/fictional-constraints.md` | 19.3 KiB | What the journey actually measures · Evidence and coverage · Two apparent conflicts · Collation by collection · The Lord of the Rings · A Song of Ice and Fire · The Wheel of Time · Malazan |
| `research/cartography/map-audit.json` | 422.3 KiB | JSON keys: title, targets[74], summary, confidence, scope, evidence{4}, conventions{7}, evidencePaths[2], inventory{8}, signalCounts{1} |
| `research/cartography/map-audit.md` | 7.4 KiB | Which map distances survive a change of frame? · What was tested · Diagnostic measurements · Literary checks · Expansion handoff |
| `research/chronology/order-annalists.json` | 12.9 KiB | JSON keys: title, targets[3], summary, confidence, scope, evidenceKey{4}, sources[11], citations[11], claims[9], projections[2] |
| `research/chronology/order-annalists.md` | 7.1 KiB | Whose past can an annalist recover? · Two views of a contradiction · Evidence by passage · Tests · Source key |
| `research/chronology/sequences.json` | 78.2 KiB | JSON keys: title, targets[28], confidence, summary, snapshot, evidence, encoding, sheets{28} |
| `research/chronology/sequences.md` | 4.4 KiB | Selection and position concordance · chronicles and braids · Read this as a concordance |
| `research/craft/engraving-and-relief.json` | 84.3 KiB | JSON keys: title, targets[74], summary, confidence, sources[28], citations[28], conventions{3}, observations[20], techniques[10], styles[12] |
| `research/craft/engraving-and-relief.md` | 11.7 KiB | Reading a slope, a sounding, a star and a cut · Land and light · An engraved town needs two kinds of line · Sea and bearing · A pole, a field and a generated sky · Where the knife passes · Proposed use of installed styles |
| `research/diagrams-v3/minard.json` | 44.9 KiB | JSON keys: title, summary, confidence, targets[3], baseline, citations[9], grammar, number, schema{5}, datasets[3] |
| `research/diagrams-v3/minard.md` | 6.4 KiB | When a narrowing ribbon means rescue · Read the three fixtures · Compilation and drawing |
| `research/genealogy/form-windows.json` | 49.1 KiB | JSON keys: title, targets[18], confidence, summary, semantics, windows[18], inventory[18] |
| `research/genealogy/form-windows.md` | 5.3 KiB | Book filters for names, offices and transformations · How to apply these windows |

**Additional linked research files (34, grouped by directory):**
- `research/genealogy/`: `ranks.json`, `ranks.md`
- `research/improvements/`: `backlog.json`, `backlog.md`, `citations.json`, `citations.md`, `companions.json`, `companions.md`, `geographic-audit.json`, `geographic-audit.md`, `selection.json`, `selection.md`
- `research/methodology/`: `cyclic-genealogies.json`, `cyclic-genealogies.md`
- `research/scenes/`: `malazan.json`, `malazan.md`
- `research/studies-v2/`: `catalogues.json`, `catalogues.md`
- `research/ui-presentation/`: `controls.json`, `controls.md`, `labels-and-export.json`, `labels-and-export.md`, `linked-navigation.json`, `linked-navigation.md`
- `research/unification/`: `comparisons.json`, `comparisons.md`, `registry.json`, `registry.md`
- `research/unification-deep/`: `atlases-reading.json`, `atlases-reading.md`
- `research/verification/`: `citation-oracles.json`, `citation-oracles.md`, `kingdoms-oracles.json`, `kingdoms-oracles.md`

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
   - Example query for this group: `https://thunder.api.overdrive.com/v2/libraries/lapl/media?query=Forge%20of%20Darkness%20Steven%20Erikson` (inspect `formats[].sample.href`). Repeat per title in Section 2.
4. **Author & publisher primary archives**: check author websites, Goodreads author blog posts (`goodreads.com/author_blog_posts/` — ALLOWED; never `goodreads.com/book/show/`), publisher PDF extracts (Tor/Macmillan, Orbit, Penguin, Bloomsbury, Waterstones), printed appendices/maps/glossaries (use copyrighted maps ONLY to verify cardinal relations — NEVER trace their outlines), and authoritative long-form rereads or specialized wikis corroborated against two sources and verified chapter numbers.
5. **Unlinked printed citations & anti-piracy law**: Plain printed citations (`Author, Title (Publisher, Year), ch. X, “Chapter Title”`) are 100% valid in `geography.sources`, `book-*.json`, `plate.sources`, and `work.field`. NEVER link to unlicensed whole-text copy hosts (`lib.ru`, `readli.net`, `wrouesnel.com`, `hushbugger.github.io`, etc. — banned by `tests/unlinked-sources.test.js`). Never quote more than a few words.
6. **Honest reading-access ceiling**: If public samples, indexed snippets, and corroborated primary sources cannot establish the later chapters or ending of a volume, do **NOT** guess or fabricate — document the exact missing chapters and searches attempted in `.scratch/report.md`.

### 3.4 Exact Blocked-Citation Eradication Hit-List

**EVERY SINGLE ONE of the 113 blocked citation file occurrence(s) below MUST be eradicated** (zero remaining occurrences of `supersummary.com`, `litcharts.com`, `sparknotes.com`, `shmoop.com`, `gradesaver.com`, `en.wikipedia.org`, `reddit.com`, or `goodreads.com/book/show/`):

| Scope | Exact File & Index | Blocked Domain(s) | Current Source String |
| --- | --- | --- | --- |
| Sheet `malazan` | data/malazan/fallen-06.json (“The Bonehunters”) -> sources[1] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1lnvp1g/` |
| Sheet `malazan` | data/malazan/fallen-06.json (“The Bonehunters”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Bonehunters` |
| Sheet `malazan` | data/malazan/fallen-07.json (“Reaper’s Gale”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1lpbjnp/` |
| Sheet `malazan` | data/malazan/fallen-08.json (“Toll the Hounds”) -> sources[1] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ls1du3/` |
| Sheet `malazan` | data/malazan/fallen-09.json (“Dust of Dreams”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1lubtfm/` |
| Sheet `malazan` | data/malazan/fallen-10.json (“The Crippled God”) -> sources[1] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1lyfr33/` |
| Sheet `malazan` | data/malazan/witness-01.json (“The God Is Not Willing”) -> sources[11] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1nav861/` |
| Sheet `malazan` | data/malazan/witness-01.json (“The God Is Not Willing”) -> sources[12] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1navzwi/` |
| Sheet `malazan` | data/malazan/witness-01.json (“The God Is Not Willing”) -> sources[13] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ng5axn/` |
| Sheet `malazan` | data/malazan/witness-01.json (“The God Is Not Willing”) -> sources[14] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1e0pjm8/` |
| Sheet `malazan` | data/malazan/witness-03.json (“Legacies of Betrayal”) -> sources[4] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1xvbeqt/high_praise_for_legacies_of_betrayal/` |
| Sheet `malazan` | data/malazan/witness-03.json (“Legacies of Betrayal”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1wteha3/legacies_of_betrayal_megathread/` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[1] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1cwphit` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1degkm9/forge_of_darkness_chapter_20_summary/` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[8] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1dagbjt` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[9] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ddrgqe` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[13] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d9npzb` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[17] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d2ydns` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[18] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d853oq` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[23] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d2uugs` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-01.json (“Forge of Darkness”) -> sources[34] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ddj5qu` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[2] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1iug8ld` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ixay6j/fall_of_light_chapter_26_summary/` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[10] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1fuq2bi` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[11] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1eyu4be` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[14] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ibm15y/fall_of_light_chapter_16_summary/` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[17] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ies2uk` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[18] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1i2zzjl` |
| Sheet `kharkanas` | data/kharkanas/kharkanas-02.json (“Fall of Light”) -> sources[20] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ewm2a1` |
| Sheet `malazan-genealogy` | data/malazan-genealogy/geography.json -> sources[37] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/House_of_Chains` |
| Sheet `malazan-genealogy` | data/malazan-genealogy/lineages.json (“Lineages & Key Threads”) -> sources[41] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/House_of_Chains` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Malazan_Book_of_the_Fallen` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Novels_of_the_Malazan_Empire` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Kharkanas_Trilogy` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Path_to_Ascendancy` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_God_Is_Not_Willing` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[26] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kellanved%27s_Reach` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[39] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Healthy_Dead` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[47] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/House_of_Chains` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[49] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Midnight_Tides` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[51] | `supersummary.com` | `https://www.supersummary.com/gardens-of-the-moon/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[52] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gardens_of_the_Moon` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[53] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Deadhouse_Gates` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[54] | `supersummary.com` | `https://www.supersummary.com/memories-of-ice/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[56] | `supersummary.com` | `https://www.supersummary.com/deadhouse-gates/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[58] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Bonehunters` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[61] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Return_of_the_Crimson_Guard` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[64] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Reaper%27s_Gale` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[69] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Orb_Sceptre_Throne` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[77] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crippled_God` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[86] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d7emqr` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[87] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ixay6j/fall_of_light_chapter_26_summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[88] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/128w8pu` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[90] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1gwpbws` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[91] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/95wv3b/timeline_of_the_malazan_saga/` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[92] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/12gyozi` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[93] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1avik20` |
| Sheet `malazan-timeline` | data/malazan-timeline/geography.json -> sources[110] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1e0pjm8` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-01-forge-of-darkness.json (“Forge of Darkness”) -> sources[4] | `supersummary.com` | `https://www.supersummary.com/gardens-of-the-moon/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-01-forge-of-darkness.json (“Forge of Darkness”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gardens_of_the_Moon` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-01-forge-of-darkness.json (“Forge of Darkness”) -> sources[7] | `supersummary.com` | `https://www.supersummary.com/memories-of-ice/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-01-forge-of-darkness.json (“Forge of Darkness”) -> sources[11] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d7emqr` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-02-fall-of-light.json (“Fall of Light”) -> sources[2] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ixay6j/fall_of_light_chapter_26_summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-02-fall-of-light.json (“Fall of Light”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/128w8pu` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-03-dancers-lament.json (“Dancer’s Lament”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kellanved%27s_Reach` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-03-dancers-lament.json (“Dancer’s Lament”) -> sources[13] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1gwpbws` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-03-dancers-lament.json (“Dancer’s Lament”) -> sources[14] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/95wv3b/timeline_of_the_malazan_saga/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-05-kellanveds-reach.json (“Kellanved’s Reach”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Kellanved%27s_Reach` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-05-kellanveds-reach.json (“Kellanved’s Reach”) -> sources[4] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/12gyozi` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-05-kellanveds-reach.json (“Kellanved’s Reach”) -> sources[5] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1avik20` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-08-blood-follows.json (“Blood Follows”) -> sources[8] | `supersummary.com` | `https://www.supersummary.com/memories-of-ice/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-08-blood-follows.json (“Blood Follows”) -> sources[11] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Healthy_Dead` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-11-the-healthy-dead.json (“The Healthy Dead”) -> sources[2] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Healthy_Dead` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-12-midnight-tides.json (“Midnight Tides”) -> sources[4] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Midnight_Tides` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-13-gardens-of-the-moon.json (“Gardens of the Moon”) -> sources[1] | `supersummary.com` | `https://www.supersummary.com/gardens-of-the-moon/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-13-gardens-of-the-moon.json (“Gardens of the Moon”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Gardens_of_the_Moon` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-13-gardens-of-the-moon.json (“Gardens of the Moon”) -> sources[5] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/House_of_Chains` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-13-gardens-of-the-moon.json (“Gardens of the Moon”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Bonehunters` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-13-gardens-of-the-moon.json (“Gardens of the Moon”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Reaper%27s_Gale` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-13-gardens-of-the-moon.json (“Gardens of the Moon”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crippled_God` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-14-deadhouse-gates.json (“Deadhouse Gates”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Deadhouse_Gates` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-14-deadhouse-gates.json (“Deadhouse Gates”) -> sources[2] | `supersummary.com` | `https://www.supersummary.com/deadhouse-gates/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-15-memories-of-ice.json (“Memories of Ice”) -> sources[3] | `supersummary.com` | `https://www.supersummary.com/memories-of-ice/summary/` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-16-house-of-chains.json (“House of Chains”) -> sources[3] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/House_of_Chains` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-16-house-of-chains.json (“House of Chains”) -> sources[7] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Bonehunters` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-16-house-of-chains.json (“House of Chains”) -> sources[10] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Reaper%27s_Gale` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-16-house-of-chains.json (“House of Chains”) -> sources[13] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crippled_God` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-17-the-bonehunters.json (“The Bonehunters”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Bonehunters` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-21-return-of-the-crimson-guard.json (“Return of the Crimson Guard”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Return_of_the_Crimson_Guard` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-22-reapers-gale.json (“Reaper’s Gale”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Reaper%27s_Gale` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-25-orb-sceptre-throne.json (“Orb Sceptre Throne”) -> sources[0] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Orb_Sceptre_Throne` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-27-the-crippled-god.json (“The Crippled God”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_Crippled_God` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-30-the-god-is-not-willing.json (“The God Is Not Willing”) -> sources[1] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/The_God_Is_Not_Willing` |
| Sheet `malazan-timeline` | data/malazan-timeline/vol-30-the-god-is-not-willing.json (“The God Is Not Willing”) -> sources[3] | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1e0pjm8` |
| Sheet `malazan-cosmology` | data/malazan-cosmology/geography.json -> sources[6] | `en.wikipedia.org` | `https://en.wikipedia.org/wiki/Malazan_Book_of_the_Fallen` |
| Plate `dancers-lament` | data/plates/malazan.json -> dancers-lament.sources[0] (1-based #1; cited by #1 (Before Li Heng: A second visitor), #3 (Escape: An improbable name), #5 (Second day: A scene of loss), #6 (Inside the city: A trap), #8 (A return: An alert rescuer)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1gwpbws` |
| Plate `dancers-lament` | data/plates/malazan.json -> dancers-lament.sources[3] (1-based #4; cited by #7 (Recovery: An unexpected refuge)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1gwpbws/my_review_of_dancers_lament/` |
| Plate `deadhouse-gates` | data/plates/malazan.json -> deadhouse-gates.sources[4] (1-based #5; cited by #10 (Chapter 21 · close: Witness to loss)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/12ddugw` |
| Plate `dust-of-dreams` | data/plates/malazan.json -> dust-of-dreams.sources[8] (1-based #9; cited by no event row) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/hp92cy` |
| Plate `fall-of-light` | data/plates/malazan.json -> fall-of-light.sources[0] (1-based #1; cited by #1 (Chapter 14: A watcher at the fort), #2 (Chapter 14 · change: A name given)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1i2zzjl/fall_of_light_chapter_14_summary/` |
| Plate `fall-of-light` | data/plates/malazan.json -> fall-of-light.sources[1] (1-based #2; cited by #3 (Chapter 25: After battle)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1iuh0z7` |
| Plate `fall-of-light` | data/plates/malazan.json -> fall-of-light.sources[2] (1-based #3; cited by #4 (Chapter 26: A second throne), #5 (Ceremony: A public claim), #7 (Last meeting: A death offstage from court)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ixay6j/fall_of_light_chapter_26_summary/` |
| Plate `fall-of-light` | data/plates/malazan.json -> fall-of-light.sources[3] (1-based #4; cited by #6 (After the ceremony: Waiting alone)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/128w8pu` |
| Plate `forge-of-darkness` | data/plates/malazan.json -> forge-of-darkness.sources[1] (1-based #2; cited by #2 (Chapter 14 · escort: Smoke above the forest), #3 (Chapter 14 · remainder: Cryl’s charge), #4 (Arrival: The threshold), #6 (Discovery: What remains)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1d7emqr` |
| Plate `house-of-chains` | data/plates/malazan.json -> house-of-chains.sources[3] (1-based #4; cited by #8 (Chapter 26 · report: An incomplete truth)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/x3v7a1/the_new_readers_malazan_readalong_house_of_chains/` |
| Plate `kellanveds-reach` | data/plates/malazan.json -> kellanveds-reach.sources[3] (1-based #4; cited by no event row) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/12gyozi` |
| Plate `return-of-the-crimson-guard` | data/plates/malazan.json -> return-of-the-crimson-guard.sources[3] (1-based #4; cited by #5 (Second danger: Too late to warn)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1epz2pz` |
| Plate `the-god-is-not-willing` | data/plates/malazan.json -> the-god-is-not-willing.sources[1] (1-based #2; cited by #3 (Chapter 6: Disoriented), #4 (Chapter 6 · introduction: A father named), #5 (Chapter 6 · another conversation: A separate warning)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1ng49xo` |
| Plate `the-god-is-not-willing` | data/plates/malazan.json -> the-god-is-not-willing.sources[3] (1-based #4; cited by #7 (Chapters 19–21: Two engagements)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1e0pjm8` |
| Plate `toll-the-hounds` | data/plates/malazan.json -> toll-the-hounds.sources[2] (1-based #3; cited by #3 (Chapter 10: Colour and cover), #4 (Chapter 10 · conjecture: Red grass)) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/sg7w4v/toll_the_hounds_is_incredible_first_time_readers/` |
| Work `fall-of-light` field | data/works/malazan.json -> fall-of-light.field (“Kinds and names”) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1i2zzjl/fall_of_light_chapter_14_summary/` |
| Work `dancers-lament` field | data/works/malazan.json -> dancers-lament.field (“Encounters and relationships”) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/1gwpbws/my_review_of_dancers_lament/` |
| Work `toll-the-hounds` field | data/works/malazan.json -> toll-the-hounds.field (“Descent and its limits”) | `reddit.com` | `https://www.reddit.com/r/Malazan/comments/sg7w4v/toll_the_hounds_is_incredible_first_time_readers/` |

**Replacement Law:** Never replace a blocked plot citation with a bare publisher blurb or catalogue listing that fails to substantiate the claim. Verify each citing event/stop/claim against a primary edition or authoritative witness; if a specific claim cannot be corroborated, qualify it honestly or omit the unsupported claim and log it in `.scratch/report.md`.

### 3.5 Mandatory Pre-Edit Evidence Ledger

Before editing any generator, JSON file, or `patches/malazan.json`, create `.scratch/malazan/evidence.md` using the table schema in `PROTOCOL.md` §2.5. For this group's deficits, expect at least **~184 verified evidence rows** tracing every added/repaired place, stop, visit, event, edge, structure cluster, diagram layer entry, plate event, and replaced citation directly to a primary edition + exact locator.

## 4. Visual Deliverables Blueprint (Number, Type, Floors & Quality)

### 4.1 Visual Portfolio Summary

Total visual deliverables in this group: **7 atlas sheet(s)** (**5 failing**, **2 passing to protect**) + **10 flagged volume plate(s)** + **0 Wave-3 volume plate candidate(s)**.

| Sheet ID | Archetype | Origin | Status / Priority | Current `dirBytes` | Hard `p25` Floor | Family `p50` | Depth Score | Weak URLs | Action Required |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| `malazan` | `land` | `orig` | **P2 (thin)** | `845,844 B` | `74,602 B` | `135,825 B` | `0.967` | 12 | 3 deficit(s): coastVertices: 4 < 5; weak_citation: en.wikipedia.org; … |
| `kharkanas` | `land` | `orig` | **P1 (thin)** | `72,908 B` | `74,602 B` | `135,825 B` | `0.920` | 17 | 3 deficit(s): sources: 3 < 5; dirBytes: 72908 < historical p25 74602; … |
| `necromancers` | `elevation` | `orig` | PASS | `375,762 B` | `203,295 B` | `292,050 B` | `1.000` | 0 | Protect from regression |
| `malazan-genealogy` | `genealogy` | `orig` | **P2 (thin)** | `91,445 B` | `40,861 B` | `55,608 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `malazan-timeline` | `timeline:chronicle` | `orig` | **P2 (thin)** | `137,248 B` | `53,907 B` | `68,539 B` | `1.000` | 27 | 3 deficit(s): weak_citation: en.wikipedia.org; weak_citation: reddit.com; … |
| `malazan-cosmology` | `diagram:cosmology` | `orig` | **P2 (thin)** | `39,388 B` | `23,148 B` | `29,005 B` | `1.000` | 1 | 1 deficit(s): weak_citation: en.wikipedia.org |
| `malazan-chain-flow` | `diagram:flow` | `orig` | PASS | `36,296 B` | `23,148 B` | `29,005 B` | `1.000` | 0 | Protect from regression |

### 4.2 Failing Atlas Sheets — Exhaustive Per-Sheet Specifications

#### Sheet 1 of 5: `kharkanas` — Kurald Galain (P1, `land`)

- **Directory:** `data/kharkanas/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.920` | **Size Band:** `belowP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** The holds along the Dorssan Ryl follow the regional map in the Kharkanas novels. The western margin compresses the way across the Bareth Solitude toward Jaghut country. Locations beyond Kurald Galain, camps and field positions are schematic.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `72,908 B` | **`74,602 B`** (p50: `135,825 B`) | **+1,694 B needed** | **FAIL** |
| `routes` | `116` | `>= 8` | ok | PASS |
| `stops` | `260` | `>= 40` | ok | PASS |
| `passages` | `21` | `>= 18` | ok | PASS |
| `sources` | `3` | `>= 5` | **+2 needed** | **FAIL** |
| `relief` | `18` | `>= 6` | ok | PASS |
| `coastVertices` | inland (0 coast polygons) | `>= 5` if coastal | n/a | PASS |
| `weak` blocked URLs | `17` | `0` | **remove 17 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `sources: 3 < 5`
- `dirBytes: 72908 < historical p25 74602`
- `weak_citation: reddit.com`

**Current Content Inventory:** places/settlements: 25 (8 major) · estimates: 19 · regions: 10 · titles: 10 · details: 18 · rivers: 3, hills: 4, ridges: 11.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `kharkanas-01.json` | Forge of Darkness | 60 | 142 | 0 | 38 | **NO `route.visits` — add cited visits** |
| `kharkanas-02.json` | Fall of Light | 56 | 118 | 0 | 21 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `kharkanas` (4 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`2`): 15 of 60 in “Forge of Darkness”: Olar Ethil, Gothos, Nerys Drukorlat, Wreneck, Sukul Ankhadu, Rancept, Ivis, Envy and 7 more ; 23 of 56 in “Fall of Light”: Syntara, Sheltatha Lore, Sagander, Mother Dark, Grizzin Farl, Orfantal, Sandalath Drukorlat, Korlat and 15 more
- **LOOK: Place no journey visits** (`1`): 13 places: “Sedis”, “Delack”, “Bahann”, “Esthala”, “Durav”, “Purake Hold”, “Dreth”, “Vanut Hold” and 5 more
- **LOOK: Jargon** (`1`): “witness” in 1 place: the note of “Grizzin Farl” in “Forge of Darkness”

**Visual Quality & Composition Standard for `kharkanas` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `kharkanas`:**
1. **Eradicate all 17 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/malazan.json`.
2. **Expand primary bibliography (+2 minimum, from 3 to >=5 distinct normalized entries in `geography.sources`)**: cite specific primary editions, volumes, chapters, appendices, or authoritative archives actually used by the sheet's stops, events, and claims.
3. **Meet hard historical `p25` byte floor (+1,694 B minimum, from 72,908 B to >=74,602 B; comfortable quality target ~82,063 B)**: achieve this **exclusively** through substantive researched scenes, full-arc character/campaign routes with cited `route.visits`, curved `passages`, grounded physical terrain (`rivers`/`hills`/`ridges`), organic coastlines, and primary bibliography — **NEVER** via whitespace, padding, duplicate entries, or verbose filler prose.
4. **Add grounded `route.visits` on 2 volume(s) currently lacking visit callouts** (“Forge of Darkness”, “Fall of Light”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (4 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 2 of 5: `malazan` — The Malazan World (P2, `land`)

- **Directory:** `data/malazan/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `0.967` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Cartographic Map (`land`, non-survey)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `treasure-island`, `solar-blue-green`, `red-rising-mercury`, `martin-fierro` (419,884 B)
- **Current Sheet Note:** Regional book maps supply local geography, including Sky Tower in the Tower Sea and the pilgrim crossing of Otataral Island. Adam Whitehead’s reading of Steven Erikson’s sketch guides the world layout. Wu is a reader nickname. Enlarged heartlands, island chains and compressed seas have no common distance scale. All pos…

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `845,844 B` | **`74,602 B`** (p50: `135,825 B`) | meets p25 | PASS |
| `routes` | `1390` | `>= 8` | ok | PASS |
| `stops` | `3644` | `>= 40` | ok | PASS |
| `passages` | `129` | `>= 18` | ok | PASS |
| `sources` | `27` | `>= 5` | ok | PASS |
| `relief` | `113` | `>= 6` | ok | PASS |
| `coastVertices` (min polygon) | `4` (95 polygons) | `>= 5` per polygon | **+1 vertices on boxy polygon(s)** | **FAIL** |
| `weak` blocked URLs | `12` | `0` | **remove 12 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `coastVertices: 4 < 5`
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`

**Current Content Inventory:** places/settlements: 80 (15 major) · estimates: 257 · regions: 27 · titles: 92 · details: 91 · rivers: 57, hills: 0, ridges: 56.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `fallen-01.json` | Gardens of the Moon | 58 | 150 | 0 | 21 | **NO `route.visits` — add cited visits** |
| `fallen-02.json` | Deadhouse Gates | 70 | 414 | 0 | 37 | **NO `route.visits` — add cited visits** |
| `fallen-03.json` | Memories of Ice | 82 | 377 | 0 | 33 | **NO `route.visits` — add cited visits** |
| `fallen-04.json` | House of Chains | 90 | 272 | 0 | 40 | **NO `route.visits` — add cited visits** |
| `fallen-05.json` | Midnight Tides | 61 | 174 | 0 | 32 | **NO `route.visits` — add cited visits** |
| `fallen-06.json` | The Bonehunters | 122 | 399 | 0 | 39 | **NO `route.visits` — add cited visits** |
| `fallen-07.json` | Reaper’s Gale | 93 | 168 | 0 | 28 | **NO `route.visits` — add cited visits** |
| `fallen-08.json` | Toll the Hounds | 87 | 170 | 0 | 28 | **NO `route.visits` — add cited visits** |
| `fallen-09.json` | Dust of Dreams | 102 | 223 | 0 | 26 | **NO `route.visits` — add cited visits** |
| `fallen-10.json` | The Crippled God | 107 | 212 | 0 | 19 | **NO `route.visits` — add cited visits** |
| `empire-01.json` | Night of Knives | 34 | 70 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `empire-02.json` | Return of the Crimson Guard | 48 | 119 | 0 | 32 | **NO `route.visits` — add cited visits** |
| `empire-03.json` | Stonewielder | 39 | 88 | 0 | 23 | **NO `route.visits` — add cited visits** |
| `empire-04.json` | Orb Sceptre Throne | 45 | 82 | 0 | 29 | **NO `route.visits` — add cited visits** |
| `empire-05.json` | Blood and Bone | 39 | 109 | 0 | 25 | **NO `route.visits` — add cited visits** |
| `empire-06.json` | Assail | 38 | 130 | 0 | 20 | **NO `route.visits` — add cited visits** |
| `path-01.json` | Dancer’s Lament | 33 | 45 | 0 | 17 | **NO `route.visits` — add cited visits** |
| `path-02.json` | Deadhouse Landing | 35 | 75 | 0 | 19 | **NO `route.visits` — add cited visits** |
| `path-03.json` | Kellanved’s Reach | 39 | 65 | 0 | 26 | **NO `route.visits` — add cited visits** |
| `path-04.json` | Forge of the High Mage | 45 | 74 | 0 | 25 | **NO `route.visits` — add cited visits** |
| `witness-01.json` | The God Is Not Willing | 56 | 126 | 0 | 16 | **NO `route.visits` — add cited visits** |
| `witness-02.json` | No Life Forsaken | 41 | 54 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `witness-03.json` | Legacies of Betrayal | 26 | 48 | 0 | 6 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `malazan` (26 total — fix these exact items during your edit):**
- **LOOK: Journey with one stop** (`23`): 25 of 58 in “Gardens of the Moon”: Dujek Onearm, Tayschrenn, Gamet, Tavore Paran, Caladan Brood, Silanah, Baruk, Rallick Nom and 17 more ; 14 of 70 in “Deadhouse Gates”: Blistig, T’amber, Gamet, Beneth, Mebra, Sha’ik Elder, Leoman, Karsa Orlong and 6 more ; 11 of 82 in “Memories of Ice”: Brukhalian, Karnadas, Lanas Tog, Duiker, Baruk, Raest, Rallick Nom, Vorcan and 3 more *(+20 more — run `tools/review.js` for full list)*
- **LOOK: Place no journey visits** (`1`): 24 places: “Dosin Pali”, “Falair”, “Walk”, “Quon”, “Nathilog”, “Elingarth”, “Refuge”, “Bluerose” and 16 more
- **LOOK: Jargon** (`2`): “regime” in 1 place: the note of “Urko Crust” in “Kellanved’s Reach” ; “witness” in 7 places: the note of “The Guild contract” in “Gardens of the Moon”, the note of “Kartool city guard” in “The Bonehunters”, the

**Visual Quality & Composition Standard for `malazan` (`land`):**
- Let the land fill the `1400×960` frame (14-unit margin) so the principal journey runs along the longest diagonal. Place cartouche (`~320×160`, `>=30` units clear of labels) and compass over open sea or bare corner; omit compass/scale bar for invented lands that specify none and explain why in `geography.note`.
- Hard structural floors: `routes >= 8`, `stops >= 40`, `passages >= 18`, `sources >= 5`, `relief >= 6` (distinct grounded `rivers`, `hills`, `ridges`), `coastVertices >= 5` distinct points per coast polygon (avoid boxy or egg-shaped outlines — shape organic headlands/bays), AND hard byte floor `dirBytes >= 74,602 B` (median `135,825 B`).
- Real-world ground: Use projected coordinates (`tools/kit/map.js`, `conic` or `polar` for wide regions — never raw lon/lat flat grids), cite gazetteers, and display the historical/textual names the work uses. Invented ground: satisfy every textual bearing, distance, and travel-time constraint, mark invented geometry as `estimate`, and explain in `geography.note`.
- Physical geography must serve the narrative: rivers run from highlands to sea, passes cut through real ranges, harbours sit in bays, and frontiers fade off the sheet edge where the book stops knowing the world.
- Journeys: Distinct character/campaign/subplot routes across ALL volumes (`>2` stops with `>1` distinct stop, or 2 stops with distinct cited `visits` locators), routed along curved `passages` round capes and over passes (never straight across seas or peaks). Populate `route.visits` with stable `id`, exact `locator`, `<45`-word present-tense `note`, and valid 0-based `refs`.
- Typography hierarchy: country/sea `18–30`, regions/rivers/ranges `12–18` angled along feature, numbered captions `12` (`<=7` words), minimum readable type `11`. Use `minZoom: 1.5–2.5` for dense clusters and `panels` for multi-scale insets.

**Exact Remediation Actions for `malazan`:**
1. **Eradicate all 12 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/malazan.json`.
2. **Refine boxy coastline polygon(s)** (minimum polygon currently has `4` distinct vertices < `5`): reshape coastlines into organic headlands, bays, and estuaries with `>= 5` distinct vertices per polygon (use real projected coast data for real-world geography or `tools/kit` `rough` curves for invented coasts).
3. **Protect hard `p25` byte floor**: currently `845,844 B >= 74,602 B`. Keep top-level JSON bytes strictly `>= 74,602 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 23 volume(s) currently lacking visit callouts** (“Gardens of the Moon”, “Deadhouse Gates”, “Memories of Ice”, “House of Chains”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (26 total: Journey with one stop, Place no journey visits, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 3 of 5: `malazan-cosmology` — Malazan · Warrens & Deck of Dragons (P2, `diagram:cosmology`)

- **Directory:** `data/malazan-cosmology/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Analytical Diagram (`diagram:cosmology`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `malazan-chain-flow`, `mrs-dalloway-mandala`, `monte-cristo-board`
- **Current Subtitle:** Planar Ontology, Shattered Realms & High House Ascendant Architecture · Malazan Book of the Fallen
- **Current Sheet Note:** Maps the concentric planar ontology of K’rul’s Warrens (from the Outer Abyss of Chaos through Starvald Demelain and the Seven Elder Holds to mortal Paths and shattered Emurlahn shards) alongside the complete Deck of Dragons High House seat matrix across Steven Erikson’s ten-volume Malazan Book of the Fallen (1154–1168 …

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `39,388 B` | **`23,148 B`** (p50: `29,005 B`) | meets p25 | PASS |
| `dirBytes` (structural) | `39,388 B` | `>= 20,480 B` *(note: p25 `23,148 B` is stricter)* | ok | PASS |
| `sources` | `7` | `>= 4` | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Required `geography.spec` Layers for `diagram:cosmology` (ZERO empty layers permitted):**

| Layer Path | Role | Current | Floor | Status | Semantic Purpose |
| --- | --- | ---: | ---: | --- | --- |
| `astrolabe.rings` | Support | `2` | `>= 1` | PASS | Concentric cosmological spheres/planes of the world model (minimum 1; aim for 3–6). |
| `astrolabe.nodes` | **Core** | `13` | `>= 4` | PASS | CORE (>=4): Named entities, realms, or phenomena positioned on their verified cosmological rings. |
| `spine.steps` | Support | `5` | `>= 1` | PASS | Ordered vertical/linear cosmological or narrative progression steps beside the astrolabe (minimum 1). |
| `matrix.rows` | Support | `7` | `>= 1` | PASS | CORE (>=4): Distinct structural categories, realms, or factions forming matrix rows. |
| `matrix.columns` | Support | `7` | `>= 1` | PASS | CORE (>=4): Distinct attributes, eras, or system axes forming matrix columns. |
| `legend` | Support | `3` | `>= 1` | PASS | Visual key explaining symbols, ring meanings, and edge types (minimum 1). |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** top-level spec keys: 7, populated layers: 6/6.

**Current `tools/review.js` Findings on `malazan-cosmology` (6 total — fix these exact items during your edit):**
- **LOOK: Long caption** (`2`): “Planar Ontology, Shattered Realms & High House Ascendant…” is 13 words ; “Planar Ontology, Shattered Realms & High House Ascendant…” is 13 words
- **LOOK: Jargon** (`4`): “canonical” in 1 place: the panelSubtitle of “Malazan · Warrens & Deck of Dragons” ; “matrix” in 2 places: the sheet’s note, “MATRIX” ; “ontological” in 1 place: the panelSubtitle of “Malazan · Warrens & Deck of Dragons” *(+1 more — run `tools/review.js` for full list)*

**Visual Quality & Composition Standard for `malazan-cosmology` (`diagram:cosmology`):**
- Declarative AtlasScene v3 renderer (`atlas/render/diagram-*.js`) enforcing 100% SVG/Canvas2D parity across Folio, Obsidian, and Ink themes on the `1400×960` grid.
- Hard floors: `dirBytes >= 23,148 B` (exceeds both 20 KiB structural floor and historical p25; median `29,005 B`), `sources >= 4`, AND **ALL required `geography.spec` layers populated** (core layers `>= 4`, supporting layers `>= 1`, zero empty arrays!).
- Epistemic & textual fidelity: Every single entry in every layer must carry an accurate primary-text locator, plain present-tense prose (`<45` words, curly quotes, zero meta-jargon like "witnesses"/"liminal nexus"/"canonical sequence"), and verified `refs`. Never manufacture fake numeric metrics or ungrounded axes.
- Visual & interactive quality: Zero truncated labels (`…`), zero overlapping text/cards, zero lines piercing unrelated cards, legible type (`>=11` target, hard floor `>=7`), balanced density across all 4 quadrants, and working interactive controls (scrubber / lenses / focus / `?item=<id>` callouts checked via `tools/lint-canon.js` and `tools/preview.py --reader`).
- Anti-patterns to reject: Tables masquerading as diagrams, repetitive boilerplate copy across cells/nodes, bloated legends overshadowing the main graphic, or thin single-chapter coverage for a full work/series.

**Exact Remediation Actions for `malazan-cosmology`:**
1. **Eradicate all 1 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/malazan.json`.
2. **Protect hard `p25` byte floor**: currently `39,388 B >= 23,148 B`. Keep top-level JSON bytes strictly `>= 23,148 B` while executing all citation/structural/visual upgrades.
3. **Clean up existing `tools/review.js` findings (6 total: Long caption, Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 4 of 5: `malazan-genealogy` — Malazan · Genealogy (P2, `genealogy`)

- **Directory:** `data/malazan-genealogy/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Family Tree & Lineage Sheet (`genealogy`)
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `dune-genealogy`, `asoiaf-genealogy`, `gormenghast-genealogy`, `red-rising-genealogy` (87,712 B)
- **Current Sheet Note:** Dancer becomes Cotillion and Kellanved becomes Shadowthrone. Each has a single card. Separate links show possession, adoption and the souls in Silverfox. The two Nimanders and the three people named Felisin belong to different generations.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `91,445 B` | **`40,861 B`** (p50: `55,608 B`) | meets p25 | PASS |
| `routes` | `8` | `>= 4` | ok | PASS |
| `stops` | `55` | `>= 20` | ok | PASS |
| `sources` | `97` | `>= 6` | ok | PASS |
| `dirBytes` (structural) | `91,445 B` | `>= 28,672 B` *(note: p25 `40,861 B` is stricter)* | ok | PASS |
| `weak` blocked URLs | `1` | `0` | **remove 1 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`

**Current Content Inventory:** nodes: 60, unions: 3, houses: 11, edges: 45.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `lineages.json` | Lineages & Key Threads | 8 | 55 | 0 | 93 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `malazan-genealogy` (3 total — fix these exact items during your edit):**
- **LOOK: Jargon** (`3`): “regime” in 1 place: the context of “Tehol the Only” ; “tapestry” in 1 place: the note of “Uruth Sengar” ; “witness” in 3 places: the note of “Felisin Younger”, the note of “Hull Beddict”, the time of “Karsa Orlong” in “Lineages & Key Threads”

**Visual Quality & Composition Standard for `malazan-genealogy` (`genealogy`):**
- Generational tiers read cleanly top-to-bottom (`72–80` units between rows; `110` where marriage bus lines carry labels). Cards `~34` high × `90–150` wide, `>=16` units clear of neighbours (`>=40` across marriage signs), `4–8` house colours, `6–12` `major: true` focal people, epithets of `2–4` concrete words.
- Hard floors: `routes >= 4` real narrative inheritance/succession/rivalry/descent routes, `stops >= 20`, `sources >= 6`, AND hard byte floor `dirBytes >= 40,861 B` (median `55,608 B`; also satisfy rich graph coverage: `nodes >= 24`, `unions >= 3`, `houses >= 4`, `edges >= 11`).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): **every child card MUST sit strictly lower (larger `y`) than BOTH parents**, **1-unit card margin**, **ZERO lines piercing unrelated cards**, **ZERO overlapping cards**, and crossings kept below `10%` of lines by ordering sibling columns thoughtfully BEFORE bending lines with `via`.
- Use `unions` (with clean `busY`) for every couple with children so siblings hang from one shared bar; use `edges` for succession, mentorship, rivalry, adoption, or non-union links. Mark certainty honestly (`canonical`, `inferred`, `disputed`, `false-belief`).
- Dynamic reader contract: Every route MUST carry rich `route.visits` (stable `id`, precise chapter/appendix `locator`, plain `<45`-word narrative `note`, and valid 0-based book-local `refs`) so clicking a visit on the dynamic genealogy callout displays its book citations.
- Anti-patterns to reject: One person duplicated twice, filler servants with no plot links, titles instead of personal names, spoilers hidden in epithets but missing from edges, or lines slashing across unrelated cards.

**Exact Remediation Actions for `malazan-genealogy`:**
1. **Eradicate all 2 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/malazan.json`.
2. **Verify full family topology & geometry**: ensure all major branches, marriages (`unions`), houses, succession/rivalry `edges`, and `route.visits` are complete, and pass `tests/platform.test.js` (`Genealogy and timeline geometry`) with zero card-piercing lines and children strictly below both parents.
3. **Protect hard `p25` byte floor**: currently `91,445 B >= 40,861 B`. Keep top-level JSON bytes strictly `>= 40,861 B` while executing all citation/structural/visual upgrades.
4. **Add grounded `route.visits` on 1 volume(s) currently lacking visit callouts** (“Lineages & Key Threads”): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
5. **Clean up existing `tools/review.js` findings (3 total: Jargon)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

#### Sheet 5 of 5: `malazan-timeline` — Malazan · Timeline (P2, `timeline:chronicle`)

- **Directory:** `data/malazan-timeline/` | **Origin:** `orig` | **Status:** `thin` | **Depth Score:** `1.000` | **Size Band:** `atOrAboveP25`
- **Visual Form:** Long historical or multi-volume chronicle (`timeline:chronicle`): calibrated temporal axis across eras/books without artificial even spacing when the story crowds critical days.
- **Benchmark Model Sheets (preview these FIRST to calibrate quality):** `aeneid-timeline`, `ulysses-timeline`, `dark-timeline`, `hierarchy-timeline` (142,697 B)
- **Current Sheet Note:** Each band has its own scale. Follow the numbered years where the books agree and the named scenes where they do not.

**Hard Floors & Metric Deficit Table:**

| Metric | Current | Hard Release Floor | Gap / Delta | Status |
| --- | ---: | ---: | --- | --- |
| **`dirBytes` (top-level JSON)** | `137,248 B` | **`53,907 B`** (p50: `68,539 B`) | meets p25 | PASS |
| `events` | `73` | `>= 28` | ok | PASS |
| `tracks` | `6` | `>= 3` | ok | PASS |
| `links` | `22` | `>= 4` | ok | PASS |
| `routes / stops` | `39` routes / `122` stops | `routes >= 5` OR `stops >= 40` *(target BOTH)* | meets both | PASS |
| `sources` | `117` | `>= 6` | ok | PASS |
| `weak` blocked URLs | `27` | `0` | **remove 27 blocked URL(s)** | **FAIL** |

**Exact Live `tools/depth.js` Deficits:**
- `weak_citation: en.wikipedia.org`
- `weak_citation: reddit.com`
- `weak_citation: supersummary.com`

**Current Content Inventory:** events: 73, tracks: 6, links: 22.

**Current Per-Volume Coverage on This Sheet:**

| File | Volume Title | Routes | Stops | Cited `route.visits` | Book Sources | Volume Health |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `vol-01-forge-of-darkness.json` | Forge of Darkness | 2 | 8 | 0 | 12 | **NO `route.visits` — add cited visits** |
| `vol-02-fall-of-light.json` | Fall of Light | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-03-dancers-lament.json` | Dancer’s Lament | 2 | 10 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `vol-04-deadhouse-landing.json` | Deadhouse Landing | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-05-kellanveds-reach.json` | Kellanved’s Reach | 1 | 2 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-06-forge-of-the-high-mage.json` | Forge of the High Mage | 1 | 2 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-07-night-of-knives.json` | Night of Knives | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-08-blood-follows.json` | Blood Follows | 2 | 14 | 0 | 19 | **NO `route.visits` — add cited visits** |
| `vol-09-the-lees-of-laughters-end.json` | The Lees of Laughter’s End | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-10-the-wurms-of-blearmouth.json` | The Wurms of Blearmouth | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-11-the-healthy-dead.json` | The Healthy Dead | 1 | 2 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-12-midnight-tides.json` | Midnight Tides | 1 | 3 | 0 | 8 | **NO `route.visits` — add cited visits** |
| `vol-13-gardens-of-the-moon.json` | Gardens of the Moon | 2 | 11 | 0 | 15 | **NO `route.visits` — add cited visits** |
| `vol-14-deadhouse-gates.json` | Deadhouse Gates | 1 | 2 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-15-memories-of-ice.json` | Memories of Ice | 1 | 7 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-16-house-of-chains.json` | House of Chains | 3 | 13 | 0 | 14 | **NO `route.visits` — add cited visits** |
| `vol-17-the-bonehunters.json` | The Bonehunters | 1 | 2 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-18-crackd-pot-trail.json` | Crack’d Pot Trail | 1 | 2 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-19-the-fiends-of-nightmaria.json` | The Fiends of Nightmaria | 1 | 2 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-20-upon-a-dark-of-evil-overlords.json` | Upon a Dark of Evil Overlords | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-21-return-of-the-crimson-guard.json` | Return of the Crimson Guard | 2 | 7 | 0 | 9 | **NO `route.visits` — add cited visits** |
| `vol-22-reapers-gale.json` | Reaper’s Gale | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-23-stonewielder.json` | Stonewielder | 1 | 2 | 0 | 6 | **NO `route.visits` — add cited visits** |
| `vol-24-toll-the-hounds.json` | Toll the Hounds | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-25-orb-sceptre-throne.json` | Orb Sceptre Throne | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-26-dust-of-dreams.json` | Dust of Dreams | 1 | 2 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-27-the-crippled-god.json` | The Crippled God | 1 | 3 | 0 | 2 | **NO `route.visits` — add cited visits** |
| `vol-28-blood-and-bone.json` | Blood and Bone | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-29-assail.json` | Assail | 1 | 2 | 0 | 4 | **NO `route.visits` — add cited visits** |
| `vol-30-the-god-is-not-willing.json` | The God Is Not Willing | 1 | 2 | 0 | 5 | **NO `route.visits` — add cited visits** |
| `vol-31-no-life-forsaken.json` | No Life Forsaken | 1 | 2 | 0 | 3 | **NO `route.visits` — add cited visits** |
| `vol-32-legacies-of-betrayal.json` | Legacies of Betrayal | 1 | 2 | 0 | 5 | **NO `route.visits` — add cited visits** |

**Current `tools/review.js` Findings on `malazan-timeline` (17 total — fix these exact items during your edit):**
- **LOOK: Source never cited** (`5`): 4 entries in geography.sources: 2 https://en.wikipedia.org/wiki/Malazan_Book_of_the_Fallen, 3 https://en.wikipedia.org/wiki/Novels_of_the_Ma ; 2 entries in the sources of “Midnight Tides”: 0 https://malazan.fandom.com/wiki/Timeline, 1 https://us.macmillan.com/books/9780765348814/hou ; 1 entry in the sources of “House of Chains”: 0 https://malazan.fandom.com/wiki/Timeline *(+2 more — run `tools/review.js` for full list)*
- **LOOK: Long caption** (`1`): “Book of the Fallen: Core 10 (1154–1168 BS)” is 8 words
- **LOOK: Long note** (`8`): the note of “Forge of the High Mage · Arc” in “Forge of the High Mage” is 47 words ; the note of “Deadhouse Gates · Arc” in “Deadhouse Gates” is 47 words ; the note of “Upon a Dark of Evil Overlords · Arc” in “Upon a Dark of Evil Overlords” is 46 words *(+5 more — run `tools/review.js` for full list)*
- **LOOK: Jargon** (`2`): “regime” in 4 places: the note of “Rhulad to the Spire”, the note of “Health rules in Quaint”, the note of “Gold for bad habits” and 1 more ; “witness” in 7 places: the readingSegment of “Rant names his father”, the readingSegment of “Flood near Culvern”, the readingSegment of “Jal
- **LOOK: Straight quotes** (`1`): 1 text: “Tellann, Fall & Burn's Sleep”

**Visual Quality & Composition Standard for `malazan-timeline` (`timeline:chronicle`):**
- Hard structural floors: `events >= 28` distinct dated/located events, `tracks >= 3` genuine parallel narrative tracks, `links >= 4` causal/synchronous/flashback cross-links, `routes >= 5` OR `stops >= 40` (**aim for BOTH `routes >= 5` AND `stops >= 40`**), `sources >= 6`, AND hard byte floor `dirBytes >= 53,907 B` (median `68,539 B`).
- Cover the FULL temporal span across ALL volumes — including late-volume climaxes, finales, and epilogues — never stopping at Book 1 or early chapters.
- Visual clarity: Event names `2–5` words; `3–8` `major: true` turning points; at most ~12–16 crisp, high-value cross-links so threads remain traceable with a finger; authentic chronological spacing (cluster where the book crowds events, leave real gaps where years pass).
- Strict geometry law (mechanically enforced by `tests/platform.test.js` `Genealogy and timeline geometry`): zero colliding event labels/cards, 1-unit margin compliance, zero clipped edge labels, zero illegible micro-type.
- Dynamic reader contract: Every event has date/position, plain `<45`-word present-tense `note`, exact `locator`, and valid `refs`; every route carries `route.visits` with stable `id`, exact `locator`, `note`, and valid 0-based book-local `refs`.
- Anti-patterns to reject: Evenly spaced beads on a string, diagonal unreadable stacks of event labels, arbitrary ungrounded 'step' axes, or a plot dump with no temporal shape.

**Exact Remediation Actions for `malazan-timeline`:**
1. **Eradicate all 63 blocked citation occurrence(s)** listed in §3.4 from `geography.json` and volume book files, replacing each with a verified primary edition or authoritative open-text witness that directly supports the claims referencing it (never a bare publisher blurb). Add any genuinely new non-duplicate HTTPS URLs to `patches/malazan.json`.
2. **Protect hard `p25` byte floor**: currently `137,248 B >= 53,907 B`. Keep top-level JSON bytes strictly `>= 53,907 B` while executing all citation/structural/visual upgrades.
3. **Add grounded `route.visits` on 32 volume(s) currently lacking visit callouts** (“Forge of Darkness”, “Fall of Light”, “Dancer’s Lament”, “Deadhouse Landing”, …): give each key stop a stable `id`, exact chapter/scene `locator`, plain present-tense `note` (`<45` words), and valid 0-based book-local `refs`.
4. **Clean up existing `tools/review.js` findings (17 total: Source never cited, Long caption, Long note, Jargon, Straight quotes)**: fix the exact items listed above (shorten overlong notes/captions, replace straight quotes with curly quotes `‘’“”`, strip meta-jargon, cite or prune unused sources, connect isolated places) and maintain **0 `must` / 0 severe `look` / 0 `Line through a card` / 0 `Crossing lines`** findings.

### 4.3 Passing Atlas Sheets — Regression Protection Guard

These sibling sheets in your group currently **PASS** all `tools/depth.js` floors and citation gates. Do **NOT** delete, downgrade, or accidentally break them (especially if regenerating via `shared scripts`):

- `necromancers` (`elevation`): `375,762 B` >= p25 `203,295 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.
- `malazan-chain-flow` (`diagram:flow`): `36,296 B` >= p25 `23,148 B`, depthScore `1.000`, weak `0`. Verify it still passes `tools/check.js`, `tools/review.js`, and `tools/depth.js` before handoff.

### 4.4 Volume Plate & Wave-3 Deliverables (`patches/malazan.json`)

> **CRITICAL `merge-patches.js` RULE:** Every entry under `plates["<work-id>"]` in `patches/malazan.json` **COMPLETELY REPLACES** the work's object in `data/plates/malazan.json`. Always copy the full existing plate object first, preserve all verified events/places/routes/links, replace blocked sources with verified primary witnesses, and validate with `engine/plates.js`.

#### Flagged Plate: `dancers-lament` (`data/plates/malazan.json`)
- **Current metrics:** 8 events, 4 sources, 4 places, 1 routes, 4 links.
- **Current `focus`:** Dorin pursues an acquaintance long before the two men can call themselves partners. Two shelters, one underground and one above a stable, interrupt that pursuit in opposite ways.
- **Current `limit`:** The Trunk Road chapter establishes prior deception. Readers reconstruct the underground encounter, the assumed name and the later rescue. The birds in the loft are in Ullara’s care.
- **Blocked URLs to eradicate (2):** `https://www.reddit.com/r/Malazan/comments/1gwpbws`, `https://www.reddit.com/r/Malazan/comments/1gwpbws/my_review_of_dancers_lament/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `deadhouse-gates` (`data/plates/malazan.json`)
- **Current metrics:** 12 events, 6 sources, 7 places, 1 routes, 5 links.
- **Current `focus`:** Aren is the destination for several parties, each with different orders. Separating the city garrison from Pormqual’s army makes the rescue at the gate and the loss outside it legible together.
- **Current `limit`:** The opening is available in extract. Chapter accounts supply the crossings. The escort agreement cannot be credited to one negotiator. Duiker’s travel estimates apply to his separation from the column.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/12ddugw`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `dust-of-dreams` (`data/plates/malazan.json`)
- **Current metrics:** 10 events, 9 sources, 5 places, 0 routes, 5 links.
- **Current `focus`:** A city seen at takeoff and a sky keep seen under attack frame the battle. Stormy’s sighting establishes what comes under fire. It leaves the attackers’ first objective open.
- **Current `limit`:** The changes in Gu’Rull belong to an individual. The battlefield pages confirm the attack on Ampelas Uprooted. An explanation of the original target remains a reader’s inference.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/hp92cy`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `fall-of-light` (`data/plates/malazan.json`)
- **Current metrics:** 7 events, 4 sources, 4 places, 0 routes, 5 links.
- **Current `focus`:** The political settlement depends on who can witness each act. The ceremony, the public declaration about Osserc and the encounter with Renarr have different audiences.
- **Current `limit`:** The chapter reconstructions are readers’ accounts. A transcription places Renarr in Urusander’s intended rooms. The closing encounter supplies no single settled motive.
- **Blocked URLs to eradicate (4):** `https://www.reddit.com/r/Malazan/comments/128w8pu`, `https://www.reddit.com/r/Malazan/comments/1i2zzjl/fall_of_light_chapter_14_summary/`, `https://www.reddit.com/r/Malazan/comments/1iuh0z7`, `https://www.reddit.com/r/Malazan/comments/1ixay6j/fall_of_light_chapter_26_summary/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `forge-of-darkness` (`data/plates/malazan.json`)
- **Current metrics:** 7 events, 4 sources, 3 places, 1 routes, 4 links.
- **Current `focus`:** The hearthstone marks a home in prospect. Following the wedding party to the door shows why both the site of the attack and the clothes of the attackers matter.
- **Current `limit`:** The gift is attested in chapter two. Chapter fourteen follows a refresher and a reader’s reconstruction. The disguise invites an inference about blame without proving what every witness believed.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/1d7emqr`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `house-of-chains` (`data/plates/malazan.json`)
- **Current metrics:** 9 events, 5 sources, 5 places, 0 routes, 5 links.
- **Current `focus`:** At the wall Trull is present for his own exclusion. In Raraku the sisters meet face to face, yet the witnesses who survive know more about that meeting than Tavore is told.
- **Current `limit`:** The flooded shore is in the prologue. The later reconstruction separates what Felisin sees, what the witnesses infer and what Tavore hears. The early dates vary in reported editions.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/x3v7a1/the_new_readers_malazan_readalong_house_of_chains/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `kellanveds-reach` (`data/plates/malazan.json`)
- **Current metrics:** 7 events, 4 sources, 3 places, 0 routes, 5 links.
- **Current `focus`:** The struggle on Quon Tali continues while Kellanved pursues a force across realms. A proclamation later turns a claim about one body into a starting date for an empire.
- **Current `limit`:** The author sets parallel pursuits beside one another without mapping every crossing. The proclamation establishes the official number. Kellanved’s actual age and the interval to the coup remain disputed.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/12gyozi`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `return-of-the-crimson-guard` (`data/plates/malazan.json`)
- **Current metrics:** 8 events, 6 sources, 4 places, 0 routes, 5 links.
- **Current `focus`:** Possum has time to see a first attacker removed, hear Laseen call for help and recognise another danger. The gap between those moments decides what he can prevent.
- **Current `limit`:** Page 812 confirms the call for aid. Chapter accounts supply the two attacks and the separate maritime thread. The captors name a destination beyond the Cut. Arrival lies outside this sighting.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/1epz2pz`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `the-god-is-not-willing` (`data/plates/malazan.json`)
- **Current metrics:** 9 events, 6 sources, 5 places, 0 routes, 7 links.
- **Current `focus`:** Damisk’s advice comes back to Rant when he has to give his name to strangers. Farther along the road the flood transforms the relationship between marines and Teblor within a single encounter.
- **Current `limit`:** The cast and prologue supply family names and the seasonal account. The flood reaches Culvern in the text. Readers distinguish the earlier fighting at Silver Lake from the later rescue north of Culvern.
- **Blocked URLs to eradicate (2):** `https://www.reddit.com/r/Malazan/comments/1e0pjm8`, `https://www.reddit.com/r/Malazan/comments/1ng49xo`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

#### Flagged Plate: `toll-the-hounds` (`data/plates/malazan.json`)
- **Current metrics:** 12 events, 9 sources, 4 places, 0 routes, 6 links.
- **Current `focus`:** The duel in the city has witnesses beside it and a witness at a distance. Spinnock’s stand on the road supplies a second way to recognise the moment of Rake’s death.
- **Current `limit`:** Chapter numbers for the duel follow Reactor. Explorer groups the action under chapter 22. The coincidence of the two confrontations leaves the participants’ knowledge of the whole plan unresolved.
- **Blocked URLs to eradicate (1):** `https://www.reddit.com/r/Malazan/comments/sg7w4v/toll_the_hounds_is_incredible_first_time_readers/`
- **Required action:** Check EVERY event citing a blocked source index (listed in §3.4) against the primary edition. Replace the source row with `[primaryEditionLabel]` or `[primaryEditionLabel, "https://verified-primary-url"]`. If any event claim cannot be verified in a primary witness, revise or remove it honestly rather than attaching an irrelevant publisher blurb. Ensure full-arc coverage including the volume's ending.

## 5. Step-by-Step Execution Workflow & Verification Commands

Execute these phases strictly in order. Do **NOT** skip visual rendering or automated checks.

### Phase 0 — Environment, Baseline & Benchmark Preview
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/malazan patches
git status --short
/usr/bin/python3 tools/preview.py solar-blue-green --out .scratch/benchmarks/solar-blue-green
/usr/bin/python3 tools/preview.py malazan-chain-flow --out .scratch/benchmarks/malazan-chain-flow
# Visually inspect the benchmark PNG(s) above via image viewing to calibrate visual quality!
```

### Phase 1 — Dossier Audit, Primary Internet Research & Evidence Ledger
1. Read ALL local research dossiers in §3.1, `data/works/malazan.json`, `data/plates/malazan.json`, `docs/readings/malazan.md`, and every existing file in `data/malazan/`, `data/kharkanas/`, `data/necromancers/`, `data/malazan-genealogy/`, `data/malazan-timeline/`, `data/malazan-cosmology/`, `data/malazan-chain-flow/`.
2. Execute the tailored web research plan in §3.3 for EVERY work in §2, covering Opening, Midpoint, Climax, and Ending/Epilogue.
3. Complete `.scratch/malazan/evidence.md` before touching any JSON or generator file.

### Phase 2 — Authoring, Generator Regeneration & Shared Patch
1. Edit ONLY your group's failing sheet directories (`data/kharkanas/`, `data/malazan/`, `data/malazan-cosmology/`, `data/malazan-genealogy/`, `data/malazan-timeline/`) to implement every remediation action in §4.2 while preserving existing IDs.
2. Author `patches/malazan.json` (checking `data/citations.json` first to omit any already-registered URL so `merge-patches.js` never hits `Conflicting citation`; submitting complete replacement plates for every flagged/updated work; updating any blocked `work.field`).
3. Update focused group test(s) (`tests/malazan.test.js`) ONLY as needed for newly grounded verified facts — never delete or weaken book-fact assertions.

### Phase 3 — Mandatory 4-Round Render & Visual Inspection Loop
Run this for **EVERY** modified sheet `<ID>`, and **ACTUALLY VIEW EVERY GENERATED PNG** with your image viewer across **at least 4 iteration rounds** (fixing structural/layout problems first, answering all 7 critique questions in `PROTOCOL.md` §4.4):
```sh
export PYTHONPATH=$PWD/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
# Sheet: kharkanas (land)
/usr/bin/python3 tools/preview.py --spec data/kharkanas/map.json --out .scratch/kharkanas/full
/usr/bin/python3 tools/preview.py --spec data/kharkanas/map.json --crop 0,0,700,480 --out .scratch/kharkanas/nw
/usr/bin/python3 tools/preview.py --spec data/kharkanas/map.json --crop 700,0,700,480 --out .scratch/kharkanas/ne
/usr/bin/python3 tools/preview.py --spec data/kharkanas/map.json --crop 0,480,700,480 --out .scratch/kharkanas/sw
/usr/bin/python3 tools/preview.py --spec data/kharkanas/map.json --crop 700,480,700,480 --out .scratch/kharkanas/se
/usr/bin/python3 tools/preview.py kharkanas --reader --out .scratch/kharkanas/reader
# Sheet: malazan (land)
/usr/bin/python3 tools/preview.py --spec data/malazan/map.json --out .scratch/malazan/full
/usr/bin/python3 tools/preview.py --spec data/malazan/map.json --crop 0,0,700,480 --out .scratch/malazan/nw
/usr/bin/python3 tools/preview.py --spec data/malazan/map.json --crop 700,0,700,480 --out .scratch/malazan/ne
/usr/bin/python3 tools/preview.py --spec data/malazan/map.json --crop 0,480,700,480 --out .scratch/malazan/sw
/usr/bin/python3 tools/preview.py --spec data/malazan/map.json --crop 700,480,700,480 --out .scratch/malazan/se
/usr/bin/python3 tools/preview.py malazan --reader --out .scratch/malazan/reader
# Sheet: malazan-cosmology (diagram:cosmology)
/usr/bin/python3 tools/preview.py --spec data/malazan-cosmology/map.json --out .scratch/malazan-cosmology/full
/usr/bin/python3 tools/preview.py --spec data/malazan-cosmology/map.json --crop 0,0,700,480 --out .scratch/malazan-cosmology/nw
/usr/bin/python3 tools/preview.py --spec data/malazan-cosmology/map.json --crop 700,0,700,480 --out .scratch/malazan-cosmology/ne
/usr/bin/python3 tools/preview.py --spec data/malazan-cosmology/map.json --crop 0,480,700,480 --out .scratch/malazan-cosmology/sw
/usr/bin/python3 tools/preview.py --spec data/malazan-cosmology/map.json --crop 700,480,700,480 --out .scratch/malazan-cosmology/se
/usr/bin/python3 tools/preview.py malazan-cosmology --reader --out .scratch/malazan-cosmology/reader
# Sheet: malazan-genealogy (genealogy)
/usr/bin/python3 tools/preview.py --spec data/malazan-genealogy/map.json --out .scratch/malazan-genealogy/full
/usr/bin/python3 tools/preview.py --spec data/malazan-genealogy/map.json --crop 0,0,700,480 --out .scratch/malazan-genealogy/nw
/usr/bin/python3 tools/preview.py --spec data/malazan-genealogy/map.json --crop 700,0,700,480 --out .scratch/malazan-genealogy/ne
/usr/bin/python3 tools/preview.py --spec data/malazan-genealogy/map.json --crop 0,480,700,480 --out .scratch/malazan-genealogy/sw
/usr/bin/python3 tools/preview.py --spec data/malazan-genealogy/map.json --crop 700,480,700,480 --out .scratch/malazan-genealogy/se
/usr/bin/python3 tools/preview.py malazan-genealogy --reader --out .scratch/malazan-genealogy/reader
# Sheet: malazan-timeline (timeline:chronicle)
/usr/bin/python3 tools/preview.py --spec data/malazan-timeline/map.json --out .scratch/malazan-timeline/full
/usr/bin/python3 tools/preview.py --spec data/malazan-timeline/map.json --crop 0,0,700,480 --out .scratch/malazan-timeline/nw
/usr/bin/python3 tools/preview.py --spec data/malazan-timeline/map.json --crop 700,0,700,480 --out .scratch/malazan-timeline/ne
/usr/bin/python3 tools/preview.py --spec data/malazan-timeline/map.json --crop 0,480,700,480 --out .scratch/malazan-timeline/sw
/usr/bin/python3 tools/preview.py --spec data/malazan-timeline/map.json --crop 700,480,700,480 --out .scratch/malazan-timeline/se
/usr/bin/python3 tools/preview.py malazan-timeline --reader --out .scratch/malazan-timeline/reader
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
}' malazan kharkanas necromancers malazan-genealogy malazan-timeline malazan-cosmology malazan-chain-flow

# 2. Compiler, crop bounds, and multi-style SVG validity
/usr/bin/node tools/check.js --spec data/malazan/map.json
/usr/bin/node tools/check.js --spec data/kharkanas/map.json
/usr/bin/node tools/check.js --spec data/necromancers/map.json
/usr/bin/node tools/check.js --spec data/malazan-genealogy/map.json
/usr/bin/node tools/check.js --spec data/malazan-timeline/map.json
/usr/bin/node tools/check.js --spec data/malazan-cosmology/map.json
/usr/bin/node tools/check.js --spec data/malazan-chain-flow/map.json

# 3. Mechanical art director (0 must, 0 severe look, 0 Line through a card, 0 Crossing lines)
/usr/bin/node tools/review.js --spec data/malazan/map.json --json
/usr/bin/node tools/review.js --spec data/kharkanas/map.json --json
/usr/bin/node tools/review.js --spec data/necromancers/map.json --json
/usr/bin/node tools/review.js --spec data/malazan-genealogy/map.json --json
/usr/bin/node tools/review.js --spec data/malazan-timeline/map.json --json
/usr/bin/node tools/review.js --spec data/malazan-cosmology/map.json --json
/usr/bin/node tools/review.js --spec data/malazan-chain-flow/map.json --json

# 4. Canonical link & reference lint
/usr/bin/node tools/lint-canon.js

# 5. Genealogy & timeline geometry check (REQUIRED for this group)
/usr/bin/node --test --test-name-pattern 'Genealogy and timeline geometry' tests/platform.test.js

# 6. Group-exclusive focused tests
/usr/bin/node --test tests/malazan.test.js

# 8. Validate patches/malazan.json (schema, ownership, blocked URLs, plate schema, citation deduplication)
/usr/bin/node -e '
const fs=require("fs"),{weakLinks}=require("./tools/citation-domains"),{validatePlate}=require("./engine/plates");
const p=JSON.parse(fs.readFileSync("patches/malazan.json","utf8"));
if(p.group!=="malazan")throw Error("Wrong group");
const bad=weakLinks(JSON.stringify(p)); if(bad.length)throw Error("Blocked URL in patch: "+bad.join(", "));
for(const [id,pl] of Object.entries(p.plates||{})) validatePlate(pl,id);
const existing=new Map(JSON.parse(fs.readFileSync("data/citations.json","utf8")).map(c=>[c.url,c]));
for(const c of p.citations||[]){ const old=existing.get(c.url); if(old && JSON.stringify(old)!==JSON.stringify(c)) throw Error("Conflicting citation: "+c.url); }
console.log("patches/malazan.json OK:",Object.keys(p));
'

# 9. Whitespace & strict file-ownership audit
git diff --check
git status --short
```

### Phase 5 — Handoff Report (`.scratch/report.md`)
Write `.scratch/report.md` covering ALL six required items in `PROTOCOL.md` §6 (before/after metric table for every sheet, Markdown links & provenance for all primary sources, explicit volume-by-volume & ending coverage confirmation, 4-round visual inspection log, proposed `docs/readings/malazan.md` prose updates if any, and any honest remaining reading-access limits). Leave changes **uncommitted** in your worktree for coordinator integration.

## 6. Hard Sign-Off Gates (Check Every Box Before Returning)

- [ ] **Sheet `kharkanas` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `malazan` (`land`):** `dirBytes >= 74,602 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `malazan-cosmology` (`diagram:cosmology`):** `dirBytes >= 23,148 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `malazan-genealogy` (`genealogy`):** `dirBytes >= 40,861 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sheet `malazan-timeline` (`timeline:chronicle`):** `dirBytes >= 53,907 B`, ALL structural/layer/integrity floors PASS, `weak = 0`, `review.js` has 0 `must` / 0 severe `look` / 0 card-piercing or crossing-lines findings, and **>= 4 visual render + quadrant-crop + reader inspection rounds** completed and logged.
- [ ] **Sibling passing sheet `necromancers`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Sibling passing sheet `malazan-chain-flow`:** Verified ZERO regressions in `depth.js`, `check.js`, and `review.js`.
- [ ] **Plate `dancers-lament`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `deadhouse-gates`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `dust-of-dreams`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `fall-of-light`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `forge-of-darkness`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `house-of-chains`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `kellanveds-reach`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `return-of-the-crimson-guard`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `the-god-is-not-willing`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Plate `toll-the-hounds`:** Complete replacement plate submitted in `patches/malazan.json` with 0 blocked URLs, verified primary witnesses for all cited events, and passing `validatePlate`.
- [ ] **Work `fall-of-light` `field`:** Blocked URL replaced in `patches/malazan.json` (preserving category `Kinds and names`) with matching `docs/readings/malazan.md` prose documented in `.scratch/report.md`.
- [ ] **Work `dancers-lament` `field`:** Blocked URL replaced in `patches/malazan.json` (preserving category `Encounters and relationships`) with matching `docs/readings/malazan.md` prose documented in `.scratch/report.md`.
- [ ] **Work `toll-the-hounds` `field`:** Blocked URL replaced in `patches/malazan.json` (preserving category `Descent and its limits`) with matching `docs/readings/malazan.md` prose documented in `.scratch/report.md`.
- [ ] **Geometry gate:** `tests/platform.test.js` (`Genealogy and timeline geometry`) passes with 0 failures on this group's sheets.
- [ ] **Evidence & arc integrity:** `.scratch/malazan/evidence.md` completed; all volumes AND their endings represented (or genuine reading-access shortages documented verbatim); zero padding, zero fabrication, zero unlicensed copy links.
- [ ] **Ownership & hygiene:** `patches/malazan.json` passes validation; `git diff --check` clean; `git status --short` contains ONLY owned files + `patches/malazan.json` (NEVER `tools/kit/write.js` or shared register files).
