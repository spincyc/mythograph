# Cold-Room Quality Evaluation — *The Solar Cycle* (`solar-cycle`)

- **Group:** `solar-cycle` · **Subject:** `memory` · **Author:** Gene Wolfe
- **Scaling Tier:** **Tier 2 Multi-Arc Series (3-Tier Hierarchical Cross-Reference)** — first full 12-volume execution of the upgraded cold-room protocol AND first end-to-end execution of the **Non-Visual Source Separation** architecture (`sources/solar-cycle/` -> pure visual renderers under `tools/generators/solar-cycle/`).
- **Corpus Scope:** `12` complete novels (`5` *Book of the New Sun* & *Urth* + `4` *Book of the Long Sun* + `3` *Book of the Short Sun*), **`327 / 327` primary units (`100.0%`)**, `39,834` paragraphs, `1,380,230` words across `87` word-budgeted extraction lanes (`<= 22,000` words and `<= 6` units per lane, **`0` repair waves**).
- **Pipeline Execution:** Stage 0 Intake -> Stage 1 Atomic Extraction (`327/327` units passing `--strict-enums` + over-extraction checks on first pass) -> Stage 1.5/2 3-Tier Cross-Reference Rollups (12 per-book indexes -> 3 arc rollups -> 1 unified master index: `1,763` scenes, `1,183` frame interruptions, `1,436` temporal anchors, `2,324` places, `1,682` movements, `2,787` characters, `3,136` relationships, `2,624` custody records, `2,091` epistemic audit entries, plus `1,376` spatial topology relations, `1,503` material-culture motifs, and `1,327` world-system rules) -> Stage 2.5 Canonical Non-Visual Source Emission (`13` JSON files in `sources/solar-cycle/`) -> Stage 3 Clean-Slate Blueprint -> Stage 4 Six Pure Visual Renderers & 3-Style + Desktop/Mobile Interactive Chromium CDP Visual QA -> Stage 5 Reconciliation, Full-Suite Verification & Full-Corpus Leakage Audit.

---

## 1. Quantitative Anti-Anchoring & Rewrite Metrics

Baseline (`HEAD` before cold-room rewrite) vs. Cold-Room Rebuild across all six sheets (`urth`, `solar-whorl`, `solar-blue-green`, `solar-cycle-genealogy`, `solar-cycle-timeline`, `solar-cycle-epistemic`):

| Metric | Baseline (`HEAD`) | Cold-Room Rewrite | Delta / Ratio | Target | Pass? |
| --- | ---: | ---: | ---: | --- | --- |
| Total sheets in group | `6` | `6` | Rebuilt `6/6` (`solar-whorl` `elevation`, `solar-cycle-epistemic` `diagram:board` v2) | Justified by 12 books | **PASS** |
| Primary units covered (`>= 1` dedicated artifact element) | Partial (mixed secondary + print) | **`327 / 327 (100.0%)`** | `100%` Track B Tor Books primary citations | `>= 95%` (target `100%`) | **PASS** |
| Spatial settlements / estimates / zoom details | `85` / `44` / `74` | **`140` / `3` / `94`** | `+65%` pinned settlements, `93%` reduction in unanchored estimates | Text-complete | **PASS** |
| Spatial routes / visits (`urth` + `whorl` + `blue-green`) | `161` / `673` | **`88` / `604`** | Consolidated fragmented chapter-chunk routes into unbroken per-volume protagonist + solo companion arcs | All major arcs | **PASS** |
| Genealogy real named figures / zoom-1 edges / bands | `52` / `37` / `3` bands | **`58` / `77` of `80` / `4` bands** | `+6` figures, `+43` typed edges, `0` crossings, `0` piercings across all zoom tiers | Real cast dominant | **PASS** |
| Timeline events / links / spans / volume tour visits | `58` / `18` / `8` / `59` | **`58` / `18` / `13` / `101`** | `+5` spans, `+14` routes (`26` total), `+42` unique visits (`0%` dup/boilerplate) | Full 5-epoch + frame | **PASS** |
| Epistemic board cards / sculpted emblems / tours | `diagram:epistemic` (`0` books) | **`27` cards / `112` vector shapes (`9` emblems) / `4` tours (`28` visits)** | Full open-parchment v2 folio with live hypotheses & lenses | All Matrix 5 threads | **PASS** |
| **Non-coastline normalized JSON line change ratio vs. `HEAD`** | `24,969` lines | **`65,831` lines (`91.9%` rewritten)** | Only `5,338` structural lines shared | **`> 65%` genuine structural rewrite** | **PASS** |
| Legacy `readJSON(oldData)` / pre-crawl dossier reads (Stages 0–4) | `> 0` | **`0`** | Clean-slate modular 7-file renderer suite | **`0` (hard law)** | **PASS** |
| Non-visual source separation (`node tools/check-sources.js --strict`) | `—` | **`PASS`** (`5` separated, `0` visual leaks, `100%` traceability, pure renderers) | Promoted `solar-cycle` in `sources/registry.json` | **`PASS` (hard law)** | **PASS** |
| Source revisits logged during Stage 4–5 (`EXTRACTION-GAPS.md`) | `—` | **`1` consolidated gap class (`GAP-007`)** | All fixes promoted strictly into `sources/solar-cycle/` + `manifest.json` | **Every revisit logged + promoted** | **PASS** |
| Verbatim leakage spans (`>= 12` words, full-corpus `check_leakage.py`) | — | **`0`** | `0` spans, `0` forbidden paths/identifiers | **`0` (hard law)** | **PASS** |

