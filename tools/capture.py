#!/usr/bin/env python3
"""Capture the plates that stand for each study and the Bible reader.

    node tools/build.js --site _site --vector-only
    python tools/capture.py --site _site [study ...]

Sheets and figures are drawn from their data during the build. The studies
draw themselves in a browser, so their plates are kept in assets/plates. Run
this again after changing a study's drawing.
"""

import argparse
import base64
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
size = (720, 494)
# The drawing on each page, and the width of page that suits a small plate.
# Studies without one tall drawing show the reading that begins with it.
frames = {
    "bible": ("#mapbox", 1280),
    "hamlet": ("figure", 1280),
    "mandeville": ("#ways", 900),
    "natural-histories": ("#species", 1000),
    "the-door": (".panes", 560),
}

# Show the drawing alone on its page's own ground, grown to the plate's shape.
measure = """([name, selector, ratio, whole]) => {
  const art = [...document.querySelectorAll(selector)].sort((a, b) => b.clientHeight - a.clientHeight)[0];
  if (!whole || name === 'bible') {
    for (const e of document.querySelectorAll('body *')) e.style.setProperty('visibility', 'hidden', 'important');
    for (const e of [art, ...art.querySelectorAll('*')]) e.style.setProperty('visibility', 'visible', 'important');
  }
  if (!whole) {
    // Lay the drawing in the middle of the window, so no edge is cut.
    const r = art.getBoundingClientRect();
    document.body.style.transform = `translate(${innerWidth / 2 - r.x - r.width / 2}px,${innerHeight / 2 - r.y - r.height / 2}px)`;
    const w = 1.06 * Math.max(r.width, r.height * ratio), h = w / ratio;
    return { x: (innerWidth - w) / 2, y: (innerHeight - h) / 2, width: w, height: h };
  }
  scrollTo(0, scrollY + art.getBoundingClientRect().y - 60);
  const r = art.getBoundingClientRect();
  // Keep the journey and leave the map's own controls outside.
  if (name === 'bible') return { x: r.right - r.width * .72, y: r.y + r.height * .07, width: r.width * .7, height: r.width * .7 / ratio };
  const pad = r.width * .04, w = r.width + 2 * pad;
  return { x: r.x - pad, y: r.y - pad, width: w, height: w / ratio };
}"""
encode = """async ([png, w, h]) => {
  const image = new Image(); image.src = 'data:image/png;base64,' + png; await image.decode();
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const pen = canvas.getContext('2d'); pen.imageSmoothingQuality = 'high'; pen.drawImage(image, 0, 0, w, h);
  return canvas.toDataURL('image/webp', .8).split(',')[1];
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--browser", default="/usr/bin/chromium")
    parser.add_argument("ids", nargs="*")
    args = parser.parse_args()
    site = args.site.resolve()
    entries = json.loads((site / "data/manifest.json").read_text())["library"]
    target = root / "assets/plates"
    target.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.browser)
        blank = browser.new_page()
        for entry in entries:
            name = entry["id"]
            if entry["kind"] == "figure" or args.ids and name not in args.ids:
                continue
            selector, width = frames.get(name, ("svg", 1280))
            page = browser.new_page(viewport={"width": width, "height": 1000}, device_scale_factor=2, reduced_motion="reduce")
            if entry["kind"] == "bible":
                page.goto((site / "bible.html").as_uri() + "#GEN/11:31/Map/abraham")
            else:
                folder = root / "docs" / (name + ".html") if entry.get("works") else root / "studies" / name / "index.html"
                page.goto(folder.as_uri())
            page.wait_for_timeout(1500)
            box = page.evaluate(measure, [name, selector, size[0] / size[1], name in frames])
            page.wait_for_timeout(300)
            print(name, {k: round(v) for k, v in box.items()}, flush=True)
            png = page.screenshot(clip=box)
            data = blank.evaluate(encode, [base64.b64encode(png).decode(), *size])
            (target / (name + ".webp")).write_bytes(base64.b64decode(data))
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
