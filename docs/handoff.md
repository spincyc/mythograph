# Where the project stands, and what comes next

Written on 28 December 2026. This page is a snapshot, not a rule: [the algorithm](algorithm.md) says how the work is done, and the tools say what is true today. When a point below is done, delete it. When the page is empty, delete the page.

```sh
node tools/check-verdicts.js                  # which sheets are accepted, returned or changed since
cd $CORPUS && make status GROUP=<group>       # which jobs are done, ready or waiting
```

`$CORPUS` is the private text repository beside this one. Its own `docs/handoff.md` has what cannot stand here.

## The aim

The best visual companions to these books that anybody has made: every fact read from the text and checked, every picture worth framing. The order of the whole plan is:

1. Review the process and the drawings from cold. **Done.**
2. Repair what the review found. **Done**: the eight stages, the job graph, the sources apart from the drawing, a judge for every note and every picture.
3. Take the Coldfire books and Gene Wolfe through the new process. **Research (Stages 0–3, including blind claims judging to 100% pass) is now complete for Coldfire, all Gene Wolfe works (including the 12-volume Solar Cycle), Dracula, Wuthering Heights, and The War of the Worlds.** Solar Cycle Stage 4 (`choose`) is ready.
4. A second review from cold, of the process and of what it made. **Not begun.**
5. Malazan, updated 28 December 2026. The [first reading](algorithm.md#1--read) covers all 31 available volumes. Cross-volume name resolution is complete through volume 17 (*Blood Follows*), with 14 available volumes remaining (`v18`–`v22`, `v24`–`v32`). *Upon a Dark of Evil Overlords* remains unavailable.

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete | 9 of 9 accepted | yes |
| The Wizard Knight, 2 volumes | complete | 7 of 7 accepted | yes |
| Pirate Freedom | complete | 5 of 5 accepted | yes |
| The Sorcerer’s House | complete | 5 of 5 accepted | yes |
| Dracula | complete (29 chapters read; 3,843 of 3,843 claims judged right) | 5 of 5 accepted | yes, new |
| Wuthering Heights | complete (34 chapters read; 2,780 of 2,780 claims judged right) | 5 of 5 accepted | yes, new |
| The War of the Worlds | complete (28 chapters read; 2,318 of 2,318 claims judged right; 2 of 2 look) | 5 drawn, none accepted in its present state | no |
| The Solar Cycle, 12 volumes | complete (329 of 329 chapters read; 12 of 12 facts & sample passed; 45,651 of 45,651 claims judged right across 328 of 328 homes) | 6 old sheets; Stage 4 `choose` ready | no |
| Malazan, 31 volumes available | 782 units read in 910 assignments, with independent samples on 393 assignments; 121 split units joined and checked; cross-volume resolution complete through volume 17 (*Blood Follows*), 14 available volumes remaining. Public sources await registry completion and verification. | old sheets, none judged | no |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`. By the owner’s decision the three older books join it as soon as their pictures are accepted, before their chapters are read again.

## Takeover summary for the next agent

- **All non-Malazan Stage 0–3 research is 100% complete** (`coldfire`, `wizard-knight`, `pirate-freedom`, `sorcerers-house`, `dracula`, `wuthering-heights`, `war-worlds`, and all 12 volumes of `solar-cycle`). Zero Stage 0–3 research jobs remain open outside `malazan`, and `0` active leases exist on any non-Malazan group.
- **Do not touch `malazan` without owner confirmation:** another agent is actively working on the 31-volume Malazan corpus in parallel. Leave `sources/malazan*`, `data/malazan*`, and all `malazan` DAG jobs untouched until the owner directs otherwise.
- **Why `data/` sheets are currently behind `sources/`:** by owner instruction, full site publish builds and sheet regeneration were skipped so tokens stayed focused on research, cold review, and revisions. Consequently, `sources/{war-worlds,dracula,wuthering-heights,solar-cycle}/*.json` hold 3,000+ blind-verified prose/fact revisions that have not yet been regenerated into `data/`. **Regenerate sheets from `sources/` before running `make test`, `make verify`, or publishing.**
- **Solar Cycle track structure (`sources/solar-cycle/chronology.json`):** the 58 multi-chapter macro `sc-*` arc-summary events remain on the 4 canonical timeline tracks (`urth-commonwealth`, `tzadkiel-ushas`, `whorl`, `blue-green`) required by `sheets/solar-cycle-timeline.json` and `tools/generators/solar-cycle/timeline.js`, while the 1,662 fine-grained single-scene events live on 4 matching `*-scenes` tracks (`urth-commonwealth-scenes`, `tzadkiel-ushas-scenes`, `whorl-scenes`, `blue-green-scenes`). Keep this separation when designing Stage 4–5 Solar Cycle sheets so macro arcs and scene-level chronologies stay monotonic and collision-free.
- **Push policy:** all work is committed locally on `main` in both repositories. Do **not** push without explicit owner authorization (`wt push mythograph/main`).

## Recent viewer & research-sharing updates (completed)

- Responsive non-clipping visual selection navigation bar implemented (replaces overflowing top bar on narrower screens).
- Non-speculative canonical maps + per-character-group itinerary views prioritized as the first canonical visual layer ahead of speculative relationship/motif views.
- Engine-agnostic research exporter (`tools/export-research.js`) added so verified Stage 0–3 canon research can be shared cleanly across visual engines and agents.

## Checks run and remaining on this state

Verified passing on the current state:
- `node tools/check-sources.js --facts --group <g>` -> **`0 errors, 0 warnings`** for `war-worlds`, `dracula`, `wuthering-heights`, and `solar-cycle` (`17,039` records, `320/320` units cited).
- Stage 3 blind claims & facts gates (100% pass across **54,592** newly verified claims): `war-worlds` (`2,318/2,318`, `2/2` `look`), `dracula` (`3,843/3,843`), `wuthering-heights` (`2,780/2,780`), and `solar-cycle` (`45,651/45,651` across `328/328` homes, `12/12` `FACTS CHECK PASSED`).
- `node --test tests/war-worlds.test.js` -> **`7/7` pass** (`sources/war-worlds/chronology.json` events sorted by `story_order` with `ev-epilogue` last).
- Full public leakage scan across all files (`7,863` files, `28.6M` words, `0` leaks) and all `397/397` corpus unit tests.

**Not run (intentionally skipped per owner instruction to skip publish builds):**
- Sheet regeneration into `data/` (`node tools/generators/war-worlds.js`, `dracula.js`, `wuthering-heights.js`, `solar-cycle.js`).
- Full `make test` (currently reports 7 failures across `sources.test.js`, `timeline`, `review`, and `preview.py` strictly because `data/` still contains pre-revision sheet text).
- Full site build (`BOOKS=all`), browser screenshot checks (`make browser-checks`), and `lint-canon.js`.

## Next steps, in order

Each step names the hands it needs. `any`, `careful` and `eyes` are explained in [Two crafts](algorithm.md#two-crafts-research-and-picture).

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | Regenerate `data/` sheets for `war-worlds`, `dracula`, `wuthering-heights`, and `solar-cycle` from updated `sources/`, then run `make test` and `node tools/check-verdicts.js` (accepted sheets whose visible text changed need a short `--mend` judge look) | careful / eyes | 4 groups | `make test` green and updated `data/` matches `sources/` |
| 2 | Finish [The War of the Worlds](#the-war-of-the-worlds) and put it on the site | eyes | 5 sheets | `check-verdicts.js --group war-worlds` says 5 of 5 and `data/site.json` includes `war-worlds` |
| 3 | [Small mends](#small-mends) on accepted `dracula` and `wuthering-heights` sheets | eyes | 5 short lists | each mend has its short look by a judge |
| 4 | Choose, draw and judge the Solar Cycle (Stages 0–3 research 100% complete; Stage 4 `choose` is `1 ready`); keep canonical non-speculative maps + per-character-group itineraries as the first visual layer ahead of speculative sheets | eyes | about 10 to 14 sheets | `solar-cycle` sheets accepted and on the site |
| 5 | Second review from cold: process, tools, and every book on the site | careful and eyes, none of whom made them | | its findings are repaired or listed here |
| 6 | Finish Malazan cross-volume resolution (`v18`–`v22`, `v24`–`v32`), remaining Stage 2 checks, Stage 3 sources/claims, and Stage 4–7 sheets (handled separately by another agent — check with owner before touching) | careful, then eyes | 14 volumes left to resolve; 31 available for sources/sheets | independently judged claims and accepted sheets |

## How to begin

**You can read and write, and nothing more is known of you.** Do research. Open `$CORPUS/docs/research-guide.md` and follow it from the first line. Everything you need is there.

**You are careful and strong with text.** `cd $CORPUS && make take GROUP=<group> ME=<name> FOR=careful`. The brief of each kind of job is named when you take it.

**You can see pictures.** Read [the algorithm](algorithm.md), [the craft guide](briefs/README.md) and [the drawing kit](kit.md). Take one sheet from the lists below.

**You hand out the work.** Read the second half of the research guide. Never have more than eight agents at once. Commit yourself, and let nobody else do it. Do not run the test suites while others work.

## The War of the Worlds

Every sheet builds and passes its own checks. A judge has returned four of them, and they have been mended since. The fifth has never been judged. So each needs a full round, by somebody who has not judged it before. The complaints of the last round are kept in `verdicts/<sheet>.json`. The painters’ own lists are here. Numbers are places on the plate, in units of 1400 by 960. Every sheet is within 8 KiB of the limit of 320 KiB, so to add something, take something out.

Generators are in `tools/generators/war-worlds/`. Changes to `cast*.js` reach every sheet of the book, so rebuild all five.

**war-worlds** (`land*.js`), “Ink on the Chart”

- *Misleads:* “Horsell Common” stands 60 units above its star. Two lines to the left of the star, ending at 97, 719 and 97, 733.
- The pony at 1275, 870 has two forelegs and one hoof, and its collar is in pieces.
- London is cut off straight at y 600 and x 800.
- The crowd is a field of arrowheads. The band behind the sea looks like a beach.
- Star 2 is told as northwest and lies northeast: one sentence more.

**war-worlds-timeline** (`timeline*.js`)

- *Misleads:* the great moon is lit from the left, so it wanes. It must be three or four days before full: in `timeline-air.js`, `great()`, turn it and move its seas, and light the first two of `LATER` from the right.
- *Misleads:* “The moon was shining brightly” belongs to the left of that moon, about 768, 255.
- Lightning begins flat before the cloud (238, 256 and 372, 262).
- No card names its night, and no day is named after Thursday.
- The city at sunrise reads as a steamer, the towers of the Crystal Palace as a pause sign. The ring of the Thunder Child lies off the ship.

**war-worlds-sheen** (`sheen*.js`)

- Captions of the day stay on in the night stops 3 and 5 and are hard to read there. A caption cannot belong to one stop yet: teach the kit, or move them.
- The way from the kitchen to the hole loops through the pit and crosses “All the light there is”.
- Stop 4 has a hole and nobody digging. Stop 8 has nobody at the pump.
- “Along this track…” and “It touches the heel…” show before the ninth day.
- The man in the air is about a fifth too large. On a desk, stops 3 and 6 cut off the far tower.

**war-worlds-thunder-child** (`thunder-child*.js`)

- The hind leg of the second machine stands in the Thames, and its basket at Shepperton Church. Move the edge between river and sea to the left of the leg.
- The third machine is said to be lost in steam, and there is none near it.
- The pond of the narrator lies below the bed of the river, and a foot hangs in the water at 328, 718.
- On a phone the second machine is cut at the left in both stops at the wreck.
- No road is drawn between the stops, though `passages.json` has the ways. Nobody has found out why.
- Foulness still has a hidden mark at 848, 634, and no tour goes there.
- The sky at stop 6 is too light for deep twilight, and the captain points at the wrong thing.

**war-worlds-dead-london** (`dead-london*.js`), never judged

- On a desk, stop 1 of both tours shows the whole plate and does not come near. Find out why.
- Fire and weed touch at Putney Bridge (1124, 332), and pin 1 stands beside the Albert Hall.
- “The flying-machine” and “Here the cry is cut off” touch what is drawn beside them.
- Stop 9 and the third stop “On the hill” cut the hood at the top. On a phone, stop 8 loses the narrator.
- The row of dead Martians can be read as skulls, and the shreds at the hood as running blood.
- The way has a sharp corner at 1118, 584.
- The Imperial Institute and the Langham Hotel were drawn from general knowledge. Both now stand in `research.json` as `imperial-institute-towers` and `langham-hotel-front`; hold the drawing against them.

When all five are accepted, add `{ "group": "war-worlds" }` to `data/site.json`.

## Small mends

None of these misleads. After a mend, a judge gives it a short look: `node tools/check-verdicts.js --blank <sheet> --maker <name> --mend`.

- **dracula-timeline:** the bottom captions do not stand under their own marks (180 to 670, 912), and month names stand before their bars. On a phone, Demeter 5, boxes 7 and Lucy 9 cut something off. The Count’s hair on deck and Lucy’s on the cliff differ from their other figures.
- **dracula:** stop 4 of “The riders” leaves two of them out of view. The last stop shows a grey sun. The main tour lights every scene from its first stop. The first line of the longest caption touches “Borgo Pass” (1014, 215), and another stands over two gipsies who are not its people. Only about 1 KiB is left before the size limit.
- **dracula-castle:** the caption of 12 May is far from the climbing Count (1075, 180).
- **dracula-dossier:** the dotted way of Renfield runs through the legs of the Count (800, 800).
- **wuthering-heights-timeline:** the property tour shows everything from its first stop. The titles of the weather tour lack years. The shadow lies on Grange land before 1801. The pony should be black.
- **wuthering-heights-house:** the caption “November 1801” should open the stop of the oak bed, not the one before it.
- **wuthering-heights-moors:** in the tour of the graves all three stones are lit in 1784, and the sexton digs beside the hut. Walls, hills and paths share one grey.
- **Reader:** on a phone the card of a stop cuts a long date after the month. A caption cannot yet belong to a single stop.

## What we learned, and it is easy to forget

- **Look at the picture before you believe the numbers.** `review.js` said “0 to fix” of every sheet that a judge returned.
- **A scene on a timeline belongs to its year.** A house shared with another sheet brought two children of 1777 to a window of 1801.
- **One scene for each stop.** `K.belongs("tour/stop", …)` shows a scene only at that stop. A tour that lights everything at once tells nothing.
- **Mend rounds are cheap, full rounds are not.** If less than 5 in 100 of the plate changed since a picture that was accepted, a short look is enough.
- **Do not edit words after a verdict.** Words are part of what was judged. Finish them first.
- **Heavy checks come last and once.** Suites, site build and the scans of everything run when nobody works any more. `make check` and `make verify` refuse while a lease is out.
- **Two painters never share a file.** `cast.js` of a book has one owner at a time.
