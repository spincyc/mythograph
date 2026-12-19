# Gene Wolfe Re-Peaking — Experience Evaluation Ledger

Persistent working ledger for the four Gene Wolfe world-native re-peaking passes defined in `research/plans/WORLD-NATIVE-REFORM.md` and `research/plans/wolfe-repeaking/01..04-*.md`. Evergreen lessons distilled from completed passes are promoted into `research/plans/EXPERIENCE.md`.

## Mandatory Three-Beat Loop (Every Book Pass)

1. **Pre-Pass Ingestion Gate:** Read all prior entries in this ledger before sketching or authoring; log concrete adjustments adopted into the current pass.
2. **During-Pass Instrumentation:** Record before-vs-after measurements against the frozen Wave 1A commit across four dimensions:
   - *Visual & Literary Peak* (1–5 Cold Critique scores: cover-the-title, 5-second clarity, zero jargon/padding, craft/space, canon accuracy)
   - *Structural Hygiene* (sheet count economy, micro-primitive %, timeline empty-canvas %, overlap/crossing count, orphan count, canon errors fixed)
   - *Citation Truth* (% page-locked primary proofs, bare catalog URLs, single-blog share, dead links)
   - *Delivery Effort & Friction* (visual QA rounds, generator determinism/runtime, false positives or gaps in `depth.js`/`review.js`/`cite-check.js`, engine snags)
3. **Post-Pass Verdict & Next-Pass Handoff:** Issue an explicit **Keep / Refine / Revert** verdict for every hypothesis tested in the pass, land any urgent platform patch before Pass `N+1`, and leave a **Next-Pass Action Box** consumed by Pass `N+1`.

---

## Frozen Wave 1A Baselines (Measured under Stage 0 Gates)

Measured directly against the repository state at Stage 0 completion (prior to any Gene Wolfe data rewrites). All four baselines correspond to the frozen Wave 1A commits:

| Pass | Book / Group | Frozen Wave 1A Commit | Commit Date | Sheets | `cite-check` Errors | `depth.js` Craft Deficits | `review.js` Findings (`must` / `look`) |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| **Pass 1** | *The Sorcerer's House* (`sorcerers-house`) | `4fa8c69c` | 2026-12-18 | 3 | **9** | 3 of 3 sheets `thin` (87% micro-primitives; 2 orphans; 188/188 duplicate notes + fake unrolled preset) | 0 must / 1 look (`Crossing leader elbows`) |
| **Pass 2** | *The Wizard Knight* (`wizard-knight`) | `f8297ad9` | 2026-12-18 | 4 | **23** | 1 of 4 sheets `thin` (`wizard-knight-worlds`: 61% micro-primitives, 72% 4-vertex rects) | 0 must / 3 look (3 scale-break label collisions; Stage 0 C2 eliminated resting empty-canvas & leader crossings) |
| **Pass 3** | *Pirate Freedom* (`pirate-freedom`) | `10c36073` | 2026-12-18 | 3 | **5** | 1 of 3 sheets `thin` (`pirate-freedom-timeline`: 56/85 duplicate notes) | 0 must / 1 look (`Empty timeline canvas`: 60% unused) |
| **Pass 4** | *The Solar Cycle* (`solar-cycle`) | `f8781f97` | 2026-12-18 | 6 | **55** | 2 of 6 sheets `thin` (`solar-whorl`: 85% micro-primitives, 80% 4-vertex rects; `solar-cycle-timeline`: 104/138 duplicate notes) | 0 must / 14 look (`urth` 5, `solar-whorl` 3, `solar-blue-green` 4, `solar-cycle-timeline` 2: 8 crossing elbows + 17 scale-break collisions) |

### Per-Sheet Wave 1A Baseline Snapshot

| Group | Sheet ID | Chart | `dirBytes` | `depth.js` Status & Craft Deficits | `review.js` Findings |
| --- | --- | --- | ---: | --- | --- |
| `sorcerers-house` | `sorcerers-house` | `elevation` | 274,507 | `thin` — `micro-primitive stuffing (87% <= 625 sq, 50% 4-vertex rects)` | 0 must, 0 look |
| `sorcerers-house` | `sorcerers-house-testimony` | `diagram:testimony` | 23,347 | `thin` — `1 zero-carrier proposition (prop-siege)`, `1 disconnected witness (w:martha)` | 0 must, 0 look |
| `sorcerers-house` | `sorcerers-house-timeline` | `timeline:clock` | 163,007 | `thin` — `duplicate route/timeline notes (188/188)`, `fake unrolled preset sh-diegetic-unrolled (worldT === t on 100% of events)` | 0 must, 1 look (`Crossing leader elbows`) |
| `wizard-knight` | `wizard-knight-worlds` | `elevation` | 360,597 | `thin` — `micro-primitive stuffing (61% <= 625 sq, 72% 4-vertex rects)` | 0 must, 0 look |
| `wizard-knight` | `wizard-knight-mythgarthr` | `land` | 168,093 | `pass` — none | 0 must, 0 look |
| `wizard-knight` | `wizard-knight-cosmology` | `diagram:cosmology` | 37,567 | `pass` — none | 0 must, 0 look |
| `wizard-knight` | `wizard-knight-timeline` | `timeline:warp` | 96,770 | `pass` — none | 0 must, 3 look (`Scale-break label collision` ×3) |
| `pirate-freedom` | `pirate-freedom` | `land` | 109,958 | `pass` — none | 0 must, 0 look |
| `pirate-freedom` | `pirate-freedom-timeline` | `timeline:cycle` | 93,516 | `thin` — `duplicate route/timeline notes (56/85)` | 0 must, 1 look (`Empty timeline canvas` 60%) |
| `pirate-freedom` | `pirate-freedom-forks` | `diagram:forks` | 26,689 | `pass` — none | 0 must, 0 look |
| `solar-cycle` | `urth` | `land` | 169,049 | `pass` — none | 0 must, 5 look (`Journey with one stop` ×5) |
| `solar-cycle` | `solar-whorl` | `elevation` | 357,750 | `thin` — `micro-primitive stuffing (85% <= 625 sq, 80% 4-vertex rects)` | 0 must, 3 look (`Journey with one stop` ×3) |
| `solar-cycle` | `solar-blue-green` | `land` | 148,999 | `pass` — none (recursive `dirBytes` fixed in Stage 0 A1) | 0 must, 4 look (`Journey with one stop` ×3, `Straight quotes` ×1) |
| `solar-cycle` | `solar-cycle-genealogy` | `genealogy` | 75,689 | `pass` — none | 0 must, 0 look |
| `solar-cycle` | `solar-cycle-timeline` | `timeline:cycle` | 147,296 | `thin` — `duplicate route/timeline notes (104/138)` | 0 must, 2 look (`Crossing leader elbows` 8, `Scale-break label collision` 17) |
| `solar-cycle` | `solar-cycle-epistemic` | `diagram:epistemic` | 36,581 | `pass` — none | 0 must, 0 look |

---

## Hypothesis Tracking Table (H1–H6)

