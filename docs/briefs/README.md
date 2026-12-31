# Unified Museum-Print Visual Standard & Authoring Handbook

Every sheet across Mythograph belongs to **one coherent archival museum-print visual system** (`engine/styles/*.json`: **Parchment / Chronicle / Folio / Pedigree**, **Relief / Blueprint / Survey / Obsidian**, and monochrome **Ink**), engineered for both interactive reading and framed print reproduction at **A3, A2, A1, and 24×36**.

Read this handbook alongside [AGENTS.md](../../AGENTS.md), [the algorithm](../algorithm.md), [the four-tier form guide](forms.md), and [the drawing kit](../kit.md) before designing or drawing any sheet.

## Governing visual policy

1. **One unified museum-grade visual system (D1):**
   - Every plate shares the stock archival palettes, engraved typography, crisp margins, frame geometry, and clean structural hierarchy defined in [docs/styles.md](../styles.md).
   - **Retired approaches:** Do not build bespoke per-book aesthetic over-theming, dark-ground chiaroscuro storybook paintings (`horizon: 958` painted landscapes), axis-less painted timelines (`picture` mode), or per-book cartoon `cast.js`/`folk.js` character dioramas. Uniform archival card grids and consistent library layouts are strengths of a museum print series, never faults.
   - Base maps (`land`, `city`, `stars`) and clean architectural cutaways (`elevation`) remain **strictly reference-only at rest**. World phenomena (currents, barriers, fronts, zones, Canopy) toggle dynamically through `geography.overlays[]`, and character paths layer dynamically through unbroken solo `books[].routes` and `character_groups`.
