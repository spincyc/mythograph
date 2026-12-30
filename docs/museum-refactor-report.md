# Unified Museum-Print & Four-Tier Canonical Refactor Report

**Date:** 29 December 2026  
**Scope:** Shared visual system (`engine/styles/*.json`), 2D multi-axis zoom-LOD timelines, reference-only maps with toggleable `geography.overlays[]`, independent-zoom Timeline ↔ Map split-view reader, 4-tier non-speculative canonical taxonomy, guidance supersession & legacy-plan removal, and Phase 1 prototypes for *The Coldfire Trilogy* (plus prequels) and *The Solar Cycle*.  
**Repository state:** Rebased cleanly onto `origin/main` (`1935f039`, preserving the upstream Malazan Stage 1–3 research register intact).

---

## 1. Executive Summary

Prior waves of Mythograph produced bespoke, heavily work-themed illustrations — dark-ground chiaroscuro dioramas, axis-less painted timelines, per-book cast figures, and speculative hypothesis diagrams — that varied sharply from book to book and obscured cross-volume temporal and spatial structure.

This refactor establishes a single **archival museum-print standard** across the project, anchored by four policy decisions (**D1–D4**):

- **D1 — Shared museum-print visual system:** Every sheet draws from the shared print-ready family (`engine/styles/*.json`: Parchment, Relief/Blueprint, and monochrome Ink) suitable for framing at A3/A2/A1/24×36. Bespoke per-book over-theming, dark-ground storybook paintings (`horizon: 958`), axis-less `picture` timelines, cartoon cast dioramas, and the anti-uniformity frame penalty are retired.
- **D2 — Four-tier canonical production order:** Every work is processed in strict dependency order:
  1. **Tier 1 `timeline`** — 2D multi-axis zoom-resolution timelines linking every spatial event via `place_ids[]`.
  2. **Tier 2 `atlas`** — strictly reference-only base maps and architectural cutaways at rest, with world phenomena layered as toggleable `geography.overlays[]` and journeys layered via `books[].routes` / `character_groups`.
  3. **Tier 3 `relations`** — canonical genealogies, character bonds, and progressions.
  4. **Tier 4 `structure`** — non-speculative canonical book structures (institutions, hierarchies, magic/physical systems).
- **D3 — No speculative visuals:** The `"speculative"` tier is removed. `epistemic_threads`, `hypotheses`, and `riddles` remain strictly archival in `sources/<group>/structures.json` and never appear on visual plates. The three legacy Solar Cycle speculative sheets (`solar-cycle-epistemic`, `solar-new-sun-loops`, `solar-whorl-pantheon`) are retired (`STAGE=off`) and removed from `sources/registry.json`, `sources/solar-cycle/manifest.json`, and `sources/solar-cycle/fitness.json`.
- **D4 — Superseding guidance & legacy-plan pruning:** Public guidance, schemas, and checkers are rewritten around D1–D3, and superseded historical plan trees (`research/plans/`, legacy baseline audit docs, legacy pre-algorithm subject briefs, `tools/briefs.js`, `tools/review/alike.js`) are removed.

All four Phase 1 prototype sheets (`coldfire-timeline`, `coldfire`, `solar-cycle-timeline`, `urth`) and all sibling sheets across the 8 published books passed independent cold review (**55 of 55 active sheets accepted**, `node tools/check-verdicts.js` exit `0`).

---

## 2. Work Completed

### 2.1 Engine & Reader Architecture

