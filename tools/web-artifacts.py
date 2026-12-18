#!/usr/bin/env python3
"""Deterministically generate Mythograph web icons and social preview artwork.

Outputs into --out <dir>:
  - favicon.ico (16x16 + 32x32)
  - apple-touch-icon.png (180x180)
  - icon-192.png (192x192)
  - icon-512.png (512x512)
  - og-image.png (1200x630)
"""
import argparse
import math
import os
import struct
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

PINE_DARK = (15, 35, 36, 255)      # #0f2324
PINE_MID = (23, 53, 52, 255)       # #173534
GOLD = (231, 195, 131, 255)        # #e7c383
BRASS = (176, 141, 79, 255)        # #b08d4f
BRASS_LINE = (176, 141, 79, 118)
PAPER = (251, 247, 238, 255)       # #fbf7ee
PAPER_MUTED = (214, 208, 193, 255) # #d6d0c1


def draw_compass_rose(draw, cx, cy, radius, *, bg=PINE_MID, stroke=GOLD, fill=GOLD, thin_stroke=None):
    """Draw the Mythograph 8-point cartographic compass rose centered at (cx, cy)."""
    r = float(radius)
    sw = max(1.0, r * 0.056)
    ring_r = r * 0.68
    inner_ring_r = r * 0.59

    # Outer and inner azimuth rings
    draw.ellipse((cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r), outline=stroke, width=max(1, round(sw)))
    if thin_stroke is not None:
        draw.ellipse(
            (cx - inner_ring_r, cy - inner_ring_r, cx + inner_ring_r, cy + inner_ring_r),
            outline=thin_stroke,
            width=max(1, round(sw * 0.58)),
        )

    # Diagonal intercardinal rays
    diag = r * 0.62
    d_inner = r * 0.14
    for angle in (45, 135, 225, 315):
        rad = math.radians(angle)
        rad_l = math.radians(angle - 45)
        rad_r = math.radians(angle + 45)
        tip = (cx + math.cos(rad) * diag, cy + math.sin(rad) * diag)
        left = (cx + math.cos(rad_l) * d_inner, cy + math.sin(rad_l) * d_inner)
        right = (cx + math.cos(rad_r) * d_inner, cy + math.sin(rad_r) * d_inner)
        draw.polygon([(cx, cy), left, tip], fill=thin_stroke or stroke)
        draw.polygon([(cx, cy), tip, right], fill=bg, outline=stroke)

    # Cardinal 4-point star
    outer = r * 0.96
    waist = r * 0.21
    star = [
        (cx, cy - outer),
        (cx + waist, cy - waist),
        (cx + outer, cy),
        (cx + waist, cy + waist),
        (cx, cy + outer),
        (cx - waist, cy + waist),
        (cx - outer, cy),
        (cx - waist, cy - waist),
    ]
    draw.polygon(star, fill=bg)

    # Highlighted half of each cardinal needle
    draw.polygon([(cx, cy - outer), (cx + waist, cy - waist), (cx, cy)], fill=fill)
    draw.polygon([(cx + outer, cy), (cx + waist, cy + waist), (cx, cy)], fill=fill)
    draw.polygon([(cx, cy + outer), (cx - waist, cy + waist), (cx, cy)], fill=fill)
    draw.polygon([(cx - outer, cy), (cx - waist, cy - waist), (cx, cy)], fill=fill)

    # Sharp segment outlines (avoids blunt tip joins)
    ow = max(1, round(sw * 0.8))
    for i in range(len(star)):
        draw.line([star[i], star[(i + 1) % len(star)]], fill=stroke, width=ow)

    # Center pin
    pin = max(1.5, r * 0.06)
    draw.ellipse((cx - pin, cy - pin, cx + pin, cy + pin), fill=bg, outline=stroke, width=max(1, round(sw * 0.55)))


