# Cold-Room Mega-Series Execution Plan — *The Malazan World*

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../../docs/algorithm.md) replaced this page on 23 December 2026.

- **Group:** `malazan` · **Subject:** `malazan` · **Authors:** Steven Erikson & Ian C. Esslemont
- **Scaling Tier:** **Tier 3 Mega-Series (4-Tier Sharded Hierarchical Cross-Reference + Domain-Sharded Entity Registry + Military Formation Ledger + Calendar-Seam Audit)**
- **Corpus Coverage (`30` of `32` Registered Works Complete in `$CORPUS_DIR/books/malazan/`):**
  - **`30` Complete Primary Texts:** `763` non-empty narrative/DP/glossary units, `228,830` paragraphs, **`6,138,666` words** (`~392` word-budgeted Stage 1 lanes, including `17` mega-units `> 22,000` words).
  - **`2` Explicitly Tracked Missing-Text Gaps (Honest Boundary Ledger):**
    1. *The God Is Not Willing* (`the-god-is-not-willing`, Witness Book 1, Steven Erikson, 2021) — **not present in `$CORPUS_DIR/books/malazan/`**.
    2. *Upon a Dark of Evil Overlords* (`upon-a-dark-of-evil-overlords`, Bauchelain & Korbal Broach Tale 7, Steven Erikson, 2020) — **not present in `$CORPUS_DIR/books/malazan/`**.
    *Hard Honesty Law:* Never fabricate Stage 1 chapter extractions for these two absent books. Keep their existing bounded secondary/stub boundary markers clearly quarantined in Stage 5 (`missing_primary_text: true`) until primary editions enter `$CORPUS_DIR`.
- **Governing Protocol:** [`../PROTOCOL.md`](../PROTOCOL.md) and [`../templates/01..04`](../templates/) (incorporating all P0–P2 craft and mega-series scaling lessons).

---

## 1. Stage 0 — Mega-Series Architecture, Dual-Author Scope & Mega-Chapter Protocol

At **6.14 million words** across two co-creators, six interlinked sub-series, 1,000+ recurring characters, dozens of military legions/campaigns, ~25+ Warrens/Elder Holds, and 8+ continents/theaters, *Malazan* will collapse under any flat extraction or monolithic cross-index. This plan enforces **four structural defenses** learned from Books #1–#3 and P0–P2:

1. **Strict Book-by-Book, Phase-by-Phase Execution (`6` Phases):** Never launch parallel extraction across multiple unindexed books simultaneously. Finish Stage 1 -> `validate_cold_room.py --strict-enums` -> Per-Book Alias Map -> Per-Book Cross-Index Checkpoint for **Book `N`** before advancing to **Book `N+1`**, rolling each completed sub-series into a verified Sub-Series Index before touching the next sub-series.
2. **Word-Budgeted Lanes + Mandatory Paragraph-Chunked Sub-Reading for Mega-Chapters:**
   - Standard cap: **`<= 22,000` words AND `<= 6` units** per Stage 1 evaluator (`<= 8` concurrent sub-agents per rolling wave per `$WT_MAX_SUBAGENTS`).
   - **Mega-Units (`> 22,000` words — `17` units verified across the 30 books):** Every mega-unit gets its own **standalone dedicated lane**. Any unit `> 28,000` words (e.g., *Memories of Ice* Ch. 25 Coral `32,000` w; *The Bonehunters* Ch. 7 Y’Ghatan `29,024` w; *Return of the Crimson Guard* Ch. 5-2 `29,748` w; *Stonewielder* Ch. 6 `28,381` w; single-unit novella *The Wurms of Blearmouth* `42,009` w) MUST be read in sequential **`<= 16,000`-word scene-break paragraph windows** (`p=1..550`, `p=551..1100`, `p=1101..end`) and merged deterministically into one validated `uNN-<unit>.json` with zero dropped scenes.
