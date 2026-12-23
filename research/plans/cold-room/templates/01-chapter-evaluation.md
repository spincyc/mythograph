# Template 01 — Atomic Per-Chapter Evaluation

> **Kept as a record. Do not follow it.** [docs/algorithm.md](../../../../docs/algorithm.md) replaced this page on 23 December 2026.

Use this template for **every single structural unit** of a book (`Preface`, `Prologue`, `Ch. 1`..`Ch. N`, `Epilogue`, `Appendix`, `Glossary`). **Never combine two chapters into one file.**

Write two sibling files per unit in the private corpus repository:
- `$CORPUS_DIR/extractions/<group>/cold-room/chapters/uNN-<unit>.json`
- `$CORPUS_DIR/extractions/<group>/cold-room/chapters/uNN-<unit>.md`

---

## Cold-Room Rules for Chapter Evaluators

1. **Read zero legacy Mythograph files.** Do not open `spincyc/mythograph/data/**`, `research/**`, or prior crawl outputs. Read only the unit's primary text from `books/<group>/<work_id>/paragraphs.jsonl` and `chapters/`.
2. **Read every single paragraph (respecting word budgets).** Dump the unit from `paragraphs.jsonl` annotated with `[p=<p>, pp.<page>]` (or `[p=<p>]` for unpaginated EPUBs — leave `page` as `null`, never fabricate print page numbers) and evaluate from paragraph 1 through the final paragraph. Every evaluator lane MUST stay `<= 22,000` words AND `<= 6` units; mega-chapters `> 22,000` words get a standalone lane, and units `> 30,000` words (or single-unit novellas) are read in sequential `<= 16,000`-word scene-break paragraph windows merged into one validated `uNN-<unit>.json`.
3. **Preserve exact text spellings & Dramatis Personae provenance.** Record place, ship, warren, faction, and character names exactly as spelled in the primary text. Tag authorial *Dramatis Personae*, *Proper Names*, and *Glossary* units with `"unit_source": "dp_glossary"` (vs. `"narrative_unit"`) so Stage 2 catches DP omissions, misdirections, and post-story spoilers.
4. **Separate fact from narrator spin.** When a first-person or limited narrator rationalizes, contradicts a prior memory, omits an interval, or reveals an anachronism unintentionally, record both `what_narrator_says` (surface framing) and `what_text_signals` (underlying textual clue).
5. **No verbatim bloat & strict field names.** Summarize in crisp original prose (`< 10` consecutive source words); quote only exact 1–4 word proper nouns, ship names, foreign terms, or key slang clues. Use the exact schema keys below (`item` — never `name` — inside `objects_vessels_custody`; `{ "callbacks_to_earlier": [...], "forward_hooks": [...] }` object — never a flat array — for `cross_chapter_hooks`; strict enums `"present" | "mentioned"`, `"visited" | "mentioned"`, `"canonical" | "inferred" | "disputed" | "false-belief"`).
6. **Over-Extraction Default (Non-Visual Richness):** Err on the side of extracting too much structured literary detail rather than too little so Stage 4 visual craft iterations never have to reopen primary texts (see [`docs/sources.md`](../../../../docs/sources.md) and [`EXTRACTION-GAPS.md`](../EXTRACTION-GAPS.md)). Record minor named characters, solo companion movements, intra-building short legs (stairs, doors, courtyards, portals), relative vertical/containment topology (`spatial_topology`), material-culture/architecture/lighting/emblem prose (`material_culture_and_motifs`), and explicit world mechanics (`world_systems_and_rules`) in plain non-visual prose — never pixel coordinates, hex colors, or SVG paths.

---

## Canonical JSON Schema (`uNN-<unit>.json`)

