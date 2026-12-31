# Unified Museum-Print & Four-Tier Canonical Refactor Report

> A report on finished work, not a rule. Its four decisions stand. The picture of quality it describes was raised on 31 December 2026 by [the museum plate](briefs/README.md), because the plates had been measured only against each other.

**Date:** 29–30 December 2026  
**Scope:** Shared visual system (`engine/styles/*.json`), 2D multi-axis zoom-LOD timelines across all 8 published books, reference-only maps & architectural cutaways with toggleable `geography.overlays[]`, independent-zoom Timeline ↔ Map split-view reader, 4-tier non-speculative canonical taxonomy, Malazan-scale timeline optimization, Solar Cycle claims closure (`46,006 / 46,006`), and guidance supersession.  
**Repository state:** Built cleanly atop `1935f039` (with Malazan fourth-review reconciliation Steps 1–3 applied).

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
- **D3 — No speculative visuals:** The `"speculative"` tier is removed. `epistemic_threads`, `hypotheses`, and `riddles` remain strictly archival in `sources/<group>/structures.json` and never appear on visual plates. All five legacy speculative/riddle sheets (`solar-cycle-epistemic`, `solar-new-sun-loops`, `solar-whorl-pantheon`, `pirate-freedom-board`, `sorcerers-house-letters`) are retired (`STAGE=off`) and removed from `sources/registry.json` and group manifests/fitness specs.
- **D4 — Superseding guidance & legacy-plan pruning:** Public guidance, schemas, and checkers are rewritten around D1–D3, and superseded historical plan trees (`research/plans/`, legacy baseline audit docs, legacy pre-algorithm subject briefs, `tools/briefs.js`, `tools/review/alike.js`) are removed.

All 8 published books now open on unified Standard-3 museum-print Tier 1 timelines (`sheets[0]`), `solar-whorl` is modernized to an engraved architectural cutaway, `war-worlds` carries 3 Martian campaign overlays, and all **50 of 50 active sheets** stand accepted by independent blind review (`5` retired verified; `node tools/check-verdicts.js` exit `0`).

---

## 2. Work Completed

### 2.1 Engine & Reader Architecture

| Capability | Key Files | Summary |
| --- | --- | --- |
| **2D multi-axis zoom-LOD timelines** | `atlas/render/timeline-layout.js`, `atlas/render/timeline.js`, `atlas/canvas/timeline.js`, `atlas/canvas/hit.js`, `tools/kit/sheets/timeline.js`, `tools/kit/timeline.js` | Shared Standard-3 engraved multi-track timeline renderer supporting 5 projections (`calendar-worlds`, `reading-2d`, `theaters`, `volumes`, `characters`), 3-tier semantic zoom LOD (`0` milestones → `1` major arcs → `2` full scene beats), strict axis-locked X coordinates, word-boundary label wrapping, and unique hit targets for every visible event. |
| **Dynamic map overlays** | `atlas/render/overlays.js`, `atlas/render/{terrain,elevation,sky}.js`, `atlas/canvas/{land,elevation,sky}.js`, `atlas/reader/split.js` | Style-adaptive SVG + Canvas2D overlay renderer for `geography.overlays[]` (`polygons`, `lines`, `markers`) with automatic Parchment / Relief / Ink palettes, resting-clean default (`defaultOn: false`), `ov:` URL hash persistence, and compact dark-chrome controls inside `<header class="reader-hdr">` (`#overlayBar`) for zero plate occlusion. |
| **Independent-zoom Timeline ↔ Map split-view & cross-highlighting** | `atlas/reader/crosslink.js`, `atlas/reader/split.js`, `atlas/reader/split.css`, `atlas/index.html`, `atlas/reader/{compositor,explorer,state,main,dynamic-ui,journeys-ui}.js` | Side-by-side reader with independent pan/zoom/overlay cameras per pane, bidirectional hover/click cross-highlighting (`resolveEventOnSheet`, `resolvePlaceOnTimeline`), `geography.placeParents` ancestry resolution without mutating verbatim `place_ids[]`, `Follow` multi-map auto-switching across multi-world works, mobile horizontal split divider, and ARIA listbox sheet picker (no raw `<select>`). |
| **Schema, fitness, review & build gates** | `sources/schema/{manifest,fitness,sheet}.schema.json`, `tools/check-fitness.js`, `tools/check-sources.js`, `tools/review.js`, `tools/review/{strict,lineage}.js`, `tools/check-verdicts.js`, `tools/kit/source.js` | Enforces 4-tier taxonomy, disallows `"speculative"` and `epistemic_thread_ids`/`hypothesis_ids`, validates `geography.overlays[]` & `placeParents`, enforces `sliceSource` referential integrity, and closes `strict.js` B4 baked-art linter checks. |