| Capability | Key Files | Summary |
| --- | --- | --- |
| **2D multi-axis zoom-LOD timelines** | `atlas/render/timeline-layout.js`, `atlas/render/timeline.js`, `atlas/canvas/timeline.js`, `atlas/canvas/hit.js`, `tools/kit/sheets/timeline.js`, `tools/kit/timeline.js` | Shared Standard-3 engraved multi-track timeline renderer supporting 5 projections (`calendar-worlds`, `reading-2d`, `theaters`, `volumes`, `characters`), 3-tier semantic zoom LOD (`0` milestones → `1` major arcs → `2` full scene beats), strict axis-locked X coordinates, word-boundary label wrapping, and unique hit targets for every visible event. |
| **Dynamic map overlays** | `atlas/render/overlays.js`, `atlas/render/{terrain,elevation,sky}.js`, `atlas/canvas/{land,elevation,sky}.js`, `atlas/reader/overlays-ui.js` | Style-adaptive SVG + Canvas2D overlay renderer for `geography.overlays[]` (`area`, `band`, `line`, `markers`) with automatic Parchment / Relief / Ink palettes, resting-clean default (`defaultOn: false`), and docked controls inside `<header class="reader-hdr">` (`#overlayBar`) for zero plate occlusion. |
| **Independent-zoom Timeline ↔ Map split-view & cross-highlighting** | `atlas/reader/crosslink.js`, `atlas/reader/split.js`, `atlas/reader/split.css`, `atlas/index.html`, `atlas/reader/{render,interaction,sheet,state}.js` | Side-by-side reader with independent pan/zoom/overlay cameras per pane, bidirectional hover/click cross-highlighting (`resolveEventOnSheet`, `resolvePlaceOnTimeline`), `geography.placeParents` ancestry resolution without mutating verbatim `place_ids[]`, `Follow` multi-map auto-switching across multi-world works, and custom accessible sheet picker (no raw `<select>`). |
| **Schema, fitness, review & build gates** | `schemas/{manifest,fitness,sheet}.schema.json`, `tools/check-fitness.js`, `tools/check-sources.js`, `tools/review.js`, `tools/review/{strict,lineage}.js`, `tools/check-verdicts.js` | Enforces 4-tier taxonomy, disallows `"speculative"`, validates `geography.overlays[]` & `placeParents`, and removes the anti-uniformity frame penalty. |

### 2.2 Phase 1 Prototypes (*Coldfire* & *The Solar Cycle*)

| Sheet | Tier | Data & Features | Cold Review Verdict |
| --- | --- | --- | --- |
| `coldfire-timeline` | `timeline` | `582` events (`40` LOD 0 / `150` LOD 1 / `392` LOD 2), 5 axes (`calendar-worlds`, `reading-2d`, `theaters`, `volumes`, `characters`), `565/582` (`97.1%`) `place_ids[]`, `84` `placeParents` → **`529/582` (`90.9%`)** live spatial map match (up from `72.5%` direct-only). | **Accept** R12 (`Marta`, mean **7.88**: comp 8, craft 8, legib 7.5, insight 8; 0 MUST FIX) |
| `coldfire` | `atlas` | Unified museum Parchment / Relief / Ink continental base map (`13 KiB` geography) + 3 toggleable canonical overlays (`earth-fae`, `canopy`, `tectonic-rifts`, all `defaultOn: false`). | **Accept** R16 (`Cora`, mean **8.25**: comp 8, craft 9, legib 8, insight 8) |
| `solar-cycle-timeline` | `timeline` | `1,721` events (`58` LOD 0 / `245` LOD 1 / `1,418` LOD 2) across 12 volumes, 5 axes (`calendar-worlds`, `reading-2d`, `theaters`, `volumes`, `characters`), `1,675/1,721` (`97.3%`) `place_ids[]`, `920` `placeParents` → **`1,477/1,721` (`85.8%`)** live spatial map match across 7 maps (up from `45.3%` direct-only). | **Accept** R9 (`Selma`, mean **8.50**: comp 8.5, craft 8.5, legib 8, insight 9; 0 MUST FIX) |
| `urth` | `atlas` | Reference-only continental plate + 2 toggleable canonical overlays (`ascian-war-theater`, `commonwealth-gyoll-corridor`, both `defaultOn: false`). | **Accept** R3 (`Maren`, mean **8.00**: comp 8, craft 8, legib 8, insight 8) |
| `solar-viron` + 6 sibling Solar Cycle sheets | `atlas` / `relations` | Updated 4-tier metadata and retired speculative references cleanly; all re-verified via `--words` rounds (`solar-viron` R9 `Cora`; `solar-whorl`, `solar-blue-green`, `solar-nessus`, `solar-house-absolute`, `solar-tzadkiel-ship`, `solar-cycle-genealogy` by `Maren`). | **Accept** (all 7 sheets; full-plate means **7.50–8.00**) |
| 7 sibling Coldfire sheets (`coldfire-{forest,east,camp,longmonth,bond,genealogy,phase}`) | `atlas` / `relations` / `structure` | Tagged with canonical 4-tier taxonomy; retain accepted prior-wave plates pending Phase 2 cutaway modernization. | **Accept** (means **8.13–8.63**) |
| 3 retired speculative sheets (`solar-cycle-epistemic`, `solar-new-sun-loops`, `solar-whorl-pantheon`) | *(retired)* | Set `STAGE=off`, removed from `sources/registry.json`, `sources/solar-cycle/manifest.json`, and `sources/solar-cycle/fitness.json`. | Retired per D3 |

