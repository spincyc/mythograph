# Mythograph Full-Text Cold-Room Artifact Creation Protocol

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../docs/algorithm.md) replaced this page on 23 December 2026.

> [!IMPORTANT]
> **Unified Iterative Algorithm (v2.0):** For the complete 10-stage agent-agnostic pipeline — incorporating corpus ingestion, post-distillation deep internet & multi-source research enrichment, the recursive Volume-Intimate + Series-Spanning Visual Fitness Sequence, model/effort tier routing, and context-isolated Cold Visual Review — see [`docs/algorithm.md`](../../../docs/algorithm.md). This document remains the detailed Stage 0–5 primary-text cold-room reference and template index.

This protocol governs creating or completely rewriting Mythograph artifacts for any book whose **complete primary text** is available in the paired private primary-text workspace (`$CORPUS_DIR`).

It replaces patch-on-legacy "diff crawls" — which empirically left **83%–89% of artifact data identical** to pre-crawl web-summary stubs even after ingesting the full novel — with a strict, six-stage, chapter-by-chapter cold-room pipeline.

---

## Why Prior Full-Text Crawls Failed (Diagnosed Baseline)

Measured on *Pirate Freedom* (`efe1daf4` → `b6e860ab`):
- **89.2%** of all JSON lines across the 3 sheets (**82.8%** excluding Natural Earth `land.json`) remained unchanged after the first-edition crawl.
- Four structural defects caused this anchoring failure:
  1. **Legacy file inheritance:** Generators called `readJSON("data/<sheet>/*.json")` and `readJSON("research/companions-v3/...")` and patched ~10–15 bugs on top of the old web-summary skeleton.
  2. **Coarse multi-chapter windowing:** Bundling 5–7 chapters (~20,000 words) into one extraction window flattened chapter-level geography, minor named actors, ship/object handoffs, and frame interruptions.
  3. **No cross-chapter indexing layer:** Without an explicit chapter-to-chapter cross-index, callbacks, unreliable-narrator contradictions, anachronisms, and multi-chapter custody chains stayed invisible.
  4. **Premature test-pin anchoring:** Agents preserved stale pre-crawl stop counts, node counts, and event lists out of deference to pre-crawl tests instead of authoring the best possible artifact from the text and reconciling obsolete pins afterward.

---

## Seven Non-Negotiable Laws

1. **Zero-Anchoring Cold-Room Isolation (Stages 0–4):**
   Agents executing Stages 0–4 MUST NOT read existing `data/<sheet>/*.json`, legacy `tools/generators/<group>.js`, `docs/briefs/*`, `docs/readings/*`, or pre-crawl `research/companions-v3/` dossiers. Input is strictly the complete primary text in `$CORPUS_DIR/books/<group>/<work_id>/` plus Mythograph's rendering engine/schema docs (`docs/sources.md`, `docs/maps.md`, `docs/kit.md`, `atlas/render/*.js`).
2. **Atomic One-Unit-Per-File Chapter Evaluation & Over-Extraction Default (Stage 1):**
   Never collapse multiple chapters into one reading window. Every structural unit (`Preface`, `Ch. 1`..`Ch. N`, `Epilogue`, `Appendix`, `Glossary`) produces its own standalone structured JSON + Markdown evaluation file with exact `(unit, p, page)` locators. **Over-Extraction Law:** Err on the side of extracting too much rather than too little — capture full minor-character rosters, solo companion legs, intra-building short legs, vertical/containment topology (`spatial_topology`), architectural/lighting/emblem prose (`material_culture_and_motifs`), and world mechanics (`world_systems_and_rules`) so visual craft iterations rarely need to reopen primary texts.
3. **Triple Sequencing, Cross-Chapter Indexing & Canonical Non-Visual Source Emission (Stage 2 + Stage 2.5):**
   Before designing any visual sheet, synthesize all atomic chapter evaluations into a unified **Cross-Chapter Index** linking every unit across five matrices: (a) Reading × Story × Calendar triple sequence, (b) Character & Guise lifecycle, (c) Vessel / Object / Document / Money custody, (d) Spatial voyages & unexplained breaks, and (e) Epistemic / contradiction / mystery payoffs. Then, in **Stage 2.5**, compile the leakage-free canonical non-visual JSON source layer under `sources/<group>/` (`manifest.json`, `citations.json`, `entities.json`, `geography.json`, `itineraries.json`, `chronology.json`, `structures.json`) conforming strictly to [`docs/sources.md`](../../../docs/sources.md) — with **zero** pixel coordinates, SVG paths, colors, layout boxes, or styling.