```json
{
  "unit_id": "ch01",
  "unit_number": 2,
  "title": "Chapter 1: <Exact Title>",
  "page_start": 17,
  "page_end": 25,
  "paragraph_start": 1,
  "paragraph_end": 115,
  "narrator_frame": {
    "writing_location": "Explicit writing venue/context if stated, else null",
    "frame_interruptions": [
      {
        "p": 1,
        "page": 17,
        "summary": "What the framing narrator interjects, revises, or reveals about the writing present"
      }
    ]
  },
  "temporal_anchors": {
    "story_era": "Primary era label for this unit's main action",
    "elapsed_time_stated": "Explicit ages, days, weeks, months, years, seasons, or hours mentioned",
    "historical_or_anachronistic_markers": [
      {
        "marker": "Concrete historical event, technology, slang, or liturgical shift",
        "p": 1,
        "page": 17,
        "significance": "How it brackets calendar time or signals a time-seam"
      }
    ],
    "sequence_notes": "Continuous from prior unit, explicit flashback/flash-forward, unmeasured gap, or unexplained temporal break"
  },
  "scenes": [
    {
      "scene_id": "ch01-s01",
      "order": 1,
      "title": "Short concrete scene title (<= 7 words)",
      "p_start": 1,
      "p_end": 8,
      "page_start": 17,
      "page_end": 18,
      "location": "Exact place/ship/room name",
      "participants": ["Exact character names present"],
      "summary": "1-2 plain sentences stating who does what and why it matters.",
      "epistemic_tier": "canonical | inferred | disputed | false-belief",
      "epistemic_note": "Optional note when narrator spin, omission, or mistake applies"
    }
  ],
  "places": [
    {
      "name": "Exact place spelling",
      "aliases": [],
      "kind": "settlement | region | island | sea | building | ship_position | landmark | road | off_map",
      "real_or_fictional": "real | fictional | uncertain",
      "visited_or_mentioned": "visited | mentioned",
      "spatial_clues": "Exact compass bearings, distances, sail days, coastal landmarks, or interior layout clues",
      "p": 1,
      "page": 17
    }
  ],
  "movements": [
    {
      "travelers": ["Exact names"],
      "from": "Origin",
      "to": "Destination",
      "mode": "foot | cart | ship | boat | horse | flight | unknown_break",
      "vessel": "Ship/boat name if applicable, else null",
      "duration_or_distance": "Stated duration or distance, else null",
      "continuous_or_break": "continuous | compressed | unexplained_break",
      "p_start": 1,
      "p_end": 5,
      "page_start": 17,
      "page_end": 18,
      "note": "Concrete transit facts"
    }
  ],
  "characters": [
    {
      "name": "Exact name or role-title",
      "aliases_or_guises": [],
      "role_in_chapter": "Concrete occupation/role in this unit",
      "presence": "present | mentioned",
      "status_change": "none | introduced | injured | killed | captured | freed | promoted | disguised | unmasked | vanished | married",
      "physical_or_speech_clues": "Height, hands, accent, languages, scars, clothing, slang, odd behavior",
      "first_p": 1,
      "first_page": 17
    }
  ],
  "relationships": [
    {
      "from": "Entity A",
      "to": "Entity B",
      "kind": "kinship | marriage | romance | mentor | command | crew | oath | enmity | disguise | identity_clue | ownership | patron | confession",
      "certainty": "canonical | inferred | disputed | false-belief",
      "evidence": "What this unit specifically proves or suggests",
      "p": 1,
      "page": 17
    }
  ],
  "objects_vessels_custody": [
    {
      "item": "Exact ship, weapon, money, document, clothing, animal, or clue object",
      "category": "vessel | weapon | money | document | clothing | clue_object | animal | provision",
      "event": "introduced | renamed | transferred | stolen | paid_for | lost | destroyed | used_as_clue",
      "from_holder": "Previous holder or null",
      "to_holder": "New holder or null",
      "details": "Specs, armament, rig, renaming, inscription, or clue significance",
      "p": 1,
      "page": 17
    }
  ],
  "epistemic_audit": [
    {
      "claim_or_clue": "Short title",
      "kind": "narrator_lie | rationalization | memory_revision | unexplained_anachronism | identity_clue | moral_blindspot | omitted_interval | frame_leak",
      "tier": "canonical | inferred | disputed | false-belief",
      "what_narrator_says": "Surface claim or omission",
      "what_text_signals": "Concrete textual clue or contradiction",
      "p": 1,
      "page": 17
    }
  ],
  "cross_chapter_hooks": {
    "callbacks_to_earlier": [
      {
        "target_hint": "Earlier event, person, or object referenced",
        "how": "How this unit revisits, explains, or contradicts it",
        "p": 1,
        "page": 17
      }
    ],
    "forward_hooks": [
      {
        "hook": "Unexplained detail, promise, disguise, object, or disappearance planted for later payoff",
        "p": 1,
        "page": 17
      }
    ]
  },
  "spatial_topology": [
    {
      "place": "Room, citadel, realm, or landmark",
      "relation": "above | below | inside | adjacent | portal_to | stair_to | road_to | across_water_from",
      "target_place": "Connected or containing place",
      "vertical_or_containment_note": "Relative elevation, floor level, containment, or threshold/dilation cue",
      "traversal_mode": "foot | stair | door | boat | portal | climb | unverified_break",
      "p": 1,
      "page": 17
    }
  ],
  "material_culture_and_motifs": [
    {
      "subject": "Building, landscape, vessel, emblem, creature, garment, or document",
      "category": "architecture | natural_terrain | lighting_atmosphere | clothing_gear | vessel_craft | heraldry_emblem | fauna_flora",
      "description": "Concrete textual details (stone, timber, roof pitch, masonry, rigging, wax seal, foliage, anatomy) in plain prose — zero pixel/SVG guesses",
      "lighting_and_atmosphere": "Light source, weather, time of day, shadow/glow cues if stated, else null",
      "heraldry_or_emblem": "Named badge, crest, seal, or recurring physical motif if stated, else null",
      "p": 1,
      "page": 17
    }
  ],
  "world_systems_and_rules": [
    {
      "system": "Magic system, Fae/Warren rules, time-dilation law, oath/boon logic, memory-transfer, or epistolary/institutional rule",
      "mechanic_or_rule": "How the text shows this rule operating in this unit",
      "cost_or_constraint": "Explicit limit, price, vulnerability, or prerequisite",
      "exceptions_or_seams": "Contradictions, edge cases, or narrator uncertainty if any, else null",
      "p": 1,
      "page": 17
    }
  ]
}
```

