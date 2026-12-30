# Where the project stands, and what comes next

Updated on 30 December 2026. This page is a snapshot, not a rule: [the algorithm](algorithm.md) says how the work is done, and the tools say what is true today. When a point below is done, delete it. When the page is empty, delete the page.

```sh
node tools/check-verdicts.js                  # which sheets are accepted, returned or changed since
node tools/check-fitness.js                   # 4-tier non-speculative compliance across published books
cd $CORPUS && make status GROUP=<group>       # which jobs are done, ready or waiting
```

`$CORPUS` is the private text repository beside this one. Its own `docs/handoff.md` has what cannot stand here.

## The aim

The best visual companions to these books that anybody has made: every fact read from the text and checked, every picture worth framing. The order of the whole plan is:

1. Review the process and the drawings from cold. **Done.**
2. Repair what the review found. **Done**: the eight stages, the job graph, the sources apart from the drawing, a judge for every note and every picture.
3. Take Coldfire, Gene Wolfe (*The Wizard Knight*, *Pirate Freedom*, *The Sorcerer’s House*, and the 12-volume *Solar Cycle*), *Dracula*, *Wuthering Heights*, and *The War of the Worlds* through the process. **Done:** all 8 books are published in [data/site.json](../data/site.json).
4. Second review from cold, of the process, tools, base-map layering, and all 8 published books, plus follow-up items 1–6. **Done** (including full closure of Solar Cycle claims verification at `46,006 / 46,006` right).
5. **Unified museum-print & 4-tier canonical refactor (29–30 December 2026 — live across all 8 published books):** Guidance, schemas (`sources/schema/{manifest,fitness,sheet}.schema.json`), checkers (`check-fitness.js`, `check-sources.js`, `review.js`, `review/strict.js`, `review/lineage.js`), engine/reader hardening, and site-wide Tier 1 museum timelines are complete under D1–D4:
   - **D1:** One shared archival museum-print visual system across all sheets (`engine/styles/*.json`), print/framing ready (A3/A2/A1/24×36). Retired bespoke per-book over-theming, dark-ground chiaroscuro storybook paintings (`horizon: 958`), axis-less painted timelines (`picture` mode), per-book cartoon `cast.js`/`folk.js` dioramas, and the anti-uniformity frame penalty.
   - **D2:** Strict four-tier canonical production order: **Tier 1 `timeline`** (2D multi-axis zoom-resolution, 100% `place_ids[]` map-linked) → **Tier 2 `atlas`** (reference-only maps/cutaways + dynamic `geography.overlays[]` + solo routes & `character_groups`) → **Tier 3 `relations`** (genealogies, character relations & progressions) → **Tier 4 `structure`** (non-speculative canonical systems). All 8 published books in `sources/registry.json` now start on a Tier 1 `*-timeline` sheet (`sheets[0]`) and pass `node tools/check-fitness.js` with `0` issues.
   - **D3:** Speculative visuals disallowed (`"speculative"` tier removed; `epistemic_threads` / `hypotheses` / `riddles` stay strictly archival in `sources/<group>/structures.json`; `check-sources.js` fails unconditionally on `epistemic_thread_ids`/`hypothesis_ids` in active sheet scopes). All 5 legacy speculative/riddle boards (`solar-cycle-epistemic`, `solar-new-sun-loops`, `solar-whorl-pantheon`, `pirate-freedom-board`, `sorcerers-house-letters`) are retired (`STAGE=off`) and removed from active registries.
   - **D4:** Removed obsolete historical baseline audit docs, legacy research plan folders, legacy pre-algorithm subject briefs, queue tooling, and the anti-uniformity frame checker.
   - **Site-wide museum rollout & visual verification (30 December 2026; 50 of 50 active sheets accepted, 5 retired verified):** Rebuilt all 6 remaining published timelines (`wizard-knight-timeline`, `dracula-timeline`, `war-worlds-timeline`, `wuthering-heights-timeline`, `pirate-freedom-timeline`, `sorcerers-house-timeline`) onto Standard-3 engraved multi-axis zoom-LOD plates; modernized `solar-whorl` from a dark painted scene to an engraved archival cutaway (`109.2 KiB` raw / `28.5 KiB` gzip, 2 canonical overlays, accepted R10 mean **8.25**); added 3 Martian campaign overlays to `war-worlds` (accepted R5 mean **8.75**); and polished `coldfire`, `coldfire-timeline`, `solar-cycle-timeline`, and `urth` (means **8.00–9.00**). See [the museum-print refactor report](museum-refactor-report.md).
