"""Generate illustrative terrain from the atlas ridges, rivers, coasts and lakes.

Heights are synthetic and expressed in map units. The SVG clips the resulting
raster to land and draws the rivers, forests and labels above it.
"""

import argparse
import ctypes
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

_libc = None
try:
    _libc = ctypes.CDLL(None)
    if not hasattr(_libc, "malloc_trim"):
        _libc = None
except Exception:
    _libc = None


def _trim_heap():
    """Return freed arena pages to the OS between pipeline phases on glibc Linux."""
    if _libc is not None:
        try:
            _libc.malloc_trim(0)
        except Exception:
            pass


def resize(field, size):
    """Resample a field with pixel centres aligned at every resolution."""
    return np.array(Image.fromarray(field).resize(size, Image.Resampling.BICUBIC), dtype=np.float32)


def _grad_xy(a):
    """Fast exact central-difference gradient matching np.gradient(a) for 2D float32 arrays."""
    gy = np.empty_like(a)
    if a.shape[0] > 2:
        np.subtract(a[2:, :], a[:-2, :], out=gy[1:-1, :])
        gy[1:-1, :] *= np.float32(0.5)
    if a.shape[0] > 1:
        np.subtract(a[1, :], a[0, :], out=gy[0, :])
        np.subtract(a[-1, :], a[-2, :], out=gy[-1, :])
    else:
        gy.fill(0.0)
    gx = np.empty_like(a)
    if a.shape[1] > 2:
        np.subtract(a[:, 2:], a[:, :-2], out=gx[:, 1:-1])
        gx[:, 1:-1] *= np.float32(0.5)
    if a.shape[1] > 1:
        np.subtract(a[:, 1], a[:, 0], out=gx[:, 0])
        np.subtract(a[:, -1], a[:, -2], out=gx[:, -1])
    else:
        gx.fill(0.0)
    return gy, gx


def _apply_divergence(z, dx, dy, strength, coeff):
    """Subtract coeff * strength * (grad_x(dx) + grad_y(dy)) from z in-place per strip."""
    h, w = z.shape
    strip_h = min(128, h)
    buf = np.empty((strip_h, w), dtype=np.float32)
    tmp = np.empty((strip_h, w), dtype=np.float32)
    half = np.float32(0.5)
    c = np.float32(coeff)
    for r0 in range(0, h, strip_h):
        r1 = min(h, r0 + strip_h)
        sh = r1 - r0
        out = buf[:sh]
        t = tmp[:sh]
        dxs = dx[r0:r1]
        if w > 2:
            np.subtract(dxs[:, 2:], dxs[:, :-2], out=out[:, 1:-1])
            out[:, 1:-1] *= half
        if w > 1:
            np.subtract(dxs[:, 1], dxs[:, 0], out=out[:, 0])
            np.subtract(dxs[:, -1], dxs[:, -2], out=out[:, -1])
        else:
            out.fill(0.0)
        if h > 1:
            lo = 0 if r0 > 0 else 1
            hi = sh if r1 < h else sh - 1
            if hi > lo:
                np.subtract(dy[r0 + lo + 1:r0 + hi + 1], dy[r0 + lo - 1:r0 + hi - 1], out=t[lo:hi])
                t[lo:hi] *= half
                out[lo:hi] += t[lo:hi]
            if r0 == 0:
                out[0] += dy[1] - dy[0]
            if r1 == h:
                out[-1] += dy[-1] - dy[-2]
        out *= c
        out *= strength[r0:r1]
        z[r0:r1] -= out


def _strip_nonzero(row_nz, out_h, start, end):
    """Conservative exact check whether a low-res field has any non-zero row affecting [start:end)."""
    src_h = row_nz.shape[0]
    y0 = max(0, int(start * src_h / out_h) - 1)
    y1 = min(src_h, math.ceil(end * src_h / out_h) + 1)
    return bool(row_nz[y0:y1].any())


