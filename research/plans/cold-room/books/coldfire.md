# Cold-Room Multi-Book Execution Plan — *The Coldfire Trilogy & Prequels*

- **Group:** `coldfire` · **Subject:** `annals` · **Author:** C. S. Friedman
- **Scaling Tier:** **Tier 1 Multi-Book Series (2-Tier Hierarchical Cross-Reference)** — first full multi-book execution bridging single-volume/duology pilots (`Pirate Freedom`, `The Sorcerer’s House`, `The Wizard Knight`) to long cycles (`The Solar Cycle`, `Malazan`).
- **Scope (`5` Complete Primary Texts in `$CORPUS_DIR/books/coldfire/`):**
  - **Core Trilogy (`3` novels — primary narrative spine):**
    1. *Black Sun Rising* (`black-sun-rising`, orig. DAW Books, 1991): `48` narrative units (`prologue`, `ch01`–`ch46`, `epilogue`), `3,787` paragraphs, `200,337` words, pp. 11–594.
    2. *When True Night Falls* (`when-true-night-falls`, orig. DAW Books, 1993): `51` narrative units (`prologue`, `ch01`–`ch49`, `epilogue`), `4,146` paragraphs, `223,476` words, pp. 11–646.
    3. *Crown of Shadows* (`crown-of-shadows`, orig. DAW Books, 1995): `46` narrative units (`prologue`, `ch01`–`ch45`), `2,818` paragraphs, `169,911` words, pp. 14–496.
    *(Core Trilogy Subtotal: `145` units, `10,751` paragraphs, `593,724` words.)*
  - **Registered Companion Prequels (`2` works in `data/works/annals.json` under `group: "coldfire"`):**
    4. *Nightborn: Coldfire Rising* (`nightborn-coldfire-rising`, DAW Books, 2023; Year 1 Landing): `24` narrative units (`ch01`–`ch23`, `epilogue-year-2`), `1,472` paragraphs, `77,461` words, pp. 13–242.
    5. *Dominion* (`dominion`, Year 613 prequel novella; collected with *Nightborn*): `1` structural unit (`dominion-year-613`), `314` paragraphs, `19,060` words, pp. 246–296.
  - **Combined Total:** **`5` books, `170` non-empty narrative units, `12,537` paragraphs, `690,245` words** (`100%` primary text coverage in `$CORPUS_DIR`, `0` missing works; print page bounds verified on all 5 volumes).
- **Governing Protocol:** [`../PROTOCOL.md`](../PROTOCOL.md) and [`../templates/01..04`](../templates/) (incorporating all P0–P2 craft and multi-book scaling lessons).

---

## 1. Stage 0 — Series Intake, Reading Order & Cold-Room Guardrails

*Coldfire* spans **twelve centuries of Erna’s planetary history** across three distinct narrative epochs:
1. **Year 1–2 Landing (*Nightborn: Coldfire Rising*):** Human colony arrival, first contact with planetary Fae (Solar, Earth, Tidal, Dark), early survival, and the founding myths distorted over the next millennium.
2. **Year 613 (*Dominion*):** Mid-epoch Bridge showing Gerald Tarrant’s survival as the Hunter of the Forest of Shadows and the rising Church/political order across the Eastern Continent.
3. **Year ~1200+ (Core Trilogy — *Black Sun Rising*, *When True Night Falls*, *Crown of Shadows*):** The main quest linking Warrior-Priest Damien Vryce, Gerald Tarrant (the Hunter / Neocount of Merentha), Adept Ciani of Faraday, Sorcerer Senzei, Hesseth of the rakh, Andrys, Jenseny, Narilka, Patriarchs/Church hierarchy, and the demon Calesta across both Eastern and Western Continents.

**Execution Sequence Rule:** Extract the **Core Trilogy first** in publication order (`BSR -> WTNF -> CoS`), followed by the **two prequels** (`Nightborn -> Dominion`), running a **per-book validation & cross-index checkpoint after every single volume** before opening the next volume. This lets Stage 2 directly measure how the 1,200-year historical myths stated inside the trilogy corroborate or contradict the primary Year 1 and Year 613 prequel texts!

**Hard Stage 0–4 Isolation Law:** Stage 0–4 agents MUST NOT read existing `data/coldfire*/*.json`, legacy `tools/generators/coldfire*.js`, `docs/briefs/annals.md`, or `docs/readings/annals.md`. All inputs come strictly from `$CORPUS_DIR/books/coldfire/<work_id>/` (`paragraphs.jsonl`, `toc.json`, `meta.json`).

---

## 2. Stage 1 — Book-by-Book Word-Budgeted Atomic Extraction (`39` Lanes)