def render_icon(size, *, rounded=True):
    """Render a supersampled square Mythograph icon."""
    ss = 4 if size <= 256 else 2
    w = size * ss
    img = Image.new("RGBA", (w, w), (0, 0, 0, 0) if rounded else PINE_MID)
    draw = ImageDraw.Draw(img, "RGBA")

    if rounded:
        rad = round(w * 0.205)
        draw.rounded_rectangle((0, 0, w - 1, w - 1), radius=rad, fill=PINE_MID)
        inset = max(2, round(w * 0.055))
        draw.rounded_rectangle(
            (inset, inset, w - 1 - inset, w - 1 - inset),
            radius=max(1, rad - inset),
            outline=BRASS_LINE,
            width=max(1, round(w * 0.012)),
        )
    else:
        draw.rectangle((0, 0, w - 1, w - 1), fill=PINE_MID)
        inset = max(3, round(w * 0.06))
        draw.rectangle(
            (inset, inset, w - 1 - inset, w - 1 - inset),
            outline=BRASS_LINE,
            width=max(1, round(w * 0.012)),
        )

    draw_compass_rose(
        draw,
        w / 2.0,
        w / 2.0,
        w * 0.40,
        bg=PINE_MID,
        stroke=GOLD,
        fill=GOLD,
        thin_stroke=BRASS,
    )
    return img.resize((size, size), Image.Resampling.LANCZOS)


def write_ico(path, images):
    """Write a deterministic multi-size PNG-in-ICO file (16x16 and 32x32)."""
    blobs = []
    for im in images:
        buf = BytesIO()
        im.save(buf, format="PNG", optimize=True)
        blobs.append((im.width, im.height, buf.getvalue()))

    header = struct.pack("<HHH", 0, 1, len(blobs))
    offset = 6 + 16 * len(blobs)
    entries = []
    for w, h, data in blobs:
        entries.append(
            struct.pack(
                "<BBBBHHII",
                0 if w >= 256 else w,
                0 if h >= 256 else h,
                0,
                0,
                1,
                32,
                len(data),
                offset,
            )
        )
        offset += len(data)
    with open(path, "wb") as f:
        f.write(header)
        for e in entries:
            f.write(e)
        for _, _, data in blobs:
            f.write(data)


