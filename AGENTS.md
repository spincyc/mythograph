# Mythograph — Agent Entrypoint

Authoritative contributor router for `spincyc/mythograph`. Read this before editing sheets, generators, schemas, or documentation.

## Workspace & Branch Rules

- In a managed workspace use the branch named by the parent `AGENTS.md`. Never switch or rename it. Outside a workspace the usual branch is `main`. Commit locally only when authorized and never push without explicit user approval.
- Put all transient drafts, preview crops, evidence scratchpads, and temporary files in `.scratch/`.
- **Never** edit `<!-- guide ... -->` generated blocks in `README.md` or `docs/` by hand — regenerate them with `node tools/guide.js` and verify with `node tools/guide.js --check`.
- **Never** run `node tools/export.js` without `--plan` (a full export writes ~18 GB).

## Which page to follow

One page owns each subject. If two pages disagree, the one listed here is right and the other needs correcting.

| Subject | Page |
| --- | --- |
| Where the project stands and what comes next | [docs/handoff.md](docs/handoff.md) |
| From a book file to published sheets: the eight stages, what each produces and what proves it | [docs/algorithm.md](docs/algorithm.md) |
| Whether you do research or pictures, and what an agent that cannot see pictures can do | [Two crafts](docs/algorithm.md#two-crafts-research-and-picture) |
| The unified museum-print visual standard, craft rules, and how to look at a picture | [docs/briefs/README.md](docs/briefs/README.md) |
| The four-tier canonical hierarchy and how each form is built | [docs/briefs/forms.md](docs/briefs/forms.md) |
| The public fact files in `sources/` | [docs/sources.md](docs/sources.md) |
| Shared drawing code: sheet builders, coasts, trees, cities, diagrams, emblems | [docs/kit.md](docs/kit.md) |
| Every field of a sheet | [docs/maps.md](docs/maps.md) |
| Shared archival museum-print styles | [docs/styles.md](docs/styles.md) |
| Building, checking and releasing | [README.md](README.md#build-your-own-atlas) |

Every book follows [docs/algorithm.md](docs/algorithm.md) and the unified museum-print four-tier standard in [docs/briefs/README.md](docs/briefs/README.md) and [docs/briefs/forms.md](docs/briefs/forms.md).

## Authoring & Registration Contract

1. **Unified museum-grade shared visual style (D1):** Every sheet across Mythograph belongs to ONE coherent archival museum-print visual system (`engine/styles/*.json`: Parchment / Chronicle / Folio / Pedigree, Relief / Blueprint / Survey / Obsidian, and monochrome Ink), engineered to print and frame cleanly (A3 / A2 / A1 / 24×36). **Bespoke per-book over-theming is retired:** do not build dark-ground chiaroscuro storybook paintings (`horizon: 958` painted landscapes), axis-less painted timelines (`picture` mode), or per-book cartoon `cast.js`/`folk.js` character dioramas. Uniform museum card layouts and shared typographic discipline are features, not faults.
2. **Four-tier canonical artifact hierarchy — strict production order (D2):** Use Tier 1 → Tier 4 order for the first set of canonical sheets. For repairs to an existing set follow [step 5](docs/algorithm.md#5--draw).
   - **Tier 1 (`tier: "timeline"`) — 2D Multi-Axis Zoom-Resolution Timelines:** First in a new set. Shared museum base style; as many meaningful 2D axes as fit the work (Story Time × Worlds/Realms, Reading Order, Geographic Theaters, Volumes, or Characters); 3-tier semantic zoom (`1×` framed milestones + density rug → `1.6×` chapter/arc beats → `2.8×+` full scene detail); all located events place-linked (`place_ids[]`) so side-by-side reader view highlights locations on the paired map(s) on hover/select with independent pan & zoom on both panes.
   - **Tier 2 (`tier: "atlas"`) — Maps, City Plans, Cutaways & Spatial Diagrams:** Shared museum style with strictly reference-only base plates (`land`, `city`, `stars`, architectural `elevation` cutaways with 0 baked story captions), dynamic toggleable world phenomena via `geography.overlays[]`, and unbroken solo character routes + `character_groups` via `books[].routes` and `passages.json`.
   - **Tier 3 (`tier: "relations"`) — Genealogies, Character Relations & Progressions:** Shared museum style covering canonical bloodlines, marriages, adoptions, succession, oaths/bonds, faction ties, and character/group progressions. Explicit bloodline pedigrees (`form: "genealogy"`) keep the 60% lineage floor; broader `tier: "relations"` character-relation/progression sheets (`relations`, `genealogy:relations`, or `diagram:*`) are not restricted to blood-only ties.
   - **Tier 4 (`tier: "structure"`) — Canonical Structural Systems:** Strictly non-speculative systems grounded in text — magic systems, class/rank hierarchies, institutional rosters, calendars/almanacs, cosmologies, and object custody chains.
3. **No speculative visuals (D3):** `"speculative"` tier is disallowed across schemas, engine, checkers, and sheets. Non-visual research records (`epistemic_threads`, `hypotheses`, `riddles`) stay strictly archival in `sources/<group>/structures.json`; no admitted visual sheet may scope `epistemic_thread_ids`, `hypothesis_ids`, or speculative hypotheses.
4. **Generators live in `tools/generators/<id>.js`** (committed so redraws stay reproducible; keep throwaway experiments in `.scratch/`). Prefer `tools/kit/*` helpers over hand-typing geometry JSON.
5. **Stage admission is fail-closed via `data/<id>/STAGE`** (`note`, `wip`, `beta`, `live`, or `off`). `data/collection.json` discovers sheets automatically (`"maps": "*/map.json"`). Run `make status` to inspect stages. The public site shows only the books in [data/site.json](data/site.json); a book is added when all of its sheets are accepted ([stage 7](docs/algorithm.md#7--publish)). `make site BOOKS=all SITE=.scratch/all` builds everything, and `STAGE=beta` adds beta sheets to that.
6. **Shared register updates**:
   - **Parallel waves:** Modify only the group's sheet directories, `tools/generators/`, and group regression test; put shared register changes (`maps`, `works`, `plates`, `citations`, `taxonomy`) in `patches/<group>.json` and integrate once with `make merge-patches` (see [README.md](README.md#drawing-in-parallel)).
   - **Single-sheet direct registration:** Set `data/<id>/STAGE`, update `data/works/<subject>.json` (`sheet` and `book`), add any required third-party map licence attribution in `docs/volume-plates.md`, and run `node tools/guide.js`.
7. **Zoom first, split last:** Never copy part of a world map into a second map that zooming would show as well. A second map earns its place when it changes the kind of picture: an architectural cutaway, a march or siege with its own story, another world or epoch, or a city plan (when one settlement holds >40% of a volume’s main journey across ≥12 places, or scale changes tenfold).
8. **Scope discipline:** Author at most **one** new `land` map per dedicated worker — never bundle multiple brand-new `land` maps into a single mega-generator run.
9. **Substance, not bulk:** `make depth-audit` looks for thin sheets, stubs and repeated notes. Close a gap with something the book says. **Never** pad with invented coast, unsupported routes or template notes (“X passes through Y during Z”).
10. **Reference base plates, dynamic overlays & solo character paths:** Every base map (`land`, `city`, `stars`) and clean architectural cutaway (`elevation`) renders **only the reference layer** at rest — never bake character paths, custody tracks, story-moment vignettes/figures, `warning`/event captions, or route `owners` (`K.belongs`) onto a base map. Layer world phenomena (e.g. Earth-Fae currents, Canopy, battlefronts) via toggleable `geography.overlays[]`, and lead each volume with **one unbroken protagonist route** (`routes[0]`) plus individual solo routes and `character_groups` in `books[].routes` and `passages.json`. Never split a protagonist’s journey into partial chapter-chunk sub-routes, and never bundle unrelated travellers into grab-bag routes (see [forms.md](docs/briefs/forms.md#map)).
11. **Look at it:** Render the plate in every style, each quarter enlarged, and the reader (including side-by-side timeline + map pairing) on a desk and a phone with `tools/shots.py`, and inspect every picture against the museum-print standard in [the craft guide](docs/briefs/README.md#what-good-looks-like). `review.js` finds faults it knows about; a clean mechanical run never excuses poor legibility or craft.
12. **Facts apart from drawing:** Every group in `sources/registry.json` keeps its facts in `sources/<group>/`, joined by id, and its drawing code reads them through `tools/kit/source.js`. A fact missing from a drawing is asked for and added to the sources by research, never to the code. New and rebuilt sheets set `"standard": 3` in `map.json`, which turns on the strict drawing rules and the full review.
13. **A companion, not a read-along:** Sheets tell the whole story. Spend no work on spoilers: no checks, no veiled notes, no captions held back. Put it into the picture, and into [the best sources there are](docs/algorithm.md#a-companion-not-a-read-along).
14. **One ground, one clock:** All plates of a book show the same places in the same directions and the same happenings at the same times. A view says how its plate is cut (`axes`) or what its ruler measures (`axis_title`), positions come from `tools/generators/<group>/ground.json`, dates and ticks from the sources, and `check-ground.js` and `check-clock.js` hold each sheet to it ([forms.md](docs/briefs/forms.md#one-ground)). Journeys stop where their travellers act: `check-journeys.js` ([sources.md](docs/sources.md#stops-legs-and-milestones)).
15. **Whoever makes a thing does not judge it.** Notes are judged against their paragraphs with `claims.py`. Plates are judged by someone who has not seen the code, and the verdict is kept in `verdicts/`.

## Primary-Text Sourcing & Anti-Leakage Policy

- **Prefer primary texts:** Whenever a public-domain edition or legally owned offline primary edition (or private local text corpus) is available, read the primary text itself rather than relying on secondary summaries or fan wikis. Use secondary sources only when primary text is unavailable, corroborate across two sources, and mark uncertainty explicitly.
- **Public citations:** Use HTTP/HTTPS URLs or plain printed citations (`Author, Title (Edition), chapter/section`). Both are accepted by `engine/geography.js` and `tools/kit/write.js`.
- **Hard copyright & privacy boundary (every public file — JSON, JS, SVG, tests, docs):**
  - **Strictly `<12` consecutive verbatim words** from any copyrighted source text — write plain original prose.
  - **Zero** private repository names, local filesystem paths, local ebook filenames, raw ebook/PDF files, copyrighted maps/images, or internal verification hashes.

## Essential Commands

Run from the repository root (`spincyc/mythograph/`):

```sh
# Sheet validation, layout review, and visual preview
node tools/check.js --id <id>
node tools/review.js <id> --all
node tools/check-ground.js --sheet <id>                    # a map, plan or cutaway against the book, the ground and its siblings
node tools/check-clock.js --sheet <id>                     # a timeline against its clock
node tools/check-journeys.js --sheet <id>                  # the stops of its main journeys; --walk <id> reads them leg by leg
python3 tools/shots.py <id> --reader                       # needs only Chromium
python3 tools/shots.py <id> --only plate --crop 0,0,700,480
python3 tools/preview.py <id> --reader --select journey=<name> --check-back   # needs Playwright

# Corpus-wide gates. Run them once, before publishing, and never while agents read, judge or draw:
# the heavy ones refuse to start while a lease is out (FORCE=1 overrides). During the work, check only your own sheet.
make status
node tools/check.js
node tools/check-sources.js
node tools/check-ground.js                                  # older plates are listed in tools/review/known.json, and only leave it
node tools/check-clock.js
node tools/check-journeys.js
node tools/lint-canon.js
node tools/guide.js --check
make depth-audit
node --test tests/<suite>.test.js       # targeted test
make check                              # all sheets, register, canon lint, Node tests
make verify                             # full CI Pages gate (check + site + budgets + browser checks)
```
