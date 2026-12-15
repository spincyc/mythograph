# Separate marker distance from label area

At scale 1 the current picker misses 781 marker centres and 264 label centres. A separate nearest-marker pass followed by actual label rectangles resolves every sampled centre at all three scales in this isolated test.

The [existing loop](../../atlas/canvas/hit.js#L367-L380) accepts a hit anywhere in the rectangle spanning one mark and its label before looking at other marks. That can select a distant item even at the precise centre of the intended event. See the [layout discussion](../ui-presentation/labels-and-export.md) and the full failure pairs in the [payload](selection.json).

| Scale | Events | Current marker errors | Current label errors | Proposed marker errors | Proposed label errors |
|---:|---:|---:|---:|---:|---:|
| 0.5 | 2338 | 838 | 264 | 0 | 0 |
| 1 | 2338 | 781 | 264 | 0 | 0 |
| 2 | 2338 | 781 | 264 | 0 | 0 |

### What changes in the trial

Keep the visible set and layout fixed. At each sample find the nearest marker within the existing tolerance. If none qualifies, inspect the label rectangles directly. Keep earlier journey selection priorities. Every sample is a centre. Before adopting the rule, test points near a label edge and a competing marker, coincident centres, keyboard focus, links, touch radii, hidden tracks and exports. Give tied targets a chooser. Dropping the combined hit box also drops a large empty clickable area. Check small targets in a browser.

### A control from the genealogies

The [pedigree renderer](../../atlas/render/genealogy.js#L335) yields 708 cards. No positive-area pair beyond the stated tolerance overlaps at rest. No sampled nonendpoint edge point penetrates another card by more than two world units. This says little about nearly touching rectangles, crossing curves or readability at phone scale. In [The Second Apocalypse](../../data/second-apocalypse-genealogy/geography.json), moenghus-younger and serwe have a 2.8-unit gap. Use them when testing halo thickness and reflow.

### Reproduction

The three Node.js programs in the payload take no arguments. Run each from the repository root. The first lists all marker failures at scale 1. The trial prints independent per-sheet results and the last returns card spacing and sampled edge incursions. None edits the engine.