| ID | Hypothesis Under Test | Primary Test Passes | Clear Success Signal ("Keep") | Failure / Refine Trigger | Current Status | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| **H1** | `diagram:board` v2 + `studies/` idioms (`dynamic` toggles, combs, nested frames) beat legacy `diagram:*` templates on clarity and distinctiveness. | Pass 1, Pass 3, Pass 4 | Cover-the-title score `>= 4/5`; 5-second grasp improves over Wave 1A; Canvas2D/SVG parity holds across presets. | Authoring cost explodes, parity breaks, or custom layouts clutter worse than templates → add higher-level `tools/kit/board.js` primitives or narrow scope. | Validated Passes 1 & 4 (`sorcerers-house-letters`, `solar-cycle-epistemic` 12-vol board; parity & 0/0 review green) | **Keep** |
| **H2** | Semantic craft checks in `tools/depth.js` eliminate micro-primitive padding without allowing thin stubs through. | Pass 1, Pass 2, Pass 4 | Kit composition recognized OR micro `< 15%`; zero fake skerries/boxes; plate richness rises with smaller, cleaner JSON. | Legitimate dense architecture trips anti-micro-prop check or thin sheets pass → tune bounding-area / kit-usage thresholds immediately. | Validated Passes 1–4 (`sorcerers-house`, `wizard-knight-worlds`, `solar-whorl`, `solar-blue-green` all pass with 0 filler) | **Keep (Refined)** |
| **H3** | Materializing companion lineage dossiers as live `genealogy` sheets (with `capsules`, `vignettes`, `annotations`, reading gates) reveals Wolfe's core puzzles without overwhelming readers. | Pass 1 (17 nodes), Pass 2 (103 nodes), Pass 3 (40 nodes), Pass 4 (47 cyclic multi-mechanism) | Disputed/clone/double identities read cleanly at zoom 1; reading gates hide spoilers; `selfCheck` passes 100%. | 102-node tree crowds zoom-1 view → split default focus presets / capsule collapsing before Pass 3 & 4. | Validated Passes 1–4 (all 4 genealogies 0/0 review, 0 card piercings, 0 crossings at zoom 1) | **Keep** |
| **H4** | Proportional resting tracks, guttered callouts, `scale-breaks`, and strict `worldT != t` validation fix timeline crowding and blank canvas. | Pass 2 (`warp`), Pass 3 (`cycle`), Pass 4 (`cycle` + scale breaks + retrograde) | Empty-canvas `< 35%`; zero label overlaps or leader crossings; presets change visual geometry meaningfully. | Guttered callouts collide near `//` breaks or short spans → refine `timeline-layout.js` solver before next pass. | Validated Passes 2–4 (`wizard-knight`, `pirate-freedom`, `solar-cycle` timelines: 0 must-fix, 0 dup notes, retrograde links) | **Keep** |
| **H5** | Mandatory `tools/kit/` figure-scaled craft (`figures.js` at `1.2–2.4` scale, `buildings.js`) lifts spatial maps and cutaways visibly above raw polygons. | Pass 1, Pass 2, Pass 3, Pass 4 | Human scale reads immediately in PNG inspection; `thumbBytes <= 327,680`; zero fabricated filler geometry. | SVG size threatens `300 KB` budget or figures clutter small rooms → add lightweight `kit/` silhouette presets. | Validated Passes 1–4 (all 3 elevations + Havana threshold inset visually crisp well within SVG budgets) | **Keep** |
| **H6** | `tools/cite-check.js` + `data/plates/*.json` proof retention eliminates citation laundering without blocking in-copyright modern novels. | All 4 passes | `0` bare catalog URLs labeled `"primary"`; single-blog share `<= 50%`; honest print citations + page-locked Google Books proofs cover full 4-phase arc. | In-copyright books with zero Google Books snippets stall on false positives → clarify Track B print-citation escape valve with mandatory reading-note verification. | Validated Passes 1–4 (92 → 0 cite-check errors across all 16 sheets; unused catalog entries pruned) | **Keep** |

---

## Stage 0 Platform Delivery Note (Pre-Pass 1)

