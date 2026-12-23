# Template 02 — Master Sequencing & Cross-Chapter Index

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../../docs/algorithm.md) replaced this page on 23 December 2026.

Stage 2 transforms the isolated atomic unit files (`u01`..`uNN`) into a single reconciled **cross-chapter relational graph** before a single pixel or Mythograph JSON line is authored.

Deliverables in the private corpus repository:
- `$CORPUS_DIR/extractions/<group>/cold-room/aliases.json` *(Stage 1.5 canonical entity alias map)*
- `$CORPUS_DIR/extractions/<group>/cold-room/cross-index.json`
- `$CORPUS_DIR/extractions/<group>/cold-room/cross-index.md`

---

## Multi-Book Scaling Tiers & Hierarchical Rollups

For single volumes and duologies, run one unified Stage 1.5 + Stage 2 pass. For longer series (`3` to `30+` books), flat single-file alias maps and monolithic cross-indexes degrade — scale deterministically across four rollup tiers:

| Series Scale | Rollup Architecture | Required Artifacts under `$CORPUS_DIR/extractions/<group>/cold-room/` |
| --- | --- | --- |
| **1–2 Books** *(Pilot / Duology)* | Single-tier | `aliases.json`, `cross-index.{json,md}` |
| **3–5 Books** *(e.g. Coldfire)* | **2-Tier:** Unit -> Book Checkpoint -> Series Master | `<book>/book-aliases.json` + `<book>/book-cross-index.{json,md}` -> `series-aliases.json` + `master-cross-index.{json,md}` |
| **6–15 Books** *(e.g. Solar Cycle)* | **3-Tier:** Unit -> Book -> Sub-Series Arc -> Series Master + Typed Entity Registry | Per-book rollups -> per-arc rollups (`new-sun`, `long-sun`, `short-sun`) -> `entities.json` (typed `forms`, `memory-transfer`, `possession`, `time-loop`, `disputed` edges) -> `master-cross-index.{json,md}` |
| **15+ Books / >2M Words** *(e.g. Malazan)* | **4-Tier Sharded:** Unit -> Book -> Sub-Series (6) -> Domain-Sharded Master Registry | Per-book rollups -> 6 sub-series rollups -> `entities/{characters,places,formations_factions,power_systems,artifacts,chronology}.json` + `dp-vs-narrative-audit.json` + `calendar-seams.md` + `master-cross-index.md` |

### Canonical Entity Registry Contract (`entities.json` — Mandatory for 6+ Books)
Every recurring entity receives one stable immutable ID (`char_id`, `place_id`, `formation_id`, `power_id`, `artifact_id`) plus explicit typed cross-book linkage:
- **`surface_aliases`:** Genuine spelling/short-name variants folded automatically (e.g., `"Portobello" -> "Portobelo"`).
- **`sequential_forms`:** One person's verified names, titles, disguises, or ascensions across books (mapped onto `forms[]` on one genealogy card, never erasing the shift).
- **`transmission_or_composite_edges`:** Separate beings linked by `memory-transfer`, `possession`, `reincarnation`, `composite`, `creation`, `time-loop`, or `soletaken/d'ivers` — **never folded into `surface_aliases`**.
- **`dp_vs_narrative_status`:** Flags whether an entity appears in a book's *Dramatis Personae* / *Glossary*, in narrative text only (unlisted/hidden POVs), or in DP/Glossary only (omitted or offstage actors).

---

## Stage 1.5 Prerequisite — Canonical Entity Alias Map (`aliases.json`)

Parallel Stage 1 sub-agents inevitably emit minor surface variants (e.g., `"Portobelo"` vs. `"Portobello"`, `"San Vincente"` vs. `"Vincente"`). Before synthesizing Matrices 1–5:
1. Run `python3 "$CORPUS_DIR/tools/build_cross_index.py" --chapters-dir <dir>/chapters --out <dir>/cross-index-raw.json` and review `alias_candidates`.
2. Create `$CORPUS_DIR/extractions/<group>/cold-room/aliases.json` with three flat maps (`variant -> Canonical Name`):
   ```json
   {
     "places": { "Portobello": "Portobelo" },
     "characters": { "Willy": "Mzwilili (Willy)" },
     "objects_vessels": { "Vincente": "San Vincente de Zaragozza" }
   }
   ```