def resize_strip(img, out_w, out_h, lo, hi, resample=Image.Resampling.BICUBIC):
    """Resample output rows [lo:hi) of a PIL float32 image with full-frame alignment."""
    src_w, src_h = img.size
    box = (0.0, lo * src_h / out_h, float(src_w), hi * src_h / out_h)
    return np.asarray(img.resize((out_w, hi - lo), resample, box=box), dtype=np.float32)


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
    if is_feature.all():
        return np.zeros((h, w), dtype=np.float32)
    if not is_feature.any():
        return np.full((h, w), float(h + w), dtype=np.float32)

    # Interior 0-pixels surrounded on all 4 sides by 0-pixels can never be the
    # nearest feature to any non-zero pixel; pruning them preserves exactness.
    interior = is_feature.copy()
    interior[1:, :] &= is_feature[:-1, :]
    interior[:-1, :] &= is_feature[1:, :]
    interior[:, 1:] &= is_feature[:, :-1]
    interior[:, :-1] &= is_feature[:, 1:]
    boundary = is_feature & ~interior

    valid_rows = np.flatnonzero(boundary.any(axis=1))
    valid_cols = np.flatnonzero(boundary.any(axis=0))
    transposed = valid_cols.size < valid_rows.size
    if transposed:
        work = boundary.T
        valid_rows = valid_cols
        h, w = w, h
    else:
        work = boundary

    # Max squared distance on 1160x1600 is 3,905,600 < 2^24, exact in float32.
    dtype = np.float32 if (h * h + w * w) < (1 << 24) else np.float64

    # Pass 1: exact 1D squared distance along rows for active boundary rows.
    sub = work[valid_rows]
    n_valid = valid_rows.size
    idx = np.broadcast_to(np.arange(w, dtype=np.int32), (n_valid, w))
    big = h + w + 10
    left = np.maximum.accumulate(np.where(sub, idx, -big), axis=1)
    right = np.minimum.accumulate(np.where(sub, idx, big)[:, ::-1], axis=1)[:, ::-1]
    d1 = np.minimum(idx - left, right - idx).astype(dtype)
    g = d1 * d1

    # Pass 2: vectorized 1D lower envelope of parabolas along every column.
    v = np.empty((n_valid, w), dtype=np.intp)
    z = np.empty((n_valid + 1, w), dtype=dtype)
    k = np.zeros(w, dtype=np.intp)
    cols = np.arange(w, dtype=np.intp)

    v[0, :] = 0
    z[0, :] = -np.inf

    vr = valid_rows.astype(dtype)
    g_plus_q2 = g + (vr * vr)[:, None]
    two = dtype(2.0)

    # Contiguous top-of-stack caches eliminate 2D fancy gathers in the hot loop.
    top_vr = np.full(w, vr[0], dtype=dtype)
    top_gq2 = g_plus_q2[0].copy()
    top_z = np.full(w, -np.inf, dtype=dtype)

    for i in range(1, n_valid):
        qi = vr[i]
        gi_q2 = g_plus_q2[i]
        s = (gi_q2 - top_gq2) / (two * (qi - top_vr))
        pop = s <= top_z
        if not pop.any():
            k += 1
            v[k, cols] = i
            z[k, cols] = s
            top_vr.fill(qi)
            top_gq2[:] = gi_q2
            top_z[:] = s
            continue
        if not pop.all():
            stay = ~pop
            a_s = cols[stay]
            kn = k[a_s] + 1
            k[a_s] = kn
            v[kn, a_s] = i
            ss = s[stay]
            z[kn, a_s] = ss
            top_vr[a_s] = qi
            top_gq2[a_s] = gi_q2[a_s]
            top_z[a_s] = ss
        act = cols[pop]
        k[act] -= 1
        while act.size:
            ka = k[act]
            vi = v[ka, act]
            s = (gi_q2[act] - g_plus_q2[vi, act]) / (two * (qi - vr[vi]))
            pop = s <= z[ka, act]
            if not pop.all():
                stay = ~pop
                a_s = act[stay]
                kn = ka[stay] + 1
                k[a_s] = kn
                v[kn, a_s] = i
                ss = s[stay]
                z[kn, a_s] = ss
                top_vr[a_s] = qi
                top_gq2[a_s] = gi_q2[a_s]
                top_z[a_s] = ss
            if not pop.any():
                break
            act = act[pop]
            k[act] -= 1

    z[k + 1, cols] = np.inf

    # Pass 3: evaluate the envelope at every output row with contiguous caches.
    out = np.empty((h, w), dtype=np.float32)
    k.fill(0)
    next_z = z[1].copy()
    cur_vr = np.full(w, vr[0], dtype=dtype)
    cur_g = g[0].copy()
    for y in range(h):
        lt = next_z < y
        if lt.any():
            adv = np.flatnonzero(lt)
            while adv.size:
                k[adv] += 1
                nz = z[k[adv] + 1, adv]
                next_z[adv] = nz
                vi = v[k[adv], adv]
                cur_vr[adv] = vr[vi]
                cur_g[adv] = g[vi, adv]
                adv = adv[nz < y]
        dy = dtype(y) - cur_vr
        out[y] = dy * dy + cur_g
    np.sqrt(out, out=out)

    if transposed:
        out = out.T.copy()
    if interior.any():
        out[interior] = 0.0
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
    """Vectorized float32 bilinear interpolation of co-registered 2D fields in 256-row strips."""
    h, w = fields[0].shape
    ya = np.asarray(y, dtype=np.float32)
    xa = np.asarray(x, dtype=np.float32)
    out_h, out_w = np.broadcast_shapes(ya.shape, xa.shape)
    y_bcast = np.broadcast_to(ya, (out_h, out_w))
    x_bcast = np.broadcast_to(xa, (out_h, out_w))
    flats = [np.asarray(f, dtype=np.float32).ravel() for f in fields]
    outs = [np.empty((out_h, out_w), dtype=np.float32) for _ in fields]
    zero = np.float32(0.0)
    max_y = np.float32(h - 1)
    max_x = np.float32(w - 1)
    h_lim = h - 1
    w_lim = w - 1
    for r0 in range(0, out_h, 256):
        r1 = min(out_h, r0 + 256)
        yc = np.clip(y_bcast[r0:r1], zero, max_y)
        xc = np.clip(x_bcast[r0:r1], zero, max_x)
        y0f = np.floor(yc)
        x0f = np.floor(xc)
        wy = yc - y0f
        wx = xc - x0f
        y0 = y0f.astype(np.intp)
        x0 = x0f.astype(np.intp)
        row0 = y0 * w
        row1 = np.minimum(y0 + 1, h_lim) * w
        x1 = np.minimum(x0 + 1, w_lim)
        i00 = row0 + x0
        i01 = row0 + x1
        i10 = row1 + x0
        i11 = row1 + x1
        for flat, out in zip(flats, outs):
            v00 = flat[i00]
            top = v00 + (flat[i01] - v00) * wx
            v10 = flat[i10]
            bot = v10 + (flat[i11] - v10) * wx
            out[r0:r1] = top + (bot - top) * wy
    return outs


