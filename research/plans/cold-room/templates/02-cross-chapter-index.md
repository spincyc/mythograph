# Template 02 — Master Sequencing & Cross-Chapter Index

Stage 2 transforms the isolated atomic unit files (`u01`..`uNN`) into a single reconciled **cross-chapter relational graph** before a single pixel or Mythograph JSON line is authored.

Deliverables in the private corpus repository:
- `$CORPUS_DIR/extractions/<group>/cold-room/aliases.json` *(Stage 1.5 canonical entity alias map)*
- `$CORPUS_DIR/extractions/<group>/cold-room/cross-index.json`
- `$CORPUS_DIR/extractions/<group>/cold-room/cross-index.md`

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

**Stage 2 Gate:** Every single narrative unit (`u01..uNN`) must participate in at least one Matrix 1 sequence entry AND at least one cross-chapter link (unless truly isolated front/back matter). Zero unresolved contradictions between atomic chapter files may survive into Stage 3.
