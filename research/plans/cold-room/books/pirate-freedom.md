# Cold-Room Per-Book Execution Plan — *Pirate Freedom*

- **Work ID:** `pirate-freedom` · **Group:** `pirate-freedom` · **Subject:** `memory`
- **Primary Edition:** Gene Wolfe, *Pirate Freedom* (Tor Books, 2007 first edition; print ISBN `978-0-7653-1878-7`), complete normalized primary text (`36` units, `2,706` paragraphs, `117,415` words, pp. 13–320) in `$CORPUS_DIR/books/pirate-freedom/pirate-freedom/`.
- **Governing Protocol:** [`../PROTOCOL.md`](../PROTOCOL.md) and [`../templates/01..04`](../templates/).

---

## 1. Why *Pirate Freedom* Is the Pilot Calibration Book

Prior to this plan, *Pirate Freedom* went through a coarse 7-window ebook crawl (`b6e860ab`). An audit of `efe1daf4..b6e860ab` revealed that **89.2%** of all JSON lines (**82.8%** excluding `land.json`) stayed identical to pre-crawl web-summary artifacts because:
- `buildLandMap()` loaded legacy `data/pirate-freedom/*.json` files from disk and patched ~10 items;
- `buildGenealogy()` loaded the pre-crawl `research/companions-v3/lineages/pirate-freedom-genealogy.json` dossier verbatim and patched ~12 notes;
- `buildTimeline()` retained the pre-crawl 31-event skeleton;
- 36 units were collapsed into 7 ~18k–20k-word windows with no per-chapter evaluation and no formal cross-chapter index.

Executing the full 6-stage cold-room pipeline on *Pirate Freedom* provides a direct, measurable before-vs-after test of the new templates.

---

## 2. Stage 0 & Stage 1 — Atomic 36-Unit Partition (6 Parallel Cold-Room Evaluators)

Each evaluator reads **ONLY** its 6 assigned units from `$CORPUS_DIR/books/pirate-freedom/pirate-freedom/` (`paragraphs.jsonl` + `chapters/NNN-*.md` + `meta.json`) and is strictly barred from reading the public atlas repository or prior coarse extractions.

| Lane | Assigned Units | Pages | Output Directory (`$CORPUS_DIR/extractions/pirate-freedom/cold-room/chapters/`) | Exclusive Scratch |
| --- | --- | --- | --- | --- |
| **PF-1** | `u01` Preface, `u02` Ch. 1–`u06` Ch. 5 | pp. 13–59 | `u01-preface.{json,md}` .. `u06-ch05.{json,md}` | `.scratch/pf-eval-1/` |
| **PF-2** | `u07` Ch. 6–`u12` Ch. 11 | pp. 61–118 | `u07-ch06.{json,md}` .. `u12-ch11.{json,md}` | `.scratch/pf-eval-2/` |
| **PF-3** | `u13` Ch. 12–`u18` Ch. 17 | pp. 119–170 | `u13-ch12.{json,md}` .. `u18-ch17.{json,md}` | `.scratch/pf-eval-3/` |
| **PF-4** | `u19` Ch. 18–`u24` Ch. 23 | pp. 173–222 | `u19-ch18.{json,md}` .. `u24-ch23.{json,md}` | `.scratch/pf-eval-4/` |
| **PF-5** | `u25` Ch. 24–`u30` Ch. 29 | pp. 225–275 | `u25-ch24.{json,md}` .. `u30-ch29.{json,md}` | `.scratch/pf-eval-5/` |
| **PF-6** | `u31` Ch. 30–`u35` Ch. 34, `u36` Glossary | pp. 277–320 | `u31-ch30.{json,md}` .. `u36-glossary.{json,md}` | `.scratch/pf-eval-6/` |

---

## 3. Stage 2 — Sequencing & Cross-Chapter Index

