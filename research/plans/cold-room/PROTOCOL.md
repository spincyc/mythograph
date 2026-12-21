# Mythograph Full-Text Cold-Room Artifact Creation Protocol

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

## Six Non-Negotiable Laws

1. **Zero-Anchoring Cold-Room Isolation (Stages 0–4):**
   Agents executing Stages 0–4 MUST NOT read existing `data/<sheet>/*.json`, legacy `tools/generators/<group>.js`, `docs/briefs/*`, `docs/readings/*`, or pre-crawl `research/companions-v3/` dossiers. Input is strictly the complete primary text in `$CORPUS_DIR/books/<group>/<work_id>/` plus Mythograph's rendering engine/schema docs (`docs/maps.md`, `docs/kit.md`, `atlas/render/*.js`).
2. **Atomic One-Unit-Per-File Chapter Evaluation (Stage 1):**
   Never collapse multiple chapters into one reading window. Every structural unit (`Preface`, `Ch. 1`..`Ch. N`, `Epilogue`, `Appendix`, `Glossary`) produces its own standalone structured JSON + Markdown evaluation file with exact `(unit, p, page)` locators.
3. **Triple Sequencing & Cross-Chapter Indexing (Stage 2):**
   Before designing any visual sheet, synthesize all atomic chapter evaluations into a unified **Cross-Chapter Index** linking every unit across five matrices: (a) Reading × Story × Calendar triple sequence, (b) Character & Guise lifecycle, (c) Vessel / Object / Document / Money custody, (d) Spatial voyages & unexplained breaks, and (e) Epistemic / contradiction / mystery payoffs.
4. **Clean-Slate Artifact Architecture & 100% Chapter Coverage (Stage 3):**
   Select the sheet suite (Map / Cutaway / Genealogy / Timeline / Board / Analytical Diagram) strictly from the book's structural engine as revealed by Stage 2. Every narrative unit MUST map to at least one concrete, clickable, source-cited element across the suite (**target: 100% unit coverage; hard floor: >= 95%**).
5. **Ground-Up Deterministic Authoring & Real-Pixel Visual QA (Stage 4):**
   Generators MUST emit every sheet cleanly from cold-room structured tables — **zero `readJSON` calls against existing `data/<sheet>/` outputs or pre-crawl web-summary dossiers**. Every rendered sheet MUST undergo multi-round real PNG visual inspection (full plate + 4 quadrant crops + desktop/mobile interactive reader).
6. **Post-Draft Reconciliation, Anti-Leakage & Scorecard Audit (Stage 5):**
   ONLY after Stage 4 sheets compile and pass visual inspection may the author inspect legacy artifacts and tests to: (a) verify zero true regressions or broken URL hashes/aliases, (b) preserve legitimate canon invariants while updating obsolete pre-crawl count/index pins, (c) pass the anti-leakage gate (`$CORPUS_DIR/tools/check_leakage.py`) with **0 verbatim spans >= 12 words**, (d) pass all Mythograph quality gates (`depth.js`, `cite-check.js`, `review.js`, `lint-canon.js`, `check.js`, `node --test`), and (e) complete the candid **Cold-Room Quality Evaluation Scorecard**.

---

## End-to-End 6-Stage Pipeline

### Stage 0 — Book Intake & Unit Manifest (Private Corpus)
- Confirm exact edition metadata in `$CORPUS_DIR/books/<group>/<work_id>/meta.json` and `paragraphs.jsonl`.
- Verify every unit (`u01`..`uNN`) has exact `paragraph_start`, `paragraph_end`, `page_start`, `page_end`, and word count.
- Create the book's bespoke execution plan (`research/plans/cold-room/books/<group>.md`) declaring unit partitioning for parallel cold-room chapter evaluators (<= 6 units per sub-agent, strictly read-isolated from `spincyc/mythograph/data/`).

