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


def soft_biome_mask(polygons, rng, feather=18.0):
    """Compute a smoothly feathered, noise-eroded [0, 1] mask for biome polygons."""
    if not polygons:
        return None
    inside = polygon_distance(polygons, fill_inside=1)
    outside = polygon_distance(polygons, fill_inside=0)
    if inside is None or outside is None:
        return None
    sd = inside - outside
    erode = 10.5 * noise(rng, 42) + 4.5 * noise(rng, 16) + 1.7 * noise(rng, 6)
    return np.clip(0.5 + 0.5 * np.tanh((sd + erode) / feather), 0.0, 1.0).astype(np.float32)


def biome_fields(data, rng):
    """Return optional feathered desert and marsh masks at map-unit resolution."""
    deserts = soft_biome_mask(data.get("deserts", []), rng, feather=20.0)
    marshes = soft_biome_mask(data.get("marshes", []), rng, feather=14.0)
    return deserts, marshes


def terrain(data, rng, biomes=None):
    def warp():
        return (
            5.0 * noise(rng, 38)
            + 3.8 * noise(rng, 16)
            + 1.45 * noise(rng, 6.5)
            + 0.45 * noise(rng, 2.8)
        )

    # Vary the width, alignment and massif prominence organically along each range.
    y, x = np.ogrid[:HEIGHT, :WIDTH]
    d = sample(distance(data.get("ridges", [])), y + PAD + warp(), x + PAD + warp())
    width = np.clip(16.0 + noise(rng, 64) * 5.2 + noise(rng, 22) * 3.0, 7.5, 30.0)
    # Blend broad piedmont aprons, middle shoulders, and a crisp alpine spine.
    envelope = (
        0.28 * np.exp(-d / (width * 2.1))
        + 0.42 * np.exp(-d / (width * 1.12))
        + 0.30 * np.exp(-d / (width * 0.56))
    )
    # Weight broader octaves higher than fine noise to produce massifs & passes, not beads.
    uplift = np.clip(
        9.1
        + noise(rng, 72) * 2.15
        + noise(rng, 30) * 1.45
        + noise(rng, 13) * 0.78
        + noise(rng, 5.5) * 0.40,
        3.8,
        13.0,
    )
    plains = (
        0.88
        + 0.40 * noise(rng, 155)
        + 0.28 * noise(rng, 62)
        + 0.16 * noise(rng, 22)
        + 0.08 * noise(rng, 7.5)
    )
    plains = np.maximum(plains, 0.08)

    # Optional rolling hills, downs, escarpments & upland plateaus (non-alpine height).
    hill_lines = data.get("hills", [])
    hill_env = None
    if hill_lines:
        dh = sample(distance(hill_lines), y + PAD + warp() * 0.75, x + PAD + warp() * 0.75)
        hw = np.clip(18.5 + noise(rng, 50) * 4.8 + noise(rng, 18) * 2.2, 10.0, 30.0)
        hill_env = 0.58 * np.exp(-dh / (hw * 1.55)) + 0.42 * np.exp(-dh / (hw * 0.78))
        hill_up = np.clip(2.65 + noise(rng, 38) * 0.78 + noise(rng, 14) * 0.42, 1.3, 3.9)
        plains = plains + hill_env * hill_up

    # Smoothly taper coastal mountains and lowlands toward sea level so ranges near
    # shorelines ease into headlands instead of shearing off at the SVG clip path.
    shore = polygon_distance(data.get("coast", []), fill_inside=1)
    if shore is not None:
        coast_mtn = 1.0 - 0.84 * np.exp(-((shore / 5.8) ** 2))
        coast_plain = 1.0 - 0.62 * np.exp(-((shore / 15.5) ** 2))
        envelope = envelope * coast_mtn
        plains = plains * coast_plain

    z = plains + envelope * uplift

    # Subtle wind-carved dune & badland undulation in arid regions; flat alluvial basins in marshes.
    desert_mask, marsh_mask = biomes if biomes is not None else (None, None)
    if desert_mask is not None:
        dunes = 0.22 * noise(rng, 28) + 0.12 * noise(rng, 9.5)
        z = z + desert_mask * np.clip(1.0 - envelope * 1.4, 0.0, 1.0) * dunes
    if marsh_mask is not None:
        z = z * (1.0 - 0.56 * marsh_mask)

    # Lower and soften terrain around mapped river courses and lake basins.
    river = distance(data.get("rivers", []))[PAD:PAD + HEIGHT, PAD:PAD + WIDTH]
    valley = 1.0 - 0.22 * np.exp(-river / 13.0) - 0.22 * np.exp(-river / 5.2) - 0.24 * np.exp(-river / 1.8)
    lake = polygon_distance(data.get("lakes", []), fill_inside=0)
    if lake is not None:
        valley = valley * (1.0 - 0.85 * np.exp(-((lake / 8.2) ** 2)))

    z *= valley
    hill_str = 0.16 * (hill_env ** 0.75) if hill_env is not None else 0.0
    strength = (0.024 + 0.50 * (envelope ** 0.60) + hill_str) * valley
    if marsh_mask is not None:
        strength = strength * (1.0 - 0.65 * marsh_mask)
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


