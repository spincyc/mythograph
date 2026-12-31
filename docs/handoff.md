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
| The Wizard Knight, 2 volumes | complete (**9,052 of 9,052 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 7 of 7 accepted (`wizard-knight-timeline` R5 **8.50**, all Phase 2B archival cutaways modernized & accepted **7.75–8.75**); Stages 0–6 settled in DAG | yes |
| Pirate Freedom | complete (**4,495 of 4,495 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 4 of 4 active accepted (`pirate-freedom-timeline` R12 **7.75**, `pirate-freedom` R12 **8.00**, Phase 2B `castillo-blanco` & `genealogy` modernized & accepted; `pirate-freedom-board` retired per D3); Stages 0–6 settled in DAG | yes |
| The Sorcerer’s House | complete (**3,578 of 3,578 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 4 of 4 active accepted (`sorcerers-house-timeline` R14 **8.00**, Phase 2B `sorcerers-house` & `medicine-man` modernized & accepted; `sorcerers-house-letters` retired per D3); Stages 0–6 settled in DAG | yes |
| Dracula | complete (29 chapters read; **3,875 of 3,875 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 6 of 6 accepted (`dracula-timeline` R5 **8.00**, `dracula-map` R3 `--words` **8.25**, all Phase 2B archival cutaways modernized & accepted **8.00–9.00**); Stages 0–6 settled in DAG | yes |
| Wuthering Heights | complete (34 chapters read; **2,789 of 2,789 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 6 of 6 accepted (`wuthering-heights-timeline` R7 **8.25**, `wuthering-heights-map` R3 **8.25**, all Phase 2B archival cutaways modernized & accepted **8.50–9.25**); Stages 0–6 settled in DAG | yes |
| The War of the Worlds | complete (28 chapters read; 2 of 2 `look`; **2,356 of 2,356 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 5 of 5 accepted (`war-worlds-timeline` R7 `--words` **8.25**, `war-worlds` R6 `--words` **8.75**, `war-worlds-dead-london` R4 `--words` **7.75**, all Phase 2B archival cutaways modernized & accepted **7.75–8.25**); Stages 0–6 settled in DAG | yes |
| The Solar Cycle, 12 volumes | complete (329 of 329 chapters read; **46,006 of 46,006 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 9 of 9 active canonical sheets accepted (`solar-cycle-timeline` **9.00**, `urth` **8.75**, `solar-whorl` **8.25**, Phase 2B `solar-house-absolute` **8.25** & `solar-tzadkiel-ship` **8.50**, all siblings accepted; 3 legacy speculative sheets retired per D3) | yes |
| Malazan, 31 volumes available | complete (782 units read; 77,552 entities; 25,087 scenes; 16,965 events; **332,544 of 332,544 claims judged right — `CLAIMS CHECK PASSED`**, including all `1,104` `sheets/*` claims; *Upon a Dark of Evil Overlords* unavailable and disclosed via `limited` in `data/site.json`) | **12 of 12** canonical Standard-3 sheets accepted (`malazan-timeline` R3 `--mend` **8.50**, `malazan` R7 `--words` **7.75**, `kharkanas` R4 `--words` **8.50**, `malazan-darujhistan` R7 `--words` **7.75**, `malazan-malaz-city` R5 `--words` **8.25**, `malazan-letheras` R6 `--words` **8.50**, `malazan-li-heng` R5 `--words` **8.25**, `malazan-moons-spawn` R5 `--words` **8.75**, `malazan-genealogy` R6 `--words` **9.00**, `malazan-houses` R3 `--mend` **7.75**, `malazan-cosmology` R5 `--words` **8.00**, `malazan-relics` R4 `--words` **8.50**); Stages 0–6 settled in DAG; 6 superseded legacy sheets retired (`STAGE=off`) & aliased in `data/collection.json`; 7 legacy monolithic generators removed | yes (`limited`) |
| Treasure Island | Stage 3 complete (`35` units read, `948` facts); Stages 4–6 visuals & `sources/treasure-island/` separated (`sheets/*` claims open before publication) | **5 of 5** canonical Standard-3 sheets accepted (`treasure-island-timeline` R2 **7.75**, `treasure-island` R4 **7.75**, `treasure-island-hispaniola` R6 `--words` **7.75**, `treasure-island-stockade` R6 `--words` **7.75**, `treasure-island-company` R2 **7.50**) | pending `sheets/*` claims |
| Around the World in Eighty Days | Stage 3 complete (`37` units read, `1,217` facts); Stages 4–6 visuals & `sources/eighty-days/` separated (`sheets/*` claims open before publication) | **5 of 5** canonical Standard-3 sheets accepted (`eighty-days-timeline` R3 **7.75**, `eighty-days` R2 **8.00**, `eighty-days-henrietta` R2 **8.50**, `eighty-days-relations` R3 **7.75**, `eighty-days-itinerary` R3 **7.75**) | pending `sheets/*` claims |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`.

## Completed in the 30 December 2026 Full Wave

- **Phase 2B Dark-Ground Cutaway Modernization (all 29 remaining cutaways across all 8 prior published books):** Migrated all 9 Phase 2B-1 cutaways (`solar-house-absolute`, `solar-tzadkiel-ship`, and all 7 Coldfire cutaways) and all 20 Phase 2B-2 cutaways across *The Wizard Knight*, *Pirate Freedom*, *The Sorcerer’s House*, *Dracula*, *Wuthering Heights*, and *The War of the Worlds* onto the unified museum-print parchment/engraved elevation style (`horizon: 958` dark-ground backdrops retired), all verified via independent blind visual review.
- **Reader Callout Scroll Polish (`atlas/reader/{chrome.css,events.js,main.js}`):** Added scrollable `.body-scroll` regions, subtle `.callout-scroll-cue` bottom chevrons on overflowing callouts (desktop and `390×844` mobile), and automated tests in `tests/callout-scroll.test.js`.
- **Malazan Stage 3–7 End-to-End Publication (12 canonical Standard-3 sheets):**
  - Closed all Stage 3 corpus claims (`331,440/331,440` right, `0` open), passed `check-fitness.js --group malazan` (`0` issues), authored all 12 sheets cleanly under `tools/generators/malazan.js` + `tools/generators/malazan/*.js` (`16,965` events on `malazan-timeline`, `221` routes on `malazan`, 4 urban surveys, Moon’s Spawn cutaway, two Tier 3 relation/lineage plates with 10 canonical relation kinds & opt-in `keyArrows`, two Tier 4 structural boards), and cleared independent blind visual review on **all 12 of 12 sheets** (means **7.75–9.00**; **`62 of 62` active sheets accepted, `5` retired verified**).
  - Retired the 6 superseded legacy sheets (`malazan-capustan`, `malazan-yghatan`, `malazan-chain-flow`, `kharkanas-genealogy`, `kharkanas-schism`, `necromancers` -> `STAGE=off` with redirect aliases in `data/collection.json`), removed the 7 legacy monolithic generators, added Malazan (with `limited` notice for unavailable *Upon a Dark of Evil Overlords*) to `data/site.json`, updated `data/works/malazan.json` (`upon-a-dark-of-evil-overlords` set to `basis: "notice"` with publication year `2020` and `reading-access.md` entry), updated `data/comparisons.json`, added multi-genealogy indexing in `tools/guide.js` and Standard-3 unavailable-volume matching in `tools/inventory.js`, reconciled all legacy unit tests (`2,762/2,762` non-Playwright tests pass), and verified `make check-sheets check-register`, `make site budgets` (`_site/data/search.json` `89.5 KiB / 1200 KiB`, `_site` `28.3 MiB / 256 MiB`), `LEAKAGE CHECK PASSED`, and live headless Chromium CDP QA at desktop (`1440×900`) and mobile (`390×844`) with `0` errors.
- **Corpus Storage Plan Phase 2 & Research Queue Batch 1:** Completed Plan items `#2`, `#3b`, `#5b`, `#6` (`479/479` corpus unit tests pass) and completed *Treasure Island* and *Around the World in Eighty Days* through Stage 3 (`CLAIMS CHECK PASSED` on both; `sources/{treasure-island,eighty-days}/` published).
- **Step 1 Complete — Published-Book Claims Closure & Stage 0–6 DAG Settlement (all 9 published books + Batch 1):** Closed all `273` open claims across *The Wizard Knight*, *The War of the Worlds*, *Dracula*, *Wuthering Heights*, *Pirate Freedom*, and *The Sorcerer’s House* and all `1,104` Malazan `sheets/*` claims via independent blind convergence waves (`0` pack refusals across `140+` packs), applying `160`+ double-verified textual/factual corrections across `sources/` and regenerating all affected sheets (`dracula-map`, `war-worlds`, `war-worlds-timeline`, `war-worlds-dead-london`, `pirate-freedom`, and all 12 Malazan sheets). Independent blind `--words` and `--mend` verification re-confirmed **62 of 62 active sheets accepted (5 retired verified)**, `check-sources.js` (`9 groups, 0 errors, 0 warnings`), `check-fitness.js` (`0` errors), and `LEAKAGE CHECK PASSED` (`0` leaks across `631` texts); rebuilt Plan #6 registries and settled Stages 0–6 in `dag.py` across all 9 published groups plus `0 ingest` stamps on `treasure-island` and `eighty-days`.
- **Step 2 Complete — CI Hardening, Weak-Agent Guardrails & Storage Plan `#7`:** Added `check` job (`make -j"$(nproc)" TEST_JOBS=2 check`) gating deploys in [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) (running on PRs and `main`), replaced `Boolean(process.env.PYTHON)` with live `import playwright` detection in [`tests/review.test.js`](../tests/review.test.js), added [`.github/CODEOWNERS`](../.github/CODEOWNERS) protecting `/tools/`, `/engine/`, `/sources/schema/`, `/verdicts/`, `/data/site.json`, and `/.github/`, refreshed [`research/depth-audit.json`](../research/depth-audit.json), and verified `make -j4 TEST_JOBS=2 check` (`2,762` pass, `2` Playwright tests auto-skipped, `0` fail). In `$CORPUS`, shipped `dag.py` probation + `second` sampling, staged `look-verify`, `.github/workflows/ci.yml`, `check_worker_diff.py`, `worker_pack.py`, and Storage Plan `#7` (`515/515` tests OK) with the full Malazan `225,790`-row disposition retrofit and 160-fact blind recall baseline.
- **Step 3A Complete — Batch 1 (`treasure-island`, `eighty-days`) Stages 4–6 Visual Production & Blind Acceptance (10/10 Sheets):**
  - Added 5 canonical relationship edge kinds (`killing` `⚔`, `dealing` `⇌`, `rescue` `✚`, `disguise` `◌`, `sibling` `‖`) to `engine/geography.js` and `atlas/render/genealogy.js` with distinct non-color glyphs/dashes/SVG signs (`tests/genealogy-std3.test.js` & `tests/styles.test.js` passing).
  - Completed blind-ranked Stage 4 (`4 choose`, `check-fitness.js` `0 to fix` across all 11 groups), authored all 10 modular Standard-3 museum-print generators under `tools/generators/treasure-island{,.js}/*` and `tools/generators/eighty-days{,.js}/*`, promoted both groups to `"status": "separated"` in `sources/registry.json`, and cleared independent blind visual & primary-text review on **all 10 of 10 Batch 1 sheets** (means **7.50–8.50**; **`72 of 72` active sheets accepted, `5` retired verified**).
  - Reconciled legacy tests (`tests/treasure-island.test.js`, `tests/eighty-days.test.js`, `tests/companion-sheets.test.js`, `tests/verdicts.test.js`) and `tools/review/baseline.json`, regenerated `README.md` / `docs/chronology.md` / `docs/representations.md` via `node tools/guide.js`, refreshed `research/depth-audit.json` (`794 sheets, 561 pass`), and verified `check-sources.js` (`11 groups, 0 errors, 0 warnings` with full byte-identical regeneration), `lint-canon.js` (`794 sheets, 0 errors`), `2,764` non-Playwright tests passing (`2` Playwright auto-skipped, `0` fail), and `LEAKAGE CHECK PASSED` (`0` leaks across `631` texts).

## Next steps, in order

### First: the Solar Cycle on one ground and one clock

On 30 December 2026 a cold review found that `solar-whorl` (cutaway) and `solar-viron` (plan) contradict each other: the plan has Lake Limna south of the town and the villa north, as the book does, and the cutaway strings all of them out to the east. Both stood accepted. Nothing in the rules asked for more, so the rules were changed and no sheet was. The next iteration tries the new rules, with an agent that has not seen this one:

| Order | Job | What it does |
| --- | --- | --- |
| 1 | `bearings/solar-cycle` | carries the readers’ directions into `geography.bearings` and decides the ones the book gives both ways |
| 1 | `clock/solar-cycle` | says what each era counts, and brings each happening to one time |
| 2 | `ground/solar-cycle` | gives each spatial view its `axes`, and lays `tools/generators/solar-cycle/ground.json` from the plans |
| 3 | `draw/solar-cycle/solar-whorl` first, then what else falls out | cut along a line that the plan allows |
| 4 | `judge/solar-cycle/…` | beside its siblings |

Start in `$CORPUS` with `make run GROUP=solar-cycle`, which settles what only waits for a check, and then `make take GROUP=solar-cycle ME=<name> FOR=careful KIND=bearings`, the same with `KIND=clock`, and with `FOR=eyes` `KIND=ground`, `KIND=draw` and `KIND=judge`. Without `KIND` you are given the open second readings first, which this does not wait for. If a rule is unclear or a gate fires where the sheet is right, mend the rule or the gate, and write here what happened. Then the other books follow: `check-ground.js` and `check-clock.js` list what is open in each, and `tools/review/known.json` holds the plates that were there before the rules.

Known and not mended, from the same review:

- `urth`: the scale bar and two distances that the text gives do not agree. `coldfire`: a reviewer found distances that contradict one another, and nobody has checked that yet.
- `malazan`: many places stand on the maps as certain although no record says where they lie: `check-ground.js --group malazan`.
- City plans: no tool sees a journey that crosses a river or a wall. A passage by magic is a dotted line right across the land, also through what lies between.
- Tales told of an earlier time stand on the timelines without a mark.

Detailed private execution checklist (including `$CORPUS` claim counts, Storage Plan `#7` retrofit, and weak-agent DAG guardrails) lives in `$CORPUS/docs/handoff.md`.

### Settled policy decisions (30 December 2026)

- **Artifact taxonomy ([museum-refactor-report.md](museum-refactor-report.md)):** Keep the 4 canonical tiers and `diagram:board` + kit helpers. `#1 Custody`, `#3 Rosters/Ranks`, and `#5 Calendars` are settled as supported today; `#2 POV/Discourse` stays on `reading-2d` timelines + `diagram:board`; add structured `sources/` + `sheet.schema.json` `scope` support for **`#4 Quantitative Ledgers`** when Batch 2 (`iliad`/`anabasis`/`gallic-war`) needs it; skip `#6 Glossary Concordances` as standalone plates.
- **Claims coverage:** Keep `sheets/*` display-wording claims inside `claims.py` — every published book must pass `claims.py check` with `0` open claims (both core facts and `sheets/*`).
- **Storage Plan `#7`:** Build both per-observation disposition accounting (Part A) and blind recall sampling (Part B), including a full Malazan retrofit, before expanding to Research Queue Batch 2+.

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 3B | **Stage 7 publication for Research Queue Batch 1 (`treasure-island`, `eighty-days`):** blind-judge the newly authored `sheets/*` and edited source claims via `claims.py`, regenerate any affected sheets + `--words` verdicts, add both books to `data/site.json`, regenerate `README.md`, and run `make site budgets`, headless Chromium CDP QA, and `publish/*` DAG stamps | claims + publish | 2 books | `claims.py check`, `check-verdicts.js` (`72/72`), `make check`, `make site budgets`, CDP QA, and `check_leakage.py --require-complete` pass with both books live in `data/site.json` |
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