2. **Four-tier canonical artifact hierarchy — strict production order (D2):**
   - **Tier 1 (`tier: "timeline"`) — 2D Multi-Axis Zoom-Resolution Timelines:** First in a new set for any work with chronology. For repairs see [step 5](../algorithm.md#5--draw). Multiple meaningful 2D axes (Story Time × Worlds/Realms, Reading Order, Geographic Theaters, Volumes, or Characters), progressive 3-tier semantic zoom (`1×` framed milestones + density rug → `1.6×` chapter/arc beats → `2.8×+` full scene detail), and **`place_ids[]` linkage for every located event** so side-by-side reader view highlights locations on paired Tier 2 map(s) with independent pan & zoom on both panes.
   - **Tier 2 (`tier: "atlas"`) — Maps, City Plans, Cutaways & Spatial Diagrams:** Strictly reference-only base plates in the shared museum style + dynamic `geography.overlays[]` + unbroken solo routes and `character_groups`. Paired side-by-side with Tier 1 timelines.
   - **Tier 3 (`tier: "relations"`) — Genealogies, Character Relations & Progressions:** Shared museum style covering canonical bloodlines, marriages, adoptions, succession, oaths/bonds, faction ties, and character/group progressions. Explicit bloodline pedigrees (`form: "genealogy"`) enforce the 60% descent/marriage/adoption/succession floor; broader character-relation and progression sheets (`tier: "relations"` with `relations`, `genealogy:relations`, or `diagram:*` forms) are not restricted to blood-only ties.
   - **Tier 4 (`tier: "structure"`) — Canonical Structural Elements of Works:** Strictly non-speculative systems grounded in text — magic systems, class/rank hierarchies, institutional rosters, calendars/almanacs, cosmologies, and object custody chains.
3. **No speculative visuals (D3):**
   - `"speculative"` tier is disallowed across schemas, compiler, checkers, and sheets.
   - Textual doubts, riddles, `epistemic_threads`, and `hypotheses` remain strictly archival inside `sources/<group>/structures.json`. No admitted visual sheet may scope `epistemic_thread_ids`, `hypothesis_ids`, or speculative hypothesis toggles.

## What good looks like

Open archival benchmarks and clean reference sheets before drafting. Two historic public-domain prints anchor the visual bar for information density and typographic clarity:

- **Charles Joseph Minard’s *Carte figurative* of the 1812 Russian campaign (1869):** carries six variables cleanly on one restrained archival sheet with zero decorative noise.
- **Joseph Priestley’s *Chart of Biography* (1765):** sets 2,000 lives on one crisp, measurable coordinate scale so patterns emerge immediately from structure rather than illustration.

Within Mythograph, inspect clean archival plates with `python3 tools/shots.py <id> --reader`:

| Reference sheet | Tier & form | What to match |
| --- | --- | --- |
| `treasure-island`, `dracula-map`, `wuthering-heights-map` | Tier 2 · `land` reference map | Strictly reference-only base cartography, crisp coastline/relief, clean typography, unbroken solo protagonist and companion routes layered dynamically |
| `sherlock-holmes`, `solar-nessus`, `solar-viron` | Tier 2 · `city` urban survey | Legible river/street spine, graded landmark hierarchy, clean reference-only plate with dynamic routes |
| `dune-genealogy`, `solar-cycle-genealogy` | Tier 3 · `genealogy` | Clear vertical/banded hierarchy, unified couples and drop lines, zoom-1 connectivity across bands (with standard-3 ≥11 type) |
| Structured multi-axis timelines (`timelineSheet`) | Tier 1 · `timeline` | Explicit 2D coordinate axes in Chronicle / Blueprint / Ink, 3-tier semantic zoom without label collisions, `place_ids[]` linkage for every located event to Tier 2 maps |
| Clean architectural cutaways & boards (`cutawaySheet`, `boardSheet`) | Tier 2 / Tier 4 | Shared Folio / Blueprint / Ink palette, crisp architectural walls/hatches or uniform museum cards, toggleable `geography.overlays[]`, zero resting story clutter |

Every new or rebuilt sheet needs eight qualities:

1. **Unified archival museum-print craft:** Reads as part of one curated, print-worthy Mythograph atlas across Parchment/Chronicle/Folio/Pedigree, Relief/Blueprint/Survey/Obsidian, and monochrome Ink at A3/A2/A1/24×36.
2. **Clear structural hierarchy in five seconds:** Axes, regions, bands, or architectural sections organize the page cleanly at framed-print distance before any small label is read.
3. **Strictly canonical and text-verified:** Every place, person, event, date, and link comes from `sources/<group>/` with chapter/locator evidence. Zero speculative sheets, zero invented geography passed off as fixed.
4. **Complete for a lover of the book:** Every major event, location, character route, lineage, or system is present under the names the text uses.
5. **Effortlessly legible across zoom tiers:** No colliding labels, no lines running through words or unrelated cards, no type at rest under 11 units (aim ≥15 for primary resting labels so laptop and print legibility stay crisp).
6. **Clean negative space and composition:** Balanced margins, purposeful grouping, and no empty unmotivated quarters or cluttered corners.
7. **Plain, concrete prose:** Two or three short present-tense sentences per note; no academic or workshop jargon; curly quotes.
8. **Built for the interactive reader:** Side-by-side Tier 1 timeline ↔ Tier 2 map place sync (`place_ids[]`), toggleable `geography.overlays[]`, unbroken solo routes (`routes[0]` protagonist + solo companions) and `character_groups`, working cleanly on desktop and phone.

## Before you start

Follow the branch rules in [AGENTS.md](../../AGENTS.md). Keep temporary files, previews, and scratchpads in `.scratch/`.

```sh
node --version                         # 26 or later
node tools/check.js --id <id>          # check a single sheet
python3 tools/shots.py <id> --reader   # render plate + desktop + phone views (Chromium only)
python3 tools/shots.py solar-whorl --reader --select "with=solar-cycle-timeline"
```

**Never run `node tools/export.js` without `--plan`.** A full export writes ~18 GB.

## The job, step by step

### 1. Read the verified sources and commission

All literary facts live in `sources/<group>/` (see [docs/sources.md](../sources.md)):

- `manifest.json`, `citations.json`, `scenes.json`, `entities.json`, `geography.json`, `itineraries.json`, `chronology.json`, `structures.json`, optional `research.json`
- `fitness.json` and `sheets/<sheet-id>.json` (the sheet’s tier, question, form, idea, and scoped record IDs)
- The drawing commission in `.scratch/choose/<group>/<sheet>.md` when available. For a redraw after scratch cleanup, the accepted view and fitness record are the commission.

Drawing code reads facts exclusively by ID through `tools/kit/source.js` and holds zero literary facts of its own. Where a place lies and when a thing happened are such facts: open the siblings of your sheet and take both from the [one ground](forms.md#one-ground) and the [one clock](forms.md#one-clock) of the book.

### 2. Gather the evidence

All literary research belongs to Stage 0–3 ([docs/algorithm.md](../algorithm.md)) and is stored in `sources/<group>/` before drawing begins. If a drawing needs a missing factual detail, request it via research (`$CORPUS/tools/look.py ask`) rather than inventing it.

Rules for sources across the entire repository:

- **Primary texts first:** Read the public-domain or legally owned primary edition directly whenever available, and cite printed edition + chapter/section (`Author, Title (Edition), Ch. 4`).
- **Hard copyright and anti-leakage boundary (every public file):** Strictly **`<12` consecutive verbatim words** from any copyrighted work anywhere in JSON, JS, SVG, tests, or docs. Paraphrase all prose freshly. Never include private repository names, local filesystem paths, local ebook filenames, raw ebook/PDF files, copyrighted maps/images, or internal SHA-256 verification hashes.
- **Secondary sources only when primary text is unavailable:** Corroborate across two sources, mark uncertainty explicitly, and never use unauthorized copies or scraped summary mills.
- **Published maps of invented places** are in copyright: learn relative spatial relations from them and draw original vector geometry grounded in the text.

### 3. Compose on the 1400 × 960 museum grid

Block out the structure before details: frame margins (keep ≥14–16 units inside the border rule), title block, coordinate axes or projection box, key placement, and reading order. Inspect the bare layout first so major proportions are settled before polishing labels.

### 4. Write a deterministic generator

Commit the generator at `tools/generators/<group>/` (or `tools/generators/<id>.js`), built on [the drawing kit](../kit.md) helpers (`timelineSheet`, `landSheet`, `citySheet`, `cutawaySheet`, `genealogySheet`, `boardSheet`). Running the generator twice must produce identical bytes, and `node tools/check-sources.js --group <group>` verifies both source integrity and exact byte reproducibility.

### 5. Build by tier standards

- **Tier 1 (`timeline`):** Configure meaningful 2D axes (`story`, `reading-2d`, `theaters`, `volumes`, `characters`, `dual`), 3-tier semantic zoom (`lod`/`minZoom` + density rug), and `place_ids[]` linkage for every located event.
- **Tier 2 (`atlas`):** Keep resting base plates (`land`, `city`, `stars`, architectural `elevation`) strictly reference-only. Put world phenomena in `geography.overlays[]` and unbroken solo routes + `character_groups` in `books[].routes` / `passages.json`.
- **Tier 3 (`relations`):** Build crisp museum-print pedigrees (`genealogy`) or character-relation/progression charts (`relations` / `genealogy:relations` / `diagram:board`) with clear zoom-1 connectivity.
- **Tier 4 (`structure`):** Build canonical structural diagrams (magic systems, rank hierarchies, rosters, calendars, cosmologies, custody chains) in clean Folio / Obsidian / Ink typography. Zero speculative hypotheses.

### 6. Look, and write down what is wrong

```sh
python3 tools/shots.py <id> --reader
python3 tools/shots.py <id> --only plate --crop 0,0,700,480
node tools/review.js <id> --all
```

Leave out `--styles` to render **all three stock styles** and every enlarged quarter. The IDs are `parchment`, `relief` and `ink`. The [names on the sheet](../styles.md) vary by form. On a timeline the same three are called Chronicle, Blueprint and Ink.

Inspect the reader on desktop and phone, including the paired timeline and map, active routes and overlays. Use `--select 'journey=NAME#1'` for the first trip under that name. If a character leads several volumes, `--select 'visit=ID'` selects a particular stop by its full visit ID. Use the canonical ID in `place=ID`. Answer these ten questions in writing every round.

1. **Five-second structure:** What structure, axis, or spatial layout reads first at framed-print distance (A3/A2/A1/24×36)?
2. **Museum-print coherence:** Does the plate belong unmistakably to Mythograph’s shared archival visual language across all stock styles (including monochrome Ink), with zero storybook chiaroscuro, cartoon dioramas, or bespoke aesthetic drift?
3. **Space and balance:** Where is there unmotivated empty canvas, and where is typography or geometry crowded?
4. **Typographic legibility:** Do any labels touch, sit over a line, shrink below legible print/laptop size, or become ambiguous about which mark they name?
5. **Traceability:** Can you follow every route, link, overlay, or progression cleanly from start to finish without visual tangles? Walk each main journey with `node tools/check-journeys.js --walk <id>` and the book: is every stop on the right mark, on the right side of the river and the wall, and does every leg leave the right way?
6. **Canonical completeness and truth:** What would a careful reader of the book say is missing, inaccurate, or speculative? Are textual doubts kept out of the visual plate?
7. **Tier compliance & layering:** On Tier 1 timelines, are 2D axes explicit, zoom tiers clean, and 100% of located events place-linked (`place_ids[]`)? On Tier 2 maps/cutaways, is the resting base plate strictly reference-only with toggleable `geography.overlays[]` and unbroken solo routes + `character_groups`?
8. **Reader & side-by-side behavior:** Do selections, overlays, volume filters, and side-by-side timeline ↔ map highlights work cleanly on both desktop and phone?
9. **Beside its siblings:** Put the plate next to every other one that shows the same places. Name three places on both: do they lie the same way from one another? Can a reader tell from the plate alone which way it looks?
10. **Measured:** Take two lengths on the plate, two distances of the scale bar or two gaps on the ruler. Does the book agree, or does the plate say that it is not to scale? Are the places where the story stops most often named at rest?

`review.js` checks collisions, type size (`≥11` at rest), road/river geometry, base-map cleanliness, speculative-content bans, and wording. Clear every `MUST FIX` finding before judging.

### 7. Redraw

Fix structural issues first, then typography, then fine linework:

| If you see | Do this |
| --- | --- |
| Crowded resting timeline labels | Move chapter beats to `minZoom: 1.6` (`lod: 2`) and scene beats to `minZoom: 2.8` (`lod: 3`), keeping framed milestones + density rug clean at `1×`. |
| Timeline events not highlighting the map | Attach `place_ids[]` via each event’s `scene_id` in `sources/<group>/scenes.json` so side-by-side reader sync highlights every stop. |
| World phenomena cluttering or missing from a base plate | Keep the base plate strictly reference-only and move phenomena (currents, Canopy, fronts, barriers, zones) into toggleable `geography.overlays[]`. |
| Protagonist split into chapter chunks or unrelated travellers bundled | Give the protagonist one unbroken route (`routes[0]`) per volume, solo routes for major companions/antagonists, and `character_groups` for parties/factions. |
| Flat or oval coast / rectangular biomes | Project verified parent geometry (`tools/kit/map.js` or `tools/kit/terrain.js`); never smooth an oval or draw 4-corner forest boxes. |
| Cutaway drifting into dark painted scenery or cartoon figures | Return to clean architectural cross-section geometry in the shared Folio / Blueprint / Ink styles with crisp hatches, measured levels, and zero resting story captions. |
| A cutaway that puts places on another side than the plan | Choose its line on the plan, set `axes`, and place everything with `onSection` from `ground.json`. What does not lie along the line goes behind, into an inset, or off the plate. |
| A stop on the wrong mark, or a leg that leaves the wrong way | Mend the visit, the bearing or `within_id` in the [sources](../sources.md#stops-legs-and-milestones), then draw again. Never move the pin alone. |
| An overlay that covers what the book leaves clear | It is a claim like any other: give its edge a place that the book names, or leave the edge open. |
| Places in the wrong direction or at the wrong distance | Mend `ground.json`, not the one plate, and draw every sheet that uses it again. |
| Crossed lines on a genealogy or relations chart | Reorder columns/bands so linked characters sit side by side before adding bends; keep core cross-band ties visible at `1×` zoom. |
| Speculative claims or hypothesis toggles appearing on a plate | Remove them from the sheet and view scope; keep doubts/riddles strictly archival in `sources/<group>/structures.json`. |

### 8. Write plain words

- **Title:** Clear archival subject name as the book uses it.
- **Sheet note:** Aim under 120 words (`review.js` warns over 150). State what is shown, what the text fixes, and what is estimated.
- **Item / visit / event notes:** Two or three crisp present-tense sentences under 45 words. No templated boilerplate (“X passes through Y during Z”).
- **Locators:** Standard printed chapter/section citations (“Ch. 13–15”, “Book II, Ch. 4”).
- **Typography:** Curly quotes (`’`, `“`, `”`), sentence-case headings, no exclamation marks, no workshop or UI-button jargon. Tell the whole story ([a companion, not a read-along](../algorithm.md#a-companion-not-a-read-along)).

### 9. Register and verify

1. Generate `data/<id>/` deterministically from `tools/generators/`, set `"standard": 3` and the canonical `"tier"` (`"timeline"`, `"atlas"`, `"relations"`, or `"structure"`), and set `data/<id>/STAGE` (`wip`, `beta`, or `live`).
2. Register shared metadata (`data/works/<subject>.json`, `sources/<group>/manifest.json`, `sources/registry.json`, and `data/site.json` once all sheets pass Stage 6 verdicts; use `patches/<group>.json` in parallel waves).
3. Never hand-edit `<!-- guide ... -->` blocks in `README.md` or `docs/` — refresh them with `node tools/guide.js` and verify with `node tools/guide.js --check`.
4. Verify:

```sh
node tools/check.js --id <id>
node tools/review.js <id> --all
node tools/check-sources.js --group <group>
node tools/check-fitness.js --group <group>
node tools/check-ground.js --sheet <id>        # a map, plan or cutaway: against the book, the ground and its siblings
node tools/check-clock.js --sheet <id>         # a timeline: against its clock
node tools/check-journeys.js --sheet <id>      # the stops of its main journeys, or the places of its milestones
python3 tools/shots.py <id> --reader --select "journey=<name>"
```

## When it is done

- [ ] Sheet belongs to its exact canonical tier (`timeline`, `atlas`, `relations`, or `structure`) and carries zero speculative content (`epistemic_thread_ids`, `hypothesis_ids`, or `hypotheses`).
- [ ] All stock styles (including monochrome Ink) read cleanly at framed-print and desktop/phone sizes.
- [ ] Tier 1 timelines use explicit 2D multi-axis projections, 3-tier semantic zoom, and `place_ids[]` linkage for every located event.
- [ ] Tier 2 maps and cutaways keep reference-only resting plates with dynamic `geography.overlays[]`, unbroken solo routes, and `character_groups`.
- [ ] It agrees with every sibling that shows the same places or times, and says at rest which way it is cut or what its ruler measures.
- [ ] `check.js`, `review.js` (0 `MUST FIX`), `check-sources.js`, `check-fitness.js`, `check-ground.js --sheet`, `check-clock.js --sheet` and `check-journeys.js --sheet` pass.
- [ ] An independent judge who did not draw the sheet has recorded an `accept` verdict verified by `node tools/check-verdicts.js <id>` ([verdicts/README.md](../../verdicts/README.md)).
