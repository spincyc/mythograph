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
| The museum plate: what every sheet has to be, what it is measured against, the signs of a cartoon, and how to look | [docs/briefs/README.md](docs/briefs/README.md) |
| The four tiers, what the plates of a book share, and each form: map, city, stars, cutaway, timeline, tree, board | [docs/briefs/forms.md](docs/briefs/forms.md) |
| The public fact files in `sources/` | [docs/sources.md](docs/sources.md) |
| Shared drawing code: sheet builders, coasts, trees, cities, diagrams, emblems | [docs/kit.md](docs/kit.md) |
| Every field of a sheet | [docs/maps.md](docs/maps.md) |
| The three editions and the file format of a style | [docs/styles.md](docs/styles.md) |
| Building, checking and releasing | [README.md](README.md#build-your-own-atlas) |

These are serious works of literature. Every plate is made as a survey office, a shipwright or an engraver would have made it, so that it could hang in a museum.

## Authoring & Registration Contract

1. **A museum plate (D1).** Every sheet has a base, layers, depth and a print, as [the museum plate](docs/briefs/README.md) says. It is drawn from measured things, in the three shared editions, with no theme of its own for a book. Nothing is an icon: [the signs of a cartoon](docs/briefs/README.md#signs-of-a-cartoon) send a sheet back.
2. **Four tiers in order (D2):** `timeline`, `atlas`, `relations`, `structure`. [The table](docs/briefs/forms.md#four-tiers-in-this-order) says what belongs to each. For repairs to a published set follow [step 5](docs/algorithm.md#5--draw).
3. **Nothing speculative is drawn (D3).** Riddles, `epistemic_threads` and `hypotheses` stay in `sources/<group>/structures.json`. No view may scope `epistemic_thread_ids` or `hypothesis_ids`, and the tier `"speculative"` does not exist.
4. **Generators live in `tools/generators/<id>.js`** (committed so redraws stay reproducible; keep throwaway experiments in `.scratch/`). Prefer `tools/kit/*` helpers over hand-typing geometry JSON.
5. **Stage admission is fail-closed via `data/<id>/STAGE`** (`note`, `wip`, `beta`, `live`, or `off`). `data/collection.json` discovers sheets automatically (`"maps": "*/map.json"`). Run `make status` to inspect stages. The public site shows only the books in [data/site.json](data/site.json); a book is added when all of its sheets are accepted ([stage 7](docs/algorithm.md#7--publish)). `make site BOOKS=all SITE=.scratch/all` builds everything, and `STAGE=beta` adds beta sheets to that.
6. **Shared register updates**:
   - **Parallel waves:** Modify only the group's sheet directories, `tools/generators/`, and group regression test; put shared register changes (`maps`, `works`, `plates`, `citations`, `taxonomy`) in `patches/<group>.json` and integrate once with `make merge-patches` (see [README.md](README.md#drawing-in-parallel)).
   - **Single-sheet direct registration:** Set `data/<id>/STAGE`, update `data/works/<subject>.json` (`sheet` and `book`), add any required third-party map licence attribution in `docs/volume-plates.md`, and run `node tools/guide.js`.
7. **Zoom first, split last:** Never copy part of a world map into a second map that zooming would show as well. A second map earns its place when it changes the kind of picture: an architectural cutaway, a march or siege with its own story, another world or epoch, or a city plan (when one settlement holds >40% of a volume’s main journey across ≥12 places, or scale changes tenfold).
8. **Scope discipline:** Author at most **one** new `land` map per dedicated worker — never bundle multiple brand-new `land` maps into a single mega-generator run.
9. **Substance, not bulk:** `make depth-audit` looks for thin sheets, stubs and repeated notes. Close a gap with something the book says. **Never** pad with invented coast, unsupported routes or template notes (“X passes through Y during Z”).
10. **At rest only the base, and everything that happens in layers.** No way of a person, scene, figure, event caption or part that belongs to one journey (`K.belongs`) is drawn into a map or a cutaway. Phenomena go into `geography.overlays[]`, journeys into `books[].routes`: first the whole way of the one who carries the volume, unbroken, then the others one by one, with `character_groups` for parties ([layers](docs/briefs/forms.md#layers)).
11. **Look at it, beside the real thing.** Make the pictures with `tools/shots.py`: every style, every depth (`--close`), each layer and set, desk and phone, timeline beside map. Then look at the print. Lay them next to the reference plates that the view names. `review.js` finds the faults it knows, and a clean run says nothing about how a plate looks.
12. **Facts apart from drawing:** Every group in `sources/registry.json` keeps its facts in `sources/<group>/`, joined by id, and its drawing code reads them through `tools/kit/source.js`. A fact missing from a drawing is asked for and added to the sources by research, never to the code. A new or redrawn sheet is made to standard 4, the museum plate. `"standard": 3` in `map.json` turns on the strict drawing rules and the full review; [the handoff](docs/handoff.md#the-museum-plate-what-the-tools-cannot-do-yet) says when `4` can be written there.
13. **A companion, not a read-along:** Sheets tell the whole story. Spend no work on spoilers: no checks, no veiled notes, no captions held back. Put it into the picture, and into [the best sources there are](docs/algorithm.md#a-companion-not-a-read-along).
14. **One ground, one base, one clock:** All plates of a book show the same places in the same directions, on the same hills and coasts, and the same happenings at the same times. A view says how its plate is cut (`axes`) or what its ruler measures (`axis_title`). Positions come from `ground.json` in `tools/generators/<group>/`, the background from the files in `base/` beside it, dates and ticks from the sources, and `check-ground.js` and `check-clock.js` hold each sheet to it ([forms.md](docs/briefs/forms.md#one-ground)). Journeys stop where their travellers act: `check-journeys.js` ([sources.md](docs/sources.md#stops-legs-and-milestones)).
15. **Whoever makes a thing does not judge it.** Notes are judged against their paragraphs with `claims.py`. Plates are judged by someone who has not seen the code, beside real plates of the same kind, and the verdict is kept in `verdicts/`.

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
