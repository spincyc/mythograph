# Mythograph Unified Iterative Corpus-to-Visual Algorithm (v2.1)

Canonical, agent-agnostic end-to-end algorithm for transforming any complete primary text — from a single novel to a 30-volume mega-series — into verified, research-enriched, benchmark-grade Mythograph visual artifacts.

This algorithm unifies Mythograph's empirical discoveries across five cold-room series rebuilds (*Pirate Freedom*, *The Sorcerer's House*, *The Wizard Knight*, *The Coldfire Trilogy & Prequels*, *The Solar Cycle*), the **v2.0 -> v2.1 3-Novel English Public-Domain Empirical Validation Run** (*The War of the Worlds*, *Wuthering Heights*, *Dracula* — `91` units, `336,810` words, `9/9` sheets passing context-isolated Cold Visual Review at `4/5`, `95.7%–99.1%` rewrite ratios; see [`trials/public-domain-3-novel-run.md`](../research/plans/cold-room/trials/public-domain-3-novel-run.md)), the P0–P2 visual craft and route-continuity remediations, the Non-Visual Source Separation architecture ([`docs/sources.md`](sources.md)), and the Tier 3 *Malazan* scaling plan — and extends them with four formal mechanisms:

1. **Universal Complete-Text Corpus Ingestion** (EPUB, PDF, plain-text public-domain editions, and parallel original-language texts).
2. **Post-Distillation Deep & Broad Research Join** (joining frozen primary-text artifacts with original-language editions, variant editions, authorial paratexts, historical gazetteers/maps/timetables, architectural references, and scholarly consensus/disputes under strict provenance separation).
3. **Recursive Visual Fitness Sequence** (formally determining the exact number, form, and scope of visuals — producing both **intimate per-volume artifacts** and **series-spanning macro artifacts** for multi-volume works, with an explicit Rejections Ledger).
4. **Context-Isolated Cold Visual Review & Multi-Path Iterative Feedback Loops** (a fresh Vision Critic agent comparing rendered PNGs side-by-side against form benchmarks, routing defects back to rendering, specification, or source enrichment).

---

## 1. End-to-End Iterative Architecture

```mermaid
flowchart TD
    S0["Stage 0 · Intake & Corpus Ingestion\n(Tier 0 Script + Tier 1 Audit)"]
    S1["Stage 1 · Word-by-Word Atomic Chapter Iteration\n(Tier 1/2 Parallel Lanes + Tier 0 Validator)"]
    S2["Stage 2 · Alias Resolution & Hierarchical Cross-Index\n(Tier 0 + Tier 2/3 Synthesis)"]
    S3["Stage 3 · Normalized Primary-Text Distilled Artifacts\n(Frozen Pre-Web Baseline + Hash Receipts)"]
    S4["Stage 4 · Deep & Broad Internet & Multi-Source Research Join\n(Tier 2 Gathering + Tier 3 Adjudication)"]
    S5["Stage 5 · Enriched Non-Visual Source Layer\n(sources/<group>/ + Stage 5 Preflight)"]
    S6["Stage 6 · Recursive Visual Fitness Sequence\n(Tier 3: Volume-Intimate V_k -> Series-Spanning S)"]
    S7["Stage 7 · Sheet View Specs & Visual Art Direction\n(sources/<group>/sheets/ + spec/*.md)"]
    S8["Stage 8 · Orthogonal Pure Visual Creation & Rendering\n(Tier 2 Code + Tier 0 Mechanical & CDP PNGs)"]
    S9["Stage 9 · Context-Isolated Cold Visual Review\n(Tier 3V Independent Vision Critic vs. Benchmarks)"]
    S10["Stage 10 · Reconciliation, Corpus Gates & Algorithm Feedback\n(Tier 0 Gates + Tier 2/3 Reconciliation)"]

    S0 --> S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9
    S9 -- "ACCEPT (all visuals)" --> S10
    S9 -- "ITERATE_RENDER (craft/layout)" --> S8
    S9 -- "REVISE_SPEC (composition/form)" --> S7
    S9 -- "ENRICH_SOURCE (+ EXTRACTION-GAPS.md)" --> S4
    S10 -- "Empirical lessons & gap promotions" --> S0
```

### Mandatory Stage Review Gate (Every Stage, 0–10)

Every stage closes with a compact, persisted **3-Part Stage Review Journal** entry (saved in `$CORPUS_DIR/extractions/<group>/reviews/stage-NN.md` and summarized in the run log):

| Review Dimension | Required Contents |
| --- | --- |
| **1. What We Found** | Concrete quantitative metrics, verified primary/research discoveries, anomalies, and exact evidence locators. |
| **2. What We Corrected** | Exact defects caught and fixed in-stage (heading splits, enum/bound errors, cliffhanger misreads, translation/historical contradictions, fitness rejections, visual/UX defects). |
| **3. What We Still Need to Discover** | Open textual seams, unverified historical/geographical points, unresolved scholarly disputes, or downstream design risks handed forward to later stages. |

---

## 1.5. Germane-Scope Context Isolation Law (`O(1)` Corpus Scaling)

As the corpus grows from hundreds to thousands of works, agent context ingested during any stage MUST scale strictly as **`O(size of the active lane/work)` — strictly `O(1)` with respect to total corpus size**. No agent may ever ingest parallel unrelated works into its context window.