3. **Dramatis Personae & Glossary Provenance Tagging (`dp_glossary` vs. `narrative_unit`):** Nearly every Malazan novel carries a rich *Dramatis Personae* and/or *Glossary* (`22` books carry DP; `14` carry Glossary/Appendix). Tag DP/Glossary units `"unit_source": "dp_glossary"` so Stage 2 automatically builds a **`dp-vs-narrative-audit.json`** revealing uncredited POVs, hidden ascendants, cross-book title shifts, and Erikson/Esslemont spelling drift.
4. **Hard Stage 0–4 Isolation Law:** Stage 0–4 agents MUST NOT read existing `data/{malazan*,kharkanas*,necromancers}/*.json`, legacy generators, `docs/briefs/malazan.md`, or `docs/readings/malazan.md`. All inputs come strictly from `$CORPUS_DIR/books/malazan/<work_id>/` (`paragraphs.jsonl`, `toc.json`, `meta.json`).

---

## 2. Stage 1 — Book-by-Book Extraction Manifest (`30` Books · `763` Units · `392` Lanes)

Output per book: `$CORPUS_DIR/extractions/malazan/cold-room/<work_id>/chapters/uNN-<unit>.{json,md}`
Locator policy: Use exact `(unit, p, page)` for paginated volumes (`GotM`, `HoC`, `MT`, `DoD`, `NoK`, `DL`, `DHL`, `KR`, `FotHM`, `NLF`, `LoB`, `FoN`) and strict `(unit, p)` with `page: null` for unpaginated EPUBs — **never fabricate print page numbers**.

### Phase A — *Malazan Book of the Fallen*, Books 1–5 (`5` books · `169` units · `1,380,741` words · `85` lanes)

| Code | Work ID | Author | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes | Mega-Units (`>22k w`, standalone/windowed) |
| --- | --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **MB-01** | `gardens-of-the-moon` | S. Erikson | `37` (`dramatis-personae`..`glossary`) | 6,849 | 205,205 | `pp. 15–494` + `p` | `12` | None *(max `ch09` 17k)* |
| **MB-02** | `deadhouse-gates` | S. Erikson | `32` (`dramatis-personae`..`glossary`) | 10,133 | 263,940 | EPUB `(unit, p)` | `18` | None *(max `ch06`/`ch12` 16k)* |
| **MB-03** | `memories-of-ice` | S. Erikson | `33` (`dramatis-personae`..`glossary`) | 14,436 | 348,727 | EPUB `(unit, p)` | `21` | `ch18` (`23.3k`), **`ch25`** (`32.0k`, 2–3 sub-windows) |
| **MB-04** | `house-of-chains` | S. Erikson | `34` (`dramatis-personae`..`glossary`) | 11,446 | 297,882 | `pp. 15–669` + `p` | `17` | `ch02` (`26.8k`, 2 sub-windows) |
| **MB-05** | `midnight-tides` | S. Erikson | `33` (`dramatis-personae`..`glossary`) | 12,367 | 264,987 | `pp. 13–624` + `p` | `17` | None *(max `ch25` 19k)* |

*Phase A Checkpoint:* Validate all `169/169` units -> seed `entities/` sharded registry from Books 1–5 (Genabackis, Seven Cities / Chain of Dogs, Quon Tali, Letheras/Trull Sengar pre-war seam).

### Phase B — *Malazan Book of the Fallen*, Books 6–10 (`5` books · `170` units · `1,876,445` words · `115` lanes)

