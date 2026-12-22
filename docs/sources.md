# Non-Visual Source Layer (`sources/`)

Canonical specification for Mythograph’s strict separation between **non-visual literary source definitions** (`sources/<group>/`) and **pure visual sheet renderers** (`tools/generators/<group>/*.js` -> `data/<sheet>/`).

## Purpose & Enforcement Scope

Visual craft iterations — moving labels, redrawing coastlines, re-sculpting cutaway architecture, changing board silhouettes, tuning zoom tiers, or rebalancing timeline spacing — must never require re-reading primary texts or editing tangled data-plus-geometry monoliths.

1. **Canonical Source Layer (`sources/<group>/`):** Pure, deterministic JSON documents capturing every literary, geographic, biographical, chronological, custodial, epistemic, and material-culture fact extracted from primary texts — with **zero** pixel coordinates, SVG paths, colors, layout boxes, or renderer styling.
2. **Pure Visual Renderers (`tools/generators/<group>/*.js`):** Load semantic data strictly through [`tools/kit/source.js`](../tools/kit/source.js) and hold **only** visual composition, coordinates, geometry, SVG strokes, palettes, zoom gates, and Mythograph output formatting.
3. **Scoped Rollout via [`sources/registry.json`](../sources/registry.json):** Enforcement is scoped strictly to cold-room revisited groups (`pirate-freedom`, `sorcerers-house`, `wizard-knight`, `coldfire`, and upcoming `solar-cycle`, `malazan`). Un-revisited legacy corpus groups are not yet governed by `sources/registry.json`.

### Why JSON?

- **Zero extra dependencies:** Native `JSON.parse` / `json.load` across Node 26 and Python 3 without YAML/TOML parsers.
- **Deterministic diffs:** Stable key ordering and canonical pretty-printing make source revisions auditable line by line.
- **Native anti-leakage scanning:** `$CORPUS_DIR/tools/check_leakage.py` scans `.json` files natively alongside `.js` and `.md` for verbatim ceiling (`< 12` consecutive words) and private path hygiene.
- **Fail-closed schema & visual-key enforcement:** `tools/kit/source.js` and `tools/check-sources.js` recursively reject every forbidden visual key, inline SVG path, and untraced rendered ID automatically in `make check`.

---

## Registry Schema (`sources/registry.json`)

```json
{
  "version": 1,
  "description": "Cold-room revisited groups governed by non-visual source separation.",
  "groups": {
    "pirate-freedom": {
      "status": "pending",
      "subject": "memory",
      "title": "Pirate Freedom",
      "author": "Gene Wolfe",
      "sheets": [
        "pirate-freedom",
        "pirate-freedom-genealogy",
        "pirate-freedom-timeline",
        "pirate-freedom-board"
      ]
    }
  },
  "planned_groups": ["solar-cycle", "malazan"]
}
```

| Field | Meaning |
| --- | --- |
| `version` | Always `1`. |
| `groups.<id>.status` | `"pending"` (cold-room group awaiting migration to `sources/<group>/`; reported by `check-sources.js` without blocking CI) or `"separated"` (fully validated and enforced fail-closed by `tools/check-sources.js` and `make check`). |
| `groups.<id>.sheets` | Exact list of Mythograph sheet IDs belonging to the group. Must match `sources/<group>/manifest.json` `sheets[]` once `"separated"`. |
| `planned_groups` | Upcoming cold-room series that will emit `sources/<group>/` canonically during Stage 2.5 before Stage 4 visual rendering. |

---

## Directory Layout (`sources/<group>/`)

Every `"separated"` group maintains seven canonical domain files plus one non-visual view specification per sheet:

```text
sources/
  registry.json
  <group>/
    manifest.json
    citations.json
    entities.json
    geography.json
    itineraries.json
    chronology.json
    structures.json
    sheets/
      <sheet-id>.json
```

All citations inside `sources/<group>/` use **symbolic `cite_id` strings** (keys of `citations.json` `sources`), never raw numeric indices (`[0, 1]`). Pure renderers convert symbolic IDs into per-file zero-based Mythograph indices via `buildSourceIndex(groupData, citeIds)`.

---

## Canonical File Schemas

### 1. `manifest.json`

Group metadata, primary edition provenance, sheet roster, and append-only revision history.

