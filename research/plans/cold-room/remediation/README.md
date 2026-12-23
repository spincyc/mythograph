# Cold-Room Visual Craft & Route UX Remediation Plan (Books #1–#3)

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../../docs/algorithm.md) replaced this page on 23 December 2026.

- **Created:** 2026-12-21
- **Scope:** Post-review remediation for all three completed cold-room books — *The Wizard Knight* (`P0`), *The Sorcerer’s House* (`P1`), and *Pirate Freedom* (`P2`) — based on direct real-pixel visual inspection across all `14` live plates and full route-table audits.
- **Triggering Audit:** Direct review of *The Wizard Knight* exposed two severe failures that automated gates (`review.js`, `depth.js`, `cite-check.js`, `lint-canon.js`, `node --test`) did not catch: (1) shattering a protagonist’s journey into disconnected chapter-chunk sub-routes instead of one continuous single-character path per volume, and (2) flat, clipart-grade elevation artwork ("MS Paint by children") on `wizard-knight-worlds`. Auditing Books #1 and #2 with the same hostility revealed shared systemic craft flaws across all three cold-room groups.

---

## 1. Root Cause: Automated Hygiene Gates Do Not Measure Craft or Reader UX

All `14` cold-room sheets across Books #1–#3 passed `review.js` (`[]`), `depth.js` (`1.000`, `0` weak), `lint-canon.js` (`0` errors), and `2,319` Node tests — yet failed basic artistic and interface expectations. Five systemic defects recurred across the pilot and early books:

| Defect Pattern | Severity Across Books | Exact Evidence Audited |
| --- | --- | --- |
| **1. Fragmented protagonist & grab-bag routes** | **Severe** (`wizard-knight`), **Moderate** (`sorcerers-house`), **Mild** (`pirate-freedom`) | `wizard-knight-worlds` split Able into **8** chapter-chunk sub-routes (`4` per volume) with `0` continuous Able route and `0` solo companion routes; `wizard-knight-mythgarthr` split Able into **5** fragments + paired bundles; `sorcerers-house` bundled unrelated characters (`Quorn & Nicholas`, `Doris, Cathy, Orizia & Kate`); `pirate-freedom` bundled diverging pairs (`Red Jack & Ben Benson`, `Estrellita & Ojeda`). |
| **2. Clipart / flat elevation artwork vs. illuminated folio craft** | **Severe** (`wizard-knight-worlds`), **Moderate** (`sorcerers-house`) | `wizard-knight-worlds` used `horizon: 448` + `7` flat dashed `strata` strips, `4` copy-pasted jagged brown stick-dragons in Muspel, a triangular-base toy castle in Skai, sawtooth zigzag icicles in Niflheim, a flat orange stripe on Mountain of Fire, and `272` uncoordinated tints. `sorcerers-house` used mid-canvas `horizon: 640` with lollipop trees, a flat blue puddle, a flat orange semicircle sun, and bare box silhouettes inside its 3 right-hand portal vignettes. Both sit far below `beowulf`, `yggdrasil`, and `xibalba` rendered on the exact same `atlas/render/elevation.js` engine. |
| **3. "Slide of boxes and arrows" board sameness + empty board tours** | **Moderate-High** (all 3 books) | `pirate-freedom-board`, `sorcerers-house-letters`, and `wizard-knight-oaths` all defaulted to stacked rectangular boxes inside rectangular bands — repeating the exact layout `docs/briefs/forms.md` rejects — with zero world-native visual silhouettes (ships, correspondence comb/pages, sword/helm emblems). Both `pirate-freedom-board` and `sorcerers-house-letters` shipped `0` routes (`routes: []`). |
| **4. Zoom-1 severed genealogy quadrants & cookie-cutter `2×2` box grids** | **High** (`pirate-freedom-genealogy`), **Moderate** (`sorcerers-house-genealogy`), **Low** (`wizard-knight-genealogy`) | `pirate-freedom-genealogy` hides `19` cross-band edges behind `minZoom >= 1.5`, leaving the entire lower two quadrants visually severed from Chris and Sabina at 1x zoom; `sorcerers-house-genealogy` repeats the same rigid `2×2` box grid with `9` hidden cross-band edges and a tangled dashed cable bundle under Baxter Dunn; `wizard-knight-genealogy` connects cleanly at 1x (`0` hidden edges) but lacks `vignettes` and wider `solid`/`size` hierarchy. |
| **5. Isolated visual QA without benchmark side-by-side comparison** | **Systemic** (Protocol flaw) | Stage 4 PNG QA verified label clearance and zero overlap in isolation rather than opening each plate directly beside the repository’s highest-craft benchmarks (`beowulf`, `yggdrasil`, `xibalba`, `treasure-island`, `solar-blue-green`, `dune-genealogy`, `examples/board/*`). |

---

## 2. Priority Remediation Queue

