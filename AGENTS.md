# Mythograph — Agent Entrypoint

Authoritative contributor router for `spincyc/mythograph`. Read this before editing sheets, generators, schemas, or documentation.

## Workspace & Branch Rules

- Defer to the parent workspace `AGENTS.md`: work on `main` (do not switch or rename branches in a managed workspace), commit locally only when authorized, and never push without explicit user approval.
- Put all transient drafts, preview crops, evidence scratchpads, and temporary files in `.scratch/`.
- **Never** edit `<!-- guide ... -->` generated blocks in `README.md` or `docs/` by hand — regenerate them with `node tools/guide.js` and verify with `node tools/guide.js --check`.
- **Never** run `node tools/export.js` without `--plan` (a full export writes ~18 GB).

## Canonical Documentation Map

Follow this authority order — one owner per concern:

| Topic | Canonical Document | Use For |
| --- | --- | --- |
| End-to-end iterative algorithm | [docs/algorithm.md](docs/algorithm.md) | Unified 10-stage corpus-to-visual pipeline (ingestion, extraction, research join, visual fitness, specs, pure rendering, isolated cold visual review, model/effort routing, single-volume & series scaling) |
| Craft & workflow | [docs/briefs/README.md](docs/briefs/README.md) | End-to-end authoring steps, 8 visual standards, sourcing policy, 4-quadrant visual critique, registration |
| Form selection & sizing | [docs/briefs/forms.md](docs/briefs/forms.md) | Choosing among the 7 forms, composition rules, sizes, JSON examples, failure modes |
| Procedural drawing API | [docs/kit.md](docs/kit.md) | `tools/kit/*` shapes/figures/buildings/map/tree/board helpers, genealogy cookbook, plate limits & traps |
| Non-visual source layer | [docs/sources.md](docs/sources.md) | Canonical `sources/<group>/` JSON schemas, forbidden visual keys, `tools/kit/source.js`, pure renderer contract & revisit loop |
| Schema & compiler spec | [docs/maps.md](docs/maps.md) | Exhaustive JSON fields for all 6 chart types, 15 diagram archetypes (`board` + 14 analytical), `review.js` checks |
| Styles & themes | [docs/styles.md](docs/styles.md) | Style inheritance, palette tokens, and layer toggles across all 6 chart families |
| Build, CLI & release | [README.md](README.md#build-your-own-atlas) | `tools/build.js`, `Makefile` targets, terrain relief, browser checks, parallel `patches/` workflow |

> [!NOTE]
> **Historical baseline audits (not live policy or counts):** [docs/visual-review.md](docs/visual-review.md), [docs/reader-review.md](docs/reader-review.md), [docs/integration-plan.md](docs/integration-plan.md), [docs/normalization.md](docs/normalization.md), and [docs/inventory.md](docs/inventory.md) record an earlier `ba46f3b` baseline. Do not take live sheet counts or deprecated multi-mode builder requirements from them.

## Authoring & Registration Contract

1. **Generators live in `tools/generators/<id>.js`** (committed so redraws stay reproducible; keep throwaway experiments in `.scratch/`). Prefer `tools/kit/*` helpers over hand-typing geometry JSON.
2. **Stage admission is fail-closed via `data/<id>/STAGE`** (`note`, `wip`, `beta`, `live`, or `off`). `data/collection.json` discovers sheets automatically (`"maps": "*/map.json"`). Run `make status` to inspect stages and `STAGE=beta make site` to preview beta sheets.
3. **Shared register updates**:
   - **Parallel waves:** Modify only the group's sheet directories, `tools/generators/`, and group regression test; put shared register changes (`maps`, `works`, `plates`, `citations`, `taxonomy`) in `patches/<group>.json` and integrate once with `make merge-patches` (see [README.md](README.md#drawing-in-parallel)).
   - **Single-sheet direct registration:** Set `data/<id>/STAGE`, update `data/works/<subject>.json` (`sheet` and `book`), add any required third-party map licence attribution in `docs/volume-plates.md`, and run `node tools/guide.js`.
4. **Zoom first, split last:** Never split a world map into continent- or region-scale `land` duplicates when the theater fits inside `<= 4×` zoom on the parent map. Tier `minZoom`, `places.details`, and `places.regions` on the world sheet instead; add a second geographic sheet only for the qualitative thresholds in [forms.md](docs/briefs/forms.md#map) (`>= 10×` `survey: true` urban plan, `elevation` cutaway, distinct epoch/sunk landmass, or `> 6×` raster/polygon ceiling).
5. **Scope discipline:** Author at most **one** new `land` map per dedicated worker — never bundle multiple brand-new `land` maps into a single mega-generator run.
6. **Depth, craft & anti-padding:** `make depth-audit` (`tools/depth.js`) enforces structural floors, family byte percentiles, and land/visit craft checks. Close any gap with substantive, sourced literary content — **never** pad JSON with `smooth`/`rough`-inflated oval coastlines, 4-corner rectangular biomes, unsupported routes, or programmatic fallback / templated visit notes (`"X passes through Y during Z"`, `"X reaches Y"`).
7. **Continuous single-character routes:** On every spatial sheet (`land`, `elevation`), lead each volume with **one unbroken protagonist route** (`routes[0]`) plus individual solo routes for major companions or antagonists. Never split a protagonist’s journey into partial chapter-chunk sub-routes, and never bundle characters who travel separately into grab-bag multi-character routes (see [forms.md](docs/briefs/forms.md#map)).
8. **Visual craft & side-by-side benchmark sign-off:** Render plates, 4 quadrant crops, and zoomed `places.regions` crops with `tools/preview.py` across desktop, phone, and alternate styles (`Ink` / `Obsidian` / `Blueprint`), and inspect each rendered plate **side by side** against the top reference sheets of its form (`beowulf`, `yggdrasil`, `xibalba` for cutaways; `treasure-island`, `solar-blue-green` for maps; `dune-genealogy` for family trees; `examples/board/` for boards). Clear every `MUST FIX` from `tools/review.js`, and **never** let green `review.js` / `depth.js` counts excuse flat clipart elevations, repeated box-slide boards, zoom-1 severed genealogy quadrants, or canonical cartography defects (see [docs/briefs/README.md](docs/briefs/README.md#6-look-and-write-down-what-is-wrong)).
9. **Non-visual source separation (cold-room groups):** Every cold-room group registered in `sources/registry.json` (`pirate-freedom`, `sorcerers-house`, `wizard-knight`, `coldfire`, and upcoming `solar-cycle`, `malazan`) MUST keep all literary facts in completely non-visual JSON under `sources/<group>/` (plus `sources/<group>/sheets/<sheet-id>.json`, zero visual coordinates/SVG/colors/styling) while pure visual renderers (`tools/generators/<group>/*.js`) load semantic data exclusively via `tools/kit/source.js` (see [docs/sources.md](docs/sources.md)). Enforced fail-closed by `node tools/check-sources.js` (and `make check`). When a visual iteration discovers a missing primary-text fact, enrich `sources/<group>/` (never hardcode facts in a renderer), log the gap class in [research/plans/cold-room/EXTRACTION-GAPS.md](research/plans/cold-room/EXTRACTION-GAPS.md), and promote recurring gap classes into `templates/01-chapter-evaluation.md` and `docs/sources.md`.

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
python3 tools/preview.py <id>
python3 tools/preview.py <id> --crop 0,0,700,480
python3 tools/preview.py <id> --reader --select journey=<name> --all-styles --check-back

# Corpus-wide editorial, guide, depth, and test gates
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