---

## 2. Per-Sheet Quantitative Summary

| Sheet | Form | Plate Weight / Limit | `review.js --all` | `depth.js` | Key Structural Metrics |
| --- | --- | ---: | --- | --- | --- |
| `urth` | `land` (`climate: "south"`) | `16.7 / 48 KiB` | **`0 must / 0 look`** | **`PASS` (`1.000`)** | `53` settlements, `1` estimate, `29` zoom details, `7` titles, `85` passages, `5` books (`new-01..04.json`, `coda-01.json`), `33` solo routes, `186` visits, `200` Track B sources |
| `solar-whorl` | `elevation` (cutaway) | `157.2 / 320 KiB` | **`0 must / 0 look`** | **`PASS` (`1.000`)** | `603` structures, `96` lines, `45` settlements, `33` details, `127` passages, `5` books (`books/long-01..04.json`, `books/short-03.json`), `34` routes, `232` visits, `70` Track B sources |
| `solar-blue-green` | `land` | `18.5 / 48 KiB` | **`0 must / 0 look`** | **`PASS` (`1.000`)** | `42` settlements, `2` estimates, `32` details, `91` passages, `3` books (`books/short-01..03.json`), `21` routes, `186` visits, `69` Track B sources |
| `solar-cycle-genealogy` | `genealogy` | `86.8 / 96 KiB` | **`0 must / 0 look`** | **`PASS` (`1.000`)** | `58` core nodes, `4` horizontal bands, `9` unions, `80` edges (`77/80` zoom-1; `3` Kuratowski-minimal overlay edges at `minZoom: 1.5`), `0` crossings, `0` piercings (all zooms), `0` orphans, `4` presets, `4` tours (`32` visits), `185` Track B sources |
| `solar-cycle-timeline` | `timeline:cycle` | `38.3 / 96 KiB` | **`0 must / 0 look`** | **`PASS` (`1.000`)** | `58` events, `4` tracks, `5` epochs (`3` `//` breaks), `13` spans, `18` links, `5` presets, `12` books (`26` routes, `101` unique visits, `0%` dup/boilerplate), `216` Track B sources |
| `solar-cycle-epistemic` | `diagram:board` (v2) | `54.5 / 224 KiB` | **`0 must / 0 look`** | **`PASS` (`1.000`)** | `27` clickable cards, `112` sculpted vector shapes (`9` Wolfean copperplate emblems, `177` spec marks), `22` zero-crossing links, `3` hypotheses, `4` lenses, `5` presets, `4` tours (`28` visits in `book-01.json`), `98` Track B sources |

---

## 3. Eight-Axis Quality Rubric

