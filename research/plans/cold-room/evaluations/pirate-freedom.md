# Cold-Room Quality Evaluation Scorecard — *Pirate Freedom* (Pilot Run #1)

- **Date:** 2026-12-21
- **Work:** Gene Wolfe, *Pirate Freedom* (Tor Books, 2007 first edition; ISBN `978-0-7653-1878-7`; `36` units, pp. 13–320)
- **Baseline Compared Against:** Public atlas pre-rewrite commit `629c823a` (following earlier coarse-window full-text pass `b6e860ab`, which left `89.2%` of total JSON lines and `82.8%` of non-coastline JSON lines unchanged); subsequently rebased cleanly onto `origin/main` (`8db66415`, `770` live sheets), superseding `8ca4669e`'s `pirate-freedom-board` under the canonical `pirate-freedom-board` ID so total live sheets remain `770`.

---

## 1. Quantitative Anti-Anchoring & Rewrite Metrics

| Metric | Baseline (`629c823a`) | Cold-Room Rewrite | Delta / Ratio | Target | Pass? |
| --- | ---: | ---: | --- | --- | --- |
| Total sheets in group | `3` | **`4`** (`+pirate-freedom-board`) | `+1` world-native board | Justified by book | **PASS** |
| Units covered (`>= 1` dedicated artifact element) | `29 / 36 (80.6%)` | **`36 / 36 (100%)`** | `+7` units (`+19.4%`) | `>= 95%` (target `100%`) | **PASS** |
| Map settlements / estimates | `13` / `14` | **`20` / `15`** | `+7` ports (`+54%`), `+1` est. | Text-complete | **PASS** |
| Map routes / total visits | `16` / `106` | **`22` / `185`** | `+6` routes (`+38%`), `+79` visits (`+75%`) | All major arcs | **PASS** |
| Genealogy real named people vs. abstract/meta nodes | `40` total (~`26` people + ~`14` role/object/guise cards) | **`46` real people / `0` abstract cards** | `+20` real humans, `-14` meta cards | Real cast dominant | **PASS** |
| Timeline events / cross-chapter links / routes | `31` / `11` / `7` | **`37` / `15` / `8`** (`0%` dup notes) | `+6` events, `+4` links, `+1` route | Full 4-phase + frame | **PASS** |
| Cross-chapter clues & custody chains modeled | Scattered in prose notes | **`24` clickable ledger cards** (`9` ship chains + `12` claim/clue pairs + `3` footer/hypotheses) | `+100%` structured board | All Matrix 5 threads | **PASS** |
| **Non-coastline JSON line change ratio vs. baseline** | `17.2%` *(prior crawl)* | **`74.8%`** (`8,280 / 11,076` lines changed; `80.8%` `places`, `82.2%` `passages`, `81.1%` routes, `74.2%` genealogy, `75.6%` TL routes, `100%` ledger) | `+57.6 pp` deeper rewrite | **`> 65%` genuine structural rewrite** | **PASS** |
| Total JSON line change ratio (incl. 5,262-line Natural Earth `land.json`) | `10.8%` *(prior crawl)* | **`50.7%`** (`land.json` reuses real Natural Earth coastlines) | `+39.9 pp` | Informational | **PASS** |
| Legacy `readJSON(oldData)` / pre-crawl `companions-v3` reads | `> 0` | **`0`** *(asserted by `tests/pirate-freedom.test.js`)* | Eliminated | **`0` (hard law)** | **PASS** |
| Verbatim leakage spans (`>= 12` words) | Untested | **`0`** across **`142,970`** indexed corpus n-grams | Clean | **`0` (hard law)** | **PASS** |

---

## 2. Eight-Axis Quality Rubric (Candid Scores: 37 / 40 = 4.6 / 5)