1. **Banned Full-Corpus Reads (Use `Tier 0` Slicers Instead):** Never read full corpus-wide index/manifest files directly into LLM context — specifically forbid raw reads of `$CORPUS_DIR/catalog/manifest.json`, `$CORPUS_DIR/catalog/source-files.json`, `$CORPUS_DIR/catalog/texts.md`, `research/INDEX.json`, `research/depth-audit.json`, `docs/works.md`, `docs/chronology.md`, or unfiltered directory listings of `books/`, `data/`, or `sources/`. Always query ONLY the active `<group>` / `<work_id>` via a deterministic `Tier 0` slicer (e.g., `python3 "$CORPUS_DIR/tools/slice_context.py" --group <group>`).
2. **Strict Per-Stage Read Allowlist:** Every agent lane receives ONLY the files strictly germane to its bounded job:
   - **Stage 0 (Ingest):** Target work's sliced manifest JSON + raw files under `$CORPUS_DIR/books/<group>/<work_id>/` ONLY.
   - **Stage 1 (Atomic Extraction Lane):** ONLY that lane's pre-dumped `<= 22,000`-word chunks under `.scratch/<lane>/` + the compact Template 01 schema embedded in the brief. Zero other lanes, zero other volumes, zero public repo files.
   - **Stage 2 (Cross-Index):** For Book `k` rollup -> ONLY Book `k`'s `chapters/u*.json`. For `S1`–`S3` Arc/Series rollups -> ONLY compact per-book / per-arc rollup JSONs (never raw chapters of all volumes at once). Zero sibling `<other-group>` trees.
   - **Stage 3 (Distilled Primary):** ONLY `<group>`'s Stage 2 rollup + `hash_locator.py` (`Tier 0`) against `<group>`'s `paragraphs.jsonl`.
   - **Stage 4 (Research Join):** ONLY `<group>`'s compact `distilled/primary-summary.json` + `<group>`'s own parallel original-language file(s) (`fr.txt`, `es.txt`, etc.) + targeted web queries strictly naming `<group>`.
   - **Stage 5–7 (Enriched Sources, Fitness, Specs):** ONLY `sources/<group>/`, `<group>`'s `distilled/` & `research/`, and canonical schema/form docs (`docs/sources.md`, `docs/briefs/forms.md`). Zero reads of sibling `sources/<other>/` or `data/<other>/`.
   - **Stage 8 (Visual Creation Lane):** ONLY `sources/<group>/` (the sheet's `sheets/<sheet-id>.json` and its referenced semantic slice), `<group>`'s `specs/<sheet-id>.spec.md`, and `docs/kit.md` / `docs/maps.md`. Run all inner-loop checks scoped strictly to the target (`--id <sheet>`, `--group <group>`, `check_leakage.py --groups <group>`).
   - **Stage 9 (Cold Visual Critic):** ONLY the target sheet's PNG pack + ONLY the 1–2 form-matched benchmark PNGs + ONLY `sheets/<sheet-id>.json` metadata (`reader_question`, `scope_tier`). Zero generator code, zero other groups.
   - **Stage 10 (Reconciliation):** Targeted lookup strictly for `<group>`'s IDs and its single owning subject file (`data/works/<subject>.json`, `docs/briefs/<subject>.md`). Corpus-wide pass/fail gates (`make check`, full-corpus `check_leakage.py`) run strictly as `Tier 0` subprocesses returning compact summary + failure lines only.
3. **Sub-Agent Brief Hygiene:** Every delegated sub-agent launches with **no inherited conversation history** (self-contained brief only), an exclusive `.scratch/<lane>/` directory, and an explicit list of permitted input paths. Sibling lanes never touch or list each other's files.

---

## 2. Agent-Agnostic Execution & Model/Effort Routing Matrix

Any agent harness (CLI, IDE, workflow orchestrator, or single-model session switching effort levels) can execute this algorithm by following two rules:
1. **File-Based Handoffs:** Every stage reads and writes deterministic JSON/Markdown artifacts on disk — never rely on ephemeral chat memory across stages or sub-agents.
2. **Match Capability Tier to Judgment Risk (Never to Length):** Spend zero LLM tokens where deterministic scripts work (`Tier 0`); reserve frontier reasoning (`Tier 3` / `Tier 3V`) for decisions that fail quietly without tripping automated tests.

### Capability Tier Definitions & Provider Mapping

| Abstract Tier | Judgment Profile | Example Mappings (Swap Freely by Harness) |
| --- | --- | --- |
| **Tier 0 · Script** | Deterministic parsing, hashing, schema/bounds validation, alias candidate detection, prose/visual-key lint, CDP PNG rendering, leakage scan. | Python 3 / Node 26 CLI tools (`extract_*.py`, `validate_cold_room.py`, `build_cross_index.py`, `check-sources.js`, `review.js`, `depth.js`, `preview.py`, `check_leakage.py`). |
| **Tier 1 · Fast / Low** | Single-answer lookups, straightforward modern linear prose extraction (`<= 12k` w), mechanical register/table syncs. | Gemini Flash / Flash-Lite (Low), Claude Haiku, OpenAI Mini (Low). |
| **Tier 2 · Balanced / Medium** | Standard literary atomic chapter extraction (`<= 22k` w), alias review, multi-query web/gazetteer gathering, Stage 5 source compilation, Stage 8 pure renderer coding & layout iteration (checkable via PNG + `review.js`). | Gemini Pro / Neon (Medium), Claude Sonnet (Medium), OpenAI Standard/Codex (Medium). |
| **Tier 3 · Frontier / High** | Quiet-failure judgment: unreliable-narrator/epistemic synthesis, primary-vs-research conflict adjudication, Stage 6 Visual Fitness Sequence & rejections, Stage 7 visual art-direction & motif invention, Stage 10 canon invariant adjudication. | Gemini Neon/Pro (High/XHigh), Claude Opus (High/Max), OpenAI Frontier Reasoning (High). |
| **Tier 3V · Isolated Vision Critic** | Context-isolated multimodal inspection of rendered PNGs side-by-side against form benchmarks; hostile rubric scoring and score-cap enforcement. **MUST NOT share context or authoring history with the Stage 8 renderer agent.** | Fresh sub-agent on Frontier Vision model (High/XHigh), zero generator code attached. |

### Per-Stage Optimal Routing & Concurrency Contract

| Stage | Primary Executor | Support / Verification | Parallelism & Isolation Contract |
| --- | --- | --- | --- |
| **Stage 0 · Ingestion** | **Tier 0** (scripts) + **Tier 1** (TOC/apparatus audit) | **Tier 0** (`verify_texts.py`, SHA-256) | Serial per book; strict read isolation from public `data/` begins here. |
| **Stage 1 · Atomic Extraction** | **Tier 2** (complex/archaic/unreliable/translated) or **Tier 1** (simple linear chapters `<= 12k` w) | **Tier 0** (`validate_cold_room.py --strict-enums` per book) | Book-by-book rolling waves of `<= $WT_MAX_SUBAGENTS` (default `8`) lanes; every lane `<= 22,000` words AND `<= 6` units; unique per-lane scratch dir; zero legacy reads. |
| **Stage 2 · Cross-Index** | **Tier 0** (`build_cross_index.py` + cliffhanger scan) + **Tier 2** (alias map) + **Tier 3** (epistemic/matrix synthesis) | **Tier 0** (100% unit participation & link integrity check) | Per-book rollup before opening next book; hierarchical `S0..S3` rollups. |
| **Stage 3 · Primary Distilled** | **Tier 2** (normalization) + **Tier 0** (`hash_locator.py --verify`) | **Tier 0** (immutability checksum of `distilled/` snapshot) | Frozen read-only snapshot before any web/secondary search runs. |
| **Stage 4 · Research Join** | **Tier 2** (parallel topic searches & original-language diffing) + **Tier 3** (conflict adjudication & epistemic tagging) | **Tier 0** (URL/domain quality check via `cite-check.js` rules) | Parallel read-only research lanes per topic (Editions, Geography, Material Culture, Scholarship); never overwrites Stage 3 baseline. |
| **Stage 5 · Enriched Sources** | **Tier 2** (domain JSON compiler) | **Tier 0** (`check-sources.js`, `check_leakage.py`, Stage 5 preflight) | Single coordinator or partitioned per-domain JSON writes. |
| **Stage 6 · Fitness Sequence** | **Tier 3** (Volume-Intimate `V_k` + Series-Spanning `S` scoring & rejection ledger) | **Tier 0** (hard-floor metric verification from `sources/<group>/`) | Single holistic Tier 3 pass per scope (`V_k`, then `S`) to prevent duplicate sheets. |
| **Stage 7 · Sheet Specs** | **Tier 3** (art direction & non-visual `sheets/*.json`) | **Tier 0** (`check-sources.js` scope-ID verification + 100% unit-coverage check) | One spec per admitted sheet; zero legacy `data/` reads. |
| **Stage 8 · Visual Creation** | **Tier 2** (pure visual renderers `tools/generators/<group>/*.js`) | **Tier 0** (`check.js`, `review.js --all`, `depth.js`, `preview.py` / `world.py` CDP PNGs) | Parallel per sheet (hard law: **max 1 new spatial `land`/`elevation` map per worker**); zero hardcoded literary facts. |
| **Stage 9 · Cold Visual Review** | **Tier 3V** (fresh context-isolated Vision Critic per sheet or form pair) | **Tier 0** (PNG existence & 3-style/quadrant/mobile completeness) | **Fresh sub-agent per review round**; sees ONLY PNGs, benchmark PNGs, and sheet spec; never sees generator JS. |
| **Stage 10 · Reconciliation** | **Tier 0** (full gates) + **Tier 2/3** (legacy diff & canon-invariant test reconciliation) | **Tier 0** (`check-sources.js --strict`, `check_leakage.py`, `make check`, idempotence) | Coordinator-owned integration, commits, and upstream algorithm/template updates. |

---

## 3. Dual-Scale Architecture: Single Volumes to Mega-Series

A single algorithm scales seamlessly from a 50,000-word standalone novel to a 6,000,000-word 30-book mega-series by coupling **Corpus Rollup Depth** with **Dual-Scope Visual Fitness**:

| Scale Tier | Corpus Size | Stage 2 Rollup Architecture | Stage 6 Visual Allocation Model |
| --- | --- | --- | --- |
| **S0 · Single Volume** | `1` book | Flat 1-Tier (`aliases.json` -> `cross-index.{json,md}`) | **Intimate Single-Work Suite** (`1–4` sheets matched strictly to the novel's structural engine; never padded to 4). |
| **S1 · Short Series / Duology / Trilogy** | `2–5` books (`<= 1M` w) | **2-Tier:** Unit -> Book Checkpoint -> Series Master | **Series-Spanning Macro Sheets** (shared world map, shared multi-book lineage/chronology/system board with per-volume `books/vol-NN.json` layers) **PLUS** **Per-Volume Intimate Sheets** where an individual novel turns on a unique architectural interior, local scale-jump plan, or volume-contained structural board. |
| **S2 · Multi-Arc Cycle** | `6–15` books (`<= 2.5M` w) | **3-Tier:** Unit -> Book -> Sub-Series Arc -> Series Master + Typed `entities.json` Registry | **Per-Volume Intimate Sheets** (select signature locales/structures) + **Per-Arc Theater Sheets** (e.g., distinct worlds/cutaways per sub-series) + **Series-Spanning Macro Sheets** (full cycle lineage, multi-epoch chronology, cycle-wide epistemic/thematic board). |
| **S3 · Mega-Series** | `15+` books (`> 2M` w) | **4-Tier Sharded:** Unit -> Book -> Sub-Series -> Domain-Sharded Registry (`characters`, `places`, `formations`, `power_systems`, `artifacts`, `chronology`) + `dp-vs-narrative-audit.json` | **Per-Volume Intimate Sheets** (signature urban sieges, citadels, novella cutaways, volume boards) + **Sub-Series Arc Suites** + **Series-Spanning Macro Atlas, Dynastic Genealogy, Multi-Era Chronology & Cosmology**. |

### Intimate Per-Volume vs. Series-Spanning Boundary Law
For any series (`S1`–`S3`), a volume `V_k` earns its **own standalone intimate sheet** if and only if it passes at least one of four tests that a zoomed layer on a series-spanning sheet cannot satisfy:
1. **Form Shift (`elevation` cutaway or volume-specific `diagram:board` / `timeline:clock`):** The volume turns on a house, vessel, fortress, siege, epistolary chain, wager, or single-day clock whose geometry cannot live on the series macro map or series chronicle.
2. **Qualitative Spatial Scale-Jump (`>= 10×` urban `survey: true`, or `> 6×` raster/polygon ceiling, or distinct epoch/world):** Street-level city/estate geography or a distinct sub-world that overflows parent-map zoom fidelity (see [`docs/briefs/forms.md`](briefs/forms.md#map)).
3. **Intimate Cast / Clue Density Overflow:** Showing the volume's essential internal relations or scene-level clues on the series macro sheet would push the macro sheet above legibility limits (`> 85` genealogy nodes, `> 60` timeline events, `> 150` board marks, or crowded zoom-1 labels).
4. **Bidirectional Linking Mandate:** Every per-volume intimate sheet MUST share canonical semantic IDs from `sources/<group>/` and deep-link bidirectionally (`#series-sheet?...` <-> `#volume-sheet?...`) with its parent series-spanning sheets.

---

## 4. Detailed 10-Stage Algorithm

### Stage 0 — Complete-Text Intake & Corpus Ingestion
**Goal:** Turn raw source files (EPUB, PDF, plain-text UTF-8, plus any parallel original-language editions) into verified, deterministically addressable corpus directories under `$CORPUS_DIR/books/<group>/<work_id>/`.

1. **Ingest by format (`Tier 0`):**
   - EPUB: `python3 "$CORPUS_DIR/tools/extract_epub.py" ...`
   - PDF: `python3 "$CORPUS_DIR/tools/extract_pdf.py" ...`
   - Cataloged UTF-8 plain text (e.g., public-domain editions): `python3 "$CORPUS_DIR/tools/extract_text.py" --work-id <id> --language en --out ...` (or `--in-place` into `$CORPUS_DIR/books/<group>/<work_id>/` once supported, preserving `en.txt` / original-language `.txt` untouched alongside generated `paragraphs.jsonl`, `chapters/*.md`, `toc.json`, `meta.json`).
2. **Boundary & Apparatus Audit (`Tier 0` + `Tier 1`):**
   - Inspect `toc.json` for **front-matter spillover** (translator biographies/introductions lumped into `u0001` before Ch. 1), **back-matter spillover** (Epilogues, Glossaries, or Endnotes appended inside the final chapter because they lack a matching heading regex), empty units, or mega-chapters (`> 22,000` words).
   - Separate genuine authorial front/back matter (`Preface`, `Dedication`, `Dramatis Personae`, `Epilogue`, `Appendix`, `Glossary`) into cleanly tagged units (`unit_source: "dp_glossary"` vs `"narrative_unit"` vs `"translator_paratext"` — translator introductions/footnotes go to Stage 4 paratext research, never contaminating narrative chapter counts!).
   - Verify exact SHA-256 digests and lock `locator_mode` (`page_and_paragraph` for paginated print editions; `unit_and_paragraph` with `page: null` for unpaginated EPUB/UTF-8 editions — **never fabricate print page numbers**).
   - For series with unavailable volumes, create an explicit **Missing-Text Boundary Ledger** (`missing_primary_text: true`).
3. **Zero-Anchoring Seal Begins:** From Stage 0 through Stage 9, NO agent may read legacy `data/<sheet>/*.json`, legacy generators, `docs/briefs/*`, or `docs/readings/*` for the target group.
4. **Stage 0 Gate:** 100% of available volumes have verified `meta.json`, `toc.json`, `paragraphs.jsonl`, `chapters/*.md`, clean narrative-vs-paratext boundaries, and word-budgeted Stage 1 lane manifests. Emit **Stage 0 Review Journal**.

---

### Stage 1 — Word-by-Word Atomic Chapter Iteration
**Goal:** Read every single paragraph of every single structural unit in chronological order with zero skipped words and emit structured over-extracted unit files (`uNN-<unit>.json` + `uNN-<unit>.md`).

1. **Word-Budgeted Lane Partitioning (`Tier 0`):**
   - Pack units sequentially into parallel lanes capped at **`<= 22,000` words AND `<= 6` units** per lane.
   - Standalone lane for any mega-unit `> 22,000` words; split any unit `> 28,000` words into `<= 16,000`-word scene-break paragraph windows merged deterministically into one `uNN-<unit>.json`.
   - Pre-dump every unit from `paragraphs.jsonl` into `.scratch/<lane>/` text files annotated `[p=N]` or `[p=N, pp.P]` (`<= 34 KB` per chunk) so evaluators never suffer tool truncation or rely on memory.
2. **Parallel Atomic Extraction (`Tier 1/2`, `<= 8` concurrent sub-agents, book-by-book):**
   - Follow [`research/plans/cold-room/templates/01-chapter-evaluation.md`](../research/plans/cold-room/templates/01-chapter-evaluation.md) and pass the canonical `$CORPUS_DIR/tools/stage1_schema.json` path (never abbreviating nested object keys across lanes 2..N). Keep lane briefs strictly **plot-neutral** (never preview upcoming plot points, names, or dates in prompts, as previews act as hallucination bait).
   - Enforce the **Over-Extraction Law:** Capture all 17 core keys PLUS all 3 over-extraction arrays (`spatial_topology`, `material_culture_and_motifs`, `world_systems_and_rules`), including minor named cast, solo companion movements, intra-building/short-leg paths, architectural/vessel/lighting/emblem prose, and explicit narrator-spin (`what_narrator_says` vs `what_text_signals`).
   - Every lane MUST self-check against the single canonical `Tier 0` validator (`python3 "$CORPUS_DIR/tools/validate_cold_room.py" --strict-enums --only-included --units <u1,u2,...>`) before returning — never rely on ad-hoc lane-authored validator scripts that can pass drifted field synonyms. *(Empirically verified on Dracula L02–L09: `8/8` consecutive `Tier 1/2` lanes — `25/25` units, `143,897` words — passed `--strict-enums` with `0` errors on the very first attempt.)*
   - Keep prose original (`< 10` consecutive source words for copyrighted works; concise original summaries even for public-domain works).
3. **Per-Book Automated Gate (`Tier 0`, before opening Book `k+1`):**
   - Run `python3 "$CORPUS_DIR/tools/validate_cold_room.py" --strict-enums --book-dir ... --chapters-dir ...`.
   - Must report `N/N` units (`100%`), `0` schema/enum errors, `0` out-of-bounds `(p, page)` locators, and non-empty over-extraction coverage on narrative chapters.
4. **Stage 1 Gate:** 100% of units across all ingested volumes validated cleanly. Emit **Stage 1 Review Journal**.

---

### Stage 2 — Entity Resolution & Hierarchical Cross-Reference Indexing
**Goal:** Reconcile isolated chapter evaluations into a unified cross-chapter / cross-book relational graph before any research join or visual design.

1. **Stage 1.5 Alias Resolution (`Tier 0` -> `Tier 2`):**
   - Run `python3 "$CORPUS_DIR/tools/build_cross_index.py"` to extract raw counts and `alias_candidates`.
   - Author `aliases.json` (`places`, `characters`, `objects_vessels`) folding ONLY genuine spelling/short-name variants of the same entity.
   - **Epistemic Boundary Law:** Never alias two distinct people swapping disguises, possessed hosts, soul-composites, or contested counterparts — preserve them as distinct entities linked by typed relationships.
2. **Automated Consistency Scans (`Tier 0`):**
   - **Cliffhanger Check:** Flag any character marked `status_change: "killed"` in unit `u_i` who subsequently appears `presence: "present"` in unit `u_j > u_i` (catches lane-boundary cliffhanger misreads, as proven in *Coldfire*).
   - **Unanchored Movement Check:** Flag every movement whose `from` or `to` is missing from `places`, or where a character reappears in Location B without narrated transit from Location A (`continuous_or_break: "unexplained_break"`).
   - **DP-vs-Narrative Audit:** Compare `dp_glossary` entries against `narrative_unit` appearances.
3. **Hierarchical Synthesis (`Tier 3`, scaled `S0..S3`):**
   - Build the five mandatory matrices from [`templates/02-cross-chapter-index.md`](../research/plans/cold-room/templates/02-cross-chapter-index.md):
     1. *Matrix 1:* Triple Sequence (`Reading` × `Story/Personal` × `External Calendar`) + Frame Interruptions + Calendar Seams.
     2. *Matrix 2:* Character, Role, Sequential-Form & Guise Lifecycle Ledger (ranked by chapter span & causal weight).
     3. *Matrix 3:* Vessel, Object, Document & Money Custody Matrix.
     4. *Matrix 4:* Spatial Geography, Ordered Multi-Chapter Solo Itineraries & Unexplained Breaks.
     5. *Matrix 5:* Epistemic, Contradiction & Mystery Cross-Index (planted -> complicated -> paid off / left open).
   - For `S1`–`S3` series, complete Book `k`'s checkpoint rollup before advancing, then synthesize Arc and Series Master rollups backed by a typed **Canonical Entity Registry** (`entities.json` or sharded `entities/*.json`).
4. **Stage 2 Gate:** 100% narrative unit participation in Matrix 1, zero unresolved cliffhanger/extraction contradictions, explicit preservation of authorial calendar seams. Emit **Stage 2 Review Journal**.

---

### Stage 3 — Distilled Normalized Primary-Text Artifacts (Frozen Baseline)
**Goal:** Distill Stage 2 into a clean, normalized, **purely primary-text** artifact set — completely untouched by external internet research — with cryptographic verification receipts.

1. **Emit Distilled Primary Package (`Tier 2` -> `$CORPUS_DIR/extractions/<group>/distilled/`):**
   - `primary-summary.json` / `.md`: Canonical counts, volume inventory, verified cast roster, verified place & itinerary graph, triple chronology, custody chains, epistemic threads, and material-culture excerpts.
   - `passage-hashes.json`: Emit cryptographic `(unit, p_start, p_end, text_sha256)` receipts for every load-bearing literary claim via `python3 "$CORPUS_DIR/tools/hash_locator.py"` and verify `100%` pass via `hash_locator.py --verify` (`Tier 0`).
2. **Freeze Baseline Snapshot (`Tier 0`):** Record SHA-256 checksums of `distilled/` so Stages 4–5 can always prove what came strictly from the primary text vs. what was joined from external research.
3. **Stage 3 Gate:** `hash_locator.py --verify` passes 100%; every claim carries an explicit epistemic tier (`canonical | inferred | disputed | false-belief`). Emit **Stage 3 Review Journal**.

---

### Stage 4 — Deep & Broad Internet & Multi-Source Research Join
**Goal:** Join the frozen Stage 3 Primary Baseline with broad, disciplined external and parallel-edition research to supply real-world coordinates, historical context, translation/variant deltas, architectural craft references, and scholarly chronologies/disputes — **without ever contaminating or silently overwriting the primary text**.

1. **Five Mandatory Research Tracks (`Tier 2` parallel gathering -> `Tier 3` adjudication):**

   | Research Track | What to Gather | Concrete Payoff for Mythograph Artifacts |
   | --- | --- | --- |
   | **R1 · Parallel Original-Language & Variant Editions** | Compare against original-language text in `$CORPUS_DIR` (`fr.txt`, `es.txt`, `ru.txt`, etc.) and documented edition variants (e.g., 1818 vs 1831, serial vs book, deleted chapters, translation omissions). | Catches translator distortions, dropped passages, restored names/dates, and suppressed chapters. |
   | **R2 · Authorial Paratexts & Primary Context** | Author prefaces, letters, notebooks, travel journals, maps, appendices, and contemporary dedications/glossaries. | Grounds authorial intent, composition geography, and historical prototypes without conflating them with in-world canon. |
   | **R3 · Historical Geography, Gazetteers & Period Timetables** | Verified Earth `lat`/`lon`, contemporary period place spellings & boundaries, historical steamer/rail/road networks, period city plans, tide/date-line/calendar conventions. | Enables mathematically accurate `tools/kit/map.js` projections, true period geography, and verification of fictional travel-time math. |
   | **R4 · Material Culture, Architecture & Craft References** | Period vessels, rail carriages, vernacular architecture (*bahay na bato*, Victorian townhomes, O'Neill geometry), costumes, weapons, emblems, and landscape geology. | Elevates Stage 8 cutaways and open-parchment boards from generic geometry to historically & textually grounded copperplate/folio craft. |
   | **R5 · Scholarly Consensus & Critical Disputes** | Established peer-reviewed chronologies, legal/institutional analyses, historical-model identifications, and major unresolved interpretive debates. | Populates interactive board `hypotheses`, `disputed` genealogy/timeline edges, and grounded scholarly annotations. |

2. **Source Quality & Anti-Noise Law (`Tier 0` + `Tier 2`):**
   - Prefer academic libraries, national archives, authoritative encyclopedias, critical editions, historical gazetteers (GeoNames / Ordnance Survey / David Rumsey / Wikisource / Gallica / BNE / Gutenberg), and peer-reviewed scholarship.
   - **Hard Rejections (matching `tools/cite-check.js`):** Never cite machine-generated summary farms (Bookey, SoBrief, SuperSummary, etc.), retail storefronts (Amazon, Goodreads, AbeBooks), publisher blurbs, or uncorroborated personal blogs. Corroborate every non-primary factual claim across at least two independent reputable sources.
3. **Hard Provenance & Non-Overwrite Law (`Tier 3`):**
   - Tag every joined fact in `$CORPUS_DIR/extractions/<group>/research/research-join.json` with an explicit `provenance_layer`:
     - `primary_text` (frozen Stage 3 baseline — always highest authority for in-world narrative facts)
     - `original_language_primary` (corpus original-language text resolving a translation nuance)
     - `variant_edition` (e.g. suppressed chapter or earlier publication)
     - `authorial_paratext` (author letters/prefaces/notebooks)
     - `historical_gazetteer` (verified real-world Earth coordinates, distances, historical dates)
     - `scholarly_consensus` (broadly corroborated external context/chronology)
     - `scholarly_dispute` (contested critical interpretation -> maps strictly to `certainty: "disputed"` or board `hypotheses`)
   - **Never silently overwrite a primary-text fact with historical reality:** If the novel places an Indian railway terminus at a fictional village ("Kholby") or compresses a 10-day voyage into 7 days, draw what the text asserts, record the historical discrepancy explicitly in `note` / `research.json`, and cite both!
4. **Stage 4 Gate:** All 5 research tracks completed, source domains verified clean against `cite-check.js` rules, every joined record provenance-tagged, and primary-vs-research deltas logged explicitly. Emit **Stage 4 Review Journal**.

---

### Stage 5 — Enriched Non-Visual Source Artifacts (`sources/<group>/`)
**Goal:** Merge the Stage 3 Distilled Primary Baseline + Stage 4 Research Join into the canonical, public, leakage-free, **zero-visual** JSON source layer conforming strictly to [`docs/sources.md`](sources.md).

1. **Emit Enriched Domain Files (`Tier 2`):**
   - Required 7 canonical domain files: `manifest.json` (`provenance: "cold-room-primary"` + optional `research_enrichment` summary), `citations.json` (symbolic `cite_id` map covering primary edition + vetted research sources + `unit_coverage` ledger), `entities.json`, `geography.json` (enriched with verified Earth-only `real_geo: { lat, lon, basis }` + material/architectural prose), `itineraries.json` (complete unbroken protagonist route + solo companion routes per volume), `chronology.json` (triple-axis + explicit `calendar_seams` + `frame_interruptions`), and `structures.json` (custody chains, epistemic threads, hypotheses, world-native `systems_and_motifs` emblem prose, clickable items, tours).
   - Optional enriched research dossier: `sources/<group>/research.json` (non-visual structured record of translation/variant deltas, historical geography notes, material-culture references, and scholarly disputes referenced by symbolic `cite_id` — automatically scanned by `check-sources.js` for zero visual keys and zero leakage!).
2. **Mandatory Stage 5 Preflight Validator (`Tier 0`, incorporating `GAP-007` lessons):**
   Before running Stage 6 Fitness or writing a single renderer line, verify:
   - **Zero visual keys / SVG / hex colors / private leaks** via `tools/kit/source.js` (`findVisualViolations`).
   - **100% unique IDs** across all theaters/volumes (no cross-theater connection or place ID collisions).
   - **Route hygiene:** Every protagonist route is continuous and unbroken per volume; every companion route has `>= 2` stops (unless intentionally documented as stationary anchor); zero templated/boilerplate visit notes (`< 45` words original prose).
   - **Editorial prose hygiene:** Visible titles/captions `<= 7` words; interactive hypothesis pill labels `<= 3` words; zero `review.js` meta-jargon (`ledger`, `dossier`, `epistemic`, `audit`, `nexus`, `tapestry`, `apparatus`, `provenance`); sentence-case headings free of lowercase proper-noun collisions (`"the"`/`"of"`/`"and"` inside capitalized runs); canonical atlas shelf `"category"` matching existing shelves (`Literary & historical`, `Science fiction`, `Fantasy`, `Classical & mythic`, `Science fantasy`) rather than inventing one-off category names.
   - **Graph & register parity:** `sheet.title` MUST always equal the canonical work title (`work.title`, never duplicated to `sheet.name`, preventing `GAP-008` duplicated cartouches); `events[].books` MUST list canonical volume titles (never section-band subtitles) so `tools/volume-plates.js` indexes them cleanly; single-volume companion board `book-01.json` MUST set `series === sheet.title` so `tools/inventory.js` aligns selections automatically; multi-hop transmission/custody chains are never shortcutted.
   - **Anti-leakage pre-check:** Run `$CORPUS_DIR/tools/check_leakage.py` on `sources/<group>/` (`0` issues).
3. **Stage 5 Gate:** All enriched domain JSONs pass zero-visual, leakage, and prose/graph preflight cleanly. Emit **Stage 5 Review Journal**.

---

### Stage 6 — Recursive Visual Fitness Sequence (Volume-Intimate + Series-Spanning)
**Goal:** Replace ad-hoc sheet guessing with a deterministic, evidence-backed **Fitness Sequence** (`Tier 3` guided by `Tier 0` metrics) that decides **how many** visual artifacts to create, **which exact Mythograph forms** they take, and **which scope** (`volume-intimate` vs. `arc` vs. `series-spanning`) each artifact serves.

#### Step 6.1 — Hard Admission Floors (Elimination Gate, `Tier 0` Metric Check)
Evaluate every candidate form against the enriched `sources/<group>/` data. Failing a hard floor **disqualifies** the form immediately (logged in the Rejections Ledger):

| Mythograph Form | Hard Admission Floor (From Enriched `sources/<group>/`) | Disqualifiers (Auto-Reject) |
| --- | --- | --- |
| **`land` (Map)** | `>= 10` visited places across a traversable region/world AND meaningful route geometry where sequence/ground shapes the story. | Book stays in 1–4 rooms/towns with negligible travel; OR duplicates a parent map zoomable within `<= 4×` (Zoom-First Law). |
| **`land` (`survey: true`, City / Estate Plan)** | `>= 10×` scale-jump below any parent map AND `>= 12` walkable streets/districts/quarters/grounds shaping movement. | Sparse 4-point town or modern street grid disconnected from the book's period. |
| **`elevation` (Cutaway)** | One signature architectural/vessel/vertical/cosmological structure (or `3–8` linked interior/realm scenes) where *above/below/inside/behind* drives plot or allegory, WITH rich Stage 1+4 material/architectural prose. | Book has no governing interior/vertical locus; forcing an elevation would produce empty labeled boxes or clipart. |
| **`genealogy` (Family / Cast Network)** | `>= 20` real named figures connected primarily by blood, marriage, adoption, succession, concealed parentage, oath, or ontological transmission (avg degree `>= 1.3`). | Thin cast (`< 20`) or mere acquaintances/co-passengers with no lineage/transmission structure. |
| **`stars` (Star Chart)** | Interplanetary / interstellar travel across `>= 10` worlds/stations/orbits. | Single-planet setting. |
| **`timeline:{chronicle,warp,clock,cycle,braid}`** | Time's *shape* is structural (`>= 20` anchored events): anachrony/nested frame (`warp`), single-day/tight countdown/date-line (`clock`/`chronicle`), dual-speed dilation (`warp`), repeating loop (`cycle`), or multi-party converging threads (`braid`). | Simple linear plot summary with no non-trivial temporal shape ("timeline chosen for want of an idea"). |
| **`diagram:board` (World-Native Folio Board)** | Author built an explicit non-spatial structural engine (`>= 15` clickable items + `>= 1` genuine system/custody/epistemic/epistolary/wager/institutional pattern) that admits a concrete world-native visual silhouette AND `3–5` curated step-through tours. | Purely a disguised data table, generic boxes-and-arrows slide, or redundant recap of a map/timeline. |

#### Step 6.2 — 5-Axis Fitness Scoring Matrix (`Tier 3`, 0–5 per axis, max 25)
Score every candidate surviving Step 6.1 across five axes:

1. **Structural Load / Cover-the-Title Power (0–5):** If you hide the title, does this form immediately show what the work turns on?
2. **Enriched Data Richness (0–5):** How densely and cleanly do Stage 3 + Stage 4 facts populate this form without invention or padding?
3. **Marginal Reader Question Gain & Non-Redundancy (0–5):** Does it answer a distinct reader question that NO higher-scoring sibling sheet already answers?
4. **Benchmark Craft Viability (0–5):** Can `tools/kit/*` and the engine render this at side-by-side parity with top model sheets (`beowulf`/`yggdrasil`/`xibalba`, `treasure-island`/`solar-blue-green`, `dune-genealogy`, `sorcerers-house-letters`/`pirate-freedom-board`)?
5. **Scope Fit — Intimate vs. Series Synergy (0–5):** Does this sheet sit at the exact right granularity (`volume-intimate`, `arc`, or `series-spanning`) with clear cross-sheet links and zero bloat?

**Admission Thresholds:**
- **Score `>= 19 / 25` AND every axis `>= 3`:** **ADMIT** (Flagship / Core Sheet).
- **Score `16–18 / 25` AND every axis `>= 3`:** **ADMIT ONLY IF** it closes a unit-coverage gap or answers a high-value structural question unreachable by zooming an admitted sheet; otherwise **DEFER / FOLD** into a layer/preset/region on an admitted sheet.
- **Score `<= 15 / 25` OR any axis `<= 2`:** **REJECT** (record concrete rationale in Rejections Ledger).

#### Step 6.3 — Two-Pass Recursive Execution (For Multi-Volume Series `S1`–`S3`)
1. **Pass A — Volume-Intimate Fitness (`V_1 .. V_K`):** Run Steps 6.1–6.2 on each individual volume's enriched slice to identify intimate per-volume plates (signature cutaway, urban plan, volume-specific board, tight local clock). Tag candidates as `scope_tier: "volume-intimate"`.
2. **Pass B — Arc & Series-Spanning Fitness (`A_1..A_M`, `S`):** Run Steps 6.1–6.2 on the rolled-up series enriched artifacts to identify shared macro plates (world atlas, dynastic genealogy, multi-volume chronology, overarching thematic board). Tag candidates as `scope_tier: "arc"` or `"series-spanning"`.
3. **Pass C — Portfolio Reconciliation & Coverage Closure:**
   - Prune any overlap between `V_k` and `S` (apply the Intimate vs. Series Boundary Law in Section 3: fold redundant volume maps into `books/vol-k.json` + `places.regions` on the series atlas; preserve genuine scale-jumps, cutaways, and volume-specific boards!).
   - Verify the admitted portfolio achieves **`>= 95%` (target `100%`) primary unit coverage** across every volume.
   - Persist the complete Fitness Scorecard and Explicit Rejections Ledger in `sources/<group>/fitness.json` (purely non-visual, scanned by `check-sources.js`!).
4. **Stage 6 Gate:** `sources/<group>/fitness.json` written with admitted sheet roster, scope tiers, quantitative scores, 100% unit-coverage plan, and explicit rejection rationales. Emit **Stage 6 Review Journal**.

---

### Stage 7 — Non-Visual Sheet View Specs & Visual Art-Direction Specifications
**Goal:** Separate *what semantic facts appear on each sheet* (non-visual) from *how the plate is composed visually* (art direction).

1. **Non-Visual View Specs (`sources/<group>/sheets/<sheet-id>.json`, `Tier 2/3`):**
   - Emit one strictly non-visual view spec per admitted sheet selecting exact `scope` IDs (`theater_ids`, `place_ids`, `entity_ids`, `event_ids`, `item_ids`, `hypothesis_ids`, etc.), `reader_question`, `recommended_form`, `scope_tier` (`single-volume` / `volume-intimate` / `arc` / `series-spanning`), and symbolic `sources[]`.
   - Update `sources/<group>/manifest.json` `sheets[]` and run `node tools/check-sources.js --group <group>` (schema/scope check before rendering).
2. **Visual Art-Direction Specifications (`$CORPUS_DIR/extractions/<group>/specs/<sheet-id>.spec.md`, `Tier 3`):**
   - For each admitted sheet, specify before writing generator code:
     - **5-Second Focal Anchor & 1400×960 Massing:** Dominant visual mass, eye path, cartouche/compass clearance, open breathing space.
     - **Benchmark Model Pairing:** Exact model sheet(s) to compare side-by-side in Stage 9 (`beowulf`/`yggdrasil`/`xibalba` for cutaways; `treasure-island`/`solar-blue-green` for maps; `dune-genealogy`/`pirate-freedom-genealogy` for trees; `sorcerers-house-letters`/`pirate-freedom-board`/`solar-cycle-epistemic` for boards; `aeneid-timeline`/`ulysses-timeline`/`coldfire-timeline` for timelines).
     - **Form-Native Craft Spec:** Projection & Natural Earth bounds (`land`), `horizon: 958` chiaroscuro + 5–6 pigment families (`elevation`), horizontal/realm-native band geometry + zoom-1 connectivity plan (`genealogy`), open-parchment world-native bespoke `shape` silhouettes + 3–5 tour arcs (`diagram:board`), piecewise segment weights + breaks (`timeline`).
     - **Route Continuity & Reader Interaction Spec:** Continuous unbroken protagonist route `routes[0]` + solo companion routes per volume, interactive presets/hypotheses/lenses, and bidirectional `#sheet?...` deep links.
     - **100% Unit Coverage Allocation:** Explicit mapping confirming every `u01..uNN` lands on at least one clickable element.
3. **Stage 7 Gate:** Every admitted sheet has a validated non-visual `sheets/<sheet-id>.json` AND an art-direction `spec.md`. Emit **Stage 7 Review Journal**.

---

### Stage 8 — Orthogonal Pure Visual Creation & Multi-Style Rendering
**Goal:** Build modular, deterministic, byte-idempotent pure visual renderers (`tools/generators/<group>/*.js`) and render full real-pixel visual inspection packs.

1. **Pure Visual Renderer Implementation (`Tier 2`, parallel per sheet; max 1 new spatial plate per worker):**
   - Load 100% of literary facts strictly from `sources/<group>/` via `tools/kit/source.js` (`loadSourceGroup`, `loadSheetSource`, `buildSourceIndex`). Zero hardcoded prose, names, dates, or citations inside JS renderers; zero reads of legacy `data/` outputs.
   - Write `STAGE` (`live` or `beta` while staging) and emit sheet JSONs deterministically (`node tools/generators/<group>.js` twice -> identical SHA-256).
   - **Engine Craft Pre-Checks (Empirically Learned in v2.1):**
     - **Land (`land`):** Always preview `relief` style with live `tools/relief.py` hillshading (`reliefTier: "web"` — NEVER `vectorOnly: true` when rendering `relief` QA PNGs!). Remember `engine/geography.js` resting zoom-1 defaults (`road: minZoom 2.0`, `sealane: 1.35`, faint `highway: opacity 0.48`); use `kind: "avenue"` (`minZoom: 1.0`) for load-bearing zoom-1 corridors. For major rivers whose real headwaters lie far off-map (such as the River Thames west of Surrey), clip the river polyline using off-canvas bleed (`engine/geography.js` `bleed = WIDTH`) rather than the visible neatline so `splitTaper()` does not shrink an incoming navigable mainstem into a hairline spring, and extend tidal estuaries smoothly through major river cities rather than stopping bluntly at city limits.
     - **Elevation (`elevation`):** Remember all `lines` paint ON TOP of all `structures` (clip strata edges around foreground building plinths); avoid `F.dog` (`kind: "metal"` renders gold on `relief`); batch brick/ashlar/slate courses into compound polygonal bands rather than hundreds of 4-vertex micro-rects so `depth.js`'s `micro-primitive stuffing` heuristic passes cleanly alongside Cold Visual Review.
     - **Board (`diagram:board`):** NEVER pass `tint: "ink"` on bespoke `shape` marks (`diagram-15-board.js:294` resolves `T.ink === true` to invalid SVG `stroke="true"`, silently dropping icons in `Ink` mode!); use explicit ink-safe tint tokens and always inspect `Ink` PNGs.
     - **Timeline (`timeline:*`):** Run a programmatic `AtlasTimelineLayout.prepare()` geometry pre-flight inside the generator checking label-box vs. span-pill, date-tick, and arc clearances before emitting JSON; never leave major events hidden behind `minZoom: 2`.
   - **Hard Mechanical Pre-Gate (`Tier 0`, every sheet MUST clear before PNG capture):**
     - `node tools/check.js --id <sheet>` -> `0` errors
     - `node tools/review.js <sheet> --all` -> **`0 must` AND `0 look`** *(Necessary, NOT sufficient: in the 3-novel trial, all 9/9 Round 1 sheets cleared `check.js` + `review.js 0/0` yet still required 3–6 Cold Visual Review rounds to reach `4/5`!)*
     - `node tools/depth.js --id <sheet>` (or `node tools/depth.js`) -> target `status: "pass"` (`depthScore: 1`, `>= 8` routes on `land`, `>= 6` routes / `>= 30` stops on `elevation`, `>= 5` routes on `timeline`)
     - `node tools/check-sources.js --group <group>` -> `0` visual leaks, `100%` rendered traceability
2. **Real-Pixel Visual Pack Capture (`Tier 0` via Chromium CDP — `tools/preview.py` / `tools/world.py`):**
   For EVERY created sheet, render into `.scratch/cold-review/<group>/<sheet>/`:
   - Full plate (`1400×960`) in **Parchment / Folio**, **Obsidian / Relief**, and **Ink** styles
   - **4× enlarged quadrant crops** (`0,0,700,480`, `700,0,700,480`, `0,480,700,480`, `700,480,700,480`) + key dense-region zoom crops
   - **Interactive Reader views** at Desktop (`1360×900`, resting + active route/preset/hypothesis selection) and Phone (`390×844`, resting + active selection)
   - Paired **Benchmark Reference PNGs** rendered fresh via `tools/preview.py <benchmark-id>` for side-by-side comparison.
3. **Stage 8 Gate:** All sheets compile cleanly (`0 must / 0 look`, `depthScore: 1`, `check-sources` clean, byte-idempotent) and complete PNG packs exist on disk. Emit **Stage 8 Review Journal**.

---

### Stage 9 — Context-Isolated Cold Visual Quality Review & Iterative Feedback Loops
**Goal:** Eliminate author blindness and automated-gate rubber-stamping via an **independent Vision Critic** evaluating every visual cold.

1. **Strict Cold-Review Isolation Protocol (`Tier 3V`):**
   - Spawn a **fresh Vision Critic sub-agent** that has **zero shared conversation history** with the Stage 8 generator author and **MUST NOT read** `tools/generators/<group>/*.js` or author justifications.
   - Supply the Critic ONLY with:
     1. The Stage 8 rendered PNG pack (Parchment, Obsidian, Ink, 4 quadrants, Desktop & Phone interactive reader PNGs),
     2. The paired Benchmark Reference PNGs of the same form,
     3. The sheet's `reader_question`, `scope_tier`, form, and concise enriched summary (from `sources/<group>/sheets/<sheet-id>.json`).
2. **Hostile Critique Rubric:**
   The Critic MUST inspect every PNG visually and answer in writing:
   - All **9 Visual Critique Questions** from [`docs/briefs/README.md`](briefs/README.md#6-look-and-write-down-what-is-wrong) (5-second focal clarity, cover-the-title uniqueness, empty/crowded quarters, label collisions, line traceability, reader omissions, machine-hurry artifacts, cartographic/scale alignment, side-by-side benchmark parity).
   - **Score Axis 6 (Visual Craft, 1–5) & Axis 8 (Reader Navigation & Route Continuity, 1–5)** enforcing the **Automatic Anti-Rubber-Stamp Score Caps** from [`templates/04-quality-evaluation.md`](../research/plans/cold-room/templates/04-quality-evaluation.md):
     - Cap Axis 6 at `<= 2/5` for flat clipart elevations, repeated box-slide boards, or zoom-1 severed genealogy quadrants.
     - Cap Axis 8 at `<= 2/5` for fragmented protagonist sub-routes, grab-bag companion routes, or empty sequential board tours.
   - Check dark/light style contrast (`Obsidian` / `Ink` legibility), mobile layout truncation, and sidebar pill overflow.
3. **Typed Verdict & Iterative Feedback Routing:**
   Every sheet receives one explicit verdict:
   - **`ACCEPT`:** Axis 6 `>= 4/5`, Axis 8 `>= 4/5`, zero severe pixel/UX defects -> sheet clears Stage 9!
   - **`ITERATE_RENDER` (Loop -> Stage 8):** Composition & source data are sound, but visual craft, spacing, label/edge clearance, palette contrast, silhouette richness, or responsive reader polish needs redraw -> return exact pixel-coordinate defect list to Stage 8 renderer, re-render PNGs, and re-submit to a **fresh Cold Critic**!
   - **`REVISE_SPEC` (Loop -> Stage 7):** Fundamental layout massing, projection, band geometry, or form choice fails the 5-second test -> return to Stage 7 to re-block the spec before redrawing in Stage 8!
   - **`ENRICH_SOURCE` (Loop -> Stage 4/5 + Revisit Feedback Loop):** Visual craft exposed a missing literary, architectural, geographic, or historical fact -> return to Stage 4/5 to enrich `sources/<group>/` (NEVER hardcode facts in renderers!), log the gap class in [`research/plans/cold-room/EXTRACTION-GAPS.md`](../research/plans/cold-room/EXTRACTION-GAPS.md), promote recurring gap classes into `templates/01-chapter-evaluation.md` and `docs/sources.md`, then re-run Stage 8 -> Stage 9!
4. **Stage 9 Gate:** Every created sheet achieves `ACCEPT` from an independent Cold Critic (empirical convergence across all 5 core forms is **3–6 focused review rounds**; escalate any genuine shared renderer defect — such as `atlas/render/timeline.js` legend parity — for a direct engine fix rather than generator workarounds). Emit **Stage 9 Review Journal** (documenting every Cold Critic finding, fix applied, and re-verification delta).

---

### Stage 10 — Post-Creation Reconciliation, Corpus Integration & Algorithm Feedback
**Goal:** Only AFTER every visual passes Cold Review (`ACCEPT`), open legacy artifacts and corpus tests to reconcile safely, run every fail-closed repository gate, and fold empirical discoveries back into this algorithm.

1. **Legacy Diff & Anti-Anchoring Audit (`Tier 0` + `Tier 2`):**
   - Compare finished sheets against prior `HEAD` (when rebuilding an existing group): measure Structural Rewrite Ratio (target `> 65%` non-coastline rewrite), verify zero broken deep-link URLs/aliases in `data/collection.json`, `data/comparisons.json`, `data/tours.json`, and update `data/works/<subject>.json`, `data/plates/<subject>.json`, `docs/briefs/<subject>.md`, `docs/readings/<subject>.md` cleanly.
   - Reconcile `tests/`: preserve every genuine canon/epistemic invariant; update obsolete pre-crawl count/ID pins with explicit factual rationale.
2. **Full Fail-Closed Verification Battery (`Tier 0`):**
   - Promote `<group>` to `"status": "separated"` in `sources/registry.json` AND add the canonical collection title(s) to `data/certification.json` `fullText[]` (updating `tests/wave0-landing.test.js` `fullTextCount` so the library renders the `★ Full-text` badge rather than falling back to `Primary text`), then run `node tools/check-sources.js --strict`
   - `node tools/cite-check.js --group <group>` (`0 errors, 0 warnings`)
   - `node tools/review.js <sheet> --all` (`0 must / 0 look` on every sheet)
   - `node tools/depth.js --write research/depth-audit.json && node tools/depth.js --check` (`status: "pass"`)
   - `node tools/lint-canon.js` (`0 errors`)
   - `node tools/guide.js` and `node tools/guide.js --check`
   - Generator byte-idempotence check (two consecutive runs -> `0` SHA-256 diff)
   - Full-corpus anti-leakage gate: `python3 "$CORPUS_DIR/tools/check_leakage.py" --repo "$MYTH_DIR"` (`0` issues, `indexed > 0`)
   - `make check` (full sheet checks, register checks, and `node --test tests/*.test.js` 100% pass)
3. **Candid Scorecard & Algorithm Self-Improvement (`Tier 3`):**
   - Publish [`templates/04-quality-evaluation.md`](../research/plans/cold-room/templates/04-quality-evaluation.md) scorecard in `$CORPUS_DIR/extractions/<group>/cold-room/evaluation.md` and `research/plans/cold-room/evaluations/<group>.md`.
   - Audit every `EXTRACTION-GAPS.md` revisit entry and update `docs/algorithm.md`, `docs/sources.md`, `PROTOCOL.md`, and `templates/*` with any new generalizable lessons discovered during the run.
4. **Stage 10 Gate:** All repository gates green, working trees clean and locally committed (push only on explicit user approval). Emit **Stage 10 Review Journal**.

---

## 5. Compact Operator Quick-Reference

| Stage | Inputs | Durable Outputs | Tier | Hard Exit Gate |
| --- | --- | --- | --- | --- |
| **0 · Ingest** | Raw EPUB/PDF/UTF-8 + `catalog/manifest.json` | `books/<g>/<w>/{meta,toc,paragraphs,chapters}` | T0 + T1 | 100% verified digests, clean unit/paratext split, lane plan |
| **1 · Extract** | `paragraphs.jsonl` (pre-dumped chunks) | `extractions/<g>/.../chapters/uNN-*.{json,md}` | T1/T2 + T0 | `validate_cold_room.py --strict-enums` 100% pass per book |
| **2 · Cross-Index** | All Stage 1 `uNN-*.json` | `aliases.json`, `cross-index.{json,md}`, `entities.json` (`S2+`) | T0 + T2 + T3 | 0 cliffhanger errors, 100% Matrix 1 unit participation |
| **3 · Distill** | Stage 2 cross-index | `extractions/<g>/distilled/*`, `passage-hashes.json` | T2 + T0 | `hash_locator.py --verify` 100% pass; frozen baseline |
| **4 · Research** | Frozen Stage 3 baseline + corpus originals + web/archives | `extractions/<g>/research/research-join.json` | T2 + T3 + T0 | 5 research tracks done, domain filter clean, provenance tagged |
| **5 · Enrich** | Stage 3 baseline + Stage 4 research | `sources/<g>/{manifest,citations,entities,geography,itineraries,chronology,structures,research}.json` | T2 + T0 | 0 visual keys, 0 leaks, Stage 5 prose/graph preflight pass |
| **6 · Fitness** | Enriched `sources/<g>/` | `sources/<g>/fitness.json` (scorecards + Rejections Ledger) | T3 + T0 | Hard floors verified; volume-intimate + series-spanning resolved; >=95% coverage |
| **7 · Spec** | `fitness.json` + enriched `sources/<g>/` | `sources/<g>/sheets/*.json`, `extractions/<g>/specs/*.spec.md` | T3 + T2 + T0 | Valid scope IDs (`check-sources`), 100% coverage map, benchmark paired |
| **8 · Create** | `sources/<g>/` + `specs/*.spec.md` | `tools/generators/<g>/*.js`, `data/<sheet>/*`, `.scratch/cold-review/*/*.png` | T2 + T0 | `check.js`, `review --all` `0/0`, `depth` `1.0`, byte-idempotent, full PNG pack |
| **9 · Cold Review** | Stage 8 PNGs + benchmark PNGs + sheet spec ONLY | `extractions/<g>/reviews/cold-visual-*.md` | **T3V** (isolated) | Independent Critic `ACCEPT` on every sheet (Axis 6 & 8 `>= 4/5`) |
| **10 · Reconcile** | Stage 9 `ACCEPT` sheets + legacy repo/tests | Updated `sources/registry.json`, registers, tests, `evaluations/<g>.md` | T0 + T2/T3 | `check-sources --strict`, `cite-check`, `check_leakage`, `make check` 100% pass |
