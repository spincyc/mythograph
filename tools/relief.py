"""Generate illustrative terrain from the atlas ridges, rivers, coasts and lakes.

Heights are synthetic and expressed in map units. The SVG clips the resulting
raster to land and draws the rivers, forests and labels above it.
"""

import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


WIDTH, HEIGHT = 1400, 960
SCALE = 4
PAD = 100  # Features just beyond the sheet still influence its edges.
CLIMATES = ("north", "south", "bipolar", "none")

# NW illumination horizontal components used by both hillshade and cast shadows.
LIGHT_X, LIGHT_Y, LIGHT_Z = 0.54, 0.66, 0.55


def resize(field, size):
    """Resample a field with pixel centres aligned at every resolution."""
    return np.asarray(Image.fromarray(field).resize(size, Image.Resampling.BICUBIC))


def noise(rng, spacing, size=(WIDTH, HEIGHT)):
    """Smooth noise with knots spaced in map units."""
    shape = max(2, round(HEIGHT / spacing)), max(2, round(WIDTH / spacing))
    return resize(rng.standard_normal(shape, dtype=np.float32), size)


def edt(mask):
    """Exact 2D Euclidean distance transform via Felzenszwalb-Huttenlocher.

    Pixels equal to 0 are features (distance 0); non-zero pixels receive the
    exact Euclidean distance to the nearest 0-valued pixel.
    """
    is_feature = np.asarray(mask) == 0
    h, w = is_feature.shape
    valid_rows = np.flatnonzero(is_feature.any(axis=1))
    if valid_rows.size == 0:
        return np.full((h, w), float(h + w), dtype=np.float32)

    # Pass 1: exact 1D squared distance along rows for rows containing features.
    sub = is_feature[valid_rows]
    n_valid = valid_rows.size
    idx = np.broadcast_to(np.arange(w, dtype=np.int32), (n_valid, w))
    big = h + w + 10
    left = np.maximum.accumulate(np.where(sub, idx, -big), axis=1)
    right = np.minimum.accumulate(np.where(sub, idx, big)[:, ::-1], axis=1)[:, ::-1]
    d1 = np.minimum(idx - left, right - idx).astype(np.float64)
    g = d1 * d1

    # Pass 2: vectorized 1D lower envelope of parabolas along every column.
    v = np.empty((n_valid, w), dtype=np.int32)
    z = np.empty((n_valid + 1, w), dtype=np.float64)
    k = np.zeros(w, dtype=np.int32)
    cols = np.arange(w, dtype=np.int32)

    v[0, :] = 0
    z[0, :] = -np.inf
    z[1, :] = np.inf

    vr = valid_rows.astype(np.float64)
    g_plus_q2 = g + (vr * vr)[:, None]

    for i in range(1, n_valid):
        qi = vr[i]
        gi_q2 = g_plus_q2[i]
        vi = v[k, cols]
        s = (gi_q2 - g_plus_q2[vi, cols]) / (2.0 * (qi - vr[vi]))
        pop = s <= z[k, cols]
        if not pop.any():
            k += 1
            v[k, cols] = i
            z[k, cols] = s
            z[k + 1, cols] = np.inf
            continue
        if not pop.all():
            stay = ~pop
            a_s = cols[stay]
            kn = k[a_s] + 1
            k[a_s] = kn
            v[kn, a_s] = i
            z[kn, a_s] = s[stay]
            z[kn + 1, a_s] = np.inf
        act = cols[pop]
        k[act] -= 1
        while act.size:
            ka = k[act]
            vi = v[ka, act]
            s = (gi_q2[act] - g_plus_q2[vi, act]) / (2.0 * (qi - vr[vi]))
            pop = s <= z[ka, act]
            if not pop.all():
                stay = ~pop
                a_s = act[stay]
                kn = ka[stay] + 1
                k[a_s] = kn
                v[kn, a_s] = i
                z[kn, a_s] = s[stay]
                z[kn + 1, a_s] = np.inf
            if not pop.any():
                break
            act = act[pop]
            k[act] -= 1

    # Evaluate the envelope at every output row.
    out = np.empty((h, w), dtype=np.float32)
    k.fill(0)
    for y in range(h):
        adv = np.flatnonzero(z[k + 1, cols] < y)
        while adv.size:
            k[adv] += 1
            adv = adv[z[k[adv] + 1, adv] < y]
        vi = v[k, cols]
        dy = y - vr[vi]
        out[y] = np.sqrt(dy * dy + g[vi, cols]).astype(np.float32)
    return out


