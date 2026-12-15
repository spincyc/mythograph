# Outer Wilds · Which clock survives the loop?

Spoilers throughout. [Structured evidence](outer-wilds.json)

Compare a nominal 22-minute transfer with measured orbital periods, three active archives and a reversible discovery graph. A research question in one ruin can be answered on another world.

Mobius Digital, Outer Wilds, base-game mystery. The text witness is the indexed English transcription including ship-log records. IDs refer to that transcription. Read the entries in context before translating them into build-specific flags. No assets, save state, game code or playable simulation are required.

## Three meanings of time

[Yarrow’s design](https://hushbugger.github.io/outerwilds/text/#1047) stipulates a 22-minute return of information. The [developer account](https://blog.playstation.com/archive/2019/10/08/explore-a-solar-system-that-resets-every-22-minutes-in-the-outer-wilds-out-this-month) gives the player a world whose accessible places change within that interval. The falling surface at Brittle Hollow and the rising sand on Ember Twin make different kinds of opening and closure. Mark the [direction Chert reports](https://hushbugger.github.io/outerwilds/text/#1997) and leave the moment of a particular collapse unassigned.

The third clock belongs to a player with a stopwatch. Under the [Lore Map’s Supernova protocol](https://lutiaskokopelli.github.io/stories/outerwilds/owhtml/owdoc/loremap.html) the start is the wake input. The recorded onset is 22:10 and arrival at the village spawn is at 22:27. Those are different observables. A circular modulo of either measurement by the nominal interval makes an end event appear at the beginning.

| Heliocentric track | General Data period in seconds | [Recorded mean](https://www.reddit.com/r/outerwilds/comments/1s2qqng/outer_wilds_planets_verify_kepler_3rd_law/) | Turns in 1320 s using first series |
|---|---:|---:|---:|
| Hourglass Twins | 111.07 | 111.5 | 11.8844 |
| Timber Hearth | 250.25 | 251.2 | 5.2747 |
| Brittle Hollow | 397.12 | 398.7 | 3.3239 |
| Giant’s Deep | 663.28 | 666 | 1.9901 |
| Dark Bramble | 888.58 | 890.7 | 1.4855 |

These are comparison estimates. The twins share a barycentre. [Their alignment rule](https://hushbugger.github.io/outerwilds/text/#2508) requires distinguishing the reference point from a tower’s receiver. Independently, [The Physics Mill](https://www.thephysicsmill.com/2024/09/20/an-astrophysicist-attempts-to-measure-the-physics-of-outer-wilds/) gives a rounded Timber Hearth period of 250 seconds.

## An archaeological test

Read the [three murals](https://hushbugger.github.io/outerwilds/text/#2487) by panel number. Their entry IDs run backwards through the depicted history. Two pods anchor separate settlements. The third preserves a navigational ambiguity. At the [grave](https://hushbugger.github.io/outerwilds/text/#2550) the nearer signal leads to an opening through which a scout can transmit an image. Keep passage for a person separate from the relay of information.

Follow the [station test](https://hushbugger.github.io/outerwilds/text/#2854) into the comet records. [Clary’s account](https://hushbugger.github.io/outerwilds/text/#153) supplies both the expedition membership and a sibling relation. [Pye’s warning](https://hushbugger.github.io/outerwilds/text/#148) describes a projected catastrophe. It cannot establish that the warning arrived. The same Poke appears in the [forge history](https://hushbugger.github.io/outerwilds/text/#2510). A person link can join the two research questions without awarding the player the intervening log entries.

The [tracking report](https://hushbugger.github.io/outerwilds/text/#2582), [statue activation rule](https://hushbugger.github.io/outerwilds/text/#2816) and [mask inventory](https://hushbugger.github.io/outerwilds/text/#2878) together explain why an ancient search can have an enormous trial count before a traveller starts remembering. The three receiver rows carry two perspectives and a trajectory archive. A personal chronology should count only observations attributed to its owner.

## Plates and acceptance checks

### How much of an orbit fits in a loop?

`mandala` · One outer ring has 22 minute ticks with 12 o’clock as zero. Clockwise angle = 360° × t / 1320 for seconds t. Five inner rings show elapsed turns, each 360° × fractional part of t / period. Put whole-turn counts at right.

Choose a period series. Pause at the endpoint before wrapping. Draw offsets from each body’s own initial position. A second linear strip uses the wake-input convention, retaining observations past 1320 seconds.

* At 1320 seconds Giant’s Deep has passed one full turn but has yet to complete its second under either series.
* No angle denotes actual longitude.
* Wake-relative supernova stays at 1330 in its own layer.

### Which ruin answers a question raised elsewhere?

`epistemic` · Group cards by body with directed comparison links. Number badges follow the proposed reading order. Solid arrows for historical precedence appear only in the history lens.

Let the reader reveal a record, leave leads open, and reset the loop without erasing acquired entries. Recompute unlocked explanations from conditions.

* The three lessons converge without imposing a visit order.
* A scout photograph can reveal a destination before the traveller visits.
* A cycle in comparison links never creates a cycle in historical precedence.

### Which record changes with the next launch?

`matrix` · Rows for the three active feeds, columns for observation, source body, destination mask group and scope. Keep five unassigned masks in a separate count.

Toggle project plan and current observation. Hide endpoint spoilers until the corresponding entry is known.

* The reported ordinal belongs to the successful probe. It cannot count the player’s attempts.
* The failure of the station remains visible alongside an active archive.

## Limits

* The transcription directly supports reported text. Its build and translation history are unspecified. No executable or save file was inspected. Events sample the base-game log through the decision at the project. Ending variants and Echoes of the Eye remain outside this graph.
* The two period series supply relative phase, without initial bearings or uncertainty distributions. The secondary supernova timings are patch 1.1.14 community tests with mods, on a separate zero. The two-series comparison excludes the comet and moving quantum target.
* Discovery links are suggested readings, independent of the game’s actual unlock flags and any mandatory route. A ruin can preserve observations from more than one era.

## Sources

* [0 · Mobius Digital · Outer Wilds, A World That Changes Over Time](https://www.mobiusdigitalgames.com/outer-wilds.html) · primary
* [1 · Kelsey Rice, producer · PlayStation Blog, 8 October 2019, paragraphs on simulation and the time loop](https://blog.playstation.com/archive/2019/10/08/explore-a-solar-system-that-resets-every-22-minutes-in-the-outer-wilds-out-this-month) · primary
* [2 · Outer Wilds · English game strings as transcribed by Hushbugger, unofficial textual witness](https://hushbugger.github.io/outerwilds/text/) · primary
* [3 · Outer Wilds Lore Map · General Data cards for individual bodies, Supernova and Sun Station](https://lutiaskokopelli.github.io/stories/outerwilds/owhtml/owdoc/loremap.html) · secondary
* [4 · Community recording · five mean periods from map timestamps, first list](https://www.reddit.com/r/outerwilds/comments/1s2qqng/outer_wilds_planets_verify_kepler_3rd_law/) · secondary
* [5 · The Physics Mill · An astrophysicist attempts to measure the physics of Outer Wilds, Timber Hearth period](https://www.thephysicsmill.com/2024/09/20/an-astrophysicist-attempts-to-measure-the-physics-of-outer-wilds/) · secondary