4. **Clean-Slate Artifact Architecture, Per-Sheet Source Specs, Route Continuity & 100% Chapter Coverage (Stage 3):**
   Select the sheet suite (Map / Cutaway / Genealogy / Timeline / Board / Analytical Diagram) strictly from the book's structural engine as revealed by Stage 2, and emit one completely non-visual view spec per sheet at `sources/<group>/sheets/<sheet-id>.json` selecting semantic IDs and filters from `sources/<group>/`. Every narrative unit MUST map to at least one concrete, clickable, source-cited element across the suite (**target: 100% unit coverage; hard floor: >= 95%**). Spatial sheets (`land`, `elevation`) MUST lead every volume with **one unbroken protagonist route** (`routes[0]`) plus solo routes for major companions (never chapter-chunk protagonist sub-routes or grab-bag multi-character bundles); boards MUST use world-native visual motifs and curated `books[].routes`; genealogies MUST keep every quadrant visibly connected at 1× zoom.
5. **Orthogonal Pure Visual Rendering & Benchmark-Compared Real-Pixel Visual QA (Stage 4):**
   Generators (`tools/generators/<group>/*.js`) MUST be **pure visual renderers** reading ALL literary facts exclusively from `sources/<group>/` via `tools/kit/source.js` — **zero hardcoded literary facts and zero `readJSON` calls against existing `data/<sheet>/` outputs or pre-crawl web-summary dossiers**. Visual craft improvements stay completely orthogonal to source investigation. Every rendered sheet MUST undergo multi-round real PNG visual inspection (full plate + 4 quadrant crops + desktop/mobile interactive reader) compared **side by side** against the repository's strongest reference plates of its form (`beowulf`/`yggdrasil`/`xibalba` for cutaways, `treasure-island`/`solar-blue-green` for maps, `dune-genealogy` for trees, `examples/board/` for boards). Clean `review.js` and `depth.js` scores never excuse flat clipart elevations, repeated box-slide boards, or zoom-1 severed trees.
6. **Source-Revisit Feedback Loop (Whenever Visual Craft Surfaces a Missing Fact):**
   If a visual craft iteration requires returning to primary text in `$CORPUS_DIR` for a missing detail (e.g., roof material, emblem imagery, room adjacency, or companion stop): (a) enrich the canonical domain JSON under `sources/<group>/` and log the revision in `sources/<group>/manifest.json` (never hardcode the fact inside a renderer), (b) append the gap class to [`EXTRACTION-GAPS.md`](EXTRACTION-GAPS.md), and (c) promote recurring gap classes into [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md) and [`docs/sources.md`](../../../docs/sources.md) so future extractions capture them automatically.
7. **Post-Draft Reconciliation, Source-Separation Verification, Anti-Leakage & Scorecard Audit (Stage 5):**
   ONLY after Stage 4 sheets compile and pass visual inspection may the author inspect legacy artifacts and tests to: (a) mark the group `"status": "separated"` in `sources/registry.json` and pass `node tools/check-sources.js --group <group>` (zero visual keys, 100% rendered traceability, pure-renderer import check), (b) verify zero true regressions or broken URL hashes/aliases, (c) preserve legitimate canon invariants while updating obsolete pre-crawl count/index pins, (d) pass the anti-leakage gate (`$CORPUS_DIR/tools/check_leakage.py`) across `sources/<group>/`, `data/`, `tools/`, and `research/` with **0 verbatim spans >= 12 words**, (e) pass all Mythograph quality gates (`depth.js`, `cite-check.js`, `review.js`, `lint-canon.js`, `check-sources.js`, `check.js`, `node --test`), and (f) complete the candid **Cold-Room Quality Evaluation Scorecard** (including a revisit-log audit of `EXTRACTION-GAPS.md`).

