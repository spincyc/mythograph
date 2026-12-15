# The Expanse through the last gate

Spoilers for the nine novels. The [ledger](expanse.json) links 53 events on the [timeline](../../data/expanse-timeline/geography.json), 13 control points on the [Ring sheet](../../data/expanse-rings/geography.json) and four planetary controls in [Sol](../../data/expanse/geography.json).

I could inspect the atlas records and public plot guides. No complete licensed edition was available. Chapter references are mediated, and the guide URLs are keyed in the ledger. The only primary checks concern local sheet metadata and the identified physical references. No dialogue, token positions or exact departure dates are asserted.

## Reading order and elapsed time

Use `volumes[].live[].order` to reveal events. The ancient shutdown appears when Holden learns of it in book three. The first two books have no human gate passage. The route array groups material by episode and gives each crossing a nearby live focus. Parallel viewpoints can overlap.

Keep three intervals distinct on a Laconia inset.

1. Duarte’s departure begins during the Free Navy crisis. [Sauveterre’s epilogue](https://www.reddit.com/r/bookclub/comments/1lgr47m/) loses the Barkeith. The [later colony](https://en.wikipedia.org/wiki/Babylon%27s_Ashes) demonstrates that others arrived.
2. The [28-year report](https://en.wikipedia.org/wiki/Persepolis_Rising) and [roughly thirty years](https://www.supersummary.com/persepolis-rising/summary/) describe the book six to seven interval at different precision. Across one shared band draw Union trade controls above Laconian platform development. Reveal the Bisset research retrospectively in [book eight](https://www.supersummary.com/tiamats-wrath/summary/).
3. Imperial rule over Sol begins after the Tempest emerges. The state funeral opens a later phase. Duarte’s incapacity and the loss of construction capacity precede his disappearance. None of these dates licenses an absolute year for the Linguist.

## Routing and failure

Draw each adjacent pair in a path separately. Sol → hub → Ilus costs two aperture crossings plus local flight. The Ring Station coordinate stands in for the hub. A line through it need not dock there. The 41 rows include grouped fleets, inferred journeys between reported endpoints and an intended destination. They cannot establish a complete ship census.

Distinguish [Manéo’s fatal deceleration](https://en.wikipedia.org/wiki/Abaddon%27s_Gate) from the later loss of whole ships. Keep the Barkeith and Marco out of arrival totals. The [Preiss incident](https://www.reddit.com/r/bookclub/comments/1t1ovsx/discussion_36_leviathan_falls_by_james_sa_corey/) is interrupted. A nominal threshold cannot predict every crossing.

Follow the [Falcon through Tecoma](https://www.fantasybooksummaries.com/books/tiamat-s-wrath-corey/). After its retreat remove Tecoma and Thanjavur. The later loss of Medina leaves the hub usable. The initial total of 1,373 includes Sol and follows from the two lost gates plus the [remaining 1,371](https://www.supersummary.com/leviathan-falls/summary/). Remove the remaining edges only after evacuation. Preserve both reported spellings of Alex’s destination. The epilogue journey uses a different technology.

## Local travel controls

For stationary endpoints separated by distance D, an acceleration bound a gives minimum rest-to-rest time 2√(D/a). A symmetric burn of duration b on either side of a coast c covers a·b·(b+c). Use [JPL semimajor axes](https://ssd.jpl.nasa.gov/planets/approx_pos.html) in the static illustration. Drawing coordinates have no distance scale. The aligned Earth–Mars example at 0.3 g takes 3.78 days, or 3.91 days with a one-day coast and shorter burns. A 180° chord intersects the Sun. Hide its duration from feasible routes. Orbit motion, gravity, crew limits and turnaround delays are outside the model.

Run `/usr/bin/python3 -c 'import json;exec(json.load(open("research/scenes-v2/expanse.json"))["selfCheck"])'` from the repository root. It verifies the joins, chronology, topology and 36 numerical cases, then tests rejection of seven ledger and six physics mutations.
