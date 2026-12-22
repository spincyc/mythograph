# Cold-Room Quality Evaluation Scorecard — *The War of the Worlds* (Unified Algorithm v2.0 Trial #1)

- **Date:** 2026-12-22
- **Work:** H. G. Wells, *The War of the Worlds* (Heinemann, 1898 / PG 36; `28` primary units: Kepler Epigraph + Book I Ch. I–XVII + Book II Ch. I–X Epilogue; `59,931` words)
- **Pipeline Executed:** [`docs/algorithm.md`](../../../../docs/algorithm.md) Stages 0–10 with strict Germane-Scope Context Isolation (`O(1)` corpus reads) and context-isolated `Tier 3V` Cold Visual Review.
- **Suite Built (`3` sheets, `1` retired alias):**
  - `war-worlds` (`land` — *Surrey, London & the Blackwater*)
  - `war-worlds-sheen` (`elevation` — *Ruined House at Sheen*, superseding retired generic `war-worlds-itinerary` via `data/collection.json` alias)
  - `war-worlds-timeline` (`timeline:braid` — *Three Weeks of Invasion*)

---

## 1. Quantitative Anti-Anchoring & Rewrite Metrics

| Metric | Prior Baseline (`HEAD`) | Cold-Room Rewrite | Delta / Ratio | Target | Pass? |
| --- | ---: | ---: | --- | --- | --- |
| Sheets in group | `3` (`land`, `timeline`, `diagram:itinerary`) | **`3`** (`land`, `elevation`, `timeline:braid`) | Replaced generic itinerary with ruined-house cutaway | Justified by Stage 6 Fitness (`25/25`, `23/25`, `23/25`) | **PASS** |
| Primary units covered | Partial | **`28 / 28 (100%)`** | Full Epigraph -> Epilogue | `>= 95%` (target `100%`) | **PASS** |
| Land settlements / estimates / routes / visits | Legacy `war-worlds` | **`35` / `1` (`Ostend` margin) / `5` / `64`** | Continuous narrator + solo companion routes | Text-complete & unbroken | **PASS** |
| Sheen elevation structures / routes / visits | None (legacy itinerary) | **`1,179` structures / `12` lines / `11` rooms / `3` routes / `27` visits** | Full architectural cutaway & crater pit | Grounded in Stage 1 + 4 | **PASS** |
| Timeline events / links / spans / routes | Legacy `war-worlds-timeline` | **`36` events / `12` links / `6` spans / `4` routes (`27` visits)** | Four braided threads + 1894–epilogue framing | Dual time + reading order | **PASS** |
| **Normalized non-coastline JSON rewrite ratio vs. `HEAD`** | — | **`95.7%`** overall (`87.2%` `war-worlds`, `92.6%` `war-worlds-timeline`, `100%` new `war-worlds-sheen`) | Genuine ground-up rebuild | `> 65%` | **PASS** |
| Pure renderer separation & zero legacy reads | Legacy hardcoded | **`0` visual leaks, `0` legacy reads** (`tests/war-worlds.test.js`) | Enforced by `check-sources --strict` | `0` (hard law) | **PASS** |
| Verbatim leakage (`>= 12`-word spans) | Untested | **`0` issues** (full-corpus `check_leakage.py`) | Clean | `0` (hard law) | **PASS** |

---

## 2. Eight-Axis Quality Rubric (`35 / 40` = `4.38 / 5` Candid Score)

