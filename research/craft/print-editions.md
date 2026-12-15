# From a settled view to a measured wall folio

A small label that fits on screen can fail in print. Place the [1400 × 960 scene](../../atlas/render/base.js#L2) in the A2 plot below. Twelve scene units become about **11.55 pt**. Increase the nominal size to at least 12.467 scene units, then check the translated glyphs and the final physical proof. Cropping the title or shrinking the whole image to silence an overflow loses the scale guarantee.

The [companion](print-editions.json) includes trim and press boxes, six complete tile manifests, the actual settings of five atlas examples and suggested captions. All composition dimensions are design decisions. A printer’s imageable area, bleed, colour profile and trim tolerances take precedence over these defaults.

## One master, three compositions

Read all dimensions in landscape millimetres. The last sheet uses a 36-inch horizontal edge. [ISO 216](https://www.iso.org/standard/36631.html) defines the trimmed-size system. The [A-series table](https://www.adobe.com/uk/creativecloud/design/discover/a2-format.html) gives nominal dimensions. Keep those integers instead of forcing an irrational ratio. The [absolute unit definitions](https://www.w3.org/TR/css-values/#absolute-lengths) fix the 25.4 mm inch and 72 pt inch.

| Sheet | Trim width × height | Exact ratio | Margin | Gutter | Header / foot | Legend width | Plot width × height |
|---|---:|---:|---:|---:|---:|---:|---:|
| A2 | 594 × 420 | 99/70 | 16 | 6 | 26 / 24 | 80 | 476 × 326 |
| A1 | 841 × 594 | 841/594 | 22 | 8 | 34 / 30 | 112 | 677 × 470 |
| 24 × 36 in | 914.4 × 609.6 | 3/2 | 23 | 9 | 36 / 32 | 128 | 731.4 × 477.6 |

Deduct both margins, then the header, footer and two gutters from the height. Deduct the legend and one gutter from the inner width. Set **s** to the lesser of plot width divided by 1400 and plot height divided by 960. Center the result in the plot. The [shared diagram scene](../../atlas/render/diagram-00-scene.js#L20-L23) takes its size from this world. On any enlarged or tightly clipped projection first measure the complete scene, including strokes, callouts and label bounds. Substitute those extents and recalculate. The shared scale is a layout transform and says nothing about a mile or a year.

| Sheet | Millimetres per scene unit | Title size / leading | Subtitle and legend heading | Labels and legend | Colophon |
|---|---:|---:|---:|---:|---:|
| A2 | 163/480 | 32/37 pt | 18/23 pt | 12/16 pt | 12/16 pt |
| A1 | 677/1400 | 42/47 pt | 22/27 pt | 14/18 pt | 12/16 pt |
| 24 × 36 in | 199/400 | 46/51 pt | 24/29 pt | 14/18 pt | 12/16 pt |

Use a display serif for the title, a clear sans for the key, upright tabular figures for paired axes and full diacritics throughout. The 12 pt floor and larger alternative follow [clear print guidance](https://www.communications.gov.uk/publication/accessibility-standards/). They target a sheet that can be approached closely. Proof the actual lettering at the installation distance. For a stand-off display enlarge the lettering and split a dense folio over multiple sheets. Preserve a close-reading edition.

The legend proceeds from the question to the unit, visible shapes, directed lines, confidence, then omissions. The [palette key](accessible-palettes.md) assigns stable badges. Keep two cycles of each stroke in the sample. Place the code and full relation on adjacent lines if necessary. Budget a line for every wrap and reserve 20 mm for heading and inset. Move excess explanations to a keyed facing leaf. Repeat the sign for a time break beside the break itself. Mark every proposed site in type or by a second shape.

## Freeze the dynamic reading

1. Stop playback at a committed position and wait for the settled layout. Capture the exact data revision, source edition, view bounds, panel filters, witness choices, fonts and spoiler state. Record which selected object persists through reprojection. A preset identifier alone loses subsequent edits.
2. Resolve the full visible group in the vector master. Reproject labels, casing and leader widths for physical size. Reject intersections of expanded label bounds with essential marks, inset text by 1.5 mm, and move a label to a numbered leader before reducing its type. For a proof start with 0.35 mm essential strokes, 0.45 mm reversals, 0.5 mm gaps and 0.6 mm halos. Use 3 mm markers or larger.
3. Add a colophon in two or three lines. Print the sheet ID, revision, edition and locators first. Give the lens, selected time or person, omissions and uncertainty next. Finish with imprint, trim, panel identity and the key to a separately stored manifest. Put the complete citations on a facing leaf when necessary.
4. Resolve every caption from the recorded state. In [Ulysses](../../data/ulysses-matrix/geography.json), the opening and homecoming are selected while the middle is filtered. In [Finwë’s cone](../../data/middle-earth-genealogy/geography.json) three levels are shown. [Dark](../../data/dark-timeline/geography.json) uses a segmented time axis. In [Moby-Dick](../../data/moby-dick/geography.json) qualify the nautical scale by latitude. In [Piranesi](../../data/piranesi/geography.json) the tiers are schematic. A change of projection invalidates an inherited scale caption.
5. Keep source, settled state, evidence, font versions and vector master together. Hash each payload separately and store the digests outside those payloads. Preserve a searchable text companion in reading order. A raster detail at 300 ppi can supplement linework. Maintain the positions and live text in the master.

## Press and proof

Allow 3 mm beyond trim for edge colour. This is a [working bleed](https://helpx.adobe.com/indesign/desktop/print/page-set-up-and-printer-marks/print-bleed-and-slug-areas.html). A printer asking for one eighth of an inch needs **3.175 mm**. Update the boxes accordingly. In the marked press file allow 10 mm beyond each trim edge and start a 4 mm crop mark at 5 mm. This keeps the mark clear of the default bleed. Add [marks requested by the receiving printer](https://helpx.adobe.com/indesign/desktop/print/page-set-up-and-printer-marks/set-printer-marks.html). Suppress press furniture in the reader PDF.

Orient layout coordinates from the upper left of trim. PDF boxes in the JSON use the lower left of the media. For a point (x, y) on a sheet of height H use ((10 + x) × 72/25.4, (10 + H − y) × 72/25.4) in the marked file. Verify separate horizontal and vertical 100 mm proof bars within the proposed 0.5 mm allowance on the actual output. Recheck at full size after any RIP or driver change. A failed bar invalidates a printed distance claim.

An [output intent](https://helpx.adobe.com/acrobat/desktop/print-documents/manage-color-and-print-quality/output-intents-pdfs-acrobat-pro.html) documents the intended device condition. Colour conversion is a separate operation. Agree the production profile and PDF variant with the printer, proof dark fills and overprints, inspect fine marks under magnification and test a monochrome impression. Retain embedded fonts where permitted, substitute and reflow any restricted face, then verify that names remain searchable. The [Library of Congress format preferences](https://loc.gov/preservation/resources/rfs/format-pref-summary.html) support retaining complete source data as well as high-quality digital documents.

## A wall from smaller sheets

Use a trim-only master. The six plans below assume landscape paper, at least 12 mm of protected border and 12 mm shared overlap on each internal seam. The border carries alignment ticks, neighbouring tile IDs and a small locator grid. Print prepared tiles at 100% with all further tiling off. For a driver-generated proof use [Acrobat’s poster controls](https://helpx.adobe.com/in/acrobat/desktop/print-documents/set-up-and-print-pdfs/large-documents.html) on the unsplit master, then verify the actual seams.

| Master | A3 grid | A3 source crop | US Letter grid | US Letter source crop |
|---|---:|---:|---:|---:|
| A2 | 2 × 2 | 303 × 216 | 3 × 3 | 206 × 148 |
| A1 | 3 × 3 | 288⅓ × 206 | 4 × 4 | 219.25 × 157.5 |
| 24 × 36 in | 3 × 3 | 312.8 × 211.2 | 4 × 4 | 237.6 × 161.4 |

For each axis with master span L, usable paper span U and overlap o, take n = ceil((L − o)/(U − o)). Each crop spans (L + (n − 1)o)/n. Advance by that span minus o. Distribute rounding from absolute master coordinates. For A2 on A3 the second column begins at x = 291 and the second row at y = 204. Cut halfway through each shared strip at x = 297 and y = 210. The companion gives both the overlapping crop and the retained area. Retained areas meet exactly. Use a shared backing for butt joins. Keep a single uncut source for conservation and reprints.

Before trimming, pair corresponding registration marks on adjacent sheets. Check a line crossing each seam and the orientation of an asymmetric badge. If an important label straddles a seam, move the annotation in the master or repeat a keyed callout locally. Keep the underlying event fixed. Change a border only by regenerating the whole plan.

## What the archive can claim

[ISO 9706:2025](https://www.iso.org/standard/88908.html) addresses unprinted stock. Record documented stock compliance separately from ink chemistry, profile, proof date and storage conditions. The [Library of Congress preservation FAQ](https://www.loc.gov/preservation/about/faqs/paper.html) discusses matching pigment inks and paper and protecting prints from light. Separate the exhibition impression from the stored master. A printer profile, a permanent sheet and a digital preservation format answer different questions. None alone dates the useful life of the object.