### Stage 1 — Meticulous Chapter-by-Chapter Evaluation (Parallel Sub-Agents)
- Follow [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md).
- Each evaluator reads **every paragraph** of each assigned unit in sequence (printing `[p=N, pp.P]` from `paragraphs.jsonl`) and writes:
  - `$CORPUS_DIR/extractions/<group>/cold-room/chapters/uNN-<unit>.json`
  - `$CORPUS_DIR/extractions/<group>/cold-room/chapters/uNN-<unit>.md`
- Automated validation gate before Stage 2:
  - 100% of units present, valid JSON, zero missing required keys, every `p` and `page` verified within the unit's true bounds in `paragraphs.jsonl`.

### Stage 1.5 — Canonical Entity Alias Map (`aliases.json`)
- Run `$CORPUS_DIR/tools/build_cross_index.py` once over `chapters/` to inspect its auto-generated `alias_candidates` report.
- Author a lightweight `$CORPUS_DIR/extractions/<group>/cold-room/aliases.json` (`places`, `characters`, `objects_vessels`) reconciling parallel Stage 1 spelling/surface variants into one canonical key per entity (never merging distinct people who share a disguise, or unverified counterparts).
- Re-run `build_cross_index.py` (which auto-detects `aliases.json`) so canonical folding happens deterministically before Stage 2 synthesis.

### Stage 2 — Master Sequencing & Cross-Chapter Index
- Follow [`templates/02-cross-chapter-index.md`](templates/02-cross-chapter-index.md).
- Run deterministic aggregation + analytical synthesis across all `uNN-*.json` files to produce:
  - `$CORPUS_DIR/extractions/<group>/cold-room/cross-index.json`
  - `$CORPUS_DIR/extractions/<group>/cold-room/cross-index.md`
- Explicitly reconcile spelling variants, character aliases/guises, vessel renamings, timeline brackets, unresolved mysteries, and chapter-to-chapter callback chains (`Ch. A -> Ch. B -> Ch. C`).
- Every entry in `cross-index.json` carries exact `unit`, `p`, and `page` provenance.

### Stage 3 — Cold-Room Artifact Blueprint & Chapter-Coverage Contract
- Follow [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md).
- Working **blind to legacy Mythograph sheets**, design the exact suite of sheets for this work:
  - What is the book's **structural engine** (what a reader cannot see without a visual map/tree/timeline/board)?
  - Which exact sheets earn their keep, and what **distinct question** does each sheet answer (zero redundant duplication across sibling sheets)?
  - **Chapter Coverage Table:** Map every single unit `u01..uNN` to the specific places, visits, nodes, events, links, and board marks that represent it.
  - **Cast & Custody Roster:** Separate real named figures (with chapter spans) from disguises/roles (handled via `forms` / `capsules` / explicit disguise nodes, never drowning real cast in abstract meta-boxes).
- Write `$CORPUS_DIR/extractions/<group>/cold-room/blueprint.md`.

### Stage 4 — Ground-Up Deterministic Authoring & Visual QA
- Build a clean, self-contained generator `tools/generators/<group>.js` that derives **100% of its sheet JSON** from clean-room data (with Natural Earth coastline geometry permitted ONLY as raw geographic cartography input — never reading legacy places, passages, routes, events, or genealogy nodes/edges from prior `data/<sheet>/` files or `research/companions-v3/`).
- Enforce Track B primary edition citations (`Author, Title (Publisher, Year), Ch. X, “Title”`) for every plot fact; restrict secondary scholarship strictly to explicitly tagged `disputed` critical hypotheses.
- Enforce Mythograph craft standards:
  - Plain, concrete, present-tense English (`< 45` words per item/visit/event note, curly quotes, zero meta-jargon, zero exclamation marks).
  - Real `STAGE` file (`live`) in every new/rebuilt sheet directory (`data/<sheet>/STAGE`).
  - Zero duplicate visit notes (`0%` duplication on timelines), zero card piercings or edge crossings at 1x on genealogies, zero unvisited settlement pins on maps, zero mechanical polygon filler.