Every Stage 1 lane enforces the P0–P2 scaling rule: **`<= 22,000` words AND `<= 6` units per evaluator** (`<= 8` concurrent sub-agents per rolling wave per `$WT_MAX_SUBAGENTS`), emitting one standalone `uNN-<unit>.json` + `uNN-<unit>.md` per unit with exact `(p, page)` bounds and strict Template 01 keys/enums (`item` inside `objects_vessels_custody`, `{ callbacks_to_earlier, forward_hooks }` inside `cross_chapter_hooks`, strict `"present"|"mentioned"`, `"visited"|"mentioned"`, and 4-tier epistemic enums).

### Book 1 — *Black Sun Rising* (`48` units · `3,787` ¶ · `200,337` words · `11` lanes in 2 waves)
Output: `$CORPUS_DIR/extractions/coldfire/cold-room/black-sun-rising/chapters/`

| Lane | Assigned Units | Pages | Units | Paragraphs | Words | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **CF-B1-01** | `u01` `prologue` – `u06` `ch05` | pp. 11–67 | 6 | 365 | 18,659 | `.scratch/cf-b1-01/` |
| **CF-B1-02** | `u07` `ch06` – `u12` `ch11` | pp. 68–102 | 6 | 253 | 10,892 | `.scratch/cf-b1-02/` |
| **CF-B1-03** | `u13` `ch12` – `u18` `ch17` | pp. 103–168 | 6 | 445 | 21,938 | `.scratch/cf-b1-03/` |
| **CF-B1-04** | `u19` `ch18` – `u24` `ch23` | pp. 169–227 | 6 | 430 | 19,481 | `.scratch/cf-b1-04/` |
| **CF-B1-05** | `u25` `ch24` – `u28` `ch27` | pp. 228–277 | 4 | 317 | 17,747 | `.scratch/cf-b1-05/` |
| **CF-B1-06** | `u29` `ch28` – `u31` `ch30` | pp. 279–340 | 3 | 382 | 21,679 | `.scratch/cf-b1-06/` |
| **CF-B1-07** | `u32` `ch31` – `u34` `ch33` | pp. 341–385 | 3 | 278 | 15,697 | `.scratch/cf-b1-07/` |
| **CF-B1-08** | `u35` `ch34` *(16.6k w)* – `u36` `ch35` | pp. 386–438 | 2 | 356 | 18,898 | `.scratch/cf-b1-08/` |
| **CF-B1-09** | `u37` `ch36` – `u41` `ch40` | pp. 439–493 | 5 | 368 | 18,773 | `.scratch/cf-b1-09/` |
| **CF-B1-10** | `u42` `ch41` – `u44` `ch43` | pp. 494–542 | 3 | 296 | 17,996 | `.scratch/cf-b1-10/` |
| **CF-B1-11** | `u45` `ch44` – `u48` `epilogue` | pp. 543–594 | 4 | 297 | 18,577 | `.scratch/cf-b1-11/` |

*Book 1 Gate:* `validate_cold_room.py --strict-enums` (`48/48` units) -> Book 1 alias pass (`black-sun-rising/book-aliases.json`) -> Book 1 cross-index (`black-sun-rising/book-cross-index.{json,md}`).

### Book 2 — *When True Night Falls* (`51` units · `4,146` ¶ · `223,476` words · `12` lanes in 2 waves)
Output: `$CORPUS_DIR/extractions/coldfire/cold-room/when-true-night-falls/chapters/`

| Lane | Assigned Units | Pages | Units | Paragraphs | Words | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **CF-B2-01** | `u01` `prologue` – `u04` `ch03` | pp. 11–68 | 4 | 322 | 20,440 | `.scratch/cf-b2-01/` |
| **CF-B2-02** | `u05` `ch04` – `u08` `ch07` | pp. 69–123 | 4 | 320 | 19,387 | `.scratch/cf-b2-02/` |
| **CF-B2-03** | `u09` `ch08` – `u14` `ch13` | pp. 124–184 | 6 | 414 | 21,012 | `.scratch/cf-b2-03/` |
| **CF-B2-04** | `u15` `ch14` – `u20` `ch19` | pp. 186–239 | 6 | 355 | 18,717 | `.scratch/cf-b2-04/` |
| **CF-B2-05** | `u21` `ch20` – `u23` `ch22` | pp. 240–297 | 3 | 372 | 20,831 | `.scratch/cf-b2-05/` |
| **CF-B2-06** | `u24` `ch23` – `u28` `ch27` | pp. 298–348 | 5 | 347 | 18,194 | `.scratch/cf-b2-06/` |
| **CF-B2-07** | `u29` `ch28` – `u31` `ch30` | pp. 349–396 | 3 | 301 | 17,007 | `.scratch/cf-b2-07/` |
| **CF-B2-08** | `u32` `ch31` – `u34` `ch33` | pp. 397–432 | 3 | 280 | 12,130 | `.scratch/cf-b2-08/` |
| **CF-B2-09** | `u35` `ch34` – `u37` `ch36` | pp. 433–482 | 3 | 368 | 17,390 | `.scratch/cf-b2-09/` |
| **CF-B2-10** | `u38` `ch37` – `u40` `ch39` | pp. 483–541 | 3 | 396 | 21,934 | `.scratch/cf-b2-10/` |
| **CF-B2-11** | `u41` `ch40` – `u46` `ch45` | pp. 542–592 | 6 | 354 | 17,257 | `.scratch/cf-b2-11/` |
| **CF-B2-12** | `u47` `ch46` – `u51` `epilogue` | pp. 593–646 | 5 | 317 | 19,177 | `.scratch/cf-b2-12/` |

