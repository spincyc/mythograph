# Mythograph — Agent Entrypoint

Authoritative contributor router for `spincyc/mythograph`. Read this before editing sheets, generators, schemas, or documentation.

## Workspace & Branch Rules

- Defer to the parent workspace `AGENTS.md`: work on `main` (do not switch or rename branches in a managed workspace), commit locally only when authorized, and never push without explicit user approval.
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
| What good looks like, and how to look at a picture | [docs/briefs/README.md](docs/briefs/README.md) |
| Which form suits a work, and how each goes wrong | [docs/briefs/forms.md](docs/briefs/forms.md) |
| The public fact files in `sources/` | [docs/sources.md](docs/sources.md) |
| Shared drawing code: sheet builders, coasts, trees, cities, figures, emblems | [docs/kit.md](docs/kit.md) |
| Every field of a sheet | [docs/maps.md](docs/maps.md) |
| Styles | [docs/styles.md](docs/styles.md) |
| Building, checking and releasing | [README.md](README.md#build-your-own-atlas) |

Works whose full text is not held privately still follow the older research plans in `research/plans/`. Everything else follows `docs/algorithm.md`.

> [!NOTE]
> **Historical baseline audits (not live policy or counts):** [docs/visual-review.md](docs/visual-review.md), [docs/reader-review.md](docs/reader-review.md), [docs/integration-plan.md](docs/integration-plan.md), [docs/normalization.md](docs/normalization.md), and [docs/inventory.md](docs/inventory.md) record an earlier `ba46f3b` baseline. Do not take live sheet counts or deprecated multi-mode builder requirements from them.

## Authoring & Registration Contract

1. **Generators live in `tools/generators/<id>.js`** (committed so redraws stay reproducible; keep throwaway experiments in `.scratch/`). Prefer `tools/kit/*` helpers over hand-typing geometry JSON.
2. **Stage admission is fail-closed via `data/<id>/STAGE`** (`note`, `wip`, `beta`, `live`, or `off`). `data/collection.json` discovers sheets automatically (`"maps": "*/map.json"`). Run `make status` to inspect stages. The public site shows only the books in [data/site.json](data/site.json); a book is added when all of its sheets are accepted ([stage 7](docs/algorithm.md#7--publish)). `make site BOOKS=all SITE=.scratch/all` builds everything, and `STAGE=beta` adds beta sheets to that.
3. **Shared register updates**:
   - **Parallel waves:** Modify only the group's sheet directories, `tools/generators/`, and group regression test; put shared register changes (`maps`, `works`, `plates`, `citations`, `taxonomy`) in `patches/<group>.json` and integrate once with `make merge-patches` (see [README.md](README.md#drawing-in-parallel)).
   - **Single-sheet direct registration:** Set `data/<id>/STAGE`, update `data/works/<subject>.json` (`sheet` and `book`), add any required third-party map licence attribution in `docs/volume-plates.md`, and run `node tools/guide.js`.
4. **Zoom first, split last:** Never copy part of a world map into a second map that zooming would show as well. A second map earns its place when it changes the kind of picture: a cutaway, a march or siege with its own story, another world or epoch, or a city plan. A city plan is due when one settlement holds more than 40 in 100 of a volume’s main journey and has at least 12 places of its own, or when the scale changes tenfold.
5. **Scope discipline:** Author at most **one** new `land` map per dedicated worker — never bundle multiple brand-new `land` maps into a single mega-generator run.
6. **Substance, not bulk:** `make depth-audit` looks for thin sheets, stubs and repeated notes. Close a gap with something the book says. **Never** pad with invented coast, unsupported routes or template notes (“X passes through Y during Z”).
7. **Reference base maps, dynamic single-character paths:** Every base map (`land`, `city`, `stars`) renders **only the geographic reference layer** at rest — never bake character paths, custody tracks, story-moment vignettes/figures, `warning`/event captions, or route `owners` (`K.belongs`) onto the resting base plate. Instead, lead each volume with **one unbroken protagonist route** (`routes[0]`) plus individual solo routes for major companions or antagonists in `books[].routes` and `passages.json` so each character’s path can be dynamically added and layered in the reader. Never split a protagonist’s journey into partial chapter-chunk sub-routes, and never bundle characters who travel separately into grab-bag multi-character routes (see [forms.md](docs/briefs/forms.md#map)).
8. **Look at it:** Render the plate in every style, each quarter enlarged, and the reader on a desk and a phone with `tools/shots.py`, and look at every picture beside the model sheets in [the craft guide](docs/briefs/README.md#what-good-looks-like). `review.js` finds faults it knows about. It cannot say that a plate is good, and a clean result never excuses a dull one.
9. **Facts apart from drawing:** Every group in `sources/registry.json` keeps its facts in `sources/<group>/`, joined by id, and its drawing code reads them through `tools/kit/source.js`. A fact missing from a drawing is asked for and added to the sources by research, never to the code. New and rebuilt sheets set `"standard": 3` in `map.json`, which turns on the strict drawing rules and the full review.
10. **A companion, not a read-along:** Sheets tell the whole story. Spend no work on spoilers: no checks, no veiled notes, no captions held back. Put it into the picture, and into [the best sources there are](docs/algorithm.md#a-companion-not-a-read-along).
11. **Whoever makes a thing does not judge it.** Notes are judged against their paragraphs with `claims.py`. Plates are judged by someone who has not seen the code, and the verdict is kept in `verdicts/`.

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
python3 tools/shots.py <id> --reader                       # needs only Chromium
python3 tools/shots.py <id> --only plate --crop 0,0,700,480
python3 tools/preview.py <id> --reader --select journey=<name> --check-back   # needs Playwright

# Corpus-wide gates. Run them once, before publishing, and never while agents read, judge or draw:
# the heavy ones refuse to start while a lease is out (FORCE=1 overrides). During the work, check only your own sheet.
make status
node tools/check.js
node tools/check-sources.js
node tools/lint-canon.js
node tools/guide.js --check
make depth-audit
node --test tests/<suite>.test.js       # targeted test
make check                              # all sheets, register, canon lint, Node tests
make verify                             # full CI Pages gate (check + site + budgets + browser checks)
```