| Code | Work ID | Author | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes | Mega-Units (`>22k w`, standalone/windowed) |
| --- | --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **MB-06** | `the-bonehunters` | S. Erikson | `35` (`unit01`..`glossary`) | 14,248 | 357,967 | EPUB `(unit, p)` | `21` | **`ch07`** (`29.0k`, Y’Ghatan — 2 sub-windows), `ch23` (`27.2k`, 2 sub-windows) |
| **MB-07** | `reapers-gale` | S. Erikson | `34` (`dramatis-personae`..`glossary`) | 14,349 | 380,997 | EPUB `(unit, p)` | `23` | `ch24` (`22.3k`) |
| **MB-08** | `toll-the-hounds` | S. Erikson | `31` (`dramatis-personae`..`epilogue`) | 13,937 | 386,916 | EPUB `(unit, p)` | `24` | `ch08` (`23.3k`), `ch21` (`22.1k`) |
| **MB-09** | `dust-of-dreams` | S. Erikson | `32` (`author-s-note`..`ch24`) | 13,882 | 371,023 | `pp. 11–816` + `p` | `24` | `ch19` (`22.4k`) |
| **MB-10** | `the-crippled-god` | S. Erikson | `38` (`dramatis-personae`..`appendix`) | 15,525 | 379,542 | EPUB `(unit, p)` | `23` | `ch24` (`23.3k`), `unit41` (`22.1k`) |

*Phase B Checkpoint (Sub-Series Rollup 1):* Complete **`subseries/mbotf-cross-index.{json,md}`** (`10` books, `339` units, `3.26M` words), locking every Bonehunters / Lether / Darujhistan / Kolanse convergence and Burn’s Sleep timeline contradiction.

### Phase C — *Novels of the Malazan Empire* (`6` books · `116` units · `1,253,421` words · `78` lanes)

| Code | Work ID | Author | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes | Mega-Units (`>22k w`, standalone/windowed) |
| --- | --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **ME-01** | `night-of-knives` | I. C. Esslemont | `11` (`dramatis-personae`..`glossary`) | 2,246 | 86,373 | `pp. 1–300` + `p` | `6` | None *(max `ch03` 21k)* |
| **ME-02** | `return-of-the-crimson-guard` | I. C. Esslemont | `23` (`dramatis-personae`..`glossary`) | 9,115 | 275,067 | EPUB `(unit, p)` | `15` | `ch02` (`27.1k`), `ch04-2` (`22.2k`), **`ch05-2`** (`29.7k`, 2 sub-windows) |
| **ME-03** | `stonewielder` | I. C. Esslemont | `19` (`dramatis-personae`..`glossary`) | 7,852 | 235,379 | EPUB `(unit, p)` | `14` | **`ch06`** (`28.4k`, 2 sub-windows) |
| **ME-04** | `orb-sceptre-throne` | I. C. Esslemont | `25` (`dramatis-personae`..`epilogue`) | 8,041 | 219,781 | EPUB `(unit, p)` | `13` | None *(max `ch06` 15.9k)* |
| **ME-05** | `blood-and-bone` | I. C. Esslemont | `19` (`dramatis-personae`..`glossary`) | 7,432 | 228,492 | EPUB `(unit, p)` | `15` | None *(max `ch03`/`ch05` 17k)* |
| **ME-06** | `assail` | I. C. Esslemont | `19` (`dramatis-personae`..`glossary`) | 7,191 | 208,329 | EPUB `(unit, p)` | `15` | None *(max `ch03` 17k)* |

*Phase C Checkpoint (Sub-Series Rollup 2):* Complete **`subseries/notme-cross-index.{json,md}`** (`6` books, `116` units, `1.25M` words), reconciling Malaz City (*NoK*), Quon Tali civil war (*RotCG*), Korel/Stormwall (*Stonewielder*, Blues’s arc), Darujhistan/Seguleh (*OST*), Jacuruku (*BaB*), and Assail (*Assail*) against MBotF.

### Phase D — *The Kharkanas Trilogy* (`2` books · `55` units · `650,737` words · `44` lanes)

| Code | Work ID | Author | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes | Mega-Units (`>22k w`) |
| --- | --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **KH-01** | `forge-of-darkness` | S. Erikson | `22` (`dramatis-personae`..`ch20`) | 9,183 | 294,074 | EPUB `(unit, p)` | `20` | None *(max `ch09` 21.4k)* |
| **KH-02** | `fall-of-light` | S. Erikson | `33` (`dramatis-personae`..`ch26`) | 12,170 | 356,663 | EPUB `(unit, p)` | `24` | None *(max `ch07` 18.2k)* |