Consolidate all 36 atomic JSON files into `$CORPUS_DIR/extractions/pirate-freedom/cold-room/cross-index.{json,md}`, resolving all five matrices:
1. **Triple Sequence:** Reading order (including `Preface` rectory confession and every Ch. 1, 14, 20, 21, 34 modern parish frame interruption) × Personal sequence × External 17th-c./21st-c. historical brackets.
2. **Cast & Guise Lifecycle:** Every recurring real character across all 36 units (including officers, crew, clergy, merchants, guides, and captains omitted by pre-crawl summaries), keeping disguises (`Sabina`/`Novia`/`cabin boy`, `Estrellita`/`Señora`) and personal-time roles strictly separated.
3. **Ship, Object, Document & Gold Custody:** Every vessel (*Santa Charita* → *Weald*, *Macérer*, *Duquesa de Corruna*/*New Ark*, *Windward*, *Magdelena*, *Rosa*, *Castillo Blanco*, *Santa Lucía*, *San Vincente de Zaragozza* → *Santa Sabina de Roma*/*Sabina*, *Bretagne*, Burt's 7-ship Pacific muster, *San Felipo*/*Socorro*/*Zumaya*) and every clue object (ice water, handspike, hammer, watches, roast chicken, parrots, guitar, spare musket, coerced bill of sale + French manumission, Pearl Coast maps, Peruvian bullion).
4. **Spatial Voyage & Break Matrix:** Real Caribbean/Spanish Main/Pacific/Central American geography vs. fictional sites, separating verified sail/march legs from unexplained leaps (monastery gate, Ignacio Havana→Veracruz, Lesage Tortuga→Río Hato, Gulf hurricane→radio rescue, planned Miami→Havana return).
5. **Epistemic, Contradiction & Mystery Cross-Index:** Preface murder vs. Ch. 13 Michet comparison, Ch. 1 summers self-correction, Ch. 7 Port Royal rationalization, Ch. 8 Gagne duel vs. Ch. 21 Valentin cave, Ch. 4→10→18 Estrellita/Sabina hands swap, Ch. 13 `"rital"` from Lesage, Ch. 20 Voice of God, Ch. 23 Jaime's survival in hold, Ch. 33 Lesage's timeline hole, Ch. 1→34 roast chicken & likeness & open flight ending.

---

## 4. Stage 3 & Stage 4 — Cold-Room Blueprint & Ground-Up Rebuild

- Author `$CORPUS_DIR/extractions/pirate-freedom/cold-room/blueprint.md` strictly from Stage 2, choosing the optimal multi-sheet suite (evaluating Map, Genealogy, Timeline, AND whether a dedicated world-native **Confession, Clues & Custody Board** (`diagram:board` v2) earns its place alongside them!).
- Rewrite `tools/generators/pirate-freedom.js` cleanly from scratch — **zero `readJSON` calls to prior `data/pirate-freedom*/` outputs or pre-crawl `companions-v3` dossiers** (Natural Earth coastlines preserved strictly as raw cartographic base).
- Achieve **100% unit coverage (`36 / 36` units)** across the rebuilt sheet suite, `0%` duplicate timeline visit notes, `0` card piercings / `0` 1x crossings on genealogy, `0` review findings, and real headless Chromium PNG inspection across full sheets, quadrant crops, and interactive reader (desktop + mobile) inside the rewritten UI.

---

## 5. Stage 5 — Reconciliation, Leakage Check, Quality Evaluation & STOP Gate

- Reconcile shared registers (`data/works/memory.json`, `data/plates/memory.json`, `docs/briefs/memory.md`, `docs/readings/memory.md`, `data/comparisons.json`, `data/taxonomy.json`), `tests/pirate-freedom.test.js`, and any obsolete pre-crawl count pins.
- Verify **0 verbatim leakage spans >= 12 words** via `$CORPUS_DIR/tools/check_leakage.py`.
- Run all Mythograph quality gates (`check.js`, `review.js`, `cite-check.js`, `depth.js`, `lint-canon.js`, `guide.js`, `briefs.js`, `node --test`).
- Complete the candid **Cold-Room Quality Evaluation Scorecard** (`templates/04-quality-evaluation.md`) in both `$CORPUS_DIR/extractions/pirate-freedom/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/pirate-freedom.md`.
- **STOP after Pirate Freedom** and report observations on rewrite quality (and on the UI cold review/rewrite) against the new templates before touching any second book.
