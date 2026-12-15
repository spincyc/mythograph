# Which parts of a 480-card pedigree can stay interactive?

Baseline `86cf59de6c9df83ddc843500d7f94e1c12ecb4c2`. [Samples, executable experiment and checks](canvas-layers.json).

A 60 Hz frame allows 16.67 ms for everything. At 3×, painting the [live Malazan pedigree](../../data/malazan-genealogy/geography.json) alone crossed that line on four of forty draws. The crowded variant crossed it on every draw at both resolutions. **Keep the prepared graph, cache the painted base and update the cursor separately.** Use tiles when a viewport sees only a small part of a larger sheet. Reassembling the entire tile set took longer than one cached copy in all four trials at p95.

## What was timed

Milliseconds, p50 / p95, nearest ranks 20 and 38. OffscreenCanvas ran on the main thread. The cached column copies a painted OffscreenCanvas into a regular one. The strip column measures **ten** clear-and-draw cycles for a synthetic vertical cursor, excluding hit testing, DOM work and text.

|Cards|Backing scale|Canvas2D|OffscreenCanvas|Cached|12 tiles|One tile|10 strips|
|---:|---:|---:|---:|---:|---:|---:|---:|
|60|2×|10.1 / 12.6|9.9 / 10.7|1.6 / 1.9|1.8 / 2.2|0.1 / 0.3|0.2 / 0.3|
|480|2×|42.4 / 45.2|40.8 / 43.1|1.1 / 2|1.5 / 2.3|0.1 / 0.2|0.2 / 0.3|
|60|3×|16 / 17|16.3 / 17.4|3.1 / 4.7|4 / 4.8|0.4 / 0.5|0.3 / 0.4|
|480|3×|54.8 / 58.6|52.4 / 58.1|3 / 4|3.6 / 5|0.4 / 0.5|0.3 / 0.6|

The benchmark calls [prepare](../../atlas/render/genealogy.js) and [drawGenealogyBase](../../atlas/canvas/genealogy.js) with the resolved parchment style, texture and ornaments off. A 1024 × 704 CSS surface uses explicit pixel ratios. A one-pixel readback follows each draw in software Chromium 159. Six warmups precede forty trials per operation. Fonts fall back to the host. These measurements exclude GPU presentation and device pacing. The 480-card fixture compresses eight ID-prefixed copies and 360 edges into one 1400 × 960 layout, omitting bands and unions. Overlap is intentional. This is a density stress test with no claim of legibility or canonical relationships.

One uncached layout per trial took 41.5 and 21.9 ms for the live graph and 6,493.8 and 6,077.4 ms for the stress case in run order. Layout has no DPR input. Profile the pairwise fitting pass and corridor router separately before assigning blame. For independent components, test routing within disjoint reserved panels, rejecting the partition when an edge or union crosses it. Split a cached raster into 256 CSS pixel tiles only once per resolution. This took 6.0–12.9 ms and full reassembly matched every source byte. Direct region rendering and tile-edge antialiasing still need tests.

## Integration contract

* Preserve the [geometry cache](../../atlas/cartography.js) bounds of four worlds and six dynamic entries per chart per world. Extend the normalized structural key with content revision, layout bounds and font metrics epoch. Replace the projected graph, labels, keyboard order and hit index atomically on a mode, lens, era or focus change affecting geometry. Reuse across pan and playhead movement. A cone for one person cannot answer a different focus.
* Preserve [computePlateKey](../../atlas/reader/compositor.js) semantics including relief tier, book selection, style and display masks. Distinguish backing resolution and effective DPR in tile keys. A monitor change discards incompatible pixels. Retain world geometry when metrics are unchanged. Keep the [playhead branch](../../atlas/reader/dynamic-ui.js) independent. Clear the union of old and new ink bounds including stroke and shadow. See [MDN on layered canvases](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas).
* The live count ceiling allows two 4864-wide RGBA plates taking 129,771,520 bytes before front buffers. Three 3840-wide plates take 121,328,640. Proposed policy adds a shared 64 MiB least-recently-used raster ceiling. Charge actual allocation including the proposed two-device-pixel gutter on every tile side, using a wider gutter for larger effects. Clip output to tile interiors. Retain visible tiles first and reduce resolution when they alone exceed budget. Budget front buffers separately under existing area caps. Avoid retaining both full raster and cut tiles.
* Test [worker painting](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) with one pending replacement per view. Send immutable geometry and an epoch, transfer completed bitmaps, reject stale epochs even after returning to an earlier lens and [close stale or evicted bitmaps](https://developer.mozilla.org/en-US/docs/Web/API/ImageBitmap/close). Until font parity, worker support and cancellation are proven, use cached main-thread paint. A worker alone cannot remove a six-second cold layout delay.
* On real 2× and 3× hardware record 600 animation intervals while panning and scrubbing. Report dropped frames, input lag, peak retained bytes and tile seams. Require zero structural preparations during cursor-only changes, identical target IDs before and after cache eviction and p95 main-thread interaction work below 8 ms as a proposed margin. A passing copy microbenchmark cannot establish sustained 60 fps.

## Replay

From the repository root run the following with Python 3. Substitute `benchmark` for `selfCheck` to repeat measurements with Node and Chromium on PATH. The benchmark creates its temporary profile under `.scratch/canvas16`. No generated site is required.

```sh
python3 -c 'import json; exec(json.load(open("research/architecture/canvas-layers.json"))["selfCheck"])'
```