*Phase D Checkpoint (Sub-Series Rollup 3):* Complete **`subseries/kharkanas-cross-index.{json,md}`**, explicitly contrasting Kharkanas primary Elder-Era accounts (Tiste civil war, Mother Dark, Draconus, Azathanai, Grizzin Farl, Andarist/Rake/Silchas, Jaghut war on Death, Vitr) against MBotF’s later mythic recollections!

### Phase E — *Path to Ascendancy* (`4` books · `103` units · `540,802` words · `29` lanes)

| Code | Work ID | Author | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes | Mega-Units (`>22k w`) |
| --- | --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **PA-01** | `dancers-lament` | I. C. Esslemont | `25` (`dramatis-personae`..`epilogue`) | 5,007 | 145,097 | `pp. 1–401` + `p` | `8` | None |
| **PA-02** | `deadhouse-landing` | I. C. Esslemont | `22` (`dramatis-personae`..`epilogue`) | 5,275 | 130,621 | `pp. 1–380` + `p` | `7` | None |
| **PA-03** | `kellanveds-reach` | I. C. Esslemont | `23` (`dramatis-personae`..`ch21`) | 4,380 | 112,408 | `pp. 1–331` + `p` | `6` | None |
| **PA-04** | `forge-of-the-high-mage` | I. C. Esslemont | `33` (`dramatis-personae`..`addendum`) | 6,513 | 152,676 | `pp. 1–461` + `p` | `8` | None |

*Phase E Checkpoint (Sub-Series Rollup 4):* Complete **`subseries/pta-cross-index.{json,md}`**, tracking the Old Guard origins (Wu/Kellanved, Dorin/Dancer, Dassem, Surly/Laseen, Crust brothers, Tayschrenn, Dujek, Nap, Unta, Li Heng, Malaz Island) and logging every prequel-vs.-MBotF chronological tension cleanly without inventing unifying dates.

### Phase F — *Tales of Witness* (`2/3` books) & *Bauchelain and Korbal Broach* (`6/7` novellas) (`8` books · `150` units · `436,520` words · `41` lanes)

| Code | Work ID | Author | Units (`paragraphs.jsonl`) | Paragraphs | Words | Locator Mode | Lanes | Mega-Units (`>22k w`, windowed) |
| --- | --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| **WT-01** | *(missing: `the-god-is-not-willing`)* | S. Erikson | — | — | — | **Absent** | `0` | Quarantined in Missing-Text Ledger |
| **WT-02** | `no-life-forsaken` | S. Erikson | `21` (`dramatis-personae`..`epilogue`) | 5,922 | 148,558 | `pp. 1–413` + `p` | `10` | None *(max `ch08` 15.1k)* |
| **WT-03** | `legacies-of-betrayal` | S. Erikson | `15` (`dramatis-personae`..`epilogue`) | 4,449 | 101,560 | `pp. 1–297` + `p` | `6` | None *(max `ch09` 15.2k)* |
| **BK-01** | `blood-follows` | S. Erikson | `20` (`ch01`..`ch20`) | 765 | 21,439 | EPUB `(unit, p)` | `4` | None |
| **BK-02** | `lees-of-laughters-end` | S. Erikson | `47` (`ch21`..`ch67`) | 805 | 23,462 | EPUB `(unit, p)` | `8` | None *(omnibus ch. 21–67)* |
| **BK-03** | `wurms-of-blearmouth` | S. Erikson | `1` (`unit01`) | 1,634 | 42,009 | EPUB `(unit, p)` | `1` | **`unit01`** (`42.0k`, **3 sub-windows** `p=1..550`, `551..1100`, `1101..1634`) |
| **BK-04** | `healthy-dead` | S. Erikson | `38` (`ch68`..`ch105`) | 916 | 22,893 | EPUB `(unit, p)` | `7` | None *(story order after Wurms; omnibus ch. 68–105)* |
| **BK-05** | `crackd-pot-trail` | S. Erikson | `6` (`there-will-always-...`..`twenty-fifth-day`) | 1,528 | 50,297 | EPUB `(unit, p)` | `3` | None |
| **BK-06** | `fiends-of-nightmaria` | S. Erikson | `2` (`part01`..`part02`) | 1,234 | 26,302 | `pp. 9–107` + `p` | `2` | `part01` (`25.3k`, 2 sub-windows) |
| **BK-07** | *(missing: `upon-a-dark-of-evil-overlords`)* | S. Erikson | — | — | — | **Absent** | `0` | Quarantined in Missing-Text Ledger |

