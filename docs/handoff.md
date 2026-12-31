# Where the project stands, and what comes next

Updated on 31 December 2026. This page is a snapshot, not a rule: [the algorithm](algorithm.md) says how the work is done, and the tools say what is true today. When a point below is done, delete it. When the page is empty, delete the page.

```sh
node tools/check-verdicts.js                  # which sheets are accepted, returned or changed since
node tools/check-fitness.js                   # the choice of plates, and the plan of each museum plate
cd $CORPUS && make status GROUP=<group>       # which jobs are done, ready or waiting
```

`$CORPUS` is the private text repository beside this one. Its own `docs/handoff.md` has what cannot stand here.

## The aim

The best visual companions to these books that anybody has made: every fact read from the text and checked, every picture worth framing. The order of the whole plan is:

1. Review the process and the drawings from cold. **Done.**
2. Repair what the review found. **Done**: the eight stages, the job graph, the sources apart from the drawing, a judge for every note and every picture.
3. Take Coldfire, Gene Wolfe (*The Wizard Knight*, *Pirate Freedom*, *The Sorcerer’s House*, and the 12-volume *Solar Cycle*), *Dracula*, *Wuthering Heights*, *The War of the Worlds*, and *Malazan* through the process. **Done:** all **9** books (**62** active sheets) are published in [data/site.json](../data/site.json).
4. Second review from cold, unified museum-print 4-tier refactor (D1–D4), Phase 2B cutaway modernization across all 29 dark-ground cutaways, reader callout scroll polish, Malazan Stage 3–7 native production & retirement of superseded legacy sheets, and Research Queue Batch 1 (*Treasure Island* and *Around the World in Eighty Days* through Stage 3). **Done** (30 December 2026).
5. Raise every plate to [the museum plate](briefs/README.md), one book after another. The guidance is written, no sheet meets it yet: see [the first run](#first-the-museum-plate-on-treasure-island).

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
| The Solar Cycle, 12 volumes | All 329 chapters read. The local revision has 46,213 of 46,226 claims judged right and 13 open. | The genealogy stands. See [the eight fresh verdicts](#the-solar-cycle-on-one-ground-and-one-clock). | Earlier edition only |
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

### First: the museum plate, on *Treasure Island*

The owner asked on 31 December 2026 for plates of museum quality: serious, measured, true to how things look, printable and framed, with details that appear as one comes closer, and with layers to lay over a standard background. The guidance now says what that is: [the museum plate](briefs/README.md), [the forms](briefs/forms.md) and stages 3 to 6 of [the algorithm](algorithm.md). **No sheet meets it yet.** The accepted ones were measured against each other and not against real plates, and many show [the signs of a cartoon](briefs/README.md#signs-of-a-cartoon). They stay on the site until each is drawn again.

One book goes first, to prove the standard and to build the tools: *Treasure Island*. The text is in the public domain, its five sheets cover the main forms (timeline, map, ship in section, stockade, company), and it is not in `data/site.json`, so nothing public depends on it.

#### The museum plate: what the tools cannot do yet

Built in this order, each step only as far as *Treasure Island* needs it. A step is done when its last column is true **and every other sheet still has the same picture at rest**, because a changed picture ends a verdict. New behaviour therefore hangs on `"standard": 4`.

| | What | Where | Today | Done when |
| --- | --- | --- | --- | --- |
| 1 | `"standard": 4` | `engine/spec.js`, and some 70 comparisons with 3 in `engine/`, `atlas/`, `tools/` | Only 3 is accepted | 4 means everything of 3 and what follows here; the pictures of all accepted sheets are compared before and after |
| 2 | A model of heights from `base/<id>.json` | `tools/relief.py`, a compiler beside it, `atlas/render/terrain.js`, `atlas/canvas/land.js` | `relief.py` computes heights for one style and throws them away. The other two styles stamp drawn peaks and trees | One file gives shading, contours with heights, streams, lines of equal depth, slope and wood edges in all three styles, and the profile under a section |
| 3 | Measured sections | A new `tools/kit/section.js`, `atlas/render/elevation.js`, `atlas/canvas/elevation.js`, `engine/geography.js` | The width of a line follows the kind of part. No difference between cut and beyond, no materials, no scale bar. Paper grain, dark corners and sky are switches of the edition and not of a sheet | Cut, beyond, hidden and assumed each have their line. Bodies are filled by material. The scale, the levels, the measures and a small plan with A–A′ come from the table of the base |
| 4 | A true ruler | `atlas/render/timeline-layout.js`, `engine/geography.js`, `tools/kit/sheets/timeline.js` | The width of an era follows the number of its events, and the plate does not say so. The `clock` of an era is not read | Equal times have equal lengths or the scale is printed. Months, days and hours come from the clock. Moon, tide and season from the sources can lie behind |
| 5 | Layers in sets | `engine/geography.js`, `atlas/reader/state.js`, `split.js`, `explorer.js` | Overlays can be switched on one by one on maps and cutaways. Four fixed views. Nothing on timelines | The sets of `plate.sets` stand in the reader on every form, and in its address |
| 6 | Depth | The same painters | Coasts, rivers and woods stay as they are at every zoom, and the relief blurs from about 4×. On cutaways, parts and titles know no `minZoom` | Each step in `plate.depth` can be seen, in the browser and in the export alike (`shots.py --close` shows it) |
| 7 | The print | `engine/print-layout.js`, which only a test uses so far, and a command for it | An export of the plate in one size, at zoom 1, with no paper, margin or caption. A land map may weigh 128 KiB (`plateLimit` in `tools/build.js`), and contours with soundings can need more | One command makes a PDF and a picture at A3, A2, A1 or 24×36 with title, key, scale and sources, at 300 dots to the inch, with or without a set. Larger paper carries the finer depth |
| 8 | Checks | `tools/review/` | Some rules would refuse a measured drawing: “Type under 11” on small measures that appear later, “Ground drawn as a box”, “One stamp repeated” on treads and frames | At standard 4 those let true drawing pass, and the signs of a cartoon that a script can see are found: one width for all lines, stamps, glows, clouds, a cutaway without scale |

Two smaller things on the way: the painter for the browser and the one for the export differ on stairs, ropes and thin lines; and `tidy()` in `tools/kit/write.js` hides short thin lines until zoom 1.5, so that they are missing in print.

#### The first run

1. **Research.** Stevenson’s own chart of the island, printed with the book in 1883 and in the public domain, is not in the sources: its coast, hills, soundings, bearings and scale of three miles are the first thing the base needs. Where it differs from the text, the text stands and the note says so. Its rows of little trees are not a model for ours. `bearings` and `clock` are open, and there is no `research.json`: no measure of a schooner of 200 tons, of a log house and its stockade, of ship’s guns, of tides, or of a real island like it. The text gives about nine miles by five. Two events run backwards on the clock, twelve things are missing on the ruler, ten stops on the ship and one on the map. Two places of the ship have no evidence.
2. **Choice.** Each of the five views gets its `plate`, and the maps and cutaways their `axes`. `check-fitness.js --group treasure-island --plan` holds both. Without `--plan` it passes a book that nobody has planned.
3. **Tools**, steps 1 to 3 of the table, then 4 to 8 as the plates need them.
4. **Ground and base**: the island once, the ship once, the stockade cut from the island. The bases are looked at alone before anything is drawn on them.
5. **The plates**: map, ship, stockade, timeline, company. Then their prints. This run departs from the order of the tiers, because the map and the ship put the new tools to the test. The next book begins with its timeline again.
6. **Judges** who have drawn nothing here, with the real plates beside ours.
7. **What the run taught** goes into the guidance, in the page that owns the subject. This section is then cut down to what is left.

*Treasure Island* waits with step 3B below until its new plates are accepted: its words will change with its views. *Around the World in Eighty Days* can go ahead.

After that the other books follow one by one, those on the site first.

### The Solar Cycle on one ground and one clock

The repair of its sources, steps 1 to 3 below, does not depend on the museum plate and can go on beside it.

On 30–31 December the first pass settled 384 records of direction or distance, aligned the clock, then laid 301 place IDs on three local grids. The Whorl cutaway went first. Inspect it beside Viron. Looking east, north falls on the left. Blood’s villa, Viron and Lake Limna follow one another from north to south. The pole line belongs in its own west–east inset. Horn remembers the lake to the north in *On Blue’s Waters*, chapter 14. The journeys in *Lake*, chapter 6 and *Exodus*, chapter 13 put it south. The sources preserve the contrary reading.

All five eras measure order. Distances between ticks and lengths of bars cannot give elapsed years or days. Consult each span’s duration. The alternative date at the island pit shares the position of the fall. The judge found that moving the death and transfer there leaves the reader pointing to Green. Keep the uncertainty in the notes and check the lander separately. Dates in an appendix need the same proof as dates in a chapter. The translator can describe a town without going there. In *In Green’s Jungles*, chapter 19, the written account of the sleeping camp comes before the story of meeting Hide. The meeting came first in the story.

The new ground uses local distances. On Urth the half league below the Vincula and the twenty leagues from the lazaret to the Last House do not justify a continental ruler. The old 100-league bar is gone. The mapping of Thrax is enlarged. A place drawn as a point may span much of a plate. From the barracks in *Shadow*, chapter 30, the Field lies southwest and the Wall to the north and east. The setting sun in chapter 27 picks out a different stretch of that same Wall. The compound had been filed inside the Field, so the automatic direction check skipped them. Compare the city and country plates at both marks.

The reader finds at least one map mark for all 58 overview events. Of the 1,721 events, 1,686 have place IDs, 785 match a named marker directly, and 710 more match through a containing place. Of the 191 located events left without a map target, 54 are aboard Horn’s sloop, the *Wavelily* or the *Samru*. A vessel needs the position of that leg of its voyage. A permanent mark would mislead. Thirty-five other events have no matching canonical place, including editorial notes and descriptions of places that the speaker never visits.

#### Why eight came back, and where to start

The maps now agree with one another. What was still wrong is mostly where people go on them: of the seventeen faults that mislead, ten are a stop on the wrong mark or a leg that leaves the wrong way, and two a milestone that points to the wrong place. The plates were not to blame. The sources folded several places into one stop, and said “north” in a sentence that no check read. `check-journeys.js` now reads both ([the rules](sources.md#stops-legs-and-milestones)). So start in the sources, not at the plates:

1. `check-journeys.js --group solar-cycle --facts`: 42 ways told only in words. On eight of them a plate seems to go the other way, among them Gaon to its front line, New Viron to the floating plain, Stone Town to Thrax and Orchid’s house to the Orilla. Then 24 milestones that leave the map dark.
2. The same without `--facts`: 89 marks where somebody who carries the volume acts and the journey goes by, such as the fortress in *Shadow* 28 to 31. Each becomes a stop, or is written into `passes`.
3. Endroad: `godlings-bridge` lies a league away and is filed inside `endroad`, so the reader shows the arrival at the bridge. Look for other places filed inside what they are only near.
4. Then lay the ground again where a new bearing moves it, draw the seven spatial sheets and the timeline, walk each main journey with `--walk`, and have all eight judged by new judges.

`$CORPUS/tools/dag.py` runs the ground and the clock check for a job and not yet this one: add it to the jobs `source`, `draw` and `judge`. Until then run it by hand. An accept is refused without it.

Until the last of the eight is accepted, the gate fails for the whole site. Its last good edition is of 30 December. `make check` stops at the verdicts, before the tests, so run `make test` by itself as well: a heading that had changed on the timeline and not in `data/comparisons.json`, and a stale depth audit, stayed unseen this way.

#### The independent readings

All eight new rounds returned their plates, five to drawing and three to sources. The genealogy did not change. The seven spatial sheets passed 9,104 comparisons. All 1,721 events passed the clock check. Neither check can tell that an arrow went through the wrong gate or that two visits were given a single pin. Each judge saw the three styles, enlarged quarters, the paired reader and selected routes or events on desktop and phone. Static captures leave hover and some filters unverified. The complete findings are in the last round of each linked verdict. Start from these returns in the next iteration. Leave the earlier edition on the site.

| Sheet | Judge and mean | Return | What to follow up |
| --- | --- | --- | --- |
| [Whorl](../verdicts/solar-whorl.json) | Arlen 7.25 | Draw | Keep the two cuts. The shade must leave the opposite Skylands lit. Compare *Nightside* 4 and *Exodus* 16. |
| [Viron](../verdicts/solar-viron.json) | Thora 7.00 | Draw | Reverse the villa entry and exit. Silk climbs in and leaves by the gate. Move SilkHorn’s arrival from the bridge to Endroad. |
| [Urth](../verdicts/urth.json) | Magnus 7.25 | Draw | Separate Madregot, a passage between worlds, from the stream at the beach in *Urth* 40 and 51. |
| [Nessus](../verdicts/solar-nessus.json) | Leonie 7.00 | Source | Distinguish the swim and the detention near the west bank. The sight of the Wall is from a hill. Recover the fortress, Hall of Justice and Broken Court stops. |
| [House Absolute](../verdicts/solar-house-absolute.json) | Sacha 8.00 | Source | Separate the arrest in the wood from the arrival at the plum grove half a league later. A misleading pin blocks acceptance even at this score. |
| [Tzadkiel’s ship](../verdicts/solar-tzadkiel-ship.json) | Judit 7.25 | Draw | Continue the stair below the cages. Show how the outer decks bear masts on multiple faces. |
| [Blue and Green](../verdicts/solar-blue-green.json) | Byron 6.75 | Draw | Horn sails north past Lizard. Recheck the turn beyond Strik and Krait’s correction at the first fork beyond Wichote. |
| [Timeline](../verdicts/solar-cycle-timeline.json) | Oona 7.25 | Source | The transfer points to the city and prison on Green. Link the ruined lander, remove the speculative switch to the earlier fall on Blue and qualify the inferred fifteen years. |

Desktop zoom reached 58, 303 and 1,721 events at 1×, 1.6× and 2.8×. At phone width the judge needed 7.5× and 11× for the last two levels, and open cards hid the map. The empty sibling list for the timeline missed the paired places. Inspect the maps alongside the events even when the form asks for none.

#### Where the guidance or checks got in the way

- The usual tier order governs the first set of sheets. When repairing a published group, begin with the conflict named in the job. A fresh checkout lacks the temporary commission. Use the accepted view and fitness entry to recover the question.
- A section with no compass heading still has an up and a down. The ground check now tests depth there. On a plate without a uniform scale, measure intervals, compare their order and check the stated limits of the drawing. Do the same on an ordinal timeline. Check the reader’s observations even after the ground passes. The automatic sibling list needs three shared IDs. Compare the Short Sun inset to the Whorl and Viron by name as well. Seven sites there have different IDs in the two series, and a test now keeps their coordinates together.
- Requiring a place for every event encouraged false visits. Require links for every located event. Preserve the explanation for an unlocated scene. The renderer’s curled quotation marks used to hide otherwise matching calendar dates. Keep the marks in print and compare the two forms when checking the date.
- The Whorl generator filtered stale caption bindings before validation. The view now retires unused story captions at the source. Keep the rotating shade in the selectable overlay. Only a printed title belongs in the title bindings.
- The picture pack previously treated a companion as an ordinary selection and enlarged just one style. It now opens both panes and enlarges all styles. Check the actual framing on the phone as well as at the desk. The reader’s count at 1.6× rounded the threshold up, leaving the new dots out of the total. The counter now uses the same precision as the drawing. A long overlay heading left only a narrow strip of text on a phone. The note can now wrap under the heading.
- The legend test expected a timeline to have no explanation of its ruler. It now checks that the key includes a ruler precisely when the axis states its measure.
- The three style IDs are `parchment`, `relief` and `ink`. Names such as Chronicle and Folio vary by form. The drawing brief now points to the list. A mistaken style name produced only a Node version, or vanished beside a valid one. The picture tool now reports the name and available choices.
- The repository entry points assumed a branch named `main` even where the workspace required a feature branch. In a managed workspace follow its branch instructions.
- Use a full visit ID when two books give a route the same name. The name opens the first one. A place selection can also need the canonical ID. Several phone selections frame the label while the feature itself is offscreen.
- A test of the verdict report used to require every active sheet to stand accepted. It now compares each state with the last recorded decision and requires both report formats to exit with failure when a sheet is returned. The publication check still fails on a return.

#### Other issues from the earlier review

- `coldfire`: a reviewer found distances that contradict one another, and nobody has checked that yet.
- `malazan`: many places stand on the maps as certain although no record says where they lie: `check-ground.js --group malazan`.
- `wizard-knight`, `coldfire`, `dracula`, `war-worlds`, `pirate-freedom`: accepted before their journeys were checked. `check-journeys.js` lists what each still has open. The road from Kingsdoom to the Mountain of Fire is told as south and drawn north.
- City plans: no tool sees a journey that crosses a river or a wall. Walk it: `check-journeys.js --walk SHEET`. A passage by magic is a dotted line right across the land, also through what lies between.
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

- The browser part of `make verify` and two tests of `tests/review.test.js` need the Python packages of `requirements.txt`. Where they are missing the tests skip themselves and `make verify` stops. Put them into an environment of their own and name it: `python3 -m venv .scratch/py && .scratch/py/bin/pip install -r requirements.txt`, then `make verify PYTHON=.scratch/py/bin/python`. From 30 December every run on GitHub failed in this part, on a test that pressed a key while the filter of the library had the cursor, and nobody saw it. All live browser QA in this environment runs directly against headless `/usr/bin/chromium` via CDP (`tools/world.ChromiumCDP`).

## What we learned, and it is easy to forget

- **A map can be right and still send people the wrong way.** Places, stops and legs are three things. Check all three.
- **Look at the picture before you believe the numbers.** `review.js` said “0 to fix” of every sheet that a judge returned.
- **We get used to our own work.** Judges gave 7.75 to 9.00 to cutaways full of drawn chairs and sawtooth pines, because all they had to compare them with was more of the same. Look at a real survey map or a real ship’s draught first, every time.
- **Keep `sources/registry.json` metadata complete (`subject`, `title`, `author`).** `tools/site-books.js` keys `data/site.json` `limited` notices by `registry.groups[group].title`.
- **Sort `present_ids` alphabetically in generated sheet JSON.** Unsorted kebab-case ID arrays can accidentally match glossary or dramatis-personae word runs in `check_leakage.py`.
- **Push policy:** Follow the workspace branch rules in both repos. Keep commits local unless the owner authorizes a push.