Execute remediation in strict severity order, completing full visual sign-off and verification gates after each book before moving to the next:

| Priority | Group | Plan Document | Primary Work Items |
| --- | --- | --- | --- |
| **P0** *(Complete)* | *The Wizard Knight* (`wizard-knight`) | [`wizard-knight.md`](wizard-knight.md) | **Done (2026-12-21):** Full illuminated-folio redraw of `wizard-knight-worlds` (`horizon: 958`, `801` structs, `229.3 KiB` SVG); continuous `Sir Able of the High Heart` + solo cast routes on `worlds` (`16`) and `mythgarthr` (`17`); iconic sculpted redesign of `wizard-knight-oaths` (`132` marks); 2 engraved masthead vignettes & 6 solid anchors on `genealogy`; 13 unbundled solo lifelines (`161` unique visits) on `timeline`. |
| **P1** *(Complete)* | *The Sorcerer’s House* (`sorcerers-house`) | [`sorcerers-house.md`](sorcerers-house.md) | **Done (2026-12-21):** Illuminated-folio redraw of `sorcerers-house` (`horizon: 958`, `1,195` structs, `229.1 KiB` SVG, full-craft redraw of all 3 eastern portals) + `12` unbundled single-character routes (`87` visits); open-parchment `correspondenceComb` + Orizia’s prism + `L44` wax-seal/Fox Sword redesign of `sorcerers-house-letters` (`152` marks, `45` shapes, `4` tours / `36` visits); `5`-band horizontal `sorcerers-house-genealogy` with all `46` edges visible at zoom 1 (`0` hidden, `1` orthogonal crossover, `5` solid anchors, `2` engraved vignettes); polished `medicine-man` title/blocks/bluffs (`9` solo routes preserved) + `40`-event reading-order chronology & `9` solo lifelines on `timeline` (`134` unique visits). |
| **P2** *(Complete)* | *Pirate Freedom* (`pirate-freedom`) | [`pirate-freedom.md`](pirate-freedom.md) | **Done (2026-12-21):** 5-band full-width `pirate-freedom-genealogy` with all `62/62` authentic edges visible at zoom 1 (`0` hidden, `0` crossings, `0` piercings, `0` orphans, `6` solid focal anchors, `2` engraved masthead vignettes, `2` open-pocket annotations); open-parchment `pirate-freedom-board` (`168` marks, `100` sculpted vessel/time-seam shapes, `0` rectangular band enclosures, `24` canonical IDs preserved, `4` curated tours / `26` unique visits); `29` unbundled solo/joint routes (`231` unique visits) on `pirate-freedom` (`land`); expanded mid-Caribbean segment 3 (`2.25 -> 2.90`) breathing room on `pirate-freedom-timeline`. |

---

## 3. Shared Non-Negotiable Exit Criteria (Every Remediated Book)

1. **Single-Character Continuous Routes:** Every spatial sheet (`land`, `elevation`) leads each volume with **one continuous, unbroken protagonist route** (`major: true`), followed by individual single-character routes for major companions and antagonists. Multi-character party routes are allowed **only** when the named members actually travel together for the entire route.
2. **Benchmark Visual Parity (Real Chromium PNG Side-by-Side):**
   - Every `elevation` cutaway must hold up directly alongside `beowulf`, `yggdrasil`, and `xibalba` (`horizon: 958` painted atmosphere/geology unless a clean architectural groundline is strictly superior; dark-ground chiaroscuro illuminating interiors; cohesive 5–6-family pigment palette with light/mid/shadow facets; sculpted `smooth()`/`ribbon()` organic forms; zero copy-pasted clipart creatures, lollipop tree lines, zigzag icicles, or flat dashed `strata` bars).
   - Every `diagram:board` must break out of generic rectangular box grids with iconic world-native visual motifs (`shape` marks / `tools/kit/board.js`) and ship curated step-through `books[].routes`.
   - Every `genealogy` must read as one connected visual graph at 1x zoom (`0` disconnected quadrants, `0` zoom-1 orphans, `0` hidden primary narrative edges, `0` card piercings, `0` 1x crossings).
3. **Full Preservation of Cold-Room Extraction Fidelity:** Zero loss of primary-text coverage (`100%` units covered), zero legacy `readJSON` reads, zero weakening of canon/epistemic invariants (`wk-letter` / `frames/2`, `all-letters` / `trace-letter-44`, `bootstrap/6`, `verification-v6/v7` file paths), `0/0` `review.js`, `1.000` `depth.js`, `0` cite-check errors, `0` leakage spans `>= 12` words across the full corpus, byte-idempotence, and `100%` passing `node --test`.
4. **Honest Post-Remediation Re-Scoring:** Re-score Axis 6 (Visual Craft) and Axis 8 (Reader Navigation & Route Continuity) in `evaluations/<group>.md` using actual post-remediation PNG evidence.
