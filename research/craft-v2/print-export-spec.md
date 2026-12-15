# What survives the print button?

Select the House of Finwë, increase the depth to four and export. The preset asks for three levels. The live summary says ±4, yet the resolved direction is descendants. A caption derived from either string alone would give a reader the wrong family tree. Print **four levels of descendants, with forms** and keep both the starting preset and the edit in the [folio record](print-export-spec.json).

## Three return journeys

I opened each preset on a local build, captured the dynamic view, followed the reader’s serialized link in another tab and compared the resolved state. All three matched. I downloaded SVG through the reader, counted the XML elements and printed each SVG to an A3 browser proof. Each yielded one page with extractable text. The links below use the public base URL with the tested fragments.

| Resolved view | Initial preset and edit | Text / path elements | Question for the key |
|---|---|---:|---|
| [Dark](https://spincyc.github.io/mythograph/#dark-timeline?proj=causal-loop&fit=0) | bootstrap-paradox-dag | 152 / 157 | Which arcs feed back into a causal chain? |
| [Finwë](https://spincyc.github.io/mythograph/#middle-earth-genealogy?mode=cone&focus=finwe&dir=descendants&depth=4&forms=1) | house-finwe, depth 4 | 74 / 55 | Whose descendants remain in the cone? |
| [Ulysses](https://spincyc.github.io/mythograph/#ulysses-matrix?focus=ep01&filters=telemachiad%2Cnostos) | telemachiad-nostos-symmetry | 239 / 41 | Which opening episodes answer the return? |

All three downloads were 8,400 × 5,760 with a 1,400 × 960 viewBox. A separate call to the tiled renderer for Dark returned an uncapped PNG with matching header dimensions. These are observations of the current reader. The page composition and archive below are proposed. Searchability alone establishes neither font embedding nor vector fidelity.

## Interaction and capture

1. **Choose a frame.** Offer plate, current view, journey and region where available. Show a live trim, bleed and safe-area overlay with a toggle for facing notes. Preserve the [drawer-aware crop](../../atlas/reader/export.js#L12-L20). Resolve a [timeline region slice](../../atlas/journeys.js#L1366-L1404) once for every backend. The [current tiled branch](../../atlas/reader/export.js#L220-L240) can substitute the whole timeline. Block a mismatched preview.
2. **Freeze.** Pause playback at the committed stop, wait for fonts, assets and two matching layout frames, then deep-copy the required state fields listed in the JSON before asynchronous work. Preserve selected books separately from active filters, exact selected event or person ID, route stop prefix, display flags, style, playhead and reveal limits. Retain an explicitly empty selection. Revoke preview URLs on cancel. If state changes during preparation, offer to export the frozen revision or refresh it.
3. **Resolve.** Apply the [preset before edits](../../atlas/reader/dynamic-ui.js#L1902-L1945). Keep the original ID in provenance. Print the [resolved link](../../atlas/reader/state.js#L561-L655) without reapplying the preset, since a reset filter can disappear from the query. Timeline domain ends round to hundredths. The URL omits camera, display options and custom key. Keep full precision and those fields in state.json. Reopen against the pinned data digest, validate IDs, restore state and compare visible IDs, crop and dynamic key. If revisions differ, offer the archived plate with a clearly labelled current-reader link.
4. **Edit the key.** Seed it with visible semantic classes, offer reorder, rename and annotation, then regenerate samples from the same scene. The A square and B ring in the recipes are suggested editorial callout badges. Place matching badges on a representative visible mark or on the facing explanation. Never disguise a new badge as an existing symbol. Preserve direction, unit, uncertainty, exclusions and time breaks. Escape all text. Redact hidden content from metadata, accessible text and URLs. Recheck visibility after every edit.
5. **Compose.** Give title, plot, key and footer separate measured rectangles. Keep 12 pt type with 16 pt leading for body text, 1.5 mm interior padding and a minimum 0.35 mm essential stroke. Measure actual glyphs including accents. Wrap and paginate the key with repeated codes, then split the plot into linked details if required. The three footer lines give identity and revision, scope and omissions, and a readable permalink. Append trim, sheet sequence and state digest prefix in the title strip. Move any overflowing full URL to a numbered facing leaf, retaining a clickable short label. The leaf carries complete source locators and reading order.
6. **Proof and save.** Let the reader compare full size with fit, inspect seams and switch reader or marked press output. Show true pixel count, effective ppi and any downgraded relief. Require explicit acceptance of degraded assets. Offer a cancellable job with per-page progress and a final reopen check before publishing any download.

## Four landscape compositions

The [earlier print study](../craft/print-editions.md) supplies the larger page margins and the physical paper assembly plans. A3 adds 12 mm margins, 5 mm gutters, 20 mm title and footer and a 59 mm key. Use the [A-series dimensions](https://www.adobe.com/uk/creativecloud/design/discover/a2-format.html) and [absolute lengths](https://www.w3.org/TR/css-values-4/#absolute-lengths). Every rectangle and press corner is in the JSON.

| Trim in mm | Plot in mm | Scene units for 12 pt | Trim PNG | Horizontal ppi | Minimum pixels at 300 ppi |
|---|---|---:|---|---:|---|
| A3 · 420 × 297 | 332 × 223 | 18.225 | 8400 × 5940 | 508.00 | 4961 × 3508 |
| A2 · 594 × 420 | 476 × 326 | 12.467 | 8400 × 5939 | 359.19 | 7016 × 4961 |
| A1 · 841 × 594 | 677 × 470 | 8.755 | 8400 × 5933 | 253.70 | 9934 × 7016 |
| 36 × 24 in · 914.4 × 609.6 | 731.4 × 477.6 | 8.510 | 8400 × 5600 | 233.33 | 10800 × 7200 |

For a scene of width B and height C, set s to the smaller of plot width/B and plot height/C. Centre the scene and translate by the negative crop origin before scaling. Use 12 × 25.4 / (72s) as the body-size floor in scene units. Recalculate for a different crop. On A1 and the inch poster offer vector or a larger raster when 300 ppi is required.

## One composition, three encoders

**SVG.** Set physical width and height in mm. Use trim coordinates from top left, with a reader viewBox of 0 0 W H. For press extend the viewBox by 10 mm on each side and increase both physical dimensions by 20 mm. Prefix IDs per page and rewrite local references. Preserve paths and live text, title, description, reading order, metadata and the return anchor. Embed licensed fonts and approved raster textures. Block external dependencies, scripts and unresolved glyphs. Reopen offline and compare glyph bounds, clip paths, links and all expected labels.

**PDF.** Emit the same paths, fills, clips and text with embedded font subsets, Unicode mapping and a link annotation matching the printed URL. Flatten unsupported effects only within bounded image groups at the agreed resolution. Verify structure and extracted Unicode. For the reader align all [page boxes](https://helpx.adobe.com/acrobat/desktop/edit-documents/organize-pages/crop-pages.html) at trim and omit marks. For press map a trim point to (10 + x, 10 + H − y) multiplied by 72/25.4. MediaBox and CropBox include 10 mm all around. BleedBox extends 3 mm beyond TrimBox. Extend edge colour through bleed. At each corner draw two outward 0.18 mm black butt-capped strokes aligned with the trim edges from 5 to 9 mm beyond trim. Recompute all boxes and clearance for printer overrides. Reject a mark touching bleed or leaving media. Confirm both 100 mm proof bars within 0.5 mm at actual size. Agree ICC conversion, output intent and overprint with the press. Require separate validation before claiming PDF/X or PDF/A conformance.

**Tiled PNG.** The [present renderer](../../atlas/canvas/hit.js#L866-L914) applies device limits and draws stripes into a full output canvas. A 16 million pixel cap cannot retain the test plate. For bounded memory render the 60 proposed tile windows in global page coordinates. Use one transform and label pass, deterministic grain, 2,048 px cores and 32 px guard bands. Increase guards to cover measured filter reach or isolate the effect. Clip outside the page, retain only each half-open core and concatenate scanlines in increasing x and y. One 2,112² RGBA buffer takes 17,842,176 bytes. Spool completed cores if holding a row exceeds budget. Stream one PNG with ordered IDAT chunks, checksums, sRGB profile and [pHYs](https://www.w3.org/TR/png-3/#11pHYs) in pixels per metre before image data. Compare seams against strips rendered from the same master. Tag a reduced proof with its actual dimensions. Preserve the requested size through a tile bundle when a single file cannot be encoded.

## Reopen the package

Store the manifest outside its own digest set. Hash exact bytes of every other file, including state, fonts, licensing records, asset sources, projection data and source edition notes. Validate hashes before restore. Keep the editable SVG and reading-order text with both PDFs and the raster. Separate the stock, ink, profile and dated proof records from digital preservation claims.

The embedded Python self-check reconstructs all pages and tile windows, tests XML metadata round trips, checks live source slices and rejects fourteen mutations. Set MYTHOGRAPH_PRINT_SITE to a local built reader directory for the optional Chromium replay with Python Playwright, chromium and pdftotext. It opens only loopback resources. The browser proof places the existing SVG inside A3 margins. Full press composition, mobile output and physical proof remain untested.