---

## End-to-End 6-Stage Pipeline

### Stage 0 — Book / Series Intake & Unit Manifest (Private Corpus)
- Confirm exact edition metadata in `$CORPUS_DIR/books/<group>/<work_id>/meta.json` and `paragraphs.jsonl` for every volume in the series (note explicitly any registered work whose primary text is absent from `$CORPUS_DIR` in a **Missing-Text Boundary Ledger** rather than fabricating chapter extractions).
- Verify every non-empty narrative unit (`u01`..`uNN` in `paragraphs.jsonl`) has exact `paragraph_start`, `paragraph_end`, `page_start` / `page_end` (or `null` for unpaginated EPUBs, which use `(unit, p)` locators exclusively — never fabricate print page numbers), and word count.
- Create the execution plan (`research/plans/cold-room/books/<group>.md`) declaring **word-budgeted** Stage 1 partitioning: cap every parallel evaluator lane at **`<= 22,000` words AND `<= 6` units** (never partition long fantasy novels by unit count alone!). Give any mega-chapter `> 22,000` words its own standalone lane, and split any unit `> 30,000` words (or single-unit novella) into internal scene-break paragraph windows (`<= 16,000` words each) merged into one validated `uNN-<unit>.json`. All Stage 0–4 agents stay strictly read-isolated from `spincyc/mythograph/data/`.

### Stage 1 — Meticulous Chapter-by-Chapter Evaluation (Rolling Book-by-Book Waves)
- Follow [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md), embedding its compact schema snippet for `objects_vessels_custody` and `cross_chapter_hooks` directly in every evaluator brief so parallel agents never emit field synonyms.
- Execute **book by book** in rolling waves of `<= 8` concurrent sub-agents (`$WT_MAX_SUBAGENTS`), each reading **every paragraph** of its assigned units in sequence (`[p=N, pp.P]` or `[p=N]`) and writing:
  - `$CORPUS_DIR/extractions/<group>/cold-room/<work_id>/chapters/uNN-<unit>.json`
  - `$CORPUS_DIR/extractions/<group>/cold-room/<work_id>/chapters/uNN-<unit>.md`
- Treat authorial *Dramatis Personae*, *Proper Names*, and *Glossaries* as distinct units tagged `source: "dp_glossary"` alongside narrative units (`source: "narrative_unit"`) so Stage 2 catches DP omissions, misdirections, and retrospective spoilers automatically.
- **Per-book automated validation gate (before opening the next book):**
  Run `python3 "$CORPUS_DIR/tools/validate_cold_room.py" --strict-enums --book-dir ... --chapters-dir ...` asserting 100% of `paragraphs.jsonl` units present, valid JSON, zero missing required keys, strict enums (`presence`, `visited_or_mentioned`, epistemic tiers), and every `p` / `page` verified within unit bounds.

### Stage 1.5 & Stage 2 — Hierarchical Multi-Book Alias Resolution & Cross-Reference Index
- Follow [`templates/02-cross-chapter-index.md`](templates/02-cross-chapter-index.md). Scale indexing strictly to series length:
  - **Single Book / Duology (`<= 2` books):** Flat `aliases.json` + unified `cross-index.{json,md}`.
  - **Trilogy / Short Series (`3`–`5` books, e.g. *Coldfire*):** **2-Tier Rollup** — per-book `book-aliases.json` + `book-cross-index.{json,md}` checkpoint after each book, merged into a unified `series-aliases.json` + `master-cross-index.{json,md}`.
  - **Multi-Arc Cycle (`6`–`15` books, e.g. *The Solar Cycle*):** **3-Tier Rollup** — per-book checkpoint -> per-sub-series arc index -> full-series master cross-index backed by a typed **Canonical Entity Registry** (`entities.json`) separating surface aliases from multi-form masks, possessions, memory transfers, reincarnations, and contested counterparts.
  - **Mega-Series (`15+` books / `> 2M` words, e.g. *Malazan*):** **4-Tier Sharded Rollup** — per-book checkpoint -> per-sub-series rollup -> domain-sharded master registry (`entities/{characters,places,formations_factions,power_systems,artifacts,chronology}.json`) -> series master cross-reference, explicitly preserving intra-series calendar contradictions as documented textual seams rather than invented dates.
