# Cold-Room Quality Evaluation Scorecard — *Wuthering Heights* (Unified Algorithm v2.0 Trial #2)

- **Date:** 2026-12-22
- **Work:** Emily Brontë, *Wuthering Heights* (Thomas Cautley Newby, 1847 / PG 768; `34` primary narrative units `Ch. I–XXXIV` + `1` 5-word title paratext excluded; `115,940` words)
- **Pipeline Executed:** [`docs/algorithm.md`](../../../../docs/algorithm.md) Stages 0–10 with strict Germane-Scope Context Isolation and context-isolated `Tier 3V` Cold Visual Review.
- **Suite Built (`3` sheets — expanded from `1` legacy sheet via Stage 6 Visual Fitness):**
  - `wuthering-heights` (`genealogy` — *Wuthering Heights*, 26-node dual-estate lineage & inheritance tree)
  - `wuthering-heights-moors` (`elevation` — *The Yorkshire Moors & Estates*, dual-estate topographic cutaway from Wuthering Heights down to Thrushcross Grange)
  - `wuthering-heights-timeline` (`timeline:warp` — *Two Narrators, Two Generations*, 2D Reading-Order vs. Story-Year warp chronicle)

---

## 1. Quantitative Anti-Anchoring & Rewrite Metrics

| Metric | Prior Baseline (`HEAD`) | Cold-Room Rewrite | Delta / Ratio | Target | Pass? |
| --- | ---: | ---: | --- | --- | --- |
| Sheets in group | `1` (`genealogy` only) | **`3`** (`genealogy`, `elevation`, `timeline:warp`) | `+2` fitness-earned sheets (`25/25`, `25/25`, `25/25`) | Justified by Stage 6 Fitness | **PASS** |
| Primary units covered | Partial | **`34 / 34 (100%)`** | Complete `Ch. I–XXXIV` | `>= 95%` (target `100%`) | **PASS** |
| Genealogy cast / unions / edges / vignettes | `16` nodes | **`26` nodes / `7` unions / `27` edges / `3` vignettes** | Full estate cast + 1500 lintel & Grange crests | Zoom-1 unity & zero ambiguity | **PASS** |
| Moorland elevation structures / places / routes / visits | None | **`633` structures / `383` lines / `18` places / `6` routes / `47` visits** | Complete moorland drop Heights -> Crags -> Kirk -> Grange | Grounded in Stage 1 + 4 | **PASS** |
| 2D warp timeline events / links / spans / routes | None | **`38` events / `9` links / `5` spans / `4` routes (`20` visits)** | Full 1757–1803 Sanger calendar vs. Ch. I–XXXIV narration | Explicit frame vs. story warp | **PASS** |
| **Normalized non-coastline JSON rewrite ratio vs. `HEAD`** | — | **`99.1%`** overall (`92.4%` `wuthering-heights` + `100%` two brand-new sheets) | Near-total ground-up architecture | `> 65%` | **PASS** |
| Pure renderer separation & zero legacy reads | Legacy hardcoded | **`0` visual leaks, `0` legacy reads** (`tests/wuthering-heights.test.js`) | Enforced by `check-sources --strict` | `0` (hard law) | **PASS** |
| Verbatim leakage (`>= 12`-word spans) | Untested | **`0` issues** (full-corpus `check_leakage.py`) | Clean | `0` (hard law) | **PASS** |

---

## 2. Eight-Axis Quality Rubric (`36 / 40` = `4.50 / 5` Candid Score)

