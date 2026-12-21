# Cold-Room Per-Book Execution Plan — *The Wizard Knight*

- **Work IDs:** `the-knight` + `the-wizard` · **Group:** `wizard-knight` · **Subject:** `memory`
- **Primary Edition:** Gene Wolfe, *The Wizard Knight* (Tom Doherty Associates / Tor Essentials, 2020 omnibus; original copyright 2004; print ISBN `978-1-250-23744-6`), complete normalized primary text across two volumes in `$CORPUS_DIR/books/wizard-knight/`:
  - *The Knight* (`the-knight`): `71` units (`unit01` epigraph, `glossary`, `ch01`–`ch69`), `6,072` paragraphs, `161,572` words, pp. 17–430.
  - *The Wizard* (`the-wizard`): `42` units (`unit01` epigraph1, `glossary`, `ch01`–`ch40`), `7,982` paragraphs, `188,065` words, pp. 435–909.
  - **Combined Total:** `113` structural units, `14,054` paragraphs, `349,637` words.
- **Governing Protocol:** [`../PROTOCOL.md`](../PROTOCOL.md) and [`../templates/01..04`](../templates/).

---

## 1. Stage 0 — Book Intake & Two-Volume Letter-Frame Structure

*The Wizard Knight* is a continuous two-volume first-person letter addressed by Able (Sir Able of the High Heart) to his elder brother Ben across seven nested mythological worlds (*Aelfrice* / *Mythgarthr* / *Skai* / *Kleos* / *Muspel* / *Jotunland* / *Niflheim* — verified strictly from primary text in Stage 1). Each volume opens with an epigraph and an authorial *Significant Names* glossary, followed by `69` shorter chapters in *The Knight* and `40` longer chapters in *The Wizard*.

Because Able writes retrospectively while crossing realms with different time rates, bearing shifting physical forms, titles, horses, weapons, and oaths, every Stage 1 evaluator records:
- exact `(unit, p, page)` locators inside that volume's bounds,
- narrator-frame interruptions addressed to Ben and retrospective self-corrections inside `narrator_frame`,
- world/realm transitions, elapsed-time dilation clues, and season/calendar markers inside `temporal_anchors`,
- strict Template 01 enum values (`presence`: `"present" | "mentioned"`, `visited_or_mentioned`: `"visited" | "mentioned"`, epistemic tiers: `"canonical" | "inferred" | "disputed" | "false-belief"`).

All Stage 0–4 agents operate under strict Zero-Anchoring Cold-Room Isolation: zero reads from public atlas sheet outputs (`data/**`), legacy generators, `docs/briefs/*`, `docs/readings/*`, pre-crawl dossiers, or earlier coarse-window extractions.

---

## 2. Stage 1 — Atomic 113-Unit Partition (24 Cold-Room Evaluators in 3 Waves of 8)

Each evaluator reads **ONLY** its `3`–`6` assigned units from `$CORPUS_DIR/books/wizard-knight/{the-knight,the-wizard}/` (`paragraphs.jsonl`, `toc.json`, `meta.json`) and writes one standalone JSON + Markdown pair per unit.

### Volume 1 — *The Knight* (`71` units, 12 lanes)

Output directory: `$CORPUS_DIR/extractions/wizard-knight/cold-room/the-knight/chapters/`