- **Epistemic boundary law:** Only fold genuine spelling/short-name variants of the same entity in `aliases.json`. Never collapse distinct people sharing a disguise, soul-composites, possessed hosts, or contested counterparts into one alias.
- Every entry in every cross-index carries exact `(volume, unit, p, page)` provenance.

### Stage 2.5 — Canonical Non-Visual Source Emission (`sources/<group>/`)
- Follow [`docs/sources.md`](../../../docs/sources.md) and [`templates/02-cross-chapter-index.md`](templates/02-cross-chapter-index.md).
- Compile the private Stage 2 Cross-Index into the seven canonical, leakage-free, completely non-visual public JSON files under `sources/<group>/`:
  - `manifest.json` (`version: 1`, `provenance: "cold-room-primary"`, volumes, sheet roster, revision log)
  - `citations.json` (`sources` map of symbolic `cite_id -> Track B citation string`, `unit_coverage` proving `>= 95%` / target `100%` primary units)
  - `entities.json` (houses, entities with `physical_and_visual_motifs` & `dp_vs_narrative`, unions, relationships, optional tours)
  - `geography.json` (theaters with `elevation_layers` / `lighting_and_atmosphere` / `architectural_and_natural_motifs`, places with optional Earth-only `real_geo: { lat, lon }` & `material_and_architectural_description`, topological `connections`, `regions_of_interest`)
  - `itineraries.json` (per-volume ordered solo routes & scene-level visits with cross-links)
  - `chronology.json` (triple-axis events `reading_order`/`story_order`/`calendar_date`, `calendar_seams`, eras, tracks, spans, `frame_interruptions`, links, tours)
  - `structures.json` (custody chains, epistemic threads, hypotheses, `systems_and_motifs` with emblem prose, clickable items, links, presets, tours)
- **Hard Stage 2.5 Gate:** Zero forbidden visual keys (`at`, `box`, `x`, `y`, `via`, `coast`, `color`, `tint`, `minZoom`, `shape`, `d`, inline SVG paths, etc.), zero private paths/hashes, and `< 12` consecutive verbatim words from any copyrighted primary text.

### Stage 3 — Cold-Room Artifact Blueprint, Per-Sheet Source Specs & Chapter-Coverage Contract
- Follow [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md).
- Working **blind to legacy Mythograph sheets**, design the exact suite of sheets for this work:
  - What is the book's **structural engine** (what a reader cannot see without a visual map/tree/timeline/board)?
  - Which exact sheets earn their keep, and what **distinct question** does each sheet answer (zero redundant duplication across sibling sheets)?
  - **Chapter Coverage Table:** Map every single unit `u01..uNN` to the specific places, visits, nodes, events, links, and board marks that represent it.
  - **Cast & Custody Roster:** Separate real named figures (with chapter spans) from disguises/roles (handled via `forms` / `capsules` / explicit disguise nodes, never drowning real cast in abstract meta-boxes).
- Write `$CORPUS_DIR/extractions/<group>/cold-room/blueprint.md` AND emit one completely non-visual per-sheet view spec at `sources/<group>/sheets/<sheet-id>.json` (selecting semantic IDs/filters via `scope` — zero visual fields).