```json
{
  "version": 1,
  "group": "pirate-freedom",
  "subject": "memory",
  "title": "Pirate Freedom",
  "author": "Gene Wolfe",
  "category": "Literary & historical",
  "brief": "pirate-freedom",
  "provenance": "cold-room-primary",
  "volumes": [
    {
      "work_id": "pirate-freedom",
      "title": "Pirate Freedom",
      "edition": "Tor Books, 2007 first edition",
      "isbn": "978-0-7653-1878-7",
      "unit_count": 36,
      "locator_mode": "page_and_paragraph"
    }
  ],
  "sheets": [
    {
      "sheet_id": "pirate-freedom",
      "chart": "land",
      "name": "The Caribbean & Spanish Main",
      "file": "sheets/pirate-freedom.json"
    }
  ],
  "revisions": [
    {
      "date": "2026-12-22",
      "summary": "Initial cold-room non-visual source extraction."
    }
  ]
}
```

- `provenance` MUST be `"cold-room-primary"`.
- For multi-book series with an explicitly bounded missing primary edition (such as absent titles in a mega-series), tag only that volume entry with `"missing_primary_text": true`.
- Every `sheet_id` in `sheets[]` MUST match `sources/registry.json` and correspond to `sources/<group>/sheets/<sheet-id>.json`.

### 2. `citations.json`

Canonical Track B bibliography and primary-unit coverage ledger.

```json
{
  "version": 1,
  "sources": {
    "pf-preface": "Gene Wolfe, Pirate Freedom (Tor Books, 2007), Preface, pp. 13-15",
    "pf-ch01": "Gene Wolfe, Pirate Freedom (Tor Books, 2007), Ch. 1, pp. 17-25"
  },
  "unit_coverage": {
    "u01-preface": {
      "volume": "pirate-freedom",
      "title": "Preface",
      "place_ids": ["novitiate-parish"],
      "visit_ids": ["chris/parish-frame"],
      "entity_ids": ["father-chris"],
      "event_ids": ["pf-preface"],
      "structure_ids": ["cl-preface-michet"],
      "covered": true
    }
  }
}
```

- Every value in `sources` must be a valid Track B printed citation (`Author, Title (Edition), chapter/section`) or HTTPS URL, with zero local filesystem paths, raw ebook filenames, private repo names, or internal hashes.
- `unit_coverage` MUST prove `>= 95%` primary unit coverage (target `100%`), excluding units marked `"missing_primary_text": true`. Note the key name `structure_ids` (never `structures`, which is a forbidden visual layer key).

### 3. `entities.json`

Characters, houses/factions, sequential forms/masks, unions, relationships, and optional genealogy tours.

```json
{
  "version": 1,
  "houses": [
    {
      "id": "house-chris",
      "name": "Father Chris & Novitiate",
      "kind": "faction",
      "era": "modern-and-17c",
      "note": "Clerical and family circle framing the confession.",
      "locator": "Preface, Ch. 1",
      "refs": ["pf-preface", "pf-ch01"]
    }
  ],
  "entities": [
    {
      "id": "father-chris",
      "name": "Father Chris",
      "kind": "person",
      "aliases": ["Christopher", "Captain Chris"],
      "route_names": ["Chris (Captain Chris / Father Chris)"],
      "forms": [
        {
          "name": "Novice Christopher",
          "kind": "name",
          "context": "Youth at the Cuban monastery",
          "era": "monastery",
          "certainty": "canonical",
          "refs": ["pf-ch01"]
        }
      ],
      "house": "house-chris",
      "world": "earth",
      "era": "modern-and-17c",
      "dates": "20th-21st c. / 17th c.",
      "epithet": "Priest and former pirate captain",
      "role_summary": "Confesses his youth in Cuba, pirate career, and return to the modern parish.",
      "physical_and_visual_motifs": "Cassock and parish rectory in the frame; sea boots, cutlass, and weathered coat at sea.",
      "dp_vs_narrative": "narrative_only",
      "status": "canonical",
      "major": true,
      "note": "Writes a candid yet evasive confession from an unnamed parish.",
      "locator": "Preface, Ch. 1-34",
      "refs": ["pf-preface", "pf-ch01"]
    }
  ],
  "unions": [
    {
      "id": "union-chris-novia",
      "partners": ["father-chris", "novia"],
      "kind": "marriage",
      "dates": "Caribbean years",
      "label": "married",
      "children": [],
      "certainty": "canonical",
      "note": "Chris marries Novia before discovering her disguises.",
      "locator": "Ch. 18",
      "refs": ["pf-ch01"]
    }
  ],
  "relationships": [
    {
      "id": "rel-chris-ignacio",
      "from": "father-chris",
      "to": "ignacio",
      "kind": "kin",
      "layer": "structural",
      "label": "brother",
      "certainty": "canonical",
      "note": "Ignacio appears in Havana and later in Veracruz.",
      "locator": "Ch. 1",
      "refs": ["pf-ch01"]
    }
  ],
  "tours": []
}
```

