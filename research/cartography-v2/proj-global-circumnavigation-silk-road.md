# Across the date line and the Silk Roads

Join projected ports across the date line without drawing a chord over Europe. Use separate scales for the Silk Roads, Indian Ocean and Atlantic.

[Projection pack](proj-global-circumnavigation-silk-road.json) · 49 control placements · maximum coordinate residual **0.006873 units** · largest thumbnail fixture **5,813 bytes**.

## Choose one frame per sheet

| Frame | Centre °E, °N | k | Bar | Width | Marks | Max error | Tolerance / vertices | SVG bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| world | 0, 0 | 3.5 | 3000 KM | 94.323104833 | 14 | 0.006873 | 12 / 203 | 5,813 |
| silk-road | 66, 35 | 10.5 | 1000 KM | 115.020380414 | 11 | 0.005656 | 12 / 205 | 5,684 |
| indian-ocean | 49, 4 | 9.5 | 1000 KM | 85.546950093 | 15 | 0.005955 | 10 / 194 | 5,684 |
| atlantic | -31, 20 | 10 | 1000 KM | 95.55927788 | 9 | 0.006478 | 12 / 196 | 5,407 |

**world** · [Eighty Days](../../research/expansion-v3/eighty-days.md) · [Gulliver](../../research/expansion-v3/gulliver.md)

Split at ±180°. Join the two pieces by itinerary ID. A clock adjustment belongs to the narrative timeline. Keep imaginary islands outside this transform. [Check London](https://www.geonames.org/2643743/) at `[699.56, 299.72]`.

**silk-road** · [Marco Polo](../../research/expansion-v5/marco-polo.md)

Use Fujian Quanzhou for the port reference. Preserve the inland Guangxi namesake as a negative control. Separate places described from arrivals. [Check Venice](https://www.geonames.org/3164603/) at `[136.49, 335.99]`.

**indian-ocean** · [Ibn Battuta](../../research/expansion-v5/ibn-battuta.md) · [Lusiads](../../research/expansion-v4/lusiads.md)

Distinguish the Cape region from the modern city. Separate the voyage from reported history and world descriptions. Carry the disputed Bulgar trip only on an uncertainty layer. [Check Lisbon](https://www.geonames.org/2267057/) at `[147.58, 118.44]`.

**atlantic** · [Robinson Crusoe](../../research/expansion-v4/robinson-crusoe.md) · [Gulliver](../../research/expansion-v3/gulliver.md)

Use Trinidad for regional orientation. Keep the island and the four fictive destinations unpinned. Send the Japanese port to the world sheet. [Check York](https://www.geonames.org/2633352/) at `[999.17, 40.8]`.

## A placement to keep open

**Disputed** · [Quanzhou · g1797353](https://www.geonames.org/1797353/) at `[1252.15, 602.5]` and [Quanzhou · g1797352](https://www.geonames.org/1797352/) at `[1173.21, 590.62]` are 79.83 drawing units apart on `silk-road`. Both records use Quanzhou. Only the eastern point fits the coastal reference.

## Transfer to 1400 × 960

[GeoNames](https://www.geonames.org/export/) supplies the **secondary** modern controls ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Read tab fields 6 and 5 in that order. Use IDs and feature codes to distinguish like names. The JSON links each record and identifies its extract. Follow the linked starters for **primary** textual witnesses. Treat frame choices and associations between text and place as **inferred**.

Read `lonLat` in WGS84 decimal degrees east and north. The drawing origin is upper left. Use [spherical equirectangular](https://proj.org/en/stable/operations/projections/eqc.html) for `world` with M(p) = p at the equator. Keep the world rectangle x = 70…1330 and y = 165…795 inside the sheet. At 60°N the same drawn width covers about half its equatorial distance along the parallel. Use [spherical Mercator](https://proj.org/en/stable/operations/projections/webmerc.html) for the regional views with M(p) = degrees(asinh(tan(radians(p)))). Each k is in drawing units per longitude degree.

```text
x = 700 + k × (lon − lon0)
y = 480 − k × (M(lat) − M(lat0))
```

Round once at output to 0.01 drawing units. A transferred control must pass hypot(Δx, Δy) < 4 against the unrounded projection. The fixture enforces the tighter two-axis rounding bound and independently inverts both axes. This measures numerical transfer only. Historical survey error, building identification and period shorelines remain unmeasured.

For an eastbound segment from Yokohama to San Francisco unwrap the second longitude to 237.58058°. Interpolate a seam point at 180° in projected space, end one path at x = 1330 and restart at x = 70 on the same y. Reverse this rule westbound. Subdivide the actual supplied route before splitting. The straight chord in this test gives no sailing distance or landfall. Preserve the calendar in its own field.

Use the width in `scale` only on its reference parallel `barAtLatitude`. With [WGS84](https://earth-info.nga.mil/?action=wgs84&dir=wgs84) a = 6378137 m, f = 1/298.257223563 and p = radians(lat0), the exact parallel radius is a cos(p) / √(1 − f(2 − f) sin²(p)). Width equals k × degrees(distance in metres / radius), stored at nine decimal places. The two `barLonLat` endpoints test this independently. Name the parallel in the legend, especially for wide extents. Recalculate when changing k or latitude. Keep a schematic panel unscaled.

The [validator](../../engine/geography.js) accepts `scale` as supplied with width in 10…400. Copy only that object and projected marks into the relevant sheet fields. The [ornament](../../atlas/render/ornament.js) suppresses the metric bar on all-estimated sheets.

## Thumbnail replay

The byte fixture clips [Natural Earth 1∶50 million land](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) exteriors to each frame. It omits holes, full-frame fills and fragments below 180 square drawing units, keeps up to 18 large rings and uses Douglas–Peucker simplification in drawing units to reach ≤228 vertices. Zero vertices means a settlements-only test. The resulting rings are disposable preview inputs. Check islands, passages and river mouths again on detailed maps.

[renderThumbSVG](../../tools/build.js) measured the full SVG with these rings, default styles and control pins. Additional roads, terrain or a changed preview can raise the cost. Require `Buffer.byteLength(renderThumbSVG(world), 'utf8') < 10000` on the final compiled world and simplify the preview again if needed.

Run from the repository root with Python 3 and Node. The offline check reprojects marks, measures bars, renders all preview fixtures and rejects 12 mutations. For source replay put the decompressed files named by `sources` and `ne_50m_land.geojson` in `MYTHOGRAPH_CARTO_DIR`. The stored hashes identify the exact bytes. Daily gazetteer downloads can change.

```sh
python3 -c 'import json; exec(json.load(open("research/cartography-v2/proj-global-circumnavigation-silk-road.json"))["selfCheck"])'
```