6. **Malazan fourth-review reconciliation Steps 1–3 (30 December 2026 — complete):** Applied the exact `248` reviewed keys, all `7` facts batches (`329` rows), and all `6` bounded Step-3 *Deadhouse Gates* / *Suncurl* fixes. All 31 available volumes (782 units) pass `check-sources.js --group malazan --facts` (`0` errors, `0` warnings) and `check_leakage.py --require-complete` (`0` leaks). Claims stand at `329,458 / 331,441` confirmed (`1,983` open across `535` chapter homes, `3` needing a hand). *Upon a Dark of Evil Overlords* remains unavailable. Resume remaining open Malazan homes only with owner confirmation.

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete | 9 of 9 accepted (`coldfire-timeline` R14 **8.75**, `coldfire` R18 **8.00** with 3 overlays; 7 sibling sheets tagged with 4-tier taxonomy pending Phase 2B cutaway pass) | yes |
| The Wizard Knight, 2 volumes | complete | 7 of 7 accepted (`wizard-knight-timeline` rebuilt Standard-3 429-event zoom-LOD R5 **8.50**, `character_groups` on `wizard-knight-mythgarthr`) | yes |
| Pirate Freedom | complete | 4 of 4 active accepted (`pirate-freedom-timeline` rebuilt Standard-3 132-event zoom-LOD R12 **7.75**; `pirate-freedom-board` retired per D3) | yes |
| The Sorcerer’s House | complete | 4 of 4 active accepted (`sorcerers-house-timeline` rebuilt Standard-3 137-event zoom-LOD R14 **8.00**; `sorcerers-house-letters` retired per D3) | yes |
| Dracula | complete (29 chapters read; 3,843 of 3,843 claims right) | 6 of 6 accepted (`dracula-timeline` rebuilt Standard-3 204-event zoom-LOD R5 **8.00**; reference base map `dracula-map` R2 **8.25**) | yes |
| Wuthering Heights | complete (34 chapters read; 2,780 of 2,780 claims right) | 6 of 6 accepted (`wuthering-heights-timeline` rebuilt Standard-3 98-event pure 2-estate zoom-LOD R7 **8.25**; reference base map `wuthering-heights-map` R3 **8.25**) | yes |
| The War of the Worlds | complete (28 chapters read; 2,318 of 2,318 claims right; 2 of 2 look) | 5 of 5 accepted (`war-worlds-timeline` rebuilt Standard-3 86-event zoom-LOD R5 **8.25**; `war-worlds` upgraded with 3 Martian overlays R5 **8.75**) | yes |
| The Solar Cycle, 12 volumes | complete (329 of 329 chapters read; 12 of 12 facts & sample passed; **46,006 of 46,006 claims judged right — `CLAIMS CHECK PASSED`**) | 9 of 9 active canonical sheets accepted (`solar-cycle-timeline` **9.00**, `urth` **8.75**, modernized `solar-whorl` cutaway **8.25**, 6 sibling sheets accepted; 3 legacy speculative sheets retired per D3) | yes |
| Malazan, 31 volumes available | 782 units read; 77,552 entities; 25,087 scenes; 16,965 events; 2,881 questions; Steps 1–3 of fourth-review reconciliation complete (`329,458 / 331,441` claims confirmed across `535` remaining open homes) | old sheets, none judged (engine benchmarked at 531 ms for 16,965 events) | no |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`.

## Completed in the 30 December 2026 Cold Review & Site-Wide Rollout Wave

- **Engine, Malazan-scale performance, and reader UX hardening:**
  - Optimized `atlas/render/timeline-layout.js`, `atlas/canvas/timeline.js`, `atlas/canvas/hit.js`, and `atlas/reader/compositor.js`: real Malazan chronology (`16,965` events, `2,795` links, `32` volumes) dropped from `33.3 s` → **`531 ms`** (`62.8×` faster), `volumes` dropped from `9.5 s` V2 fallback → **`432 ms`** engraved, `reading-2d` SVG shrank `988.5 KiB` → **`44.9 KiB`**, and `hitTest` at 4× dropped `7.33 ms` → **`0.186 ms/call`**.
  - Fixed phantom LOD hit-testing (`_liveVisible === false` guard + shared `timelineLodZoom()`), dropped LOD-only track IDs (`hide`/`nettle`), `reading-2d` progressive milestone un-culling on zoom, off-screen zoomed LOD link & orphaned pill suppression, `#callout`-aware hover pill clamping, depth-2 LOD marker collision elimination, `exportTiledPNG` overlay/LOD/playhead forwarding, Blueprint luminance lift, and distinct Ink dashes (`time-loop`).
  - Hardened split-view, crosslink, overlays, and mobile chrome (`atlas/reader/{split,crosslink,journeys-ui,state,main,explorer}.js`, `atlas/reader/{split,chrome}.css`, `atlas/render/overlays.js`): `#splitSheetMenu` z-index above `#splitOverlayBar`, single-row compact dark overlay bar, `place_ids[0]` crosslink priority, `focusDiagramEntry` peer sync, `ov:` URL hash persistence, mobile horizontal split divider + visible zoom controls, `closeSplit()` VRAM/RAF teardown, and ARIA listbox keyboard navigation.
