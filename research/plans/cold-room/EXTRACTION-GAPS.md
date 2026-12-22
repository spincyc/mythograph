# Cold-Room Extraction Gaps & Source-Revisit Log

Append-only operational log governing Mythograph’s **Source-Revisit Feedback Loop** (see [`docs/sources.md`](../../../docs/sources.md) and [`PROTOCOL.md`](PROTOCOL.md)).

## Source-Revisit Feedback Loop Contract

Cold-room extraction follows the **Over-Extraction Principle**: err on the side of extracting too much structured literary, topological, architectural, and motif detail into `sources/<group>/` so visual craft iterations stay completely orthogonal to primary-text investigation.

Whenever a visual craft iteration **does** uncover a literary fact missing from `sources/<group>/`:

1. **Return to the primary text in `$CORPUS_DIR`** and verify the exact fact and citation. **Never** hardcode literary facts directly inside `tools/generators/<group>/*.js`.
2. **Enrich `sources/<group>/`** — add the verified fact to the appropriate non-visual domain JSON (`entities.json`, `geography.json`, `itineraries.json`, `chronology.json`, `structures.json`, `citations.json`, or `sheets/<sheet-id>.json`), record a dated entry in `sources/<group>/manifest.json` `revisions[]`, and re-verify with `node tools/check-sources.js --group <group>`.
3. **Log the gap class below** — append one structured entry recording what class of detail was missing and why visual craft needed it.
4. **Promote recurring gap classes upstream** — update [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md) and [`docs/sources.md`](../../../docs/sources.md) so all future cold-room extractions capture that detail automatically on the first pass.

---

## Baseline Gap Classes Promoted from Books #1–#4 & P0–P2 Craft Remediation

| Gap ID | Observed In | Missing Detail Class | Why Visual Craft Needed It | Upstream Promotion |
| --- | --- | --- | --- | --- |
| **GAP-001** | *The Wizard Knight* (`wizard-knight-worlds`), *The Sorcerer’s House* (`sorcerers-house`) | **Material culture, architecture, lighting & creature anatomy prose** | Illuminated-folio cutaways (`horizon: 958`, sculpted rock/timber/roofs, dark-ground chiaroscuro, organic creatures and foliage) could not be drawn convincingly from bare place names alone; coarse notes omitted roof pitch, masonry materials, hearth/lantern light sources, and flora/fauna descriptions. | Added `material_culture_and_motifs` to `templates/01-chapter-evaluation.md` and `lighting_and_atmosphere`, `architectural_and_natural_motifs`, `material_and_architectural_description`, and `physical_and_visual_motifs` to `docs/sources.md` (`geography.json`, `entities.json`). |
| **GAP-002** | *Pirate Freedom* (`pirate-freedom-board`), *The Sorcerer’s House* (`sorcerers-house-letters`), *The Wizard Knight* (`wizard-knight-oaths`), *Coldfire* (`coldfire-phase`) | **World-native emblem & iconic motif prose for boards** | Breaking out of generic rectangular box-slide boards required concrete text-grounded visual metaphors (caravel/brigantine hulls, folded letters and wax seals, swords and helms, prismatic portals, Fae currents) described in prose without inventing unverified imagery. | Added `material_culture_and_motifs` + `world_systems_and_rules` to `templates/01-chapter-evaluation.md` and `systems_and_motifs[].material_and_emblem_description` to `structures.json`. |
| **GAP-003** | *The Wizard Knight*, *The Sorcerer’s House* | **Relative vertical, elevation & containment topology** | Cutaway levels, subterranean vaults, portal adjacencies, and `places.within` containment rings needed explicit above/below/inside/portal-threshold relationships and cross-realm time-rate cues rather than flat place lists. | Added `spatial_topology` to `templates/01-chapter-evaluation.md` and `theaters[].elevation_layers[]`, `places[].within`, and `connections[]` to `geography.json`. |
| **GAP-004** | *Pirate Freedom*, *The Sorcerer’s House*, *The Wizard Knight* | **Complete minor-character rosters & solo companion itineraries** | Replacing bundled multi-character routes with solo companion arcs and building real-cast genealogies exposed thin notes on secondary crew, correspondents, and diverging companions who had been compressed into protagonist summaries. | Codified Over-Extraction Law in `PROTOCOL.md`, Template 01, and full cast/solo-route capture in `entities.json` and `itineraries.json`. |
| **GAP-005** | *The Sorcerer’s House*, *The Wizard Knight* | **Short-leg & intra-building movement links** | Room-to-room stairs, cellar doors, courtyard crossings, and short harbor hops were skipped during coarse extraction, causing wall-piercing cutaway trails or missing `passages.json` segments. | Added intra-building / short-leg capture rules in `spatial_topology` and `movements` (`templates/01-chapter-evaluation.md`) and topological `connections[]` in `geography.json`. |
| **GAP-006** | *Pirate Freedom*, *The Coldfire Trilogy*, upcoming *Solar Cycle* & *Malazan* | **Explicit calendar-seam contradictions & writing-frame venues** | Authorial date slips, narrator age contradictions, off-page unmeasured leaps, and mid-chapter writing-present interruptions were occasionally smoothed over instead of surfaced as first-class timeline seams. | Added `calendar_seams[]` and `frame_interruptions[]` to `chronology.json` (`docs/sources.md`) and Matrix 1/5 preservation laws in `templates/02-cross-chapter-index.md`. |

---

## Append-Only Revisit Entry Template

Copy and append below whenever a visual craft pass requires enriching `sources/<group>/` from primary text:

```markdown
### GAP-NNN — <Short Gap Class Name>
- **Date:** YYYY-MM-DD
- **Group / Sheet:** `<group>` / `<sheet-id>`
- **Triggering Visual Iteration:** <What visual craft or reader UX problem surfaced the missing fact>
- **Missing Fact Class:** <General category of literary detail missing from `sources/<group>/`>
- **Source Enrichment Applied:** <Files updated under `sources/<group>/` + `manifest.json` revision date>
- **Upstream Protocol Promotion:** <Exact updates made to `templates/01-chapter-evaluation.md` and `docs/sources.md`, or "One-off book-specific detail; already covered by existing field `<field>`">
```