### 2.3 Guidance Supersession & Legacy Pruning

- Rewrote `docs/algorithm.md`, `docs/styles.md`, `docs/maps.md`, `docs/chronology.md`, `docs/representations.md`, `docs/kit.md`, `docs/tours.md`, `docs/volume-plates.md`, `docs/visual-studies.md`, `docs/handoff.md`, `AGENTS.md`, and regenerated `README.md` via `node tools/guide.js`.
- Removed 193 legacy `research/plans/` files, 5 obsolete historical audit docs, 16 legacy pre-algorithm subject briefs, `tools/briefs.js`, and `tools/review/alike.js`.
- Reconciled cleanly with upstream `origin/main` (`1935f039`, Malazan Stage 1–3 research register across 31 volumes) without altering any `sources/malazan/*` data.

---

## 3. Technical & Cold-Review Findings

An independent Code & Guidance Auditor (3 blockers, 8 highs, 8 mediums — all resolved) and six independent cold visual judges (`Maren`, `Cora`, `Hanna`, `Astrid`, `Marta`, `Selma`) surfaced nine high-value engineering and design lessons:

1. **Print discipline trims bloat and lifts craft.** Moving `solar-cycle-timeline` from bespoke painted artwork to the Standard-3 engraved museum style reduced its plate vector footprint substantially while gaining immediate Parchment / Blueprint / monochrome Ink print parity and raising its cold-review score to **8.50**.
2. **Never jitter timeline X coordinates for LOD crowding.** Experimenting with X-offset nudging for dense LOD 1/2 events caused three `"Date against the axis"` MUST FIX regressions on `coldfire-timeline` (Round 11). Locking X strictly to `columnX(col, ev.t)` and resolving collisions purely in Y (open alleys + vertical sweep) eliminated every date inversion while preserving 100% unique hit targets across 1,721 events.
3. **Mobile LOD scale must anchor to height-fitted initial view.** Phone viewports (`390px`) initially fit sheet height (`scale / fitted ≈ 2.81×`), which previously fired LOD 1/2 on initial open and flooded mobile screens. Anchoring `lodBase` to `Math.max(MR.fitted, (MR.viewH - 24) / world[3])` below `640px` kept mobile open crisp at LOD 0 (`40/582`, `58/1,721`) while preserving pinch-to-zoom LOD 1/2.
4. **Suppress idle LOD connectors and reserve resting-link obstacles.** Drawing ambient `lodLinks` at 2×/4× sliced 1× milestone headlines. Restricting `lodLinks` to hovered/selected focus (`focusEventIds`), reserving resting `geom.links` segments (Liang-Barsky) and track heading boxes in `drawTimelineLOD`, and wrapping LOD labels at word boundaries eliminated mid-word ellipses and line-crossing artifacts.
5. **Strict placement guards in `reading-2d` expose a real density trade-off.** Five guards (row & era containment, zero label overlap, hard zero reading-line slicing, strict nearest-owner distance, and monotonic vertical order) eliminated all cross-row, cross-era, and mis-associated captions caught by judges `Cora`, `Hanna`, and `Marta`. On dense 12-volume grids this deliberately culls most resting labels at 1× (`53/58` on Solar Cycle, `30/40` on Coldfire) — leaving clean hover/zoom inspection, but worth deciding in Phase 2 whether side-margin callouts should restore more resting labels at 1×.
6. **Cross-sheet spatial resolution belongs in `geography.placeParents`, not mutated `place_ids[]`.** Appending ancestor place IDs onto `ev.place_ids[]` broke verbatim source parity and diluted main-place priority. Storing `within_id` ancestry in `geography.placeParents` preserved canonical `ev.place_ids[]` while raising live map linkage from `45.3%` → `85.8%` on *The Solar Cycle* and `72.5%` → `90.9%` on *Coldfire*.
7. **Standard-3 focused sign parity & zero-chrome plate discipline.** Rendering Standard-3 focused markers from `geom.engraving` fixed a legacy `drawEventMarker` bug that painted a circled `×` over the engraved `†` Death cross. Docking `#overlayBar` into `<header class="reader-hdr">` prevented plate occlusion on desktop and phone, and replacing `<select id="splitSheetSelect">` with a custom disclosure listbox preserved the zero-raw-`<select>` reader contract.
8. **Independent split-view cameras + `Follow` handle multi-world series cleanly.** Separate pan/zoom/hit/overlay/settle states in `split.js` let readers zoom deep into a 12-book timeline while keeping a regional map framed at continental scale, and `Follow` smoothly switches partner sheets across worlds (`urth` ↔ `solar-whorl` ↔ `solar-blue-green`).
9. **Sync `story_order` across manifests and series metadata.** Independent auditing caught a `story_order` drift on the 12 Solar Cycle volumes and a search ranking edge case (`Book` vs `Region` tie-breaking in `atlas/reader/search.js`), both resolved and covered by regression tests.