def render_og_image(title, subtitle, assets_dir):
    """Render a 1200x630 cartographic social preview card."""
    W, H = 1200, 630
    img = Image.new("RGBA", (W, H), PINE_DARK)

    # Interior map plate clipped cleanly inside the double brass frame
    plate = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(plate, "RGBA")
    rcx, rcy = 930, 315

    # Soft pine glow behind compass rose
    for step in range(26, 0, -1):
        rad = int(step * 17)
        alpha = max(1, int((27 - step) * 1.4))
        pdraw.ellipse((rcx - rad, rcy - rad, rcx + rad, rcy + rad), fill=(35, 76, 73, alpha))

    # Subtle cartographic graticule
    for gx in range(88, W - 38, 96):
        pdraw.line([(gx, 38), (gx, H - 38)], fill=(231, 195, 131, 16), width=1)
    for gy in range(75, H - 38, 96):
        pdraw.line([(38, gy), (W - 38, gy)], fill=(231, 195, 131, 16), width=1)

    # Rhumb lines radiating from compass center
    for deg in range(0, 360, 15):
        rad = math.radians(deg)
        x2 = rcx + math.cos(rad) * 1100
        y2 = rcy + math.sin(rad) * 1100
        alpha = 38 if deg % 45 == 0 else 18
        pdraw.line([(rcx, rcy), (x2, y2)], fill=(231, 195, 131, alpha), width=1)

    # Concentric cartographic rings
    for r_arc, a_arc in ((232, 68), (288, 36), (350, 22)):
        pdraw.ellipse(
            (rcx - r_arc, rcy - r_arc, rcx + r_arc, rcy + r_arc),
            outline=(231, 195, 131, a_arc),
            width=1,
        )

    # Left readability gradient wash composited smoothly over the ornament
    wash = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    wdraw = ImageDraw.Draw(wash, "RGBA")
    for x in range(38, 760):
        t = (x - 38) / (760.0 - 38.0)
        alpha = int(210 * (1.0 - t) ** 1.55)
        wdraw.line([(x, 38), (x, H - 38)], fill=(12, 29, 30, alpha))
    plate = Image.alpha_composite(plate, wash)

    # Clip interior ornament strictly to the inner plate frame
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).rectangle((39, 39, W - 40, H - 40), fill=255)
    img.paste(Image.alpha_composite(img, plate), (0, 0), mask)

    # Supersampled compass rose on right
    rose_box = 396
    rose_ss = Image.new("RGBA", (rose_box * 2, rose_box * 2), (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(rose_ss, "RGBA")
    draw_compass_rose(
        rdraw,
        rose_box,
        rose_box,
        rose_box * 0.88,
        bg=PINE_DARK,
        stroke=GOLD,
        fill=GOLD,
        thin_stroke=BRASS,
    )
    rose_img = rose_ss.resize((rose_box, rose_box), Image.Resampling.LANCZOS)
    img.alpha_composite(rose_img, (rcx - rose_box // 2, rcy - rose_box // 2))
    draw = ImageDraw.Draw(img, "RGBA")

    # Double brass map-plate frame
    draw.rectangle((28, 28, W - 29, H - 29), outline=BRASS, width=2)
    draw.rectangle((38, 38, W - 39, H - 39), outline=(231, 195, 131, 115), width=1)

    # Corner registration ticks
    for cx0, cy0, dx, dy in ((28, 28, 1, 1), (W - 29, 28, -1, 1), (28, H - 29, 1, -1), (W - 29, H - 29, -1, -1)):
        draw.line([(cx0 + dx * 10, cy0 + dy * 24), (cx0 + dx * 24, cy0 + dy * 24)], fill=GOLD, width=2)
        draw.line([(cx0 + dx * 24, cy0 + dy * 10), (cx0 + dx * 24, cy0 + dy * 24)], fill=GOLD, width=2)

    # Load bundled repository fonts (100% deterministic across machines)
    bold_path = os.path.join(assets_dir, "Bold.woff2")
    italic_path = os.path.join(assets_dir, "SemiBoldItalic.woff2")
    f_title = ImageFont.truetype(bold_path, 116)
    f_sub = ImageFont.truetype(italic_path, 46)
    f_kicker = ImageFont.truetype(bold_path, 21)
    f_meta = ImageFont.truetype(italic_path, 28)
    f_url = ImageFont.truetype(bold_path, 22)

    left = 88

    # Kicker + brass hairline
    draw.text((left, 112), "LITERARY CARTOGRAPHY", font=f_kicker, fill=GOLD)
    draw.line([(left, 148), (left + 72, 148)], fill=BRASS, width=2)

    # Display title
    title_size = 116
    while f_title.getlength(title) > 620 and title_size > 56:
        title_size -= 6
        f_title = ImageFont.truetype(bold_path, title_size)
    draw.text((left - 4, 166), title, font=f_title, fill=PAPER)

    # Subtitle ("An atlas of imaged worlds")
    sub_size = 46
    while f_sub.getlength(subtitle) > 600 and sub_size > 26:
        sub_size -= 2
        f_sub = ImageFont.truetype(italic_path, sub_size)
    draw.text((left, 304), subtitle, font=f_sub, fill=GOLD)

    # Fine divider rule
    draw.line([(left, 386), (left + 530, 386)], fill=(176, 141, 79, 130), width=1)

    # Two-line corpus summary cleanly clear of the compass rose
    draw.text((left, 408), "Maps, family trees, timelines & diagrams", font=f_meta, fill=PAPER_MUTED)
    draw.text((left, 444), "across 300+ literary worlds", font=f_meta, fill=PAPER_MUTED)

    # Footer URL
    draw.text((left, 532), "spincyc.github.io/mythograph", font=f_url, fill=GOLD)

    return img.convert("RGB")


def main():
    parser = argparse.ArgumentParser(description="Generate Mythograph web icons and social preview.")
    parser.add_argument("--out", required=True, help="Output directory")
    parser.add_argument("--title", default="Mythograph", help="Site title")
    parser.add_argument("--subtitle", default="An atlas of imaged worlds", help="Site subtitle")
    args = parser.parse_args()

    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    assets_dir = os.path.join(repo_root, "assets")
    os.makedirs(args.out, exist_ok=True)

    icon_16 = render_icon(16, rounded=True)
    icon_32 = render_icon(32, rounded=True)
    write_ico(os.path.join(args.out, "favicon.ico"), [icon_16, icon_32])

    apple = render_icon(180, rounded=False).convert("RGB")
    apple.save(os.path.join(args.out, "apple-touch-icon.png"), format="PNG", optimize=True)

    render_icon(192, rounded=True).save(os.path.join(args.out, "icon-192.png"), format="PNG", optimize=True)
    render_icon(512, rounded=True).save(os.path.join(args.out, "icon-512.png"), format="PNG", optimize=True)

    og = render_og_image(args.title, args.subtitle, assets_dir)
    og.save(os.path.join(args.out, "og-image.png"), format="PNG", optimize=True)


if __name__ == "__main__":
    main()
