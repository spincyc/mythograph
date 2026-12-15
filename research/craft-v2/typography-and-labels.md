# A legible bend in the Liffey

Try the National Library callout first. Its westward leader runs through Davy Byrne’s marker. The shortest permitted detour in the [executable fixtures](typography-and-labels.json) drops 8.45 units, goes west 98 and returns 8.45. Add a barrier across the search window and no legal route remains. Keep the marker selectable and move the name into the visible key.

## Where layout belongs

The [current title pass](../../atlas/render/labels.js#L188-L213) rotates a whole title at one point, registers up to five small boxes and proceeds to the settlements. The [town pass](../../atlas/render/labels.js#L352-L404) can accept a fitting candidate with a positive overlap penalty. A deliberately dense test using the full Dublin world, scale 1, visibility at zoom 4 and no details produced 40 settlement markers and eight intersecting pairs of label boxes. At zoom 1 the same test produced 13 markers and zero intersections. These counts describe artificial visibility tests. They cannot predict overlaps in a particular reader crop.

Add optional `titleGuides` keyed by exact title name to the arguments assembled in [cartography](../../atlas/cartography.js#L362-L378). Keep the existing five-value title tuples intact. The [input validator](../../engine/geography.js#L2374) needs an explicit extension before storing a guide on disk. Each guide supplies its panel, source geometry reference or four authored cubic controls, usable distance interval, side, priority and stable ID. Reject invalid coordinates and an empty interval. A missing guide preserves the ordinary rotated candidate.

Pass the resolved layout to [SVG](../../atlas/render/labels.js), [Canvas](../../atlas/canvas/labels.js#L94-L115), [journey badges](../../atlas/journeys.js#L1384-L1428) and [hit testing](../../atlas/canvas/hit.js). Add `run`, `quad`, `leader` and union `aabb` records. Publish conservative per-cluster boxes through `boxes.titles` and leader segment envelopes through `boxes.labels`. Retain a single original name and feature ID for focus, search and a text alternative. If the painter receives a resolved layout, it must never choose candidates again.

## From path to pen

1. Obtain the projected guide before tessellation into print tiles. For rivers use the actual [tapered paths](../../atlas/render/terrain.js#L847-L856). Convert a quadratic from P through Q to R into cubic controls P, P + ⅔(Q − P), R + ⅔(Q − R), R. For chains concatenate cumulative lengths, skipping duplicate endpoints. Clip to one connected panel interval. The Dublin trial deliberately treats raw Liffey vertices 1–4 as a single authored cubic. It tests the method independently of the rendered waterline. Sea and range guides are editorial trials.
2. Subdivide with de Casteljau at ½. The reference requires control-polygon length minus chord length at depth d to stay within 0.025 × 2⁻ᵈ units. Thus a whole cubic spends at most 0.025 on arc-length error. A second test keeps interior controls within 0.20 units of their quarter and three-quarter chord points. The convex hull then keeps each leaf near its chord. Stop at depth 18 and reject a failed subdivision. Drop zero-length leaves. For multiple cubics divide the length budget among them.
3. Let L be the cumulative chord length and W the sum of measured advances plus 0.04 em per internal gap. Require L ≥ W + 20 in the fixtures. Reverse the control sequence when the point at 75% lies left of the point at 25%. Preserve the text sequence. A production interval [a,b] becomes [L−b,L−a] and its signed bank offset changes sign when preserving the physical side. Apply any bank offset to the guide before final measurement. Reject offset folds.
4. Start at (L−W)/2. Locate each advance midpoint by binary search and interpolate on its chord. Estimate tangent from samples one unit on either side. Reject backward tangents, inclination over 65° or successive changes over 12°. Move the pen back half the advance along the tangent. Rotate the actual ink box with the same matrix. The trial uses 2.3 units of padding, covering half a 2.6 halo plus one unit of tolerance. Spaces consume advance without painted ink.
5. Candidate order is centred, shifted by ±0.12 of usable span, then a straight offset label, callout and key. Compare legal candidates by total absolute bend, displacement, and stable ID. Forbid overlap with protected marks at every step. Never squeeze text to fit a short arc.

| Trial | Guide length | Tracked advance | Orientation |
|---|---:|---:|---|
| River Liffey | 225.2977 | 76.4482 | Forward |
| Dublin Bay | 320.9729 | 113.5254 | Reversed |
| Howth Head | 202.1619 | 84.3878 | Forward |

## Optical ladder

The ladder gives proposed lower bounds for each class. Retain larger authored sizes. Set screen size in CSS pixels and divide by CSS pixels per world unit before placement. Respect browser zoom and user text scaling. Multiply by actual backing density once at rasterization. At 1× use at least one device pixel for a fine stroke. Snap only the final straight callout strokes, expanding the tested envelope by half a device pixel if they move. Do not round cluster advances.

| Class | 1× / 2× / 3× device px | Print pt | Print world units |
|---|---:|---:|---:|
| Micro | 12 / 24 / 36 | 8 | 5.556 |
| Place | 14 / 28 / 42 | 9 | 6.250 |
| River | 16 / 32 / 48 | 10 | 6.944 |
| Range | 17 / 34 / 51 | 11 | 7.639 |
| Sea | 25 / 50 / 75 | 15 | 10.417 |

The [default master](../../atlas/render/base.js#L689-L696) at 1400 × 960 yields 8400 × 5760 pixels, or six pixels per unit. This trial sets 300 ppi, giving a 28-inch long edge. For any real output use the actual panel scale and physical ppi. Convert points to pixels by multiplying by ppi/72, then divide by master pixels per unit. Re-measure and place once on the whole master before tiling. Preserve the settled state required by [print editions](../craft/print-editions.md).

Seven strings measured at each density in Chromium 159 yielded identical CSS widths across densities. At 17 px, Howth Head occupied 77.962 px in Canvas and 77.969 in SVG before tracking. The atlas estimate was 72.556. Use estimates for screening. Wait for the requested faces to load and [font readiness](https://www.w3.org/TR/css-font-loading-3/#font-face-set-ready), then measure advances and [ink bounds](https://html.spec.whatwg.org/multipage/canvas.html#textmetrics). Invalidate on a font substitution, style, content, visibility, scene, scale or clip change. No variable optical axis is assumed.

The small Latin trials draw isolated graphemes with manual advances. Use shared positioned glyph outlines or shaped clusters in production. Keep joining scripts, bidirectional runs, combining marks and ligatures intact. Without suitable shaping, draw the whole string upright on a straight baseline. [SVG text on a path](https://www.w3.org/TR/SVG2/text.html#TextPathElement) is an optional preview. Use the solved pen positions for cross-renderer tests. A printer proof and other browser engines remain untested.

## Collision and routing contract

* Reserve frame and panel edges, visible marker ink including hover enlargement, active route strokes, badges, pinned labels, buildings, stellar bodies and diagram stops. Clip stroke envelopes at panel boundaries. Treat decorative terrain density as a tie breaker. Reserve in order of selected items, mandatory labels, capitals, feature titles, towns, detail and road names. Break ties by stable code-point ID. Exclude only the candidate’s own provisional reservation during reconsideration.
* Query the [32-unit grid](../../atlas/render/labels.js#L77) with each expanded AABB. Include both boundary cells on contact. The current positive-area predicate misses exact touches, so enumerate potential neighbours directly. Test both polygons’ edge normals using the separating axis theorem. A touching pair blocks placement. Check between different labels, allowing halos within a single shaped run. Reserve accepted geometry immediately.
* For displaced labels, try the eight authored or compass positions, then four outward ports per free label. Reject an occupied label rectangle before routing. Start and finish outside the inflated source and destination. No exemption permits a leader through its own marker. Inflate every other obstacle by half stroke plus clearance. In the fixture the marker half-widths are 6.8 or 4.4, stroke is 1.2 and clearance is 2. Four synthetic blockers stand for a badge, rail, label and previous leader alongside ten Dublin markers.
* In a local search window, take the Cartesian product of endpoint coordinates and obstacle sides displaced outward 0.25. Connect adjacent axis neighbours only when the entire closed segment is clear. Dijkstra states retain point, incoming axis and bend count. Cost is Manhattan length plus 12 per bend. Limit bends to four. Resolve equal costs by fewer bends then lexicographic vertex sequence. Collapse collinear runs. Reserve each resulting stroke with its clearance before routing the next. A label outside the routing window still needs a separate panel fit check.
* Bound interactive work at 48 nearby blockers and 10,000 intersections per attempt. If exceeded, choose a different port or use the key. Never truncate the obstacle list to force a route. Re-test all leader segments after reprojection. Journey overlays must also block against completed leaders. A missing route leaves text discoverable through the key and feature focus.

The embedded Python reference replays frozen browser metrics, cubic placement, separating-axis tests and the constrained detour. It verifies both font digests and the live Dublin source markers. Browser measurements and the stress count are recorded observations. Regenerate them after changing typefaces or the initial layout algorithm.

```sh
/usr/bin/python3 -c 'import json;exec(json.load(open("research/craft-v2/typography-and-labels.json"))["selfCheck"])'
```
