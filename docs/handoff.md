# Where the project stands, and what comes next

Updated on 29 December 2026. This page is a snapshot, not a rule: [the algorithm](algorithm.md) says how the work is done, and the tools say what is true today. When a point below is done, delete it. When the page is empty, delete the page.

```sh
node tools/check-verdicts.js                  # which sheets are accepted, returned or changed since
cd $CORPUS && make status GROUP=<group>       # which jobs are done, ready or waiting
```

`$CORPUS` is the private text repository beside this one. Its own `docs/handoff.md` has what cannot stand here.

## The aim

The best visual companions to these books that anybody has made: every fact read from the text and checked, every picture worth framing. The order of the whole plan is:

1. Review the process and the drawings from cold. **Done.**
2. Repair what the review found. **Done**: the eight stages, the job graph, the sources apart from the drawing, a judge for every note and every picture.
3. Take Coldfire, Gene Wolfe (Wizard Knight, Pirate Freedom, Sorcerer’s House, and the 12-volume Solar Cycle), Dracula, Wuthering Heights, and The War of the Worlds through the process. **Done**: all 8 books (53 sheets) are at `standard: 3`, independently accepted (`53 of 53`), and published in [data/site.json](../data/site.json).
4. Second review from cold, of the process, tools, base-map layering, and all 8 published books. **Done** (29 December 2026, by three independent reviewers: `Agnes`, `Balthazar`, `Camille`). Blocking reader, CSS, engine, linter, weak-citation, route-order, and DAG findings repaired; remaining design/polish items are listed below.
5. Malazan, paused on 29 December 2026 after the fourth independent review. The [first reading](algorithm.md#1--read), registry checks and independent sampling cover all 31 available volumes. *Upon a Dark of Evil Overlords* remains unavailable. All 782 available units have citations. Readers confirmed 329,676 of 331,442 claims. The remaining 1,766 include proposed corrections that have yet to reach these sources. The coordinator can resume from the private handoff with no outstanding leases.

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete | 9 of 9 accepted | yes |
| The Wizard Knight, 2 volumes | complete | 7 of 7 accepted | yes |
| Pirate Freedom | complete | 5 of 5 accepted | yes |
| The Sorcerer’s House | complete | 5 of 5 accepted | yes |
| Dracula | complete (29 chapters read; 3,843 of 3,843 claims judged right) | 5 of 5 accepted | yes |
| Wuthering Heights | complete (34 chapters read; 2,780 of 2,780 claims judged right) | 5 of 5 accepted | yes |
| The War of the Worlds | complete (28 chapters read; 2,318 of 2,318 claims judged right; 2 of 2 look) | 5 of 5 accepted | yes |
| The Solar Cycle, 12 volumes | complete (329 of 329 chapters read; 12 of 12 facts & sample passed; 45,651 of 45,651 claims judged right; see DAG note below on itinerary edits) | 12 of 12 accepted (9 Tier 1 canonical + 3 Tier 2 speculative) | yes |
| Malazan, 31 volumes available | 782 units read in 910 assignments, including 393 independent samples and 121 joins. The registry now has 77,552 entities. The sources cover 25,087 scenes, 16,965 events and all 2,881 questions. Review continues. | old sheets, none judged | no |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`.

## Next steps, in order

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | Add dedicated reference-only `chart: "land"` base maps for `dracula` and `wuthering-heights` (see Cold Review #2 below) | eyes | 2 maps | both books have reference-only `land` base maps with solo character paths accepted by judges |
| 2 | Re-verify Solar Cycle `claims` jobs reopened in `$CORPUS` after Stage 6 itinerary wording/chronology repairs (`dag.py status --group solar-cycle`) | careful | ~140 reopened homes | `dag.py status --group solar-cycle` reaches `0 ready` on `3 claims` and `publish/solar-cycle` stamps cleanly |
| 3 | Resume the Malazan research. Review the pending changes, then assign fresh readers to the affected chapters. Leave sheets for a later phase. | careful | 554 of 780 chapter groups still open | All claims pass independent review, with facts and citations checked again. |

## Open findings from Cold Review #2 (29 December 2026)

Blocking findings from the second cold review were repaired immediately (reference-only base-map layering verified clean across all 9 `land`/`city` base maps; `diagram:board` and `solar-cycle-genealogy` tours enabled; timeline `#roster` tour click fixed; `spans[].locator`/`refs` validated and rendered without empty `refs: []`; `map.json` `tier` propagated for Solar Cycle Tier 1/2 shelf ordering; 390px phone callout overlap, stop-card clipping, and `+N more` off-by-one fixed; `sorcerers-house-medicine-man` reordered to protagonist-first `Bax`; legacy Wikipedia plate/sheet citations removed so all 8 published books pass `depth.js --group`; `strict.js` hardened to check city surveys and `land.js` guarded against non-march baked `story`/`battles`/`arrows`; `dag.py` `publish` gate wired to `choose`, `sample`, and `check-fitness.js`).

Remaining non-blocking / architectural follow-ups logged here:

- **Dedicated reference base maps for `dracula` and `wuthering-heights` (`Camille` B1/B2):** `dracula` (*The Race for the Sunset*, `kind: "Map"`) and `wuthering-heights-moors` (*Four Miles of Moor*, `kind: "Moor"`) were commissioned and drawn as painted narrative `elevation` cutaways/panoramas (requiring 3–7 story captions under `strict.js`) rather than reference-only `chart: "land"` base maps, and `dracula` carries 7 episode/object tours rather than unbroken solo character paths. Both books still need clean reference-only `chart: "land"` geographic base maps (and `dracula`’s chase elevation should drop `kind: "Map"` once a real Europe/Transylvania/Whitby/London base map joins the shelf).
- **`character_groups` parity on earlier books (`Balthazar`):** Only `solar-cycle` currently populates `character_groups` (`members`-backed expandable group routes); `coldfire`, `wizard-knight`, `pirate-freedom`, and `sorcerers-house` carry solo routes only (`groups = 0`).
- **`solar-cycle-timeline` Axes UI (`Agnes` F1):** `atlas/render/timeline-layout.js` sets `fitAxes = false` whenever `geo.structures.length > 0`, but `dynamic-ui.js:970` and `journeys-ui.js:303, 1468` check only `!geom?.course`, leaving inert "Fit selection" / "Fit span to axes" controls on painted engraved-band timelines.
- **Per-sheet DAG granularity (`Agnes` F2):** `dag.py` hashes all `sources/<group>/*.json` into `choose`, every `draw/{g}/*`, and the `notes to judge` cache, so editing one sheet’s itinerary visits marks sibling sheets `unchecked` and re-hashes group claims; `publish/{g}` also hashes shared `sources/registry.json`.
- **Single-stop `of` caption polish & minor visual mends (`Balthazar`, `Camille`):**
  - `dracula-whitby`, `war-worlds-thunder-child`, and `wuthering-heights-window` do not yet use single-stop `of` caption/vignette ownership (`"The Demeter, steered in by a dead man"` stays un-dimmed during `"Mina’s run"`; `"HMS Thunder Child comes towards us, 240 feet long"` stays visible at twilight Stop 6).
  - `solar-cycle-epistemic`: `book-01.json` still labels the 12-book tour bundle as `"title": "Return to the Whorl"`, `"series": "The Book of the Short Sun"`.
  - `urth`: `estimates["World-River Uroboros"]` draws an unmarked dashed circle in the SW sea; at 296%–413% zoom into Nessus, `"Matachin Tower"` touches Stop 1 pin.
  - `sorcerers-house-medicine-man`: zoomed `Trelawny’s office` overlaps the Library roof, `Police headquarters and jail` touches the Courthouse spire, and resting title `Riverman Inn` stands ~82u north of its motel strip.
  - `sorcerers-house-timeline`: Stop 5 typo (`"made him to take"` → `"made him take"`).
  - `atlas/reader/export.js`: pass active stop `chosen` for single-stop `titleOwners` (`of`) captions during partial-stop SVG export.
  - Remaining linter gaps (`Agnes` B4/F3): `strict.js` cannot yet detect unowned baked character figures in `structures`, plain-kind story captions without `Ch. N`/`Day N`/`1 ·` prefix, or baked trails lying within 8u of roads; `sheet.canon_only` is not yet enforced in code; `check_leakage.py:390` only tracks `.epub`/`.pdf` in `file_names`.
- **Environment note:** `tests/review.test.js` (`preview.py` browser screenshot tests, 2 tests) requires the Python `playwright` package, which is not installed in the sandbox environment.

## What we learned, and it is easy to forget

- **Look at the picture before you believe the numbers.** `review.js` said “0 to fix” of every sheet that a judge returned.
- **Base maps stay strictly geographic at rest.** Draw only coastlines, relief, water, roads, walls, streets, and place names on `land`/`city`/`stars` plates; let the reader overlay character paths and `character_groups` dynamically.
- **One scene for each stop.** `K.belongs("tour/stop", …)` (and single-stop `of` on captions) shows a scene only at that stop.
- **Mend and `--words` rounds are cheap; full rounds are not.** If less than 5 in 100 of the plate changed since an accepted picture, `--mend` is enough; if only notes changed, `--words` is enough.
- **Do not edit words after a verdict.** Words are part of what was judged. Finish them first, and keep every displayed string in `sources/` so `check-sources.js` stays at 0 errors.
- **Heavy checks come last and once.** Suites, site build, and full leakage scans run when nobody works any more. `make check` and `make verify` refuse while a lease is out.
- **Push policy:** Commit locally on `main` in both repos; never push without explicit owner authorization.
