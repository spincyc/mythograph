# Reading a broken axis without inventing elapsed time

Keep a segment key with every cursor and show what each interval measures. An axis can change its allocation while the selected scene, evidence and date remain fixed. The most dangerous case is a blank gap that still returns a precise date.

## What the atlas already records

* [createScale, mapInSeg and project](../../atlas/render/timeline-layout.js) · The supplied scale takes a positive weight per segment, applies a minimum before renormalization and rounds boundaries. A preferred segment resolves shared endpoints. Out-of-range values fall back to a nearest endpoint.
* [scale.segments, ta-long and ta-war](../../data/middle-earth-timeline/geography.json) · The two adjacent intervals use the same endpoint 400, unequal weights and an 18-unit gap. The declared unit is era.
* [fl-made-monster](../../data/first-law-timeline/geography.json) · The disputed event uses t 88 and tAlt 150 in different segments. Both labels are available.
* [ul-ep18 and clock](../../data/ulysses-timeline/geography.json) · The late event uses 1560 minutes, already on June 17. Its date gives only an approximate hour.

## Proposed behavior

**Classify the ruler**

Require a unit contract for every segment. Only a calibrated linear metric supports a constant duration per screen unit. Label equal-step ranks “sequence”, unequal editorial widths “expanded by scene” and a logarithmic scale “log, detail near start”. Preserve a one-line overview with the same cursor and a fixed scale. For a named era lacking dates, support rank differences alone. [Priestley](https://wellcomecollection.org/works/vsfs2wzg) · [Playfair](https://wellcomecollection.org/works/kau5c9ny) · [Tufte](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/)

**Allocate once per view**

Starting with the current projector, preserve each supplied break and its paired endpoints. On a focus change assign explicit positive weights, recompute all p0 and p1 values and redraw both rulers, spans, routes, labels and hit regions in one transaction. Use the returned intervals as the source of actual widths. Keep a pinned event at its earlier screen coordinate by translation where bounds permit. Collapse to a scrollable axis when gaps and required labels cannot fit. [Priestley](https://wellcomecollection.org/works/vsfs2wzg) · [Tufte](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/)

**Separate the gap from its explanation**

Place // at the gap centre with two end ticks. Accessible text names both segments and says “scale changes”, “calendar changes” or “interval omitted” according to evidence. An omitted interval with comparable bounds may state its duration. A shared endpoint has no missing time. A change in scale without a blank still gets a scale label. A range crossing a break has clipped ends and a keyed continuation across it. [Playfair](https://wellcomecollection.org/works/kau5c9ny) · [Tufte](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/)

**Invert without snapping**

Undo pan, zoom and axis reversal. Search sorted pixel intervals for the selected segment. Inside an open gap, return both nearby boundaries and suspend the cursor. At a touching boundary require a segment key or present both. Invert the local mapping with log1p and expm1 for stability. Never pass a gap to the current nearest-boundary fallback. Retain the underlying event ID through rounded ties. A zero-span segment offers an event picker. [Tufte](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/) · [Marey](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II)

**Police apparent speed and quantity**

Permit slopes as speed only when both axes are linear, metric and continuous over the full leg and the source supports a path between observations. With an ordered sequence of ports, label the ordinate “stop index”. A dotted connector can join reported visits. Maintain constant width for a party of unknown size and identify any separately measured series with its own unit and key. [Marey](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II) · [Minard via Tufte](https://www.edwardtufte.com/product/napoleons-march-french-and-english-translation/)

**Compare projections by replay**

Pin the same source interval in full and focused views. For linear segments display the measured units per 100 drawing units. Mark changes at each boundary. In a log view show values at tick positions and use endpoints for differences. Exports include the scale legend, view limits, cut descriptions and weights. [Priestley](https://wellcomecollection.org/works/vsfs2wzg) · [Tufte](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Project 400 with ta-long and then ta-war on the unmodified Middle-earth axis. | The existing createScale yields 950.2 and 968.2. A pointer at 959.2 must report a scale break. The shared layout value alone gives no duration in years. |
| Select both placements for fl-made-monster. | The observed default x values are 270.4 and 385. Render two labelled alternatives linked to one ID. Do not fill the intervening years. |
| Exercise a synthetic descending log segment at its midpoint in pixels. | The unrounded inverse returns 90, halfway across the logarithmic display of a 99-unit interval. Endpoints round-trip. |
| Move to ul-ep18. | Show the next day and around 02:00, preserving the qualifier. Stepping backward over midnight updates the day count. |

## Evidence and scope

* [Priestley · A chart of biography](https://wellcomecollection.org/works/vsfs2wzg) · primary · 1765 chart, horizontal lives. Aligned lifespans let the eye compare coexistence across a common ruler.
* [Playfair · The Commercial and Political Atlas](https://wellcomecollection.org/works/kau5c9ny) · primary · 1786 edition, trade plates. The copperplate trade series provide a precedent for comparing related quantities against a shared abscissa.
* [Tufte · The Visual Display of Quantitative Information](https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/) · secondary · 2nd ed., ch. 2, Graphical Integrity. The relation between drawn magnitude and represented magnitude deserves a separate audit from the accuracy of labels.
* [Marey · La méthode graphique](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II) · primary · 1885 ed., ch. II, fig. 7, Paris–Lyon. Marey credits Ibry for this railway method. With elapsed time and distance on calibrated axes, inclination carries information about velocity.
* [Minard via Tufte · Carte figurative](https://www.edwardtufte.com/product/napoleons-march-french-and-english-translation/) · secondary · 1869 Russian campaign graphic, band and temperature trace. Width encodes troop count at a position. The temperature series below is tied to the return path.

The two x-coordinate pairs were measured with the stock createScale at revision a27137e. The inverse, focal reallocation and gap response are proposals. Coordinates use drawing units. See the [structured companion](scale-breaks.json) for test inputs and field definitions.