def distance(lines):
    mask = Image.new("L", (WIDTH + 2 * PAD, HEIGHT + 2 * PAD), 1)
    draw = ImageDraw.Draw(mask)
    for line in lines:
        if len(line) >= 2:
            draw.line([(x + PAD, y + PAD) for x, y in line], fill=0)
    # With no pixels to measure from, EDT would invent a feature near (0, 0).
    if mask.getextrema()[0] == 1:
        return np.full(mask.size[::-1], WIDTH + HEIGHT, dtype=np.float32)
    return edt(mask)


def polygon_distance(polygons, fill_inside):
    """Distance in map units from water (fill_inside=1) or lakes (fill_inside=0).

    Returns None when the polygons do not introduce any 0-valued boundary pixels
    within the padded sheet (for example an empty list or an all-inland frame).
    """
    if not polygons:
        return None
    background = 1 - fill_inside
    mask = Image.new("L", (WIDTH + 2 * PAD, HEIGHT + 2 * PAD), background)
    draw = ImageDraw.Draw(mask)
    for poly in polygons:
        if len(poly) >= 3:
            draw.polygon([(x + PAD, y + PAD) for x, y in poly], fill=fill_inside)
    lo, hi = mask.getextrema()
    if lo == hi:
        return None
    return edt(mask)[PAD:PAD + HEIGHT, PAD:PAD + WIDTH]


def sample_fields(fields, y, x):
    """Vectorized bilinear interpolation of one or more co-registered 2D fields."""
    h, w = fields[0].shape
    yc = np.clip(y, 0.0, h - 1.0).astype(np.float32, copy=False)
    xc = np.clip(x, 0.0, w - 1.0).astype(np.float32, copy=False)
    y0 = yc.astype(np.int32)
    x0 = xc.astype(np.int32)
    wy = yc - y0
    wx = xc - x0
    row0 = y0 * w
    row1 = np.minimum(y0 + 1, h - 1) * w
    x1 = np.minimum(x0 + 1, w - 1)
    i00 = row0 + x0
    i01 = row0 + x1
    i10 = row1 + x0
    i11 = row1 + x1
    out = []
    for field in fields:
        flat = field.ravel()
        top = flat[i00] + (flat[i01] - flat[i00]) * wx
        bot = flat[i10] + (flat[i11] - flat[i10]) * wx
        out.append(top + (bot - top) * wy)
    return out


def sample(field, y, x):
    """Vectorized bilinear interpolation with nearest-border clamping."""
    return sample_fields((field,), y, x)[0]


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
        sn, sdx, sdy = sample_fields((n, dx, dy), v, u)
        streak += 0.9 * sn
        u, v = u + sign * sdx, v + sign * sdy
        sn, sdx, sdy = sample_fields((n, dx, dy), v, u)
        streak += 0.7 * sn
        u, v = u + sign * sdx, v + sign * sdy
        streak += 0.5 * sample(n, v, u)

    # Cut deeper where slopes drain into each other, and sharpen spur crests.
    convergence = np.gradient(dx, axis=1) + np.gradient(dy, axis=0)
    z = z - convergence * step * (0.07 * strength)
    streak *= 0.33
    return z + strength * (0.49 - 0.92 * np.abs(streak) + 0.54 * streak) * step


def terrain(data, rng):
    def warp():
        return 4.8 * noise(rng, 18) + 1.65 * noise(rng, 6.5) + 0.5 * noise(rng, 3)

    # Vary the width, alignment and massif prominence smoothly along each range.
    y, x = np.ogrid[:HEIGHT, :WIDTH]
    d = sample(distance(data.get("ridges", [])), y + PAD + warp(), x + PAD + warp())
    width = np.clip(15.5 + noise(rng, 54) * 4.2 + noise(rng, 18) * 2.2, 8.5, 26.0)
    # Blend broad foothill shoulders with a continuous alpine crest spine.
    envelope = 0.56 * np.exp(-d / (width * 1.42)) + 0.44 * np.exp(-d / (width * 0.76))
    # Weight broader octaves higher than fine noise to prevent string-of-beads peaks.
    uplift = np.clip(
        9.0
        + noise(rng, 56) * 1.85
        + noise(rng, 24) * 1.35
        + noise(rng, 11) * 0.72
        + noise(rng, 5.5) * 0.38,
        4.0,
        12.8,
    )
    plains = (
        0.85
        + 0.35 * noise(rng, 135)
        + 0.24 * noise(rng, 48)
        + 0.14 * noise(rng, 17)
        + 0.07 * noise(rng, 6)
    )
    plains = np.maximum(plains, 0.1)

    # Smoothly taper coastal mountains and lowlands toward sea level so ranges near
    # shorelines ease into headlands instead of shearing off at the SVG clip path.
    shore = polygon_distance(data.get("coast", []), fill_inside=1)
    if shore is not None:
        coast_mtn = 1.0 - 0.82 * np.exp(-((shore / 5.2) ** 2))
        coast_plain = 1.0 - 0.58 * np.exp(-((shore / 14.0) ** 2))
        envelope = envelope * coast_mtn
        plains = plains * coast_plain

    z = plains + envelope * uplift

    # Lower and soften terrain around mapped river courses and lake basins.
    river = distance(data.get("rivers", []))[PAD:PAD + HEIGHT, PAD:PAD + WIDTH]
    valley = 1.0 - 0.30 * np.exp(-river / 7.0) - 0.26 * np.exp(-river / 1.8)
    lake = polygon_distance(data.get("lakes", []), fill_inside=0)
    if lake is not None:
        valley = valley * (1.0 - 0.82 * np.exp(-((lake / 8.0) ** 2)))

    z *= valley
    strength = (0.020 + 0.49 * envelope ** 0.62) * valley
    for step in (4, 2, 1, 0.5):
        size = int(WIDTH / step), int(HEIGHT / step)
        z = alpine_detail(resize(z, size), resize(strength, size), rng, step)
    return z, strength


