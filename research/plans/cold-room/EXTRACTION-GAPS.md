# Cold-Room Extraction Gaps & Source-Revisit Log

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../docs/algorithm.md) replaced this page on 23 December 2026.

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

---

### GAP-007 — Stage 2.5 Source Prose-Hygiene, Cross-Theater ID Uniqueness & Indirect Transmission Audit (*The Solar Cycle*, 2026-12-22)

- **Trigger:** First full end-to-end execution of the orthogonal `Stage 2.5 sources/<group>/ -> Stage 4 pure visual renderers` pipeline across 12 volumes (`327/327` units, `6` sheets) surfaced four recurring upstream source-compiler edge cases during Stage 4 `review.js` and Stage 5 reconciliation without ever violating pure-renderer isolation:
  1. **Proper-noun vs. lowercase common-noun collision in `review.js`:** Using lowercase `"silk"` (`"scarlet silk gown"`, `"silk-folded"`) or lowercase `"general"` / `"door"` in narrative notes caused `review.js`'s case heuristic to classify capitalized proper names (`"Silk"`, `"General Mint"`, `"Corpse Door"`) as common words in sentence-case headings.
  2. **Editorial lint words & caption length in Stage 2.5 outputs:** Visible titles/subtitles exceeding 7 words, Title-Case non-proper words, or `review.js` jargon words (`"audit"`, `"nexus"`, `"tapestry"`, `"apparatus"`) appeared in `sources/solar-cycle/*.json` and required upstream polish before renderers could hit `0 LOOK AT`.
  3. **Cross-theater ID collisions & stationary 1-stop companion routes:** Merging 3 theater slices produced one duplicate connection ID (`conn-endroad-bloods-villa`) and three stationary 1-stop companion routes (`Valeria` in NS1, `Dr. Talos` in NS3, `Chenille` in LS1).
  4. **Indirect transmission hops (`Sinew -> Jahlee -> Krait`):** Stage 2.5 initially shortcut inhumi blood-imprinting directly from `sinew` to `krait`; Stage 5 reconciliation against primary extraction `ss3-ch15` restored the exact two-step chain (`sinew -> jahlee` `blood-imprint`, `jahlee -> krait` `parent`).
  5. **Reader sidebar hypothesis pill length & volume-matched board book metadata:** Long sentence-length hypothesis labels overflowed the 2-column `VIEW MODE` buttons in desktop reader QA, and non-companion `diagram:board` books must carry volume-matched `{ title, series, unit }` metadata plus 1-to-1 `events[].books` <-> volume tour parity for corpus inventory registration.
- **Source Fix Applied:** Polished `sources/solar-cycle/{geography,itineraries,entities,chronology,structures}.json` and `sources/solar-cycle/sheets/*.json` strictly at source level (zero literary workarounds in JS renderers).
- **Guidance & Checklist Upgrade:** Future Stage 2.5 source compilers MUST run an automated prose-hygiene & graph-parity preflight before Stage 4 (enforcing unique cross-theater IDs, `>= 2` stops per companion route unless intentionally anchored, `<= 7`-word captions/subtitles, `<= 3`-word hypothesis pill labels, sentence-case headings free of lowercase proper-noun collisions, `review.js` jargon sweep, `events[].books` <-> volume tour parity, matching `series`/`unit` metadata across spatial/board/timeline books, and multi-hop transmission verification).

---

### GAP-008 — Sheet Title/Name Schema Discipline, Span-End Parity & Stage 9 Visual-Critique Feedback (*The War of the Worlds*, *Wuthering Heights*, *Dracula*, 2026-12-22)

- **Date:** 2026-12-22
- **Group / Sheet:** `war-worlds` (`war-worlds`, `war-worlds-sheen`, `war-worlds-timeline`), `wuthering-heights` (`wuthering-heights-timeline`), `dracula` (`dracula`, `dracula-dossier`, `dracula-timeline`)
- **Triggering Visual Iteration:** Stage 8 mechanical lint (`review.js --all`) and Stage 9 Context-Isolated Cold Visual Critique (Round 1 across all 9 sheets) caught four upstream source/spec precision gaps while zero-anchoring remained intact:
  1. **Book `title` vs. sheet `name` duplication on companion sheets:** Setting `sheets/<id>.json` `"title"` equal to `"name"` on secondary sheets (`war-worlds-sheen`, `war-worlds-timeline`, `dracula-dossier`, `dracula-timeline`) either printed the sheet title twice in elevation cartouches or omitted the novel title (*Dracula*, *The War of the Worlds*) from board and timeline cartouches.
  2. **Sentence-case multi-word heading runs with proper nouns (`review.js`):** Visit labels `"Crosses North Sea"` (`war-worlds`) and `"Joins East End sterilization"` / `"Joins the Mile End raid"` (`dracula`) triggered `review.js`’s multi-word capitalized-run heuristic because `"the"` is allowed inside capitalized runs and common-noun tokens (`"north"`, `"sea"`, `"east"`, `"mile"`, `"end"`) appeared lowercase in prose.
  3. **Span end-date alignment & subtitle/note scope parity:** In `war-worlds`, `span-red-weed-surge` terminated at `t1: 21.0` just before `ev-primrose-hill` (`t: 21.2`, Day 21 dawn bacterial collapse), and the timeline subtitle cited `"twenty-one days"` while spanning 1894 through `+6 yrs`; in `wuthering-heights-timeline`, the sheet `note` cited `"five printed year anchors"` without distinguishing the four story-span Y-axis ticks (`1777, 1778, 1801, 1802`) from the carved `1500` lintel.
  4. **Year anchor omission on epistolary timeline subtitle:** `dracula-timeline.json` omitted `"1893"` from its subtitle (`"Four braided threads, May to November"`), hiding the core `1893` vs. `1890` Closing Note calendar seam on resting plates.
- **Source Enrichment Applied:**
  - Updated `sources/war-worlds/{itineraries.json,chronology.json,sheets/war-worlds-sheen.json,sheets/war-worlds-timeline.json,manifest.json}`.
  - Updated `sources/wuthering-heights/{sheets/wuthering-heights-timeline.json,manifest.json}`.
  - Updated `sources/dracula/{itineraries.json,sheets/dracula-dossier.json,sheets/dracula-timeline.json,manifest.json}`.
- **Upstream Protocol Promotion:** Promoted into [`docs/algorithm.md`](../../../docs/algorithm.md) Stage 5/7 preflight checks: (a) enforce `sheet.title === work.title` (book/series title) and distinct `sheet.name` across every companion sheet; (b) align `spans[].t1` with milestone event `t` boundaries and ensure `subtitle`/`note` accurately reflect full axis span and explicit calendar anchors; (c) verify `review.js --all` `0/0` without renderer prose workarounds; and (d) always render `land` sheets with live shaded-relief raster (`tools/relief.py`, never `vectorOnly: true`) before Stage 9 Cold Visual Review.