### 2.2 Site-Wide Rollout Across All 8 Published Books

| Sheet | Tier | Data & Features | Cold Review Verdict |
| --- | --- | --- | --- |
| `solar-cycle-timeline` | `timeline` | `1,721` events across 12 volumes, 5 axes, `placeParents`, plain year ticks, progressive `reading-2d` zoom un-culling. | **Accept** R10 (`Soren`, mean **9.00**) + `--words` (`Hester`) |
| `coldfire-timeline` | `timeline` | `582` events across 5 volumes, 5 axes, `placeParents`, crisp year ruler & Era 2–3 de-congestion. | **Accept** R14 (`Gideon`, mean **8.75**) |
| `urth` | `atlas` | Reference-only continental plate + 2 toggleable overlays (`ascian-war-theater`, `commonwealth-gyoll-corridor`), curved `Gyoll` label, gated estimate symbol. | **Accept** R4 (`Soren`, mean **8.75**) |
| `war-worlds` | `atlas` | Reference-only Surrey–London map + 3 Martian campaign overlays (`martian-cylinders`, `black-smoke`, `red-weed`) & 3 `character_groups`. | **Accept** R5 (`Bramwell`, mean **8.75**) |
| `wizard-knight-timeline` | `timeline` | `429` events across 2 volumes, 3-tier zoom-LOD, multi-axis projections, 100% place-linked. | **Accept** R5 (`Helena`, mean **8.50**) |
| `solar-whorl` | `atlas` | Modernized engraved archival cutaway (`109.2 KiB` raw / `28.5 KiB` gzip, `0` route-owned art at rest) + 2 canonical overlays (`skylands-atmosphere`, `mainframe-tunnels`). | **Accept** R10 (`Nora`, mean **8.25**) + `--words` (`Hester`) |
| `war-worlds-timeline` | `timeline` | `86` events, 5 columns with `//` Epilogue break, 3-tier zoom-LOD, 100% place-linked. | **Accept** R5 (`Mabel`, mean **8.25**) |
| `wuthering-heights-timeline` | `timeline` | `98` events, pure 2-estate Y-axis (`At the Heights` / `At the Grange`) across all 5 eras, 3-tier zoom-LOD, 100% place-linked. | **Accept** R7 (`Arthur`, mean **8.25**) |
| `coldfire` | `atlas` | Unified museum Parchment / Relief / Ink continental base map + 3 toggleable overlays (`earth-fae`, `canopy`, `tectonic-rifts`), legible `Ganji-on-the-Cliffs` & Forest roads. | **Accept** R18 (`Gideon`, mean **8.00**) |
| `dracula-timeline` | `timeline` | `204` events across May–November 1893 + 1900 Note, 3-tier zoom-LOD, 100% place-linked. | **Accept** R5 (`Bramwell`, mean **8.00**) |
| `sorcerers-house-timeline` | `timeline` | `137` events across 44 letters + backstory, 3-tier zoom-LOD, 100% place-linked. | **Accept** R14 (`Petra`, mean **8.00**) |
| `pirate-freedom-timeline` | `timeline` | `132` events across two time frames, 3-tier zoom-LOD, 100% place-linked. | **Accept** R12 (`Clara`, mean **7.75**) |
| 5 retired speculative sheets (`solar-cycle-epistemic`, `solar-new-sun-loops`, `solar-whorl-pantheon`, `pirate-freedom-board`, `sorcerers-house-letters`) | *(retired)* | Set `STAGE=off`, removed from `sources/registry.json`, group manifests, `fitness.json`, `comparisons.json`, and `memory.json`. | Retired per D3 |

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