3. Re-run `build_cross_index.py` (which auto-loads `aliases.json` and folds `places`, `movements`, `characters`, `relationships`, and `objects_vessels_custody` deterministically).
4. **Epistemic boundary:** Only fold genuine spelling/short-name variants of the *same* entity. **Never** alias two separate people who swap disguises, or an unverified counterpart/time-loop candidate.

---

## Five Mandatory Cross-Chapter Matrices

### Matrix 1 — Triple Sequence (`Reading` × `Story/Personal` × `External Calendar`)
Every major scene beat and frame interruption is indexed across three explicit axes:

| Seq ID | Unit & Locator (`p`, `pp.`) | Reading Order | Personal / Story Order | External Calendar / Era | Event & Track | Seam / Order Anomaly |
| --- | --- | ---: | ---: | --- | --- | --- |

Mandatory flags to catch:
- **Frame Interruptions:** Every moment the narrator breaks into the story from a later writing venue (e.g., rectory, parish, flight) — never lump all frame details into the final chapter alone.
- **Retrospective Self-Corrections:** Moments where the narrator contradicts or revises an earlier statement mid-chapter or across chapters.
- **Unexplained Temporal Seams & Breaks:** Crossings where time or geography jumps without a narrated path (`continuous_or_break: "unexplained_break"`).
- **Historical Brackets & Anachronisms:** Dates/events that pin the era vs. vocabulary/objects (slang, watches, radios, liturgy) that betray another era.

### Matrix 2 — Character, Role & Guise Lifecycle Ledger
Consolidate every character across all units (`u01`..`uNN`), resolving spelling variants strictly to the text's canonical spelling:

| Character ID | Canonical Name | Guises / Aliases | Chapters Present (`uNN`) | Chapters Mentioned Only | First → Last Locator | Role Arc & Status Changes | Unexplained Absences / Jumps |
| --- | --- | --- | --- | --- | --- | --- | --- |

Mandatory separation rules:
- **Person vs. Guise vs. Personal-Time Role:** Never merge two distinct people because one impersonates the other; never collapse an unexplained counterpart into a proven identity; separate a character's sequential roles from distinct people.
- **Real Cast Inventory:** Rank every named figure by chapter span and causal weight so Stage 3 never starves real recurring characters in favor of abstract boxes.

### Matrix 3 — Vessel, Object, Document & Money Custody Matrix
Trace every ship, weapon, map, document, garment, animal, or clue object across every chapter it touches:

| Item / Vessel | Category | Origin Unit & Locator | Renamings / State Changes | Custody Chain (`Holder A -> Holder B` with `Ch. X, p. Y`) | Final Known State | Cross-Chapter Clue Payoff |
| --- | --- | --- | --- | --- | --- | --- |

Examples of what this catches mechanically:
- Ship captures & renamings (preventing "renamed ship captures its own earlier name").
- Coerced bills of sale vs. handwritten manumissions.
- Everyday objects planted in Ch. 1 and revealed as proof in Ch. 34 (watches, stolen food, spare weapons, guitars, maps).

### Matrix 4 — Spatial Geography, Voyages & Breaks Matrix
Aggregate every place and every movement edge from all units:
- **Place Inventory:** Canonical spelling, aliases, real vs. fictional, exact chapters visited vs. only mentioned, and every textual clue (bearings, sail days, neighboring islands, Glossary coordinates).
- **Ordered Multi-Chapter Itineraries:** For every recurring traveler and group/fleet, assemble the exact chapter-ordered sequence of legs, explicitly tagging each leg as:
  - `confirmed_transit` (narrated voyage/march with vessel or route),
  - `compressed_transit` (narrated summary jump), or
  - `unexplained_break` (character appears in Location B with no verified path from Location A — MUST draw as a route `break`, never a solid/dashed road or sea track).

### Matrix 5 — Epistemic, Contradiction & Mystery Cross-Index
Pair every planted clue, lie, rationalization, or mystery with **every** chapter that touches it:

| Mystery / Thread ID | Title | Kind | Epistemic Tier | Planted (`Ch., p.`) | Complicated (`Ch., p.`) | Paid Off or Left Open (`Ch., p.`) | Surface Claim vs. Textual Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |

---

## Chapter-to-Chapter Cross-Index Edge Table

Explicit directed edge list linking units across the entire book:
- `from_unit` → `to_unit`
- `link_kind`: `callback | foreshadow_payoff | disguise_unmasking | narrator_contradiction | custody_transfer | frame_echo | unexplained_reappearance | historical_bracket`
- `from_locator` (`p`, `page`) → `to_locator` (`p`, `page`)
- `summary` (concise plain English)

**Stage 2 Gate:** Every single narrative unit (`u01..uNN`, across all volumes in scope) must participate in at least one Matrix 1 sequence entry AND at least one cross-chapter or cross-book link (unless truly isolated front/back matter). Zero unresolved contradictions between atomic chapter files may survive into Stage 3; genuine authorial timeline contradictions (such as Burn's Sleep calendar seams or frame-narrator date slips) MUST be preserved explicitly in Matrix 5 / `calendar-seams.md` rather than silently harmonized.

---

## Stage 2.5 — Canonical Non-Visual Source Emission (`sources/<group>/`)

Immediately after Stage 2 passes its gate (and before authoring any visual sheet or layout coordinates), compile the private Cross-Index into the canonical public non-visual source directory specified in [`docs/sources.md`](../../../../docs/sources.md):

| Public Source File | Fed Directly From Stage 2 Matrices & Over-Extraction Fields |
| --- | --- |
| `sources/<group>/manifest.json` | Stage 0 edition manifest (`provenance: "cold-room-primary"`), volume inventory, initial revision entry, and (after Stage 3) sheet roster |
| `sources/<group>/citations.json` | Symbolic Track B `cite_id -> citation` catalog + `unit_coverage` ledger proving `>= 95%` (target `100%`) primary unit coverage (`structure_ids`, `place_ids`, `visit_ids`, `entity_ids`, `event_ids`) |
| `sources/<group>/entities.json` | Matrix 2 + `entities.json` registry: houses, full real-cast entities (`forms[]`, `physical_and_visual_motifs`, `dp_vs_narrative`), unions, typed relationships, and optional genealogy tours |
| `sources/<group>/geography.json` | Matrix 4 + `spatial_topology` + `material_culture_and_motifs`: theaters (`elevation_layers`, `lighting_and_atmosphere`, `architectural_and_natural_motifs`), places (Earth-only `real_geo: { lat, lon }`, `within`, `material_and_architectural_description`), topological `connections`, and `regions_of_interest` |
| `sources/<group>/itineraries.json` | Matrix 4 ordered per-volume protagonist + solo companion routes and scene-level visits (`<route>/<visit>` IDs, original `< 45`-word prose, symbolic `refs[]`, semantic `cross_links[]`) |
| `sources/<group>/chronology.json` | Matrix 1 Triple Sequence (`reading_order`, `story_order`, `calendar_date`), explicit `calendar_seams`, eras, tracks, spans, `frame_interruptions`, temporal links, and timeline tours |
| `sources/<group>/structures.json` | Matrix 3 + Matrix 5 + `world_systems_and_rules` + `material_culture_and_motifs`: `custody_chains`, `epistemic_threads`, `hypotheses`, `systems_and_motifs` (including non-visual emblem prose), clickable `items`, `links`, `presets`, and curated board tours |

**Stage 2.5 Hard Exit Gate:**
- Zero forbidden visual keys (`at`, `box`, `x`, `y`, `via`, `coast`, `color`, `tint`, `minZoom`, `shape`, `d`, inline SVG paths, hex colors) verified by `tools/kit/source.js` (`validateNonVisualTree`).
- Zero private corpus repo names, local filesystem paths, raw ebook filenames, internal SHA-256 hashes, or `>= 12`-word verbatim spans.
- Every citation reference inside `sources/<group>/` uses a symbolic `cite_id` defined in `citations.json` (zero raw numeric indices).
