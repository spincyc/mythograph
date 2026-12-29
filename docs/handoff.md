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
3. Take Coldfire, Gene Wolfe (Wizard Knight, Pirate Freedom, Sorcerer’s House, and the 12-volume Solar Cycle), Dracula, Wuthering Heights, and The War of the Worlds through the process. **Done (prior wave):** all 8 books (**55 sheets**) reached `standard: 3` and were published in [data/site.json](../data/site.json).
4. Second review from cold, of the process, tools, base-map layering, and all 8 published books, plus follow-up items 1–6. **Done on items 2–6; item 1 paused cleanly at 99.7% (`46,089 / 46,208` Solar Cycle claims judged right) ahead of the unified museum-print & 4-tier canonical refactor** (29 December 2026).
5. **Unified museum-print & 4-tier canonical refactor (29 December 2026 — live policy):** Guidance, schemas (`manifest`, `fitness`, `sheet`), checkers (`check-fitness.js`, `check-sources.js`, `review.js`, `review/strict.js`, `review/lineage.js`), and legacy-plan cleanup are complete under D1–D4:
   - **D1:** One shared archival museum-print visual system across all sheets (`engine/styles/*.json`), print/framing ready (A3/A2/A1/24×36). Retired bespoke per-book over-theming, dark-ground chiaroscuro storybook paintings (`horizon: 958`), axis-less painted timelines (`picture` mode), per-book cartoon `cast.js`/`folk.js` dioramas, and the anti-uniformity frame penalty.
   - **D2:** Strict four-tier canonical production order: **Tier 1 `timeline`** (2D multi-axis zoom-resolution, 100% `place_ids[]` map-linked) → **Tier 2 `atlas`** (reference-only maps/cutaways + dynamic `geography.overlays[]` + solo routes & `character_groups`) → **Tier 3 `relations`** (genealogies, character relations & progressions) → **Tier 4 `structure`** (non-speculative canonical systems).
   - **D3:** Speculative visuals disallowed (`"speculative"` tier removed; `epistemic_threads` / `hypotheses` / `riddles` stay strictly archival in `sources/<group>/structures.json`). The 3 legacy Solar Cycle speculative sheets (`solar-cycle-epistemic`, `solar-new-sun-loops`, `solar-whorl-pantheon`) are retired (`STAGE=off`) and removed from `sources/registry.json`, `sources/solar-cycle/manifest.json`, and `sources/solar-cycle/fitness.json`.
   - **D4:** Removed obsolete historical baseline audit docs, legacy research plan folders, legacy pre-algorithm subject briefs, queue tooling, and the anti-uniformity frame checker.
   - **Phase 1 prototypes (Coldfire & Solar Cycle — accepted in cold review 29 December 2026; 55 of 55 sheets accepted):** Rebuilt `coldfire-timeline` (582 zoom-LOD events, 5 multi-axis 2D projections, accepted R12 mean 7.88), `coldfire` (unified museum Parchment/Relief/Ink base map + 3 toggleable `geography.overlays[]`, accepted R16 mean 8.25), `solar-cycle-timeline` (1,721 zoom-LOD events, 5 multi-axis 2D projections, accepted R9 mean 8.50), and `urth` (2 toggleable canonical `geography.overlays[]`, accepted R3 mean 8.00), plus the independent-zoom side-by-side Timeline ↔ Map split-view reader (`atlas/reader/{crosslink,split}.js`). Sibling Coldfire cutaways (`coldfire-{forest,east,camp,longmonth,bond,genealogy,phase}`) keep their accepted prior-wave plates with updated 4-tier tags pending a Phase 2 cutaway modernization pass. See [the museum-print refactor report](museum-refactor-report.md).