*Book 2 Gate:* `validate_cold_room.py --strict-enums` (`51/51` units) -> Book 2 alias + cross-index checkpoint -> cross-book continuity check against Book 1 (`BSR <-> WTNF`).

### Book 3 — *Crown of Shadows* (`46` units · `2,818` ¶ · `169,911` words · `10` lanes in 2 waves)
Output: `$CORPUS_DIR/extractions/coldfire/cold-room/crown-of-shadows/chapters/`

| Lane | Assigned Units | Pages | Units | Paragraphs | Words | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **CF-B3-01** | `u01` `prologue` – `u05` `ch04` | pp. 14–68 | 5 | 328 | 19,678 | `.scratch/cf-b3-01/` |
| **CF-B3-02** | `u06` `ch05` – `u10` `ch09` | pp. 69–124 | 5 | 339 | 19,766 | `.scratch/cf-b3-02/` |
| **CF-B3-03** | `u11` `ch10` – `u16` `ch15` | pp. 125–168 | 6 | 251 | 15,338 | `.scratch/cf-b3-03/` |
| **CF-B3-04** | `u17` `ch16` – `u21` `ch20` | pp. 169–225 | 5 | 341 | 19,870 | `.scratch/cf-b3-04/` |
| **CF-B3-05** | `u22` `ch21` – `u27` `ch26` | pp. 226–267 | 6 | 295 | 14,147 | `.scratch/cf-b3-05/` |
| **CF-B3-06** | `u28` `ch27` – `u32` `ch31` | pp. 268–320 | 5 | 301 | 18,167 | `.scratch/cf-b3-06/` |
| **CF-B3-07** | `u33` `ch32` – `u36` `ch35` | pp. 321–360 | 4 | 195 | 14,272 | `.scratch/cf-b3-07/` |
| **CF-B3-08** | `u37` `ch36` – `u38` `ch37` | pp. 361–406 | 2 | 289 | 16,954 | `.scratch/cf-b3-08/` |
| **CF-B3-09** | `u39` `ch38` – `u42` `ch41` | pp. 407–459 | 4 | 306 | 19,090 | `.scratch/cf-b3-09/` |
| **CF-B3-10** | `u43` `ch42` – `u46` `ch45` | pp. 460–496 | 4 | 173 | 12,629 | `.scratch/cf-b3-10/` |

*Book 3 Gate:* `validate_cold_room.py --strict-enums` (`46/46` units) -> Book 3 alias + cross-index checkpoint -> **Trilogy Rollup** (`BSR + WTNF + CoS`).

### Companion Prequels — *Nightborn: Coldfire Rising* (`24` units) & *Dominion* (`1` unit) (`6` lanes in 1 wave)
Output: `$CORPUS_DIR/extractions/coldfire/cold-room/{nightborn-coldfire-rising,dominion}/chapters/`