- **Data integrity, D3 compliance, and policy gates (Corpus Storage Plan #4):**
  - Hardened `tools/kit/source.js` `sliceSource` (`0` broken references across all `130/130` group and volume slices, `0` leaked nested non-canonical claims) and `tools/export-research.js` (`0` silently dropped records across all `9` groups).
  - Restored `+702` Solar Cycle / `+134` Coldfire inspector map links via `placeParents` and `+841` Solar Cycle timeline→genealogy links via `tagSheet` `present_ids` (`atlas/reader/dynamic-ui.js`).
  - Closed remaining D3 speculative gaps (`pirate-freedom-board` & `sorcerers-house-letters` retired, `epistemic_thread_ids`/`hypothesis_ids` stripped from all active scopes and banned in `check-sources.js`), fixed all `check-fitness.js` issues across all 8 published books (`0` to fix), wired `check-fitness.js` and `depth.js --check` into `Makefile` `check-register`, and closed remaining `strict.js` B4 linter gaps (baked character figures in `structures` and baked trails near roads).
- **Site-wide museum plates & Solar Cycle claims closure:**
  - Rebuilt all 6 remaining published timelines (`wizard-knight-timeline`, `dracula-timeline`, `war-worlds-timeline`, `wuthering-heights-timeline`, `pirate-freedom-timeline`, `sorcerers-house-timeline`), modernized `solar-whorl` to an engraved museum cutaway, added 3 Martian campaign overlays to `war-worlds`, and polished `coldfire`, `coldfire-timeline`, `solar-cycle-timeline`, and `urth` — all verified via independent blind visual review (`50 of 50` active sheets accepted, means **7.50–9.00**).
  - Closed all remaining Solar Cycle claims with fresh blind judges (`iris`, `keiko`, `nadia`, `tomas`, `vera`, `willem`), reaching **`46,006 / 46,006` right (`CLAIMS CHECK PASSED`)**, regenerated Solar Cycle sheets, and confirmed updated prose via blind `--words` review (`Hester`).

## Next steps, in order

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | **Phase 2B cutaway modernization:** migrate the remaining 7 legacy Coldfire cutaways (`coldfire-{forest,east,camp,longmonth,bond,genealogy,phase}`) and older dark-ground cutaways (`solar-house-absolute`, `solar-tzadkiel-ship`, earlier books) onto the shared archival museum-print visual family (`solar-whorl` pattern) as prioritized | eyes | per-group waves | all secondary cutaways share the unified museum aesthetic and pass cold visual review |
| 2 | **Malazan remaining open claims (owner-coordinated):** review the `3` remaining hand-fix notes and assign fresh blind readers to the `535` open chapter homes (`1,983` claims); leave Malazan sheets for Stage 4–6 natively under D1–D3 | careful | 535 chapter homes | `claims.py check --group malazan` passes (`0` open) and `facts` / `check_leakage.py --require-complete` stay green |
| 3 | **Corpus Storage Plan Phase 2 follow-ups (`$CORPUS`):** per-unit evidence & manifest indexing and remaining storage plan items as prioritized | code | targeted | acceptance checks in `$CORPUS/docs/corpus-storage-plan.md` pass |

## Environment notes

- `tests/review.test.js` (`preview.py` browser screenshot tests, 2 tests) requires the Python `playwright` package, which is not installed in the sandbox environment. All live browser QA in this environment runs directly against headless `/usr/bin/chromium` via CDP.

## What we learned, and it is easy to forget

- **Look at the picture before you believe the numbers.** `review.js` said “0 to fix” of every sheet that a judge returned.
- **Base maps and architectural cutaways stay strictly reference-only at rest.** Draw only coastlines, relief, water, roads, walls, streets, architectural structure, and reference names on Tier 2 plates; layer world phenomena via toggleable `geography.overlays[]` and character paths via `books[].routes` / `character_groups`.
- **Timelines come first and link 100% to places.** Every Tier 1 timeline uses explicit 2D multi-axis projections with 3-tier semantic zoom and `place_ids[]` on every event so side-by-side reader view syncs with Tier 2 maps.
- **No speculative visuals.** Keep `epistemic_threads`, `hypotheses`, and `riddles` archival in `sources/<group>/structures.json`; never admit them onto visual sheets.
- **Mend and `--words` rounds are cheap; full rounds are not.** If less than 5 in 100 of the plate changed since an accepted picture, `--mend` is enough; if only notes changed, `--words` is enough.
- **Do not edit words after a verdict.** Words are part of what was judged. Finish them first, and keep every displayed string in `sources/` so `check-sources.js` stays at 0 errors.
- **Heavy checks come last and once.** Suites, site build, and full leakage scans run when nobody works any more. `make check` and `make verify` refuse while a lease is out.
- **Push policy:** Commit locally on `main` in both repos; never push without explicit owner authorization.
