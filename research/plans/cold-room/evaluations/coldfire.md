# Cold-Room Quality Evaluation — *The Coldfire Trilogy & Prequels* (`coldfire`)

- **Group:** `coldfire` · **Subject:** `annals` · **Author:** C. S. Friedman
- **Scaling Tier:** **Tier 1 Multi-Book Series (2-Tier Hierarchical Cross-Reference)** — first full multi-book execution of the P0–P2 upgraded cold-room protocol across **5 complete volumes** (`170/170` units, `12,537` paragraphs, `690,245` words).
- **Pipeline Execution:** Stage 0 Intake -> Stage 1 Book-by-Book Word-Budgeted Atomic Extraction (`39` lanes, `<= 22,000` w & `<= 6` u each, **`170/170` units passing `validate_cold_room.py --strict-enums` on the very first pass with `0` repair waves**) -> Stage 1.5/2 Per-Book Checkpoints + Unified 5-Book Master Cross-Index (`831` scenes, `661` temporal anchors, `614` canonical places, `506` movements, `563` canonical characters, `937` relationships, `861` custody records, `738` epistemic audit entries, `751` aliases resolved) -> Stage 3 Clean-Slate Blueprint -> Stage 4 Ground-Up Modular Authoring & 3-Style Chromium CDP Visual QA -> Stage 5 Reconciliation & Full-Suite Verification.

---

## 1. Anti-Anchoring & Clean-Slate Independence Audit
- **Generator provenance:** Replaced monolithic legacy `tools/generators/coldfire.js` (`236 KiB`) with a clean modular 5-file suite under `tools/generators/coldfire/{common,land,genealogy,phase,timeline}.js` + 35-line orchestrator `tools/generators/coldfire.js`. Zero legacy `data/coldfire*`, legacy `coldfire.js`, or `docs/{briefs,readings}/annals.md` files were read during Stages 0–4.
- **Byte-idempotence:** Two consecutive runs of `node tools/generators/coldfire.js` produced identical SHA-256 hashes across every emitted file in all 4 sheet directories (`0` diff).

---

## 2. High-Impact Primary-Text Corrections & Discoveries vs. Legacy `HEAD`
1. **Corrected 8th Merentha Purge Dating (`Crown of Shadows` Ch. 9, pp. 111–112):** Legacy `HEAD` and `tests/coldfire.test.js` mistakenly placed Andrys Tarrant’s family slaughter (`cf-merentha-massacre`) in `1248 A.S.` between Jaggonath and Mount Shaitan. Cold-room primary reading proved Andrys explicitly tells Narilka `"Five years ago ... I came home ... They were dead"`, followed by a trial lasting over a year — placing Samiel’s massacre at **`~1243 A.S.`**, three years *before* Damien departed Jaggonath in October 1246 A.S.
2. **Full Three-Continent Topology (Replacing Cramped Inset Sidebar):** Replaced the legacy `panels.x: [1080]` sidebar box with a sculpted three-continent Erna atlas (`Western Continent` split by `Serpent Straits` into north `Forbidden Forest` / `Raksha Valley` / `Mount Shaitan` / `Colony Camp` and south `Ganji-on-the-Cliffs` / `Divider Mountains` / `Eastern Autarchy` / `Worldsend Mountains` / `Canopy`-walled `Rakhlands`; central `Novatlantic Ocean` with `Novatlantis` & `Fire Islands`; `Eastern Continent` with `Inland Sea`, `Mercia`, `Protectorates`, `Terata Island`, and `Esperanova`; `Southern Continent` across `Sea of Dreams` with `Hellsport`, `Freeshore`, `The Wasting`, `Black Lands`, and `Citadel of the Undying Prince`).
3. **44-Figure Zero-Crossing Genealogy (`64` Zoom-1 Edges, `0` Hidden):** Expanded cast coverage from `40` to **`44`** connected figures across 4 full-width horizontal bands (`Colony Founders`, `House Tarrant of Merentha`, `Church, Companions & Three-Continent Cast`, `The Unnamed & Iezu Brood`), keeping `Faux-Julian` separate from `Julian Case`, living `Almea` separate from shadow apparitions, `Impostor Kierstaad` separate from murdered `Protector Leman Kierstaad`, `The Unnamed` separate from Mount Shaitan’s alien `Mother of the Iezu`, and `Riven Forrest` (`B3:ch44`) & `Unnamed Stranger` (`B3:ch45`) as explicit open `inferred` ties (`0` crossings, `0` card/annotation piercings, `0` orphans, `0` perimeter detours).
4. **Open-Parchment Copperplate Fae Economy Folio (`coldfire-phase`):** Rebuilt `coldfire-phase` with `111` bespoke SVG marks forming `20` distinct world-native emblems (`0` nested rectangular `band` boxes, `0` `round`+`dashed` artifacts), `21` cards (`18` core IDs + `3` interactive lens views), `5` active presets, and `5` per-volume curated tours (`8` routes, `36` unique visits).
5. **1,248-Year Structural Mirrors & Preserved Cross-Book Authorial Seams:** Explicitly surfaced and preserved across `coldfire-phase` and `coldfire-timeline` without silent harmonization:
   - The **1,247-year arterial self-sacrifice mirror** linking Commander **Leon Case’s Year 1 Day 17 Southern Gate blood offering** (`NB:ch22`) to **Patriarch Jaxom IV’s Year 1248 River Lethe blood seal** (`B3:ch42`).
   - **Cross-book authorial seams:** `184` waking colonists (`NB`, 2023) vs. `3,000+` (`WTNF` Prologue & `CoS` Ch. 42); `40,000` vs. `20,000` light-years to Earth; retrograde moon **Loki** renamed **Casca**; return vessel **God’s Mercy** vs. **God’s Glory** (`CoS` Ch. 1).