def smooth3(field):
    """Separable 3-tap [1, 2, 1]/4 smoothing with edge clamping."""
    padded = np.pad(field, 1, mode="edge")
    h = 0.25 * padded[1:-1, :-2] + 0.5 * padded[1:-1, 1:-1] + 0.25 * padded[1:-1, 2:]
    padded_h = np.pad(h, ((1, 1), (0, 0)), mode="edge")
    return 0.25 * padded_h[:-2, :] + 0.5 * padded_h[1:-1, :] + 0.25 * padded_h[2:, :]


def shadows(z):
    """Soft valley shadows aligned with the NW illumination vector (LIGHT_X, LIGHT_Y)."""
    norm = math.hypot(LIGHT_X, LIGHT_Y)
    ux, uy = LIGHT_X / norm, LIGHT_Y / norm
    near = np.zeros_like(z)
    far = np.zeros_like(z)
    # z is at 2 px/map-unit; sample along (-ux, -uy) up to ~22 map units NW.
    for radius in (3, 6, 10, 15, 22, 31, 42):
        ox = max(1, round(radius * ux))
        oy = max(1, round(radius * uy))
        dist = math.hypot(ox, oy)
        rise = z[:-oy, :-ox] - z[oy:, ox:]
        occ = np.clip((rise / dist - 0.145) * 1.45, 0.0, 1.0)
        attenuation = 1.0 / (1.0 + 0.014 * dist)
        target = near if radius <= 15 else far
        target[oy:, ox:] = np.maximum(target[oy:, ox:], occ * attenuation)
    # Soften far valley shadows slightly for an atmospheric Imhof falloff.
    far = smooth3(smooth3(far))
    return np.clip(np.maximum(near, far * 0.92), 0.0, 1.0)


def climate_fields(climate, rng):
    """Compute latitude frost (cold) and subtle equatorial/subtropical warmth fields."""
    if climate not in CLIMATES:
        raise ValueError(f"Unknown climate {climate!r}; expected one of {', '.join(CLIMATES)}")
    y = np.arange(HEIGHT, dtype=np.float32)[:, None]
    if climate == "none":
        zeros = np.zeros((HEIGHT, WIDTH), dtype=np.float32)
        return zeros, zeros

    jitter = 0.09 * noise(rng, 68) + 0.05 * noise(rng, 10)
    if climate == "north":
        cold = np.clip(1.0 - y / 300.0 + jitter, 0.0, 1.0)
        warm = np.clip((y - (HEIGHT - 280.0)) / 280.0 + 0.5 * jitter, 0.0, 1.0) * 0.45
    elif climate == "south":
        cold = np.clip((y - (HEIGHT - 300.0)) / 300.0 + jitter, 0.0, 1.0)
        warm = np.clip((360.0 - y) / 360.0 + 0.6 * jitter, 0.0, 1.0) * 0.85
    else:  # bipolar
        lat_n = 1.0 - y / 200.0
        lat_s = (y - (HEIGHT - 200.0)) / 200.0
        cold = np.clip(np.maximum(lat_n, lat_s) * 0.88 + 0.85 * jitter, 0.0, 1.0)
        warm = np.clip(1.0 - np.abs(y - HEIGHT * 0.5) / 280.0 + 0.5 * jitter, 0.0, 1.0) * 0.60
    return cold.astype(np.float32), warm.astype(np.float32)