- `physical_and_visual_motifs` holds **non-visual textual descriptions** from the primary text (stature, scars, dress, heraldry, speech, mannerisms) to guide artists — never hex colors, pixel boxes, or SVG path strings.
- Never fold distinct disguised people, possessed hosts, or contested counterparts into `aliases`; model them as separate `entities[]` connected by typed `relationships[]` (`disguise`, `substitution`, `possession`, `memory-transfer`, `counterpart`, `composite`).

### 4. `geography.json`

Theaters, non-visual spatial topology, places, topological passages/breaks, and regions of interest.

```json
{
  "version": 1,
  "theaters": [
    {
      "id": "caribbean-main",
      "name": "The Caribbean & Spanish Main",
      "climate": "tropical",
      "scale_clues": "Days of sail between Cuba, Tortuga, Port Royal, and the Panamanian coast.",
      "elevation_layers": [
        {
          "id": "sea-level",
          "name": "Coastal ports & open sea",
          "relative_position": "surface",
          "description": "Harbors, cays, reefs, and fortified anchorage bays."
        }
      ],
      "lighting_and_atmosphere": "Bright trade-wind squalls, humid nights, lantern-lit decks.",
      "architectural_and_natural_motifs": "Whitewashed limestone forts, palm cays, coral shoals, timber careening beaches.",
      "note": "Real 17th-century Spanish Main joined to unnamed fictional cays.",
      "locator": "Ch. 1-34",
      "refs": ["pf-ch01"]
    }
  ],
  "places": [
    {
      "id": "havana",
      "name": "Havana",
      "aliases": ["La Habana"],
      "theater": "caribbean-main",
      "kind": "port",
      "estimated": false,
      "visited_in_text": true,
      "within": null,
      "major": true,
      "real_geo": { "lat": 23.1367, "lon": -82.3589, "basis": "Real Cuban capital port" },
      "spatial_clues": "Northwestern Cuban harbor facing the Florida Straits.",
      "material_and_architectural_description": "Walled stone port, harbor fortress, taverns, and parish churches.",
      "note": "Chris leaves the monastery for Havana and seeks his brother there.",
      "locator": "Ch. 1-2",
      "refs": ["pf-ch01"]
    }
  ],
  "connections": [
    {
      "id": "conn-monastery-havana",
      "from": "Monastery",
      "to": "Havana",
      "mode": "land",
      "directed": false,
      "duration_or_distance": "Walk through the Cuban countryside",
      "note": "Chris walks out the monastery gate onto an altered road.",
      "locator": "Ch. 1",
      "refs": ["pf-ch01"]
    }
  ],
  "regions_of_interest": [
    {
      "id": "reg-cuba-straits",
      "name": "Cuba & Florida Straits",
      "theater": "caribbean-main",
      "place_ids": ["havana"],
      "description": "Opening monastery, Havana harbor, and final return flight corridor.",
      "locator": "Ch. 1, Ch. 34",
      "refs": ["pf-ch01"]
    }
  ]
}
```

- `real_geo` (`{ lat, lon, basis? }`) is permitted **ONLY** for genuine Earth latitude (`-90..90`) and longitude (`-180..180`). Invented worlds omit `real_geo` entirely and encode relative bearings, march days, elevation ordering, and containment in `spatial_clues`, `within`, `elevation_layers`, and `connections`.
- `connections[]` records pure topological passages (`from`, `to`, `mode`, `directed`, `traveler_names`, `break`) with **zero** polyline bends (`via` belongs solely in the visual renderer).

### 5. `itineraries.json`

Ordered per-volume spatial routes and scene-level visits.

