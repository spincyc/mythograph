"""Generate illustrative terrain from the atlas ridges and rivers.

Heights are synthetic and expressed in map units. The SVG clips the resulting
JPEG to land and draws the rivers, forests and labels above it.
"""

import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, map_coordinates


WIDTH, HEIGHT = 1400, 960
SCALE = 4
PAD = 100  # Features just beyond the sheet still influence its edges.


def resize(field, size):
    """Resample a field with pixel centres aligned at every resolution."""
    return np.asarray(Image.fromarray(field).resize(size, Image.Resampling.BICUBIC))


def noise(rng, spacing, size=(WIDTH, HEIGHT)):
    """Smooth noise with knots spaced in map units."""
    shape = round(HEIGHT / spacing), round(WIDTH / spacing)
    return resize(rng.standard_normal(shape, dtype=np.float32), size)


def distance(lines):
    mask = Image.new("L", (WIDTH + 2 * PAD, HEIGHT + 2 * PAD), 1)
    draw = ImageDraw.Draw(mask)
    for line in lines:
        draw.line([(x + PAD, y + PAD) for x, y in line], fill=0)
    # With no pixels to measure from, EDT would invent a feature near (0, 0).
    if mask.getextrema()[0] == 1:
        return np.full(mask.size[::-1], WIDTH + HEIGHT, dtype=np.float32)
    return distance_transform_edt(mask).astype(np.float32)


def sample(field, y, x):
    return map_coordinates(field, (y, x), order=1, mode="nearest")


def alpine_detail(z, strength, rng, step):
    """Stretch small ridges along the slope, retaining gullies at finer scales."""
    size = z.shape[::-1]
    n = noise(rng, step * 1.8, size)
    dy, dx = np.gradient(z)
    norm = np.sqrt(dx * dx + dy * dy + (0.17 * step) ** 2)
    dx *= 1.4 / norm
    dy *= 1.4 / norm
    y, x = np.ogrid[:size[1], :size[0]]
    x, y = x.astype(np.float32), y.astype(np.float32)

    # Average the noise uphill and downhill along the local gradient.
    streak = n.copy()
    for sign in (1, -1):
        u, v = x + sign * dx, y + sign * dy
        streak += 0.9 * sample(n, v, u)
        for gain in (0.7, 0.5):
            u, v = u + sign * sample(dx, v, u), v + sign * sample(dy, v, u)
            streak += gain * sample(n, v, u)

    # Cut deeper where slopes drain into each other, and sharpen spur crests.
    convergence = np.gradient(dx, axis=1) + np.gradient(dy, axis=0)
    z = z - convergence * step * (0.07 * strength)
    streak *= 0.33
    return z + strength * (0.49 - 0.92 * np.abs(streak) + 0.54 * streak) * step


def terrain(data, rng):
    def warp():
        return 5.2 * noise(rng, 16) + 1.75 * noise(rng, 6) + 0.55 * noise(rng, 3)

    # Vary the width, alignment and prominence along each mapped range.
    y, x = np.ogrid[:HEIGHT, :WIDTH]
    d = sample(distance(data["ridges"]), y + PAD + warp(), x + PAD + warp())
    width = np.clip(15 + noise(rng, 51) * 4 + noise(rng, 16) * 2.5, 8, 25)
    envelope = np.exp(-d / width)
    uplift = np.clip(
        8.8 + noise(rng, 30) * 1.5 + noise(rng, 11) * 1.65 + noise(rng, 6) * 1.5,
        3.5, 13,
    )
    plains = (0.85 + 0.35 * noise(rng, 135) + 0.24 * noise(rng, 48)
              + 0.14 * noise(rng, 17) + 0.07 * noise(rng, 6))
    z = np.maximum(plains, 0.1) + envelope * uplift

    # Lower and soften the terrain around the mapped river courses.
    river = distance(data["rivers"])[PAD:PAD + HEIGHT, PAD:PAD + WIDTH]
    valley = 1 - 0.30 * np.exp(-river / 7) - 0.26 * np.exp(-river / 1.8)
    z *= valley
    strength = (0.020 + 0.49 * envelope ** 0.62) * valley
    for step in (4, 2, 1, 0.5):
        size = int(WIDTH / step), int(HEIGHT / step)
        z = alpine_detail(resize(z, size), resize(strength, size), rng, step)
    return z, strength