def sample(field, y, x):
    """Vectorized bilinear interpolation with nearest-border clamping."""
    return sample_fields((field,), y, x)[0]


def alpine_detail(z, strength, rng, step):
    """Stretch small ridges along the slope, retaining gullies at finer scales."""
    h, w = z.shape
    size = (w, h)
    if not z.flags.writeable:
        z = z.copy()
    dy, dx = _grad_xy(z)
    norm = np.sqrt(dx * dx + dy * dy + np.float32((0.17 * step) ** 2))
    np.divide(np.float32(1.4), norm, out=norm)
    dx *= norm
    dy *= norm
    del norm

    # Cut deeper where slopes drain into each other in-place before generating noise.
    _apply_divergence(z, dx, dy, strength, 0.07 * step)
    n = noise(rng, step * 1.8, size)

    # Average the noise uphill and downhill along the local gradient in cache-sized strips
    # and fold directly into z so no full-grid streak/u/v/sample buffers are ever allocated.
    n_flat = n.ravel()
    dx_flat = dx.ravel()
    dy_flat = dy.ravel()
    x_row = np.arange(w, dtype=np.float32)[None, :]
    zero = np.float32(0.0)
    max_y = np.float32(h - 1)
    max_x = np.float32(w - 1)
    h_lim = h - 1
    w_lim = w - 1
    step_f = np.float32(step)

    bs = min(64, h)
    u = np.empty((bs, w), dtype=np.float32)
    v = np.empty((bs, w), dtype=np.float32)
    wy = np.empty((bs, w), dtype=np.float32)
    wx = np.empty((bs, w), dtype=np.float32)
    tmp = np.empty((bs, w), dtype=np.float32)
    top = np.empty((bs, w), dtype=np.float32)
    bot = np.empty((bs, w), dtype=np.float32)
    sn = np.empty((bs, w), dtype=np.float32)
    sdx = np.empty((bs, w), dtype=np.float32)
    sdy = np.empty((bs, w), dtype=np.float32)
    st = np.empty((bs, w), dtype=np.float32)
    i00_b = np.empty((bs, w), dtype=np.intp)
    i01_b = np.empty((bs, w), dtype=np.intp)
    i10_b = np.empty((bs, w), dtype=np.intp)
    i11_b = np.empty((bs, w), dtype=np.intp)
    x0_b = np.empty((bs, w), dtype=np.intp)
    x1_b = np.empty((bs, w), dtype=np.intp)
    y0_b = np.empty((bs, w), dtype=np.intp)
    row1_b = np.empty((bs, w), dtype=np.intp)

    def _interp(flat, i00, i01, i10, i11, wx_s, wy_s, top_s, bot_s, tmp_s, out_s):
        np.take(flat, i00, out=top_s)
        np.take(flat, i01, out=tmp_s)
        tmp_s -= top_s
        tmp_s *= wx_s
        top_s += tmp_s
        np.take(flat, i10, out=bot_s)
        np.take(flat, i11, out=tmp_s)
        tmp_s -= bot_s
        tmp_s *= wx_s
        bot_s += tmp_s
        bot_s -= top_s
        bot_s *= wy_s
        np.add(top_s, bot_s, out=out_s)

    for r0 in range(0, h, bs):
        r1 = min(h, r0 + bs)
        sh = r1 - r0
        u_s, v_s = u[:sh], v[:sh]
        wy_s, wx_s = wy[:sh], wx[:sh]
        tmp_s, top_s, bot_s = tmp[:sh], top[:sh], bot[:sh]
        sn_s, sdx_s, sdy_s, st_s = sn[:sh], sdx[:sh], sdy[:sh], st[:sh]
        i00, i01, i10, i11 = i00_b[:sh], i01_b[:sh], i10_b[:sh], i11_b[:sh]
        x0, x1, y0, row1 = x0_b[:sh], x1_b[:sh], y0_b[:sh], row1_b[:sh]
        y_col = np.arange(r0, r1, dtype=np.float32)[:, None]
        np.copyto(st_s, n[r0:r1])
        dx_s = dx[r0:r1]
        dy_s = dy[r0:r1]

        for sign in (np.float32(1.0), np.float32(-1.0)):
            np.multiply(dx_s, sign, out=u_s)
            u_s += x_row
            np.multiply(dy_s, sign, out=v_s)
            v_s += y_col

            for weight, advect in ((np.float32(0.9), True), (np.float32(0.7), True), (np.float32(0.5), False)):
                np.clip(v_s, zero, max_y, out=v_s)
                np.clip(u_s, zero, max_x, out=u_s)
                np.floor(v_s, out=tmp_s)
                np.subtract(v_s, tmp_s, out=wy_s)
                np.copyto(y0, tmp_s, casting="unsafe")
                np.floor(u_s, out=tmp_s)
                np.subtract(u_s, tmp_s, out=wx_s)
                np.copyto(x0, tmp_s, casting="unsafe")
                np.add(y0, 1, out=row1)
                np.minimum(row1, h_lim, out=row1)
                row1 *= w
                y0 *= w
                np.add(x0, 1, out=x1)
                np.minimum(x1, w_lim, out=x1)
                np.add(y0, x0, out=i00)
                np.add(y0, x1, out=i01)
                np.add(row1, x0, out=i10)
                np.add(row1, x1, out=i11)
                _interp(n_flat, i00, i01, i10, i11, wx_s, wy_s, top_s, bot_s, tmp_s, sn_s)
                sn_s *= weight
                st_s += sn_s
                if advect:
                    _interp(dx_flat, i00, i01, i10, i11, wx_s, wy_s, top_s, bot_s, tmp_s, sdx_s)
                    _interp(dy_flat, i00, i01, i10, i11, wx_s, wy_s, top_s, bot_s, tmp_s, sdy_s)
                    sdx_s *= sign
                    sdy_s *= sign
                    u_s += sdx_s
                    v_s += sdy_s

        st_s *= np.float32(0.33)
        np.abs(st_s, out=tmp_s)
        tmp_s *= np.float32(-0.92)
        tmp_s += np.float32(0.49)
        st_s *= np.float32(0.54)
        tmp_s += st_s
        tmp_s *= step_f
        tmp_s *= strength[r0:r1]
        z[r0:r1] += tmp_s
    return z


