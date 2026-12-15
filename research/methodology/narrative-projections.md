# One occurrence, several tellings and two clocks

Keep story events, passages that tell them, and clock observations in separate tables. In the Odyssey, five passages about a single murder make a particularly sharp test. Switching views should change the relevant count and label it explicitly.

## What the atlas already records

* [Event index, narrative views](../../atlas/reader/journeys-ui.js) · The index sorts on projected y and x. It correctly avoids one total sort for a dilation sheet.
* [prepare, narrative warp](../../atlas/render/timeline-layout.js) · The curve joins consecutive reading positions. Its slope classes depend on a 22-unit y threshold. The threshold can guide styling, while an order claim should survive a change in scale.
* [od-agamemnon-murder](../../data/odyssey-timeline/geography.json) · One event at t 210 and order 116.7 has a locator spanning Books I, III, IV, XI and XXIV. Its existing refs address all five.
* [be-rifting-day, be-tirimo-tragedy and be-palela-taken](../../data/broken-earth-timeline/geography.json) · The first two indexed positions share t 314. Reading order then advances to 18.8 as the story coordinate returns to 116.
* [warp.correspondences, dil-3 and port-1](../../data/covenant-timeline/geography.json) · Identical layout bounds [304,396] carry the labelled disparity “10 yrs / over 3,500”. A separate portal attaches to two event IDs. Both axes have unit era.
* [sess-me-farewell-party](../../data/middle-earth-timeline/geography.json) · The session names rb-4 and rb-5 with one eventId. Membership is explicit.

## Proposed behavior

**Factor the source**

Project occurrence IDs, mention IDs and optional clock samples as separate keys. A mention stores one locator, quoted speaker or reporter chain, edition and local references. One passage may mention several events. Preserve the edition’s ordinal position separately from the time of the speech and of what it reports. Keep the current order as an anchor for the original event when extra mentions lack exact coordinates. [Kim et al.](https://storycurve.namwkim.org/file/paper.pdf) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap01) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap03) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap04) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap11) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap24)

**Build only justified comparisons**

Construct a directed graph of strict precedence within one clock and hypothesis. Add A → B for an explicit relation or latest(A) < earliest(B) on a shared calibrated scale. An overlapping interval yields “undetermined” unless additional evidence resolves it. Detect contradictory cycles and return the implicated passages. Topological layers organize the rest. Break within-layer layout ties by source order and ID, with no implied precedence. [Kim et al.](https://storycurve.namwkim.org/file/paper.pdf) · [TimeSets](https://journals.sagepub.com/doi/10.1177/1473871615605347)

**Change the question and redraw**

Reading plots use the edition order of mentions along x and story position along y. Story plots use the event coordinate along x with separate marks for each attestation above its occurrence. A dual-clock plot aligns only named correspondences and exposes each axis independently. Always retain the selected occurrence and any specific mention. Missing coordinates go to a labelled side list. A mention back-reference alone never creates a time-jump link. [Kim et al.](https://storycurve.namwkim.org/file/paper.pdf) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap01) · [Homer](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap11)

**Handle returns and ties**

Classify direction by precedence or declared rank, independently of painted distance. Mark returns grounded only in an editorial axis “earlier on this reconstruction”. An equal slot is a tie at that resolution. Move labels and stack marks while keeping the source x. A crossing between trajectories never creates a meeting by itself. [Kim et al.](https://storycurve.namwkim.org/file/paper.pdf) · [Munroe](https://xkcd.com/657/) · [Liu et al.](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/12/storyflow.pdf)

**Limit interpolation**

A portal is a pair of event keys. A band is two bounded intervals. Enable interpolation only when a cited model supplies a rate, origin, unit and validity interval and both samples use metric coordinates. Apply the transform within its domain before projecting either ruler. If a band has a lower bound alone, report the bound and withhold the interpolated clock. Keep timeless passages in a separate lane. [Marey](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II)

**Recompute membership**

Constrain session endpoints and explicit membership first. Within a free group order lanes by median neighbouring rank, evaluate swaps by crossings, then bends, then total displacement from prior positions. Allocate remaining label space to the selected event and its neighbours. A hidden selection retains a counted stub and a reveal action. Use the same event ID for any repeated marks across sets. [Munroe](https://xkcd.com/657/) · [Liu et al.](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/12/storyflow.pdf) · [TimeSets](https://journals.sagepub.com/doi/10.1177/1473871615605347)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Select death-iv, switch to story, then return to reading. | The event count for this sample is 1 and the mention count 5. Selection returns to Menelaus relaying Proteus. No extra death or time travel appears. |
| Reproject the opening three Broken Earth records at different plot heights. | The first pair retains its shared story slot. The move from Tirimo to Damaya remains a return on the reconstructed axis at either height. |
| Probe the centre of dil-3 and then select port-1. | The centre gives the band caption with its lower bound and no numerical rate. The portal connects tc-earth-crash with tc-foul-warning. |
| Hide rb-5, then restore it at Bilbo’s party. | One event remains. One hidden member is indicated and returns to the same session. |

## Evidence and scope

* [Kim et al. · Visualizing Nonlinear Narratives with Story Curves](https://storycurve.namwkim.org/file/paper.pdf) · primary · tasks T1–T2 and fig. 3. Comparing narrative order with chronology makes returns to earlier scenes visible while keeping character appearances inspectable.
* [Munroe · Movie Narrative Charts](https://xkcd.com/657/) · primary · xkcd 657, Lord of the Rings chart and alt text. The chart groups character lines by scene. Its vertical orientation carries loose geographic cues.
* [Liu et al. · StoryFlow](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/12/storyflow.pdf) · primary · optimization metrics and hierarchical relationships. Crossings, path wiggle and space usage compete when arranging lines.
* [TimeSets · Timeline visualization with set relations](https://journals.sagepub.com/doi/10.1177/1473871615605347) · primary · abstract, event grouping and adaptive detail. An event can belong to multiple sets. The display varies the amount of event detail with space.
* [Homer · Odyssey I](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap01) · primary · Samuel Butler translation, council of gods. Jove recalls Aegisthus killing Agamemnon and the ensuing vengeance.
* [Homer · Odyssey III](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap03) · primary · Butler, Nestor speaking to Telemachus at Pylos. Nestor recounts the plot and Orestes’ return.
* [Homer · Odyssey IV](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap04) · primary · Butler, Menelaus reports Proteus. Proteus’ report, nested in Menelaus’ recollection, gives the watchman and feast.
* [Homer · Odyssey XI](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap11) · primary · Butler, Agamemnon’s shade in Ulysses’ account. The dead king answers Ulysses’ question about his death.
* [Homer · Odyssey XXIV](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap24) · primary · Butler, exchange with Achilles before the suitors arrive. Agamemnon contrasts the death of Achilles with his own homecoming.
* [Marey · La méthode graphique](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II) · primary · ch. II, fig. 7. The train diagram holds a common time axis for all movements. A two-clock view needs an explicit basis for such alignment.

The five Homeric mentions form a verified sample. Additional mentions elsewhere in the poem remain possible. Other fiction examples test the repository’s representation. The adapter and sorting rules await implementation. See the [structured companion](narrative-projections.json) for test inputs and field definitions.
