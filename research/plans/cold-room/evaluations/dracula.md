# Cold-Room Quality Evaluation Scorecard — *Dracula* (Unified Algorithm v2.0 Trial #3)

- **Date:** 2026-12-22
- **Work:** Bram Stoker, *Dracula* (Archibald Constable & Co., 1897 / Grosset & Dunlap / PG 345; `29` primary units: Dedication & Prefatory Note + `Ch. I–XXVII` + Jonathan Harker's closing `NOTE`; `160,939` words)
- **Pipeline Executed:** [`docs/algorithm.md`](../../../../docs/algorithm.md) Stages 0–10 with strict Germane-Scope Context Isolation and context-isolated `Tier 3V` Cold Visual Review.
- **Suite Built (`3` sheets, `1` retired alias):**
  - `dracula` (`land` — *Britain, Europe & the Carpathians*)
  - `dracula-dossier` (`diagram:board` — *Papers, Boxes and Blood*, superseding retired `dracula-testimony` via `data/collection.json` alias)
  - `dracula-timeline` (`timeline:braid` — *From May to Sunset*)

---

## 1. Quantitative Anti-Anchoring & Rewrite Metrics

| Metric | Prior Baseline (`HEAD`) | Cold-Room Rewrite | Delta / Ratio | Target | Pass? |
| --- | ---: | ---: | --- | --- | --- |
| Sheets in group | `3` (`land`, `timeline`, `diagram:transmission`) | **`3`** (`land`, `diagram:board`, `timeline:braid`) | Unified archive/boxes/blood onto open-parchment board | Justified by Stage 6 Fitness (`25/25`, `25/25`, `25/25`) | **PASS** |
| Primary units covered | Partial | **`29 / 29 (100%)`** | Full Prefatory Note -> Closing Note | `>= 95%` (target `100%`) | **PASS** |
| Land settlements / estimates / routes / visits | Legacy `dracula` | **`27` / `3` / `7` / `94`** | Unbroken European & Carpathian pursuit arcs | Text-complete & projected | **PASS** |
| Board marks / clickable cards / links / tours | Legacy transmission | **`500` marks / `28` cards / `33` links / `4` tours (`30` visits) / `3` reading modes** | Papers, 50-Box Tally, 4 Donors & Blood/Trance | World-native bespoke folio | **PASS** |
| Timeline events / links / spans / routes | Legacy `dracula-timeline` | **`38` events / `12` links / `7` spans / `5` routes (`30` visits)** | Four braided threads + 1893/1890 & date seams | Full epistolary calendar | **PASS** |
| **Normalized non-coastline JSON rewrite ratio vs. `HEAD`** | — | **`95.9%`** overall (`90.4%` `dracula`, `87.6%` `dracula-timeline`, `100%` new `dracula-dossier`) | Genuine ground-up rebuild | `> 65%` | **PASS** |
| Pure renderer separation & zero legacy reads | Legacy hardcoded | **`0` visual leaks, `0` legacy reads** | Enforced by `check-sources --strict` | `0` (hard law) | **PASS** |
| Verbatim leakage (`>= 12`-word spans) | Untested | **`0` issues** (full-corpus `check_leakage.py`) | Clean | `0` (hard law) | **PASS** |

---

## 2. Eight-Axis Quality Rubric (`37 / 40` = `4.63 / 5` Candid Score)

| Axis | Score (1–5) | Evidence Checked | Candid Gaps or Flaws |
| --- | ---: | --- | --- |
| **1. Chapter-by-Chapter Fidelity** | **5** | `29/29` units extracted atomically (`9` `flash` lanes; after introducing `stage1_schema.json` + `--units`, **`8/8` consecutive `flash` lanes L02–L09 passed `--strict-enums` with `0` errors on the very first attempt!**), `26/26` cryptographic passage receipts verified, `34` Track B citations (`cite-check`: `0/0`). Caught Stoker's own date/headcount seams (`30 Aug` Whitby vs `Hillingham`, `6–11 Oct` 5-day gap, `Ristics` vs `Galatz via Varna`, four vs half-dozen horses). | Lane L01 (launched before `stage1_schema.json`) needed nested-key normalization. |
| **2. Sequencing & Temporal Integrity** | **5** | Cleanly braids 1 May -> 6 November + "+7 yrs" Closing Note across 4 tracks (`Jonathan & Launch`, `Mina, Lucy & Carriage`, `Van Helsing & Crew`, `Dracula & Earth Boxes`) while surfacing Stoker's preserved date clashes (`ev-whitby-letter-seam`, `ev-gap-oct-6-11`) and 1893 vs. 1890 year debate. | None material; verified across all Wave 14/15/21/34/tours canon oracles. |
| **3. Cross-Chapter & Research Payoff** | **5** | Stage 2 automated cliffhanger detector surfaced `Lucy Westenra` (`killed` -> `present` Un-Dead) and `Mrs. Westenra` (epistolary overlap); Stage 4 joined Stoker's Rosenbach working notes, excised *"Dracula's Guest"*, the 1885 Whitby wreck of *Dmitry*, verified Earth `lat/lon`, and Elizabeth Miller (1893) vs. Leslie Klinger (1890). Rejected popular Bran Castle conflation in favor of Stoker's northern **Borgo / Tihuța Pass**. | None material. |
| **4. Clean-Slate Independence** | **5** | `95.9%` normalized non-coastline rewrite; Stage 6 Fitness unified fragmented testimony onto `dracula-dossier` (`diagram:board`, `25/25`) uniting papers, all 50 earth boxes (`29+9+6+6`, `49` cleansed + `#50` escaped), and blood/trance chains. | Natural Earth coastlines reused on `dracula/land.json` as intended for real European geography. |
| **5. Epistemic Rigor** | **5** | Explicitly separates 1893 weekday calendar vs. 1890 Closing Note calculation vs. Ch. 21 archive-fire survival across three interactive board reading modes; preserves 28 Oct Galatz telegram date without fabricating receipt hour; keeps `Fundu` river confluence estimated (`?`). | None material. |
| **6. Visual Craft & 5-Second Clarity (Cold Visual Review)** | **4** | All 3 sheets improved from Round 1 `2–3/5` (`ITERATE_RENDER`) to **`4/5 ACCEPT`** across Parchment/Folio, Relief/Obsidian, and Ink (`dracula` R5, `dracula-dossier` R4, `dracula-timeline` R4). Caught and bypassed `diagram-15-board.js:294` boolean `T.ink === true` icon-dropout bug (`tint: "ink"`), fixed `land` resting `avenue` carriage visibility + live `tools/relief.py` hillshading, and eliminated every timeline arc/label slash. | Scored `4` (matching independent Cold Critic R5/R4/R4 scores). |
| **7. Mechanical Gates & Test Integrity** | **4** | `check.js`, `review.js --all` (`0 must / 0 look` on all 3), `cite-check` (`0/0`), `check-sources --strict`, `lint-canon`, `guide --check`, `depth.js` (**`pass` / `1.000` on `dracula-dossier` AND `dracula-timeline`**!), byte-idempotence, `check_leakage.py`, and full `make check` (`2,311+` tests, including all 63 analytical diagrams in `dynamic-visual-forms.test.js`) pass. | Scored `4` (not `5`) candidly: `dracula` land map sits at `depthScore: 0.979` (`routes: 7 < 8`, `weak: []`); Playwright-gated smoke scripts remain unavailable in system Python (mitigated via live Chromium CDP desktop/mobile QA + deep-link verification). |
| **8. Reader Navigation & Cohesion** | **5** | 7 unbroken character routes (`94` visits) on `dracula`; 4 step-through tours (`30` visits), 3 lenses, and 3 reading modes on `dracula-dossier`; 5 curated views (`30` visits) + playhead scrubber on `dracula-timeline`; every comparison card and guided tour deep-link (`#dracula-timeline?event=ev-galatz-bypass`, `#dracula-dossier?preset=preset-archive`) verified live in Chromium with `0` JS errors. | None blocking; full cross-sheet parity verified across desktop and mobile. |

---

## 3. Verdict & Upstream Lessons

- **Verdict:** **GO (`ACCEPT` on 3/3 sheets under context-isolated Cold Visual Review; `37 / 40`).**
- **Key Upstream Contributions to `docs/algorithm.md` v2.1:**
  1. Proved `stage1_schema.json` + per-lane `validate_cold_room.py --units` eliminates schema drift completely (`8/8` consecutive `flash` lanes, `143,897` words, `0` errors first try).
  2. Exposed `atlas/render/diagram-15-board.js:294` `tint: "ink"` boolean trap (emitting `stroke="true"` in `Ink` mode) — now documented as a mandatory Stage 8 board pre-check and `Ink`-style review requirement.
  3. Exposed `engine/geography.js:2443` `land` `minZoom` defaults (`road: 2.0`, `sealane: 1.35`, faint `highway` vs. crisp zoom-1 `avenue`), ensuring macro-map corridors read cleanly at resting zoom across all three styles.
  4. Confirmed `tools/inventory.js:268` matches companion board `book-01.json` to timeline selections by `(title, series, unit)`, requiring `series === sheet.title` on single-volume board books.