*Phase F Checkpoint (Sub-Series Rollups 5 & 6):* Complete `subseries/witness-cross-index.{json,md}` and `subseries/bkb-cross-index.{json,md}` (preserving *Wurms* before *Healthy Dead* story order and the Tale 7 missing-text boundary).

---

## 3. Stage 1.5 & Stage 2 — 4-Tier Sharded Master Cross-Reference Architecture

A single JSON file cannot hold 6.14M words of extracted entities cleanly. Stage 2 synthesizes the 6 sub-series rollups into a **Domain-Sharded Canonical Registry** under `$CORPUS_DIR/extractions/malazan/cold-room/entities/`:

| Sharded File | Canonical ID Prefix | Purpose & Epistemic Separation Rules |
| --- | --- | --- |
| `entities/characters.json` | `char:` | Every named mortal, ascendant, god, T’lan Imass, Jaghut, Forkrul Assail, K’Chain, and Tiste across all 30 books. Strictly separates `surface_aliases` (`Fiddler`/`Strings`, `Crokus`/`Cutter`), `sequential_forms` (`Kellanved -> Shadowthrone`, `Dancer -> Cotillion`, `Dassem Ultor -> Traveller -> Dessembrae`, `Bugg -> Mael`), `composite` soul-fusions (`Tattersail + Nightchill + Bellurdan -> Silverfox`; `Quick Ben`’s 12 souls), `possession` (`Sorry -> Apsalar`, `Heboric`), `reincarnation` (`Coltaine`, `Toc -> Anaster -> Herald`), and `soletaken/d'ivers` shifts. |
| `entities/places.json` | `place:` | All 8+ continental theaters (Genabackis, Seven Cities, Quon Tali, Lether, Kolanse, Korel, Jacuruku, Assail, Malaz Island, Kurald Galain) plus **scale-jump urban/citadel locales** (Capustan, Darujhistan, Malaz City/Deadhouse, Moon’s Spawn, Y’Ghatan) and warren realms. Records exact distances, bearings, march days, and unexplained warren-transit `break`s. |
| `entities/formations_factions.json` | `form:` | Dedicated **Military Formation & Campaign Ledger** tracking armies, legions, squads, and refugee trains (Bridgeburners, 7th Army / Chain of Dogs, Onearm’s Host, 14th Army / Bonehunters, Grey Swords, Perish Grey Helms, Crimson Guard, Letherii/Edur hosts, Shake) — including exact headcount/casualty citations for attrition flows. |
| `entities/warrens_holds_deck.json` | `warren:` | Complete **Cosmology & Deck of Dragons Cross-Reference**: Elder Holds (Kurald Galain, Emurlahn, Thyrllan, Omtose Phellack, Tellann, Starvald Demelain, Kaschan, Ahkrast Korvalain) vs. New Warrens (Thyr, Rashan, Meanas, Telas, Serc, Denul, Ruse, Hood, Mockra, D’riss, Tennes, Imperial, Chaos) plus every Deck reading, House, and unaligned card across all 30 books. |
| `entities/artifacts_relics.json` | `item:` | Custody chains for Dragnipur, Otataral Sword, Vengeance/Grief, Sceptre of Night, Azath Houses, Finnest, Jade Statues, K’Chain Skykeeps, Moon’s Spawn, Crippled God’s shards, and Deck cards. |
| `entities/chronology_seams.json` | `evt:` | Triple Sequence (Publication × Story × Burn’s Sleep) plus **`calendar-seams.md`** documenting every genuine authorial timeline contradiction (Imperial Proclamation Year 70, Silver Lake heading vs. Pale’s fall, Two-Harllo Capustan-to-Darujhistan interval, *Midnight Tides* flashback alignment) **as explicit textual seams — never silently harmonized or invented**. |
| `dp-vs-narrative-audit.json` | — | Automated cross-check of all `dp_glossary` units vs. `narrative_unit` appearances across 30 books (surfacing uncredited POVs, hidden identities, and Erikson/Esslemont name drift). |