def soft_biome_mask(polygons, rng, feather=18.0):
    """Compute a smoothly feathered, noise-eroded [0, 1] mask for biome polygons."""
    if not polygons:
        return None
    mask = Image.new("L", (WIDTH + 2 * PAD, HEIGHT + 2 * PAD), 0)
    draw = ImageDraw.Draw(mask)
    for poly in polygons:
        if len(poly) >= 3:
            draw.polygon([(x + PAD, y + PAD) for x, y in poly], fill=1)
    lo, hi = mask.getextrema()
    if lo == hi:
        return None
    # Single boundary EDT gives exact exterior distance and sub-pixel-accurate
    # signed distance across the polygon boundary, halving biome EDT work.
    inside = np.asarray(mask) != 0
    inner = inside.copy()
    inner[1:, :] &= inside[:-1, :]
    inner[:-1, :] &= inside[1:, :]
    inner[:, 1:] &= inside[:, :-1]
    inner[:, :-1] &= inside[:, 1:]
    edge = inside & ~inner
    dist = edt(np.where(edge, 0, 1))[PAD:PAD + HEIGHT, PAD:PAD + WIDTH]
    inside_crop = inside[PAD:PAD + HEIGHT, PAD:PAD + WIDTH]
    sd = np.where(inside_crop, dist + np.float32(1.0), -dist)
    erode = 10.5 * noise(rng, 42) + 4.5 * noise(rng, 16) + 1.7 * noise(rng, 6)
    return np.clip(0.5 + 0.5 * np.tanh((sd + erode) / feather), 0.0, 1.0).astype(np.float32)


def biome_fields(data, rng):
    """Return optional feathered desert and marsh masks at map-unit resolution."""
    deserts = soft_biome_mask(data.get("deserts", []), rng, feather=20.0)
    marshes = soft_biome_mask(data.get("marshes", []), rng, feather=14.0)
    return deserts, marshes