| Axis | Score (1–5) | Evidence Checked | Candid Gaps or Flaws |
| --- | ---: | --- | --- |
| **1. Chapter-by-Chapter Fidelity** | **5** | `28/28` units extracted atomically (`5` `flash` lanes, `96` scenes, `339` places, `188` machines/objects, `119` epistemic audits), `21/21` cryptographic passage receipts verified, `32` Track B citations (`cite-check`: `0` errors / `0` warnings). | Pre-schema lanes L02–L05 needed nested-key synonym normalization before introducing `stage1_schema.json`. |
| **2. Sequencing & Temporal Integrity** | **5** | Cleanly models Book I's Saturday–Wednesday Essex run (`ev-london-sunday` -> `ev-thunder-child`) jumping back in Book II to Sunday night at Halliford & Sheen (`ev-cyl5-sheen` -> 15-day span `span-sheen-fifteen`), plus 1894 Lick/Nice prelude and 6-year epilogue. | None material; verified by `tests/war-worlds.test.js`. |
| **3. Cross-Chapter & Research Payoff** | **5** | Primary text caught and rejected secondary summaries' River Crouch error (*HMS Thunder Child* fights off Foulness covering the Ostend steamer from Blackwater/Tillingham); Stage 4 joined 1897 *Pearson's* serial vs. 1898 Heinemann Putney Hill addition, Wells's *Lynton* cycling geography, and *HMS Polyphemus* torpedo-ram prototype. | None material. |
| **4. Clean-Slate Independence** | **5** | `95.7%` normalized non-coastline rewrite; Stage 6 Fitness independently rejected `diagram:itinerary` and admitted `war-worlds-sheen` (`elevation`); `0` legacy data reads asserted in unit tests. | Natural Earth coastlines reused on `war-worlds/land.json` as intended for real English geography. |
| **5. Epistemic Rigor** | **5** | Carver's germ hypothesis kept explicitly unproved/probable (`ev-epilogue`), Lessing's Venus markings leave future reprieve open, `Ostend` stays an estimated off-sheet sea terminus (never a fabricated continent), and 1907 vs. 1898 year debate stays provenance-tagged. | None material. |
| **6. Visual Craft & 5-Second Clarity (Cold Visual Review)** | **4** | All 3 sheets improved from Round 1 `2/5` (`ITERATE_RENDER`) to **`4/5 ACCEPT`** across Parchment, Relief (with live `tools/relief.py` hillshading), and Ink (`war-worlds` R3, `war-worlds-sheen` R4, `war-worlds-timeline` R6); fixed shared `apocalypse` legend hollow-core engine bug (`atlas/render/timeline.js` & `atlas/canvas/timeline.js`). | Scored `4` (not `5`) candidly: `war-worlds-sheen` triggers `depth.js`'s `micro-primitive stuffing` heuristic (`80% <= 625 sq` from individual brick courses & roof slates) even though the PNG cutaway reads cleanly at `4/5`. |
| **7. Mechanical Gates & Test Integrity** | **4** | `check.js`, `review.js --all` (`0 must / 0 look` on all 3), `cite-check` (`0/0`), `check-sources --strict`, `lint-canon`, `guide --check`, byte-idempotence, `check_leakage.py`, and full `make check` (`2,311+` tests) pass. | Scored `4` (not `5`) candidly: `depth.js` flags `war-worlds` (`routes: 5 < 8`), `war-worlds-sheen` (`routes: 3 < 6, stops: 27 < 30`, masonry micro-rects), and `war-worlds-timeline` (`routes: 4 < 5, stops: 27 < 40`) as `thin` (`0.88–0.96`, `weak: []`); Playwright-gated smoke scripts remain unavailable in system Python (mitigated via live Chromium CDP desktop/mobile captures). |
| **8. Reader Navigation & Cohesion** | **4** | Unbroken Narrator + solo Brother, Artilleryman, Curate, and Elphinstone routes on `war-worlds`; 3 interior Sheen routes; 4 curated views + day scrubber on `war-worlds-timeline`; live desktop `1360×900` and phone `390×844` reader captures clean with `0` JS errors. | Scored `4` (matching independent Cold Critic R3/R4/R6 scores): adding secondary named routes on `war-worlds` and `war-worlds-sheen` in a future depth pass would push `depth.js` from `0.88–0.96` to `1.00`. |

---

## 3. Verdict & Upstream Lessons

- **Verdict:** **GO (`ACCEPT` on 3/3 sheets under context-isolated Cold Visual Review; `35 / 40`).**
- **Key Upstream Contributions to `docs/algorithm.md` v2.1:**
  1. Exposed `GAP-008` (`sheet.title === sheet.name` cartouche duplication on companion sheets) and `tools/relief.py` hillshading omission in vector-only preview builds.
  2. Exposed shared timeline engine `apocalypse` legend core defect (`atlas/render/timeline.js:1164` & `atlas/canvas/timeline.js:1830`), now fixed globally.
  3. Demonstrated that brick/slate masonry cutaways should batch repeated tiles into compound polygonal bands rather than hundreds of 4-vertex micro-rects to clear `depth.js`'s craft heuristic.