---

## 4. Verification Summary

Post-rebase verification covers the reconciled `main` branch (including upstream `sources/malazan/*`):

- `node tools/check-verdicts.js` — **55 of 55 active sheets accepted** (exit `0`).
- `node tools/guide.js --check` — PASS.
- `node tools/check-sources.js` — PASS across all published groups and upstream Malazan sources.
- `node tools/check-fitness.js --group coldfire` & `--group solar-cycle` — PASS.
- `node tools/lint-canon.js` — PASS (`0` errors across 792 sheets).
- `make site budgets` — PASS (all bundle & size budgets green: `_site/index.html`, `manifest.json`, `search.json`, `_site` total).
- Automated unit & integration tests (`tests/*.test.js`, including `timeline-std3`, `timeline-lod-axes`, `crosslink-split`, `overlays`, `fitness`, `sources`, `guide`, `verdicts`, `coldfire`, `solar-cycle`) — PASS (`0` failures; 5 environment-gated tests skipped).
- Live headless Chromium CDP captures across desktop and mobile viewports for all four refactored sheets, 5 timeline projections, 2×/4× LOD zoom, overlay toggles, and split-view `Follow` — `0` console errors, `0` uncaught page errors.
- Full public-repository anti-leakage firewall — **0 leaks**.
- **Environment caveat:** `make browser-checks` (and 2 browser screenshot tests in `tests/review.test.js`) require Python’s `playwright` package, which is not installed in this sandbox environment.

---

## 5. Candidate Additional First-Class Non-Speculative Canonical Artifacts

Beyond Tiers 1–4 (`timeline`, `atlas`, `relations`, `structure`), six strictly canonical, text-evidenced artifact classes are strong candidates for first-class support as future series demand them:

| # | Candidate Artifact | Tier Fit | What It Visualizes (Text-Evidenced Only) | Works Where It Shines |
| --- | --- | --- | --- | --- |
| 1 | **Artifact / Relic Custody & Provenance Chains** | Tier 3/4 | Chronological hand-to-hand possession, loss, alteration, and location of key objects (e.g., Terminus Est, Claw of the Conciliator, Black Sun artifacts, Dragnipur). | *Solar Cycle*, *Coldfire*, *Malazan* |
| 2 | **Narrative / POV / Epistolary Discourse Architecture** | Tier 1/4 | Documented narrator shifts, nested frame tales, interpolated letters/diaries, and chapter-by-chapter POV coverage (strictly textual framing, zero theory). | *Dracula*, *Wuthering Heights*, *Solar Cycle*, *Malazan* |
| 3 | **Institutional Rosters, Ranks & Jurisdictions** | Tier 4 | Named offices, orders of battle, guild hierarchies, ecclesiastical courts, and territorial seats as stated in text. | *Malazan* (armies, Houses/Holds), *Solar Cycle* (Guilds, Viron), *Coldfire* (Church) |
| 4 | **Quantitative Logistics, Force Strengths & Ledgers** | Tier 4 | Explicitly stated army counts, casualties, distances, travel durations, crew manifests, and currency equivalences compared across chapters. | *Malazan* (Chain of Dogs, sieges), *War of the Worlds*, *Pirate Freedom* |
| 5 | **Canonical Calendars, Almanacs & Astronomical Systems** | Tier 1/4 | Named moons, eras, seasonal cycles, feast days, tides, and era-conversion scales stated in-world. | *Coldfire* (3 moons, Erna eras), *Solar Cycle* (Whorl window cycle), *Malazan* (Burn’s Sleep) |
| 6 | **Canonical Terminology & Glossary Concordances** | Tier 4 | Structured cross-volume index of author-defined terms, titles, and spelling/dialect variants linked to chapter citations. | *Solar Cycle*, *Malazan*, *Coldfire* |

Feedback requested: confirm which (if any) of candidates #1–#6 should be promoted into formal `sheet.schema.json` kinds before Phase 2 expansion.

---

## 6. Ordered Next Steps

| Priority | Step | Exit Criterion |
| --- | --- | --- |
| **1** | **Review prototypes & settle Phase 2 design choices** — Owner inspects `coldfire-timeline`, `coldfire`, `solar-cycle-timeline`, `urth`, and split-view `Follow`; decide on (a) `reading-2d` 1× resting label density (sparse + hover/zoom vs. side-margin callouts) and (b) which candidate canonical artifact types (#1–#6) to admit. | Written design sign-off before Phase 2 starts. |
| **2** | **Finish remaining Solar Cycle claims (`119` open across `15` homes)** — Complete the last two blind reader passes, apply any resulting wording edits, re-run affected `--words` verdicts, and stamp `publish/solar-cycle`. | `claims.py check --group solar-cycle` passes (`0` open) and `check-verdicts.js` remains green. |
| **3** | **Phase 2 cutaway & cross-book museum modernization** — Migrate the 7 sibling Coldfire cutaways (`coldfire-{forest,east,camp,longmonth,bond,genealogy,phase}`) and remaining dark-ground cutaways (e.g., `solar-whorl`, earlier published works) onto the unified Parchment / Relief / Ink museum family and add canonical `geography.overlays[]` where evidenced. | All published books share the unified museum aesthetic and pass cold visual review. |
| **4** | **Close non-blocking `strict.js` linter gaps** — Add automated checks for unowned baked character figures in `structures` and baked trails within 8u of roads, and run `make browser-checks` in a Playwright-enabled environment. | Regression tests green in `tests/` + `make browser-checks` clean. |
| **5** | **Malazan continuation (owner-coordinated, separate lane)** — Resume Malazan claims/review from the rebased upstream register (`1935f039`) only with explicit owner go-ahead; when Malazan reaches Stage 4–6, produce its sheets natively under D1–D3 (Tier 1 timeline → Tier 2 atlas → Tier 3 relations → Tier 4 structure). | Owner-scheduled; untouched until authorized. |
