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
3. Take Coldfire, Gene Wolfe (*The Wizard Knight*, *Pirate Freedom*, *The Sorcerer’s House*, and the 12-volume *Solar Cycle*), *Dracula*, *Wuthering Heights*, *The War of the Worlds*, and *Malazan* through the process. **Done:** all **9** books (**62** active sheets) are published in [data/site.json](../data/site.json).
4. Second review from cold, unified museum-print 4-tier refactor (D1–D4), Phase 2B cutaway modernization across all 29 dark-ground cutaways, reader callout scroll polish, Malazan Stage 3–7 native production & retirement of superseded legacy sheets, and Research Queue Batch 1 (*Treasure Island* and *Around the World in Eighty Days* through Stage 3). **Done** (30 December 2026).

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete (170 chapters read; **9,758 of 9,758 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 9 of 9 accepted (`coldfire-timeline` R15 `--mend` **8.75**, `coldfire` R19 `--words` **8.00**, all 7 Phase 2B archival cutaways modernized & accepted **7.75–8.50**) | yes |
| The Wizard Knight, 2 volumes | complete; **70 post-refactor claims open** (`59` core-fact + `11` `sheets/*`; `8,982 / 9,052` right) | 7 of 7 accepted (`wizard-knight-timeline` R5 **8.50**, all Phase 2B archival cutaways modernized & accepted **7.75–8.75**); DAG `draw` stamps need refresh after claim closure | yes |
| Pirate Freedom | complete; **17 post-refactor claims open** (`6` core-fact + `11` `sheets/*`; `4,478 / 4,495` right) | 4 of 4 active accepted (`pirate-freedom-timeline` R12 **7.75**, Phase 2B `castillo-blanco` & `genealogy` modernized & accepted; `pirate-freedom-board` retired per D3); DAG `draw` stamps need refresh | yes |
| The Sorcerer’s House | complete; **17 post-refactor claims open** (`9` core-fact + `8` `sheets/*`; `3,561 / 3,578` right) | 4 of 4 active accepted (`sorcerers-house-timeline` R14 **8.00**, Phase 2B `sorcerers-house` & `medicine-man` modernized & accepted; `sorcerers-house-letters` retired per D3); DAG `draw` stamps need refresh | yes |
| Dracula | complete (29 chapters read); **54 post-refactor claims open** (`11` core-fact `itineraries` + `43` `sheets/*`; `3,821 / 3,875` right) | 6 of 6 accepted (`dracula-timeline` R5 **8.00**, `dracula-map` R2 **8.25**, all Phase 2B archival cutaways modernized & accepted **8.00–9.00**) | yes |
| Wuthering Heights | complete (34 chapters read); **40 post-refactor claims open** (`20` core-fact `chronology`/`itineraries` + `20` `sheets/*`; `2,749 / 2,789` right) | 6 of 6 accepted (`wuthering-heights-timeline` R7 **8.25**, `wuthering-heights-map` R3 **8.25**, all Phase 2B archival cutaways modernized & accepted **8.50–9.25**) | yes |
| The War of the Worlds | complete (28 chapters read; 2 of 2 `look`); **75 post-refactor claims open** (`13` core-fact `itineraries` + `62` `sheets/*`; `2,281 / 2,356` right) | 5 of 5 accepted (`war-worlds-timeline` R5 **8.25**, `war-worlds` R5 **8.75**, all Phase 2B archival cutaways modernized & accepted **7.75–8.25**) | yes |
| The Solar Cycle, 12 volumes | complete (329 of 329 chapters read; **46,006 of 46,006 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 9 of 9 active canonical sheets accepted (`solar-cycle-timeline` **9.00**, `urth` **8.75**, `solar-whorl` **8.25**, Phase 2B `solar-house-absolute` **8.25** & `solar-tzadkiel-ship` **8.50**, all siblings accepted; 3 legacy speculative sheets retired per D3) | yes |
| Malazan, 31 volumes available | complete (782 units read; 77,552 entities; 25,087 scenes; 16,965 events; **331,440 / 331,440** Stage 3 core fact claims right; **1,104 `sheets/*` display-wording claims open** — required per 30 Dec policy; *Upon a Dark of Evil Overlords* unavailable and disclosed via `limited` in `data/site.json`) | **12 of 12** canonical Standard-3 sheets accepted (`malazan-timeline` R2 **8.50**, `malazan` R6 **7.75**, `kharkanas` R3 **8.50**, `malazan-darujhistan` R6 **7.75**, `malazan-malaz-city` R4 **8.25**, `malazan-letheras` R5 **8.50**, `malazan-li-heng` R4 **8.25**, `malazan-moons-spawn` R3 **8.75**, `malazan-genealogy` R5 **9.00**, `malazan-houses` R2 **7.75**, `malazan-cosmology` R2 **8.00**, `malazan-relics` R2 **8.50**); 6 superseded legacy sheets retired (`STAGE=off`) & aliased in `data/collection.json`; 7 legacy monolithic generators removed | yes (`limited`) |
| Treasure Island | Stage 3 complete (`35` units read, `948` facts, **2,787 of 2,787 claims right — `CLAIMS CHECK PASSED`**; run `make run` in `$CORPUS` to refresh `0 ingest` stamp) | ready for Stage 4–7 (`4 choose`) | no |
| Around the World in Eighty Days | Stage 3 complete (`37` units read, `1,217` facts, **3,128 of 3,128 claims right — `CLAIMS CHECK PASSED`**; run `make run` in `$CORPUS` to refresh `0 ingest` stamp) | ready for Stage 4–7 (`4 choose`) | no |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`.

## Completed in the 30 December 2026 Full Wave

- **Phase 2B Dark-Ground Cutaway Modernization (all 29 remaining cutaways across all 8 prior published books):** Migrated all 9 Phase 2B-1 cutaways (`solar-house-absolute`, `solar-tzadkiel-ship`, and all 7 Coldfire cutaways) and all 20 Phase 2B-2 cutaways across *The Wizard Knight*, *Pirate Freedom*, *The Sorcerer’s House*, *Dracula*, *Wuthering Heights*, and *The War of the Worlds* onto the unified museum-print parchment/engraved elevation style (`horizon: 958` dark-ground backdrops retired), all verified via independent blind visual review.
- **Reader Callout Scroll Polish (`atlas/reader/{chrome.css,events.js,main.js}`):** Added scrollable `.body-scroll` regions, subtle `.callout-scroll-cue` bottom chevrons on overflowing callouts (desktop and `390×844` mobile), and automated tests in `tests/callout-scroll.test.js`.
- **Malazan Stage 3–7 End-to-End Publication (12 canonical Standard-3 sheets):**
  - Closed all Stage 3 corpus claims (`331,440/331,440` right, `0` open), passed `check-fitness.js --group malazan` (`0` issues), authored all 12 sheets cleanly under `tools/generators/malazan.js` + `tools/generators/malazan/*.js` (`16,965` events on `malazan-timeline`, `221` routes on `malazan`, 4 urban surveys, Moon’s Spawn cutaway, two Tier 3 relation/lineage plates with 10 canonical relation kinds & opt-in `keyArrows`, two Tier 4 structural boards), and cleared independent blind visual review on **all 12 of 12 sheets** (means **7.75–9.00**; **`62 of 62` active sheets accepted, `5` retired verified**).
  - Retired the 6 superseded legacy sheets (`malazan-capustan`, `malazan-yghatan`, `malazan-chain-flow`, `kharkanas-genealogy`, `kharkanas-schism`, `necromancers` -> `STAGE=off` with redirect aliases in `data/collection.json`), removed the 7 legacy monolithic generators, added Malazan (with `limited` notice for unavailable *Upon a Dark of Evil Overlords*) to `data/site.json`, updated `data/works/malazan.json` (`upon-a-dark-of-evil-overlords` set to `basis: "notice"` with publication year `2020` and `reading-access.md` entry), updated `data/comparisons.json`, added multi-genealogy indexing in `tools/guide.js` and Standard-3 unavailable-volume matching in `tools/inventory.js`, reconciled all legacy unit tests (`2,762/2,762` non-Playwright tests pass), and verified `make check-sheets check-register`, `make site budgets` (`_site/data/search.json` `89.5 KiB / 1200 KiB`, `_site` `28.3 MiB / 256 MiB`), `LEAKAGE CHECK PASSED`, and live headless Chromium CDP QA at desktop (`1440×900`) and mobile (`390×844`) with `0` errors.
- **Corpus Storage Plan Phase 2 & Research Queue Batch 1:** Completed Plan items `#2`, `#3b`, `#5b`, `#6` (`479/479` corpus unit tests pass) and completed *Treasure Island* and *Around the World in Eighty Days* through Stage 3 (`CLAIMS CHECK PASSED` on both; `sources/{treasure-island,eighty-days}/` published).
- **Coldfire & Solar Cycle Full Stage 0–6 Closure & Stage-7 Gate Verification:** Rebuilt both `coldfire` and `solar-cycle` registries onto Plan #6, closed all `242` post-refactor Coldfire claims across 47 homes via 3 blind convergence waves (`20/20` packs kept, `0` refusals; **`CLAIMS CHECK PASSED: coldfire, 9758 claims`**), repaired `within_id` eastern-mountain/valley parentage and Day-13 `nb-ian-at-the-altar` / `wtnf-casca-makes-his-offering` ordering plus 12 claim wordings in `sources/coldfire/`, regenerated `coldfire-timeline` (R15 `--mend` `elara` **8.75**, `0.215%` max pixel delta) and `coldfire` (R19 `--words` `fiona` **8.00**), refreshed `research/depth-audit.json`, fixed `tests/library.test.js` to validate `siteBooks().limits[title]` against Malazan’s `limited` card tag, and verified `make check-sheets check-register`, `make site budgets`, `2,762/2,762` non-Playwright Node tests, and `LEAKAGE CHECK PASSED` (`0` leaks across `7,744` files / `613` texts); only `dag.py` `publish/{coldfire,solar-cycle}` remains `unchecked` because `Makefile` exports `PYTHON=python3`, triggering the 2 Playwright-gated tests in `tests/review.test.js`.

## Next steps, in order

Detailed private execution checklist (including `$CORPUS` claim counts, Storage Plan `#7` retrofit, and weak-agent DAG guardrails) lives in `$CORPUS/docs/handoff.md`.

### Settled policy decisions (30 December 2026)

- **Artifact taxonomy ([museum-refactor-report.md](museum-refactor-report.md)):** Keep the 4 canonical tiers and `diagram:board` + kit helpers. `#1 Custody`, `#3 Rosters/Ranks`, and `#5 Calendars` are settled as supported today; `#2 POV/Discourse` stays on `reading-2d` timelines + `diagram:board`; add structured `sources/` + `sheet.schema.json` `scope` support for **`#4 Quantitative Ledgers`** when Batch 2 (`iliad`/`anabasis`/`gallic-war`) needs it; skip `#6 Glossary Concordances` as standalone plates.
- **Claims coverage:** Keep `sheets/*` display-wording claims inside `claims.py` — every published book must pass `claims.py check` with `0` open claims (both core facts and `sheets/*`).
- **Storage Plan `#7`:** Build both per-observation disposition accounting (Part A) and blind recall sampling (Part B), including a full Malazan retrofit, before expanding to Research Queue Batch 2+.

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | **Close published-book claims & DAG drift (`$CORPUS` + regenerated sheets here):** close the `273` open claims across `wizard-knight` (`70`), `war-worlds` (`75`), `dracula` (`54`), `wuthering-heights` (`40`), `pirate-freedom` (`17`), and `sorcerers-house` (`17`), then Malazan’s `1,104` `sheets/*` claims; regenerate affected sheets + `--words` confirmations; refresh `treasure-island` & `eighty-days` ingest stamps | careful | 7 groups (`1,377` claims) | `claims.py check --group <g>` passes (`0` open) on all 9 published groups + Batch 1, `check-verdicts.js` `62/62` accepted, `check-sources.js` `0` errors |
| 2 | **Harden CI, weak-agent guardrails & Storage Plan `#7`:** here, add `make check` to `.github/workflows/pages.yml` (PRs + `main`), fix Playwright auto-skip in `tests/review.test.js` (unblocking local `publish/*`), and add `.github/CODEOWNERS`; in `$CORPUS`, enforce `dag.py` trial probation + 1-in-5 `second` sampling, stage `look` answers for `careful` verification, add path-allowlist CI + worker-pack harness, and implement Storage Plan `#7` (Part A + Part B) with the full Malazan disposition retrofit & recall baseline | tooling | both repos | `make check` passes locally & in PR CI, `publish/*` settles cleanly in `$CORPUS`, new guardrail & Plan `#7` tests pass, Malazan recall baseline recorded |
| 3 | **Stage 4–7 production for Research Queue Batch 1 (`treasure-island`, `eighty-days`):** run `4 choose` → `5 draw` → `6 judge` → `7 publish` for both books, close their `sheets/*` claims, and add them to `data/site.json` | full pipeline | 2 books | `check-fitness.js`, `check-sources.js`, `check-verdicts.js`, `claims.py check`, `make check`, `make site budgets`, and `check_leakage.py --require-complete` pass |
| 4 | **Research Queue Batch 2+ & calibrated small-model trial (`$CORPUS` + `#4` ledger schema here):** create `series/*.json` + `0 ingest` for Batch 2 (`iliad`, `odyssey`, `aeneid`); run the first calibrated small-model `read` trial (scored by `supplement.py --second` + Plan `#7` Part B blind recall) before scaling across the `510` ready reading jobs and Batches 2–9; add structured `#4 Quantitative Ledgers` support when Batch 2 requires it | corpus + schema | per batch | Trial recall/error metrics recorded; Batch 2 passes Stage 3 cleanly under enforced guardrails |

## Environment notes

- `tests/review.test.js` (`preview.py` browser screenshot tests, 2 tests) requires the Python `playwright` package, which is not installed in the sandbox environment. All live browser QA in this environment runs directly against headless `/usr/bin/chromium` via CDP (`tools/world.ChromiumCDP`).

## What we learned, and it is easy to forget

- **Look at the picture before you believe the numbers.** `review.js` said “0 to fix” of every sheet that a judge returned.
- **Base maps and architectural cutaways stay strictly reference-only at rest.** Draw only coastlines, relief, water, roads, walls, streets, architectural structure, and reference names on Tier 2 plates; layer world phenomena via toggleable `geography.overlays[]` and character paths via `books[].routes` / `character_groups`.
- **Timelines come first and link 100% to places.** Every Tier 1 timeline uses explicit 2D multi-axis projections with 3-tier semantic zoom and `place_ids[]` on every event so side-by-side reader view syncs with Tier 2 maps.
- **No speculative visuals.** Keep `epistemic_threads`, `hypotheses`, and `riddles` archival in `sources/<group>/structures.json`; never admit them onto visual sheets.
- **Keep `sources/registry.json` metadata complete (`subject`, `title`, `author`).** `tools/site-books.js` keys `data/site.json` `limited` notices by `registry.groups[group].title`.
- **Sort `present_ids` alphabetically in generated sheet JSON.** Unsorted kebab-case ID arrays can accidentally match glossary or dramatis-personae word runs in `check_leakage.py`.
- **Push policy:** Commit locally on `main` in both repos; never push without explicit owner authorization.
