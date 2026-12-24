#!/usr/bin/env python3
"""How much of a plate changed between two pictures of it.

  python3 tools/changed.py BEFORE.png AFTER.png

prints the share of the points that look different, and the box round them:
{"share": 0.0013, "box": [93, 799, 224, 813]}
"""
import json
import sys

from PIL import Image, ImageChops

LEAST = 16  # a difference of fewer steps out of 255 cannot be seen


def changed(before, after):
    a, b = (Image.open(f).convert("RGB") for f in (before, after))
    if a.size != b.size:
        return {"share": 1.0, "box": [0, 0, *b.size]}
    red, green, blue = ImageChops.difference(a, b).split()
    seen = ImageChops.lighter(ImageChops.lighter(red, green), blue).point(lambda v: 255 if v >= LEAST else 0)
    return {"share": round(seen.histogram()[255] / (b.width * b.height), 5), "box": list(seen.getbbox() or ())}


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    print(json.dumps(changed(*sys.argv[1:])))
