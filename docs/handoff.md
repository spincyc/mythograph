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
5. Raise every plate to [the museum plate](briefs/README.md), one book after another. See [the first run](#first-the-museum-plate-on-treasure-island).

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
| Treasure Island | 35 units, 948 facts, six measured comparisons and five planned plates | **5 of 5** accepted at standard 4 (map R9 7.50, ship R10 7.50, stockade R10 7.50, timeline R7 and words R8 7.75, company R5 7.50) | step 3B pending |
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

The first run put all five sheets at standard 4. Judges accepted them at means of 7.50 to 7.75, which is the bar and no more. A cold review on 31 December 2026 found that the map, the ship and the stockade do what the standard asks, and that the timeline does not yet. The next book starts with its timeline and would copy it, so the work below comes before another book.

Step 3B needs independent readers for the changed claims. Keep the book off the site until the claims pass, leakage has been checked against the complete collection and the owner approves publication. *Around the World in Eighty Days* has its own claims to clear.

#### The museum plate: what the tools cannot do yet

| | Work | Where | What it needs at the end |
| --- | --- | --- | --- |
| A | A ruler of real days | the chronology and view of the book, `tools/check-clock.js`, `tools/review/museum.js`, `atlas/render/timeline-layout.js`, `tools/generators/treasure-island/timeline.js` | A full round by a new judge |
| B | Headings that hold | `tools/generators/treasure-island/company.js`, `tools/review/museum.js` | `--mend` if no more than a twentieth of the plate changes, otherwise a full round |
| C | The margin of the print | `tools/print.js`, `engine/assets.js`, `assets/` | No round. Look at all five prints |
| D | One fence, and three small things on the ship | `tools/generators/treasure-island/fort.js`, `ship.js` | `--mend` for each sheet |
| E | Shading in the relief edition | `engine/relief.js`, `tools/kit/relief.js`, both painters, `tools/print.js` | The mark does not cover this edition, so a judge looks at it again |
| F | Lettering over the relief, and a larger island | `tools/generators/treasure-island/island.js`, `tools/kit/relief.js` | `--mend` for the lettering, a full round for the size |

A is the long one and the one that matters most. B, C and D can go on beside it, but A and B share `museum.js`. E follows C, and F follows E, because they share files. Before the first change to the engine keep a hash of the exported plate of every active sheet in all three editions. Afterwards only the sheets named here may differ. Each check below is written first and seen to fail on the sheet as it is.

##### A · A ruler of real days

All six eras say `clock: "order"`, and `t` runs from 0 to 1050 in even steps, so each of the five parts has the same width. But all 88 scenes on the island already name their day in `calendar_date`, in the same order as `t`, and the plate prints “Day 1” to “Day 4” over columns that measure nothing. [One clock](briefs/forms.md#one-clock) now asks for more.

**1. The sources.** The eras stay the parts of the book. Parts I and II and the frame keep `order` and their `t`. Parts III to V become `hours`. Part VI is split after the supper in the cave on day 4: `hours` before it, `order` after it, because Jim is not sure which night he heard the stranded men and gives no date for sailing. On the island let `t` be 400 + 24 × (day − 1) + hour. These times are fixed by the book:

| Day | What fixes the time | Chapter | `t` |
| --- | --- | --- | --- |
| 1 | The boats go ashore at about half past one. This is A | XVI | 413.5 |
| 1 | The cannon, with an hour or two of sun left. This is B | XV, XVII | 416.5 |
| 1 | The sun has just set, and Jim is on the shore | XIX | 418 |
| 2 | Early morning, the clearing still in shadow: the flag of truce | XIX, XX | 430 |
| 2 | A little past noon: the doctor leaves | XXII | 436.2 |
| 2 | The sun goes down behind the Spy-glass | XXII | 442 |
| 3 | Full day, the sun still behind the Spy-glass: Jim wakes at sea | XXIV | 455 |
| 3 | The sun a few degrees up, the tide just turned | XXVII | 465.7 |
| 3 | The sun sets | XXVII | 466 |
| 4 | Day has hardly come: the doctor’s visit | XXX | 478 |

Everything else on the island lies between two of these, in order and at even steps, and C, the return to the stockade, lies after sunset on day 1. The attack on day 2 comes an hour after the sun has cleared the trees (XXI), so keep that hour. The table takes sunrise at 6 and sunset at 18. The book gives neither. Ask `look.py` for the length of the day in the tropics, and mark both as estimated. Give the event in `sources/schema/chronology.schema.json` a field that says whether its time is told or lies between, and describe it in [the sources](sources.md). Changed notes and labels are claims and are read again.

**2. The check.** `check-clock.js` gets a new fault: an `order` era in which half of the scenes or more name a numbered day or a day and a month. Tried on all groups, this names the three island eras of this book and no other. A second fault: two clocks on one plate without a printed scale for each and a break between them.

**3. The ruler.** `chronicleRuler` in `timeline-layout.js` refuses eras with different clocks, and breaks in the scale. Give it one segment for each run of eras with the same clock. `createScale` in the same file already takes segments with `weight` and `breakAfter`. By the number of scenes the three runs stand about as 3 : 6 : 1. A book with a single clock must come out as it does today, byte for byte. Test both sides of each join for the strokes, the ticks, the playhead and the pick, in all four projections. Three things will break, and should:

- `tests/treasure-island.test.js` expects `order` and “Story order · no time scale”. That was a decision, and it has changed. Keep what the tests say about the book, such as the 137 scenes and their places.
- `prepareChronicle` shows the register of the two accounts at the foot only if the eras number three more than the pairs. A seventh era would drop it without a word.
- `axis_title`, `key_labels.ruler`, `note`, `plate.base` and the preset “The island days” still say that widths measure nothing, or point to the old `t`.

**4. The plate.** The rules are in [the form](briefs/forms.md#timeline).

- Days by name under the parts, a hairline at noon, each night one quiet tone through all lanes, and the two other runs plainly marked as order only.
- The weights of the lanes are typed into the generator, and the officers have the highest lane for scenes in one part of five. The tint on every second lane also cuts through the heading “The two accounts” at the foot. Take it out.
- `sceneRegister` turns every name on its side and goes down to 2.9 units, which is 8 at a zoom of 2.8. `chronicleNames` already sets a run as a staircase. Use the same for the scenes, and plan a fourth step of depth if day 1 with its 30 scenes needs one. `projectedNames` turns names too.
- Two layers become possible once there are hours. The tide as it is told: the ebb as the doctor leaves the ship (XVI, XVII) and far out at sunset (XIX), the ebb after dark on day 2 (XXII, XXIII), the wait for the flood and the turn before sunset on day 3 (XXVI, XXVII), the flood that lifted the ship (XXXIII). And the chart from hand to hand, from `chain-flints-treasure-map` in `structures.json`.
- `museum.js` stops before it looks at the type of a timeline. Hold it to the same smallest size and to “Empty depth”, on what `prepare` returns.

**Done when** noon to sunset has the same length on days 1, 2 and 3; A, B and C each stand on one vertical through both accounts; every name on the island can be read with the head upright; and somebody who has not read the book can say from the plate how long Jim was away from the stockade.

##### B · Headings that hold

Sixteen of the 39 names stand under the heading of another group. Under “Squire’s faithful party & retainers” stand the mutineers, Job Anderson, George Merry, Dick Johnson, the forecastle mutineers and the man shot on deck. Silver and Israel Hands stand under “Bristol hands, civilians & the Crown”, and so does Jim. `BAND_SPECS` ends the three groups at 555, 415 and 790, and the plate never shows it. Give up the three wide headings, or show their limits, and give the mutineers at the lower left a name of their own. Check in `museum.js`: on a relations plate every person stands inside the printed limits of the group that `faction` names, or outside all of them. **Done when** a stranger with the key covered names the side of each of the six in the first list.

##### C · The margin of the print

- **Type.** The running text asks for `Georgia,serif` and falls back on a font of the machine. The family of the plates is Cormorant Garamond, and the library holds only its bold and its semi-bold italic. Add an upright weight for text from the same family under the same licence, for the print only, so that the site does not grow. The signs ′ and ″ are missing from both files, so A′ and every measure in feet and inches fall back as well, also inside the drawing. Draw them as strokes or add a font that has them.
- **Key.** `key()` takes the heaviest stroke of each role, so on the ship “In section” and “Beyond the cut” look alike. Take the weight that carries most of the drawing. Where there are no roles it prints `plate.base.shows`, which is no key: on the timeline and the company leave the heading out, because the plate has its own key.
- **Year.** `getUTCFullYear()` prints the next year on the evening of 31 December. Use the local year.

**Done when** `pdffonts` lists one family for each of the five prints, and `tests/print-plate.test.js` holds the key and the year.

##### D · Small mends

- **The fence of the stockade.** In `fencePlan`, two sides are pickets at rest and the other two a solid bar until 2.4. No reason is recorded. Draw four alike, and watch the limit of 320 KiB.
- **The ship, under the glass.** A leg of the cabin table runs over the hatching, the ends of the tackle by the tiller hang in the air, and the measure of the barrel touches the barrel.

##### E · Shading in the relief edition

`engine/relief.js` returns nothing for a measured plate, with the remark that all editions carry the same terrain. So the relief edition of the map is the hachures in other colours. [The rule](briefs/README.md#how-it-is-drawn) is now settled: this edition has continuous shading and no hachures. Compute it from `relief(base).height`, the model that gives the contours and the section. Do not use the heights of `tools/relief.py`, which are invented from ridge lines. Light from the north-west, level ground the lightest, contours and names above it as lines. The export, the reader and the print take the same shading, the print at 300 to the inch. Parchment and ink stay as they are, byte for byte. **Done when** the edition hangs beside the San Diego chart on [the wall](briefs/README.md#the-wall), and the steep side in the shading is the steep side in the section.

##### F · Lettering over the relief, and a larger island

- `reserve` in `island.js` is a list of boxes, and the hachures stop at their straight edges. It also takes in names that only appear at 2.4. That is the blank beside Ben Gunn’s Cave: it waits for “Foot of the hill”. Follow the letters, and leave room only for what is printed at that step.
- The island fills 71 percent of the height inside the frame and a third of the width. At about 79 units to the mile in place of 70 it reaches four fifths. Everything hangs on `mile`, but each label and table is set by hand. Do this last, and only if the map goes to a full round.

#### What a clean review can still miss

Heights, depths between soundings and timber sizes remain estimates. Stevenson gives no unit for his soundings. Keep both accounts of the run to North Inlet, because the chart and the story give different distances. Look for a leader through a dimension, an overprint that hides an arrow, or a moving boat that lights the wrong shore. Compare the full set in ink, and trace the journey with the timeline beside it.

When A has been accepted, begin the next book with its timeline. Leave the earlier sheets at their present standards until each is redrawn and judged beside real plates.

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
| 3B | **Stage 7 publication for Batch 1.** Use `claims.py` to judge the changed source and sheet claims for `treasure-island` and `eighty-days` independently. Regenerate affected sheets and obtain fresh verdicts on changed words or drawings. With owner approval, add both books to `data/site.json`, regenerate the guide, run the site checks and record the publication jobs. | claims + publish | 2 books | `claims.py check`, `check-verdicts.js` (`72/72`), `make check`, `make site budgets`, CDP QA, and `check_leakage.py --require-complete` pass with both books live in `data/site.json` |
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