---

## 3. Eight-Axis Quantitative Scorecard

| Sheet | Form | Primary Units | Plate Weight / Limit | `review.js --all` | `depth.js` | Key Structural Metrics |
| --- | --- | ---: | --- | --- | --- | --- |
| `coldfire` | `land` | `170/170` (`100%`) | `19.7 / 48 KiB` | **`0 must / 0 look`** | **`PASS` (`depthScore: 1`)** | `44` settlements (`13` zoom-gated), `6` estimates, `18` zoom details, `86` passages, `5` books, `29` solo routes, `217` unique visits (`0%` dup/boilerplate, `0` blob/pebble/rect-biome warnings) |
| `coldfire-genealogy` | `genealogy` | `170/170` (`100%`) | `61.8 / 96 KiB` | **`0 must / 0 look`** | **`PASS` (`depthScore: 1`)** | `44` figures, `4` bands, `6` stepped solid anchors, `3` unions, `64` zoom-1 edges (`0` hidden), `0` crossings, `0` piercings, `0` orphans, `2` vignettes, `2` annotations, `5` volume guides |
| `coldfire-phase` | `diagram:board` | `170/170` (`100%`) | `48.6 / 224 KiB` | **`0 must / 0 look`** | **`PASS` (`depthScore: 1`)** | `21` cards, `111` sculpted SVG marks (`20` emblems), `15` links (`0` crossings), `5` active dynamic presets, `5` volume books (`8` tours, `36` unique visits) |
| `coldfire-timeline` | `timeline:chronicle` | `170/170` (`100%`) | `35.0 / 96 KiB` | **`0 must / 0 look`** | **`PASS` (`depthScore: 1`)** | `46` events (preserving `cf-halos`), `4` tracks, `5` balanced segments with `2` `//` breaks, `10` spans, `10` links, `5` presets, `5` volume chronologies (`18` routes, `129` unique visits, `0%` dup/boilerplate) |

### Repository & Anti-Leakage Gate Verification
- **`tools/cite-check.js --group coldfire`:** `Checked 4 sheets: 0 errors, 0 warnings` (`100%` Track B DAW Books print citations, `0` web URLs).
- **`tools/lint-canon.js`:** `771 sheets, 0 errors` (all cross-sheet `#coldfire-*` deep links validated).
- **`tools/guide.js --check` & `tools/depth.js --check`:** Clean pass.
- **Full test suite (`node --test tests/*.test.js`):** `100%` passing across all corpus, canon-oracle, Wave 14/21 witness (`#coldfire-timeline?event=cf-halos`), accessibility, and Coldfire test suites.
- **Anti-leakage check (`check_leakage.py`):** `0` verbatim `>= 12`-word spans, `0` forbidden private paths/identifiers.
- **Visual QA Sign-Off:** Firsthand Chromium CDP visual verification across **Parchment, Obsidian (`relief`), Ink**, and 4× 2×-zoom quadrant crops on all four sheets; zero post-hoc remediation debt.

---

## 4. Candid Limitations & Lessons Forward for Tier 2 (*Solar Cycle*) & Tier 3 (*Malazan*)
1. **Pre-dumping chunked primary texts (`<= 34 KB` per part) + per-lane strict self-validators eliminated repair waves completely:** `170/170` units across 39 lanes cleared `--strict-enums` on the first pass. Reusing this exact `.scratch/` chunk-dump + `validate_lane.py` workflow will keep `87`-lane *Solar Cycle* and `392`-lane *Malazan* rock-solid.
2. **Stage 2 cliffhanger reconciliation caught a real lane-boundary misread (`NB:ch10` -> `NB:ch11`):** Lane `CF-NB-02` ended on Chapter 10’s cliffhanger and tagged Leon Case `"killed"`, whereas Lane `CF-NB-03` opened with Lise Perez rescuing him in Chapter 11. Always run an automated cross-unit `killed`-then-`present` consistency scan during Stage 1.5/2 before synthesis!
3. **Check `e.books` <-> `routes[0].stops` parity and pre-existing catalog registration (`companion` / `brief` omission on pre-Wave-21 sheets) early in Stage 5:** Reconciling per-volume book counts (`5` per sheet) preserved all global `evidence`, `guide`, and `inventory` corpus counters with zero churn.