def terrain(data, rng, biomes=None, survey=False):
    def warp():
        return (
            5.0 * noise(rng, 38)
            + 3.8 * noise(rng, 16)
            + 1.45 * noise(rng, 6.5)
            + 0.45 * noise(rng, 2.8)
        )

    # Vary the width, alignment and massif prominence organically along each range.
    y = np.arange(HEIGHT, dtype=np.float32)[:, None]
    x = np.arange(WIDTH, dtype=np.float32)[None, :]
    d = sample(distance(data.get("ridges", [])), y + PAD + warp(), x + PAD + warp())
    width = np.clip(16.0 + noise(rng, 64) * 5.2 + noise(rng, 22) * 3.0, 7.5, 30.0)
    # Blend broad piedmont aprons, middle shoulders, and a crisp alpine spine (softer on urban surveys).
    if survey:
        envelope = (
            0.44 * np.exp(-d / (width * 2.25))
            + 0.40 * np.exp(-d / (width * 1.25))
            + 0.16 * np.exp(-d / (width * 0.72))
        )
        uplift = np.clip(
            3.1
            + noise(rng, 72) * 0.70
            + noise(rng, 30) * 0.42
            + noise(rng, 13) * 0.22
            + noise(rng, 5.5) * 0.10,
            1.3,
            4.5,
        )
    else:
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

    # Optional rolling hills, downs, escarpments & upland plateaus (soft rolling non-alpine height).
    hill_lines = data.get("hills", [])
    hill_env = None
    if hill_lines:
        dh = sample(distance(hill_lines), y + PAD + warp() * 0.75, x + PAD + warp() * 0.75)
        hw = np.clip(19.5 + noise(rng, 50) * 4.8 + noise(rng, 18) * 2.2, 11.0, 31.0)
        hill_env = 0.64 * np.exp(-dh / (hw * 1.65)) + 0.36 * np.exp(-dh / (hw * 0.88))
        hill_up = np.clip(2.25 + noise(rng, 38) * 0.62 + noise(rng, 14) * 0.30, 1.15, 3.2)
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
    # Keep hills noticeably softer and rounder than sharp alpine ridges by decoupling hill_env from alpine_detail.
    hill_str = 0.032 * (hill_env ** 0.85) if hill_env is not None else 0.0
    if survey:
        strength = (0.012 + 0.11 * (envelope ** 0.75) + hill_str * 0.6) * valley
    else:
        strength = (0.024 + 0.50 * (envelope ** 0.60) + hill_str) * valley
    if marsh_mask is not None:
        strength = strength * (1.0 - 0.65 * marsh_mask)
    del d, width, envelope, uplift, plains, hill_env, hill_str, shore, river, valley, lake
    for step in (4, 2, 1, 0.5):
        size = int(WIDTH / step), int(HEIGHT / step)
        z = resize(z, size)
        s_step = resize(strength, size)
        z = alpine_detail(z, s_step, rng, step)
        del s_step
    _trim_heap()
    return z, strength


def smooth3(field, scratch=None):
    """Separable 3-tap [1, 2, 1]/4 smoothing in-place on field using one scratch buffer."""
    h = np.empty_like(field) if scratch is None else scratch
    q = np.float32(0.25)
    half = np.float32(0.5)
    # Horizontal pass -> h
    np.multiply(field[:, 1:-1], half, out=h[:, 1:-1])
    h[:, 1:-1] += q * field[:, :-2]
    h[:, 1:-1] += q * field[:, 2:]
    h[:, 0] = np.float32(0.75) * field[:, 0] + q * field[:, 1]
    h[:, -1] = q * field[:, -2] + np.float32(0.75) * field[:, -1]
    # Vertical pass -> field (in-place!)
    res = field if scratch is not None else np.empty_like(field)
    np.multiply(h[1:-1, :], half, out=res[1:-1, :])
    res[1:-1, :] += q * h[:-2, :]
    res[1:-1, :] += q * h[2:, :]
    res[0, :] = np.float32(0.75) * h[0, :] + q * h[1, :]
    res[-1, :] = q * h[-2, :] + np.float32(0.75) * h[-1, :]
    return res


def shadows(z):
    """Soft valley shadows aligned with the NW illumination vector (LIGHT_X, LIGHT_Y)."""
    norm = math.hypot(LIGHT_X, LIGHT_Y)
    ux, uy = LIGHT_X / norm, LIGHT_Y / norm
    near = np.zeros_like(z)
    far = np.zeros_like(z)
    buf = np.empty_like(z)
    zero = np.float32(0.0)
    one = np.float32(1.0)
    # z is at 2 px/map-unit; sample along (-ux, -uy) up to ~22 map units NW.
    for radius in (3, 6, 10, 15, 22, 31, 42):
        ox = max(1, round(radius * ux))
        oy = max(1, round(radius * uy))
        dist = math.hypot(ox, oy)
        inv_dist = np.float32(1.0 / dist)
        attenuation = np.float32(1.0 / (1.0 + 0.014 * dist))
        work = buf[oy:, ox:]
        np.subtract(z[:-oy, :-ox], z[oy:, ox:], out=work)
        work *= inv_dist
        work -= np.float32(0.145)
        work *= np.float32(1.45)
        np.clip(work, zero, one, out=work)
        work *= attenuation
        target = near if radius <= 15 else far
        np.maximum(target[oy:, ox:], work, out=target[oy:, ox:])
    # Soften far valley shadows slightly for an atmospheric Imhof falloff.
    smooth3(far, scratch=buf)
    smooth3(far, scratch=buf)
    del buf
    far *= np.float32(0.92)
    np.maximum(near, far, out=near)
    del far
    np.clip(near, zero, one, out=near)
    return near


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