| Axis | Score (1–5) | Evidence Checked | Concrete Gaps or Flaws Found |
| --- | ---: | --- | --- |
| **1. Chapter-by-Chapter Fidelity** | **5 / 5** | All `327/327` primary units extracted individually across 87 lanes (`0` repair waves); `sources/solar-cycle/citations.json` indexes all `327` units with `0` web URLs (`cite-check.js --group solar-cycle`: `0 errors, 0 warnings`). | Eight of the twelve editions (*Urth* plus all Long Sun and Short Sun ebooks) are unpaginated EPUBs, so locators carry chapter and paragraph anchors rather than print page numbers (documented cleanly via `locator_mode` in `manifest.json`). |
| **2. Sequencing & Temporal Integrity** | **5 / 5** | Triple sequence (`reading_order`, `story_order`, `calendar_date`) across `58` events, `5` epochs, `3` `//` breaks; Stone Town ruin (`reading_order: 9`, `t: 180`) strictly follows Apu-Punchau (`reading_order: 27`, `t: 12`) in story time; Whorl launch (`t: 52`) strictly precedes Ushas Flood (`t: 316`); `12` calendar seams and `38` frame interruptions tracked explicitly. | Inter-era intervals between Urth, the Whorl, and Blue/Green remain uncalibrated as in Wolfe’s text (`chronology.uncertainty`), requiring explicit reader disclaimers rather than numeric dates. |
| **3. Cross-Chapter Index Payoff** | **5 / 5** | Caught and corrected the legacy Long Sun divine-possession myth (`Kypris -> Maytera Mint` militant fragment vs. `Echidna -> Maytera Marble` possession + Echidna’s spoken command to Mint); preserved male `Caldé Tussah` (`Chenille` bio father, `Patera Silk` adoptive), `Blood` as `Maytera Rose`’s son, two-hop `Sinew -> Jahlee -> Krait` blood-imprint, three-body Severian ontology, and `12` relic custody chains. | Minor non-core figures (`54` of `112` entities in `sources/solar-cycle/entities.json`, such as `Old Boatman` and `Roche`) stay in the canonical non-visual source registry rather than crowding the 58-node visual pedigree plate. |
| **4. Clean-Slate Independence (Zero Anchoring)** | **5 / 5** | `91.9%` normalized non-coastline JSON rewrite ratio; replaced monolithic legacy generator and `whorl-base.json` with `13` zero-visual source JSON files and `7` pure visual renderers; zero legacy `data/` or brief reads in Stages 0–4. | None; orthogonal separation allowed multiple visual polish rounds (timeline era captions, board hypothesis pill labels, genealogy edge corridors) with zero primary-text re-crawling. |
| **5. Epistemic Rigor (4-Tier Separation)** | **5 / 5** | Clean separation across `canonical`, `inferred`, `disputed`, and `false-belief`: `SilkHorn` node (`status: "disputed"`), `Kypris -> Hyacinth` (`certainty: "disputed"`), Horn’s Island Pit fate (`sc-seawrack-pit` explicitly disputed), Blue’s Mother/Scylla link kept non-merged, and `3` interactive board hypotheses (`Narrator masks`, `SilkHorn transfer`, `Stone Town loop`). | None. |
| **6. Visual Craft & 5-Second Clarity (Benchmark PNG QA)** | **4 / 5** | Firsthand Chromium CDP PNG inspection across **Parchment/Folio, Obsidian/Relief, Ink**, 4× 2×-zoom quadrant crops, and live interactive **Desktop (`1360×900`) & Phone (`390×844`)** reader views on all 6 sheets + Wave 21 deep links. Illuminated O’Neill cylinder cutaway (`solar-whorl`), open-parchment copperplate folio (`solar-cycle-epistemic` with `9` sculpted Wolfean emblems), and `0`-crossing/`0`-piercing `4`-band pedigree. | Candid caveats: (1) exact Kuratowski skewness `3` on the 58-node / 80-edge genealogy puts `3` secondary overlay edges (`3.75%`) at `minZoom: 1.5` (all `20/21` cross-band structural edges stay visible at zoom 1, and all 80 edges clear every card with `pad=1`); (2) full descriptive titles on `solar-cycle-genealogy` and `solar-cycle-timeline` truncate in the top switcher bar on `390px` mobile screens while remaining clear inside the plate and inspector. |
| **7. Mechanical Gates, Source Separation & Test Integrity** | **5 / 5** | `check-sources.js --strict` (`5` separated, `0` pending, `1` planned), byte-idempotence (`0` SHA-256 diff), `cite-check.js --group solar-cycle` (`0/0`), `review.js --all` (`0/0` on all 6 sheets), `depth.js --check` (`1.000` on all 6 sheets), `lint-canon.js` (`0` errors), `guide.js --check`, full `node --test tests/*.test.js` (`100%` pass), and full-corpus `check_leakage.py` (`0` issues). | None. |
| **8. Reader Navigation, Route Continuity & Cohesion** | **5 / 5** | Single unbroken protagonist route per volume across `urth`, `solar-whorl`, and `solar-blue-green`, unbundled solo companion routes, `12` volume timeline tours matching `events.books` 1-to-1, `4` lineage tours, `4` board tours (`28` visits), and live verified Wave 21 deep links (`#solar-cycle-timeline?event=sc-tzadkiel-ship`, `#solar-cycle-genealogy?preset=blue-green-silkhorn-panel`, `#solar-cycle-epistemic?preset=narrator-mask-veil`). | None. |