```json
{
  "version": 1,
  "books": [
    {
      "id": "pirate-freedom-vol1",
      "work_id": "pirate-freedom",
      "title": "Pirate Freedom",
      "unit": "book",
      "series": "Pirate Freedom",
      "limits": "All 36 units from the Preface through the Glossary.",
      "sheet_ids": ["pirate-freedom"],
      "routes": [
        {
          "name": "Chris (Captain Chris / Father Chris)",
          "traveler_id": "father-chris",
          "role": "protagonist",
          "major": true,
          "aliases": ["Captain Chris", "Christopher"],
          "members": [],
          "time": "Boyhood through pirate career and return",
          "note": "Unbroken arc from Cuba across the Caribbean, Panama, and the modern parish.",
          "refs": ["pf-preface", "pf-ch01"],
          "visits": [
            {
              "id": "chris/havana-arrival",
              "place": "Havana",
              "label": "Leaves the monastery",
              "locator": "Ch. 1, pp. 17-22",
              "note": "Chris walks out of the monastery and finds himself in seventeenth-century Cuba.",
              "refs": ["pf-ch01"],
              "cross_links": [
                {
                  "label": "Gate crossing on the timeline",
                  "hash": "#pirate-freedom-timeline?event=pf-gate"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

- Every `visit.note` must narrate an actual scene in original prose (`< 45` words, `< 12` consecutive source words); never use templated filler.
- Every `visit.id` uses `<route-slug>/<visit-slug>` matching Mythograph’s stable deep-link identity.

### 6. `chronology.json`

Triple-axis chronology (`reading_order`, `story_order`, `calendar_date`), eras, tracks, spans, frame interruptions, causal/temporal links, calendar seams, and timeline tours.

```json
{
  "version": 1,
  "calendar_basis": "Internal chapter sequence anchored to 17th-century Caribbean and 20th/21st-century parish markers.",
  "uncertainty_note": "No explicit calendar year is stated for the monastery crossing; return loop stays open.",
  "travel_note": "Follow reading order against story order to separate the parish frame from the sea memoir.",
  "refs": ["pf-preface", "pf-ch01"],
  "calendar_seams": [
    {
      "id": "seam-lesage-years",
      "title": "Lesage’s missing years",
      "description": "Lesage’s reported ages and dates do not align across Tortuga and Panama.",
      "certainty": "canonical",
      "locator": "Ch. 33",
      "refs": ["pf-ch01"]
    }
  ],
  "eras": [
    {
      "id": "era-frame",
      "label": "Modern parish frame",
      "dates": "Late 20th / early 21st c.",
      "kind": "era",
      "t0": 0,
      "t1": 10
    }
  ],
  "tracks": [
    {
      "id": "track-frame",
      "label": "Parish confession",
      "kind": "personal"
    }
  ],
  "spans": [
    {
      "id": "span-sea-career",
      "label": "Sea voyages",
      "track": "track-frame",
      "t0": 10,
      "t1": 80,
      "kind": "voyage",
      "books": ["Pirate Freedom"],
      "note": "Chris rises from sailor to captain across the Spanish Main.",
      "locator": "Ch. 3-32",
      "refs": ["pf-ch01"]
    }
  ],
  "events": [
    {
      "id": "pf-preface",
      "name": "Rectory confession",
      "reading_order": 1,
      "story_order": 37,
      "calendar_date": "Writing present",
      "t": 1,
      "era": "era-frame",
      "track": "track-frame",
      "kind": "revelation",
      "certainty": "canonical",
      "books": ["Pirate Freedom"],
      "major": true,
      "note": "Father Chris begins his manuscript and admits killing a man.",
      "locator": "Preface, pp. 13-15",
      "refs": ["pf-preface"]
    }
  ],
  "frame_interruptions": [
    {
      "id": "fi-preface",
      "unit": "u01-preface",
      "locator": "Preface, pp. 13-15",
      "writing_venue": "Unnamed parish rectory",
      "summary": "Chris introduces the manuscript and defends his memory.",
      "interrupts_event_id": "pf-preface",
      "refs": ["pf-preface"]
    }
  ],
  "links": [
    {
      "id": "lnk-preface-michet",
      "from": "pf-preface",
      "to": "pf-ch13-michet",
      "kind": "foreshadow",
      "label": "echoed killing",
      "certainty": "inferred",
      "books": ["Pirate Freedom"],
      "note": "The preface murder echoes Michet’s death at sea.",
      "locator": "Preface; Ch. 13",
      "refs": ["pf-preface"]
    }
  ],
  "tours": []
}
```

- Every event records `reading_order`, `story_order`, and optional `calendar_date` (plus semantic numeric time coordinate `t` when ordered along a timeline axis — never pixel `x` or `y`!).
- Authorial timeline contradictions are preserved explicitly in `calendar_seams[]` rather than silently invented away.

### 7. `structures.json`

Non-spatial analytical structures: custody chains, epistemic threads, hypotheses, world mechanics/emblem motifs, clickable diagram items, relational links, interactive presets, and curated board/diagram tours.

```json
{
  "version": 1,
  "custody_chains": [
    {
      "id": "cust-santa-sabina",
      "item_name": "San Vincente de Zaragozza -> Santa Sabina de Roma",
      "category": "vessel",
      "origin_locator": "Ch. 15",
      "transitions": [
        {
          "from_holder": "Spanish captain",
          "to_holder": "Captain Chris",
          "event": "captured and renamed",
          "locator": "Ch. 15-16",
          "note": "Captured at sea and renamed for Sabina.",
          "refs": ["pf-ch01"]
        }
      ],
      "final_state": "Lost in Pacific campaign",
      "refs": ["pf-ch01"]
    }
  ],
  "epistemic_threads": [
    {
      "id": "ep-preface-murder",
      "title": "Who Chris killed before writing",
      "kind": "narrator_omission",
      "tier": "inferred",
      "planted_locator": "Preface, p. 13",
      "payoff_locator": "Ch. 13; Ch. 34",
      "surface_claim": "Chris admits one killing without naming the victim.",
      "textual_evidence": "Parallel phrasing connects the confession to Michet and the final departure.",
      "refs": ["pf-preface"]
    }
  ],
  "hypotheses": [
    {
      "id": "open-return",
      "label": "Open flight return",
      "default": true,
      "note": "The text leaves Chris’s intended return to Cuba unverified.",
      "locator": "Ch. 34",
      "refs": ["pf-ch01"]
    }
  ],
  "systems_and_motifs": [
    {
      "id": "motif-ship-ledger",
      "name": "Captured vessels and renaming trail",
      "category": "material_emblem",
      "textual_mechanics": "Each hull marks a phase of Chris’s rise from crewman to commander.",
      "material_and_emblem_description": "Caravel, brigantine, bark, and flagship hulls with pennants and rigging silhouettes.",
      "locator": "Ch. 3-32",
      "refs": ["pf-ch01"]
    }
  ],
  "items": [
    {
      "id": "cl-preface-michet",
      "name": "Preface confession",
      "title": "The unnamed killing",
      "text": "Confessed before the voyage begins",
      "category": "clue",
      "books": ["Pirate Freedom"],
      "hypothesis_ids": ["open-return"],
      "note": "Chris opens his manuscript by admitting a murder without naming who died.",
      "locator": "Preface, pp. 13-15",
      "refs": ["pf-preface"]
    }
  ],
  "links": [],
  "presets": [],
  "tours": []
}
```

### 8. `sheets/<sheet-id>.json`

Per-sheet non-visual view specification selecting semantic IDs and filters from the group’s domain files.

```json
{
  "version": 1,
  "sheet_id": "pirate-freedom",
  "group": "pirate-freedom",
  "title": "Pirate Freedom",
  "name": "The Caribbean & Spanish Main",
  "subtitle": "Voyages, ports, and unexplained leaps",
  "kicker": "Gene Wolfe",
  "author": "Gene Wolfe",
  "category": "Literary & historical",
  "companion": "pirate-freedom",
  "brief": "pirate-freedom",
  "reader_question": "Where does Chris actually sail across the seventeenth-century Spanish Main, and where does the narrative break?",
  "recommended_form": "land",
  "note": "Real Caribbean ports sit at their historical coastlines while fictional cays and battle positions remain marked as estimates.",
  "sources": ["pf-preface", "pf-ch01"],
  "scope": {
    "theater_ids": ["caribbean-main"],
    "place_ids": ["havana"],
    "connection_ids": ["conn-monastery-havana"],
    "region_ids": ["reg-cuba-straits"],
    "book_ids": ["pirate-freedom-vol1"]
  }
}
```

Every ID listed under `scope` (`theater_ids`, `place_ids`, `connection_ids`, `region_ids`, `entity_ids`, `house_ids`, `era_ids`, `track_ids`, `span_ids`, `event_ids`, `item_ids`, `hypothesis_ids`, `custody_chain_ids`, `epistemic_thread_ids`, `system_ids`, `preset_ids`) is referentially checked against the group’s domain JSON files by `tools/check-sources.js`.

---

## Forbidden Visual Keys & Patterns

`tools/kit/source.js` (`FORBIDDEN_VISUAL_KEYS` + `validateNonVisualTree`) and `tools/check-sources.js` recursively reject every visual key and value pattern below anywhere inside `sources/<group>/**/*.json`:

| Category | Forbidden Keys | Why Forbidden (Belongs in Renderer) |
| --- | --- | --- |
| **Pixel Coordinates & Boxes** | `at`, `box`, `x`, `y`, `x0`, `x1`, `y0`, `y1`, `xLeft`, `xRight`, `yTop`, `yBottom`, `w`, `h`, `width`, `height`, `left`, `right`, `top`, `bottom`, `r`, `radius`, `via`, `points`, `offset`, `angle`, `anchors` | Plate layout coordinates on the `1400 × 960` canvas. Real Earth geography uses `real_geo: { lat, lon }` only. |
| **SVG Paths & Curves** | `d`, `path`, `curve`, `bend`, `viewBox`, `svg` | Vector curve instructions and SVG viewport definitions. |
| **Map & Elevation Layers** | `coast`, `lakes`, `forests`, `deserts`, `marshes`, `rivers`, `ridges`, `hills`, `roads`, `blocks`, `structures`, `lines`, `clouds`, `vessels`, `objects`, `strata`, `ships`, `horizon`, `scale` | Drawn vector polygons, polylines, sprites, terrain strata, and scale bars. Use `elevation_layers`, `scale_clues`, `structure_ids`, `custody_chains`, and `items` semantically. |
| **Plate Chrome & Framing** | `vignettes`, `panels`, `bands`, `cartouche`, `compass`, `preview`, `layout`, `styles`, `axis`, `axisId`, `ticks`, `secondaryTicks`, `levels`, `allLevels`, `busY`, `cell`, `gap`, `flip` | Visual containers, thumbnails, title plaques, compass roses, and pixel-positioned tier catalogs. |
| **Color, Ink & Typography** | `color`, `tint`, `fill`, `stroke`, `weight`, `dash`, `solid`, `dotted`, `hatch`, `size`, `font`, `fontSize`, `fontFamily`, `opacity`, `alpha`, `fillOpacity`, `strokeWidth`, `strokeDasharray`, `shape`, `badge`, `mark`, `arrow`, `align` | Pigment tokens, stroke patterns, font sizes, and diagram mark primitives. |
| **Zoom, Theme & Projection Switches** | `minZoom`, `symbolScale`, `preferDark`, `night`, `survey`, `polar`, `side`, `bridge`, `crossRow`, `pinLabel`, `labelAt`, `channel`, `shortLabel`, `orderSegment`, `segment`, `breakGap`, `topChannelHeight`, `bottomChannelHeight`, `logKnee`, `breakAfter`, `onFocus` | Renderer zoom thresholds, theme toggles, label side offsets, and timeline projection geometry. |

### Forbidden Value Patterns

In addition to keys, `validateNonVisualTree` rejects:
- **Inline SVG path strings:** Any string matching SVG move/draw commands (e.g. `"M 10 20 L 30 40 Z"`, `"M0,0 C10,20 30,40 50,60"`).
- **Inline SVG/HTML tags:** `<svg ...>`, `<path ...>`, `<polygon ...>`, `<circle ...>`, `<rect ...>`, etc.
- **Literal CSS color values:** Standalone hex colors (`"#a5583f"`, `"#333"`, `"#11223344"`, excluding semantic `"hash"` fields) and `rgb(...)` / `rgba(...)` / `hsl(...)` strings.
- **Invalid `real_geo` payloads:** Any `real_geo` object whose `lat` is outside `[-90, 90]`, whose `lon` is outside `[-180, 180]`, or that carries pixel-coordinate fields.
- **Private corpus leaks:** Local filesystem paths, raw ebook filenames (`.epub`, `.mobi`, `.azw`, `.azw3`, local `.pdf`), and raw 64-character SHA-256 hashes.

### Legitimate Semantic Keys (Explicitly Allowed)

Standard literary and relational keys — including `id`, `name`, `title`, `subtitle`, `kicker`, `label`, `text`, `kind`, `note`, `locator`, `refs`, `from`, `to`, `mode`, `certainty`, `status`, `era`, `world`, `house`, `within`, `major`, `aliases`, `forms`, `members`, `stops`, `visits`, `books`, `routes`, `events`, `links`, `spans`, `tracks`, `eras`, `hypotheses`, `presets`, `tours`, `items`, `entities`, `unions`, `relationships`, `places`, `connections`, `theaters`, `provenance`, `real_geo` (`lat`, `lon`), `t`, `t0`, `t1`, `reading_order`, `story_order`, `calendar_date`, `directed`, `break`, `lead`, `dates`, `scope` — are explicitly permitted.

---

## Pure Renderer Contract (`tools/generators/<group>/*.js`)

For every `"separated"` group in `sources/registry.json`:

1. **Import `tools/kit/source.js`:** Every group’s generator entry point (`tools/generators/<group>.js` or modules under `tools/generators/<group>/*.js`) loads semantic data via `loadSourceGroup(group)` / `loadSheetSource(group, sheetId)` and resolves citations via `buildSourceIndex(groupData, citeIds)`.
2. **Zero hardcoded literary data in renderers:** Place names, character bios, dates, notes, locators, visits, events, hypotheses, and citations MUST come from `sources/<group>/`. Renderers map semantic IDs to visual positions (`POS[placeId]`, `CARD_BOX[itemId]`, `NODE_AT[entityId]`), geometry builders (`tools/kit/shapes.js`, `figures.js`, `buildings.js`, `board.js`), palettes, and `minZoom` tiers.
3. **100% rendered traceability:** `node tools/check-sources.js` verifies that every rendered `places.settlements` / `places.estimates` key, every `route.name` and `visit.id` across `map.books[]`, every genealogy `node.id`, every timeline `event.id`, and every clickable diagram mark (`id` + `note`) traces back to `sources/<group>/`.
4. **Orthogonal visual iteration:** Designers and agents iterating on visual craft edit ONLY `tools/generators/<group>/*.js` and re-run the generator + visual QA (`tools/preview.py`, `tools/review.js`) — never touching `sources/<group>/` unless a literary fact is genuinely wrong or missing.

```js
const { loadSheetSource, buildSourceIndex } = require("../../kit/source");

const { group, sheet } = loadSheetSource("pirate-freedom", "pirate-freedom");
const src = buildSourceIndex(group, sheet.sources);
// src.list -> Track B citation strings for geography.json
// src.refs(["pf-ch01"]) -> [1]
```

---

## Over-Extraction Default & Source-Revisit Feedback Loop

### Over-Extraction Principle

During cold-room Stage 1–2.5 extraction, **err on the side of extracting too much rather than too little** from primary texts:
- Capture complete character rosters (including minor recurring actors and solo companion paths), short-leg / intra-building transitions, explicit vertical/containment topology (`spatial_topology`), physical/architectural/lighting/emblem prose (`material_culture_and_motifs`), world mechanics (`world_systems_and_rules`), and unresolved calendar contradictions (`calendar_seams`).
- Rich non-visual sources allow multiple rounds of visual craft improvement without ever returning to the primary text.

### Source-Revisit Feedback Loop

Whenever a visual craft iteration **does** require returning to the primary text in `$CORPUS_DIR` for a missing literary fact (for example, roof material for a cutaway, heraldic colors described in prose, an exact door adjacency, or a companion’s intermediate stop):

1. **Enrich `sources/<group>/`** — add the verified fact with its primary citation to the appropriate domain JSON under `sources/<group>/` and log the revision in `sources/<group>/manifest.json` `revisions[]`. **Never** hardcode the fact inside `tools/generators/<group>/*.js`.
2. **Log the gap class** — append a structured entry to [`research/plans/cold-room/EXTRACTION-GAPS.md`](../research/plans/cold-room/EXTRACTION-GAPS.md) naming the missing category of detail and why visual craft needed it.
3. **Promote upstream** — update [`research/plans/cold-room/templates/01-chapter-evaluation.md`](../research/plans/cold-room/templates/01-chapter-evaluation.md) and this specification (`docs/sources.md`) so all future cold-room extractions capture that class of detail automatically on the first pass.

---

## Validation Commands

```sh
node tools/check-sources.js                      # validate all separated groups in sources/registry.json
node tools/check-sources.js --group <group-id>   # validate one group (auto-validates pending groups once sources/<group>/ exists on disk)
node tools/check-sources.js --group <id> --strict # fail even if a pending group has no sources/<group>/ directory yet
node tools/check-sources.js --json               # machine-readable validation report
make check-sources                               # Makefile alias (also wired into make check-register / make check)
```