def paint(z, strength, rng, climate="north", size=(WIDTH * SCALE, HEIGHT * SCALE), biomes=None, survey=False):
    # Naturalistic Swiss-atlas hypsometric ramp from coastal floodplains to alpine snow.
    stops = [0, 0.55, 1.25, 2.2, 3.6, 5.1, 6.8, 7.9, 9.8, 11.1, 12.2]
    if survey:
        # Gentle Ordnance Survey headland/upland palette (mossy green -> warm earth/olive -> granite; zero snow).
        colors = np.array([
            [172, 200, 170], [186, 207, 173], [202, 212, 176], [216, 212, 174],
            [205, 192, 156], [188, 172, 142], [172, 158, 134], [162, 150, 132],
            [158, 148, 134], [162, 152, 138], [166, 156, 142],
        ])
    elif climate == "none":
        # Non-glacial temperate/Mediterranean/subtropical ramp (warm earth & weathered rock; no Alpine snowcaps).
        colors = np.array([
            [168, 198, 168], [186, 207, 172], [208, 215, 175], [226, 214, 173],
            [210, 185, 145], [186, 156, 125], [160, 136, 114], [148, 130, 116],
            [148, 134, 122], [156, 144, 132], [164, 154, 142],
        ])
    else:
        colors = np.array([
            [165, 198, 168], [184, 207, 173], [208, 217, 177], [231, 220, 178],
            [218, 191, 150], [193, 162, 132], [163, 140, 127], [154, 146, 144],
            [195, 195, 193], [234, 237, 235], [249, 251, 250],
        ])
    # Arid desert/badland hypsometric ramp (sun-baked ochre sand to rocky sandstone/terracotta escarpments, zero snow).
    arid_colors = np.array([
        [228, 210, 172], [223, 201, 158], [216, 190, 145], [206, 176, 131],
        [192, 158, 116], [174, 138, 102], [156, 122, 92],  [144, 114, 88],
        [140, 114, 88],  [146, 120, 94],  [154, 128, 100],
    ])
    ramp = np.linspace(0, stops[-1], 2048)
    palette = np.array([np.interp(ramp, stops, c) for c in colors.T], np.float32)
    arid_palette = np.array([np.interp(ramp, stops, c) for c in arid_colors.T], np.float32)
    cold, warm = climate_fields(climate, rng)

    out_w, out_h = size
    scale_x = np.float32(out_w / WIDTH)
    scale_y = np.float32(out_h / HEIGHT)
    # Build Pillow images and compact 1D row-activity masks, immediately releasing
    # duplicate full-grid NumPy arrays so peak RSS stays well below 300 MiB.
    shade_arr = np.asarray(shadows(z), dtype=np.float32)
    shade_nz = shade_arr.any(axis=1)
    shade_img = Image.fromarray(shade_arr)
    del shade_arr
    _trim_heap()

    z_img = Image.fromarray(np.asarray(z, dtype=np.float32))
    str_img = Image.fromarray(np.asarray(strength, dtype=np.float32))
    cold_nz = cold.any(axis=1)
    cold_img = Image.fromarray(cold)
    warm_nz = warm.any(axis=1)
    warm_img = Image.fromarray(warm)
    del cold, warm
    desert_src, marsh_src = biomes if biomes is not None else (None, None)
    desert_nz = desert_src.any(axis=1) if desert_src is not None else None
    desert_img = Image.fromarray(desert_src) if desert_src is not None else None
    marsh_nz = marsh_src.any(axis=1) if marsh_src is not None else None
    marsh_img = Image.fromarray(marsh_src) if marsh_src is not None else None
    grain_shape = max(2, round(HEIGHT / 0.41)), max(2, round(WIDTH / 0.41))
    grain_img = Image.fromarray(rng.standard_normal(grain_shape, dtype=np.float32))
    _trim_heap()
    image = Image.new("RGB", size)

    # Classic Imhof Swiss shading: warm golden sunlight, cool slate-indigo shadows & valley haze.
    # Soften hillshade amplitude on urban surveys and clamp desert/non-glacial speculars cleanly.
    sun_rgb = (np.float32(1.16), np.float32(1.05), np.float32(0.78))
    shade_rgb = (np.float32(1.16), np.float32(1.03), np.float32(0.73))
    if survey:
        sun_scale = np.float32(36.0)
        shade_scale = np.float32(42.0)
        cast_rgb = (np.float32(16.0), np.float32(13.0), np.float32(7.0))
    elif climate == "none":
        sun_scale = np.float32(58.0)
        shade_scale = np.float32(74.0)
        cast_rgb = (np.float32(30.0), np.float32(24.0), np.float32(13.0))
    else:
        sun_scale = np.float32(88.0)
        shade_scale = np.float32(86.0)
        cast_rgb = (np.float32(36.0), np.float32(29.0), np.float32(15.0))
    no_snow = survey or climate == "none"
    # Soft highlight ceiling for non-glacial / arid ridges so sunlit rock stays warm earth/sandstone, never white snow.
    cap_rgb = (np.float32(226.0), np.float32(210.0), np.float32(178.0))
    polar_rgb = (np.float32(218.0), np.float32(231.0), np.float32(232.0))
    marsh_rgb = (np.float32(149.0), np.float32(179.0), np.float32(149.0))
    warm_shift = (np.float32(6.0), np.float32(4.5), np.float32(-8.5))
    contour_rgb = (np.float32(-22.0), np.float32(-25.0), np.float32(-23.0))
    # Combine primary NW and secondary WNW fill illumination linearly (exact algebraic identity).
    lx2, ly2, lz2 = 0.74, 0.36, 0.56
    comb_lx = np.float32(0.78 * LIGHT_X + 0.22 * lx2)
    comb_ly = np.float32(0.78 * LIGHT_Y + 0.22 * ly2)
    comb_lz = np.float32(0.78 * LIGHT_Z + 0.22 * lz2)
    inv_scale_x = np.float32(1.0 / max(float(scale_x), 0.5))
    ramp_scale = np.float32((len(ramp) - 1) / stops[-1])
    c_step = np.float32(1.45)
    inv_c_step = np.float32(1.0 / 1.45)

    strip_max = min(64, out_h)
    tone_buf = np.empty((strip_max, out_w), dtype=np.float32)
    tmp_buf = np.empty((strip_max, out_w), dtype=np.float32)
    paper_buf = np.empty((strip_max, out_w), dtype=np.float32)
    idx_buf = np.empty((strip_max, out_w), dtype=np.intp)
    rgb_buf = np.empty((strip_max, out_w, 3), dtype=np.uint8)

    # Upsample every field per 64-row strip so no full-resolution float32 grids accumulate in RAM.
    # Extra rows on both sides of each strip keep surface normals continuous.
    for start in range(0, out_h, strip_max):
        end = min(out_h, start + strip_max)
        sh = end - start
        lo, hi = max(0, start - 1), min(out_h, end + 1)
        g_strip = resize_strip(grain_img, out_w, out_h, lo, hi, Image.Resampling.BICUBIC) * resize_strip(
            str_img, out_w, out_h, lo, hi, Image.Resampling.BILINEAR
        )
        g_strip *= np.float32(0.08)
        h_strip = resize_strip(z_img, out_w, out_h, lo, hi, Image.Resampling.BICUBIC) + g_strip
        del g_strip

        gy, gx = _grad_xy(h_strip)
        s0, s1 = start - lo, end - lo
        dy = gy[s0:s1]
        dx = gx[s0:s1]
        dy *= scale_y
        dx *= scale_x
        slope = dx * dx
        slope += dy * dy
        inv_norm = np.sqrt(slope + np.float32(1.0))
        np.divide(np.float32(1.0), inv_norm, out=inv_norm)
        direct = comb_lx * dx
        direct += comb_ly * dy
        direct += comb_lz
        direct *= inv_norm
        direct -= comb_lz
        del gy, gx, inv_norm

        sun = np.maximum(direct, np.float32(0.0))
        sun *= sun_scale
        shadow_slope = np.minimum(direct, np.float32(0.0))
        shadow_slope *= shade_scale
        del direct

        has_cast = _strip_nonzero(shade_nz, out_h, start, end)
        cast = resize_strip(shade_img, out_w, out_h, start, end, Image.Resampling.BILINEAR) if has_cast else None
        has_d = desert_img is not None and _strip_nonzero(desert_nz, out_h, start, end)
        d_strip = resize_strip(desert_img, out_w, out_h, start, end, Image.Resampling.BILINEAR) if has_d else None
        if d_strip is not None:
            # Attenuate direct solar specular on desert rock so arid escarpments keep warm ochre-sandstone relief.
            sun *= np.float32(1.0) - np.float32(0.36) * d_strip
        has_m = marsh_img is not None and _strip_nonzero(marsh_nz, out_h, start, end)
        m_strip = resize_strip(marsh_img, out_w, out_h, start, end, Image.Resampling.BILINEAR) if has_m else None
        has_cold = _strip_nonzero(cold_nz, out_h, start, end)
        snow = resize_strip(cold_img, out_w, out_h, start, end, Image.Resampling.BILINEAR) if has_cold else None
        if snow is not None and d_strip is not None:
            snow = snow * (np.float32(1.0) - np.float32(0.85) * d_strip)
        has_warm = _strip_nonzero(warm_nz, out_h, start, end)
        lush = resize_strip(warm_img, out_w, out_h, start, end, Image.Resampling.BILINEAR) if has_warm else None

        elev = h_strip[s0:s1]
        if snow is not None:
            level = elev * (np.float32(1.0) + np.float32(0.30) * snow) / (np.float32(1.0) + np.float32(0.065) * slope)
        else:
            level = elev / (np.float32(1.0) + np.float32(0.065) * slope)

        tone = tone_buf[:sh]
        tmp = tmp_buf[:sh]
        paper = paper_buf[:sh]
        index = idx_buf[:sh]
        rgb = rgb_buf[:sh]

        np.multiply(level, ramp_scale, out=tmp)
        np.clip(tmp, np.float32(0.0), np.float32(len(ramp) - 1), out=tmp)
        np.copyto(index, tmp, casting="unsafe")

        rng.standard_normal(dtype=np.float32, out=paper)
        paper *= np.float32(1.12)

        # Suppress subtropical warmth on high alpine snow so summits stay clean white.
        if lush is not None:
            lowland = np.clip(np.float32(1.0) - level * np.float32(1.0 / 8.5), np.float32(0.0), np.float32(1.0))
            lowland *= lush
        else:
            lowland = None

        # Whisper-thin anti-aliased hypsometric contour lines on sloped hills & mountain flanks.
        grad_mag = np.sqrt(slope)
        np.multiply(elev, inv_c_step, out=tmp)
        np.rint(tmp, out=tone)
        tmp -= tone
        np.abs(tmp, out=tmp)
        tmp *= c_step
        np.multiply(grad_mag, inv_scale_x, out=tone)
        np.maximum(tone, np.float32(0.024), out=tone)
        tmp /= tone
        tmp *= np.float32(-1.0 / 1.05)
        tmp += np.float32(1.0)
        np.clip(tmp, np.float32(0.0), np.float32(1.0), out=tmp)
        contour = tmp * np.float32(0.16)
        np.subtract(grad_mag, np.float32(0.045), out=tone)
        tone *= np.float32(1.0 / 0.14)
        np.clip(tone, np.float32(0.0), np.float32(1.0), out=tone)
        contour *= tone
        np.subtract(grad_mag, np.float32(0.80), out=tone)
        tone *= np.float32(-1.0 / 1.15)
        tone += np.float32(1.0)
        np.clip(tone, np.float32(0.0), np.float32(1.0), out=tone)
        contour *= tone
        np.subtract(elev, np.float32(0.70), out=tone)
        tone *= np.float32(2.0)
        np.clip(tone, np.float32(0.0), np.float32(1.0), out=tone)
        contour *= tone

        if m_strip is not None:
            wet_w = np.clip(np.float32(1.0) - level * np.float32(1.0 / 3.5), np.float32(0.0), np.float32(1.0))
            wet_w *= m_strip
            wet_w *= np.float32(0.72)
        else:
            wet_w = None
        snow_w = snow * np.float32(0.76) if snow is not None else None

        for i in range(3):
            np.take(palette[i], index, out=tone)
            if d_strip is not None:
                np.take(arid_palette[i], index, out=tmp)
                tmp -= tone
                tmp *= d_strip
                tone += tmp
            if wet_w is not None:
                np.subtract(marsh_rgb[i], tone, out=tmp)
                tmp *= wet_w
                tone += tmp
            if snow_w is not None:
                np.subtract(polar_rgb[i], tone, out=tmp)
                tmp *= snow_w
                tone += tmp
            if lowland is not None:
                np.multiply(lowland, warm_shift[i], out=tmp)
                tone += tmp
            np.multiply(sun, sun_rgb[i], out=tmp)
            tone += tmp
            np.multiply(shadow_slope, shade_rgb[i], out=tmp)
            tone += tmp
            if cast is not None:
                np.multiply(cast, cast_rgb[i], out=tmp)
                tone -= tmp
            np.multiply(contour, contour_rgb[i], out=tmp)
            tone += tmp
            if no_snow:
                # Smoothly compress bright sunlit peaks below cap_rgb[i] on non-glacial / survey reliefs.
                np.subtract(tone, cap_rgb[i], out=tmp)
                np.maximum(tmp, np.float32(0.0), out=tmp)
                tmp *= np.float32(0.72)
                tone -= tmp
            elif d_strip is not None:
                np.subtract(tone, cap_rgb[i], out=tmp)
                np.maximum(tmp, np.float32(0.0), out=tmp)
                tmp *= np.float32(0.72)
                tmp *= d_strip
                tone -= tmp
            tone += paper
            np.clip(tone, np.float32(0.0), np.float32(255.0), out=tone)
            rgb[:, :, i] = tone
        image.paste(Image.fromarray(rgb), (0, start))
    del grain_img, z_img, str_img, shade_img, cold_img, warm_img, desert_img, marsh_img
    del tone_buf, tmp_buf, paper_buf, idx_buf, rgb_buf
    _trim_heap()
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
    parser.add_argument("--quality", type=int, default=85, help="primary encoder quality (1-100)")
    parser.add_argument("--web-out", type=Path, default=None, help="also write a downscaled WebP to this path")
    parser.add_argument(
        "--web-size",
        type=parse_size,
        default=(2800, 1920),
        metavar="WxH",
        help="dimensions for --web-out (default 2800x1920)",
    )
    args = parser.parse_args()
    if bool(args.data) != bool(args.output):
        parser.error("supply both paths or neither")
    rng = np.random.default_rng(2026)
    data = json.loads(args.data.read_bytes()) if args.data else json.load(sys.stdin.buffer)
    climate = data.get("climate", "north")
    survey = bool(data.get("survey", False))
    biomes = biome_fields(data, rng)
    z, strength = terrain(data, rng, biomes=biomes, survey=survey)
    image = paint(z, strength, rng, climate=climate, size=args.size or (WIDTH * SCALE, HEIGHT * SCALE), biomes=biomes, survey=survey)
    del z, strength, biomes
    _trim_heap()
    if args.web_out is not None:
        args.web_out.parent.mkdir(parents=True, exist_ok=True)
        web_img = image if image.size == args.web_size else image.resize(args.web_size, Image.Resampling.LANCZOS)
        web_img.save(args.web_out, "WEBP", quality=84, method=4)
        del web_img
    target = args.output or sys.stdout.buffer
    if args.output is not None:
        args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.webp:
        image.save(target, "WEBP", quality=args.quality, method=4)
    else:
        image.save(target, "JPEG", optimize=True, quality=args.quality, subsampling=0)


if __name__ == "__main__":
    main()
