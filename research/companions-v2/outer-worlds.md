# Outer worlds | Urth, Yesod and the moons of the Rim

Place Severian’s sea and sky journeys in separate views. Join the seven mapped outer moons of Red Rising to 143 route occurrences and a 458-row astronomical ledger.

[Data and checks](outer-worlds.json) · [Baseline 0f53f66993ef08c4e0a9971f743a8b31df4bf182](https://github.com/spincyc/mythograph/tree/0f53f66993ef08c4e0a9971f743a8b31df4bf182)

## The Book of the New Sun and its coda

**The Solar Cycle · Where the local sky ends** (`solar-cycle-briah`)

The [surface itinerary](../../data/urth/coda-01.json) explicitly leaves four locations unplaced. Use a separate star sheet for the ship, Yesod, Madregot and the renewed world. Keep Vici as the first named land stop on the return.

The central test is whether a reader can distinguish two apparent moons. In [*The Urth of the New Sun*, IV](https://readerslibrary.org/wp-content/uploads/The-Urth-of-the-New-Sun-1.pdf#page=15), Severian identifies Lune as Urth’s moon and questions Purn’s recollection of a white one. Keep Purn’s uncertainty. In [XIV–XV](https://zanotowane.pl/1186/4272/) Briah itself shrinks in the departing observer’s view. Draw that sight as a diminishing disk in the Yesod inset. It adds no orbital body.

Chapter XL distinguishes a world from the sphere also called Yesod. Its conflicting accounts of a familiar passage and the brook deserve separate labels. Retain the reported current toward Briah independently of the traveler’s movements. Place Ushas on Urth’s pin after XLV. The [hierarchical reading](https://ultan.org.uk/five-steps-towards-briah/) has no numerical distance scale.

The two rings are visual guides in inferred pixels. The geometry fragment passed the existing star-chart parser. The four highlighting sequences require separate presentation logic. Passage checks used English transcriptions with uncertain print provenance and a [contents cross-check](https://books.google.com/books?id=748HJZl6dAkC). The original quartet and coda have not been collated across editions.

## Red Rising · Who actually stops in the Rim?

Select the Saturn context preset. The [map](../../data/red-rising/geography.json) gives Titan a body marker. Rhea has a named orbit and a place. Neither has a route stop in the six live route files. Use the timeline to tell the story of Rhea, keeping historical destruction and later testimony separate. At Jupiter the [Kalyke rendezvous](https://redrisingwiki.com/wiki/kalyke/) likewise warrants a location anchor without a claim about landing.

| Live moon | Satellite code | Route occurrences | Body marker | Radius error in live units |
|---|---|---:|---|---:|
| Io | 501 | 58 | yes | -0.199 |
| Europa | 502 | 51 | yes | +0.403 |
| Ganymede | 503 | 23 | yes | +0.186 |
| Callisto | 504 | 3 | yes | +0.430 |
| Kalyke | 523 | 8 | no | -0.112 |
| Titan | 606 | 0 | yes | -0.226 |
| Rhea | 605 | 0 | no | +0.330 |

The error is the distance of the settlement from the live arc centre minus its nominal radius. Retain the existing positions. In the companion, supply outline markers for Rhea and Kalyke. Each binding stores book file, route index and stop index (both zero based), raw stop and satellite code. One step up the [containment table](../../data/red-rising/places.json) admits subsites. Preserve repeats, narrative accounts and parallel strands. These 143 occurrences cannot be read as 143 distinct visits.

### Reproduce the ledger

The [JPL mean elements](https://ssd.jpl.nasa.gov/sats/elem/) yield 115 Jupiter, 292 Saturn, 30 Uranus, 16 Neptune and five Pluto entries. Filter to these parents. The JSON preserves table row numbers 3–460 and a projection onto eleven named fields. The citation digest covers downloaded bytes. The sheet digest covers compact UTF-8 JSON rows. A refresh should expose a diff by code, solution, plane and epoch before replacing any row. Keep both Puck solutions, where code 715 alone would lose one. Restrict fiction joins to exact name **and parent**. Hyperion on Luna stays outside the Saturn catalogue join. The seven matches define the fiction overlay. The remaining systems give astronomical context only.

### Draw and test

On a 1400 × 960 plane use five parent centres from levels. Across all five systems use the same logarithmic guide radius from 12 to 103. Print kilometres and epoch next to the selected guide. The circles encode semimajor axes. Leave orbital phase blank. Comparing inclinations between different frames requires conversion, so disable that sort across frames. Bundle unselected radii within two pixels into a labelled count. Expand into rows on focus, ordered by radius then source row, and separate labels by at least 20 pixels using leaders.

Start in ilium with five rings keyed to fiction. Focus a ring to reveal every route occurrence and the linked timeline event where available. The archive layer can show a delayed disclosure without moving the original event. In history, a zero stop count retains the row. In catalogue, two-solutions and homonym are counterexamples to deduplication and name matching. Show 20 scrollable rows at a time, maintaining the selected row ID through filters. Print all filtered rows with parent and frame repeated on each page, outline markers, source and legend. No calculated orbit animation is justified by these inputs.

Both sheets use local evidence keys. Each sheet's self-check runs as part of the pair.

## Evidence limits

The moon relation, two senses of Yesod and named current have direct textual anchors. All placements, rings and temporal overlays are schematic. No orbital periods or distances supplied. All outer satellite solutions in the fetched JPL table and all moon-linked route occurrences at the baseline. Secondary series guides and live locators only. No full text of the six novels. No claim to every mention in prose.
