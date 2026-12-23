# Template 03 — Cold-Room Artifact Blueprint & Chapter-Coverage Contract

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../../docs/algorithm.md) replaced this page on 23 December 2026.

Execute Stage 3 **strictly from `cross-index.json`, `cross-index.md`, and the Stage 2.5 non-visual domain files in `sources/<group>/`**, with zero reference to any pre-existing Mythograph sheets, legacy generators, or pre-crawl web summaries.

Deliverables:
- `$CORPUS_DIR/extractions/<group>/cold-room/blueprint.md`
- `sources/<group>/sheets/<sheet-id>.json` (one completely non-visual view spec per planned sheet, updating `sources/<group>/manifest.json` `sheets[]`)

---

## 1. Structural Engine Diagnosis (Cover-the-Title Test)

Answer in 3–5 concrete sentences:
1. **What is the book actually made of structurally?** (What hidden geometry, cast network, dual-time seam, custody trail, or unreliable-confession structure governs the reader's experience?)
2. **What can a visual atlas reveal that prose summaries cannot?**
3. **What are the book's top 5–8 traps** (spoilers, spelling quirks, false geographical assumptions, narrator lies, non-existent closed loops, misattributed clues) proven by the Stage 2 Cross-Index?

---

## 2. Clean-Slate Sheet Suite Selection

For each proposed sheet, fill out this contract table. **Every sheet must answer a distinct reader question with zero redundant overlap.**

| Sheet ID | Chart Form (`land`, `elevation`, `genealogy`, `timeline:*`, `diagram:board`, etc.) | Reader Question Answered | Why This Form Beats Alternatives | Core Data Anchored Directly from Stage 2 Matrices |
| --- | --- | --- | --- | --- |

### Form-Specific Design Rules (Derived from Stage 2, Never from Legacy)
- **Geographic Map & Cutaway (`land` / `elevation` / `stars`):**
  - **Single-Character Continuous Route Law:** Lead every volume with `routes[0]` tracing the protagonist's **complete unbroken arc** across the sheet, followed by individual solo routes for each major companion or antagonist whose path diverges. Never shatter a protagonist into partial chapter-chunk sub-routes (`"Act I"`, `"Part II"`, `"Early travels"`), and never bundle unrelated travelers into grab-bag multi-character routes. Model unexplained reappearances strictly as `break` passages.
  - Every settlement pin is visited by at least one route; reference-only landmarks belong in `places.details`.
  - Fictional sites, sea-battle grounds, and off-map approaches sit explicitly in `estimates`.
  - **Illuminated-Folio Cutaway Standard (`elevation`):** Match `beowulf` / `yggdrasil` / `xibalba` craft (`horizon: 958` off-canvas groundline, full-bleed painted sky & carved subterranean geology, dark-ground chiaroscuro, `shade()`/`hatch` facets, 5–6 cohesive pigment families, and `smooth()`/`ribbon()` sculpted creatures and foliage). Explicitly forbid flat horizontal `strata` bars, lollipop circle-on-stick trees, sawtooth zigzag icicles, toy triangular castles, and copy-pasted geometric stick creatures.
  - Use Natural Earth vectors (for real-world settings) ONLY as raw base coastlines; author every place, passage, route, visit, and citation freshly from Stage 2.
- **Lineage / Cast / Mask Network (`genealogy`):**
  - Build the cast roster from Matrix 2 (real recurring characters + verified disguises/roles), NOT from abstract meta-concepts (`reader`, `book`, `loot`).
  - Use `forms` and `capsules` for one person's roles/aliases rather than bloating the canvas with 5–10 extra meta-cards when real characters are missing!
  - Separate `canonical`, `inferred`, `disputed`, and `false-belief` edges cleanly; guarantee `0` card piercings and `0` crossings at 1x zoom.
  - **Connected Zoom-1 Geometry:** Keep every band/quadrant visibly connected at resting 1x zoom (never hide core cross-band narrative ties behind `minZoom > 1`), vary band layout to fit the book's actual structure instead of repeating a cookie-cutter `2×2` rectangular box grid across works, apply `solid`/`size` hierarchy to anchor figures, and add top-margin `vignettes` where emblem art clarifies realms or houses.
- **Chronology (`timeline:cycle` / `warp` / `braid` / `chronicle` / `clock`):**
  - Derive event sequence directly from Matrix 1 (Triple Sequence), covering **all four phases** plus framing interruptions and retrospective corrections.
  - Lead with `routes[0]` as a complete narrative/chronological tour plus individual single-character lifelines (no grab-bag unrelated character bundles); every route visit carries fresh, route-perspective prose (`0%` duplicate notes against `events[].note`).
  - Never close an open/unnarrated time loop (`closedLoop: false`, `closed: false`).
- **World-Native Analytical Board (`diagram:board` v2) — When Justified:**
  - Justified whenever the Stage 2 Cross-Index reveals a rich cross-chapter **epistemic / unreliable-confession / clue-custody / ship-and-ledger** structure that neither a map, family tree, nor timeline can show side-by-side (e.g., juxtaposing narrator surface claims vs. contradicting chapter clues, ship capture/renaming custody chains, and interactive contested-hypothesis toggles!).
  - **Anti-Box-Slide Standard:** Never default to generic stacked horizontal bands of rectangular cards and straight arrows. Anchor the plate in a world-native iconic motif using `shape` marks or `tools/kit/board.js` helpers (`correspondenceComb`, `nestedFrames`, `foldingInset`), and author `3–5` curated `books[].routes` step-through tours (never `routes: []`).
  - Every mark is clickable, carries an exact primary chapter+page locator, and links cleanly across sibling sheets (`#sheet?event=...`, `#sheet?node=...`, `#sheet?visit=...`).

---

## 3. Mandatory 100% Chapter-Coverage Matrix

Before writing a single line of generator code, prove that **every single unit (`u01..uNN`)** is represented across the planned sheet suite:

| Unit | Title | Map (`places` / `visits`) | Genealogy (`nodes` / `edges`) | Timeline (`events` / `links`) | Board / Diagram (`marks` / `claims`) | Covered? |
| --- | --- | --- | --- | --- | --- | --- |

**Hard Exit Gate for Stage 3:**
- **>= 95% of narrative units** (target: **100%**) have at least one dedicated, primary-cited artifact target recorded in `sources/<group>/citations.json` `unit_coverage`.
- Every planned sheet has its non-visual view spec at `sources/<group>/sheets/<sheet-id>.json` selecting semantic IDs/filters via `scope` (`reader_question`, `recommended_form`, `sources[]`, zero visual keys — see [`docs/sources.md`](../../../../docs/sources.md)).
- Every major cross-chapter thread in Matrix 5 (Epistemic & Mystery Cross-Index) has an explicit visual home.
- Zero legacy `data/<sheet>/` files or pre-crawl dossiers are cited as design inputs.

---

## 4. Pure Renderer Contract & Engine Micro-Checklist (Before Authoring Stage 4)

Check these Mythograph pure-renderer, engine, and gate constraints upfront to avoid avoidable compile/review loops:

- **Pure visual renderer contract (`tools/kit/source.js`):** Stage 4 generators (`tools/generators/<group>/*.js`) load ALL literary facts strictly from `sources/<group>/` via `loadSourceGroup` / `loadSheetSource` and index Track B citations via `buildSourceIndex`. Keep only coordinates, geometry, SVG strokes/shapes, palettes, and zoom rules inside the renderer. If visual QA uncovers a missing literary fact, enrich `sources/<group>/` from primary text and log the gap in [`EXTRACTION-GAPS.md`](../EXTRACTION-GAPS.md) instead of hardcoding facts into the generator.

- **Earth map coordinates (`land`):** Inspect Natural Earth coastline bounds (`land-base.json`) and mathematically project real lat/lon onto the plate before writing `places.json` — never eyeball island or port positions.
- **Title tuples (`places.titles`):** Tuple order is `[x, y, angle, size, kind]` (angle precedes size).
- **Undirected passages (`passages.json`):** Keep one entry per undirected pair (`A -> B`); duplicate reverse pairs trigger ambiguous-passage validation errors.
- **Analytical boards (`diagram:board` v2):**
  - Build on open parchment (`0` nested rectangular `band` enclosures) using subtle `rule` dividers, Roman numeral headings, sculpted `shape` silhouettes (pure uppercase `M/L/H/V/Q/C/Z` paths), and `3–5` curated `books[].routes` tours (`0%` duplicate/templated visits).
  - Avoid combining `shape: "round"` with `line: "dashed"` (the renderer draws rectangular dashed corners past pill ends — use dashed `box` or solid `round` instead).
  - Keep card `title` and `name` concise (`<= 7` words) and avoid `review.js` jargon terms (`ledger`, `dossier`, `epistemic`, `analytical`, `provenance`, etc.) in visible copy.
  - Keep `cartouche` cleanly inside the plate frame (`y >= 92` with `>= 6px` parchment clearance above the top divider).
  - Conditional styling field `when` must be an object (e.g., `{ hypothesis: "closed-loop", ... }`), not an array.
- **Hardened Wave 0 `review.js` & single-sheet `depth.js` staging gates (EVERY sheet must clear `0 must` AND `0 look` before Stage 5):**
  - Zero zoom-1 genealogy orphan nodes, `0` hidden primary edges (`target: 0` hidden edges total), `0` crossings, `0` card/annotation piercings, and `0` exterior perimeter wire detours.
  - Zero `Link through timeline label` vertical riser collisions; check all presets (including reading-order projection) for crossing leader elbows and balanced piecewise segment weights.
  - Zero cartouche-on-roof collisions, zero `Crossing board links`, zero `Long caption` / `Capitals in a heading` / `Jargon` findings, and `status: "pass"` / `depthScore: 1` in `tools/depth.js`.
  - Verify core vs. companion `map.json` registration (`brief`, `companion`, `STAGE=live`) and remember that adding a brand-new `book-NN.json` to a previously `books: []` sheet updates local-book counts by `+1` in `tests/{evidence,guide,inventory}.test.js`.
- **Side-by-side PNG benchmark gate (Parchment + Obsidian `relief` + Ink + 4× 2× quadrant crops):** Render and inspect every finished plate next to the strongest sibling model sheet of its form (`beowulf`/`yggdrasil`/`xibalba` for cutaways, `treasure-island`/`solar-blue-green` for maps, `dune-genealogy`/`sorcerers-house-genealogy`/`pirate-freedom-genealogy` for trees, `sorcerers-house-letters`/`wizard-knight-oaths`/`pirate-freedom-board` for boards). Reject and redraw any clipart elevation, generic box-slide board, zoom-1 severed genealogy quadrant, or fragmented protagonist route before proceeding to Stage 5.
- **Interactive reader screenshots:** Capture Canvas2D land maps via `tools/world.py` (`ChromiumCDP`) rather than `--virtual-time-budget` so async Canvas2D plate rendering settles before screenshotting.
- **Public-repo hygiene:** Keep all public files (`research/plans/cold-room/`, `docs/`, `data/`, `tools/`) free of private corpus repo names and local paths (use `$CORPUS_DIR` in docs).