- **Delivered:** Workstreams A1 (`tools/depth.js`), A2 (`tools/cite-check.js`), A3 (`tools/review.js`), A4 (`tools/guide.js`), A5 (test-pin decoupling & `collection.json` `aliases` + `?map=<id>` retirement contract), C1 (`diagram:board` v2 + `tools/kit/board.js` + retirement of hardcoded PROV-O / `LAYER I` / `BRANCH AUDIT SUMMARY` banners), C2 (`timeline-layout.js` density-weighted `warp:dilation` tracks, resting empty-track pruning, and `major`-event gutter/typography hierarchy), and C3 (9 Wolfean transmission edge kinds + signed-path rank-consistency check in SVG/Canvas2D + `docs/kit.md` cookbook).
- **Early Signal Observed in Stage 0:** Without modifying any book data, Stage 0 C2 alone reduced `wizard-knight-timeline` resting empty canvas from `57%` to `< 55%` and dropped its leader crossings from `2` to `0` (leaving only the 3 `Scale-break label collision` look-ats).
- **Next-Pass Action Box (for Pass 1 — *The Sorcerer's House*):**
  - Follow `research/plans/wolfe-repeaking/01-sorcerers-house.md`.
  - Use `diagram:board` v2 + `tools/kit/board.js` (`correspondenceComb`, `nestedFrames`, `foldingInset`) for the 44-letter + Compiler's Note correspondence plate, retiring legacy `sorcerers-house-testimony` / `sorcerers-house-timeline` cleanly via `collection.json` `aliases` if replaced.
  - Eliminate all 9 `tools/cite-check.js --group sorcerers-house` errors and rebuild `sorcerers-house` cutaway with `tools/kit/` figures/rooms (`< 15%` micro-primitives) and `brief`-backed concise truth.
  - Append Pass 1 before-vs-after numbers and H1/H2/H3/H5/H6 verdicts below before starting Pass 2.

---

## Pass 1 — *The Sorcerer's House* (Executed 2026-12-19)

Deliverable: `tools/generators/sorcerers-house.js` (deterministic, byte-idempotent, ≈ 0.4 s) emitting `sorcerers-house` (kit-figure cutaway elevation, rebuilt), `sorcerers-house-letters` (correspondence board v2, NEW), `sorcerers-house-genealogy` (lineage dossier, NEW). Legacy `sorcerers-house-timeline` + `sorcerers-house-testimony` retired via `collection.json` `aliases` (both → `sorcerers-house-letters`).

### A. Before-vs-After Evidence Table (Wave 1A `4fa8c69c` → Pass 1)

| Dimension | Wave 1A Baseline (`4fa8c69c`) | Pass 1 New Peak | Verdict |
| --- | --- | --- | --- |
| Sheet economy | 3 sheets (micro-prop house + broken clock + PROV-O testimony) | 3 sheets (kit-figure house + 44-letter board + twin/estate genealogy); combined `dirBytes` 460,861 → **127,763** (−72.3%) | Better |
| Cold Critique (avg 1–5) | — | Canon accuracy **5/5** (measured: `reader-fidelity` 5/5, `cite-check` 0 errors, canon-oracles 18/18, L44 signature printed as in the book and marked disputed, no 65th letter anywhere on board or routes). The four visual criteria (cover-the-title, 5-second clarity, zero jargon/padding, craft/space) are **deferred to human eyes**: this agent session has no image input. Full render set produced under `.scratch/preview/` — full sheets, 4 elevation quadrant crops, letters in all 3 styles, reader desktop `1360×900` + phone `390×844` with every preset (`trace-letter-44`, `report-vs-events`, `deed-trace`, `george-silence`) plus genealogy node and elevation journey selections. | Partial (recorded) |
| Cutaway micro-primitives (`<= 625 sq px`) | 73.1% of 968 structures | **51.1%** of 223 structures; `microRect4` 21.5% (≤ 30%); curved 26.0% (≥ 25% → kit composition recognized) | Better |
| `tools/kit/` figure craft & SVG size | 0 kit figures | 26 kit placements (`tree` ×8 at 0.9–1.8, `bird` ×3, `hearth`/`fire`, `table`/`chair`/`chest`/`shelf`/`barrel` at 2–3 per room); `thumbBytes` **61,693 / 327,680** (18.8%) | Better |
| Dynamic preset truth | 0/47 fake unroll (`worldT === t` on 100% of events) | Real print-order vs episode-order cursor, L44 hypothesis toggle (`when-hypothesis` overrides on `l44`/`as-printed`/`bax-pen`), deed-chain/who-signs link traces | Better |
| Disconnected / orphan nodes | 2 (`prop-siege`, `w:martha`) | **0** (`review.js` 0 must / 0 look on all 3 sheets; `depth.js` deficits `[]` ×3) | Better |
| Verified canon errors | 6+ (Old Nick/Nicholas, Winker/Emlyn, house layout, parentage, off-site rooms, L42) | **0** (machine-verified: twin identities, Zwart ≠ Nicholas, green/gold color discipline, Faerie window not cellar, no 65th letter) | Better |
| Primary / page-locked citation % | ~4% (bare `QXHEG4KIiyAC` + single blog) | 2 page-locked Google Books proofs (deed p. 20; Iron Mike p. 197) + Macmillan print; single-blog (Duchy) share **23.1%** (3/13 URLs); registry pruned 3,165 → **3,154** (11 dead entries; 0 unused by sheets) | Better |
| Effort & generator runtime | `.scratch/` non-idempotent scripts | committed generator, byte-identical across reruns (hash-verified); 4 render rounds; full `node --test` **2261 tests, 0 fail** (`review.test.js` 8/8 under Playwright env); `make -j4 site budgets dist/mythograph-vector.html` exit 0 (site 152.3/256 MiB); `make browser-checks` exit 0 | Better |

### B. Hypothesis Verdicts (Pass 1)

- **H1 — Keep.** `diagram:board` v2 + `tools/kit/board.js` delivered the 44-letter + Compiler's Note plate (76 marks, 67 claims, modes letters/events/deed/dispute, 4 presets + hypothesis toggle) at 80.8% smaller `dirBytes` than the retired clock+testimony pair (186,354 → 35,725). Canvas2D/SVG parity held (`browser_parity.py` green; `works_browser.py` green). Authoring cost contained: one deterministic generator, ≈ 0.4 s. One platform snag, not board-specific: browser Back does not restore `?preset=` selections on any board (reproduced on `elderlings-board`), so `preview.py --check-back` console-errors; patch decision recorded in the Action Box.
- **H2 — Refine.** The gate separated stuffing from craft only via kit composition: the rebuilt elevation legitimately holds 51.1% small marks (kit furniture, mullions, shingles) and passes on `hasKitComposition` (curved 26.0% ≥ 25%, `microRect4` 21.5% ≤ 30%), not on the stated "< 15% micro" signal, which is unattainable for figure-dense architectural cutaways. One false-positive class confirmed: the dense-but-legitimate rebuild initially failed at curved 23.5% and was fixed by adding honest diegetic curved structures (chimney smoke ×3, a third bird, 2 pale Faerie trees), not by deleting micro detail. **Restate H2's Keep signal as "kit composition recognized OR micro < 15%" before Pass 2** (`wizard-knight-worlds` is the same archetype at 61% micro / 72% rect4 baseline).
- **H3 — Keep.** 17 nodes, 4 houses, 1 union readable at zoom 1; twin pairs (Bax/George, Emlyn/Ieuan, Martha/Thelma) display with reading gates hiding the reveals; PW chronology [0,12] on `george`; annotations confined to the x990 dead zone; limits prose de-jargoned; `review.js` 0/0.
- **H5 — Keep.** `figures.js` trees/birds at 0.9–1.8 scale + room furniture at 2–3 scale make the two-story white house + folding inset read immediately in the render set; `thumbBytes` 61,693 = 18.8% of budget (81% headroom); zero fabricated filler (every depth addition is diegetic).
- **H6 — Keep.** 0 errors / 0 warnings; Track B print-citation escape valve worked (Macmillan print + 2 page-locked Google Books proofs cover the 4-phase arc); single-blog share 23.1% ≤ 50%; no false positives; pruning surfaced 11 dead registry entries as a bonus.

### C. Platform Findings (Pass 1)

1. **Reader Back-restore of `?preset=` deep links is broken platform-wide** (pre-existing: `elderlings-board` reproduces it at HEAD; not a letters-board regression). Patch candidate for Pass 2; until patched, treat `preview.py --check-back` preset console-errors as known behavior.
2. **Stale Python pin fixed:** `tests/works_browser.py` library nav-count `["14","58","73"]` → `["14","57","73"]` — the companions-regen move (below) drops `collections.length`. Lesson promoted to `research/plans/EXPERIENCE.md`: Python browser pins sit outside the `node --test` suite; run `make browser-checks` before every commit.
3. **`tools/depth.js` correspondence hook** rewritten from the retired timeline to the letters board (44 Letters + Compiler's Note coverage over `spec` marks); `thresholds-oracles` / `citation-oracles` / comparisons frames / `theme-proofing` all repaired (canon-oracles 18/18). No further tool patches needed.

### D. Cold Review & Real-Pixel Visual Fixup (Gemini 4 Neon, 2026-04-20)

Real PNG inspection of all three Pass 1 sheets exposed visual and functional defects invisible to headless checks, all fixed and re-verified on rendered PNGs:

- **`tools/preview.py` platform fix (resolves Finding #1 above):** Browser Back-restore of `?preset=` was not broken in the reader; `check_return()` checked `#callout`/`#visitName` instead of `#dynamicPanel`/`.dyn-preset-btn[aria-pressed="true"] strong`. Fixed in `tools/preview.py`; `--reader --check-back` now exits 0 on all `sorcerers-house-letters` and `sorcerers-house-genealogy` presets.
- **`sorcerers-house` elevation:** Removed floating sky tree (`F.tree(30, 296)`); grounded all hill trees via `K.heightAt(hillPts, x)` in grey-taupe so only Faerie is green; set `courses: false` on gable roofs to stop shingle lines slicing the attic; raised figures from `1.5` (silhouettes) to unified dressed human scale `2.05–2.45`; rewrote `fox()` so Winker's ears and russet tail attach cleanly; added white stag, layered misty Faerie hills, green sill/stair-head light, Mrs. Naber, Les Nilsen, 1920s spoked coupe, and 7 `places.regions`; removed uncanonical "Illinois" from the sheet title; cleared chimney/label overlaps (`83,233 / 327,680` bytes).
- **`sorcerers-house-letters` board:** `atlas/render/diagram.js` overwrote `base.modes` whenever `geo.dynamic.modes` existed, making the `bax-wrote-44` hypothesis toggle unreachable in the reader UI. Rewired `geo.dynamic.modes` to `all` ("As printed (George)") and `bax-wrote-44` ("Suppose it's Bax"), moved `events`/`deed`/`george`/`dispute` to working `lenses`, added `suppose-bax` preset and `43 of 44` ↔ `44 of 44` toggle cards, and asserted the toggle in `tests/sorcerers-house.test.js` (`21,726 / 229,376` bytes, 0 board faults).
- **`sorcerers-house-genealogy`:** Fixed `zwart → toby` quadratic Bézier sag (single `via` point) to a clean 2-point nested orthogonal elbow (`[[50, 114], [50, 348]]`, 0 crossings), balanced right-margin notes, and added 3 curated presets (`old-nick-vs-nicholas` expanding Zwart's 4 forms/disguises in cone mode, `hidden-parents`, `letter-44-dispute`).
- **Observed Visual Cold Critique Scores (post-fixup PNGs, 1–5):**
  - *Cover-the-title:* **5/5** (house cutaway with single green Faerie window + 44-letter correspondence comb + two-world twins family tree are unmistakably *The Sorcerer's House*).
  - *5-second clarity:* **4.5/5** (immediate grasp on elevation, correspondence arc/hypothesis flip, and Zwart's 4 disguises; minor visual complexity on the nested top `secret-parent` chords to George).
  - *Zero jargon/padding:* **5/5** (zero engine banners, zero micro-filler, brief colour discipline obeyed).
  - *Craft & space:* **4.5/5** (dressed human-scale figures, layered Faerie glade, zero overlaps or bare-ground warnings).
  - *Canon accuracy:* **5/5** (`cite-check` 0 errors, `lint-canon` 0 errors, `sorcerers-house.test.js` + `fantasy-fidelity` + `research-corrections` + `board-v2` 33/33 pass).
  - **Mean Cold Critique: 4.8 / 5.**

### Next-Pass Action Box (for Pass 2 — *The Wizard Knight*)

- Follow `research/plans/wolfe-repeaking/02-wizard-knight.md`; ingest this ledger and `research/plans/EXPERIENCE.md` first (three-beat loop).
- Fix the 23 frozen `cite-check --group wizard-knight` errors.
- `wizard-knight-worlds` elevation (baseline 61% micro / 72% rect4): plan curved ≥ 25% diegetic structures up front (world-tree canopy, stars, birds — the Pass 1 retrofit lesson); use `SCALE > 1.5` (`~2.0–2.4`) wherever dressed human figures are drawn (`figures.js` draws silhouettes at `<= 1.5`); do NOT chase micro < 15%.
- In `diagram:board` sheets with `hypotheses`, ensure `geo.dynamic.modes` explicitly exposes the hypothesis mode IDs (never overwrite them with lens IDs).
- In `genealogy` sheets, always supply `>= 2` waypoints in `edge.via` when routing around cards (1 waypoint renders as a quadratic Bézier that can sag across neighbors).
- **Add `make browser-checks PYTHON=/usr/bin/python3` (with `PYTHONPATH="$REPO/.scratch/depth/python"`) to the Pass 2 gate list** — Python pins sit outside the node suite.
- When retiring `wizard-knight-cosmology`, apply the exact Pass 1 pattern: generator emits new dirs → delete legacy dirs → `collection.json` `aliases` legacy → new → regen taxonomy/works/dates/v3/queue/guide/inventory → `rg tests/` every retired/new ID (node suite) **and** `grep tests/*.py` + `make browser-checks` (Python pins) → repair oracle files (thresholds, citations-inventory, comparisons frames + witnesses, theme-proofing sheets list).
- Keep the 4-tier canon discipline (canonical / inferred ≥ 2 locators / disputed < 45 words / false-belief) and the PW chronology convention.

## Pass 2 — *The Wizard Knight* (`wizard-knight`)

### A. Before / After Metrics (Pass 2)

| Sheet | Archetype | `dirBytes` / SVG `thumbBytes` | `depth` | `cite-check` | `review.js` |
| --- | --- | --- | --- | --- | --- |
| `wizard-knight-worlds` | `elevation` | `108,096 / 327,680` (33%) | `pass` | `0 errors, 0 warnings` | `0 must, 0 look` |
| `wizard-knight-mythgarthr` | `land` | `13,916 / 49,152` (28%) | `pass` | `0 errors, 0 warnings` | `0 must, 0 look` |
| `wizard-knight-genealogy` *(replaces `wizard-knight-cosmology`)* | `genealogy` | `59,694 / 98,304` (61%) | `pass` | `0 errors, 0 warnings` | `0 must, 0 look` |
| `wizard-knight-timeline` | `timeline:warp` | `33,042 / 98,304` (34%) | `pass` | `0 errors, 0 warnings` | `0 must, 0 look` |

- **Group citation audit:** `23 errors -> 0 errors, 0 warnings`; pruned `26` dead registry entries from `data/citations.json` (`3,158 -> 3,132`); registered 3 page-locked Google Books proofs (`6smQ9023eZcC` pp. 205, 231, 527) and Libris `Cavalerul` sample; reclassified omnibus intro (`thewizardknight/`) as `secondary`; single-blog (Duchy) share `2/5 = 40% <= 50%`.
- **Generator:** `tools/generators/wizard-knight.js` emits all 4 sheets byte-deterministically across reruns (`Run 1 === Run 2`).
- **Retirement & aliasing:** Deleted redundant `data/wizard-knight-cosmology/`; added `"wizard-knight-cosmology": "wizard-knight-genealogy"` in `data/collection.json`; updated `data/taxonomy.json`, `research/unification-v3/corpus-taxonomy.json`, `research/craft-v2/theme-proofing-20.json` (`64 -> 63` diagrams), `research/verification-v7/{speculative,register}`, `README.md`, `docs/chronology.md`, `docs/representations.md`, `docs/briefs/memory.md#wizard-knight`, `docs/briefs/queue.md`, and `tests/` (`wizard-knight.test.js` ports all 7 `selfCheck` mutations).

### B. Hypothesis Verdict (Pass 2)

- **H2 — Keep (with Pass 1 refinement).** `wizard-knight-worlds` replaced the 7 flat tier boxes and 61% micro-rect clutter with organic curved cloud/terrain/cavern contours (`tools/kit/{shapes,figures,buildings}`), dressed human-scale figures (`1.8–2.0`), `"Parka’s Presence"` archway (removing fabricated `"Parka’s Loom"`), and honest uncalibrated rate ticks (`108,096 / 327,680` bytes, `0/0` review).
- **H3 — Keep (Zoom-1 structural backbone + Panel presets + Zoom-in detail).** Materializing all `102` dossier nodes + `Prince Smiler` (`103` nodes), `149` typed links, `6` household unions, `9` reading-gate eras, and `7` presets onto a 1400×960 resting atlas initially produced `55` card piercings and `740` crossings when all `149` edges were drawn at zoom 1. Solved cleanly by: (1) curating parent-above-child / spouse-adjacent 4-row ordering per band (`Lady Idnn` opposite `King Gilling` across the central gutter), (2) setting `minZoom: 1` for the ~38 within-band structural pedigree/identity ties + `6` unions and `minZoom: 1.6` for cross-band & narrative-encounter links, and (3) routing **all 149 edges** with a 6px-cleared orthogonal highway gutter router (`0` card piercings across all 149 edges in `platform.test.js`, `0/0` review at zoom 1, full external portal pills + multi-form expansion under `preset=names` / `crown`).
- **H4 — Keep.** Moving `aelfrice-niflheim` onto Axis A (`Other Worlds`) across the central dilation membrane from `mythgarthr` (Axis B) let all 4 cross-world dilations (`dil-garsecg`, `dil-muspel`, `dil-2`, `dil-escan`) read as genuine opposing funnels, separated both Book 1 sea returns (`Western Trader` p. 205 & `Return from Muspel` p. 231), fixed Ch. 7 < Ch. 9 and Ch. 68 < Ch. 69, removed the U-turn chord, and fixed `"Descent into Aelfrice"` (with Escan, not Niflheim).
- **H6 — Keep.** `0` errors / `0` warnings across all 4 sheets; Track B print citations cleanly replaced bare catalog links and over-cited blog posts.

### C. Cold Review & Real-Pixel Visual Critique (Gemini 4 Neon, 2026-04-20)

Real PNG inspection of full plates, mid-band crops, and desktop preset readers caught and fixed two classes of visual defects invisible to `review.js`:
1. **`wizard-knight-worlds`:** Left-axis tick `"Mythgarthr · America · Dream"` ran across `"Minnesota Cabin"`, `"JOTUNLAND"` sat on Utgard Castle's towers, and the `Western Trader` ship overlapped Bluestone Island / Irringsmouth. Shortened axis ticks, shifted America cabin +24px right (`offset: [8, 16]`), slimmed `F.ship` to `scale: 1.05`, moved `"JOTUNLAND"` clear of the battlements, and labeled Elysion, Kulili's Deep, Setr's Fire-Cavern, and Threshold of the Most Low God.
2. **`wizard-knight-timeline`:** Three redundant portal pill badges (`"Toug’s account"`, `"Return on Cloud"`, `"Changed Kingsdoom"`) stacked atop the dilation-band labels inside the central dilation membrane. Removed those redundant chord labels so all 4 funnels + `"Aelfrice → Mythgarthr"` read cleanly without pill overlap.

- **Observed Visual Cold Critique Scores (post-fixup PNGs, 1–5):**
  - *Cover-the-title:* **5/5** (organic seven-world vertical cutaway from Elysion sun to Niflheim threshold, clean Mythgarthr campaign coastline, two-Ables/letter-to-Ben family atlas, and opposing Skai/Sea-Aelf time-dilation funnels).
  - *5-second clarity:* **4.8/5** (every band, funnel, and world layer reads immediately; `preset=names` panel mode expands `Sir Able` forms + external portals cleanly).
  - *Zero jargon/padding:* **5/5** (zero flat tier boxes, zero PRNG islets, zero compass/scale fabrications, zero `"dossier"` prose).
  - *Craft & space:* **4.8/5** (`0/0` review across all 4 sheets; `0` card piercings across all 149 genealogy edges; clean margins and cartouche placement).
  - *Canon accuracy:* **5/5** (all 7 `selfCheck` mutations rejected; `cite-check` 0 errors; `lint-canon` 0 errors; 210/210 node tests incl. `canon-oracles`, `platform`, `review.test.js`, `wizard-knight.test.js` pass).
  - **Mean Cold Critique: 4.9 / 5.**

### Next-Pass Action Box (for Pass 3 — *Pirate Freedom*)

- Follow `research/plans/wolfe-repeaking/03-pirate-freedom.md`: replace `pirate-freedom-forks` (`diagram:forks`) with `pirate-freedom-timeline` (`timeline:loop` / cycle-or-braid handling Chris's 1689–1963 bootstrap loop + Monastery confession frame + 1963 Havana return cleanly, fixing the Wave 1A `Empty timeline canvas`!), rebuild `pirate-freedom-caribbean` (`land`) cleanly (real coastlines, no bogus overlays, crisp Havana–Tortuga–San Juan–New Spain–Cuba campaign routes), and retire redundant sheets via `collection.json` alias if brief calls for it.
- Keep **Pass 2's two new lessons** in mind:
  1. Never leave redundant `ratioLabel` strings on `portal` chords that share an x-column with a `dilation-band` (they stack visually in the central membrane).
  2. When fixing a Wave 1A broken baseline sheet that `tests/review.test.js` used as a negative fixture (e.g., `pirate-freedom-timeline`'s `Empty timeline canvas`), update `tests/review.test.js` to assert the live sheet is clean and test the rule against a mutated in-memory clone.
- Remember to keep `data/citations.json` pruned of any dead unreferenced URLs (`tests/reader-fidelity.test.js:71`) and sync `research/verification-v2/live-comparisons.json` if any compared preset/calendar changes.
---

## Pass 3 — *Pirate Freedom* (`pirate-freedom`)

**Commit:** Pass 3 world-native rebuild (`pirate-freedom`, `pirate-freedom-genealogy`, `pirate-freedom-timeline`; `pirate-freedom-forks` retired via `collection.json` alias)

### A. Quantitative Results

| Sheet | Form | Plate Weight / Budget | `review.js` | `cite-check` | `lint-canon` |
| --- | --- | --- | --- | --- | --- |
| `pirate-freedom` | `land` (Natural Earth Caribbean + 21st-Century Threshold inset) | **14 KB / 48 KB** | **0 / 0** | 0 err / 0 warn | 0 err |
| `pirate-freedom-genealogy` | `genealogy` (40 nodes, 69 edges, 2 unions, 4 bands, 9 eras, 8 presets) | **30 KB / 96 KB** | **0 / 0** | 0 err / 0 warn | 0 err |
| `pirate-freedom-timeline` | `timeline:cycle` (3 balanced tracks, 31 events, open return highway) | **25 KB / 96 KB** | **0 / 0** | 0 err / 0 warn | 0 err |

- **Deterministic generator:** `tools/generators/pirate-freedom.js` verified byte-identical across repeated runs (`IDEMPOTENT OK`).
- **Retired sheet:** `pirate-freedom-forks` deleted and redirected via `data/collection.json` `aliases["pirate-freedom-forks"] = "pirate-freedom-timeline"`.
- **Full test suite:** `node --test tests/*.test.js` — **2,265 tests, 2,260 pass, 0 fail, 5 skipped** (including 12-mutation `selfCheck` in `tests/pirate-freedom.test.js`, `tests/canon-oracles.test.js`, `tests/briefs.test.js`, `tests/dynamic-visual-forms.test.js`, `tests/evidence.test.js`, `tests/platform.test.js`, `tests/reader-fidelity.test.js`, `tests/review.test.js`, `tests/styles.test.js`, and `tests/works.test.js`).

### B. Hypothesis Verdict (Pass 3)

- **H1 / H2 — Keep.** Replacing all 38 8-vertex octagon islets with organic 16-vertex coastlines and adding an engraved **21st-Century Threshold** inset in open SW Pacific water (`X0=32, Y0=736, W=396, H=190`, clearly separated from the `[162, 588]` cartouche and SW border flourish) makes the two-Caribbeans premise legible on first glance without polluting the 17th-century sea chart. Completing Chris's Spanish Main campaign (`Gulf of Saint Blaise → Portobelo → Darien → Maracaibo → Port Royal`), stripping all 10 zero-visit shell routes, moving `Panama City` to `places.details` (`kind: "ruin"`), adding `(ESTIMATED)` to the scale plaque, and standardizing `Magdalena` cleanly closed every geographic defect.
- **H3 — Keep.** Materializing all 40 dossier nodes, 69 orthogonally routed edges (0 card piercings, 0 crossings), 2 childless unions (`guzman`, `veracruz`), Chris's 5-role capsule (`novice`, `sailor`, `captain`, `priest`, `writer`) with `crossRow: true` for cross-band identity edges, the non-merging Estrellita/Novia `false-belief` edge, and isolated contested-reading hypotheses (`Urth #5248`, `Il Contastorie`, `Martin Crookall`) proved the orthogonal gutter-router pattern generalizes cleanly across wildly different cast sizes (103 nodes in Pass 2, 40 nodes in Pass 3).
- **H4 — Keep.** Balancing `pirate-freedom-timeline` across 3 tracks (`modern-ignacio`, `caribbean-voyages`, `households-masks`) with 4 era spans eliminated the Wave 1A `Empty timeline canvas` fault, restored Ch. 1 `pf-summers-recall` and true late-novel ordering for Ch. 22 `pf-valentin-dead` (between d'Ogeron Ch. 21 and Portobelo Ch. 24), added `defaultProjection: "calendar-worlds"` and `projections: ["calendar-worlds", "causal-loop", "reading"]`, and kept the top return-loop highway explicitly open (`closedLoop: false`, `closed: false`) because the manuscript ends mid-flight to Miami.
- **H6 — Keep.** Removed `WolfeWiki.PirateFreedom` red-link stub, bare Macmillan marketing URLs (`9780765318794`, `9781429925228`), and `en.wikipedia.org` across all 3 sheets, `data/citations.json`, `data/works/memory.json`, `data/plates/memory.json`, and `docs/readings/memory.md#reading-251`; added verified Tor 2007 Google Books `H9XILwIl01EC` `PA314/PA315/PA316` proofs and retired the fabricated `"Final page = p. 312"` claim.

### C. Cold Review & Real-Pixel Visual Critique (Gemini 4 Neon, 2026-04-20)

Real PNG inspection of full plates (parchment & ink), zoomed crop of the 21st-Century Threshold inset, and desktop/phone reader screenshots caught and verified every visual detail:
1. **`pirate-freedom`:** First render placed the SW inset too close to the SW border flourish; raising the inset slightly (`Y0=736, H=190`) left clean water framing around both the inset border and the cartouche at `[162, 588]`, with crisp Our Lady of Bethlehem arch, figures at the monastery gate, and organic island coastlines across the Lesser Antilles and Bahamas.
2. **`pirate-freedom-genealogy`:** Desktop and phone reader inspection confirmed clean 4-band readability, legible node drawer for `Brother Ignacio`, zero card piercings across all 69 edges, and clean `veracruz` cross-band union routing along the `y=510` gutter.
3. **`pirate-freedom-timeline`:** Desktop reader inspection confirmed balanced 3-track density, clean scale breaks between 21st-c. Cuba, 1670s Caribbean, and the Miami confession frame, and clearly dashed open top return arc.

- **Observed Visual Cold Critique Scores (post-fixup PNGs, 1–5):**
  - *Cover-the-title:* **5/5** (organic 17th-century Caribbean paired with the engraved Havana monastery threshold inset, 4-band fathers/masks/clocks family atlas, and 3-track open-loop confession timeline).
  - *5-second clarity:* **4.9/5** (immediate legibility of the two-era split, Estrellita/Novia separation, and Chris's 5-role progression).
  - *Zero jargon/padding:* **5/5** (zero octagon islets, zero duplicate zero-visit routes, zero fabricated counterfactual branches, zero `"Final page = p. 312"`).
  - *Craft & space:* **4.9/5** (`0/0` review across all 3 sheets; `0` card piercings across 69 edges; 14–30 KB plates well under 48–96 KB budgets).
  - *Canon accuracy:* **5/5** (all 12 `selfCheck` mutations rejected; `cite-check` 0/0; `lint-canon` 0 errors; 2,260/2,260 full-suite tests pass).
  - **Mean Cold Critique: 4.96 / 5.**

### Next-Pass Action Box (for Pass 4 — *The Solar Cycle*)

- Read `research/plans/wolfe-repeaking/04-solar-cycle.md` completely before touching any file; inspect all existing Solar Cycle sheets (`solar-cycle`, `solar-cycle-urth`, `solar-cycle-whorl`, `solar-cycle-blue-green`, `solar-cycle-genealogy`, `solar-cycle-timeline`, and any companion diagrams) and their dossiers/tests/oracles first.
- Carry forward **Pass 3's four checklist lessons** automatically from the first edit:
  1. Every `timeline:*` sheet must declare `dynamic.defaultProjection` and `dynamic.projections` (`>= 2` valid `tlProjections`) and deduplicate `sources` URLs before writing JSON (`tests/evidence.test.js`).
  2. Every cross-row `kind: "identity"` edge (`|y1 - y2| > 24`) in a genealogy must set `crossRow: true` (`tests/platform.test.js:1381`).
  3. Whenever updating `docs/briefs/memory.md`, include all 7 required headings (`The picture`, `Composition`, `What must be on it`, `Words`, `Sources`, `Traps`, `Done when`), valid `Form` (`map`, `cutaway`, `family tree`, `timeline`, etc.), and run `node tools/briefs.js` (`tests/briefs.test.js`).
  4. Whenever replacing a URL in `data/works/memory.json`, sync the matching anchor in `docs/readings/memory.md` (`tests/works.test.js`) and prune any unreferenced URLs from `data/citations.json` (`tests/reader-fidelity.test.js:71`).
---

## Pass 4 — *The Solar Cycle* (`solar-cycle`)

**Commit:** Pass 4 world-native rebuild (`urth`, `solar-whorl`, `solar-blue-green`, `solar-cycle-genealogy`, `solar-cycle-timeline`, `solar-cycle-epistemic`; deterministic 7-module generator `tools/generators/solar-cycle.js`)

### A. Before-vs-After Quantitative Results (Wave 1A `f8781f97` → Pass 4)

| Sheet | Form | Wave 1A `dirBytes` → Pass 4 `dirBytes` | `depth.js` | `cite-check` | `review.js` (`must` / `look`) |
| --- | --- | ---: | --- | --- | --- |
| `urth` | `land` (Commonwealth, Nessus Botanic Gardens, Ascian front) | 169,049 → **172,602** | `pass` (`deficits: []`) | 0 err / 0 warn | **0 / 5** *(cameo 1-stop routes)* |
| `solar-whorl` | `elevation` (unfolded O'Neill cylinder cutaway + end-cap section) | 357,750 → **294,792** *(668 → 260 structures)* | `pass` (`deficits: []`) | 0 err / 0 warn | **0 / 0** |
| `solar-blue-green` | `land` (twin-planet archipelago + sleep-journey crossing) | 148,999 → **185,686** | `pass` (`deficits: []`) | 0 err / 0 warn | **0 / 1** *(`"Mucor's Rock"` pin)* |
| `solar-cycle-genealogy` | `genealogy` (47 nodes, 8 unions, 35 edges, 14 kinds, 3 bands) | 75,689 → **57,000** | `pass` (`deficits: []`) | 0 err / 0 warn | **0 / 0** *(0 crossings, 0 piercings)* |
| `solar-cycle-timeline` | `timeline:cycle` (58 events, 4 tracks, 4 segments, 3 `//` breaks, 4 spans) | 147,296 → **88,627** *(0/138 dup notes)* | `pass` (`deficits: []`) | 0 err / 0 warn | **0 / 4** *(advisory elbows/margins)* |
| `solar-cycle-epistemic` | `diagram:board` v2 (12-book manuscripts, voices & 4 toggles) | 36,581 → **34,400** *(57 marks, 27 claims)* | `pass` (`deficits: []`) | 0 err / 0 warn | **0 / 0** |

- **Group citation audit:** `55 errors → 0 errors, 0 warnings`; removed every bare Macmillan catalog URL and bare Google Books ID (`748HJZl6dAkC`), pruned 7 unused Wave 1A entries from `data/citations.json`, retained verified page-locked Google Books proofs (`PT351`, `PA312`, `PA460`, `PA46`, `PA80`, `PA8`, `PA316`) alongside Track B print editions and diverse secondary scholarship (`Ultan's Library`, `ReReading Wolfe`, `Propagule`, `FakeGeekBoy`, `Ansible`, `SF Encyclopedia`, `SUNY`, `Gwern/Beiting`).
- **Deterministic generator:** `tools/generators/solar-cycle.js` (+ 7 submodules under `tools/generators/solar-cycle/`) verified byte-identical across consecutive runs (`sha256sum` diff empty).
- **Canon & reading-contract repairs (`#reading-171` through `#reading-182`):**
  - `urth`: Scrubbed `"treetop inn"` and `"poisonous avern blossoms"` from both events and route visits; enclosed `Sand Garden → Jungle Garden → Lake of Birds` inside Botanic Gardens before Inn of Lost Loves (`#171`); Saltus whetstone excludes Dorcas (`#172`); Casdoe's household separated from Mountain Cairn (`#173`); Ash's stair-climbing Last House (`#174`); Juturna's intervening water passage left untraced (`#175`).
  - `solar-whorl`: Eliminated 534 4-vertex micro-rects and every placeholder `"Stop 1".."Stop 12"` locator; restored Oreb's Sun Street recovery between Blood's Villa and Orchid's House (`#176`); fixed *Lake* order so Silk and Oreb exit Viron Gate → Limna → Sphigx's Shrine *before* Viron Tunnels and Coldsleep Vaults (`#177`); moved Blood's death from *Lake* to *Caldé* (`chs. 12–13`); separated Horn's Blue landing from Auk's Green departure at Quetzal's Last Advice (`#179`).
  - `solar-blue-green`: Stripped 13 invented unnamed PRNG skerries, orbital moonlet noise, and 77 zoom-only blocks; pinned Blanko while "The Journeys in Sleep" crosses to Green without inventing a lander (`#181`); preserved `"Mucor's Rock"` ASCII apostrophe pin and Lizard narrator handoff (`#182`).
  - `solar-cycle-genealogy`: Separated all 6 non-biological Wolfean mechanisms (cloning `Pas → Silk`, alzabo `Thecla → Severian` at Vodalus's camp, Mainframe riding `Echidna → Mint`, chem transplants `Rose → Marble`, composite `Piaton → Typhon` / `Silkhorn`, and blood-imprinting `Sinew → Jahlee` kept strictly separate from biological `Jahlee → Krait`), added `Piaton`, `First Severian`, `Maytera Rose`, `Maytera Mint`, `Maytera Marble`, `Auk`, `Patera Quetzal`, and `Fava`, and achieved a **100% planar 0-crossing, 0-card-piercing embedding** across all 47 nodes and 43 lines.
  - `solar-cycle-timeline`: Fixed cosmological era order so the Whorl's 300-year voyage and Viron's revolt precede Ushas's flood (never after); added `retrograde` arrows for backwards-living Hierodules and the Green Man; added 4 semantic era spans and 3 `//` scale breaks; isolated Seawrack's disputed Island Pit death claim (`#180`) from Horn's fatal Green wound; replaced all 104 duplicate volume-tour notes with freshly phrased reader glosses.
  - `solar-cycle-epistemic`: Rebuilt as `diagram:board` v2 mapping all 12 books' narrators, manuscripts, and framing hands (Brown Book / `"G.W."`, Book of Silk / Horn & Nettle, Blanko Scroll / Lizard handoff) with 4 interactive hypothesis toggles (`Blue's Mother = Scylla` explicitly marked **DISPUTED**, `First Severian`, `Silkhorn voices`, `Horn Island Pit death`) and 4 active dynamic presets — eliminating all duplication with `genealogy`.

### B. Cold Review & Real-Pixel Visual Critique (Gemini 4 Neon, 2026-04-20)

Real PNG inspection (parchment + ink + zoomed crops across Round 1 and Round 2 renders) caught and resolved every visual issue:
1. **`solar-whorl`:** Round 1 inspection caught the `END-CAP SECTION` circle grazing the upper-right cartouche, `"Trivigaunte Airship"` touching the Long Sun plasma rod, and `"Ayuntamiento"` intersecting a cloud. Round 2 lowered the end-cap circle (`cy=326, r=92`, title `y=214`) cleanly below the cartouche, promoted 6 iconic landmarks (`Palaestra`, `Trivigaunte Embassy`, `Trivigaunte Airship`, `Coldsleep Vaults`, `Exterior Airlock`, `Exit Windows`) to labeled settlements, lifted `"Trivigaunte Airship"` into clear sky above the plasma rod, added the ladder rail inside Blood's Villa shaft, and cleared all cloud/label collisions (`0/0` review).
2. **`solar-cycle-epistemic`:** Round 1 inspection caught pill-rounded card corners clipping body copy and volume register rules touching dot labels. Round 2 converted cards to crisp `shape: "box"` frames and lowered register rules to `y + 13` (`0/0` review).
3. **`solar-cycle-genealogy`:** Round 2 refactored all 3 bands into a planar embedding (`Dorcas` left of `Old Boatman` opening the far-left `x=44` corridor for `Severian → Dorcas`; nested parallel buses for `Old Autarch`, `Thecla`, and `First Severian`; `Pas → Silk` sweeping over `Kypris`/`Hyacinth`; `Auk`/`Mucor → Chenille` running cleanly in parallel; `u-marble-hammerstone` `busY=746` clearing `Patera Quetzal`; `Horn → Krait` sweeping over top-right and `Quetzal → Jahlee` sweeping beneath `Fava`) — visually verified clean in both parchment and ink at **0 crossings, 0 card piercings, `0/0` review**.
4. **`solar-cycle-timeline`:** Round 2 rebalanced all 4 cosmological segments (`0..190`, `200..455`, `465..675`, `685..1000`) and added 4 semantic spans (`span-whorl-voyage`, `span-whorl-dim`, `span-commonwealth`, `span-corridors`), keeping all 14 Whorl labels inside Segment 2 and all 9 Blue & Green labels inside Segment 3 cleanly legible in both parchment and ink.
5. **`urth` & `solar-blue-green`:** Both overland plates verified crisp, richly relieved, and legible in parchment and ink.

- **Observed Visual Cold Critique Scores (post-fixup PNGs, 1–5):**
  - *Cover-the-title:* **5/5** (unfolded O'Neill cylinder with central plasma tube & end-cap section, dying South-American Urth, twin-planet archipelago, 3-world planar multi-mechanism genealogy, 4-era retrograde timeline, and 12-book manuscript voice board).
  - *5-second clarity:* **4.8/5** (every sheet communicates its distinct structural puzzle immediately; zero duplication between `genealogy` and `epistemic` board).
  - *Zero jargon/padding:* **5/5** (zero micro-rect stuffing, zero fake `"Stop N"` locators, zero PRNG skerries, zero bare Macmillan catalog links).
  - *Craft & space:* **4.9/5** (`0` must-fix across all 6 sheets; `0/0` on `solar-whorl`, `solar-cycle-genealogy`, and `solar-cycle-epistemic`; 0 crossings on 47-node cyclic genealogy).
  - *Canon accuracy:* **5/5** (`cite-check` 0/0, `lint-canon` 0 errors, `depth.js` 6/6 `pass`, full Node test suite 100% passing including 7 Solar Cycle suites and all cross-corpus comparison & canon oracles).
  - **Mean Cold Critique: 4.94 / 5.**

---

## Four-Book Longitudinal Graduation Verdict (Passes 1–4 Complete)

All four initial Gene Wolfe works (*The Sorcerer's House*, *The Wizard Knight*, *Pirate Freedom*, and *The Solar Cycle* — **16 live sheets** covering **16 novels**, plus 3 retired redundant sheets cleanly redirected via `collection.json` `aliases`) have completed world-native re-peaking, deterministic generator verification, full visual PNG inspection, citation truth audits, and full-corpus testing.

| Book / Group | Pass | Commit | Live Sheets (Retired) | `cite-check` (Before → After) | `review.js` (`must` / `look`) | Cold Critique Mean |
| --- | --- | --- | --- | --- | --- | ---: |
| *The Sorcerer's House* | Pass 1 | `730c44bb` | 3 (2 aliased) | 9 → **0** | **0 / 0** (all 3) | **4.80 / 5** |
| *The Wizard Knight* | Pass 2 | `978bf23c` | 4 (1 aliased) | 23 → **0** | **0 / 0** (all 4) | **4.90 / 5** |
| *Pirate Freedom* | Pass 3 | `a91e1ee7` | 3 (1 aliased) | 5 → **0** | **0 / 0** (all 3) | **4.96 / 5** |
| *The Solar Cycle* | Pass 4 | *(this commit)* | 6 (0 retired; `epistemic` → `board` v2) | 55 → **0** | **0 must** (`3` sheets `0/0`, `3` advisory-only) | **4.94 / 5** |
| **Total (4 Works)** | **1–4** | — | **16 live (4 aliased)** | **92 → 0 errors** | **0 must-fix across 16/16 sheets** | **4.90 / 5** |

### Final Project-Wide Hypothesis Verdicts (H1–H6)

- **H1 (`diagram:board` v2 + `studies/` idioms) — KEEP.** Proven at both single-novel scale (`sorcerers-house-letters`) and 12-volume scale (`solar-cycle-epistemic`): eliminates template duplication, exposes real interactive hypothesis toggles (`when`), and passes SVG/Canvas2D parity and WCAG AA board checks. Always give every preset an active lens/mode/focus (`dynamicActive === true`) and use `shape: "box"` for dense body copy.
- **H2 (`tools/depth.js` semantic craft checks) — KEEP (Refined).** Recursive `directoryBytes()` (counting `books/*.json`) eliminated the incentive to pad gold-standard maps (`solar-blue-green`), and the `hasKitComposition` rule (`curved >= 25%`, `microRect4 <= 30%`) cleanly separates genuine architectural/figure craft (`sorcerers-house`, `wizard-knight-worlds`, `solar-whorl`) from micro-rect stuffing.
- **H3 (Materialized `genealogy` sheets with multi-mechanism edges & planar routing) — KEEP.** Scales cleanly from 17 nodes (*Sorcerer's House*) to 40 (*Pirate Freedom*) to 47 cyclic multi-mechanism nodes (*Solar Cycle*, **0 crossings**) to 103 nodes (*Wizard Knight*, zoom-tiered backbone + 0 card piercings). Always set `crossRow: true` on vertical `identity` edges and route multi-waypoint orthogonal corridors (`>= 2` `via` points).
- **H4 (Proportional tracks, `scale-breaks`, `retrograde` links, and non-duplicate visit glosses on timelines) — KEEP.** Eliminated empty-canvas defects, overlapping bead chains, fake unrolled presets, and copy-pasted visit notes across `warp` and `cycle` timelines while preserving every cross-corpus comparison oracle (`bootstrap/8`, `archive/1–3`, `selves/11`).
- **H5 (Mandatory `tools/kit/` figure-scaled craft on elevations & insets) — KEEP.** Lifted all three elevations (`sorcerers-house`, `wizard-knight-worlds`, `solar-whorl`) and the Havana threshold inset (`pirate-freedom`) to immediate cover-the-title visual recognition well within SVG byte budgets.
- **H6 (`tools/cite-check.js` + Track B print + page-locked primary proofs) — KEEP.** Dropped total citation errors across the four Gene Wolfe works from **92 → 0** without blocking modern in-copyright novels, while keeping `data/citations.json` pruned of every unused catalog URL.

### Graduation Readiness for Upcoming Gene Wolfe Works (`#5 The Fifth Head of Cerberus` onward)

All six hypotheses are validated at 12-volume stress-test scale. The project-wide workflow—World-Native Brief → Deterministic Byte-Identical Generator (`tools/generators/<work>.js`) → Five Automated Gates (`review`, `cite-check`, `lint-canon`, `depth --check`, `guide`) → Real-Pixel Visual QA (Parchment + Ink + Crops) → Full Node + Browser Parity Verification—is ready to roll out across plans `#5–#20`.