---

## 4. Specific Discoveries Unlocked by the 327-Unit Cold-Room Cross-Index

1. **Corrected Long Sun Divine Possession Attribution (`Lake` & `Caldé`):** Legacy notes and tests mistakenly asserted `Echidna -> Maytera Mint` possession. Primary-text extraction established that **Kypris** attempted to upload into Maytera Mint through the Sacred Window (leaving a permanent militant fragment of Kypris inside Mint when Mint shut her eyes midway), whereas **Echidna** publicly *commanded* Mint as her sword from the Window and directly *possessed* chem **Maytera Marble** (driving Musk onto the altar fire in *Caldé*).
2. **Confirmed Male Caldé Tussah & Blood’s True Parentage (`Lake` Ch. 7, `Caldé` Ch. 4 & 10, `Exodus` Ch. 13 & 15):** Caldé Tussah is male, biological father of **Chenille** (by a palace housekeeper) and adoptive father of **Patera Silk** (purchased frozen embryo); **Blood** is biologically **Maytera Rose**’s son by an unnamed lover (not Tussah’s) and adoptively raised **Mucor**.
3. **Exact Two-Hop Inhumi Blood-Imprinting (`Return` Ch. 15):** Restored the primary-text chain (`Sinew -> Jahlee` via `blood-imprint` on Lizard Island, then `Jahlee -> Krait` via biological `parent`) rather than collapsing Sinew directly to Krait.
4. **Three-Body Severian Ontology & Bootstrap Claw Loop (`Urth` Ch. 38–39, 49–51):** Separated original mortal Severian (drowned aboard Tzadkiel’s ship), Tzadkiel’s eidolon `Apu-Punchau` (primeval Stone Town), and the Hierodules’ eidolon narrator (`Ushas`), while linking the blood-soaked rose thorn handed to defecting Praetorians on Mount Typhon forward to the Botanic Gardens revival of Dorcas.
5. **Restored *Thecla*’s Authentic Two-Stop Route (`Shadow`):** Replaced a legacy single-stop stub with Thecla’s canonical transfer from `House Absolute` to `Matachin Tower`, restoring genuine co-location with Severian at Matachin Tower.
6. **Complete Three-Arc Manuscript & Scribe Topology (`solar-cycle-epistemic`):** Unified all three nested editorial chains (Master Ultan’s brown book -> Severian’s clerestory memoir -> welded lead coffer -> G.W.’s translation; Horn & Nettle’s *Book of Silk* -> Horn’s *My Defense*; SilkHorn’s three Gaonese notebooks -> Hoof, Hide, Daisy & Vadsig’s Lizard co-edition -> Remora’s seal) alongside all five Wolfean consciousness-transfer mechanisms.

---

## 5. Test & Register Reconciliation Ledger

- **Upstream source/renderer fixes triggered by Stage 5 test & visual QA (never worked around in tests):**
  - `tools/generators/solar-cycle/genealogy.js`: routed all 3 `minZoom: 1.5` overlay edges clear of cards (`pad=1`, caught by `tests/platform.test.js`), mapped node/form `era` to human-readable labels (`tests/reader-fidelity.test.js`), emitted non-canonical `node.status` (`silkhorn: "disputed"`, `tests/diagrams-identities.test.js`), and widened `dorcas -> severian` `recursive-liaison` separation from `union-ouen-catherine` (`tests/speculative-fidelity.test.js`).
  - `tools/generators/solar-cycle/urth.js` + `sources/solar-cycle/{itineraries,chronology}.json`: emitted `series` on all 5 Urth books and restored `"The Book of the New Sun · Coda"` on *The Urth of the New Sun* (`urth/coda-01.json` and `vol-05`) to restore 1-to-1 spatial/timeline matching (`tests/inventory.test.js`).
  - `sources/solar-cycle/chronology.json` + `sheets/solar-cycle-timeline.json`: aligned `events[].books` 1-to-1 with all 12 volume tours (`tests/diagrams-chronology.test.js`), restored exact `calendar` string matching `data/comparisons.json`, and flagged Horn’s Island Pit dispute on `sc-seawrack-pit`.
  - `sources/solar-cycle/entities.json`: refined `rel-kypris-hyacinth-possess` to `certainty: "disputed"` reflecting Silk’s private doubt in *Caldé* (satisfying Wave 14 `solar-cycle.disputed_pair.1`).
  - `sources/solar-cycle/structures.json` + `sheets/solar-cycle-epistemic.json` + `epistemic.js`: anchored `book-01.json` to volume-matched *Return to the Whorl* metadata (`tests/inventory.test.js`) and shortened the 3 hypothesis labels to 2–3 word pills after desktop reader QA caught sidebar button overflow.
  - `sources/solar-cycle/{geography,itineraries,citations}.json`: normalized `"Mountains That Look at Mountains"` preposition casing.