| Axis | Score (1–5) | Evidence Checked | Candid Gaps or Flaws |
| --- | ---: | --- | --- |
| **1. Chapter-by-Chapter Fidelity** | **5** | `34/34` units extracted atomically (`7` `pro` lanes, `163` scenes, `320` places, `387` character records, `330` custody items, `245` epistemic audits), `20/20` passage receipts verified, `38` Track B citations (`cite-check`: `0/0`). Caught `"Fairy Cave"`, `"bridle hook"`, sand-pillar bearings (`W.H.`/`G.`/`T.G.`), and Brontë's parlour/stairs continuity seam. | Pre-schema lanes needed nested-key synonym normalization before `stage1_schema.json`. |
| **2. Sequencing & Temporal Integrity** | **5** | 2D warp curve (`wuthering-heights-timeline`) plots Lockwood's 1801–1802 frame (`Ch. I–III`, `XXXI–XXXIV`) cleanly against Nelly's 1757–1803 embedded history (`Ch. IV–XXX`), separating the four story-span printed years (`1777, 1778, 1801, 1802` + `1500` lintel) from C. P. Sanger's derived dates. | None material; verified by `tests/wuthering-heights.test.js`. |
| **3. Cross-Chapter & Research Payoff** | **5** | Stage 1.5 alias resolution cleanly separated elder `Catherine Earnshaw` (married `Catherine Linton` in `Ch. X–XV`), daughter `Cathy Linton`, and the unmerged `Catherine Linton (Apparition)`; Stage 4 joined Sanger (1926) entailment/mortgage law, Charlotte Brontë's 1850 preface/dialect edits, and West Yorkshire architectural prototypes (`Top Withens`, `Ponden Hall`, `Ponden Kirk`, `High Sunderland Hall`) strictly inside `research.json` (`0` real `lat/lon` leaked onto fictional moor geography). | Initial citation included a Wikipedia URL for `Top Withens`, caught immediately by `cite-check` and replaced with peer-reviewed Track B Brontë Society Transactions scholarship. |
| **4. Clean-Slate Independence** | **5** | `99.1%` normalized non-coastline rewrite; Stage 6 Fitness independently rejected a macro `land` map (`9/25`) in favor of `wuthering-heights-moors` (`elevation`, `25/25`) and `wuthering-heights-timeline` (`timeline:warp`, `25/25`); `0` legacy reads. | None. |
| **5. Epistemic Rigor** | **5** | Heathcliff stays unparented (canonical `adoptive` + disputed `kin` half-brother speculation), apparition stays `disputed` & unmerged, New Year's Day 1803 marriage stays `inferred`, and Hindley's death / Nelly's eavesdropping bias are surfaced transparently. | None material. |
| **6. Visual Craft & 5-Second Clarity (Cold Visual Review)** | **4** | All 3 sheets advanced from Round 1 `2–3/5` (`ITERATE_RENDER`) to **`4/5 ACCEPT`** across Parchment, Relief/Obsidian, and Ink (`wuthering-heights` R3, `wuthering-heights-moors` R5, `wuthering-heights-timeline` R3); verified SVG + Canvas2D vignette parity across all 3 styles. | Scored `4` (not `5`) candidly: `wuthering-heights-moors` triggers `depth.js`'s `micro-primitive stuffing` heuristic (`83% <= 625 sq` from stone ashlar blocks & mullions) despite passing `4/5` Cold Review. |
| **7. Mechanical Gates & Test Integrity** | **4** | `check.js`, `review.js --all` (`0 must / 0 look` on all 3), `cite-check` (`0/0`), `check-sources --strict`, `lint-canon`, `guide --check`, byte-idempotence, `check_leakage.py`, and full `make check` pass (`wuthering-heights` genealogy `depthScore: 1.000`, `pass`). | Scored `4` (not `5`) candidly: `wuthering-heights-moors` (`depthScore: 1.000`, `thin` on stone masonry micro-rects) and `wuthering-heights-timeline` (`0.96`, `routes: 4 < 5, stops: 20 < 40`) remain below `depth.js` `pass`; Playwright unavailable in system Python (mitigated via live Chromium CDP desktop/mobile QA). |
| **8. Reader Navigation & Cohesion** | **4** | 3 inheritance tours + 5 curated views/cones on `wuthering-heights`; 6 distinct character routes (`47` visits) across `18` moorland locales on `wuthering-heights-moors`; 4 curated warp/calendar views + chapter scrubber on `wuthering-heights-timeline`; live desktop + mobile captures clean (`0` JS errors). | Scored `4` (matching independent Cold Critic R3/R5/R3 scores). |

---

## 3. Verdict & Upstream Lessons

- **Verdict:** **GO (`ACCEPT` on 3/3 sheets under context-isolated Cold Visual Review; `36 / 40`).**
- **Key Upstream Contributions to `docs/algorithm.md` v2.1:**
  1. Proved Stage 6 Visual Fitness adds genuine architectural value over legacy baselines: rejecting a thin macro map (`9/25`) while admitting a dual-estate moorland `elevation` cutaway and `timeline:warp` expanded a 1-sheet entry into a cohesive 3-sheet study.
  2. Surfaced elevation `lines`-over-`structures` z-order layering and `F.dog` (`kind: "metal"` -> bright gold on `relief`) engine nuances for future elevation generators.
  3. Confirmed `volume-plates.js` requires timeline `events[].books` to use the canonical volume title (`"Wuthering Heights"`), not section-band subtitles.