| Lane | Assigned Units | Pages | Units | Paragraphs | Words | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **WK-K01** | `u01` `unit01` – `u06` `ch04` | pp. 17–49 | 6 | 561 | 11,762 | `.scratch/wk-eval-k01/` |
| **WK-K02** | `u07` `ch05` – `u12` `ch10` | pp. 50–83 | 6 | 535 | 13,408 | `.scratch/wk-eval-k02/` |
| **WK-K03** | `u13` `ch11` – `u18` `ch16` | pp. 84–117 | 6 | 481 | 13,657 | `.scratch/wk-eval-k03/` |
| **WK-K04** | `u19` `ch17` – `u24` `ch22` | pp. 118–148 | 6 | 338 | 12,886 | `.scratch/wk-eval-k04/` |
| **WK-K05** | `u25` `ch23` – `u30` `ch28` | pp. 149–183 | 6 | 495 | 14,636 | `.scratch/wk-eval-k05/` |
| **WK-K06** | `u31` `ch29` – `u36` `ch34` | pp. 184–222 | 6 | 457 | 16,461 | `.scratch/wk-eval-k06/` |
| **WK-K07** | `u37` `ch35` – `u42` `ch40` | pp. 223–253 | 6 | 478 | 11,786 | `.scratch/wk-eval-k07/` |
| **WK-K08** | `u43` `ch41` – `u48` `ch46` | pp. 254–292 | 6 | 553 | 15,797 | `.scratch/wk-eval-k08/` |
| **WK-K09** | `u49` `ch47` – `u54` `ch52` | pp. 293–331 | 6 | 614 | 14,678 | `.scratch/wk-eval-k09/` |
| **WK-K10** | `u55` `ch53` – `u60` `ch58` | pp. 332–363 | 6 | 535 | 10,957 | `.scratch/wk-eval-k10/` |
| **WK-K11** | `u61` `ch59` – `u65` `ch63` | pp. 364–395 | 5 | 517 | 11,877 | `.scratch/wk-eval-k11/` |
| **WK-K12** | `u66` `ch64` – `u71` `ch69` | pp. 396–430 | 6 | 508 | 13,667 | `.scratch/wk-eval-k12/` |

### Volume 2 — *The Wizard* (`42` units, 12 lanes)

Output directory: `$CORPUS_DIR/extractions/wizard-knight/cold-room/the-wizard/chapters/`

| Lane | Assigned Units | Pages | Units | Paragraphs | Words | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | ---: | --- |
| **WK-W01** | `u01` `unit01` – `u05` `ch03` | pp. 435–467 | 5 | 553 | 11,203 | `.scratch/wk-eval-w01/` |
| **WK-W02** | `u06` `ch04` – `u08` `ch06` | pp. 468–497 | 3 | 574 | 11,525 | `.scratch/wk-eval-w02/` |
| **WK-W03** | `u09` `ch07` – `u11` `ch09` | pp. 498–531 | 3 | 631 | 12,874 | `.scratch/wk-eval-w03/` |
| **WK-W04** | `u12` `ch10` – `u14` `ch12` | pp. 532–572 | 3 | 717 | 16,102 | `.scratch/wk-eval-w04/` |
| **WK-W05** | `u15` `ch13` – `u18` `ch16` | pp. 573–616 | 4 | 745 | 17,226 | `.scratch/wk-eval-w05/` |
| **WK-W06** | `u19` `ch17` – `u21` `ch19` | pp. 617–660 | 3 | 838 | 17,000 | `.scratch/wk-eval-w06/` |
| **WK-W07** | `u22` `ch20` – `u24` `ch22` | pp. 661–701 | 3 | 712 | 16,335 | `.scratch/wk-eval-w07/` |
| **WK-W08** | `u25` `ch23` – `u27` `ch25` | pp. 702–742 | 3 | 723 | 16,469 | `.scratch/wk-eval-w08/` |
| **WK-W09** | `u28` `ch26` – `u30` `ch28` | pp. 743–780 | 3 | 555 | 15,811 | `.scratch/wk-eval-w09/` |
| **WK-W10** | `u31` `ch29` – `u34` `ch32` | pp. 781–822 | 4 | 712 | 16,751 | `.scratch/wk-eval-w10/` |
| **WK-W11** | `u35` `ch33` – `u38` `ch36` | pp. 823–867 | 4 | 675 | 19,074 | `.scratch/wk-eval-w11/` |
| **WK-W12** | `u39` `ch37` – `u42` `ch40` | pp. 868–909 | 4 | 547 | 17,695 | `.scratch/wk-eval-w12/` |