| Lane | Book & Assigned Units | Pages | Units | Paragraphs | Words | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **CF-NB-01** | *Nightborn* `u01` `ch01` – `u05` `ch05` | pp. 13–63 | 5 | 334 | 16,641 | `.scratch/cf-nb-01/` |
| **CF-NB-02** | *Nightborn* `u06` `ch06` – `u10` `ch10` | pp. 64–118 | 5 | 361 | 18,933 | `.scratch/cf-nb-02/` |
| **CF-NB-03** | *Nightborn* `u11` `ch11` – `u15` `ch15` | pp. 119–168 | 5 | 311 | 17,170 | `.scratch/cf-nb-03/` |
| **CF-NB-04** | *Nightborn* `u16` `ch16` – `u20` `ch20` | pp. 169–215 | 5 | 286 | 16,261 | `.scratch/cf-nb-04/` |
| **CF-NB-05** | *Nightborn* `u21` `ch21` – `u24` `epilogue-year-2` | pp. 216–242 | 4 | 180 | 8,456 | `.scratch/cf-nb-05/` |
| **CF-DOM-01** | *Dominion* `u01` `dominion-year-613` *(sub-read in 2 internal scene windows `p=1..160` + `p=161..314`, merged into one validated `u01-dominion-year-613.json`)* | pp. 246–296 | 1 | 314 | 19,060 | `.scratch/cf-dom-01/` |

---

## 3. Stage 1.5 & Stage 2 — 2-Tier Cross-Reference Architecture

After all 5 books pass `validate_cold_room.py --strict-enums` (`170/170` units), merge per-book checkpoints via:
```sh
python3 "$CORPUS_DIR/tools/build_cross_index.py" \
  --volume NB:$CORPUS_DIR/extractions/coldfire/cold-room/nightborn-coldfire-rising/chapters \
  --volume DOM:$CORPUS_DIR/extractions/coldfire/cold-room/dominion/chapters \
  --volume B1:$CORPUS_DIR/extractions/coldfire/cold-room/black-sun-rising/chapters \
  --volume B2:$CORPUS_DIR/extractions/coldfire/cold-room/when-true-night-falls/chapters \
  --volume B3:$CORPUS_DIR/extractions/coldfire/cold-room/crown-of-shadows/chapters \
  --aliases $CORPUS_DIR/extractions/coldfire/cold-room/series-aliases.json \
  --out $CORPUS_DIR/extractions/coldfire/cold-room/master-cross-index.json
```

### Mandatory Coldfire Cross-Reference Dimensions
1. **1,200-Year Erna Chronology & Myth-vs.-History Matrix (`Matrix 1`):** Anchor Year 1–2 (*Nightborn*), Year 613 (*Dominion*), the Founding of the Church / Tarrant’s Sacrifice (~Year 300), and the Year ~1200+ trilogy timeline (including exact dates of the Church purge and transit intervals). Explicitly contrast Year 1 historical facts (*Nightborn*) against 12th-century Church folklore stated in *Black Sun Rising*–*Crown of Shadows*.
2. **Cast, Pacts, Lineages & Demon/Iezu Separation (`Matrix 2`):** Track every named human, rakh, and Iezu across all 5 books with strict identity boundaries:
   - Keep **Gerald Tarrant**’s sequential titles (`Prophet -> Neocount of Merentha -> the Hunter`) on one multi-form card while keeping his **Unnamed / dark Fae pact patron**, his **slain family**, and **Calesta** strictly separate.
   - Separate **Senzei**, **Ciani**, **Damien Vryce**, **Hesseth**, **Andrys**, **Jenseny**, **Narilka**, **Matriarch/Patriarch clergy**, and Year 1 colonists without collapsing historical predecessors into trilogy descendants unless textually proven.
3. **Fae Economy, Ley-Line Workings & Artifact Custody (`Matrix 3`):** Track every major working, sacrifice, artifact, and Fae-type transformation across the 5 books (Solar, Tidal, Earth, Dark Fae; Phase I/II/III Fae interactions; sacrificial costs of Damien’s workings vs. Tarrant’s fear-feeding; Senzei’s work; Calesta’s corruption; *Dominion*’s Year 613 workings).
4. **Erna Continental & Trans-Oceanic Voyages (`Matrix 4`):** Build exact ordered itineraries for every recurring traveler across **both** the Eastern Continent (Jaggonath, Merentha, West Haven, Forest of Shadows, Black River, Lemaire, Jheng, East Haven, Church strongholds), the Eastern/Western sea crossings, the Western/rakh continent, and the Year 1 Landing theater — flagging every off-page or multi-century gap as a `break`.
5. **Cross-Book Callbacks & Epistemic Audit (`Matrix 5`):** Cross-link every doctrinal lie, suppressed Church record, Tarrant’s true motive behind the Sacrifice, Calesta’s manipulations, and prequel-to-trilogy callbacks across `NB:u01..u24`, `DOM:u01`, `B1:u01..u48`, `B2:u01..u51`, and `B3:u01..u46`.

---

## 4. Stage 3 & Stage 4 — Clean-Slate Blueprint & Benchmark Craft Execution

