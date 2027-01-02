# Where the project stands, and what comes next

Updated on 2 January 2027. This page is a snapshot, not a rule: [the algorithm](algorithm.md) says how the work is done, and the tools say what is true today. When a point below is done, delete it. When the page is empty, delete the page.

```sh
node tools/check-verdicts.js --published      # the editions selected for the site
node tools/check-verdicts.js                  # which sheets are accepted, returned or changed since
node tools/check-fitness.js                   # the choice of plates, and the plan of each museum plate
cd $CORPUS && make status GROUP=<group>       # which jobs are done, ready or waiting
```

`$CORPUS` is the private text repository beside this one. Its own `docs/handoff.md` has what cannot stand here.

## The aim

The best visual companions to these books that anybody has made: every fact read from the text and checked, every picture worth framing. The order of the whole plan is:

1. Review the process and the drawings from cold. **Done.**
2. Repair what the review found. **Done**: the eight stages, the job graph, the sources apart from the drawing, a judge for every note and every picture.
3. The [site list](../data/site.json) selects ten books and 67 sheets. *Treasure Island* and *Pirate Freedom* account for the nine standard 4 sheets. See [the audit](#how-the-published-editions-fare-under-the-current-checks) for the other eight editions.
4. Second review from cold, unified museum-print 4-tier refactor (D1–D4), Phase 2B cutaway modernization across all 29 dark-ground cutaways, reader callout scroll polish, Malazan Stage 3–7 native production & retirement of superseded legacy sheets, and Research Queue Batch 1 (*Treasure Island* and *Around the World in Eighty Days* through Stage 3). **Done** (30 December 2026).
5. Raise every plate to [the museum plate](briefs/README.md), one book after another. See [the first run](#first-the-museum-plate-on-treasure-island).

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete (170 chapters read; **9,758 of 9,758 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 9 of 9 accepted (`coldfire-timeline` R15 `--mend` **8.75**, `coldfire` R19 `--words` **8.00**, all 7 Phase 2B archival cutaways modernized & accepted **7.75–8.50**) | yes |
| The Wizard Knight, 2 volumes | complete (**9,052 of 9,052 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 7 of 7 accepted (`wizard-knight-timeline` R5 **8.50**, all Phase 2B archival cutaways modernized & accepted **7.75–8.75**); Stages 0–6 settled in DAG | yes |
| Pirate Freedom | 37 units read, 18 second readings, 4,990 claims checked | Four standard 4 plates. The chronicle, Caribbean chart, ship section and company all passed review. | yes |
| The Sorcerer’s House | complete (**3,578 of 3,578 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 4 of 4 active accepted (`sorcerers-house-timeline` R14 **8.00**, Phase 2B `sorcerers-house` & `medicine-man` modernized & accepted; `sorcerers-house-letters` retired per D3); Stages 0–6 settled in DAG | yes |
| Dracula | complete (29 chapters read; **3,875 of 3,875 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 6 of 6 accepted (`dracula-timeline` R5 **8.00**, `dracula-map` R3 `--words` **8.25**, all Phase 2B archival cutaways modernized & accepted **8.00–9.00**); Stages 0–6 settled in DAG | yes |
| Wuthering Heights | complete (34 chapters read; **2,789 of 2,789 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 6 of 6 accepted (`wuthering-heights-timeline` R7 **8.25**, `wuthering-heights-map` R3 **8.25**, all Phase 2B archival cutaways modernized & accepted **8.50–9.25**); Stages 0–6 settled in DAG | yes |
| The War of the Worlds | complete (28 chapters read; 2 of 2 `look`; **2,356 of 2,356 claims judged right — `CLAIMS CHECK PASSED`**; Plan #6 registry rebuilt) | 5 of 5 accepted (`war-worlds-timeline` R7 `--words` **8.25**, `war-worlds` R6 `--words` **8.75**, `war-worlds-dead-london` R4 `--words` **7.75**, all Phase 2B archival cutaways modernized & accepted **7.75–8.25**); Stages 0–6 settled in DAG | yes |
| The Solar Cycle, 12 volumes | All 329 chapters read. New or corrected claims await independent reading. | The genealogy stands. [Eight sheets are being revised.](#the-solar-cycle-on-one-ground-and-one-clock) | Last accepted edition |
| Malazan, 31 volumes available | 782 units read. *Upon a Dark of Evil Overlords* is unavailable. New bearings and chronology notes await independent reading. | [Twelve sheets](#malazan), with work in progress on the maps and timeline. | Last accepted edition, limited sources |
| Treasure Island | 35 units read, 1,308 research entries accounted for and 3,777 claims checked against the book | All five sheets accepted at standard 4 | yes |
| Around the World in Eighty Days | Stage 3 complete (`37` units read, `1,217` facts); Stages 4–6 visuals & `sources/eighty-days/` separated (`sheets/*` claims open before publication) | **5 of 5** canonical Standard-3 sheets accepted (`eighty-days-timeline` R3 **7.75**, `eighty-days` R2 **8.00**, `eighty-days-henrietta` R2 **8.50**, `eighty-days-relations` R3 **7.75**, `eighty-days-itinerary` R3 **7.75**) | pending `sheets/*` claims |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`.

## How the published editions fare under the current checks

Eight editions still use 58 standard 3 sheets. The [list of known faults](../tools/review/known.json) permits their existing problems while blocking new ones. *Pirate Freedom* and *Treasure Island* have no allowances for geography, time or journeys.

The table counts individual findings from `check-ground.js`, `check-clock.js` and `check-journeys.js` with `--group`, before that allowance. A place can count on several plates. The last two rows use the editions selected by [the site](../data/site.json). The newer drawings are covered below.

| Edition | Sheets | Geography | Time | Missing stops | Courses given only in words | What to check first |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Coldfire | 9 | 6 | 30 | 5 | 4 | Six events run backwards across tracks and 17 marks lack a source. |
| The Wizard Knight | 7 | 4 | 8 | 0 | 9 | Three plates need axes and two events run backwards. |
| Pirate Freedom | 4 | 0 | 0 | 0 | 0 | The chronicle orders 132 events from Chris’s life. The chapter and page locate them in his account. |
| The Sorcerer’s House | 4 | 4 | 6 | 0 | 0 | One position lacks evidence and one event runs backwards. |
| Dracula | 6 | 9 | 14 | 77 | 5 | Reconcile the journeys with the places where the travellers act. |
| Wuthering Heights | 6 | 5 | 6 | 7 | 0 | Check the scale and the missing stops against the text. |
| The War of the Worlds | 5 | 6 | 8 | 10 | 5 | Three events run backwards. Check the escape routes. |
| The Solar Cycle | 9 | 12 | 273 | 94 | 53 | 232 events give a chapter in place of a date. |
| Malazan | 12 | 107 | 20 | 69 | 0 | 100 placements need evidence or a mark of uncertainty. |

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

All five plates stand at standard 4. The 88 island scenes use hours. Breaks on either side separate them from the undated parts of the story. On the revised plate a new reader put Jim’s absence at about 29 hours. Both ends of the interval are estimates.

The main island now fills four fifths of the frame from north to south. The new scale places six southern soundings outside the frame. All 66 still shape the estimated depths. The chart, the relief and the section use one survey. The relief print takes its light from the north-west and carries 300 pixels to the inch. Keep the two engraved editions beside it when comparing a change of lettering.

Independent readers checked the complete set of claims, including what appears when a reader opens a card. Check those descriptions against their labels. Smollett concludes that Arrow went overboard. Silver identifies the skeleton by the hair and the length of the bones. Both are judgments by characters. The stockade routes now have a test that compares their dates with the scenes each traveller visits.

#### What a clean review can still miss

The ninth round returned the timeline to the sources. The rush at the fence and the glimpse into the cabin each took a small part of an hour. Keep the short intervals, the dashed estimates and the lighter strokes between them visible under both accounts.

- **Map, round 15.** Flint’s tour opens with the three crosses and bearings in red, the hunt in blue-green and the clearing lines in blue. In ink the fever boundary still competes with the sights between Big pine and Little Point. At 6× and on A1 the plateau flattens abruptly into two smooth patches at 265 and 247 feet. The pale summit of Spy-glass still draws the eye away from its western face. Livesey’s repeated arrows overlap the names of the stockade and Ben Gunn’s Cave and crowd the stretch by the cemetery. On a phone the opening view cuts off the title, scales and remarks.
- **Timeline, rounds 10 and 11.** The two rows of dates now stand clear of one another. On a desktop the Bristol letter still interrupts the eye’s path from the thin tick to the ledger date below it. The sortie leader is faint on A1. Chapters II and III crowd one another.
- **Company, round 6.** Below Gray, Silver’s line of command crosses two lines. The bracket beside Hands is far from the short underline beneath “Silver’s men”.
- **Stockade, round 11.** The wall-head level crosses the eave. The datum near the shore is faint. Two key entries on the print repeat samples on the plate.
- **Hispaniola, round 11.** At 6×, two braces under the berths end short and the lower tick of the barrel measure merges into the deck. Four line samples appear twice on the print.

Heights, depths between soundings and timber sizes remain estimates. Stevenson gives no unit for his soundings. Keep both accounts of the run to North Inlet, because the chart and the story give different distances. Look for a leader through a dimension, an overprint that hides an arrow, or a moving boat that lights the wrong shore. Compare the full set in ink, and trace the journey with the timeline beside it.

Begin the next book with its timeline. Leave the earlier sheets at their present standards until each is redrawn and judged beside real plates. When the stockade and the Hispaniola next go to print, check which marks the plate itself explains at every size. A complete engraved key can now stand alone with `plate.print.engraved_key`.

### Pirate Freedom

The chronicle follows 132 of the 246 recorded scenes in the order Chris lives them. The chapter and page give the order in which he tells them. His plan to become Ignacio closes the account on the plane. The book leaves the return itself open.

The glossary puts Long Bay on Jamaica’s south coast. Two bays there share the name. The chart marks the one off Gut River as an estimate. The earlier position on the northeast coast passed every automatic comparison because the chart and its source made the same mistake. Check a name against its coast before trusting a pair of coordinates. Chris also gives an eastward heading for a cape to his west. The broken line follows his destination.

The beach, the clearing in the forest and the cave are three distinct stops on Hispaniola. Chapter 8 begins with the walk from the beach and covers all three places. A ship can take its position from the scene, but the same rule once put the meeting with Valentin back on the beach. The chart now refuses that substitution on land.

On the White Ship, measure both rooms inside the planking. The hull narrows aft. A longer room can still have the smaller floor. The plan now puts the larger cabin at the back. The ship’s dimensions and the number of chests in that cabin are estimates. The mark for the Frenchman’s death sits by the ship’s name because we know only that he died below deck.

- **Chronicle, round 13.** In ink, the priest’s short dashed line competes with the marks between the first page and the flight. The chapter numbers above the writing days are small on A1. The heading over Burt’s fleet gives little warning of the road to Veracruz in the row below.
- **Company, round 10.** Comparing Big Ned’s fate with Mahu’s takes two paragraphs at the foot. The command arrow to Bouton almost touches the corner of the Castillo Blanco bracket. With all six layers on, the overlapping marks on the lines to Mahu and Azuka are hard to separate.
- **The White Ship, round 13.** The rail of the upper bunk competes with the bars of the two stern windows. The outer pairs of curves run close at the turn of the bilge. On a phone the opening view clips the left edges of the title and key until the reader pans. The second stop now names Boucher as the messenger.
- **The Caribbean & Spanish Main, round 23.** In parchment, ink and on A1, the shoals sit pale beside the dark coast, the open sea carries few resting soundings, and the hachures break into short ticks rather than continuous north-west shading. About twenty-five straight leaders cross shores and shelf lines—most noticeably across northern Hispaniola—and the Camino Real aligns closely with Panama’s leader at close view. A river fork in Venezuela stops short above the key box, an elevation figure sits over open water in Lake Nicaragua at close zoom, and the Pearl Islands leader ends in the mouth of Pearl Lagoon. In Chris’s journey, the callout for the southern channel crosses tracks south of Port Royal, and the stop badge covers Big Cayemite’s southern channel. In ink and on A1, the Honduras coast label loses its rust tint without a dashed ring. The Greater Antilles show no rivers at close zoom, and secondary names read small on a phone before zooming.

### The Solar Cycle on one ground and one clock

The independent readings below concern the working sheets of 31 December. The public site and the offline readers keep the accepted edition during revision. See [publication](algorithm.md) before changing the edition in `data/site.json`.

On 30–31 December the first pass settled 384 records of direction or distance, aligned the clock, then laid 301 place IDs on three local grids. The Whorl cutaway went first. Inspect it beside Viron. Looking east, north falls on the left. Blood’s villa, Viron and Lake Limna follow one another from north to south. The pole line belongs in its own west–east inset. Horn remembers the lake to the north in *On Blue’s Waters*, chapter 14. The journeys in *Lake*, chapter 6 and *Exodus*, chapter 13 put it south. The sources preserve the contrary reading.

All five eras measure order. Consult each span for duration. The revised timeline distinguishes the pit on Blue from the transfer at the ruined lander on Green. The earlier death remains uncertain. The interval after the exodus has no fixed fifteen-year length.

The new ground uses local distances. On Urth the half league below the Vincula and the twenty leagues from the lazaret to the Last House do not justify a continental ruler. The old 100-league bar is gone. The mapping of Thrax is enlarged. A place drawn as a point may span much of a plate. From the barracks in *Shadow*, chapter 30, the Field lies southwest and the Wall to the north and east. The setting sun in chapter 27 picks out a different stretch of that same Wall. The compound had been filed inside the Field, so the automatic direction check skipped them. Compare the city and country plates at both marks.

#### Changes since the returns

The source checks now account for the 42 courses and 24 milestones. Endroad and the bridge are separate. The Great Keep is north of Matachin Tower and Thrax is north of Stone Town. Blue and Green show Horn’s northern course, the turn beyond Strik, the forks of the Shadelow and the front north of Gaon.

In Nessus the apprentices swim from the steps where Severian later lands. He crosses the Illuminated Bridge before the guards detain him near the west bank. Dorcas watches from the Hall steps while Severian stands on the scaffold. The hill where he sees the Wall is inside it. The chapter leaves a gap in Agia’s journey from the field to the cell.

Both the ground and the clock pass. The Nessus journeys pass. The other six maps have 59 stops to investigate with `node tools/check-journeys.js --group solar-cycle`. They are on Urth (14), Blue and Green (9), the Whorl (5), Viron (8), House Absolute (8) and Tzadkiel’s ship (15). Begin with the arrest before the plum grove. Check the passages before adding visits. A person looking at a place need never reach it. Use `passes` for such a case, with the reason.

After the repairs, walk each main journey with `--walk` and have all eight sheets judged again. The working verdicts remain open. No fresh verdict follows from a passing layout check.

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
- Run the working verdict check before removing an edition pin. A changed picture needs another look even when its previous round was accepted.

#### Other issues from the earlier review

- `coldfire`: a reviewer found distances that contradict one another, and nobody has checked that yet.
- `malazan`: many places stand on the maps as certain although no record says where they lie: `check-ground.js --group malazan`.
- `wizard-knight`, `coldfire`, `dracula`, `war-worlds`: accepted before their journeys were checked. `check-journeys.js` lists what each still has open. The road from Kingsdoom to the Mountain of Fire is told as south and drawn north.
- City plans: no tool sees a journey that crosses a river or a wall. Walk it: `check-journeys.js --walk SHEET`. A passage by magic is a dotted line right across the land, also through what lies between.
- Tales told of an earlier time stand on the timelines without a mark.

Detailed private execution checklist (including `$CORPUS` claim counts, Storage Plan `#7` retrofit, and weak-agent DAG guardrails) lives in `$CORPUS/docs/handoff.md`.

### Malazan

The four eras measure story order. All thirteen ruler marks have chapter references. The ruler uses named events where no year is established. The two conversations involving Heboric and Picker occur after the separate scenes with overlapping participants. All 16,965 events pass the clock check.

All seven maps have axes. The Catlin runs south of Capustan and Maiten lies west of Darujhistan. Twenty-nine marks without enough evidence for a position are estimates. The ground check passes on all seven maps. They have too few shared marks to require a common grid. Check three inferred directions again, for Icarias, the Jaghut barrow and the inner wall of Li Heng.

The sources pass the journey check. Of the 69 stops to investigate, 38 are on the world map, eight in Darujhistan, nine in Malaz City and fourteen in Li Heng. Run `node tools/check-journeys.js --group malazan`. Compare the locations of characters with those of witnesses, especially at Aren. Each changed sheet needs an independent reading before the new edition can go on the site.

### Settled policy decisions (30 December 2026)

- **Artifact taxonomy ([museum-refactor-report.md](museum-refactor-report.md)):** Keep the 4 canonical tiers and `diagram:board` + kit helpers. `#1 Custody`, `#3 Rosters/Ranks`, and `#5 Calendars` are settled as supported today; `#2 POV/Discourse` stays on `reading-2d` timelines + `diagram:board`; add structured `sources/` + `sheet.schema.json` `scope` support for **`#4 Quantitative Ledgers`** when Batch 2 (`iliad`/`anabasis`/`gallic-war`) needs it; skip `#6 Glossary Concordances` as standalone plates.
- **Claims coverage:** Keep `sheets/*` display-wording claims inside `claims.py` — every published book must pass `claims.py check` with `0` open claims (both core facts and `sheets/*`).
- **Storage Plan `#7`:** Build both per-observation disposition accounting (Part A) and blind recall sampling (Part B), including a full Malazan retrofit, before expanding to Research Queue Batch 2+.

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 3B | *Treasure Island* is in the site list. Finish the independent claim review for *Around the World in Eighty Days*. Regenerate its sheets and obtain fresh verdicts for any changes. With owner approval, add it to the site list, regenerate the guide and run the publication checks. | claims and publication | 1 book | `claims.py check`, accepted sheets, `make verify` and a complete leakage scan |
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
