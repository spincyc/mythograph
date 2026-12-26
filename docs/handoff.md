# Where the project stands, and what comes next

Written on 25 December 2026. This page is a snapshot, not a rule: [the algorithm](algorithm.md) says how the work is done, and the tools say what is true today. When a point below is done, delete it. When the page is empty, delete the page.

```sh
node tools/check-verdicts.js                  # which sheets are accepted, returned or changed since
cd $CORPUS && make status GROUP=<group>       # which jobs are done, ready or waiting
```

`$CORPUS` is the private text repository beside this one. Its own `docs/handoff.md` has what cannot stand here.

## The aim

The best visual companions to these books that anybody has made: every fact read from the text and checked, every picture worth framing. The order of the whole plan is:

1. Review the process and the drawings from cold. **Done.**
2. Repair what the review found. **Done**: the eight stages, the job graph, the sources apart from the drawing, a judge for every note and every picture.
3. Take the Coldfire books and Gene Wolfe through the new process. **Coldfire and four Wolfe books done. The Solar Cycle has begun.**
4. A second review from cold, of the process and of what it made. **Not begun.**
5. Malazan, updated 26 December 2026. **31 volumes extracted.** The [first reading](algorithm.md#1--read) of *Gardens of the Moon* is complete. Next comes *Deadhouse Gates*.

## What each book has

| Book | Research | Sheets | On the site |
| --- | --- | --- | --- |
| Coldfire, 5 volumes | complete | 9 of 9 accepted | yes |
| The Wizard Knight, 2 volumes | complete | 7 of 7 accepted | yes |
| Pirate Freedom | complete | 5 of 5 accepted | yes |
| The Sorcerer’s House | complete | 5 of 5 accepted | yes |
| Dracula | sources written from the text; chapters not yet read as rows, notes not yet judged blind | 5 of 5 accepted | yes, new |
| Wuthering Heights | the same | 5 of 5 accepted | yes, new |
| The War of the Worlds | the same | 5 drawn, none accepted in its present state | no |
| The Solar Cycle, 12 volumes | 31 of 329 chapters read | 6 old sheets, none judged | no |
| Malazan, 31 volumes available | *Gardens of the Moon* read in 38 jobs, including two parts of chapter 9. Name resolution and public sourcing still to come. | old sheets, none judged | no |
| Everything else in `data/` | older research | older drawings | no |

The site shows only the books in [data/site.json](../data/site.json). The rest is still here, is checked like the rest, and is built with `BOOKS=all`. By the owner’s decision the three older books join it as soon as their pictures are accepted, before their chapters are read again.

## Checks not yet run on this state

The full gates were stopped at the owner’s word, for the next agent to take over. On the last commits these passed: the site build with its size budgets, `check.js`, `review.js` and `check-sources.js` for all fifteen new sheets, the tests of the three books and of the shared lists, `guide.js --check`, the leakage scan over every public file, and all tests of `$CORPUS`. **Not run:** the whole test suite, `lint-canon.js`, `check-sources.js` over all groups, the browser checks, and `BOOKS=all`. Begin with `make verify` while nobody holds a lease, and mend what it finds. The most likely places are `atlas/journeys.js`, `atlas/render/labels.js` and `engine/spec.js`, which every sheet uses.

## Next steps, in order

Each step names the hands it needs. `any`, `careful` and `eyes` are explained in [Two crafts](algorithm.md#two-crafts-research-and-picture).

| | Step | For | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | Finish [The War of the Worlds](#the-war-of-the-worlds) and put it on the site | eyes | 5 sheets | `check-verdicts.js --group war-worlds` says 5 of 5 |
| 2 | [Small mends](#small-mends) on accepted sheets, whenever a painter has time | eyes | 5 short lists | each mend has its short look by a judge |
| 3 | Read Dracula, Wuthering Heights and The War of the Worlds as rows: the best trial for new readers | **any** | 91 chapters, 336,000 words | no `read` job is open |
| 4 | Read the rest of the Solar Cycle | **any**, with good trials | 298 chapters, 1.3 million words | the same |
| 5 | Resolve and source the Solar Cycle | careful | 12 volumes | no research job is open |
| 6 | Choose, draw and judge the Solar Cycle | eyes | about 10 to 14 sheets | the group is on the site |
| 7 | Second review from cold: process, tools, and every book on the site | careful and eyes, none of whom made them | | its findings are repaired or listed here |
| 8 | Read the remaining Malazan volumes in reading order, starting with *Deadhouse Gates* | **any** | 872 reading jobs, 6.1 million words | all `read` and `join` jobs pass |
| 9 | Resolve, source, choose, draw and judge Malazan, one arc at a time | careful, then eyes | 31 volumes | |

**Steps 3, 4 and 8 need no eye for pictures and no knowledge of this repository.** They can run at any time, beside each other and beside the drawing, with as many hands as there are. Step 8 need not wait for step 7 if readers are free: a chapter that has been read well stays read.

Beside step 3, somebody careful judges the notes of the same three books: 92 `claims` jobs, `KIND=claims`. Two of these books are on the site already, so do this soon.

The reading of the Solar Cycle was stopped on purpose, by the owner. Ask before you begin step 4.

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