Working strictly from Stage 2 (`master-cross-index.{json,md}`), author `$CORPUS_DIR/extractions/coldfire/cold-room/blueprint.md` guaranteeing **`100%` unit coverage (`170/170` units)** across a clean modular generator (`tools/generators/coldfire.js` + `tools/generators/coldfire/{common,land,genealogy,phase,timeline}.js`, zero legacy reads).

### Target Form-Native Craft Contract (No Post-Hoc Remediation Debt)
- **Geographic Atlas (`coldfire`, `land` — 1 dedicated worker):** Sculpted continental Erna map (Eastern & Western continents, oceans, tectonic seismic/Fae zones, plus Year 1 Landing inset panel if structurally justified by Stage 2) with **continuous single-character protagonist routes per volume** (`routes[0]`, `major: true` for Damien Vryce / Gerald Tarrant per volume + solo companion routes for Ciani, Hesseth, Senzei, Jenseny, Narilka, Andrys, Calesta; zero chapter-chunk splits or diverging bundles).
- **Genealogy & Pacts (`coldfire-genealogy`, `genealogy` — 1 dedicated worker):** Full-width horizontal epoch/faction bands (zero `2×2` severed box grids), **`0` hidden primary edges at zoom 1** (`100%` zoom-1 visibility target), `0` crossings, `0` card piercings, `0` orphans, `5–6` stepped `solid` anchors, `2` engraved masthead `vignettes` (e.g., *Black Sun & Sacrificial Cross* / *Forest of Shadows & Fae Seismic Ring*), and `1–2` open-pocket `annotations`.
- **Fae Economy Board (`coldfire-phase`, `diagram:board` — 1 dedicated worker):** Open-parchment folio (`0` nested rectangular `band` enclosures) using sculpted world-native `shape` motifs (Solar/Tidal/Earth/Dark Fae channels, ley-tectonic currents, sacrificial cost scales, Phase I–III shift emblems), interactive hypothesis/lens toggles, and **`3–5` curated step-through tours** (`books[].routes`, `0%` duplicate/templated visits).
- **Twelve-Century Chronology (`coldfire-timeline`, `timeline:chronicle` — 1 dedicated worker):** Balanced multi-epoch piecewise segments (`Year 1–2 Landing // Year 613 Dominion // Year ~1200+ Trilogy` with `//` century breaks), `routes[0]` complete reading/chronological tour + solo character lifelines, `0%` duplicate visit notes, zero link-through-label collisions across all presets.
- **Stage 4 Visual Sign-Off:** Multi-round Chromium CDP QA across **Parchment, Obsidian (`relief`), and Ink**, 4× 2× quadrant crops, and desktop/mobile live reader views compared side-by-side against `treasure-island` / `solar-blue-green`, `sorcerers-house-genealogy` / `pirate-freedom-genealogy`, and `sorcerers-house-letters` / `pirate-freedom-board`. Clear **both `0 must` AND `0 look`** in `review.js --all` and `depthScore: 1` in `depth.js` during staging.

---

## 5. Stage 5 — Reconciliation Inventory, Anti-Leakage & Scorecard

ONLY after Stage 4 clears visual QA and staging gates, reconcile against `HEAD`:
1. **Immutable Contracts & Witnesses to Preserve:**
   - Wave 21 `data/comparisons.json` `flight` witness: `#coldfire-timeline?event=cf-halos`.
   - Exact sheet IDs (`coldfire`, `coldfire-genealogy`, `coldfire-phase`, `coldfire-timeline`), `STAGE=live`, and exact 5 work titles registered in `data/works/annals.json`.
   - Canonical dates & canon repairs verified in `tests/coldfire.test.js` (e.g., Year 1 Landing, Year 613 *Dominion*, Church purge date, Phase II / Senzei fidelity) — verify every factual pin directly against Stage 2 primary text and document any primary-text corrections explicitly.
2. **Corpus & Anti-Leakage Gates:**
   - Track B DAW Books citations (exact print page ranges verified from Stage 1); zero web URLs / zero weak citations (`node tools/cite-check.js --group coldfire`).
   - Full-corpus `python3 "$CORPUS_DIR/tools/check_leakage.py" --corpus-root "$CORPUS_DIR" --repo .` (`0` verbatim `>= 12`-word spans, `0` forbidden paths).
   - `node tools/guide.js --check`, `node tools/depth.js --write research/depth-audit.json && node tools/depth.js --check`, `node tools/lint-canon.js`, byte-idempotence, and full `node --test tests/*.test.js` (updating corpus local-book counters in `tests/{evidence,guide,inventory}.test.js` ONLY if `map.json` `books[]` file count changes).
3. **Scorecard:** Publish candid evaluation in `$CORPUS_DIR/extractions/coldfire/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/coldfire.md`.
