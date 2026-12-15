#!/usr/bin/env python3
"""Rebuild the Bible map's land relief from NOAA NCEI ETOPO 2022 (CC0).

Run python3 tools/bible-relief.py .scratch/etopo --download
See docs/bible-relief.md for the source, processing notes and versions.
"""

import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
import shutil
from urllib.request import urlopen

import numpy as np
from PIL import Image, ImageDraw


BIBLE = Path(__file__).resolve().parents[1] / "data/bible"
SOURCE = "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/"
DIGEST = "11cd6c83c3c6435823b74adec41916cfd992dc8f8995207dad3f2e35455653d8"
WEST, SOUTH, EAST, NORTH = -12, 8, 82, 51
PPD = 80
WIDTH, HEIGHT = (EAST - WEST) * PPD, (NORTH - SOUTH) * PPD


def tiles(cache, download):
    """Verify the entire source set before decoding or writing the output."""
    files = {}
    digest = hashlib.sha256()
    for north in range(15, 61, 15):
        for west in range(-15, 76, 15):
            code = f"N{north:02}{'W' if west < 0 else 'E'}{abs(west):03}"
            path = cache / f"ETOPO_2022_v1_15s_{code}_surface.tif"
            if download and not path.exists():
                print("Fetching", path.name, flush=True)
                path.parent.mkdir(parents=True, exist_ok=True)
                part = path.with_suffix(".part")
                with urlopen(SOURCE + path.name, timeout=120) as source, part.open("wb") as out:
                    shutil.copyfileobj(source, out)
                part.replace(path)
            if not path.is_file():
                raise SystemExit(f"Missing {path}. Supply the GeoTIFFs or use --download.")
            files[path] = (west, north)

    for path in sorted(files):
        with path.open("rb") as tile:
            digest.update(hashlib.file_digest(tile, "sha256").digest())
    if digest.hexdigest() != DIGEST:
        raise SystemExit("ETOPO tile hashes differ. Check for incomplete or changed downloads.")
    return files


def mosaic(files):
    # ETOPO is pixel-registered. Each 15-degree tile has 3600 cells on
    # each axis. Exact 3x3 means align with the requested frame edges.
    heights = Image.new("F", (WIDTH, HEIGHT))
    for path, (west, north) in files.items():
        with Image.open(path) as tile:
            if tile.size != (3600, 3600) or tile.tag_v2[33922][3:5] != (west, north):
                raise ValueError(f"Unexpected grid for {path}")
            coarse = tile.reduce(3)
            heights.paste(coarse, ((west - WEST) * PPD, (NORTH - north) * PPD))
    return heights


def illuminate(grid, factor, scale):
    """Model a northwest key light with fill from the open sky."""
    # Surface normals need metric distances along both axes. Image rows
    # increase southward. The sun is west of north at roughly 32 degrees.
    y, x = np.gradient(grid)
    spacing = 111_200 / PPD
    y *= factor / spacing
    x *= factor / (spacing * scale)
    return (0.53 + 0.66 * x + 0.53 * y) / np.sqrt(1 + x * x + y * y) - 0.53


def shade(heights):
    # Process overlapping strips for bounded memory. The smoothed scales
    # use a common grid so no tile or strip edge forms a false scarp.
    mid = heights.resize((WIDTH // 4, HEIGHT // 4), Image.Resampling.BILINEAR)
    broad = heights.resize((WIDTH // 16, HEIGHT // 16), Image.Resampling.BILINEAR)
    values = np.empty((HEIGHT, WIDTH), dtype=np.uint8)
    cols = np.arange(WIDTH, dtype=np.float32) + 0.5
    for start in range(0, HEIGHT, 320):
        end = min(start + 320, HEIGHT)
        a, b = max(0, start - 1), min(HEIGHT, end + 1)

        def sample(image, step):
            area = (0, a / step, WIDTH / step, b / step)
            strip = image.resize((WIDTH, b - a), Image.Resampling.BICUBIC, box=area)
            return np.asarray(strip)

        fine = np.asarray(heights.crop((0, a, WIDTH, b)))
        middle, wide = sample(mid, 4), sample(broad, 16)
        rows = np.arange(a, b, dtype=np.float32)[:, None] + 0.5
        lat = NORTH - rows / PPD
        scale = np.cos(np.deg2rad(lat))
        light = (
            0.48 * illuminate(fine, 7, scale)
            + 0.32 * illuminate(middle, 15, scale)
            + 0.20 * illuminate(wide, 24, scale)
        )
        # Ridges catch more sky than hollows. A light ochre wash helps
        # mountain ranges retain their shape at the widest zoom.
        light += 0.13 * np.tanh((fine - wide) / 310)
        light -= 0.15 * np.tanh(fine / 1400)
        # Fade to the land colour near the outer edge of the atlas.
        edge = np.minimum(np.minimum(cols, WIDTH - cols), np.minimum(rows, HEIGHT - rows))
        light *= np.clip((edge - 5) / (0.8 * PPD), 0, 1)
        values[start:end] = np.clip(150 + 130 * light[start - a : end - a], 0, 255).round()
    return Image.fromarray(values)


def parchment(values, terrain):
    # Only the SVG defines the visible coast. Keep a small bleed under
    # that clip and avoid spending compressed bytes on the ocean floor.
    mask = Image.new("L", values.size)
    coast = ImageDraw.Draw(mask)
    for line in terrain["land"]:
        polygon = [((lon - WEST) * PPD, (NORTH - lat) * PPD) for lon, lat in line]
        coast.polygon(polygon, fill=255, outline=255)
        coast.line(polygon, fill=255, width=14, joint="curve")
    blank = Image.new("L", values.size, 150)
    blank.paste(values, mask=mask)

    levels = [0, 55, 100, 130, 150, 180, 215, 255]
    colors = ["866e51", "b59b77", "d1b894", "e2d1b0", "efe6cc", "faf1d9", "fff9ea", "fffdf4"]
    rgb = [list(bytes.fromhex(color)) for color in colors]
    table = np.stack([np.interp(range(256), levels, channel) for channel in zip(*rgb)], axis=1)
    blank.putpalette(table.round().astype(np.uint8).tobytes())
    return blank.convert("RGB")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path, help="Directory of NOAA GeoTIFFs")
    parser.add_argument("--download", action="store_true", help="Fetch missing tiles (815 MB for all 28)")
    parser.add_argument("--output", type=Path, default=BIBLE / "relief.webp")
    args = parser.parse_args()
    terrain = json.loads((BIBLE / "terrain.json").read_text())
    if terrain["bounds"] != [WEST, SOUTH, EAST, NORTH]:
        raise ValueError("The relief must match the vector map extent")
    heights = mosaic(tiles(args.cache, args.download))
    image = parchment(shade(heights), terrain)
    buffer = BytesIO()
    image.save(buffer, format="WEBP", quality=83, method=5)
    data = buffer.getvalue()
    args.output.write_bytes(data)
    print(f"{WIDTH} × {HEIGHT} · {len(data):,} bytes · {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