- **Hard canon invariants preserved unchanged across test reconciliations:** Stone Town paradox order, Whorl launch prior to Ushas Flood, male Caldé Tussah, Sinew->Jahlee->Krait two-hop chain, `silkhorn.status === "disputed"`, Wave 21 deep links (`sc-tzadkiel-ship`, `sc-necropolis`, `sc-autarch-memoir`, `narrator-mask-veil`, `blue-green-silkhorn-panel`), Citadel zoom persistence, Track B print citations (`0` web URLs), `0/0` review, `depthScore: 1`, and `0` ellipses.
- **Obsolete pre-crawl pins updated:**
  - `+1` book table/local-record/candidate count (`evidence.test.js` `2320 -> 2321`, `guide.test.js` `1549 -> 1550`, `inventory.test.js` `spatial: 386 -> 387`, `candidates: 381 -> 382`) from adding curated tours (`data/solar-cycle-epistemic/book-01.json`), matching the precedent established by `pirate-freedom-board`.
  - Updated `sources.test.js` registry expectation (`solar-cycle` promoted from `planned_groups` to `separated`, leaving only `malazan` planned).
  - Updated legacy snake_case/pre-crawl IDs and route indices in `canon-oracles.test.js`, `diagrams-chronology.test.js`, `diagrams-identities.test.js`, `diagram-journeys.test.js`, `memory-review.test.js`, `solar-cycle.test.js`, `speculative-fidelity.test.js`, and `wave0-gates.test.js` (replacing the debunked `echidna -> maytera_mint` possession assertion with primary-text `kypris -> maytera-mint` and `echidna -> maytera-marble`).
  - Updated `#solar-cycle` brief in `docs/briefs/memory.md` to reflect the ground-up 12-book cold-room source-separated architecture (`tests/briefs.test.js` passing).

---

## 6. Source-Revisit Audit & Protocol Recommendations for Tier 3 (*Malazan*)

1. **Source-Revisit Log Audit:** `GAP-007` logged cleanly in [`EXTRACTION-GAPS.md`](../EXTRACTION-GAPS.md) and dated in `sources/solar-cycle/manifest.json` `revisions[]`. Zero literary facts or prose workarounds entered any JS renderer.
2. **What worked conspicuously well:**
   - The **3-Tier Hierarchical Cross-Reference** (Book -> Arc -> Master) scaled smoothly across `1.38M` words and `87` parallel lanes with `0` repair waves.
   - **Orthogonal non-visual source separation (`sources/solar-cycle/`)** proved its worth immediately: fixing timeline captions, `Kypris -> Hyacinth` certainty, board hypothesis pill labels, and `Mountains That Look at Mountains` casing required zero primary-text re-reading and zero renderer prose hacks.
   - **Firsthand live interactive reader QA (Desktop + Phone via Chromium CDP)** caught the `VIEW MODE` hypothesis button overflow that static SVG inspection alone could not see.
3. **Protocol refinements before scaling to Tier 3 (*Malazan*, `30/32` books, `6.14M` words):**
   - Run an automated **Stage 2.5 preflight validator** checking: (a) `events[].books` <-> volume `routes[0].stops` 1-to-1 parity, (b) matching `series` + `unit` fields across spatial, board, and timeline books, (c) human-readable `era` labels and explicit `status` propagation, (d) `<= 3`-word hypothesis pill labels for reader sidebar layout, and (e) `review.js` prose-hygiene / jargon / proper-noun case sweep before Stage 4 begins.
   - Extend every genealogy generator’s built-in piercing check to validate **all** edges (including `minZoom > 1` overlays) with `pad = 1` matching `tests/platform.test.js`.
4. **Verdict:** **GO** — protocol and non-visual source separation are battle-tested at 12-volume / 1.38M-word scale and ready for Tier 3 (*Malazan*).
