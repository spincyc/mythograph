# Cold-Room Per-Book Execution Plan — *The Sorcerer's House*

- **Work ID:** `the-sorcerers-house` · **Group:** `sorcerers-house` · **Subject:** `memory`
- **Primary Edition:** Gene Wolfe, *The Sorcerer's House* (Tor Books, 2010 first edition; hardcover pagination pp. 9–302; ISBN `978-0-7653-2458-0`), complete normalized primary text (`46` units, `3,511` paragraphs, `80,331` words, pp. 9–302) in `$CORPUS_DIR/books/sorcerers-house/the-sorcerers-house/`.
- **Governing Protocol:** [`../PROTOCOL.md`](../PROTOCOL.md) and [`../templates/01..04`](../templates/).

---

## 1. Stage 0 — Book Intake & Epistolary Structure

*The Sorcerer's House* is a 46-unit epistolary work consisting of `44` numbered letters (`letter01`–`letter44`, pp. 9–297) plus two back-matter apparatus units (`compiler-s-note`, pp. 299–300; `significant-names`, pp. 301–302). Because epistolary sequencing depends on sender/recipient attribution, post-hoc compilation, enclosures, delays, and persona shifts across letters, every Stage 1 evaluator records exact letter metadata (`sender`, `recipient`, `salutation`, `signature`, `letter_date_or_gap`, `writing_location`, and `frame_interruptions`) inside `narrator_frame` alongside all canonical Template 01 fields.

All Stage 0–4 agents operate under strict Zero-Anchoring Cold-Room Isolation: zero reads from public atlas sheet outputs, legacy generators, pre-crawl dossiers, or earlier coarse-window extractions.

---

## 2. Stage 1 — Atomic 46-Unit Partition (8 Parallel Cold-Room Evaluators)

Each evaluator reads **ONLY** its `5`–`6` assigned units from `$CORPUS_DIR/books/sorcerers-house/the-sorcerers-house/` (`paragraphs.jsonl`, `toc.json`, `meta.json`) and writes one standalone JSON + Markdown pair per unit.

| Lane | Assigned Units | Pages | Units | Words | Output Directory (`$CORPUS_DIR/extractions/sorcerers-house/cold-room/chapters/`) | Exclusive Scratch |
| --- | --- | --- | ---: | ---: | --- | --- |
| **SH-1** | `u01` `letter01` – `u06` `letter06` | pp. 9–44 | 6 | 10,006 | `u01-letter01.{json,md}` .. `u06-letter06.{json,md}` | `.scratch/sh-eval-1/` |
| **SH-2** | `u07` `letter07` – `u11` `letter11` | pp. 45–88 | 5 | 13,433 | `u07-letter07.{json,md}` .. `u11-letter11.{json,md}` | `.scratch/sh-eval-2/` |
| **SH-3** | `u12` `letter12` – `u17` `letter17` | pp. 89–119 | 6 | 7,634 | `u12-letter12.{json,md}` .. `u17-letter17.{json,md}` | `.scratch/sh-eval-3/` |
| **SH-4** | `u18` `letter18` – `u22` `letter22` | pp. 121–171 | 5 | 14,901 | `u18-letter18.{json,md}` .. `u22-letter22.{json,md}` | `.scratch/sh-eval-4/` |
| **SH-5** | `u23` `letter23` – `u28` `letter28` | pp. 173–220 | 6 | 14,695 | `u23-letter23.{json,md}` .. `u28-letter28.{json,md}` | `.scratch/sh-eval-5/` |
| **SH-6** | `u29` `letter29` – `u34` `letter34` | pp. 221–250 | 6 | 7,621 | `u29-letter29.{json,md}` .. `u34-letter34.{json,md}` | `.scratch/sh-eval-6/` |
| **SH-7** | `u35` `letter35` – `u40` `letter40` | pp. 251–274 | 6 | 5,566 | `u35-letter35.{json,md}` .. `u40-letter40.{json,md}` | `.scratch/sh-eval-7/` |
| **SH-8** | `u41` `letter41` – `u46` `significant-names` | pp. 275–302 | 6 | 6,475 | `u41-letter41.{json,md}` .. `u46-significant-names.{json,md}` | `.scratch/sh-eval-8/` |

Automated Stage 1 gate: `$CORPUS_DIR/tools/validate_cold_room.py` must pass on `46/46` units with zero schema or locator bound errors before Stage 1.5 begins.

---

## 3. Stage 1.5 & Stage 2 — Canonical Aliases & Master Cross-Chapter Index

1. Run `$CORPUS_DIR/tools/build_cross_index.py` over `chapters/` to inspect `alias_candidates` across places, characters, and objects.
2. Author `$CORPUS_DIR/extractions/sorcerers-house/cold-room/aliases.json`, merging only genuine spelling/short-name variants of the same entity (never merging distinct people, shapeshifting/impersonation disguises, or contested identities).
3. Re-run `build_cross_index.py` and synthesize `$CORPUS_DIR/extractions/sorcerers-house/cold-room/cross-index.{json,md}` across all five mandatory matrices (Triple Sequence, Cast & Guise Lifecycle, Object/Document/Money/Weapon Custody, Spatial Geography & Breaks, and Epistemic/Contradiction/Mystery Cross-Index) plus the directed unit-to-unit callback table.

---

## 4. Stage 3 & Stage 4 — Clean-Slate Blueprint, Deterministic Generator & Real-Pixel QA

- Author `$CORPUS_DIR/extractions/sorcerers-house/cold-room/blueprint.md` strictly from Stage 2 outputs, selecting the optimal multi-sheet suite from the novel's structural engine with `100%` unit coverage (`46/46` units).
- Build a clean, deterministic generator (`tools/generators/sorcerers-house.js` + modular companion files if needed) with **zero reads** from prior `data/sorcerers-house*/` outputs or pre-crawl dossiers.
- Enforce Track B primary edition citations (`Gene Wolfe, The Sorcerer's House (Tor Books, 2010), ...`), plain original prose (`< 12` consecutive source words), `0%` duplicate timeline visit notes, `0` review findings, and multi-round Chromium PNG + CDP interactive reader visual QA (desktop `1360x900` + mobile `390x844` + quadrant crops + alternate styles).

---

## 5. Stage 5 — Post-Draft Reconciliation, Anti-Leakage Gate & Quality Scorecard

- Inspect legacy `HEAD` artifacts and tests ONLY after Stage 4 passes visual QA: compute structural rewrite ratios, preserve hard canon/epistemic invariants, reconcile obsolete pre-crawl count/index pins, and update shared registers (`data/works/memory.json`, `data/plates/memory.json`, `docs/briefs/memory.md`, `docs/readings/memory.md`, `data/comparisons.json`, `data/tours.json`, `data/taxonomy.json`, generated guides).
- Run `$CORPUS_DIR/tools/check_leakage.py` across the full corpus (`0` verbatim `>= 12`-word spans, `0` forbidden paths/filenames, `indexed > 0` n-grams).
- Pass every Mythograph verification gate (`check.js`, `review.js`, `cite-check.js`, `depth.js`, `lint-canon.js`, `guide.js --check`, `briefs.js`, generator idempotence, and full `node --test`).
- Publish the candid Cold-Room Quality Evaluation Scorecard in `$CORPUS_DIR/extractions/sorcerers-house/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/sorcerers-house.md`.
