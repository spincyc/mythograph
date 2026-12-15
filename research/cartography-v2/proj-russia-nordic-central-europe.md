# Russia, Iceland, the Rhine and northern Italy

Distinguish the two Borodino settlements, keep Petersburg on a separate scale and move from Italy to a dedicated Lombardy frame for the Adda.

[Projection pack](proj-russia-nordic-central-europe.json) · 58 control placements · maximum coordinate residual **0.006555 units** · largest thumbnail fixture **5,450 bytes**.

## Choose one frame per sheet

| Frame | Centre °E, °N | k | Bar | Width | Marks | Max error | Tolerance / vertices | SVG bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| russia | 34, 57 | 62 | 100 KM | 102.020356391 | 9 | 0.005955 | 2 / 131 | 3,014 |
| petersburg | 30.311, 59.936 | 6000 | 1 KM | 107.319662408 | 9 | 0.004936 | 2 / 0 | 1,516 |
| iceland | -19, 64.9 | 102 | 50 KM | 107.704418848 | 10 | 0.005845 | 4 / 194 | 4,250 |
| rhine-danube | 12.85, 49.5 | 83 | 100 KM | 114.58302922 | 8 | 0.005222 | 2 / 18 | 2,272 |
| italy | 12.5, 41.8 | 54 | 200 KM | 129.948748806 | 10 | 0.006555 | 8 / 197 | 5,450 |
| lombardy | 9.45, 45.64 | 1100 | 8 KM | 112.872417479 | 7 | 0.005796 | 2 / 0 | 1,442 |
| florence | 11.25, 43.78 | 3500 | 2 KM | 86.954397275 | 5 | 0.006307 | 2 / 0 | 1,370 |

**russia** · [War And Peace](../../research/expansion-v2/war-and-peace.md) · [Anna Karenina](../../research/expansion-v4/anna-karenina.md)

Use the northern Borodino village near Mozhaysk as a locator. A point cannot represent the battlefield. Keep the local calendar alongside each movement. [Check Smolensk](https://www.geonames.org/491687/) at `[579.15, 725.71]`.

**petersburg** · [Crime And Punishment](../../research/expansion-v3/crime-and-punishment.md) · [Anna Karenina](../../research/expansion-v4/anna-karenina.md)

The canal point anchors a feature. Keep the abbreviated bridge and street names unresolved. Station controls carry modern names. [Check Vitebskiy Vokzal](https://www.geonames.org/473330/) at `[810.64, 681.52]`.

**iceland** · [Burnt Njal](../../research/expansion-v4/burnt-njal.md)

Use Þingvellir for the assembly site. Preserve the two Hill of Laws alternatives in the starter. Farm footprints need independent archaeology. [Check Reykjavík](https://www.geonames.org/3413829/) at `[404.67, 661.27]`.

**rhine-danube** · [Nibelungenlied](../../research/expansion-v4/nibelungenlied.md)

Show eastward travel from Worms. Keep the legendary court separate from the two Hungarian orientation points. [Check Xanten](https://www.geonames.org/2805385/) at `[169.05, 197.77]`.

**italy** · [Decameron](../../research/expansion-v3/decameron.md) · [Betrothed](../../research/expansion-v4/betrothed.md)

Return to Florence between narrated journeys. Story locations and the retreat of the company need separate keys. [Check Florence](https://www.geonames.org/3176959/) at `[632.3, 334.34]`.

**lombardy** · [Betrothed](../../research/expansion-v4/betrothed.md)

Lecco locates the shore broadly. Cassano and Canonica are separate possibilities in the Adda sequence. [Check Lecco](https://www.geonames.org/3174945/) at `[641.74, 139.68]`.

**florence** · [Decameron](../../research/expansion-v3/decameron.md)

Fiesole locates the nearby hills. Do not assign a particular villa or garden to the narrators. [Check Florence](https://www.geonames.org/3176959/) at `[686.91, 483.64]`.

## A placement to keep open

**Disputed** · [Borodino · g572278](https://www.geonames.org/572278/) at `[812.82, 644.55]` and [Borodino · g572279](https://www.geonames.org/572279/) at `[815.35, 647.83]` are 4.14 drawing units apart on `russia`. Two nearby Borodino records have different coordinates. Preserve both in search. Neither is a point witness to an engagement.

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
python3 -c 'import json; exec(json.load(open("research/cartography-v2/proj-russia-nordic-central-europe.json"))["selfCheck"])'
```