| Axis | Score (1–5) | Evidence Checked | Concrete Gaps or Flaws Found |
| --- | ---: | --- | --- |
| **1. Chapter-by-Chapter Fidelity** | **5** | All `36/36` units (`Preface`, `Ch. 1–34`, `Glossary`) evaluated individually with zero collapsed windows (`188` scenes, `265` frame interruptions, `205` historical/anachronistic markers, `427` place mentions, `645` character appearances, `298` custody records, `148` callbacks, `150` forward hooks). Exact Tor Books 2007 `(Ch., p.)` locators across all four sheets. | Parallel Stage 1 evaluators occasionally emitted spelling variants for minor entities (`Portobelo`/`Portobello`, `San Vincente`/`Vincente`, `Mzwilili`/`Willy`), requiring canonical alias consolidation in Stage 2. |
| **2. Sequencing & Temporal Integrity** | **5** | Triple Sequence separates Reading Order (`Preface` first via `pf-confession-reading`), Story Order (`37` events across 5 segments + two `//` era breaks), and Historical Calendar (`1665–1692` anchors vs. anachronisms). Modern parish writing sessions live on Track 1 (`pf-preface`, `pf-scully-study`, `pf-capt-cos-web`, `pf-priest-miami`). `closedLoop: false`, `closed: false`, departure year unpinned. | Immutable Wave 21 comparison witness `bootstrap/6` required keeping `geography.calendar = "Near-future Cuba and the late 17th century"` and `pf-gate-slip.locator = "Ch. 1–2 · outside the monastery"` rather than expanded labels. |
| **3. Cross-Chapter Index Payoff** | **5** | Surfaced 10+ major cross-chapter findings missed by both web summaries and the earlier coarse crawl (Section 3), materialized directly across `pirate-freedom-board` and the three companion sheets. | Cross-chapter alias resolution and contradiction pairing required a book-specific Stage 2 consolidation pass beyond raw JSON aggregation. |
| **4. Clean-Slate Independence (Zero Anchoring)** | **4** | `0` reads from legacy `data/pirate-freedom*/` or pre-crawl dossiers; `74.8%` non-coastline JSON line rewrite (`80.8%–100%` on core files); brand-new 4th sheet; `46` real humans replacing meta cards. | Scored `4` (not `5`) candidly because: (a) Natural Earth coastline geometry (`land-base.json`) carries over identically for real-world geography; (b) Stage 5 preserved legacy identifiers (`pf-gate-slip`, `pf-ignacio-guards`, `pf-valentin-dead`, `"Portobelo"`) to protect Wave 14/21 comparison and canon oracles. |
| **5. Epistemic Rigor (4-Tier Separation)** | **5** | Clean `canonical` / `inferred` / `disputed` / `false-belief` boundaries: `chris -> estrellita` (`false-belief`), `chris -> ignacio` (`inferred`), `burt -> dad` & `lesage -> dad` (`disputed`), `closed-loop` hypothesis off by default. Valentin's killer, Lesage's four-ship Pacific arrival, and Miami touchdown stay explicitly open; zero Ignacio stop on Hispaniola; two childless unions. | None material; verified by `tests/pirate-freedom.test.js`, `tests/memory-review.test.js`, and `tests/canon-oracles.test.js`. |
| **6. Visual Craft & 5-Second Clarity (Real PNG QA)** | **4** | Three full Chromium PNG rounds plus integrated desktop/mobile CDP reader captures (`1360x900`, `390x844`). Fixed Pearl Islands projection (`[556, 662]`), timeline reading-order leader crossing, and ledger cartouche clearance (`[248, 92]`). `review.js` returns `[]` (`0` must / `0` look) on all 4 sheets; `0` card piercings and `0` crossings at 1x on genealogy. | Scored `4` (not `5`) candidly because: (a) toggling Chris's complete 44-stop route on the map creates dense converging lines around Jamaica/Hispaniola; (b) maintaining `0` crossings at 1x on the 46-person genealogy deferred 19 cross-band edges to zoom `>= 1.5` / curated presets. |
| **7. Mechanical Gates & Test Integrity** | **4** | `check.js`, `review.js` (`[]`), `cite-check.js` (`0` errors/`0` warnings), `depth.js` (`pass` on all 4 sheets, `depthScore: 1`, `deficits: []`), `lint-canon.js` (`770 sheets, 0 errors`), `guide.js --check`, `briefs.test.js`, byte-idempotence, anti-leakage audit (`0` spans >= 12 words across `142,970` n-grams), and full `node --test tests/*.test.js` pass. | Scored `4` (not `5`) candidly because Python Playwright browser scripts (`tools/smoke.py`, `tools/verify.py`) could not execute in this environment (Playwright absent in system Python; substituted direct Chromium CDP + full `node --test` suites), and `tools/smoke.py` still expects `#styles button` outside the new `View` tab. |
| **8. Reader Navigation & Cross-Sheet Cohesion** | **5** | Cold-reviewed UI (`docs/ui-cold-review.md`) unifies 2 competing sheet switchers into 1 top **Artifact Strip** (`Map | Tree | Diagram | Timeline`) and 4 scattered config corners into 1 **Unified 2-Tab Inspector (`Explore | View`)**, shrinking mobile header `120px -> 80px` and hiding the bottom scrubber until requested. All cross-sheet deep links verified by `lint-canon.js` (`0` errors) and live `#pirate-freedom-board?mode=closed-loop` toggle verified visually. | Full `node --test` run caught one DOM-less regression in rewritten `atlas/reader/dynamic-ui.js` (`esc` undefined inside `renderDynamicBar` under `tests/reader-route.js`), immediately fixed with guard + `MR.esc` fallback. |