> [!NOTE]
> **Backward-Compatible Additive Fields:** `spatial_topology`, `material_culture_and_motifs`, and `world_systems_and_rules` are **additive** top-level fields. Existing validated 17-key Stage 1 unit JSONs remain valid under `validate_cold_room.py`, while **all new Stage 1 extractions MUST emit all three additive arrays** (using `[]` only when a short preface/glossary genuinely introduces none) so Stage 2.5 populates `sources/<group>/` completely on the first pass.

---

## Companion Markdown Outline (`uNN-<unit>.md`)

1. **Header & Frame:** Unit ID, title, pages, paragraph range, writing-present interruptions.
2. **Ordered Scene Sequence:** Compact numbered table (`Order | Scene | Pages / ¶ | Location | Participants | Concrete Action | Epistemic Note`).
3. **Spatial Movements & Geography:** Every transit leg, bearing, duration, and break.
4. **Cast & Relationships:** Every present/mentioned named figure, status change, physical/speech clue, and relationship shift.
5. **Vessels, Objects & Custody:** Every ship renaming/capture, weapon, money/hoard, document, or clue object handoff.
6. **Epistemic Audit & Cross-Chapter Hooks:** Narrator blindspots, lies, anachronisms, callbacks, and forward hooks.
7. **Topology, Material Culture & World Systems (Over-Extraction):** Relative vertical/containment links, intra-building paths, architectural/lighting/emblem prose, and world-system mechanics feeding `sources/<group>/`.

---

## Automated Completion Gate (Stage 1)

Before moving to Stage 1.5 / Stage 2 (and after **each** book in a multi-book series), run `python3 "$CORPUS_DIR/tools/validate_cold_room.py" --strict-enums --book-dir ... --chapters-dir ...` asserting:
- Count of unit JSON files equals non-empty `paragraphs.jsonl` unit count (100%).
- Every JSON parses cleanly, contains all 17 core required top-level keys (plus the 3 additive over-extraction keys `spatial_topology`, `material_culture_and_motifs`, `world_systems_and_rules` on all new extractions), and uses strict enum values (`presence`, `visited_or_mentioned`, epistemic tiers).
- Every `p`, `p_start`, `p_end`, `first_p` and non-null `page`, `page_start`, `page_end`, `first_page` lies inside that unit's exact bounds in `paragraphs.jsonl`.
- Every narrative chapter has `>= 2` scenes (unless a short epigraph, preface, glossary, or epilogue); mega-chapters (`> 22,000` words) log their internal paragraph-window coverage cleanly.