### Stage 2.5 — Canonical Non-Visual Source Emission (`sources/malazan/`)
Before authoring any Stage 4 renderer, compile the sharded Stage 2 registry into the canonical, leakage-free, completely non-visual public source layer under `sources/malazan/` (`manifest.json` marking the 2 absent titles `missing_primary_text: true`, `citations.json`, `entities.json`, `geography.json`, `itineraries.json`, `chronology.json`, `structures.json`, plus one `sources/malazan/sheets/<sheet-id>.json` per planned sheet) conforming strictly to [`docs/sources.md`](../../../../docs/sources.md) — carrying zero pixel coordinates, SVG paths, colors, or styling, and preserving architectural, siege, Warren/Deck emblem, and vertical cutaway motifs from Stage 1 over-extraction.

---

## 4. Stage 3 & Stage 4 — Staged Clean-Slate Blueprint, Pure Visual Renderers & Craft-First Suite Execution

Author `$CORPUS_DIR/extractions/malazan/cold-room/blueprint.md` and emit `sources/malazan/sheets/<sheet-id>.json` guaranteeing **`>= 98%` (target `100%`, `763/763` corpus units)** coverage across modular pure renderers (`tools/generators/malazan*.js`, `tools/generators/kharkanas*.js`, `tools/generators/necromancers.js`) loading 100% of literary facts strictly from `sources/malazan/` via `tools/kit/source.js` (zero legacy reads, zero hardcoded literary facts). Any missing literary detail found during visual craft QA MUST enrich `sources/malazan/` and be logged in [`../EXTRACTION-GAPS.md`](../EXTRACTION-GAPS.md).

### Staged Execution Waves (Strictly Respecting AGENTS.md Scope & Zoom-First Laws)
Never re-introduce the four retired continent duplicates (`malazan-genabackis`, `malazan-seven-cities`, `malazan-quon-tali`, `malazan-lether-kolanse` MUST stay retired via `data/collection.json` region aliases into `malazan`!). Author **at most ONE spatial `land` or `elevation` plate per dedicated Stage 4 worker**:

| Stage 4 Wave | Sheets Authored (1 Spatial Map per Worker) | Form-Native Benchmark Craft Requirements |
| --- | --- | --- |
| **Wave 1 (World & Cutaway)** | `malazan` (`land`, 23+ books); `malazan-moons-spawn` (`elevation`, 2 books) | Unbroken protagonist/commander routes per volume (`routes[0]`, `major: true`) + solo companion routes; rich progressive `minZoom` tiers across all 8+ continents; `moons-spawn` illuminated-folio cutaway (`horizon: 958`, `0` flat `strata`, `beowulf`/`xibalba` caliber). |
| **Wave 2 (Scale-Jump Cities — 4 parallel workers)** | `malazan-capustan` (`land`); `malazan-darujhistan` (`land`); `malazan-malaz-city` (`land`); `malazan-yghatan` (`land`) | True `>= 10×` urban siege/district plans (`survey: true` where appropriate), solo character routes (zero grab-bag bundles), verified street/wall/canal bearings from Stage 2. |
| **Wave 3 (Core Analytical & Network — 4 parallel workers)** | `malazan-genealogy` (`genealogy`); `malazan-timeline` (`timeline:chronicle`); `malazan-cosmology` (`diagram:cosmology`); `malazan-chain-flow` (`diagram:flow`) | `genealogy`: full-width era/house bands, `0` hidden zoom-1 edges, `0` crossings/piercings/orphans, solid anchors, engraved vignettes, `silverfox-composite-cone` preset intact. `timeline`: all 32 volumes (30 primary + 2 bounded gaps), multi-scale tiering, explicit Burn’s Sleep seams, `0%` duplicate notes. `cosmology`: Elder Holds vs. New Warrens + Deck. `chain-flow`: primary-text Chain of Dogs attrition figures + `refugee-sanctuary-arc` preset. |
| **Wave 4 (Kharkanas & B&KB Sub-Suites — 4 parallel workers)** | `kharkanas` (`land`); `kharkanas-genealogy` (`genealogy`); `kharkanas-schism` (`diagram:board`); `necromancers` (`elevation`) | `kharkanas`: frontispiece bearings, western Jaghut lands, NE Vitr, FoL Ch. 26 climax. `kharkanas-genealogy`: `0` hidden zoom-1 edges, `0` crossings, Grizzin Farl & Andarist verified. `kharkanas-schism`: open-parchment iconic board with curated tours. `necromancers`: flagship 7-scene cutaway (`Wurms` before `Healthy Dead`, Tale 7 missing-text boundary preserved). |