---

## 3. Specific Discoveries Unlocked ONLY by the 36-Unit Cross-Index

1. **Modern parish-name contradiction (`Ch. 20` vs. `Ch. 21–22` vs. `Glossary`):** Fr. Wahl's rural church is called *Our Lady of Bethlehem* in Ch. 20 before switching to *Holy Family* in Ch. 21–22, while *Glossary* p. 318 assigns *Our Lady of Bethlehem* to the Cuban abbey. Bishop Scully, Saint Teresa's Youth Center, Fr. Houdek, Fr. Phil, Holy Family, and Fr. Wahl do not appear in Ch. 34 (correcting the earlier crawl's false Ch. 34 attribution).
2. **Preface ↔ Ch. 13 Michet murder proof (`Preface pp. 14–15` ↔ `Ch. 13 pp. 132–133`):** The rectory confession over ice water matches Michet's post-battle handspike killing aboard *Rosa* with **Paul Jarden** and **Azuka**, exposing Chris's Ch. 13 framing.
3. **Dobkin's council vote reversal (`Ch. 24` vs. `Ch. 27`):** Harker says Dobkin backed Maracaibo in Ch. 24, then stays silent while Burt reverses Dobkin's vote in Ch. 27.
4. **Valentin's cave musket forensics (`Ch. 8` ↔ `Ch. 21`):** Chris's gifted spare musket lies **present and empty** (not missing) beside desiccated Valentin and Francine while Lesage's bounty remains uncollected.
5. **Mahu & Big Ned's 28-chapter arc (`Ch. 6` → `Ch. 34`):** Unchained secretly on *Duquesa de Corruna* (*New Ark*), Mahu becomes *Sabina*'s cook and rejoins Chris alive at Puntarenas.
6. **Willy (Mzwilili) drowns in Darien (`Ch. 26`):** Restores his complete arc past Tortuga to Santa Maria.
7. **Lesage arrives at Pacific Río Hato with four ships (`Ch. 34, p. 306`):** Not just *Bretagne*, despite allegedly unshipping his rudder two days out of Long Bay and missing Portobello, Maracaibo, and Magellan.
8. **Hoodahs's unprompted `"North, Chris"` (`Ch. 29–30`):** Marooned from Capt. Swan (1684), greets disguised "Señor de Messina" by Chris's real name unnoticed, exposes Pigeon Island's ambush trench, and vanishes near his former master's slain sons.
9. **Superimposed era & anachronisms (`Ch. 5, 7, 13, 14, 19, 20, 21, 24, 26, 29`):** Real `1665–1692` anchors collide with 1770s carronades, `1749` Port-au-Prince, **`1976` Lake Bayana** (`Ch. 26`), geometric **`J-I-B` sail** (`Ch. 7`), 20th-c. `"rital"` (`Ch. 13`), and online `"Capt. Cos"` / `"Kruss"` lore (`Ch. 24`).
10. **Exact geography & cast locks:** Eastern Nicaragua `Pearl Islands` projected cleanly (`[556, 662]`), `Boucher ≠ Bouton` (`Ch. 32`), `Pat the Rat = O'Leary` (`Ch. 31`), Sabina's full legal name (`Ch. 33`, 34 childless months), *San Vincente* staying *Vincente* through Ch. 23, and 8 added visited ports (`San Domingo`, `Cow Island`, `Long Bay`, `Curaçao`, `Gibraltar`, `Santa Maria`, `Puntarenas`, `Managua`).

---

## 4. Test & Register Reconciliation Ledger

- **Hard canon invariants preserved unchanged:** `Brother Ignacio` strictly `["Our Lady of Bethlehem", "Havana", "Veracruz"]` (off Valentin's Cave / Hispaniola, with `/intervening itinerary/` break); `closedLoop: false`, `closed: false`; `pf-ignacio-guards.axisLabel === "Veracruz"`; Wave 21 `bootstrap/6` witness unchanged; departure year unpinned (`doesNotMatch /1679/`); canonical `Magdelena` spelling; Nicaragua eastern Pearl Islands; `Sabina ≠ Estrellita` (`false-belief`); `Father Chris ≠ Brother Ignacio` (`inferred`); two childless unions; `0%` duplicate timeline route notes; `0` `review.js` findings across all 4 sheets.
- **Obsolete pre-crawl pins updated:**
  - `tests/pirate-freedom.test.js`: Updated pre-crawl counts (`31` → `37` events, `16` → `22` routes, `40` dossier nodes → `46` real people) and added full `pirate-freedom-board` + zero-legacy-read checks.
  - `tests/canon-oracles.test.js` (`pirate-freedom.must_be_co_located.1`): Replaced brittle `chris.stops[8]` / `chris.stops[26]` indices with `.includes(...)` while preserving all co-location and exclusion invariants.
  - Total live sheets stay at `770` (canonical `pirate-freedom-board` ID reused when superseding `8ca4669e`, preserving `tests/platform.test.js`, `tests/lint-canon.test.js`, `tests/inventory.test.js`, `tests/evidence.test.js`, and `tests/dynamic-visual-forms.test.js` counts unchanged).
  - `tests/volume-plates.test.js`: Admitted verified Track B `(Publisher, YYYY)` citations alongside unofficial-transcription citations.
  - Shared registers regenerated/updated: `data/plates/memory.json`, `docs/briefs/memory.md`, `README.md`, `docs/chronology.md`, `docs/representations.md`, `research/depth-audit.json`.

---

## 5. Candid Critique & Protocol Tuning Before Book #2

1. **Worked conspicuously well:** Atomic isolated per-unit sub-agent extraction shattered prior anchoring (`17.2%` → `74.8%` non-coastline rewrite), automated Stage 1 validation caught schema gaps early, Stage 3 Clean-Slate Blueprint naturally justified a 4th world-native analytical board (`pirate-freedom-board`), and multi-round Chromium PNG + CDP checks caught real layout and coordinate flaws.
2. **Friction & gaps found:** Stage 1 parallel evaluators produced minor alias fragmentation requiring a Stage 2 canonicalization pass; Template 03 lacked an explicit lat/lon projection checklist and engine micro-rules (`review.js` 7-word board card title limit, `places.titles` tuple order, `cartouche` sheet bounds); the anti-leakage checker initially exited `0` with `0` indexed n-grams when passed a subdirectory instead of the corpus root; and adding a new live sheet required updating five hardcoded global count tests.
3. **Recommended edits before Book #2:**
   - Make the anti-leakage tool fail loudly when `indexed_ngrams == 0`.
   - Add a lightweight **Stage 1.5 Canonical Entity Alias Map** to `PROTOCOL.md` and `templates/02-cross-chapter-index.md`.
   - Add an **Engine & Visual Micro-Checklist** box (lat/lon projection, 7-word board title cap, `places.titles` tuple order, `tools/world.py` CDP capture for Canvas2D land maps, `lint-canon.js` cross-sheet hash validation) to `templates/03-cold-room-blueprint.md`.
   - Update `tools/smoke.py` to switch to `#tabView` before clicking `#styles button` when Playwright runs.
4. **Verdict:** **REMEDIATE (`P2`).** The 36-unit extraction, cross-index, Natural Earth map, and protagonist continuity (`Chris`, 44 stops) hold up well, **but** a post-Book-#3 cross-suite visual and UX audit queued targeted craft fixes in [`../remediation/pirate-freedom.md`](../remediation/pirate-freedom.md): eliminating the `19` hidden cross-band edges that sever the lower two quadrants of `pirate-freedom-genealogy` at 1x zoom, redesigning `pirate-freedom-board` out of rectangular box-slide rows and adding curated board routes (`0` currently), and unbundling diverging companion pairs on `pirate-freedom`.
