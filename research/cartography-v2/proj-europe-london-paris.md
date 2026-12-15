# London, Paris and the road to the Alps

Use separate city, county and continental frames. Paris keeps the two Luxembourg references apart. Haworth anchors the region without fixing a fictional house.

[Projection pack](proj-europe-london-paris.json) · 73 control placements · maximum coordinate residual **0.006605 units** · largest thumbnail fixture **5,672 bytes**.

## Choose one frame per sheet

| Frame | Centre °E, °N | k | Bar | Width | Marks | Max error | Tolerance / vertices | SVG bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| europe | 3, 52 | 30 | 250 KM | 109.205251231 | 8 | 0.006494 | 12 / 210 | 5,672 |
| london | -0.126, 51.511 | 5800 | 1 KM | 83.54483758 | 14 | 0.006107 | 2 / 0 | 1,694 |
| paris | 2.35, 48.86 | 4300 | 2 KM | 117.203489151 | 9 | 0.005254 | 2 / 0 | 1,514 |
| france | 2.5, 46.65 | 53 | 150 KM | 103.852020818 | 13 | 0.006605 | 6 / 205 | 4,799 |
| england | -1.5, 52.7 | 82 | 100 KM | 121.298806699 | 10 | 0.005435 | 8 / 219 | 5,648 |
| yorkshire | -1.8, 53.85 | 400 | 20 KM | 121.559688925 | 9 | 0.005841 | 2 / 57 | 2,806 |
| kent | 0.55, 51.35 | 780 | 10 KM | 111.959212993 | 10 | 0.005153 | 2 / 27 | 2,552 |

**europe** · [Frankenstein](../../research/expansion/frankenstein.md)

Leave Walton’s Arctic letters outside the fit. Kirkwall is an island reference only. [Check Geneva](https://www.geonames.org/2660646/) at `[794.37, 746.07]`.

**london** · [Sherlock Holmes](../../research/expansion-v3/sherlock-holmes.md)

Baker Street is a district anchor. Require a dated street plan for Victorian or Edwardian premises and station entrances. [Check Baker Street](https://www.geonames.org/6691486/) at `[515.68, 366.1]`.

**paris** · [Les Miserables](../../research/expansion-v3/les-miserables.md)

Keep 1830s street geometry, sewer depth and later boulevards in separate layers. GeoNames gives two Jardin du Luxembourg references. [Check Jardin du Luxembourg](https://www.geonames.org/6452692/) at `[644.79, 565.41]`.

**france** · [Les Miserables](../../research/expansion-v3/les-miserables.md)

Choose Montreuil in Pas-de-Calais by ID. The eastern Paris suburb is a deliberate homonym test. Waterloo is a town anchor. [Check Paris](https://www.geonames.org/2988507/) at `[691.99, 306.27]`.

**england** · [Middlemarch](../../research/expansion-v4/middlemarch.md) · [Jane Eyre](../../research/expansion-v4/jane-eyre.md) · [Wuthering Heights](../../research/expansion-v3/wuthering-heights.md)

Use Coventry as a regional reference. Keep Middlemarch, Thornfield and both moorland houses schematic. [Check London](https://www.geonames.org/2643743/) at `[812.69, 639.08]`.

**yorkshire** · [Wuthering Heights](../../research/expansion-v3/wuthering-heights.md) · [Jane Eyre](../../research/expansion-v4/jane-eyre.md)

Switch to a separate ordinal track for the walk between the houses. Modern towns constrain the regional inset alone. [Check Haworth](https://www.geonames.org/2647278/) at `[640.69, 494.2]`.

**kent** · [Canterbury Tales](../../research/expansion-v3/canterbury-tales.md)

Distinguish the prospective arrival at Sittingbourne from Rochester nearby. Dover gives coastal context beyond Canterbury. [Check London](https://www.geonames.org/2643743/) at `[172.92, 281.67]`.

## A placement to keep open

**Disputed** · [Jardin du Luxembourg · g6452692](https://www.geonames.org/6452692/) at `[644.79, 565.41]` and [Jardin du Luxembourg · g2996999](https://www.geonames.org/2996999/) at `[628.32, 565.41]` are 16.47 drawing units apart on `paris`. The park and garden records differ within the same landmark. Do not average them into a meeting point.

## Transfer to 1400 × 960

[GeoNames](https://www.geonames.org/export/) supplies the **secondary** modern controls ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Read tab fields 6 and 5 in that order. Use IDs and feature codes to distinguish like names. The JSON links each record and identifies its extract. Follow the linked starters for **primary** textual witnesses. Treat frame choices and associations between text and place as **inferred**.

Read `lonLat` in WGS84 decimal degrees east and north. The drawing origin is upper left. Use [spherical Mercator](https://proj.org/en/stable/operations/projections/webmerc.html) with M(p) = degrees(asinh(tan(radians(p)))). Reject points outside the supplied frame before drawing. Never project the poles. Each k is in drawing units per longitude degree.

```text
x = 700 + k × (lon − lon0)
y = 480 − k × (M(lat) − M(lat0))
```

Round once at output to 0.01 drawing units. A transferred control must pass hypot(Δx, Δy) < 4 against the unrounded projection. The fixture enforces the tighter two-axis rounding bound and independently inverts both axes. This measures numerical transfer only. Historical survey error, building identification and period shorelines remain unmeasured.

Use the width in `scale` only on its reference parallel `barAtLatitude`. With [WGS84](https://earth-info.nga.mil/?action=wgs84&dir=wgs84) a = 6378137 m, f = 1/298.257223563 and p = radians(lat0), the exact parallel radius is a cos(p) / √(1 − f(2 − f) sin²(p)). Width equals k × degrees(distance in metres / radius), stored at nine decimal places. The two `barLonLat` endpoints test this independently. Name the parallel in the legend, especially for wide extents. Recalculate when changing k or latitude. Keep a schematic panel unscaled.

The [validator](../../engine/geography.js) accepts `scale` as supplied with width in 10…400. Copy only that object and projected marks into the relevant sheet fields. The [ornament](../../atlas/render/ornament.js) suppresses the metric bar on all-estimated sheets.

## Thumbnail replay

The byte fixture clips [Natural Earth 1∶50 million land](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) exteriors to each frame. It omits holes, full-frame fills and fragments below 180 square drawing units, keeps up to 18 large rings and uses Douglas–Peucker simplification in drawing units to reach ≤228 vertices. Zero vertices means a settlements-only test. The resulting rings are disposable preview inputs. Check islands, passages and river mouths again on detailed maps.

[renderThumbSVG](../../tools/build.js) measured the full SVG with these rings, default styles and control pins. Additional roads, terrain or a changed preview can raise the cost. Require `Buffer.byteLength(renderThumbSVG(world), 'utf8') < 10000` on the final compiled world and simplify the preview again if needed.

Run from the repository root with Python 3 and Node. The offline check reprojects marks, measures bars, renders all preview fixtures and rejects 12 mutations. For source replay put the decompressed files named by `sources` and `ne_50m_land.geojson` in `MYTHOGRAPH_CARTO_DIR`. The stored hashes identify the exact bytes. Daily gazetteer downloads can change.

```sh
python3 -c 'import json; exec(json.load(open("research/cartography-v2/proj-europe-london-paris.json"))["selfCheck"])'
```
