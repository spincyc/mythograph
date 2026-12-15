# From the Aegean to Persia and Gaul

Separate the two Kerasous candidates and the Sicilian theatre from the mainland. Pleiades supplies representative points. The evidence for a mythic journey remains independent.

[Projection pack](proj-classical-aegean-near-east.json) · 67 control placements · maximum coordinate residual **0.005964 units** · largest thumbnail fixture **6,003 bytes**.

## Choose one frame per sheet

| Frame | Centre °E, °N | k | Bar | Width | Marks | Max error | Tolerance / vertices | SVG bytes |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| aegean | 24.5, 38.4 | 115 | 80 KM | 105.319505064 | 10 | 0.005195 | 10 / 225 | 6,003 |
| pontus | 32.5, 40.9 | 47 | 200 KM | 111.556523149 | 7 | 0.005056 | 8 / 191 | 5,124 |
| sicily | 17.9, 38.5 | 90 | 100 KM | 103.172241274 | 5 | 0.004826 | 8 / 198 | 5,370 |
| anabasis | 35, 37 | 49 | 200 KM | 110.097920978 | 22 | 0.005189 | 6 / 218 | 5,232 |
| persia | 41, 35 | 33 | 250 KM | 90.37315604 | 8 | 0.005537 | 6 / 227 | 5,029 |
| mesopotamia | 45.5, 33.5 | 113 | 80 KM | 97.285326449 | 5 | 0.004652 | 2 / 31 | 2,266 |
| gaul | 2.8, 47.2 | 48 | 200 KM | 126.696339825 | 10 | 0.005964 | 8 / 188 | 5,054 |

**aegean** · [Herodotus](../../research/expansion-v5/herodotus.md) · [Thucydides](../../research/expansion-v5/thucydides.md) · [Oresteia](../../research/expansion-v3/oresteia.md) · [Argonautica](../../research/expansion-v3/argonautica.md)

Use Argos, Delphi and Athens as stage regions. A beacon relay requires its own visibility model. [Check Athenae](https://pleiades.stoa.org/places/579885) at `[610.75, 542.67]`.

**pontus** · [Argonautica](../../research/expansion-v3/argonautica.md)

Phasis settlement and Colchis region anchor an extent. Do not force the return voyage onto a modern river system. [Check Iolkos](https://pleiades.stoa.org/places/540837) at `[252.04, 574.29]`.

**sicily** · [Thucydides](../../research/expansion-v5/thucydides.md)

Separate the expedition theatre and Syracuse harbour. A settlement centroid cannot locate a ship. [Check Syracusae/Syrakousai](https://pleiades.stoa.org/places/462503) at `[464.5, 642.85]`.

**anabasis** · [Anabasis](../../research/expansion-v4/anabasis.md)

Babylon and Nineveh constrain orientation. Leave Cunaxa, Thapsacus and Theches unresolved. Distinct Kerasous candidates must remain selectable. [Check Sardis/Hyde?](https://pleiades.stoa.org/places/550867) at `[358.97, 387.77]`.

**persia** · [Herodotus](../../research/expansion-v5/herodotus.md)

Use Sardis and Susa for a road comparison. The bar cannot convert reported days or stages into reconstructed highway length. [Check Sardis/Hyde?](https://pleiades.stoa.org/places/550867) at `[272.33, 336.3]`.

**mesopotamia** · [Gilgamesh](../../research/expansion-v3/gilgamesh.md)

Begin with Uruk. Keep the Cedar Forest, the Waters of Death and the flood recollection outside the geographic control set. [Check Uruk/Orchoe/Erech/Orikut](https://pleiades.stoa.org/places/912986) at `[715.71, 771.38]`.

**gaul** · [Gallic War](../../research/expansion-v5/gallic-war.md)

Use the port and settlement references as checks on orientation. Preserve campaign order independently of later Roman names and roads. [Check Genava](https://pleiades.stoa.org/places/177528) at `[860.5, 549.86]`.

## A placement to keep open

**Disputed** · [Kerasous · p857183](https://pleiades.stoa.org/places/857183) at `[911.63, 223.9]` and [Kerasous/Pharnakeia · p857185](https://pleiades.stoa.org/places/857185) at `[866.5, 232.92]` are 46.02 drawing units apart on `anabasis`. Both Pleiades candidates retain their own coordinates. A short residual cannot settle the identification.

## Transfer to 1400 × 960

[Pleiades representative points](https://pleiades.stoa.org/help/representative-points) are **secondary**. The JSON credits each record’s creators and links its canonical page ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)). This replay uses the [legacy places CSV](https://pleiades.stoa.org/downloads) to match the earlier starters. Read reprLong and reprLat, retaining the precision field. A centroid may fall outside a settlement. Follow the linked starters for **primary** textual witnesses. Treat frame choices and associations between text and place as **inferred**.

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
python3 -c 'import json; exec(json.load(open("research/cartography-v2/proj-classical-aegean-near-east.json"))["selfCheck"])'
```