def shadows(z):
    """Approximate soft shadows cast across valleys by higher ground to the NW."""
    shade = np.zeros_like(z)
    for d in (3, 6, 12, 20):
        rise = z[:-d, :-d] - z[d:, d:]
        shade[d:, d:] = np.maximum(shade[d:, d:], rise / d - 0.24)
    return np.clip(shade, 0, 1)


def paint(z, strength, rng):
    # Hypsometric colours from cool floodplains through dry foothills to snow.
    stops = [0, 0.55, 1.2, 2.1, 3.5, 5, 6.7, 7.6, 9.8, 11, 12]
    colors = np.array([
        [175, 202, 177], [191, 210, 180], [212, 219, 184], [231, 222, 183],
        [221, 198, 158], [198, 170, 140], [166, 145, 132], [157, 149, 147],
        [195, 194, 192], [232, 235, 233], [248, 251, 250],
    ])
    ramp = np.linspace(0, stops[-1], 2048)
    palette = np.array([np.interp(ramp, stops, c) for c in colors.T], np.float32)
    latitude = 1 - np.arange(HEIGHT, dtype=np.float32)[:, None] / 300
    cold = np.clip(latitude + 0.09 * noise(rng, 68) + 0.05 * noise(rng, 10), 0, 1)

    size = WIDTH * SCALE, HEIGHT * SCALE
    grain = noise(rng, 0.41, size)
    h = resize(z, size) + grain * resize(strength, size) * 0.08
    del grain
    shade = resize(shadows(z), size)
    frost = resize(cold, size)
    image = Image.new("RGB", size)
    # Extra rows on both sides of each strip keep the surface normals continuous.
    for start in range(0, size[1], 256):
        end = min(size[1], start + 256)
        lo, hi = max(0, start - 1), min(size[1], end + 1)
        dy, dx = (v[start - lo:end - lo] * SCALE for v in np.gradient(h[lo:hi]))
        slope = dx * dx + dy * dy
        light = (0.54 * dx + 0.66 * dy + 0.55) / np.sqrt(1 + slope)
        light = (light - 0.55) * 82 - shade[start:end] * 29

        # Lower the snow line in the north, leaving steep rock faces exposed.
        snow = frost[start:end]
        level = h[start:end] * (1 + 0.30 * snow) / (1 + 0.065 * slope)
        index = np.clip(level * ((len(ramp) - 1) / stops[-1]), 0, len(ramp) - 1)
        index = index.astype(np.int32)
        paper = rng.standard_normal(index.shape, dtype=np.float32) * 1.2
        rgb = np.empty(index.shape + (3,), np.uint8)
        for i, polar in enumerate((218, 231, 230)):
            tone = palette[i, index]
            tone += (polar - tone) * 0.76 * snow
            tone += light * (1.06, 1.0, 0.84)[i] + paper
            rgb[:, :, i] = np.clip(tone, 0, 255)
        image.paste(Image.fromarray(rgb), (0, start))
    return image


def main():
    parser = argparse.ArgumentParser(
        description=__doc__,
        epilog="Omit both paths to read JSON on stdin and write JPEG to stdout.",
    )
    parser.add_argument("data", type=Path, nargs="?")
    parser.add_argument("output", type=Path, nargs="?")
    args = parser.parse_args()
    if bool(args.data) != bool(args.output):
        parser.error("supply both paths or neither")
    rng = np.random.default_rng(2026)
    data = json.loads(args.data.read_bytes()) if args.data else json.load(sys.stdin.buffer)
    image = paint(*terrain(data, rng), rng)
    image.save(args.output or sys.stdout.buffer, "JPEG", optimize=True, quality=79)


if __name__ == "__main__":
    main()
