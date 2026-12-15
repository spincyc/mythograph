# Shaded relief in the Bible atlas

The [land relief](../data/bible/relief.webp) shows the modern topography of the region. Shading exaggerates slopes so that the Jordan Valley and adjacent highlands remain visible at regional scale. The colours combine illumination and elevation. They cannot be used to read heights, infer ancient water levels or choose a route.

## Sources

The terrain comes from the NOAA National Centers for Environmental Information, [ETOPO 2022 15 Arc-Second Global Relief Model](https://doi.org/10.25921/fd45-gt74), accessed 14 December 2026. NOAA dedicates the data to the public domain worldwide under [CC0 1.0](https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.dem%3Aetopo_2022). The [dataset paper by MacFerrin and colleagues](https://doi.org/10.5194/essd-17-1835-2025) describes its inputs and validation. NOAA excludes use for navigation.

The [vector backdrop](../data/bible/terrain.json) provides a land mask derived from [public-domain Natural Earth data](https://www.naturalearthdata.com/about/terms-of-use/). The raster extends slightly beyond that mask at the coast. The reader clips it to land and draws water features separately.

## Registration and shading

The north-up WebP covers 12°W to 82°E and 8°N to 51°N. These coordinates describe the outer edges. The 7,520 × 3,440 grid has 80 pixels per degree on both axes. Before aligning it with the vector map, the reader flips the image vertically in its north-positive coordinate system.

[The renderer](../tools/bible-relief.py) averages each 3 × 3 block of elevation samples and assembles the tiles before calculating gradients. It corrects east–west distances for latitude, lights the surface from the northwest and combines shading at three scales. Ridges receive extra light and hollows less. The final image fades to the map’s paper colour at the edges.

## Optional rebuild

The atlas build uses the checked-in WebP. Regeneration needs Python 3.11 or newer, NumPy and Pillow with TIFF and WebP support. The first command fetches missing [surface elevation GeoTIFFs](https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/) into a local cache. The 28 source tiles total 815 MB.

```sh
python3 tools/bible-relief.py .scratch/etopo --download --output .scratch/relief.webp
cmp .scratch/relief.webp data/bible/relief.webp
```

Omit `--download` to work offline. Omit `--output` to replace the atlas image. Before rendering, the script checks a SHA-256 digest of the 28 binary SHA-256 tile hashes in filename order.

The reference run used Python 3.14.10, NumPy 2.5.5, Pillow 13.0.0, libtiff 4.7.2 and libwebp 1.6.0. Different encoder versions can change the output bytes. The reference WebP is 1,413,470 bytes with SHA-256 `4a90974a68df29251b7744856396bc05acc56c05f67a38a533b9b29bab8a55c4`.