def paint(z, strength, rng, climate="north", size=(WIDTH * SCALE, HEIGHT * SCALE)):
    # Hypsometric colours from lush floodplains through dry foothills to alpine snow.
    stops = [0, 0.55, 1.2, 2.1, 3.5, 5.0, 6.7, 7.6, 9.8, 11.0, 12.0]
    colors = np.array([
        [173, 201, 174], [189, 209, 178], [211, 218, 182], [231, 222, 182],
        [221, 197, 156], [198, 169, 138], [166, 144, 131], [157, 149, 147],
        [196, 195, 193], [233, 236, 234], [249, 251, 250],
    ])
    ramp = np.linspace(0, stops[-1], 2048)
    palette = np.array([np.interp(ramp, stops, c) for c in colors.T], np.float32)
    cold, warm = climate_fields(climate, rng)

    out_w, out_h = size
    scale_x = out_w / WIDTH
    scale_y = out_h / HEIGHT
    grain = noise(rng, 0.41, size)
    h = resize(z, size) + grain * resize(strength, size) * 0.08
    del grain
    shade = resize(shadows(z), size)
    frost = resize(cold, size)
    subtrop = resize(warm, size)
    image = Image.new("RGB", size)

    # Classic Imhof Swiss shading: warm golden sunlight, cool slate-indigo shadows.
    sun_rgb = (1.14, 1.04, 0.78)
    shade_rgb = (1.14, 1.02, 0.74)
    cast_rgb = (35.0, 28.0, 15.0)
    polar_rgb = (218.0, 231.0, 232.0)
    warm_shift = (6.0, 4.5, -8.5)

    # Extra rows on both sides of each strip keep surface normals continuous.
    for start in range(0, out_h, 256):
        end = min(out_h, start + 256)
        lo, hi = max(0, start - 1), min(out_h, end + 1)
        gy, gx = np.gradient(h[lo:hi])
        dy = gy[start - lo:end - lo] * scale_y
        dx = gx[start - lo:end - lo] * scale_x
        slope = dx * dx + dy * dy
        direct = (LIGHT_X * dx + LIGHT_Y * dy + LIGHT_Z) / np.sqrt(1.0 + slope) - LIGHT_Z
        sun = np.maximum(direct, 0.0) * 84.0
        shadow_slope = np.minimum(direct, 0.0) * 84.0
        cast = shade[start:end]

        # Lower the snow line toward polar latitudes, leaving steep rock faces exposed.
        snow = frost[start:end]
        lush = subtrop[start:end]
        level = h[start:end] * (1.0 + 0.30 * snow) / (1.0 + 0.065 * slope)
        index = np.clip(level * ((len(ramp) - 1) / stops[-1]), 0, len(ramp) - 1).astype(np.int32)
        paper = rng.standard_normal(index.shape, dtype=np.float32) * 1.15
        # Suppress subtropical warmth on high alpine snow so summits stay clean white.
        lowland = np.clip(1.0 - level / 8.5, 0.0, 1.0) * lush
        rgb = np.empty(index.shape + (3,), np.uint8)
        for i in range(3):
            tone = palette[i, index]
            tone += (polar_rgb[i] - tone) * 0.76 * snow
            tone += warm_shift[i] * lowland
            tone += sun * sun_rgb[i] + shadow_slope * shade_rgb[i] - cast * cast_rgb[i] + paper
            rgb[:, :, i] = np.clip(tone, 0, 255)
        image.paste(Image.fromarray(rgb), (0, start))
    return image


def parse_size(spec):
    if spec is None:
        return WIDTH * SCALE, HEIGHT * SCALE
    parts = spec.lower().split("x")
    if len(parts) != 2:
        raise argparse.ArgumentTypeError("size must be WIDTHxHEIGHT, e.g. 5600x3840")
    w, h = int(parts[0]), int(parts[1])
    if w < 1 or h < 1:
        raise argparse.ArgumentTypeError("size dimensions must be positive")
    return w, h


def main():
    parser = argparse.ArgumentParser(
        description=__doc__,
        epilog="Omit both paths to read JSON on stdin and write JPEG (or WebP) to stdout.",
    )
    parser.add_argument("data", type=Path, nargs="?")
    parser.add_argument("output", type=Path, nargs="?")
    parser.add_argument("--webp", action="store_true", help="encode output as WebP instead of JPEG")
    parser.add_argument("--size", type=parse_size, default=None, metavar="WxH", help="output dimensions")
    args = parser.parse_args()
    if bool(args.data) != bool(args.output):
        parser.error("supply both paths or neither")
    rng = np.random.default_rng(2026)
    data = json.loads(args.data.read_bytes()) if args.data else json.load(sys.stdin.buffer)
    climate = data.get("climate", "north")
    z, strength = terrain(data, rng)
    image = paint(z, strength, rng, climate=climate, size=args.size or (WIDTH * SCALE, HEIGHT * SCALE))
    target = args.output or sys.stdout.buffer
    if args.webp:
        image.save(target, "WEBP", quality=85, method=4)
    else:
        image.save(target, "JPEG", optimize=True, quality=85, subsampling=0)


if __name__ == "__main__":
    main()