Automated Stage 1 gate: `$CORPUS_DIR/tools/validate_cold_room.py --strict-enums` must pass on `71/71` *The Knight* units and `42/42` *The Wizard* units (`113/113` total) with zero schema, enum, or locator bound errors before Stage 1.5 begins.

---

## 3. Stage 1.5 & Stage 2 — Canonical Aliases & Unified Two-Volume Cross-Index

1. Run `$CORPUS_DIR/tools/build_cross_index.py --volume K:<knight-chapters> --volume W:<wizard-chapters> --out <cold-room>/cross-index-raw.json` to inspect `alias_candidates` across places, characters, and objects/weapons/ships/mounts.
2. Author `$CORPUS_DIR/extractions/wizard-knight/cold-room/aliases.json`, merging only genuine spelling/short-name variants of the same entity (never collapsing distinct incarnations, separate shapeshifters, or contested divine/mortal identities).
3. Re-run `build_cross_index.py` with `aliases.json` and synthesize `$CORPUS_DIR/extractions/wizard-knight/cold-room/cross-index.{json,md}` across all five mandatory matrices (Triple Sequence across the seven-world time-dilation seam, Cast & Forms/Disguises Lifecycle, Swords/Mounts/Ships/Oaths/Boon Custody, Seven-World & Mythgarthr Spatial Voyages/Breaks, and Epistemic/Contradiction/Mystery Cross-Index) plus the directed unit-to-unit callback table across `K:u01..K:u71` and `W:u01..W:u42`.

---

## 4. Stage 3 & Stage 4 — Clean-Slate Blueprint, Deterministic Generator & Real-Pixel QA

- Author `$CORPUS_DIR/extractions/wizard-knight/cold-room/blueprint.md` strictly from Stage 2 outputs, selecting the optimal multi-sheet suite from the two-volume novel's structural engine with `100%` unit coverage (`113/113` units).
- Build a clean, modular, deterministic generator (`tools/generators/wizard-knight.js` + `tools/generators/wizard-knight/*.js`) with **zero reads** from prior `data/wizard-knight*/` outputs or pre-crawl dossiers.
- Enforce Track B primary edition citations (`Gene Wolfe, The Knight (Tor Essentials omnibus, 2020), ...` / `Gene Wolfe, The Wizard (Tor Essentials omnibus, 2020), ...`), plain original prose (`< 12` consecutive source words), `0%` duplicate timeline visit notes, `0` `review.js` findings, single-sheet `depth.js` compliance, and multi-round Chromium PNG + CDP interactive reader visual QA (full plates + 4 quadrant crops + desktop `1360x900` + mobile `390x844` + alternate styles).

---

## 5. Stage 5 — Post-Draft Reconciliation, Anti-Leakage Gate & Quality Scorecard

- Inspect legacy `HEAD` artifacts and tests ONLY after Stage 4 passes visual QA: compute compact-coordinate canonicalized rewrite ratios, preserve hard canon/epistemic invariants, reconcile obsolete pre-crawl count/index pins, and update shared registers (`data/works/memory.json`, `data/plates/memory.json`, `docs/briefs/memory.md`, `docs/readings/memory.md`, `data/comparisons.json`, `data/tours.json`, `data/taxonomy.json`, generated guides).
- Run `$CORPUS_DIR/tools/check_leakage.py` across the full corpus (`0` verbatim `>= 12`-word spans, `0` forbidden paths/filenames, `indexed > 0` n-grams).
- Pass every Mythograph verification gate (`check.js`, `review.js`, `cite-check.js`, `depth.js`, `lint-canon.js`, `guide.js --check`, `briefs.js`, generator idempotence, and full `node --test`).
- Publish the candid Cold-Room Quality Evaluation Scorecard in `$CORPUS_DIR/extractions/wizard-knight/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/wizard-knight.md`.
