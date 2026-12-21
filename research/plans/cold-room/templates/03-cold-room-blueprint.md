# Template 03 — Cold-Room Artifact Blueprint & Chapter-Coverage Contract

Execute Stage 3 **strictly from `cross-index.json` and `cross-index.md`**, with zero reference to any pre-existing Mythograph sheets, legacy generators, or pre-crawl web summaries.

Deliverable: `$CORPUS_DIR/extractions/<group>/cold-room/blueprint.md`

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
- **Geographic Map (`land` / `elevation` / `stars`):**
  - Every settlement pin is visited by at least one route; reference-only landmarks belong in `places.details`.
  - Every recurring traveler/group route traces **all** verified multi-chapter stops (not a truncated mid-book slice) and models unexplained reappearances strictly as `break` passages.
  - Fictional sites, sea-battle grounds, and off-map approaches sit explicitly in `estimates`.
  - Use Natural Earth vectors (for real-world settings) ONLY as raw base coastlines; author every place, passage, route, visit, and citation freshly from Stage 2.
- **Lineage / Cast / Mask Network (`genealogy`):**
  - Build the cast roster from Matrix 2 (real recurring characters + verified disguises/roles), NOT from abstract meta-concepts (`reader`, `book`, `loot`).
  - Use `forms` and `capsules` for one person's roles/aliases rather than bloating the canvas with 5–10 extra meta-cards when real characters are missing!
  - Separate `canonical`, `inferred`, `disputed`, and `false-belief` edges cleanly; guarantee `0` card piercings and `0` crossings at 1x zoom.
- **Chronology (`timeline:cycle` / `warp` / `braid` / `chronicle` / `clock`):**
  - Derive event sequence directly from Matrix 1 (Triple Sequence), covering **all four phases** plus framing interruptions and retrospective corrections.
  - Every route visit carries fresh, route-perspective prose (`0%` duplicate notes against `events[].note`).
  - Never close an open/unnarrated time loop (`closedLoop: false`, `closed: false`).
- **World-Native Analytical Board (`diagram:board` v2) — When Justified:**
  - Justified whenever the Stage 2 Cross-Index reveals a rich cross-chapter **epistemic / unreliable-confession / clue-custody / ship-and-ledger** structure that neither a map, family tree, nor timeline can show side-by-side (e.g., juxtaposing narrator surface claims vs. contradicting chapter clues, ship capture/renaming custody chains, and interactive contested-hypothesis toggles!).
  - Every mark is clickable, carries an exact primary chapter+page locator, and links cleanly across sibling sheets (`#sheet?event=...`, `#sheet?node=...`, `#sheet?visit=...`).

---

## 3. Mandatory 100% Chapter-Coverage Matrix

Before writing a single line of generator code, prove that **every single unit (`u01..uNN`)** is represented across the planned sheet suite:

| Unit | Title | Map (`places` / `visits`) | Genealogy (`nodes` / `edges`) | Timeline (`events` / `links`) | Board / Diagram (`marks` / `claims`) | Covered? |
| --- | --- | --- | --- | --- | --- | --- |

**Hard Exit Gate for Stage 3:**
- **>= 95% of narrative units** (target: **100%**) have at least one dedicated, primary-cited artifact target.
- Every major cross-chapter thread in Matrix 5 (Epistemic & Mystery Cross-Index) has an explicit visual home.
- Zero legacy `data/<sheet>/` files or pre-crawl dossiers are cited as design inputs.

---

## 4. Engine & Visual Micro-Checklist (Before Authoring Stage 4)

Check these Mythograph engine and gate constraints upfront to avoid avoidable compile/review loops:

- **Earth map coordinates (`land`):** Inspect Natural Earth coastline bounds (`land-base.json`) and mathematically project real lat/lon onto the plate before writing `places.json` — never eyeball island or port positions.
- **Title tuples (`places.titles`):** Tuple order is `[x, y, angle, size, kind]` (angle precedes size).
- **Undirected passages (`passages.json`):** Keep one entry per undirected pair (`A -> B`); duplicate reverse pairs trigger ambiguous-passage validation errors.
- **Analytical boards (`diagram:board` v2):**
  - Keep card `title` and `name` concise (`<= 7` words) to pass `review.js`'s `Long caption` rule.
  - Keep `cartouche` cleanly inside the plate frame (`y >= 92` with `>= 6px` parchment clearance above the top band).
  - Conditional styling field `when` must be an object (e.g., `{ hypothesis: "closed-loop", ... }`), not an array.
- **Hardened Wave 0 `review.js` gates (all sheets must return `[]`):**
  - Zero zoom-1 genealogy orphan nodes and zero `Hidden genealogy edges` warnings.
  - Zero `Link through timeline label` vertical riser collisions; check all presets (including reading-order projection) for crossing leader elbows.
  - Zero exterior perimeter detours, card piercings, or cartouche-on-roof collisions.
- **Cross-sheet deep links:** Every `#sheet?event=...`, `#sheet?node=...`, `#sheet?item=...`, or `#sheet?visit=...` link must pass `node tools/lint-canon.js` with `0 errors`.
- **Interactive reader screenshots:** Capture Canvas2D land maps via `tools/world.py` (`ChromiumCDP`) rather than `--virtual-time-budget` so async Canvas2D plate rendering settles before screenshotting.
- **Public-repo hygiene:** Keep all public files (`research/plans/cold-room/`, `docs/`, `data/`, `tools/`) free of private corpus repo names and local paths (use `$CORPUS_DIR` in docs).
