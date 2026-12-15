# Who can get through?

[Two cutaways and five rejection tests](castle-cutaways.json) · Baseline `f210c380ec3b48985408e57bf4a8e2b55d6fe128`

## Gormenghast

The existing [fourteen-tier section](../../data/gormenghast/levels.json) already places the castle landmarks. Open `gormenghast-passages` from the attic or kitchens to inspect local routes whose geometry is lost at castle scale.

In [Titus Groan](https://www.fadedpage.com/books/20240108/html.php), compare *Prunesquallor’s Knee-Cap* with *Dust and Ivy* and *The Body by the Window*. The interior entrance depends on shifting a bed. After the spiral the route briefly goes **down**. Fold the turn in the elevation and show a right-angle glyph with three descending ticks. The ladder then rises to the balcony. Steerpike reaches the same destination from outside. The roof crossing is compressed and the last movement through the window inferred. Leave the exterior line unavailable to ordinary pedestrian navigation.

The second panel samples four episodes in [Gormenghast](https://www.fadedpage.com/books/20241004/html.php).

|Chapter|What changes|Guard|
|---|---|---|
|69|Show the Countess looking down at the stair and mark the later half-tread rise beside the earlier observation.|No castle-wide water altitude follows.|
|72|The kitchens have moved repeatedly. A rope gives access from above while sentries watch the doors.|Do not move the original kitchen masonry or identify the garret with Fuchsia’s attic.|
|75|A knock interrupts Fuchsia at the sill. She slips while turning.|The attic is remembered. The fall starts at an unidentified room.|
|78 §V|Titus notices motion below his window. Two trajectories converge in the ivy.|Keep this local water surface distinct from the other two.|

These are selected passage checks. The two strands of ivy share a motif, with no demonstrated identity of location.

## Minas Tirith and Moria

Open `middle-earth-stone` at the city. In the [quoted passage from Return V.1](https://tolkiengateway.net/wiki/Seven_Gates), seven walled tiers have staggered gates. The first three orientations are explicit. Continue the pattern through gate six as inference. The east-facing seventh gate and height labels follow the [geography guide](https://tolkiengateway.net/wiki/Minas_Tirith). The sixth-circle [funerary branch](https://tolkiengateway.net/wiki/Rath_D%C3%ADnen) is separate from the ascent. Draw the tombs outside the wall with a dashed leader. Their C5 drawing lane gives no address inside circle five.

The independent Moria inset jumps from the [records chamber](https://tolkiengateway.net/wiki/Chamber_of_Mazarbul) to the [First Deep](https://tolkiengateway.net/wiki/First_Deep). Mark the staircase with a break. Neither seven flights nor the hall number measures depth. Compare the survivors’ route with the [broken bridge](https://tolkiengateway.net/wiki/Bridge_of_Khazad-d%C3%BBm) and [retrospective ascent](https://tolkiengateway.net/wiki/Endless_Stair). The fall is one-way and involuntary. The two upper endpoints, city and peak, have no common datum. Full Tolkien volumes were unavailable for direct collation. Only the embedded excerpt is treated as primary. Check guide-derived locations against the named chapters before import.

## Drawing and interaction

Each sheet uses a 1400 × 960 view with bounds in left, top, right, bottom order. Resolve anchors by exact name in the base places file. The panel bounds clip independent level catalogs. Emit separate local elevation layers with allLevels true, empty land and the supplied polygons after stripping panel IDs. If a single level selector is required, switch its catalog on panel focus. Reserve the top margin for source and episode names. Horizontal positions separate routes and suggest gate facing. Absolute coordinates, lane spacing and decorative walls are inferred.

Index by sheet and local ID. Use ordered active connections per preset, discarding the previous mask on seek. Route via midpoint elbows and draw an arrow at the destination. Only stairs, street and door edges support ordinary walking, subject to the selected episode. Draw special movement as named actions, gaps as dashed breaks, sight as a dotted ray and contextual links as brackets. Never interpolate a fall or infer a reverse edge. Zero-based refs index this dossier’s citations. Step controls expose the same ordered endpoints, basis and locator in text. Print each panel separately with its own scale disclaimer and chapter key.

The Python selfCheck runs at repository root against local anchor names and event IDs. Browser interaction and print layout remain untested.