6. Malazan, paused on 29 December 2026 after the fourth independent review. The [first reading](algorithm.md#1--read), registry checks and independent sampling cover all 31 available volumes. *Upon a Dark of Evil Overlords* remains unavailable. All 782 available units have citations. Readers confirmed 329,676 of 331,442 claims. The remaining 1,766 include proposed corrections that have yet to reach these sources. The coordinator can resume from the private handoff with no outstanding leases. **Do not touch `malazan` without owner confirmation** (owned separately).

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete | 9 of 9 sheets (`coldfire-timeline` + `coldfire` refactored to 4-tier museum-print prototype with zoom-LOD & overlays; 7 sibling sheets tagged with 4-tier taxonomy pending Phase 2 cutaway pass) | yes |
| The Wizard Knight, 2 volumes | complete | 7 of 7 accepted (with `character_groups` backfill) | yes |
| Pirate Freedom | complete | 5 of 5 accepted (with `character_groups` backfill) | yes |
| The Sorcerer’s House | complete | 5 of 5 accepted (mends + `character_groups` backfill) | yes |
| Dracula | complete (29 chapters read; 3,843 of 3,843 claims judged right) | 6 of 6 accepted (added reference base map `dracula-map`, `dracula` relabeled `Cutaway`, single-stop `of` on `dracula-whitby`) | yes |
| Wuthering Heights | complete (34 chapters read; 2,780 of 2,780 claims judged right) | 6 of 6 accepted (added reference base map `wuthering-heights-map`, single-stop `of` on `wuthering-heights-window`) | yes |
| The War of the Worlds | complete (28 chapters read; 2,318 of 2,318 claims judged right; 2 of 2 look) | 5 of 5 accepted (single-stop `of` on `war-worlds-thunder-child`) | yes |
| The Solar Cycle, 12 volumes | complete (329 of 329 chapters read; 12 of 12 facts & sample passed; 46,089 of 46,208 claims judged right — 119 open across 15 homes in `$CORPUS` after applying 59 claim corrections, 6 citations, and 8 itinerary order fixes) | 9 canonical sheets accepted (`solar-cycle-timeline` R9 mean 8.50, `urth` R3 mean 8.00, `solar-viron` R9 `--words` mean 7.75, 6 sibling `--words` accepted; 3 legacy speculative sheets retired to `STAGE=off`) | yes |
| Malazan, 31 volumes available | 782 units read in 910 assignments, including 393 independent samples and 121 joins. The registry now has 77,552 entities. The sources cover 25,087 scenes, 16,965 events and all 2,881 questions. Review continues. | old sheets, none judged | no |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`.

## Completed in the 29 December 2026 Cold Review #2 follow-up phase

Paused cleanly before starting the per-book guidance refactor. Every item below is committed locally on `main` (unpushed) and verified against `check-sources.js` (0 errors across all 8 published groups), `guide.js --check`, `depth.js --check`, `lint-canon.js` (0 errors), `node --test tests/*.test.js`, corpus `unittest`, and `check_leakage.py --all` (0 leaks):

- **Item 2 — Dedicated reference-only base maps (`dracula-map`, `wuthering-heights-map`):**
  - Built and registered `dracula-map` (*From the Carpathians to the Thames*, `chart: "land"`, north-up, unbroken solo character paths + `The Council of Six`), independently **accepted in Round 2** by `Arthur` (mean **8.25**); relabeled `dracula` (*The Race for the Sunset*) from `kind: "Map"` to `"Cutaway"` (accepted R3, **8.25**).
  - Built and registered `wuthering-heights-map` (*Gimmerton and the Moors*, `chart: "land"`, 4-mile parish scale bar, 12 unbroken solo character routes + 2 household groups with canonical `told`), independently **accepted in Round 3** by `Beatrice` (mean **8.25**).
  - Refreshed `README.md` (`tools/guide.js`) and `research/depth-audit.json` (`tools/depth.js --write`); `44 of 55` sheets currently accepted (all `43 of 43` non-Solar-Cycle sheets + `solar-cycle-timeline`).
- **Item 3 — Reader, export, linter, and leakage-firewall hardening:**
  - Added `MR.hasFixedTimelineAxes()` in `atlas/reader/state.js` and hid inert Fit-axes controls on painted engraved-band timelines (`atlas/reader/dynamic-ui.js`, `atlas/reader/journeys-ui.js`).
  - Forwarded active stop `chosen` (`trips.lit(...)`) into `plateOpts`, `tiledOptions`, and `trips.sheet()` in `atlas/reader/export.js` and `atlas/journeys.js` so partial-stop exports filter single-stop `titleOwners`.
  - Enforced `sheet.canon_only` against speculative items/hypotheses and caught plain-kind story captions on `land`/`stars` base maps in `tools/review/strict.js` (covered by new `tests/cold-review2-fixes.test.js`).
  - Extended `$CORPUS/tools/check_leakage.py` to check all extensions in `file_names` (tested in `test_check_leakage.py`).
- **Item 4 — Single-stop `of` ownership and minor visual/copy mends:**
  - Added single-stop `of` / `K.belongs` ownership on `dracula-whitby` (accepted R4, **8.25**), `war-worlds-thunder-child` (accepted R5, **8.25**), and `wuthering-heights-window` (accepted R4, **8.00**).
  - Fixed Stop 5 typo (`"made him to take"` → `"made him take"`) on `sorcerers-house-timeline` (accepted R9 `--words`, `Tamsin`, **8.00**).
  - Moved `Riverman Inn` resting title and zoomed `Trelawny’s office` / `Police headquarters and jail` offsets on `sorcerers-house-medicine-man` (picture + groups accepted R12–R14, `Ulric` / `Yolanda`, **7.75**).
  - Removed unmarked SW sea dashed circle (`vague(spot["world-river-uroboros"])`) in `tools/generators/solar-cycle/urth-geo.js`, shifted `Matachin Tower` cleanly outside the eastern Citadel rampart (`offset: [32, 1]`) in `tools/generators/solar-cycle/urth.js`, and fixed `solar-cycle-epistemic`’s 12-book tour bundle title/series (`"The Solar Cycle"` instead of `"Return to the Whorl"`).
- **Item 5 — `character_groups` backfill across earlier published books:**
  - Added `members`-backed expandable `character_groups` routes and re-accepted via independent `--words` rounds on `coldfire` (R14 `Ulric`, **8.13**), `wizard-knight-mythgarthr` (R13 `Tamsin`, **7.75**), `pirate-freedom` (R12 `Tamsin`, **8.00**), and `sorcerers-house-medicine-man` (R14 `Yolanda`, **7.75**); updated per-book tests for `members`-backed routes.
- **Item 6 — Per-sheet and per-group DAG input hashing (`$CORPUS/tools/dag.py`):**
  - Scoped `draw/{g}/*` `made_from` hashes to sheet-relevant domain files and `publish/{g}` to group-scoped digests of `registry.json` + `site.json` (verified in `test_dag.py`, 31/31 pass).
- **Item 1 — Solar Cycle claims re-verification (paused cleanly at 313/328 homes done):**
  - Re-judged reopened homes across all 12 volumes + `uncited` with blind readers (`oswald`, `quentin`, `rosalind`, `pippa`, `soren`, `felix`, `greta`, `hugo`), advancing `3 claims` from `188 done / 140 ready` to **`313 done / 15 ready`** (`46,089 / 46,208` right, `0` wrong-chapter citations, `0` manual hand-fixes).
  - Applied `59` double-read claim corrections, `6` chapter citations, and `8` manual itinerary ordering/place fixes (`calde/patera-silk`, `calde/maytera-mint`, `exodus/hyacinth`, `exodus/maytera-marble`, `exodus/oreb`) and regenerated all 12 Solar Cycle sheets (`check-sources.js`: 0 errors, 0 warnings; `depth.js`: 12/12 pass; `solar-cycle.test.js`: 9/9 pass).

## Next steps, in order

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | Close the remaining `119` open Solar Cycle claims (`15` homes in `$CORPUS`: `40` named-chapter claims + `79` `uncited` claims) and run final `claims.py apply` | careful | 2 blind judges | `claims.py check --group solar-cycle` prints `CLAIMS CHECK PASSED` (`0` open) |
| 2 | Regenerate Solar Cycle sheets if #1 edits text, run any needed `--words` rounds, and run `dag.py run --group solar-cycle` | eyes | `--words` rounds + 1 DAG run | `check-verdicts.js` passes all active sheets and `publish/solar-cycle` stamps `done` |
| 3 | Phase 2 museum modernization: migrate the remaining 7 legacy Coldfire cutaways (`coldfire-{forest,east,camp,longmonth,bond,genealogy,phase}`) and older dark-ground cutaways (e.g. `solar-whorl`, other published groups) onto the shared archival museum-print visual family as prioritized | eyes | per-group waves | all published sheets share the unified museum aesthetic and pass cold review |
| 4 | Resume the Malazan research. Review the pending changes, then assign fresh readers to the affected chapters. Leave sheets for a later phase (owned separately — confirm with owner before touching). | careful | 554 of 780 chapter groups still open | All claims pass independent review, with facts and citations checked again. |

## Remaining minor non-blocking follow-ups

- **Remaining linter gaps (`Agnes` B4):** `strict.js` does not yet detect unowned baked character figures in `structures` or baked trails lying within 8u of roads.
- **Environment note:** `tests/review.test.js` (`preview.py` browser screenshot tests, 2 tests) requires the Python `playwright` package, which is not installed in the sandbox environment.

## What we learned, and it is easy to forget

- **Look at the picture before you believe the numbers.** `review.js` said “0 to fix” of every sheet that a judge returned.
- **Base maps and architectural cutaways stay strictly reference-only at rest.** Draw only coastlines, relief, water, roads, walls, streets, architectural structure, and reference names on Tier 2 plates; layer world phenomena via toggleable `geography.overlays[]` and character paths via `books[].routes` / `character_groups`.
- **Timelines come first and link 100% to places.** Every Tier 1 timeline uses explicit 2D multi-axis projections with 3-tier semantic zoom and `place_ids[]` on every event so side-by-side reader view syncs with Tier 2 maps.
- **No speculative visuals.** Keep `epistemic_threads`, `hypotheses`, and `riddles` archival in `sources/<group>/structures.json`; never admit them onto visual sheets.
- **Mend and `--words` rounds are cheap; full rounds are not.** If less than 5 in 100 of the plate changed since an accepted picture, `--mend` is enough; if only notes changed, `--words` is enough.
- **Do not edit words after a verdict.** Words are part of what was judged. Finish them first, and keep every displayed string in `sources/` so `check-sources.js` stays at 0 errors.
- **Heavy checks come last and once.** Suites, site build, and full leakage scans run when nobody works any more. `make check` and `make verify` refuse while a lease is out.
- **Push policy:** Commit locally on `main` in both repos; never push without explicit owner authorization.
