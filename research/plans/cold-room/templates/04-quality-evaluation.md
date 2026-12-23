# Template 04 — Cold-Room Rewrite Quality Evaluation Scorecard

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../../docs/algorithm.md) replaced this page on 23 December 2026.

Complete this candid evaluation in Stage 5 **after** building, visually inspecting, and verifying the cold-room artifacts — and **after** comparing them against legacy `HEAD` artifacts.

Never inflate scores or conceal regressions. A candid critique that pinpoints what the new protocol improved AND where it fell short is far more valuable than a rubber-stamp pass.

---

## 1. Quantitative Anti-Anchoring & Rewrite Metrics

Compare the cold-room output against the pre-rewrite baseline (`HEAD` before rewrite):

| Metric | Baseline (Pre-Rewrite) | Cold-Room Rewrite | Delta / Ratio | Target | Pass? |
| --- | ---: | ---: | ---: | --- | --- |
| Total sheets in group | | | | Justified by book | |
| Units covered (`>= 1` dedicated artifact element) | `X / N (Y%)` | `X / N (Y%)` | | `>= 95%` (target `100%`) | |
| Map settlements / estimates / visited places | | | | Text-complete | |
| Map routes / total visits | | | | All major arcs | |
| Genealogy real named people vs. abstract/meta nodes | | | | Real cast dominant | |
| Timeline events / cross-chapter links | | | | Full 4-phase + frame | |
| Cross-chapter clues & custody chains modeled | | | | All Matrix 5 threads | |
| **Non-coastline JSON line change ratio vs. baseline** | `17.2%` *(prior crawl)* | `X%` | | **`> 65%` genuine structural rewrite** | |
| Legacy `readJSON(oldData)` / pre-crawl dossier reads | `> 0` | `0` | | **`0` (hard law)** | |
| Non-visual source separation (`node tools/check-sources.js --group <group>`) | `—` | `PASS` (`0` visual leaks, `100%` traceability, pure renderer) | | **`PASS` (hard law)** | |
| Source revisits logged during Stage 4 (`EXTRACTION-GAPS.md`) | `—` | `N` revisits (`M` promoted upstream) | | **Every revisit logged + promoted** | |
| Verbatim leakage spans (`>= 12` words, `check_leakage.py`) | | `0` | | **`0` (hard law)** | |

---

## 2. Eight-Axis Quality Rubric (Score Each 1–5 with Concrete Evidence)

| Axis | Score (1–5) | Evidence Checked (Cite Exact Sheets, Counts, Locators, PNGs) | Concrete Gaps or Flaws Found |
| --- | ---: | --- | --- |
| **1. Chapter-by-Chapter Fidelity** | | Every unit evaluated individually; exact `(Ch., p.)` locators; zero collapsed-window omissions | |
| **2. Sequencing & Temporal Integrity** | | Reading vs. story vs. calendar order; frame interruptions; historical brackets; open seams kept open | |
| **3. Cross-Chapter Index Payoff** | | Callbacks, disguises, vessel renamings, object custody, narrator contradictions linked across chapters | |
| **4. Clean-Slate Independence (Zero Anchoring)** | | Built strictly from Stage 1–3; legacy defects & stale scaffolding discarded rather than patched | |
| **5. Epistemic Rigor (4-Tier Separation)** | | `canonical` / `inferred` / `disputed` / `false-belief` cleanly separated; narrator spin never stated as fact | |
| **6. Visual Craft & 5-Second Clarity (Benchmark PNG QA)** | | Side-by-side PNG craft against form benchmarks (`beowulf`/`yggdrasil`/`xibalba`, `treasure-island`, `dune-genealogy`, `examples/board/`); world-native board silhouette; connected zoom-1 tree bands; desktop & mobile legibility | |
| **7. Mechanical Gates, Source Separation & Test Integrity** | | `check-sources.js` (`status: "separated"`, zero visual leaks, 100% traceability, `kit/source` import), `check.js`, `review.js`, `depth.js`, `cite-check.js`, `lint-canon.js`, `check_leakage.py`, `node --test`, idempotence | |
| **8. Reader Navigation, Route Continuity & Cohesion** | | Single-character unbroken protagonist route per volume + solo companion routes (no chapter-chunk splitting or grab-bag bundles); curated board tours (`routes.length >= 3`); working cross-sheet deep links | |

### Automatic Score Caps (Anti-Rubber-Stamp Rules)

Green `review.js`, `depth.js`, and `node --test` scores count on **Axis 7 only** and MUST NEVER inflate Axis 6 or Axis 8:

- **Cap Axis 6 at `<= 2 / 5` (blocks `GO`)** if ANY sheet in the suite:
  - ships an `elevation` plate that reads like flat clipart / "MS Paint" side by side with `beowulf`, `yggdrasil`, and `xibalba` (flat horizontal `strata` bars, cloned stick creatures, lollipop trees, sawtooth zigzags);
  - repeats a generic stacked-boxes-and-arrows `diagram:board` layout with no world-native iconic motif; or
  - hides core cross-band genealogy edges behind `minZoom > 1` so quadrants appear visually severed at resting 1× zoom.
- **Cap Axis 8 at `<= 2 / 5` (blocks `GO`)** if ANY sheet in the suite:
  - fragments a protagonist's journey on a `land` or `elevation` sheet into chapter-chunk sub-routes instead of providing one continuous protagonist route per volume (`routes[0]`);
  - bundles unrelated travelers who move separately into grab-bag multi-character routes; or
  - ships a sequential `diagram:board` with empty `routes: []`.
- **Mandatory Remediation:** Any score `<= 2 / 5` on Axis 6 or Axis 8 forces a `REMEDIATE` verdict and a concrete remediation plan under `research/plans/cold-room/remediation/<group>.md` before scaling to the next book.

---

## 3. Specific Discoveries Unlocked ONLY by the Chapter-by-Chapter Cross-Index

List concrete insights, characters, places, ship/object chains, frame interruptions, or unreliable-narrator contradictions that **missed** both the web-summary artifacts AND the earlier coarse-window ebook crawl, and are now present in the Mythograph artifacts.

---

## 4. Test & Register Reconciliation Ledger

Record every legacy test pin, oracle, comparison, tour, brief, plate, or reading-guide record touched in Stage 5, distinguishing:
- **Hard canon invariants preserved unchanged**, vs.
- **Obsolete pre-crawl count/index pins updated** (with exact justification).

---

## 5. Source-Revisit Audit & Protocol Tuning Recommendations

Before scaling this protocol to the next book in the corpus:
1. **Source-Revisit Log Audit (`EXTRACTION-GAPS.md`):** List every Stage 4 revisit to primary text, verify that each enriched `sources/<group>/` (zero facts hardcoded in renderers), confirm `sources/<group>/manifest.json` `revisions[]` is updated, and verify recurring gap classes were promoted into `templates/01-chapter-evaluation.md` and `docs/sources.md`.
2. **What worked conspicuously well** in Stages 0–5?
3. **What was too heavy, slow, noisy, or under-specified** in the templates or `docs/sources.md`?
4. **What exact edits should be made to `PROTOCOL.md`, `docs/sources.md`, or `templates/01..04`** before running the next book?
5. **Go / Refine / Redesign verdict** for scaling across the remaining corpus.
