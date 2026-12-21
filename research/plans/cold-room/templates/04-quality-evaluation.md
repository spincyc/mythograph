# Template 04 — Cold-Room Rewrite Quality Evaluation Scorecard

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
| **6. Visual Craft & 5-Second Clarity (Real PNG QA)** | | Cover-the-title, layout balance, zero overlaps/crossings/card piercings, legible desktop & mobile reader | |
| **7. Mechanical Gates & Test Integrity** | | `check.js`, `review.js`, `depth.js`, `cite-check.js`, `lint-canon.js`, `check_leakage.py`, `node --test`, idempotence | |
| **8. Reader Navigation & Cross-Sheet Cohesion** | | Cross-sheet deep links work seamlessly inside the rewritten UI; zero orphaned targets | |

---

## 3. Specific Discoveries Unlocked ONLY by the Chapter-by-Chapter Cross-Index

List concrete insights, characters, places, ship/object chains, frame interruptions, or unreliable-narrator contradictions that **missed** both the web-summary artifacts AND the earlier coarse-window ebook crawl, and are now present in the Mythograph artifacts.

---

## 4. Test & Register Reconciliation Ledger

Record every legacy test pin, oracle, comparison, tour, brief, plate, or reading-guide record touched in Stage 5, distinguishing:
- **Hard canon invariants preserved unchanged**, vs.
- **Obsolete pre-crawl count/index pins updated** (with exact justification).

---

## 5. Candid Critique & Protocol Tuning Recommendations

Before scaling this protocol to the next book in the corpus:
1. **What worked conspicuously well** in Stages 0–5?
2. **What was too heavy, slow, noisy, or under-specified** in the templates?
3. **What exact edits should be made to `PROTOCOL.md` or `templates/01..04`** before running Book #2?
4. **Go / Refine / Redesign verdict** for scaling across the remaining corpus.
