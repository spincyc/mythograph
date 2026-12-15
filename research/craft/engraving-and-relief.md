# Reading a slope, a sounding, a star and a cut

A hatch in the Dublin sheet already makes a claim before a route is drawn. In the [raw blocks](../../data/ulysses/land.json), civic entries 16–57 explicitly supply `none`. The [validator](../../engine/geography.js#L2267-L2292) omits that value from its normalized record. The [SVG path](../../atlas/render/terrain.js#L914-L927) then assigns a survey crosshatch to civic buildings and cemeteries alike. A key identifying all crossed areas as one category would mislead the reader.

Across 16 sheets with 792 blocks, 196 explicit choices of `none` enter this branch on nine surveys. The [inventory](engraving-and-relief.json) gives the zero-based indices. It follows the code before zoom and viewport culling. It measures neither visibility nor authorial intent. An engineering option is to keep today’s fallback as a named automatic mode and add a distinct explicit off mode. That change would need a migration decision for the 196 affected records.

## Land and light

[Imhof’s contents](https://books.google.com/books/about/Cartographic_Relief_Presentation.html?id=WIYDDgAAQBAJ) put spot heights and soundings in chapter 6, contours in 8, relief lighting in 9, hachures in 10 and area colour in 13. The combinations in chapter 14, especially pp. 334–345, make a useful proof sequence. Inspect the relief alone, then the elevation classes, then both with the names and routes. The contents establish the topics. The numerical recipes here are proposed tests.

Use the [swisstopo comparison, PDF p. 11](https://www.swisstopo.admin.ch/dam/en/sd-web/LQOiovlrcX-c/Broschuere_Kartenlesen_Internet_2025_E.pdf#page=11) to judge separability. Its upper-left lighting means a hillside rising to the southeast faces the light on a north-up page. In the proposed test let p be the eastward rise per unit run and q the southward rise. The surface normal is proportional to (−p, −q, 1). With a northwest light at 45° altitude, subtracting the flat response gives

```text
gain = (0.5 p + 0.5 q + √0.5) / √(1 + p² + q²) − √0.5
```

Build a low-frequency pass for connected mountain masses and a second for local texture. Mix the two signed gains 3 to 1. Colour by height before shading. Keep water, snow and bare rock as separate source classes. Suppress snow in the absence of evidence. On a saddle, verify which valleys drain away by drawing the river over the unshaded contours. A paper wash can make a valley legible but cannot move its outlet.

The [existing relief input](../../engine/relief.js#L59-L95) derives a field from map geometry. [The painter](../../tools/relief.py#L705-L785) already has separate survey and climatic responses. Its eleven stops from 0 to 12.2 are internal values. The [Bible renderer](../../tools/bible-relief.py#L55-L90) instead checks a registered grid and accounts for latitude. Its [modern relief limits](../../docs/bible-relief.md) still preclude an ancient waterline or route inference. Neither surface yields a defensible height by inverting its final colour.

## An engraved town needs two kinds of line

In [Cassini’s Carte de France](https://www.loc.gov/resource/g5830m.ghl00001/?sp=2) the collection notes identify hachures as a relief device. The [Ordnance Survey account, PDF pp. 57 and 59](https://www.ordnancesurvey.co.uk/documents/resources/map-makers-britain-history.pdf#page=57), separates the detailed Windsor plan from a discussion of relief obscuring detail at another scale. Do the same in the atlas. Follow the downhill vector for slopes. Clip a fixed hatch to building interiors. Give the civic boundary a second rule and a C badge. Supply a named cemetery key. Restore white space around access points and labels. A street may narrow in print, but the mark for a public building should never close the street.

| Survey | Explicit none entering fallback | Total blocks |
|---|---:|---:|
| [bas-lag-new-crobuzon](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bas-lag-new-crobuzon/land.json) | 16 | 70 |
| [dark-winden](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dark-winden/land.json) | 2 | 7 |
| [empire-of-salt-darien](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/empire-of-salt-darien/land.json) | 19 | 53 |
| [foundation-trantor](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/foundation-trantor/land.json) | 30 | 130 |
| [green-bone-janloon](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/green-bone-janloon/land.json) | 16 | 68 |
| [inherent-vice](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/inherent-vice/land.json) | 14 | 65 |
| [suttree](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/suttree/land.json) | 14 | 68 |
| [ulysses](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/ulysses/land.json) | 42 | 58 |
| [zafon](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/zafon/land.json) | 43 | 80 |

## Sea and bearing

The [Admiralty’s chart 2347](https://www.loc.gov/item/2015588080/) combines coast uncertainty with soundings and depth curves. Put an uncertainty note in the legend even on a richly engraved sheet. Treat the Canadian [Chart 1 depth symbols, I30–31](https://www.charts.gc.ca/publications/chart1-carte1/sections/i-depths/depth-eng.html) as a modern comparison. A sounding needs its witness, units and reference surface. Preserve a missing datum explicitly and withhold interpolated contours. Do not read a modern symbol convention back into an 1855 sounding.

The radiating guides of a [portolan](https://guides.loc.gov/nautical-charts/portolan-charts) belong to a different convention. A straight constant-heading route has a particular mathematical basis on [Mercator](https://proj.org/en/stable/operations/projections/merc.html). On a different projection resample the intended course. On a purely literary sheet, place the rose in the margin and keep route legs indexed as reported or inferred. A reported meeting at sea may provide a narrative locator without a surveyed fix. Mark such charts unsuitable for navigation.

## A pole, a field and a generated sky

The [Smithsonian description of plate 27](https://americanhistory.si.edu/collections/object/nmah_1452002) identifies the polar stereographic construction of Sharp’s southern hemisphere for Flamsteed. Its equatorial rim provides the radius of the first test below. The later [Lisbon Gemini plate](https://www.lindahall.org/experience/digital-exhibitions/out-of-this-world/27-the-flamsteed-industry-1729-1805/35-flamsteed-john-atlas-celeste-1804/) is valuable for its border and magnitude legend. Keep the editions distinct.

[Bode’s Virgo, plate 14](https://www.lindahall.org/experience/digital-exhibitions/out-of-this-world/36-bode-s-uranographia-and-its-aftermath-1801-1851/), puts a figure and nebular detail into a shared field. [Kanas §6.5, p. 183](https://link.springer.com/book/10.1007/978-0-387-71669-5) describes the conic arrangement. A modern equidistant conic demonstration preserves the distinction between straight hour circles and curved declination lines. It makes no claim to the exact original parameters. Compare the [USGS projection table](https://pubs.usgs.gov/pp/1395/plate-1.pdf) when choosing a new frame.

* In a southern polar inset, set the pole at the centre and use R tan((π/2 + δ)/2) for radial distance. At radius 100 the equator is 100 units away. Declination −45° gives approximately 41.4214. Identify the direction of increasing right ascension on the rim.
* In the northern detail choose a standard declination of 30°. On the central meridian, moving from 30° to 45° at R = 100 should move a point 26.1799 units upward. The companion specifies both formulas, orientation and seam handling.
* For the existing ten star sheets every sheet sets `allEstimated`. Preserve topology there. The [1,600 procedural scatter marks](../../atlas/render/sky.js#L15-L24) stay outside the searchable catalogue. A background dot has no magnitude, source or position in a literary journey.

## Where the knife passes

The [Met entry for Giovanni Battista Piranesi’s Hadrian section](https://www.metmuseum.org/art/collection/search/404881) establishes a vertical cut through the buttresses. Its online catalogue supplies no illustration for this object. A separate [Pompeii etching by Francesco Piranesi](https://www.metmuseum.org/art/collection/search/408021) connects sections to a preceding plan. Borrow that cross-reference. [Viollet-le-Duc’s discussion of fig. 2 and note 3](https://fr.wikisource.org/wiki/Page%3AViollet-le-Duc_-_Dictionnaire_raisonn%C3%A9_de_l%E2%80%99architecture_fran%C3%A7aise_du_XIe_au_XVIe_si%C3%A8cle%2C_1854-1868%2C_tome_2.djvu/291) adds an editorial problem. New observations during repairs changed the reconstruction of a cathedral section. Preserve a revision layer and a return to the evidence.

A printed line 0.55 mm wide can identify cut material. Put essential geometry beyond the cut at 0.35 mm on pale paper and at least 0.45 mm when reversed out. Leave voids unhatched. Draw reconstructed portions with an interrupted outline and a witness code. In [Piranesi](../../data/piranesi/geography.json) a tier change can be categorical. In [Rifters](../../data/rifters-abyss/geography.json) the habitat is enlarged. A common continuous ruler would conceal that change of scale.

## Proposed use of installed styles

Use the labels actually assigned to each renderer. The three families are [Parchment](../../engine/styles/10-parchment.json), [Relief](../../engine/styles/20-relief.json) and [Ink](../../engine/styles/30-ink.json). Dark sections are labelled Blueprint, while dark analytical plates are Obsidian. A surface name on its own is insufficient to choose a printer profile.

| Renderer | Style | Paper | Application |
|---|---|---|---|
| land | Parchment | `#f7e9c4` | Let coast and named contours carry the structure. Reserve rays and wash for empty water. |
| stars | Starlight | `#0b1926` | Keep only catalogued marks in the magnitude legend. Dim arms beneath labels. |
| elevation | Folio | `#f6ead0` | In the cut use warm paper against a dark perimeter. Mark inferred sections with a keyed outline. |
| diagram | Folio | `#f6efe0` | Put ornament beyond the panel frame. Keep fill behind the active item flat. |
| land | Relief | `#f7f6ee` | Respect the raster base and the survey cap. Keep a visible neutral stripe at missing data. |
| stars | Survey | `#f6f8f6` | Use a frame legend if genuine coordinates exist. Suppress randomly generated stars in an observational export. |
| elevation | Blueprint | `#0f2942` | On dark Blueprint use a pale cut edge with a 0.45 mm minimum stroke. Enclose level names in solid backing. |
| diagram | Obsidian | `#0d161f` | On Obsidian keep subdued grid and bright selected edge apart with a dark casing. |
| land | Ink | `#fff` | Replace tint with labelled contours where available. Give fictional hills an ordinal key. |
| stars | Ink | `#fff` | Keep black rings, dots and text independent of the decorative starfield. |
| elevation | Ink | `#fff` | Use black perimeter and open diagonals. Leave circulation and voids white. |
| diagram | Ink | `#ffffff` | Retain the shape, dash and direct badge. Strip texture before reducing stroke weights. |

Derive SVG and Canvas2D paths from the same clipped geometry. Use a shared pattern phase at the master origin to avoid seams in the [tiled print](print-editions.md). Keep decorative ink outside picking and behind [opaque labels](accessible-palettes.md). A useful acceptance test disables terrain, texture, scatter and decoration in sequence. Every selected occurrence should retain its anchor, citation and independent mark.