Post-rollout verification covers all 8 published books and Malazan sources:

- `node tools/check-verdicts.js` — **50 of 50 active sheets accepted (5 retired verified)** (exit `0`).
- `node tools/guide.js --check` — PASS.
- `node tools/depth.js --check` — PASS (`790` live sheets).
- `node tools/check-sources.js` — PASS (`0` errors, `0` warnings across all 8 published groups + Malazan).
- `node tools/check-fitness.js` — PASS across all 8 published groups (`0` issues).
- `node tools/lint-canon.js` — PASS (`0` errors across `790` sheets).
- `make check` & `make site budgets` — PASS (all bundle & size budgets green; `0` unit/integration test failures).
- Malazan-scale timeline benchmark (`sources/malazan/chronology.json`, `16,965` events, `2,795` links, `32` volumes): `prepare(default)` **`531 ms`** (down from `33.3 s`), `prepare(volumes)` **`432 ms`** engraved, `hitTest` @ 4× **`0.186 ms/call`**.
- Live headless Chromium CDP captures across `_site/` homepage, split-view desktop, `reading-2d` 4× zoom, overlay toggles, and mobile `390×844` resting & split-view — `0` console errors, `0` uncaught page errors.
- Full public-repository anti-leakage firewall (`check_leakage.py --require-complete`) — **0 leaks** across `611` texts.
- **Environment caveat:** `make browser-checks` (and 2 Playwright-gated tests in `tests/review.test.js`) require Python’s `playwright` package, which is not installed in this sandbox environment.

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

**Decision settled (30 December 2026):** Keep the four-tier taxonomy and `diagram:board` + kit helpers without adding new top-level schema tiers or bespoke diagram renderers:

- **`#1` Custody**, **`#3` Rosters/Ranks**, and **`#5` Calendars** are settled as supported today (`malazan-relics` on `diagram:board`, `malazan-houses` on `genealogy:relations`, and existing `calendar_seam_ids` / `custody_chain_ids` scopes).
- **`#2` Narrative / POV / Epistolary Discourse** stays on existing `reading-2d` timelines and `diagram:board` (`correspondenceComb`, `frame_interruption_ids`).
- **`#4` Quantitative Logistics, Force Strengths & Ledgers** is approved for structured `sources/` and `sheet.schema.json` `scope` support when Research Queue Batch 2 (`iliad`, `anabasis`, `gallic-war`) needs it.
- **`#6` Terminology & Glossary Concordances** is skipped as standalone framed plates (served by interactive reader Search and entity cards instead).

---

## 6. Ordered Next Steps

| Priority | Step | Exit Criterion |
| --- | --- | --- |
| **1** | **Owner visual verification & push of the live site rollout** — Inspect the rebuilt `_site/` library (all 8 books now open on unified museum-print timelines, modernized `solar-whorl` cutaway, `war-worlds` Martian overlays, and split-view desktop/mobile UX) and confirm which (if any) candidate canonical artifact types (#1–#6) to admit. | Owner approval to push both repositories on `main`. |
| **2** | **Phase 2B cutaway modernization** — Migrate the 7 sibling Coldfire cutaways (`coldfire-{forest,east,camp,longmonth,bond,genealogy,phase}`) and remaining older dark-ground cutaways (`solar-house-absolute`, `solar-tzadkiel-ship`, earlier books) onto the unified Parchment / Relief / Ink museum cutaway standard established by `solar-whorl`. | All published cutaways share the unified museum aesthetic and pass cold visual review. |
| **3** | **Malazan remaining claims & Stage 4–6 planning (owner-coordinated)** — Review the `3` remaining hand-fix notes and close the `535` remaining open chapter homes (`1,983` claims after Steps 1–3 reconciliation); when Malazan reaches Stage 4–6, produce its sheets natively under D1–D3. | `claims.py check --group malazan` passes (`0` open) and owner authorizes Stage 4–6. |
