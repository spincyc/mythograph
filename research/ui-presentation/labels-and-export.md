# Check the selected event as carefully as the printed label

The default 53 timelines have no intersecting event label rectangles in a direct geometry test. Yet probing the centre of each of 2,338 events with the existing hit tester returns a different event 781 times. Reprojection must update the selectable area together with the visible mark. Export should consume that same settled layout.

## What the atlas already records

* [placeEventLabels and commit](../../atlas/render/timeline-layout.js) · Labels are measured heuristically and packed against obstacles. The extreme fallback commits without testing overlap. The hit box includes the marker and the entire label within a single rectangle.
* [hitOpts and runHoverHit](../../atlas/reader/compositor.js) · The reader prepares timeline geometry and passes world coordinates, scale and zoomRatio to the renderer.
* [hitTest, timeline event loop](../../atlas/canvas/hit.js) · Reverse iteration tests each marker and its bounding rectangle before testing the next marker. One rectangle can win while a different event lies exactly under the pointer.
* [mal-arathan and mal-forge-darkness](../../data/malazan-timeline/geography.json) · At scale 1 and zoomRatio 1 with no route drawn, a centre probe of mal-arathan returns mal-forge-darkness. The Malazan sheet has 43 mismatches in 73 probes.
* [saveFile, tiledOptions and preserveCrop](../../atlas/reader/export.js) · The exporter distinguishes full and partial journeys. It supports SVG, PNG and a tiled fallback. Tiled options use the world box for a timeline region and can report device-capped dimensions.
* [sizes and layouts](../../engine/atlas.json) · The export long edges are 8,400 and 4,096. Interactive and print label bases differ.

## Proposed behavior

**Separate candidate tests**

Collect visible candidates in the neighbourhood of the pointer. Resolve an exact marker before considering another label’s enclosing rectangle. Use the nearest visible marker within its tolerance, then actual text rectangles, then a narrow distance test along leaders and curves. Do not claim the gap between a mark and its label. For a true tie or an ambiguous cluster show a named chooser and a keyboard-accessible list. Treat active route badges and diagram markers as separate actions when they coincide. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics) · [W3C](https://www.w3.org/TR/WCAG22/)

**Measure after projection**

Await font readiness and verify the intended face or record its fallback. Measure final weight, italics, tracking and line breaks. Expand ink bounds for halo, baseline and clearance. Transform all candidates and obstacles to the same output space. Reserve the occupied drawer, legends, all selected marks, rulers and scale breaks first. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready)

**Guarantee a fallback**

Rank selected, pinned, major and other labels in that order. Reuse each prior placement while it remains legal. Examine alternatives by displacement, leader length, crossings and stable ID. Reject actual overlap and clipping even at the last fallback. Use a numbered side register for unresolved labels and an extra page for a full printed register. If no tag fits, let the list select and isolate the mark. Maintain an explicit record for every suppressed label. [Been, Daiches and Yap](https://cs.nyu.edu/~visual/home/pub/infovis06.pdf) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics) · [W3C](https://www.w3.org/TR/WCAG22/)

**Limit movement**

Build legal intervals over zoom, retaining previous placements with a small hysteresis margin where both versions are valid. While changing projection show a preview of affected points and a fixed selected caption. On settle replace labels, hit geometry, focus order and routes atomically. A reduced-motion view switches directly to the result. Recheck collision constraints at each visible frame. [Been, Daiches and Yap](https://cs.nyu.edu/~visual/home/pub/infovis06.pdf) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready)

**Freeze the represented state**

Resolve every field of the export snapshot before starting relief or font requests. Use immutable geometry or a revisioned copy for SVG and both raster paths. A current-view export retains the committed crop and selected items. A poster recomputes scale-dependent labels for its requested physical size while preserving the underlying IDs and evidence. Record actual output dimensions, a readable key and the source revision. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready) · [W3C](https://www.w3.org/TR/SVG2/struct.html)

**Test the final medium**

Check exported SVG with descriptive elements and visible legend text. Give PNG a visible caption and offer the same structured selection list beside either download. For a tiled raster, lay out the whole sheet once and paint tiles with overlapping bleed trimmed to exact tile boundaries. Compare IDs and coordinates after normalizing output transforms. Evaluate font appearance separately from geometric parity. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready) · [W3C](https://www.w3.org/TR/SVG2/struct.html) · [W3C](https://www.w3.org/TR/WCAG22/)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Run the companion probe on the reference revision and on the candidate fix. | Reference has 781 mismatches, including 773 outside the returned marker’s nine-unit tolerance. All centres are distinct within each sheet. Target zero incorrect centre hits in this configuration. |
| Compare Malazan, Covenant and Middle-earth at 390, 820 and 1440 px across projections. | Every emitted label has zero overlap and clipping after halos. All deferred labels have a working entry and focus action. Repeat while panning back and forth. |
| Start an export, then change the view while assets resolve. | The output keeps the original evidence, route prefix, books, selection, scale breaks, labels and crop. No late mutation appears. |
| Run a partial itinerary through SVG, 4096 PNG and 8400 PNG with forced tiling and simulated size caps. | Legends and selected IDs agree. No seam duplicates a label. A cap reports the actual long edge. An unavailable timeline region is not silently treated as a matching crop. |
| Choose a 28-inch long edge at 300 pixels per inch. | The requested raster needs 8,400 pixels. An adjusted 4,096-pixel export must state the changed resolution or page size. |

## Evidence and scope

* [Been, Daiches and Yap · Dynamic Map Labeling](https://cs.nyu.edu/~visual/home/pub/infovis06.pdf) · primary · label consistency desiderata. A labelling algorithm for moving views needs continuity over a sequence of scales. A good single frame may still give an unstable sequence.
* [MDN · TextMetrics](https://developer.mozilla.org/en-US/docs/Web/API/TextMetrics) · secondary · actualBoundingBoxLeft, Right, Ascent and Descent. The ink bounds of a run can differ from its advance width.
* [MDN · FontFaceSet.ready](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/ready) · secondary · promise resolution. The promise resolves when required font loads and layout have completed.
* [W3C · SVG 2](https://www.w3.org/TR/SVG2/struct.html) · primary · descriptive elements title, desc and metadata. A human-readable name and description and machine metadata have different roles. Descriptive elements alone do not add printed text.
* [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/) · primary · SC 1.1.1, 2.1.1 and 2.5.8. An accessible list is useful alongside dense diagram marks. Keyboard use and target size need independent attention.

The probes bypass browser input and actual glyph rendering. They measure source geometry at one scale with route marks absent. The count is neither a user failure rate nor evidence that all painted labels are legible. The export and device cases are test plans. See the [structured companion](labels-and-export.json) for test inputs and field definitions.