### Stage 4 — Orthogonal Pure Visual Rendering & Visual QA
- Build clean, modular, deterministic **pure visual renderers** (`tools/generators/<group>.js` + `tools/generators/<group>/*.js`) that read **100% of literary facts exclusively from `sources/<group>/`** through `tools/kit/source.js` (`loadSourceGroup`, `loadSheetSource`, `buildSourceIndex`) — holding ONLY visual layout, geometry, SVG strokes/shapes, palettes, and zoom rules. Natural Earth coastline geometry is permitted ONLY as raw geographic cartography input; never hardcode literary facts in a renderer and never read legacy `data/<sheet>/` outputs or pre-crawl `research/companions-v3/` dossiers. Respect AGENTS.md scope discipline: author at most **one** spatial `land` or `elevation` plate per dedicated worker, and enforce **zoom first, split last** (never re-create redundant regional continent duplicates).
- If visual craft inspection discovers any missing literary fact (material texture, emblem detail, room adjacency, companion stop), execute the **Source-Revisit Feedback Loop**: enrich `sources/<group>/` from primary text, log the gap class in [`EXTRACTION-GAPS.md`](EXTRACTION-GAPS.md), and promote recurring gap classes into `templates/01-chapter-evaluation.md` and `docs/sources.md`.
- Enforce Track B primary edition citations (`Author, Title (Publisher, Year), Ch. X, “Title”`) for every plot fact; restrict secondary scholarship strictly to explicitly tagged `disputed` critical hypotheses.
- Enforce Mythograph craft standards from Day 1 (no post-hoc remediation debt):
  - Plain, concrete, present-tense English (`< 45` words per item/visit/event note, `<= 7` words per caption/title, curly quotes, zero meta-jargon such as `"ledger"` / `"dossier"` / `"epistemic"`, zero exclamation marks).
  - Real `STAGE` file (`live`) in every new/rebuilt sheet directory (`data/<sheet>/STAGE`), plus per-sheet staging checks asserting **zero `must` AND zero `look` findings** in `tools/review.js --all` and `status: "pass"` in `tools/depth.js` before Stage 5 integration.
  - Zero duplicate or boilerplate visit notes (`0%` duplication on timelines and boards), zero unvisited settlement pins on maps, zero mechanical polygon filler.
  - **Form-native benchmark craft:**
    - *Land / Elevation:* Continuous unbroken protagonist route (`routes[0]`, `major: true`) per volume + solo routes for diverging companions; illuminated-folio cutaway craft (`horizon: 958`, `0` flat `strata` bars, dark-ground chiaroscuro, cohesive 5–6-family palettes, `smooth()`/`ribbon()` sculpted forms — see `docs/briefs/forms.md#cutaway`).
    - *Genealogy:* Full-width horizontal or realm-native bands (zero severed `2×2` box grids), **`0` hidden primary edges at zoom 1** (target `100%` edges visible at zoom 1 with `0` crossings, `0` card piercings, `0` orphans, `0` perimeter detours), stepped `solid` focal anchors (`size: 13–15`), `2` engraved masthead `vignettes` with `ink`-safe tokens, and `1–2` open-pocket `annotations`.
    - *Board (`diagram:board`):* Open-parchment folio (`0` nested rectangular `band` enclosures), bespoke sculpted `shape` silhouettes (pure uppercase `M/L/H/V/Q/C/Z`; avoid `shape: "round"` + `line: "dashed"` corner artifacts), interactive hypothesis/lens toggles, and **3–5 curated step-through tours** (`books[].routes`, never `routes: []`).
    - *Timeline:* Balanced piecewise segment weights eliminating mid-book label crowding, `routes[0]` full chronological tour + solo character lifelines, open return loops left open (`closedLoop: false`).
- Run **multi-round real PNG visual QA** via `tools/world.py` (`ChromiumCDP`) across **Parchment, Obsidian (`relief`), and Ink** styles, 4× 2× quadrant crops, plus live desktop (`1440×900`, resting + hypothesis/preset toggle) and mobile (`390×844`) interactive reader views, inspecting every PNG **side by side against the top model plate of its form** (`beowulf`/`yggdrasil`/`xibalba`, `treasure-island`/`solar-blue-green`, `dune-genealogy`/`sorcerers-house-genealogy`/`pirate-freedom-genealogy`, `sorcerers-house-letters`/`wizard-knight-oaths`/`pirate-freedom-board`) before proceeding to Stage 5. Follow the Engine & Visual Micro-Checklist in [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md).