def paint(z, strength, rng, climate="north", size=(WIDTH * SCALE, HEIGHT * SCALE), biomes=None):
    # Naturalistic Swiss-atlas hypsometric ramp from coastal floodplains to alpine snow.
    stops = [0, 0.55, 1.25, 2.2, 3.6, 5.1, 6.8, 7.9, 9.8, 11.1, 12.2]
    colors = np.array([
        [165, 198, 168], [184, 207, 173], [208, 217, 177], [231, 220, 178],
        [218, 191, 150], [193, 162, 132], [163, 140, 127], [154, 146, 144],
        [195, 195, 193], [234, 237, 235], [249, 251, 250],
    ])
    # Arid desert/badland hypsometric ramp (sun-baked ochre sand to rocky terracotta sierras, no Swiss snow).
    arid_colors = np.array([
        [232, 215, 176], [228, 206, 162], [222, 196, 149], [214, 183, 137],
        [201, 166, 124], [183, 146, 111], [164, 130, 104], [152, 124, 106],
        [166, 144, 130], [188, 172, 160], [212, 202, 194],
    ])
    ramp = np.linspace(0, stops[-1], 2048)
    palette = np.array([np.interp(ramp, stops, c) for c in colors.T], np.float32)
    arid_palette = np.array([np.interp(ramp, stops, c) for c in arid_colors.T], np.float32)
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
    desert_src, marsh_src = biomes if biomes is not None else (None, None)
    desert_hi = resize(desert_src, size) if desert_src is not None else None
    marsh_hi = resize(marsh_src, size) if marsh_src is not None else None
    image = Image.new("RGB", size)

    # Classic Imhof Swiss shading: warm golden sunlight, cool slate-indigo shadows & valley haze.
    sun_rgb = (1.16, 1.05, 0.78)
    shade_rgb = (1.16, 1.03, 0.73)
    cast_rgb = (36.0, 29.0, 15.0)
    polar_rgb = (218.0, 231.0, 232.0)
    marsh_rgb = (149.0, 179.0, 149.0)
    warm_shift = (6.0, 4.5, -8.5)
    contour_rgb = (-22.0, -25.0, -23.0)
    # Secondary WNW fill vector prevents N-S ridges from going flat.
    lx2, ly2, lz2 = 0.74, 0.36, 0.56

    # Extra rows on both sides of each strip keep surface normals continuous.
    for start in range(0, out_h, 256):
        end = min(out_h, start + 256)
        lo, hi = max(0, start - 1), min(out_h, end + 1)
        gy, gx = np.gradient(h[lo:hi])
        dy = gy[start - lo:end - lo] * scale_y
        dx = gx[start - lo:end - lo] * scale_x
        slope = dx * dx + dy * dy
        inv_norm = 1.0 / np.sqrt(1.0 + slope)
        direct1 = (LIGHT_X * dx + LIGHT_Y * dy + LIGHT_Z) * inv_norm - LIGHT_Z
        direct2 = (lx2 * dx + ly2 * dy + lz2) * inv_norm - lz2
        direct = 0.78 * direct1 + 0.22 * direct2
        sun = np.maximum(direct, 0.0) * 88.0
        shadow_slope = np.minimum(direct, 0.0) * 86.0
        cast = shade[start:end]

        d_strip = desert_hi[start:end] if desert_hi is not None else None
        m_strip = marsh_hi[start:end] if marsh_hi is not None else None

        # Lower the snow line toward polar latitudes, leaving steep rock faces exposed.
        snow = frost[start:end]
        if d_strip is not None:
            snow = snow * (1.0 - 0.85 * d_strip)
        lush = subtrop[start:end]
        elev = h[start:end]
        level = elev * (1.0 + 0.30 * snow) / (1.0 + 0.065 * slope)
        index = np.clip(level * ((len(ramp) - 1) / stops[-1]), 0, len(ramp) - 1).astype(np.int32)
        paper = rng.standard_normal(index.shape, dtype=np.float32) * 1.12
        # Suppress subtropical warmth on high alpine snow so summits stay clean white.
        lowland = np.clip(1.0 - level / 8.5, 0.0, 1.0) * lush

        # Whisper-thin anti-aliased hypsometric contour lines on sloped hills & mountain flanks.
        grad_mag = np.sqrt(slope)
        c_step = 1.45
        frac = np.abs(((elev / c_step) + 0.5) % 1.0 - 0.5) * c_step
        px_dist = frac / np.maximum(grad_mag / max(scale_x, 0.5), 0.024)
        c_gate = (
            np.clip((grad_mag - 0.045) / 0.14, 0.0, 1.0)
            * np.clip(1.0 - (grad_mag - 0.80) / 1.15, 0.0, 1.0)
            * np.clip((elev - 0.70) / 0.50, 0.0, 1.0)
        )
        contour = np.clip(1.0 - px_dist / 1.05, 0.0, 1.0) * c_gate * 0.16

        rgb = np.empty(index.shape + (3,), np.uint8)
        for i in range(3):
            tone = palette[i, index]
            if d_strip is not None:
                arid_tone = arid_palette[i, index]
                tone = tone + (arid_tone - tone) * d_strip
            if m_strip is not None:
                wet_w = m_strip * np.clip(1.0 - level / 3.5, 0.0, 1.0) * 0.72
                tone = tone + (marsh_rgb[i] - tone) * wet_w
            tone += (polar_rgb[i] - tone) * 0.76 * snow
            tone += warm_shift[i] * lowland
            tone += sun * sun_rgb[i] + shadow_slope * shade_rgb[i] - cast * cast_rgb[i]
            tone += contour * contour_rgb[i] + paper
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
    biomes = biome_fields(data, rng)
    z, strength = terrain(data, rng, biomes=biomes)
    image = paint(z, strength, rng, climate=climate, size=args.size or (WIDTH * SCALE, HEIGHT * SCALE), biomes=biomes)
    target = args.output or sys.stdout.buffer
    if args.webp:
        image.save(target, "WEBP", quality=85, method=4)
    else:
        image.save(target, "JPEG", optimize=True, quality=85, subsampling=0)


if __name__ == "__main__":
    main()