Every sheet clears **`0 must` AND `0 look`** in `review.js --all`, `depthScore: 1` in `depth.js`, and 3-style (Parchment, Obsidian `relief`, Ink) + 4× quadrant + desktop/phone Chromium CDP visual QA side-by-side against top form benchmarks before Stage 5.

---

## 5. Stage 5 — Reconciliation Inventory, Anti-Leakage & Scorecard

ONLY after all 4 Stage 4 waves pass visual QA, reconcile against `HEAD`:
1. **Immutable Wave 21 Witnesses, Aliases & Canon Locks:**
   - `siege`: `#malazan-chain-flow?preset=refugee-sanctuary-arc`
   - `succession`: `#malazan-timeline?event=mal-midnight-tides`
   - `selves`: `#malazan-timeline?event=mal-trull-shorn`, `#malazan-genealogy?preset=silverfox-composite-cone`
   - Retired continent aliases in `data/collection.json`: `malazan-genabackis`, `malazan-seven-cities`, `malazan-quon-tali`, `malazan-lether-kolanse` -> zoomed `malazan/r:...` regions.
   - Preserve verified canon locks across `tests/malazan.test.js`, `tests/malazan-revision.test.js`, `tests/chronology-malazan-review.test.js`, and `tests/kharkanas-necromancers.test.js` (Duiker getting refugees into Aren before the Seventh falls, Anibar on Seven Cities, Kalam at Deadhouse, Imperial Year 70 proclamation, Silver Lake & Two-Harllo uncertainty locks, Stonewielder Blues route, Kharkanas bearings & Grizzin Farl, Necromancers story order & Tale 7 boundary).
   - Keep the **2 missing-text works** (`the-god-is-not-willing`, `upon-a-dark-of-evil-overlords`) transparently tagged in `data/works/malazan.json` / `docs/briefs/malazan.md` with zero fabricated primary-text claims.
2. **Corpus, Source-Separation & Anti-Leakage Gates:**
   - Register `malazan` with `"status": "separated"` in `sources/registry.json` and pass `node tools/check-sources.js --group malazan` (`0` visual leaks, `100%` rendered traceability, pure-renderer `kit/source` check).
   - Track B Tor / Tom Doherty Associates citations (`Author, Title (Edition), Ch. X`); `node tools/cite-check.js --group malazan` (`0/0`).
   - Full-corpus `check_leakage.py` (`0` verbatim `>= 12`-word spans, `0` forbidden paths across all 6.14M+ words).
   - `node tools/guide.js --check`, `node tools/depth.js --write research/depth-audit.json && node tools/depth.js --check`, `node tools/lint-canon.js`, byte-idempotence, and full `node --test tests/*.test.js` (syncing local-book counts in `tests/{evidence,guide,inventory}.test.js` if any board adds a new `book-01.json`).
3. **Scorecard:** Publish candid evaluation in `$CORPUS_DIR/extractions/malazan/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/malazan.md`.