### Stage 5 — Post-Draft Reconciliation, Leakage Gate & Quality Evaluation
1. **Legacy Diff & Regression Check:** Compare the finished cold-room sheets against prior `HEAD` artifacts:
   - Compute exact **Structural Rewrite Ratio** (places added/revised, routes/visits added/revised, genealogy nodes/edges rebuilt, timeline events/links rebuilt, new analytical sheets added, % lines changed).
   - Check `data/collection.json` aliases, `data/comparisons.json`, `data/tours.json`, `data/taxonomy.json`, `data/works/<subject>.json`, `data/plates/<subject>.json`, `docs/briefs/<subject>.md`, `docs/readings/<subject>.md` for broken hash links or stale summaries; update them cleanly.
   - Reconcile `tests/` pins: preserve genuine canon/epistemic invariants (e.g., never merging separate disguised people, never closing an open ending, never fabricating unverified itineraries, preserving Wave 14/21 comparison witnesses and `verification-v6/v7` filenames) and cleanly update obsolete pre-crawl count/index pins with clear factual comments. Note: adding a brand-new `book-NN.json` file to a sheet that previously had `books: []` (such as adding curated board tours) increments local-book counters in `tests/evidence.test.js`, `tests/guide.test.js`, and `tests/inventory.test.js` by `+1`.
2. **Leakage Gate (Mandatory for copyrighted works):**
   Run `python3 "$CORPUS_DIR/tools/check_leakage.py"` against all modified public files in this repository (including `research/plans/cold-room/` docs) to confirm **0 verbatim spans >= 12 words**, **0 private repo names/URLs or local paths**, and **`indexed > 0 n-grams`** (the script fails loudly if 0 corpus texts or 0 targets are scanned).
3. **Full Mythograph Verification Gate:**
   - Set `"status": "separated"` in `sources/registry.json` and run `node tools/check-sources.js --group <group>` (0 visual leaks, 100% rendered traceability, pure-renderer `kit/source` check)
   - `node tools/check.js --spec data/<sheet>/map.json` (for every sheet in group)
   - `node tools/review.js --spec data/<sheet>/map.json --json` (`0 must`, `0 severe look`)
   - `node tools/cite-check.js --group <group>` (`0 errors, 0 warnings`)
   - `node tools/depth.js --write research/depth-audit.json && node tools/depth.js --check` (every sheet in group `status: "pass"`)
   - `node tools/lint-canon.js` (`0 errors`)
   - `node tools/guide.js` and `node tools/briefs.js`
   - `node --test tests/<group>.test.js` plus `tests/sources.test.js` and impacted corpus suites (`platform`, `canon-oracles`, `review`, `unlinked-sources`, `briefs`, `works`, `inventory`, `guide`, `stage-discovery`, etc.)
   - Generator byte-idempotence check (`node tools/generators/<group>.js` twice -> zero diff).
4. **Cold-Room Quality Evaluation Scorecard & Revisit-Log Audit:**
   - Complete [`templates/04-quality-evaluation.md`](templates/04-quality-evaluation.md) candidly in `$CORPUS_DIR/extractions/<group>/cold-room/evaluation.md` (and summarize publicly in `research/plans/cold-room/evaluations/<group>.md` without leaking verbatim text or private paths), auditing every revisit logged in [`EXTRACTION-GAPS.md`](EXTRACTION-GAPS.md).
   - Record concrete refinements to feed back into `PROTOCOL.md`, `docs/sources.md`, and `templates/*` before scaling to the next book!

---

## Companion Templates

| Stage | Template / Spec | Purpose |
| --- | --- | --- |
| Stage 1 | [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md) | Atomic per-chapter extraction schema, over-extraction rules, and reading checklist |
| Stage 2 | [`templates/02-cross-chapter-index.md`](templates/02-cross-chapter-index.md) | Multi-axis sequencing, five cross-chapter matrices, and Stage 2.5 `sources/<group>/` emission |
| Stage 2.5 | [`docs/sources.md`](../../../docs/sources.md) | Canonical non-visual JSON schemas, forbidden visual keys, `kit/source.js`, and revisit loop |
| Stage 3 | [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md) | Clean-slate sheet selection, per-sheet `sheets/<sheet-id>.json`, pure-renderer Stage 4 contract, and 100% coverage |
| Stage 4–5 | [`EXTRACTION-GAPS.md`](EXTRACTION-GAPS.md) | Append-only source-revisit gap log for upstream protocol promotion |
| Stage 5 | [`templates/04-quality-evaluation.md`](templates/04-quality-evaluation.md) | Post-draft rewrite audit, source-separation & revisit audit, anchoring check, and rubric scorecard |