- Run **multi-round real PNG visual QA** (headless Chromium rendering full plates + 4 quadrant crops + desktop `1360x900` and mobile `390x844` interactive reader views; use `tools/world.py` `ChromiumCDP` rather than `--virtual-time-budget` for Canvas2D land maps so async plate draws settle) and inspect every PNG directly before proceeding to Stage 5. Follow the Engine & Visual Micro-Checklist in [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md).

### Stage 5 — Post-Draft Reconciliation, Leakage Gate & Quality Evaluation
1. **Legacy Diff & Regression Check:** Compare the finished cold-room sheets against prior `HEAD` artifacts:
   - Compute exact **Structural Rewrite Ratio** (places added/revised, routes/visits added/revised, genealogy nodes/edges rebuilt, timeline events/links rebuilt, new analytical sheets added, % lines changed).
   - Check `data/collection.json` aliases, `data/comparisons.json`, `data/tours.json`, `data/taxonomy.json`, `data/works/<subject>.json`, `data/plates/<subject>.json`, `docs/briefs/<subject>.md`, `docs/readings/<subject>.md` for broken hash links or stale summaries; update them cleanly.
   - Reconcile `tests/` pins: preserve genuine canon/epistemic invariants (e.g., never merging separate disguised people, never closing an open ending, never fabricating unverified itineraries) and cleanly update obsolete pre-crawl count/index pins with clear factual comments.
2. **Leakage Gate (Mandatory for copyrighted works):**
   Run `python3 "$CORPUS_DIR/tools/check_leakage.py"` against all modified public files in this repository (including `research/plans/cold-room/` docs) to confirm **0 verbatim spans >= 12 words**, **0 private repo names/URLs or local paths**, and **`indexed > 0 n-grams`** (the script fails loudly if 0 corpus texts or 0 targets are scanned).
3. **Full Mythograph Verification Gate:**
   - `node tools/check.js --spec data/<sheet>/map.json` (for every sheet in group)
   - `node tools/review.js --spec data/<sheet>/map.json --json` (`0 must`, `0 severe look`)
   - `node tools/cite-check.js --group <group>` (`0 errors, 0 warnings`)
   - `node tools/depth.js --write research/depth-audit.json && node tools/depth.js --check` (every sheet in group `status: "pass"`)
   - `node tools/lint-canon.js` (`0 errors`)
   - `node tools/guide.js` and `node tools/briefs.js`
   - `node --test tests/<group>.test.js` plus impacted corpus suites (`platform`, `canon-oracles`, `review`, `unlinked-sources`, `briefs`, `works`, `inventory`, `guide`, `stage-discovery`, etc.)
   - Generator byte-idempotence check (`node tools/generators/<group>.js` twice -> zero diff).
4. **Cold-Room Quality Evaluation Scorecard:**
   - Complete [`templates/04-quality-evaluation.md`](templates/04-quality-evaluation.md) candidly in `$CORPUS_DIR/extractions/<group>/cold-room/evaluation.md` (and summarize publicly in `research/plans/cold-room/evaluations/<group>.md` without leaking verbatim text or private paths).
   - Record concrete refinements to feed back into `PROTOCOL.md` and `templates/*` before scaling to the next book!

---

## Companion Templates

| Stage | Template | Purpose |
| --- | --- | --- |
| Stage 1 | [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md) | Atomic per-chapter extraction schema and reading checklist |
| Stage 2 | [`templates/02-cross-chapter-index.md`](templates/02-cross-chapter-index.md) | Multi-axis sequencing and five cross-chapter matrices |
| Stage 3 | [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md) | Clean-slate sheet selection and 100% chapter-coverage contract |
| Stage 5 | [`templates/04-quality-evaluation.md`](templates/04-quality-evaluation.md) | Post-draft rewrite audit, anchoring check, and rubric scorecard |
